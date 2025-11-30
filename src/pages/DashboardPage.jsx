// src/pages/DashboardPage.jsx
import { useNavigate } from "react-router-dom";
import { auth, db } from "../firebase/firebaseConfig"; 
import { signOut } from "firebase/auth";
import { collection, query, orderBy, limit, getDocs, doc, getDoc } from "firebase/firestore";
import { useEffect, useState } from "react";
import { listenToProgress } from "../lib/progress";
// --- NUEVOS ICONOS PARA LAS MATERIAS ---
import { 
  Calculator, Book, Atom, Beaker, Globe, Landmark, Scale, Brain, CheckCircle
} from "lucide-react";
import "../styles/DashboardPage.css";

// --- METADATOS DE MATERIAS (Iconos y Colores Base) ---
const subjectMeta = {
  "Matemáticas": { icon: Calculator, color: "#3b82f6" }, // Azul
  "Habilidad Matemática": { icon: Brain, color: "#6366f1" }, // Índigo
  "Español": { icon: Book, color: "#ef4444" }, // Rojo
  "Habilidad Verbal": { icon: Book, color: "#f43f5e" }, // Rosa
  "Física": { icon: Atom, color: "#eab308" }, // Amarillo
  "Química": { icon: Beaker, color: "#10b981" }, // Verde Esmeralda
  "Biología": { icon: OrganismIcon, color: "#22c55e" }, // Verde
  "Historia Universal": { icon: Globe, color: "#f97316" }, // Naranja
  "Historia de México": { icon: Landmark, color: "#ea580c" }, // Naranja oscuro
  "Geografía": { icon: Globe, color: "#06b6d4" }, // Cian
  "Formación Cívica y Ética": { icon: Scale, color: "#8b5cf6" }, // Violeta
  "default": { icon: Book, color: "#6b7280" } // Gris por si falla alguna
};

// Icono temporal para Biología si no existe en tu versión de lucide
function OrganismIcon(props) { return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4Z"/><path d="M12 12c-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4-1.79-4-4-4Z"/><path d="M20 12h-4"/><path d="M8 12H4"/></svg>}


export default function DashboardPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  
  const [examsHistory, setExamsHistory] = useState([]);
  const [goals, setGoals] = useState([]);
  const [stats, setStats] = useState({
    racha: 0, puntos: 0, promedio: 0, totalExamenes: 0, ultimoPuntaje: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const currentUser = auth.currentUser;
    if (!currentUser) return;
    setUser(currentUser);

    const unsubProgress = listenToProgress(currentUser.uid, (data) => {
      setStats(prev => ({ ...prev, racha: data?.streak || 0, puntos: data?.points || 0 }));
    });

    const loadData = async () => {
      try {
        // A) Historial
        const examsRef = collection(db, "users", currentUser.uid, "exams");
        const q = query(examsRef, orderBy("date", "desc"), limit(5));
        const querySnapshot = await getDocs(q);

        let totalScore = 0;
        let count = 0;
        const history = [];
        let lastScoreRaw = 0;

        querySnapshot.forEach((doc) => {
          const data = doc.data();
          history.push({ id: doc.id, ...data });
          if (count === 0) lastScoreRaw = data.score;
          const percentage = data.total > 0 ? (data.score / data.total) * 100 : 0;
          totalScore += percentage;
          count++;
        });
        setExamsHistory(history);
        
        // B) Metas
        const goalsRef = doc(db, "users", currentUser.uid, "goals", "selection");
        const goalsSnap = await getDoc(goalsRef);
        if (goalsSnap.exists()) setGoals(goalsSnap.data().list || []);

        setStats(prev => ({
          ...prev, totalExamenes: count,
          promedio: count > 0 ? Math.round(totalScore / count) : 0,
          ultimoPuntaje: lastScoreRaw
        }));

      } catch (error) { console.error(error); } finally { setLoading(false); }
    };
    loadData();
    return () => unsubProgress && unsubProgress();
  }, []);

  const formatDate = (timestamp) => {
    if (!timestamp) return "";
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString("es-MX", { day: 'numeric', month: 'short' });
  };

  if (loading) return <div className="dashboard-container" style={{padding: '40px', textAlign: 'center'}}>Cargando...</div>;

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <div>
          <h1>Hola, {user?.displayName || "Estudiante"} 👋</h1>
          <p>Tu preparación para la prepa va por buen camino.</p>
        </div>
      </header>

      {/* ESTADÍSTICAS RÁPIDAS */}
      <div className="stats-row">
        <div className="stat-card">
          <span className="stat-title">🔥 Racha de estudio</span>
          <span className="stat-value">{stats.racha} días</span>
          <span className="stat-desc">¡Sigue constante!</span>
        </div>
        <div className="stat-card">
          <span className="stat-title">🎯 Último Puntaje</span>
          <span className="stat-value" style={{color: '#2563eb'}}>
            {stats.ultimoPuntaje} <span style={{fontSize:'1rem', color:'#64748b'}}>/ 128</span>
          </span>
          <span className="stat-desc">Aciertos en simulacro</span>
        </div>
        <div className="stat-card">
          <span className="stat-title">🏆 Puntos Totales</span>
          <span className="stat-value">{stats.puntos}</span>
          <span className="stat-desc">Nivel Aprendiz</span>
        </div>
      </div>

      <div className="dashboard-grid">
        
        {/* COLUMNA IZQUIERDA */}
        <div className="main-actions">
          
          {/* Banner Principal */}
          <div className="action-banner">
            <div className="banner-content">
              <h2>Simulacro Completo</h2>
              <p>Ponte a prueba con preguntas reales tipo examen.</p>
              <button className="primary-btn" onClick={() => navigate("/exam")}>
                Iniciar Simulacro
              </button>
            </div>
            <div style={{fontSize: "5rem", opacity: 0.2}}>📝</div>
          </div>

          {/* ANALIZADOR DE METAS */}
          <div className="goals-analysis-section">
            <div style={{display: 'flex', justifyContent:'space-between', alignItems:'center', marginBottom: '15px'}}>
              <h3>🎯 Análisis de Probabilidades</h3>
              <button className="edit-goals-link" onClick={() => navigate("/goals")}>Editar Metas</button>
            </div>

            {goals.length === 0 ? (
              <div className="empty-goals-dash">
                <p>Aún no has seleccionado escuelas.</p>
                <button onClick={() => navigate("/goals")}>Seleccionar ahora</button>
              </div>
            ) : (
              <div className="goals-status-list">
                {goals.map((school) => {
                  const current = stats.ultimoPuntaje;
                  const target = school.minScore;
                  const diff = current - target;
                  const isAchieved = diff >= 0;
                  const progressPercent = Math.min(100, Math.max(5, (current / target) * 100));

                  return (
                    <div key={school.id} className="goal-status-card">
                      <div className="goal-info">
                        <div className="school-name-dash">
                          <strong>{school.name}</strong>
                          <span className={`badge-dash ${school.institution}`}>{school.institution}</span>
                        </div>
                        <div className={`status-text ${isAchieved ? 'success' : 'pending'}`}>
                          {isAchieved ? `¡Logrado! (+${diff} pts)` : `Faltan ${Math.abs(diff)} aciertos`}
                        </div>
                      </div>
                      <div className="goal-progress-track">
                        <div 
                          className={`goal-progress-bar ${isAchieved ? 'bg-success' : 'bg-warning'}`}
                          style={{width: `${progressPercent}%`}}
                        ></div>
                        <div className="target-line" style={{left: '100%'}} title={`Meta: ${target}`}></div>
                      </div>
                      <div style={{display:'flex', justifyContent:'space-between', fontSize:'0.75rem', marginTop:'4px', color:'#64748b'}}>
                        <span>Tienes: {current}</span>
                        <span>Pide: {target}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* --- DIAGNÓSTICO POR MATERIA (DISEÑO MEJORADO) --- */}
          {examsHistory.length > 0 && examsHistory[0].breakdown && (
            <div className="performance-card">
              <h3 style={{margin: '0 0 20px 0', fontSize: '1.1rem', color: '#1e293b'}}>🧠 Diagnóstico del Último Examen</h3>
              
              <div className="subjects-grid">
                {Object.entries(examsHistory[0].breakdown).map(([subject, data]) => {
                  if (data.total === 0) return null;
                  const percent = Math.round((data.correct / data.total) * 100);
                  
                  // Color de estado (Rojo/Amarillo/Verde)
                  let statusColor = '#ef4444'; 
                  if (percent >= 60) statusColor = '#f59e0b'; 
                  if (percent >= 80) statusColor = '#22c55e';
                  
                  // Icono y color base de la materia
                  const meta = subjectMeta[subject] || subjectMeta.default;
                  const SubjectIcon = meta.icon;

                  return (
                    <div key={subject} className="subject-performance-card">
                      <div className="subject-icon-container" style={{backgroundColor: `${meta.color}20`, color: meta.color}}>
                        <SubjectIcon size={20} />
                      </div>
                      
                      <div className="subject-details">
                        <h4>{subject}</h4>
                        <div className="progress-thick-track">
                          <div 
                            className="progress-thick-fill" 
                            style={{width: `${percent}%`, backgroundColor: statusColor}}
                          ></div>
                        </div>
                      </div>
                      
                      <div className="subject-score" style={{color: statusColor}}>
                        <strong>{percent}%</strong>
                        <small>{data.correct}/{data.total}</small>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
          {/* ------------------------------------------------ */}

        </div>

        {/* COLUMNA DERECHA: HISTORIAL */}
        <aside className="sidebar-section">
          <h3>📜 Historial Reciente</h3>
          {examsHistory.length === 0 ? (
            <div style={{textAlign: 'center', padding: '20px', color: "#94a3b8"}}><p>Sin datos aún.</p></div>
          ) : (
            <ul className="history-list">
              {examsHistory.map((ex) => (
                <li key={ex.id} className="history-item">
                  <div>
                    <div style={{fontWeight: "600", color: "#334155"}}>
                      {ex.type === 'simulacro' ? 'Simulacro' : 'Práctica'}
                    </div>
                    <div style={{fontSize: "0.8rem", color: "#94a3b8"}}>{formatDate(ex.date)}</div>
                  </div>
                  <div className="history-score-badge">
                    {ex.score} / {ex.total}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </div>
  );
}