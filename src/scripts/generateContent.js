// Script para crear la estructura src/data/content y los archivos para cada materia
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..", "src", "data", "content");

const materias = [
  { slug: "espanol", title: "Español", id: "esp" },
  { slug: "matematicas", title: "Matemáticas", id: "mat" },
  { slug: "fisica", title: "Física", id: "fis" },
  { slug: "quimica", title: "Química", id: "quim" },
  { slug: "biologia", title: "Biología", id: "bio" },
  { slug: "geografia", title: "Geografía", id: "geo" },
  { slug: "historia-universal", title: "Historia Universal", id: "hist-univ" },
  { slug: "historia-mexico", title: "Historia de México", id: "hist-mx" },
  { slug: "fce", title: "Formación Cívica y Ética", id: "fce" }
];

function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

function writeJson(filePath, obj) {
  fs.writeFileSync(filePath, JSON.stringify(obj, null, 2), "utf8");
}

function writeFile(filePath, content) {
  fs.writeFileSync(filePath, content, "utf8");
}

ensureDir(root);

materias.forEach((m) => {
  const dir = path.join(root, m.slug);
  ensureDir(dir);

  const info = {
    id: m.id,
    slug: m.slug,
    title: m.title,
    icon: "",
    description: `Info general de ${m.title}. Título, id e icono.`,
  };

  const unidad1 = {
    id: "unidad1",
    title: "Unidad 1 — Introducción",
    overview: `Resumen de la Unidad 1 de ${m.title}.`,
    lessons: [
      { id: `${m.id}-1-1`, title: "Lección 1", content: "Contenido de la lección 1..." },
      { id: `${m.id}-1-2`, title: "Lección 2", content: "Contenido de la lección 2..." }
    ]
  };

  const unidad2 = {
    id: "unidad2",
    title: "Unidad 2 — Profundización",
    overview: `Resumen de la Unidad 2 de ${m.title}.`,
    lessons: [
      { id: `${m.id}-2-1`, title: "Lección 1", content: "Contenido de la lección 1..." },
      { id: `${m.id}-2-2`, title: "Lección 2", content: "Contenido de la lección 2..." }
    ]
  };

  // index.js que exporta el contenido para facilitar import desde la app
  const indexJs = `import info from "./info.json";
import unidad1 from "./unidad1.json";
import unidad2 from "./unidad2.json";

export default {
  info,
  units: [unidad1, unidad2],
};\n`;

  writeJson(path.join(dir, "info.json"), info);
  writeJson(path.join(dir, "unidad1.json"), unidad1);
  writeJson(path.join(dir, "unidad2.json"), unidad2);
  writeFile(path.join(dir, "index.js"), indexJs);

  console.log("Created:", dir);
});

console.log("Estructura creada en:", root);