import { seedQuestions } from "../scripts/seedQuestions";
import { useNavigate } from "react-router-dom";

export default function AdminPage() {
  const navigate = useNavigate();

  return (
    <div style={{ padding: 40, textAlign: "center" }}>
      <h1>⚙️ Panel Secreto de Administrador</h1>
      <p>Utiliza este botón solo cuando actualices el archivo questionsBank.json</p>
      
      <button 
        onClick={seedQuestions}
        style={{
          backgroundColor: "#ef4444", color: "white", padding: "15px 30px",
          fontSize: "1.2rem", borderRadius: "8px", border: "none", cursor: "pointer",
          marginTop: "20px"
        }}
      >
        🚀 SUBIR NUEVAS PREGUNTAS A LA NUBE
      </button>

      <br /><br />
      
      <button onClick={() => navigate("/dashboard")}>
        ← Volver al Dashboard
      </button>
    </div>
  );
}