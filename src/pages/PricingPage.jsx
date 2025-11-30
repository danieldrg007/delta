// src/pages/PricingPage.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth, db } from "../firebase/firebaseConfig";
import { doc, updateDoc } from "firebase/firestore";
import { Check, Star, Zap, Shield } from "lucide-react";
import "../styles/PricingPage.css";

export default function PricingPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  // --- SIMULACIÓN DE PAGO (Aquí luego conectaremos Stripe) ---
  const handleUpgrade = async () => {
    const user = auth.currentUser;
    if (!user) return navigate("/login");

    setLoading(true);
    
    try {
      // Simulamos espera de banco...
      await new Promise(resolve => setTimeout(resolve, 1500));

      // 1. ACTIVAMOS EL PLAN EN LA BASE DE DATOS
      const userRef = doc(db, "users", user.uid);
      await updateDoc(userRef, {
        subscription: "premium", // Campo mágico
        subscriptionDate: new Date()
      });

      alert("¡Pago exitoso! Bienvenido a DELTA PRO.");
      navigate("/dashboard");

    } catch (error) {
      console.error("Error de pago:", error);
      alert("Hubo un error al procesar tu suscripción.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pricing-container">
      <div className="pricing-header">
        <h1>Invierte en tu Futuro 🎓</h1>
        <p>Elige el plan que asegurará tu lugar en la preparatoria.</p>
      </div>

      <div className="pricing-grid">
        
        {/* PLAN GRATUITO */}
        <div className="plan-card basic">
          <div className="plan-header">
            <h3>Estudiante</h3>
            <div className="price">$0 <span>/mes</span></div>
            <p>Para conocer la plataforma.</p>
          </div>
          <ul className="features-list">
            <li><Check size={18} /> Acceso al Temario de Lectura</li>
            <li><Check size={18} /> Simulacros cortos (15 preguntas)</li>
            <li><Check size={18} /> Historial básico</li>
            <li className="disabled"><Check size={18} /> Tutor con IA ilimitado</li>
            <li className="disabled"><Check size={18} /> Examen Real (128 preguntas)</li>
          </ul>
          <button className="btn-plan outline" onClick={() => navigate("/dashboard")}>
            Continuar Gratis
          </button>
        </div>

        {/* PLAN PRO (DESTACADO) */}
        <div className="plan-card pro">
          <div className="popular-tag">RECOMENDADO</div>
          <div className="plan-header">
            <h3><Star fill="white" size={18} /> Aspirante PRO</h3>
            <div className="price">$99 <span>mxn</span></div>
            <p>Pago único. Acceso de por vida.</p>
          </div>
          <ul className="features-list">
            <li><Zap size={18} color="#fbbf24" /> <strong>Exámenes Reales (128 preguntas)</strong></li>
            <li><Check size={18} /> <strong>Tutor IA Ilimitado</strong> (Explicaciones)</li>
            <li><Check size={18} /> Generador de Ejercicios Infinitos</li>
            <li><Check size={18} /> Análisis de Probabilidad de Ingreso</li>
            <li><Check size={18} /> Sin anuncios ni distracciones</li>
          </ul>
          <button 
            className="btn-plan solid" 
            onClick={handleUpgrade} 
            disabled={loading}
          >
            {loading ? "Procesando..." : "Obtener DELTA PRO"}
          </button>
          <div className="guarantee">
            <Shield size={14} /> Compra segura y garantizada
          </div>
        </div>

      </div>
    </div>
  );
}