// src/components/UnitCard.jsx
import React from "react";
export default function UnitCardPro({ unit, onOpen }) {
  const progressPercent = Math.round((unit.progress || 0) * 100);
  return (
    <div className={`unit-card ${unit.locked ? "unit-locked" : ""}`} onClick={() => !unit.locked && onOpen(unit)}>
      {unit.locked && <Lock className="lock-icon" />}
      <h3>{unit.title}</h3>
      <p>{unit.lessonsCount} lecciones</p>

      <div className="progress-wrapper">
        <div className="progress-bar" style={{ width: `${progressPercent}%` }} />
      </div>

      <small style={{ marginTop: 8 }}>{progressPercent}% completado</small>
    </div>
  );
}
