// src/lib/levelSystem.js

export const RANKS = [
    { name: "Novato", minPoints: 0, color: "#94a3b8" },         // Gris
    { name: "Estudiante", minPoints: 100, color: "#3b82f6" },    // Azul
    { name: "Aplicado", minPoints: 300, color: "#8b5cf6" },      // Violeta
    { name: "Sobresaliente", minPoints: 600, color: "#eab308" }, // Dorado
    { name: "Experto", minPoints: 1000, color: "#f97316" },      // Naranja
    { name: "Maestro ECOEMS", minPoints: 2000, color: "#ef4444" } // Rojo Legendario
  ];
  
  export function calculateLevel(points = 0) {
    // 1. Calcular Rango Actual
    // Buscamos el rango más alto que tenga minPoints <= puntos actuales
    let currentRank = RANKS[0];
    let nextRank = RANKS[1];
  
    for (let i = 0; i < RANKS.length; i++) {
      if (points >= RANKS[i].minPoints) {
        currentRank = RANKS[i];
        nextRank = RANKS[i + 1] || null; // Si no hay siguiente, es el nivel máximo
      } else {
        break; 
      }
    }
  
    // 2. Calcular Progreso al siguiente nivel
    let progress = 100; // Por defecto lleno si es nivel máximo
    let pointsToNext = 0;
  
    if (nextRank) {
      const range = nextRank.minPoints - currentRank.minPoints;
      const earnedInRank = points - currentRank.minPoints;
      progress = Math.floor((earnedInRank / range) * 100);
      pointsToNext = nextRank.minPoints - points;
    }
  
    return {
      rankName: currentRank.name,
      rankColor: currentRank.color,
      progressPercent: progress,
      pointsToNext: pointsToNext,
      isMaxLevel: !nextRank
    };
  }