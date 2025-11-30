import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { 
  BookOpen, Calculator, FlaskConical, Atom, 
  Globe, Landmark, Scale, Brain, Zap 
} from "lucide-react";

import unitsCatalog from "../../data/unitsCatalog"; 
import { listenToProgress } from "../../lib/progress";
import { auth } from "../../firebase/firebaseConfig.js";
import "../../styles/Units.css";

// --- CONFIGURACIÓN VISUAL POR MATERIA ---
const subjectConfig = {
  "Matemáticas": { icon: Calculator, color: "#3b82f6", bg: "#eff6ff" }, // Azul
  "Español": { icon: BookOpen, color: "#ef4444", bg: "#fef2f2" },       // Rojo
  "Física": { icon: Atom, color: "#f59e0b", bg: "#fffbeb" },             // Amarillo
  "Química": { icon: FlaskConical, color: "#10b981", bg: "#ecfdf5" },    // Verde Esmeralda
  "Biología": { icon: Zap, color: "#22c55e", bg: "#f0fdf4" },            // Verde
  "Historia Universal": { icon: Globe, color: "#f97316", bg: "#fff7ed" }, // Naranja
  "Historia de México": { icon: Landmark, color: "#ea580c", bg: "#fff7ed" }, // Naranja Oscuro
  "Geografía": { icon: Globe, color: "#06b6d4", bg: "#ecfeff" },         // Cian
  "Formación Cívica y Ética": { icon: Scale, color: "#8b5cf6", bg: "#f5f3ff" }, // Violeta
  "Habilidad Matemática": { icon: Brain, color: "#6366f1", bg: "#e0e7ff" }, // Índigo
  "default": { icon: BookOpen, color: "#64748b", bg: "#f8fafc" }
};

export default function UnitsPage() {
  const navigate = useNavigate();
  const [units, setUnits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [globalProgress, setGlobalProgress] = useState(0);

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    const unsub = listenToProgress(user.uid, (progressData) => {
      const progressUnits = (progressData && progressData.units) ? progressData.units : {};
      let totalLessonsGlobal = 0;
      let completedLessonsGlobal = 0;

      const merged = unitsCatalog.units.map((unit) => {
        const progressUnit = progressUnits[unit.id] || { completedLessons: {} };
        
        const totalLessons = unit.lessons ? unit.lessons.length : 0;
        const completedCount = progressUnit.completedLessons ? Object.keys(progressUnit.completedLessons).length : 0;
        
        // Acumuladores globales
        totalLessonsGlobal += totalLessons;
        completedLessonsGlobal += completedCount;

        const percent = totalLessons > 0 ? Math.floor((completedCount / totalLessons) * 100) : 0;

        return {
          ...unit,
          completed: completedCount,
          total: totalLessons,
          percent,
        };
      });

      // Calcular progreso global
      const totalPercent = totalLessonsGlobal > 0 
        ? Math.floor((completedLessonsGlobal / totalLessonsGlobal) * 100) 
        : 0;

      setGlobalProgress(totalPercent);
      setUnits(merged);
      setLoading(false);
    });

    return () => unsub && unsub();
  }, []);

  if (loading) return <div className="loading-units">Cargando tu plan de estudio...</div>;

  return (
    <div className="units-container">
      
      {/* --- HEADER CON ESTADÍSTICAS --- */}
      <header className="units-hero">
        <div>
          <h1 className="units-title">Plan de Estudio</h1>
          <p className="units-subtitle">Domina los {units.length} módulos para el examen.</p>
        </div>
        
        <div className="global-progress-card">
          <div className="gp-label">
            <span>Progreso Total</span>
            <strong>{globalProgress}%</strong>
          </div>
          <div className="gp-track">
            <div className="gp-fill" style={{ width: `${globalProgress}%` }}></div>
          </div>
        </div>
      </header>

      {/* --- GRID DE TARJETAS --- */}
      <div className="units-grid">
        {units.map((unit) => {
          // Obtener configuración visual (color e icono)
          const style = subjectConfig[unit.title] || subjectConfig[unit.subject] || subjectConfig.default;
          const Icon = style.icon;

          return (
            <div
              key={unit.id}
              className="unit-card-modern"
              onClick={() => navigate(`/unit/${unit.id}`)}
              style={{ "--accent-color": style.color }} // Variable CSS dinámica
            >
              <div className="card-icon-box" style={{ backgroundColor: style.bg, color: style.color }}>
                <Icon size={28} strokeWidth={2} />
              </div>

              <div className="card-content">
                <div className="card-text">
                  <h2 className="unit-name">{unit.title}</h2>
                  <p className="unit-desc">{unit.description.substring(0, 60)}...</p>
                </div>

                <div className="card-footer">
                  <div className="progress-mini">
                    <div className="progress-row">
                      <span className="percent-text" style={{color: style.color}}>{unit.percent}%</span>
                      <span className="count-text">{unit.completed}/{unit.total}</span>
                    </div>
                    <div className="progress-track-mini">
                      <div 
                        className="progress-fill-mini" 
                        style={{ width: `${unit.percent}%`, backgroundColor: style.color }}
                      ></div>
                    </div>
                  </div>

                  <button className="btn-action" style={{backgroundColor: style.color}}>
                    {unit.percent > 0 ? "Continuar" : "Iniciar"}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}