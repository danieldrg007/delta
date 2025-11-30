import { useParams, Link, useNavigate } from "react-router-dom";
import { ArrowLeft, BookOpen, Clock, PlayCircle } from "lucide-react"; 
import unitsCatalog from "../../data/unitsCatalog"; 
import "../../styles/UnitDetailPage.css";

export default function UnitDetailPage() {
  const { id } = useParams(); 
  const navigate = useNavigate();

  const unit = unitsCatalog.units.find((u) => u.id === id);

  if (!unit) return null;

  return (
    <div className="detail-container">
      
      {/* --- HERO HEADER (Ahora con diseño sólido) --- */}
      <header className="unit-hero">
        <button className="back-nav-btn" onClick={() => navigate("/units")}>
          <ArrowLeft size={18} /> Regresar
        </button>
        
        <div className="hero-content">
          <div className="hero-text">
            {/* Eliminamos el badge redundante "MAT" */}
            <h1>{unit.title}</h1>
            <p>{unit.description}</p>
            
            <div className="unit-meta">
              <div className="meta-item">
                <BookOpen size={18} /> 
                <span>{unit.lessons.length} Lecciones</span>
              </div>
              <div className="meta-divider"></div>
              <div className="meta-item">
                <Clock size={18} /> 
                <span>~{unit.lessons.length * 15} min</span>
              </div>
            </div>
          </div>
          
          {/* Icono decorativo */}
          <div className="hero-icon">
            <BookOpen size={140} strokeWidth={1.5} />
          </div>
        </div>
      </header>

      {/* --- LISTA DE LECCIONES --- */}
      <div className="lessons-section">
        <h3 className="section-title">Plan de Estudio</h3>
        
        <div className="lessons-list-modern">
          {unit.lessons.map((lesson, index) => (
            <Link 
              to={`/units/${unit.id}/${lesson.id}`} 
              key={lesson.id} 
              className="lesson-card-modern"
            >
              <div className="lesson-index">
                {index + 1}
              </div>
              
              <div className="lesson-details">
                <h4>{lesson.title}</h4>
                {/* Etiqueta visual en lugar de texto simple */}
                <span className="status-pill">Disponible</span>
              </div>

              <div className="lesson-action">
                <PlayCircle size={28} className="play-icon" />
              </div>
            </Link>
          ))}
        </div>
      </div>

    </div>
  );
}