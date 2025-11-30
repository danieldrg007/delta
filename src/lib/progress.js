// src/lib/progress.js
import { doc, runTransaction, onSnapshot } from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";

/**
 * Referencia al documento de progreso
 * NOTA: Usamos TU ruta original para no perder los puntos que ya ganaste.
 */
export const getProgressDocRef = (uid) =>
  doc(db, "artifacts", "ecoems-prepa", "users", uid, "progress", "data");

/**
 * Escuchar cambios en tiempo real
 */
export function listenToProgress(uid, onChange) {
  const ref = getProgressDocRef(uid);
  return onSnapshot(ref, (snap) => {
    if (snap.exists()) onChange(snap.data());
    else onChange(null);
  });
}

/**
 * MARCAR LECCIÓN Y ACTUALIZAR RACHA (Lógica Calendario)
 */
export async function markLessonComplete(uid, unitId, lessonId, options = {}) {
  const pointsPerLesson = options.pointsPerLesson ?? 10;
  const progressRef = getProgressDocRef(uid);

  return runTransaction(db, async (tx) => {
    const snap = await tx.get(progressRef);
    
    // 1. DATOS INICIALES (Leemos lo que ya existe para no borrarlo)
    let data = snap.exists() ? snap.data() : {
      units: {},
      points: 0,
      streak: 0,
      lastActivity: null, 
    };

    // 2. GESTIÓN DE LA UNIDAD
    const units = data.units || {};
    const unit = units[String(unitId)] || { completedLessons: {} };

    // Si es lección nueva, sumamos puntos
    const isNewCompletion = !unit.completedLessons[String(lessonId)];

    if (isNewCompletion) {
      unit.completedLessons = { ...unit.completedLessons, [String(lessonId)]: true };
      // AQUÍ ESTÁ LA CLAVE: Sumamos a lo que ya tenías
      data.points = (data.points || 0) + pointsPerLesson;
      units[String(unitId)] = unit;
    }

    // 3. LÓGICA DE RACHA (STREAK) - CORREGIDA 📅
    const now = new Date();
    const todayMidnight = new Date(now);
    todayMidnight.setHours(0, 0, 0, 0); // 00:00:00 de hoy

    let lastMidnight = null;
    
    // Detectamos si lastActivity viene de Firebase (Timestamp) o es local
    if (data.lastActivity) {
      const lastDate = data.lastActivity.toDate ? data.lastActivity.toDate() : new Date(data.lastActivity);
      lastMidnight = new Date(lastDate);
      lastMidnight.setHours(0, 0, 0, 0);
    }

    let newStreak = data.streak || 0;

    if (!lastMidnight) {
      newStreak = 1; // Primera vez
    } else {
      const diffTime = todayMidnight.getTime() - lastMidnight.getTime();
      const diffDays = Math.floor(diffTime / (1000 * 3600 * 24));

      if (diffDays === 1) {
        newStreak += 1; // Fue ayer -> Sube racha
      } else if (diffDays > 1) {
        newStreak = 1; // Fue hace mucho -> Reinicia racha
      }
      // Si diffDays es 0 (es hoy), no hacemos nada, mantenemos la racha.
    }

    // 4. GUARDAR CAMBIOS
    const payload = {
      ...data, // Mantenemos todos los datos viejos
      units,
      points: data.points, // Aseguramos que vayan los puntos sumados
      streak: newStreak,
      lastActivity: now 
    };

    if (!snap.exists()) {
      tx.set(progressRef, payload);
    } else {
      tx.update(progressRef, payload);
    }
  });
}