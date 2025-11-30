import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { db, auth } from "../../firebase/firebaseConfig";
import { collection, addDoc, getDocs } from "firebase/firestore";
import { Clock, AlertCircle, PlayCircle } from "lucide-react"; 
import "../../styles/ExamPage.css"; 

export default function ExamPage() {
  const navigate = useNavigate();
  
  // --- ESTADOS DE CONTROL ---
  // const [isCheckingPlan, setIsCheckingPlan] = useState(true); // <--- APAGADO
  const [loading, setLoading] = useState(true); 
  
  // --- ESTADOS DEL EXAMEN ---
  const [questions, setQuestions] = useState([]);
  const [examStarted, setExamStarted] = useState(false); 
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [answers, setAnswers] = useState({});
  const [finished, setFinished] = useState(false);
  
  // --- ESTADOS DE RESULTADOS ---
  const [score, setScore] = useState(0);
  const [breakdown, setBreakdown] = useState({});

  // --- CRONÓMETRO (3 Horas = 10800 segundos) ---
  const [timeLeft, setTimeLeft] = useState(3 * 60 * 60); 

  // ============================================================
  // 1. CARGAR PREGUNTAS (Directo, sin candado)
  // ============================================================
  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "questions"));
        const docs = [];
        querySnapshot.forEach((doc) => {
          docs.push({ id: doc.id, ...doc.data() });
        });
        
        if (docs.length > 0) {
            // Simulacro Real: 128 preguntas aleatorias
            const shuffled = docs.sort(() => 0.5 - Math.random()).slice(0, 128); 
            setQuestions(shuffled);
        } else {
            setQuestions([]);
        }
      } catch (error) {
        console.error("Error cargando preguntas:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchQuestions();
  }, []); // Ya no depende de isCheckingPlan

  // ============================================================
  // 2. LÓGICA DEL CRONÓMETRO
  // ============================================================
  useEffect(() => {
    if (!examStarted || finished) return;

    const timerId = setInterval(() => {
      setTimeLeft((prevTime) => {
        if (prevTime <= 1) {
          clearInterval(timerId);
          finishExam(); // ¡Tiempo agotado!
          return 0;
        }
        return prevTime - 1;
      });
    }, 1000);

    return () => clearInterval(timerId);
  }, [examStarted, finished]);

  const formatTime = (seconds) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h}:${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
  };

  // ============================================================
  // 3. LÓGICA DE RESPUESTAS Y NAVEGACIÓN
  // ============================================================
  const handleOptionSelect = (index) => {
    setSelectedOption(index);
    setAnswers({ ...answers, [questions[currentIndex].id]: index });
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
      const nextId = questions[currentIndex + 1].id;
      setSelectedOption(answers[nextId] ?? null);
    } else {
      finishExam();
    }
  };

  const finishExam = async () => {
    let totalScore = 0;
    const subjectBreakdown = {};

    questions.forEach((q) => {
      if (!subjectBreakdown[q.subject]) {
        subjectBreakdown[q.subject] = { correct: 0, total: 0 };
      }
      subjectBreakdown[q.subject].total += 1;

      if (answers[q.id] === q.correctAnswer) {
        totalScore += 1;
        subjectBreakdown[q.subject].correct += 1;
      }
    });

    setScore(totalScore);
    setBreakdown(subjectBreakdown);
    setFinished(true);

    if (auth.currentUser) {
      try {
        await addDoc(collection(db, "users", auth.currentUser.uid, "exams"), {
          date: new Date(),
          score: totalScore,
          total: questions.length,
          type: "simulacro",
          breakdown: subjectBreakdown
        });
      } catch (error) {
        console.error("Error guardando resultado:", error);
      }
    }
  };

  // ============================================================
  // 4. RENDERIZADO DE VISTAS
  // ============================================================

  // VISTA 1: CARGANDO PREGUNTAS
  if (loading) return <div className="loading-screen">Preparando simulacro... ⏳</div>;

  // VISTA 2: ERROR (Base vacía)
  if (!questions || questions.length === 0) {
    return (
      <div className="exam-container error-view">
        <h2>⚠️ Base de datos vacía</h2>
        <p>No se encontraron preguntas cargadas.</p>
        <button className="primary-btn" onClick={() => navigate("/dashboard")}>Volver</button>
      </div>
    );
  }

  // VISTA 3: SALA DE ESPERA (Instrucciones)
  if (!examStarted) {
    return (
      <div className="exam-container intro-view">
        <div className="intro-card">
          <h1>🎓 Simulacro de Examen</h1>
          <p className="intro-desc">Estás a punto de iniciar una simulación real del examen de admisión.</p>
          
          <div className="intro-stats">
            <div className="stat-box">
              <span className="stat-label">Preguntas</span>
              <span className="stat-num">{questions.length}</span>
            </div>
            <div className="stat-box">
              <span className="stat-label">Tiempo</span>
              <span className="stat-num">3h 00m</span>
            </div>
            <div className="stat-box">
              <span className="stat-label">Materia</span>
              <span className="stat-num">Global</span>
            </div>
          </div>

          <ul className="intro-rules">
            <li><AlertCircle size={16}/> No podrás pausar el tiempo una vez inicies.</li>
            <li><AlertCircle size={16}/> Al final verás tu desglose por materias.</li>
            <li><AlertCircle size={16}/> Trata de no usar calculadora ni internet.</li>
          </ul>

          <button className="start-exam-btn" onClick={() => setExamStarted(true)}>
            <PlayCircle size={20} /> COMENZAR AHORA
          </button>
        </div>
      </div>
    );
  }

  // VISTA 4: RESULTADOS
  if (finished) { 
    return (
      <div className="exam-container result-view">
        <h1>¡Simulacro Terminado! 🏁</h1>
        <div className="score-circle">
          <span>{score}</span>
          <small>de {questions.length}</small>
        </div>
        
        <div className="breakdown-container">
          <h3>📊 Rendimiento por Materia</h3>
          <div className="breakdown-grid">
            {Object.keys(breakdown).map((subject) => {
              const data = breakdown[subject];
              const percent = Math.round((data.correct / data.total) * 100);
              let color = "#ef4444";
              if (percent >= 60) color = "#f59e0b";
              if (percent >= 80) color = "#22c55e";

              return (
                <div key={subject} className="subject-bar">
                  <div className="bar-info">
                    <strong>{subject}</strong>
                    <span>{data.correct}/{data.total} ({percent}%)</span>
                  </div>
                  <div className="bar-track">
                    <div style={{width: `${percent}%`, background: color, height: '100%'}}></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <button className="primary-btn" style={{marginTop: '30px'}} onClick={() => navigate("/dashboard")}>
          Volver al Panel
        </button>
      </div>
    );
  }

  // VISTA 5: EL EXAMEN (Pregunta Activa)
  const currentQ = questions[currentIndex];

  return (
    <div className="exam-container">
      <div className="exam-header">
        <div className="progress-text">
          Pregunta <strong>{currentIndex + 1}</strong> de {questions.length}
        </div>
        
        <div className={`timer-badge ${timeLeft < 300 ? "low-time" : ""}`}>
          <Clock size={18} />
          <span>{formatTime(timeLeft)}</span>
        </div>
      </div>

      <div className="question-card">
        <span className="subject-badge-exam">{currentQ.subject}</span>
        <h2 className="question-text">{currentQ.question}</h2>
        
        <div className="options-grid">
          {currentQ.options.map((opt, idx) => (
            <button
              key={idx}
              className={`option-btn ${selectedOption === idx ? "selected" : ""}`}
              onClick={() => handleOptionSelect(idx)}
            >
              <span className="opt-letter">{String.fromCharCode(65 + idx)}</span>
              {opt}
            </button>
          ))}
        </div>
      </div>

      <div className="exam-footer">
        <button 
          className="nav-btn" 
          disabled={currentIndex === 0}
          onClick={() => setCurrentIndex(currentIndex - 1)}
        >
          Anterior
        </button>
        <button 
          className="primary-btn" 
          onClick={handleNext}
          disabled={selectedOption === null && !answers[currentQ.id]}
        >
          {currentIndex === questions.length - 1 ? "Finalizar" : "Siguiente"}
        </button>
      </div>
    </div>
  );
}