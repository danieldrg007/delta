import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { auth } from "../firebase/firebaseConfig";
import { signOut } from "firebase/auth";
import { listenToProgress } from "../lib/progress";
import { calculateLevel } from "../lib/levelSystem"; // <--- Importamos la lógica nueva
import "../styles/AuthenticatedHeader.css"; 

export default function AuthenticatedHeader() {
  const [isOpen, setIsOpen] = useState(false);
  const [userLevel, setUserLevel] = useState(null);

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    // Escuchamos los puntos en tiempo real para animar la barra
    const unsub = listenToProgress(user.uid, (data) => {
      const points = data?.points || 0;
      const levelData = calculateLevel(points);
      setUserLevel({ points, ...levelData });
    });

    return () => unsub();
  }, []);

  return (
    <nav className="main-navbar">
      {/* 1. LOGO + INFORMACIÓN DE NIVEL (Nuevo) */}
      <div className="nav-left" style={{display:'flex', alignItems:'center', gap:'15px'}}>
        <div className="nav-brand">DELTA</div>
        
        {/* BARRA DE EXPERIENCIA MINI */}
        {userLevel && (
          <div className="xp-widget" title={`Faltan ${userLevel.pointsToNext} pts para subir`}>
            <div className="rank-badge" style={{backgroundColor: userLevel.rankColor + '20', color: userLevel.rankColor}}>
              {userLevel.rankName}
            </div>
            <div className="xp-track">
              <div 
                className="xp-fill" 
                style={{
                  width: `${userLevel.progressPercent}%`, 
                  background: userLevel.rankColor
                }} 
              />
            </div>
          </div>
        )}
      </div>

      {/* 2. HAMBURGUESA */}
      <div className="hamburger" onClick={() => setIsOpen(!isOpen)}>
        <svg viewBox="0 0 24 24" width="28" height="28" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <line x1="3" y1="12" x2="21" y2="12"></line>
          <line x1="3" y1="6" x2="21" y2="6"></line>
          <line x1="3" y1="18" x2="21" y2="18"></line>
        </svg>
      </div>

      {/* 3. MENU */}
      <div className={`nav-links ${isOpen ? "open" : ""}`}>
        <Link to="/dashboard" onClick={() => setIsOpen(false)}>Panel</Link>
        <Link to="/goals" onClick={() => setIsOpen(false)}>Mis Metas</Link>
        <Link to="/units" onClick={() => setIsOpen(false)}>Unidades</Link>
        
        <button 
          className="nav-logout" 
          onClick={() => {
            setIsOpen(false);
            signOut(auth);
          }}
        >
          Cerrar Sesión
        </button>
      </div>
    </nav>
  );
}