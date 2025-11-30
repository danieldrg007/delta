import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { 
  CheckCircle, Volume2, VolumeX, ArrowRight, 
  Sparkles, RefreshCw, ChevronRight, Menu 
} from "lucide-react";

// --- IMPORTS DE DATOS Y LÓGICA ---
import unitsCatalog from "../../data/unitsCatalog"; 
import { auth } from "../../firebase/firebaseConfig";
import { listenToProgress, markLessonComplete } from "../../lib/progress";
import { generateLessonExplanation, generateQuizForLesson } from "../../lib/aiService"; 
import { renderLatexContent } from "../../lib/mathRenderer";
import "../../styles/UnitContentPage.css";

export default function UnitContentPage() {
  // =================================================
  // 1. HOOKS Y ESTADOS
  // =================================================
  const { subject, unitId: lessonId } = useParams(); 
  const unitId = subject; 
  const navigate = useNavigate();

  // Datos de la lección
  const [lesson, setLesson] = useState(null);
  const [nextLessonId, setNextLessonId] = useState(null);
  
  // Estado del Progreso
  const [completedState, setCompletedState] = useState(false);
  const [loadingComplete, setLoadingComplete] = useState(false);
  
  // Estados UI (Audio & IA)
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [generatingAI, setGeneratingAI] = useState(false);
  const [loadingQuiz, setLoadingQuiz] = useState(false);
  
  // Estados del Quiz
  const [currentQuizIndex, setCurrentQuizIndex] = useState(0);
  const [quizSelected, setQuizSelected] = useState(null);
  const [quizPassed, setQuizPassed] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [dynamicQuiz, setDynamicQuiz] = useState(null);

  // =================================================
  // 2. EFECTOS (CARGA DE DATOS)
  // =================================================
  
  // A) Cargar contenido local
  useEffect(() => {
    const unit = unitsCatalog.units.find((u) => u.id === unitId);
    if (!unit) return;

    const currentIdx = unit.lessons.findIndex((l) => l.id === lessonId);
    const foundLesson = unit.lessons[currentIdx];

    if (!foundLesson) {
      setLesson(null);
    } else {
      // Calcular siguiente lección
      if (currentIdx < unit.lessons.length - 1) {
        setNextLessonId(unit.lessons[currentIdx + 1].id);
      } else {
        setNextLessonId(null);
      }

      // Placeholders de seguridad
      if (!foundLesson.content) foundLesson.content = "<p><em>Contenido pendiente. Usa la IA.</em></p>";
      if (!foundLesson.quiz) foundLesson.quiz = [{ 
        question: "¿Listo para continuar?", options: ["Sí", "No"], correct: 0, explanation: "Adelante." 
      }];
      
      setLesson({ ...foundLesson });
    }
    
    // Resetear estados al cambiar de lección
    setCompletedState(false);
    resetQuizState();
    stopAudio();
  }, [unitId, lessonId]);

  // B) Escuchar progreso en Firebase
  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;
    const unsub = listenToProgress(user.uid, (progress) => {
      const unitProgress = progress?.units?.[unitId];
      if (unitProgress?.completedLessons?.[lessonId]) {
        setCompletedState(true);
        setQuizCompleted(true); 
      }
    });
    return () => unsub && unsub();
  }, [unitId, lessonId]);

  // =================================================
  // 3. FUNCIONES AUXILIARES
  // =================================================
  const resetQuizState = () => {
    setCurrentQuizIndex(0);
    setQuizSelected(null);
    setQuizPassed(false);
    setShowFeedback(false);
    setQuizCompleted(false);
    setDynamicQuiz(null);
  };

  const resetQuestionState = () => {
    setQuizSelected(null);
    setQuizPassed(false);
    setShowFeedback(false);
  };

  const getActiveQuizList = () => {
    if (dynamicQuiz) return dynamicQuiz;
    if (!lesson || !lesson.quiz) return [];
    return Array.isArray(lesson.quiz) ? lesson.quiz : [lesson.quiz];
  };

  // =================================================
  // 4. MANEJADORES DE EVENTOS (HANDLERS)
  // =================================================

  // --- Quiz ---
  const handleNextQuestion = () => {
    const quizList = getActiveQuizList();
    if (currentQuizIndex < quizList.length - 1) {
      setCurrentQuizIndex(prev => prev + 1);
      resetQuestionState();
    } else {
      setQuizCompleted(true);
    }
  };

  // --- IA ---
  const handleAIGeneration = async () => {
    if (!lesson) return;
    setGeneratingAI(true);
    try {
      const aiContent = await generateLessonExplanation(unitId, lesson.title);
      setLesson(prev => ({ ...prev, content: aiContent }));
    } catch (error) { alert("Error IA"); } 
    finally { setGeneratingAI(false); }
  };

  const handleGenerateQuiz = async () => {
    if (!lesson) return;
    setLoadingQuiz(true);
    try {
      const quizData = await generateQuizForLesson(unitId, lesson.title, lesson.content);
      if (quizData && quizData.questions) {
        setDynamicQuiz(quizData.questions);
        setCurrentQuizIndex(0);
        resetQuestionState();
        setQuizCompleted(false);
      }
    } catch (error) { console.error(error); } 
    finally { setLoadingQuiz(false); }
  };

  // --- Audio ---
  const toggleAudio = () => { 
    if (isSpeaking) { stopAudio(); } else {
      if (!lesson) return;
      const textToRead = lesson.content.replace(/<[^>]+>/g, ' ');
      const utterance = new SpeechSynthesisUtterance(textToRead);
      utterance.lang = "es-MX"; utterance.rate = 0.9;
      utterance.onend = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance); setIsSpeaking(true);
    }
  };
  const stopAudio = () => { window.speechSynthesis.cancel(); setIsSpeaking(false); };
  useEffect(() => { return () => stopAudio(); }, []);

  // --- Navegación y Completado ---
  const handleComplete = async () => {
    const user = auth.currentUser;
    if (!user) return;
    setLoadingComplete(true);
    try {
      await markLessonComplete(user.uid, unitId, lessonId);
      setCompletedState(true);
    } catch (err) { console.error(err); } 
    finally { setLoadingComplete(false); }
  };

  const handleGoToNext = () => {
    if (nextLessonId) navigate(`/units/${unitId}/${nextLessonId}`);
    else navigate(`/unit/${unitId}`);
  };

  // =================================================
  // 5. RENDERIZADO
  // =================================================
  if (!lesson) return <div className="loading-lesson">Cargando...</div>;

  const quizList = getActiveQuizList();
  const currentQuestion = quizList[currentQuizIndex];
  const hasQuiz = quizList.length > 0;

  return (
    <div className="content-page-container">
      
      {/* --- HEADER --- */}
      <header className="lesson-header">
        <button className="back-link" onClick={() => navigate(-1)}>← Volver</button>
        <button className={`audio-btn ${isSpeaking ? "speaking" : ""}`} onClick={toggleAudio}>
          {isSpeaking ? <VolumeX size={20} /> : <Volume2 size={20} />} {isSpeaking ? "Detener" : "Escuchar"}
        </button>
      </header>

      {/* --- TÍTULO E IA --- */}
      <h1 className="lesson-title">{lesson.title}</h1>
      <div style={{marginBottom: '30px'}}>
        <button onClick={handleAIGeneration} disabled={generatingAI} className="ai-explain-btn">
          <Sparkles size={18} /> {generatingAI ? "Escribiendo..." : "Explicar con IA"}
        </button>
      </div>

      {/* --- CONTENIDO --- */}
      <div className="lesson-html" dangerouslySetInnerHTML={{ __html: renderLatexContent(lesson.content) }} />

      <hr className="divider" />

      {/* --- ZONA DE EJERCICIOS --- */}
      {hasQuiz && !completedState && (
        <div className={`quiz-section ${dynamicQuiz ? "dynamic-mode" : ""}`}>
          <div className="quiz-header-row">
            <div>
              <h3 style={{margin:0}}>🧠 Ejercicios ({currentQuizIndex + 1}/{quizList.length})</h3>
              {dynamicQuiz && <small style={{color: '#6366f1'}}>Generado por IA</small>}
            </div>
            <button onClick={handleGenerateQuiz} disabled={loadingQuiz} className="ai-quiz-btn">
              <RefreshCw size={16} className={loadingQuiz ? "spin-anim" : ""} />
              {loadingQuiz ? "Creando..." : "Nuevos"}
            </button>
          </div>

          {!quizCompleted ? (
            <>
              <p className="quiz-question">{currentQuestion.question}</p>
              <div className="quiz-options">
                {currentQuestion.options.map((opt, idx) => (
                  <button
                    key={idx}
                    className={`quiz-opt-btn 
                      ${quizSelected === idx ? "selected" : ""}
                      ${showFeedback && idx === currentQuestion.correct ? "correct" : ""}
                      ${showFeedback && quizSelected === idx && idx !== currentQuestion.correct ? "wrong" : ""}
                    `}
                    onClick={() => !showFeedback && setQuizSelected(idx)}
                    disabled={showFeedback || quizPassed}
                  >
                    {opt}
                  </button>
                ))}
              </div>
              
              {!quizPassed && (
                <button 
                  className="check-answer-btn"
                  onClick={() => {
                    if(quizSelected===null) return;
                    const isCorrect = quizSelected === currentQuestion.correct;
                    setShowFeedback(true);
                    if(isCorrect) setQuizPassed(true);
                  }}
                  disabled={quizSelected === null}
                >
                  Comprobar
                </button>
              )}

              {showFeedback && (
                <div className={`feedback-msg ${quizPassed ? "success" : "error"}`}>
                  {quizPassed ? (
                    <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', width:'100%'}}>
                      <div><strong>¡Correcto!</strong><br/><small>{currentQuestion.explanation}</small></div>
                      <button className="next-q-btn" onClick={handleNextQuestion}>
                        {currentQuizIndex < quizList.length - 1 ? "Siguiente" : "Finalizar"} <ChevronRight size={16} />
                      </button>
                    </div>
                  ) : (
                    <>Incorrecto. <button onClick={resetQuestionState} className="retry-btn">Reintentar</button></>
                  )}
                </div>
              )}
            </>
          ) : (
            <div className="quiz-finished-state">
              <h3>🎉 ¡Ejercicios completados!</h3>
              <p>Ya puedes marcar esta lección como terminada.</p>
            </div>
          )}
        </div>
      )}

      {/* --- BANNER DE ÉXITO (Solo si ya completó) --- */}
      {completedState && (
        <div className="completion-banner-compact">
          <CheckCircle size={20} /> 
          <span>¡Lección completada con éxito!</span>
        </div>
      )}

      {/* --- NAVEGACIÓN INFERIOR (SIEMPRE VISIBLE) --- */}
      <div className="nav-actions-row" style={{marginTop: '30px'}}>
        
        {/* BOTÓN 1: Volver al Temario (Siempre disponible) */}
        <button className="nav-action-btn secondary" onClick={() => navigate(`/unit/${unitId}`)}>
          <Menu size={18} />
          <span>Temario</span>
        </button>

        {/* BOTÓN 2: Acción Principal (Completar o Siguiente) */}
        {!completedState ? (
          <button
            className="nav-action-btn primary"
            onClick={handleComplete}
            disabled={(!quizCompleted && hasQuiz) || loadingComplete}
            style={{opacity: (!quizCompleted && hasQuiz) ? 0.5 : 1}}
          >
            {loadingComplete ? "Guardando..." : (
              <>
                <span>{!quizCompleted && hasQuiz ? "Termina los ejercicios" : "Marcar como Terminada"}</span>
                {(!quizCompleted && hasQuiz) ? "" : <CheckCircle size={18} />}
              </>
            )}
          </button>
        ) : (
          <button className="nav-action-btn primary" onClick={handleGoToNext}>
            <span>{nextLessonId ? "Siguiente Lección" : "Finalizar Unidad"}</span>
            <ArrowRight size={18} />
          </button>
        )}

      </div>

    </div>
  );
}