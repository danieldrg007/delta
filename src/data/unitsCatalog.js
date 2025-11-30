// Importamos los índices generados por tu script
import espanol from "./content/espanol/index.js";
import matematicas from "./content/matematicas/index.js";
import fisica from "./content/fisica/index.js";
import quimica from "./content/quimica/index.js";
import biologia from "./content/biologia/index.js";
import geografia from "./content/geografia/index.js";
import historiaUniv from "./content/historia_univ/index.js";
import historiaMx from "./content/historia_mx/index.js";
import civica from "./content/civica/index.js";

const catalog = {
  units: [
    espanol,
    matematicas,
    fisica,
    quimica,
    biologia,
    geografia,
    historiaUniv,
    historiaMx,
    civica
  ]
};

export default catalog;