// src/scripts/seedQuestions.js
import { db } from "../firebase/firebaseConfig";
import { doc, writeBatch } from "firebase/firestore";
import questions from "../data/questionsBank.json"; // Tu banco de preguntas

export const seedQuestions = async () => {
  if (!questions || questions.length === 0) {
    alert("❌ El archivo questionsBank.json está vacío o no se leyó bien.");
    return;
  }

  // Confirmación para no borrar cosas por error
  const confirm = window.confirm(`¿Estás seguro de subir ${questions.length} preguntas a la Nube?`);
  if (!confirm) return;

  console.log("🚀 Iniciando carga...");
  
  try {
    const batch = writeBatch(db);

    questions.forEach((q) => {
      // Usamos el ID del JSON (ej: "mat-01") como ID del documento
      const docRef = doc(db, "questions", q.id);
      batch.set(docRef, q);
    });

    await batch.commit();
    alert(`✅ ¡Éxito! Se subieron ${questions.length} preguntas.`);
    console.log("Carga completada.");
    
    // Recargar la página para ver los cambios
    window.location.reload();
    
  } catch (error) {
    console.error("❌ Error subiendo preguntas:", error);
    alert("Hubo un error. Revisa la consola (F12).");
  }
};