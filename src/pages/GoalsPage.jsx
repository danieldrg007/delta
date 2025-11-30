import { useState, useEffect } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { auth, db } from "../firebase/firebaseConfig";
import schoolsData from "../data/schoolsData.json";
import { Trophy, School, Trash2, Plus, Save, CheckCircle, Search } from "lucide-react"; 
import "../styles/GoalsPage.css";

export default function GoalsPage() {
  const [myGoals, setMyGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState("TODOS"); // TODOS, UNAM, IPN

  // 1. Cargar metas
  useEffect(() => {
    const loadGoals = async () => {
      const user = auth.currentUser;
      if (!user) return;
      try {
        const docRef = doc(db, "users", user.uid, "goals", "selection"); // Ruta corregida a tu estructura nueva
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setMyGoals(docSnap.data().list || []);
        }
      } catch (error) {
        console.error("Error cargando metas:", error);
      } finally {
        setLoading(false);
      }
    };
    loadGoals();
  }, []);

  // 2. Acciones
  const addSchool = (school) => {
    if (myGoals.length >= 10) return alert("Máximo 10 opciones.");
    if (myGoals.find((g) => g.id === school.id)) return;
    setMyGoals([...myGoals, school]);
  };

  const removeSchool = (schoolId) => {
    setMyGoals(myGoals.filter((g) => g.id !== schoolId));
  };

  const saveGoals = async () => {
    const user = auth.currentUser;
    if (!user) return;
    setSaving(true);
    try {
      const docRef = doc(db, "users", user.uid, "goals", "selection");
      await setDoc(docRef, { list: myGoals, updatedAt: new Date() });
      // Simular delay para feedback visual
      setTimeout(() => setSaving(false), 800);
    } catch (error) {
      console.error(error);
      setSaving(false);
    }
  };

  // 3. Filtrado
  const filteredSchools = schoolsData.filter(school => {
    if (filter === "TODOS") return true;
    return school.institution === filter;
  });

  if (loading) return <div className="loading-goals">Cargando catálogo...</div>;

  const progressPercent = (myGoals.length / 10) * 100;

 // (solo estructura con clases nuevas — no cambia lógica)
return (
  <div className="goals-wrapper">

    <header className="goals-header">
      <h1 className="title">
        <Trophy className="icon"/> Mis Metas Educativas
      </h1>
      <p className="subtitle">
        Diseña tu futuro seleccionando hasta 10 opciones.
      </p>

      <div className="progress-box">
        <div className="progress-info">
          <span>Opciones seleccionadas</span>
          <strong>{myGoals.length} / 10</strong>
        </div>

        <div className="progress-track">
          <div 
            className="progress-bar"
            style={{width: `${progressPercent}%`}}
          />
        </div>
      </div>
    </header>

    <div className="goals-body">

      {/* --- LISTA DE SELECCIÓN --- */}
      <section className="selected-panel">
        <div className="panel-header">
          <h3>Mi Lista Prioritaria</h3>

          <button 
            className={`save-btn ${saving ? "saving" : ""}`} 
            onClick={saveGoals}
            disabled={saving}
          >
            {saving ? <CheckCircle size={18}/> : <Save size={18}/>}
            {saving ? "Guardado" : "Guardar Lista"}
          </button>
        </div>

        {myGoals.length === 0 ? (
          <div className="empty-box">
            <School size={40}/>
            <p>Tu lista está vacía.</p>
          </div>
        ) : (
          <div className="selected-list">
            {myGoals.map((school, i) => (
              <div key={school.id} className="selected-item">
                <div className="rank">{i + 1}</div>
                <div className="info">
                  <span className={`tag ${school.institution}`}>{school.institution}</span>
                  <h4>{school.name}</h4>
                  <small>Pide <strong>{school.minScore}</strong> aciertos</small>
                </div>

                <button onClick={() => removeSchool(school.id)} className="remove-btn">
                  <Trash2 size={18}/>
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* --- CATÁLOGO --- */}
      <section className="catalog-panel">
        
        <div className="filters">
          {["TODOS", "UNAM", "IPN"].map(f => (
            <button
              key={f}
              className={`filter-btn ${filter === f ? "active" : ""}`}
              onClick={() => setFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>

        <div className="catalog-grid">
          {filteredSchools.map((school) => {
            const isSelected = myGoals.some(g => g.id === school.id);
            return (
              <div key={school.id} className={`card ${isSelected ? "selected" : ""}`}>
                <div className="card-header">
                  <span className={`tag mini ${school.institution}`}>{school.institution}</span>
                  <span className="score">{school.minScore} pts</span>
                </div>

                <h4>{school.name}</h4>

                <button 
                  className="add-btn"
                  disabled={isSelected || myGoals.length >= 10}
                  onClick={() => addSchool(school)}
                >
                  {isSelected ? "Seleccionada" : <><Plus size={16}/> Agregar</>}
                </button>
              </div>
            )
          })}
        </div>

      </section>
    </div>
  </div>
);

}