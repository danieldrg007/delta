// src/lib/aiService.js

// 1. Limpiamos la clave de espacios accidentales
const API_KEY = (import.meta.env.VITE_GROQ_API_KEY || "").trim();

export async function generateLessonExplanation(subject, topic) {
  
  // Diagnóstico inicial
  if (!API_KEY) {
    console.error("🚨 ERROR CRÍTICO: No se detecta la API Key.");
    console.log("Asegúrate de que el archivo .env está en la raíz y reinicia la terminal.");
    throw new Error("Falta API Key");
  }

  console.log("🤖 Conectando con Groq para explicar:", topic);

  const prompt = `
    Actúa como un profesor experto de preparatoria en México (UNAM/IPN).
    Explica el tema "${topic}" de la materia "${subject}".
    
    Estructura de respuesta (HTML puro, sin markdown):
    <h3>${topic}</h3>
    <p>Explicación clara y sencilla...</p>
    <ul>
      <li>Punto clave 1</li>
      <li>Punto clave 2</li>
    </ul>
    <p><strong>Ejemplo:</strong> ...</p>
    <br>
    <small>💡 Tip para el examen: ...</small>
  `;

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${API_KEY}`
      },
      body: JSON.stringify({
        // Usamos Llama 3 8B que es muy rápido y estable
        model: "llama-3.1-8b-instant",

        messages: [
          { role: "system", content: "Responde siempre en formato HTML válido, sin bloques de código ```html." },
          { role: "user", content: prompt }
        ],
        temperature: 0.5,
        max_tokens: 1000
      })
    });

    // --- AQUÍ ESTÁ EL TRUCO PARA EL ERROR 400 ---
    if (!response.ok) {
      const errorText = await response.text(); // Leemos el error real del servidor
      console.error("❌ Error de Groq (Detalles):", errorText);
      throw new Error(`Fallo en la API: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    return data.choices[0].message.content;

  } catch (error) {
    console.error("❌ Error final:", error);
    throw error;
  }
}
// ... (tu código anterior sigue igual)

// NUEVA FUNCIÓN: Generar Quiz JSON
export async function generateQuizForLesson(subject, topic, content) {
    if (!API_KEY) throw new Error("Falta API Key");
  
    const prompt = `
      Eres un generador de exámenes. Basado en el tema "${topic}" de la materia "${subject}".
      
      Tu tarea: Genera 3 preguntas de opción múltiple para evaluar al alumno.
      
      IMPORTANTE: Tu respuesta debe ser ESTRICTAMENTE un objeto JSON válido con esta estructura exacta, sin texto extra antes ni después:
      
      {
        "questions": [
          {
            "question": "¿Pregunta 1?",
            "options": ["Opción A", "Opción B", "Opción C", "Opción D"],
            "correct": 0,
            "explanation": "Por qué esta es la correcta..."
          },
          ... (2 preguntas más)
        ]
      }
    `;
  
    try {
      const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${API_KEY}`
        },
        body: JSON.stringify({
          model: "llama-3.1-8b-instant", // Modelo rápido
          messages: [
            { role: "system", content: "Eres una API que SOLO responde JSON válido." },
            { role: "user", content: prompt }
          ],
          temperature: 0.3, // Baja temperatura para ser preciso
          response_format: { type: "json_object" } // Forzamos JSON
        })
      });
  
      if (!response.ok) throw new Error("Error generando quiz");
  
      const data = await response.json();
      // Parseamos el texto JSON que devuelve la IA
      return JSON.parse(data.choices[0].message.content);
  
    } catch (error) {
      console.error("❌ Error en Quiz IA:", error);
      return null;
    }
  }