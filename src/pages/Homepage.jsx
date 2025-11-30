import { Link } from "react-router-dom";
import { Brain, Target, Trophy, ArrowRight, CheckCircle, Sparkles } from "lucide-react";
import "../styles/Homepage.css";

export default function Homepage() {
  return (
    <div className="landing-container">
      
      {/* --- HERO SECTION (La primera impresión) --- */}
      <section className="hero-section">
        <div className="hero-content">
          <span className="badge-new">✨ Nueva Plataforma con IA</span>
          <h1 className="hero-title">
            Asegura tus <span className="highlight">128 Aciertos</span> en el examen de admisión.
          </h1>
          <p className="hero-subtitle">
            La única plataforma inteligente que se adapta a ti. Simulacros reales, 
            explicaciones con Inteligencia Artificial y gamificación para que estudiar no sea aburrido.
          </p>
          
          <div className="hero-buttons">
            <Link to="/register" className="btn-primary">
              Comenzar Gratis <ArrowRight size={20} />
            </Link>
            <Link to="/login" className="btn-secondary">
              Ya tengo cuenta
            </Link>
          </div>

          <div className="hero-stats">
            <div className="stat-item">
              <strong>+1,500</strong> <span>Preguntas Reales</span>
            </div>
            <div className="stat-divider"></div>
            <div className="stat-item">
              <strong>24/7</strong> <span>Tutor con IA</span>
            </div>
            <div className="stat-divider"></div>
            <div className="stat-item">
              <strong>100%</strong> <span>Gratuito</span>
            </div>
          </div>
        </div>
        
        {/* Imagen o Ilustración Abstracta */}
        <div className="hero-image">
          <div className="floating-card card-1">
            <Brain size={24} color="#6366f1" />
            <div>
              <strong>IA Activa</strong>
              <small>Analizando tus respuestas...</small>
            </div>
          </div>
          <div className="floating-card card-2">
            <Trophy size={24} color="#eab308" />
            <div>
              <strong>Nivel Experto</strong>
              <small>¡Subiste de rango!</small>
            </div>
          </div>
          <div className="abstract-shape"></div>
        </div>
      </section>

      {/* --- CARACTERÍSTICAS --- */}
      <section className="features-section">
        <div className="section-header">
          <h2>Todo lo que necesitas para quedarte</h2>
          <p>Olvídate de las guías de papel aburridas.</p>
        </div>

        <div className="features-grid">
          <div className="feature-card">
            <div className="icon-box blue"><Target size={28} /></div>
            <h3>Simulacros Reales</h3>
            <p>Exámenes cronometrados de 128 preguntas con la misma estructura que el examen real (COMIPEMS/UNAM).</p>
          </div>

          <div className="feature-card">
            <div className="icon-box purple"><Sparkles size={28} /></div>
            <h3>Profesor con IA</h3>
            <p>¿No entendiste un tema? Nuestra Inteligencia Artificial te lo explica al instante y te genera ejercicios nuevos.</p>
          </div>

          <div className="feature-card">
            <div className="icon-box yellow"><Trophy size={28} /></div>
            <h3>Gamificación</h3>
            <p>Sube de nivel, gana rangos y mantén tu racha de estudio. Estudiar se convierte en un juego.</p>
          </div>
        </div>
      </section>

      {/* --- TEMARIO --- */}
      <section className="subjects-preview">
        <div className="preview-content">
          <h2>Domina todas las materias</h2>
          <ul className="subjects-list">
            <li><CheckCircle size={18} color="#22c55e"/> Matemáticas</li>
            <li><CheckCircle size={18} color="#22c55e"/> Español</li>
            <li><CheckCircle size={18} color="#22c55e"/> Física</li>
            <li><CheckCircle size={18} color="#22c55e"/> Química</li>
            <li><CheckCircle size={18} color="#22c55e"/> Biología</li>
            <li><CheckCircle size={18} color="#22c55e"/> Historia Universal</li>
            <li><CheckCircle size={18} color="#22c55e"/> Historia de México</li>
            <li><CheckCircle size={18} color="#22c55e"/> Geografía</li>
            <li><CheckCircle size={18} color="#22c55e"/> Formación Cívica</li>
            <li><CheckCircle size={18} color="#22c55e"/> Habilidad Verbal</li>
          </ul>
        </div>
      </section>

      {/* --- CTA FINAL --- */}
      <section className="cta-section">
        <div className="cta-content">
          <h2>¿Listo para entrar a tu primera opción?</h2>
          <p>Únete a los estudiantes que ya se están preparando de forma inteligente.</p>
          <Link to="/register" className="btn-white">
            Crear mi cuenta ahora
          </Link>
        </div>
      </section>

    </div>
  );
}