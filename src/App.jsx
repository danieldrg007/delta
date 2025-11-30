import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "./firebase/firebaseConfig";

// Layouts
import PublicHeader from "./layout/PublicHeader";
import AuthenticatedHeader from "./layout/AuthenticatedHeader";

// Páginas Públicas
import Homepage from "./pages/Homepage";
import LoginPage from "./auth/LoginPage";
import RegisterPage from "./auth/RegisterPage";

// Páginas Privadas
import DashboardPage from "./pages/DashboardPage";
import GoalsPage from "./pages/GoalsPage";
import PricingPage from "./pages/PricingPage"; // <--- Importado aquí
import AdminPage from "./pages/AdminPage";     
import ExamPage from "./pages/private/ExamPage";
import UnitsPage from "./pages/private/UnitsPage";
import UnitDetailPage from "./pages/private/UnitDetailPage";
import UnitContentPage from "./pages/private/UnitContentPage";

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh" }}>
        Cargando DELTA...
      </div>
    );
  }

  return (
    <BrowserRouter>
      {!user ? <PublicHeader /> : <AuthenticatedHeader />}

      <Routes>
        {!user ? (
          // --- RUTAS PÚBLICAS (NO LOGUEADO) ---
          <>
            <Route path="/" element={<Homepage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            {/* Redirigir cualquier desconocido al home */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </>
        ) : (
          // --- RUTAS PRIVADAS (LOGUEADO) ---
          <>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />

            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/goals" element={<GoalsPage />} />
            
            {/* 💰 RUTA DE PRECIOS AGREGADA AQUÍ */}
            <Route path="/pricing" element={<PricingPage />} />

            {/* Materias y Lecciones */}
            <Route path="/units" element={<UnitsPage />} />
            <Route path="/unit/:id" element={<UnitDetailPage />} />
            <Route path="/units/:subject/:unitId" element={<UnitContentPage />} />

            {/* Simulador */}
            <Route path="/exam" element={<ExamPage />} />

            {/* 🛡️ RUTA DE ADMIN (Solo tú) */}
            {user.email === "danieldrg007@gmail.com" && (
              <Route path="/admin" element={<AdminPage />} />
            )}

            {/* Si intenta entrar a una ruta que no existe, va al Dashboard */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </>
        )}
      </Routes>
    </BrowserRouter>
  );
}