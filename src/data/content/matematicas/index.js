import info from "./info.json";

// 1. Importar los archivos (CUIDANDO LOS NOMBRES)
import unidad1 from "./unidad1.json";
import unidad2 from "./unidad2.json";
import unidad3 from "./unidad3.json";
import unidad4 from "./unidad4.json";
import unidad5 from "./unidad5.json";
import unidad6 from "./unidad6.json";
import unidad7 from "./unidad7.json";
import unidad8 from "./unidad8.json";
import unidad9 from "./unidad9.json";   // <--- Corregido
import unidad10 from "./unidad10.json"; // <--- Corregido
import unidad11 from "./unidad11.json"; // <--- Corregido
import unidad12 from "./unidad12.json"; // <--- Corregido
import unidad13 from "./unidad13.json"; // <--- Corregido
import unidad14 from "./unidad14.json"; // <--- Corregido
import unidad15 from "./unidad15.json"; // <--- Corregido
import unidad16 from "./unidad16.json"; // <--- Corregido

export default {
  ...info,
  lessons: [
    // 2. Agregar a la lista maestra
    ...unidad1,
    ...unidad2,
    ...unidad3,
    ...unidad4,
    ...unidad5,
    ...unidad6,
    ...unidad7,
    ...unidad8,
    ...unidad9,
    ...unidad10,
    ...unidad11,
    ...unidad12,
    ...unidad13,
    ...unidad14,
    ...unidad15,
    ...unidad16,
  ]
};