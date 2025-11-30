import katex from "katex";

/**
 * Busca patrones de LaTeX ($...$ o $$...$$) en un string HTML
 * y los reemplaza por el HTML generado por KaTeX.
 */
export function renderLatexContent(htmlContent) {
  if (!htmlContent) return "";

  // 1. Reemplazar Bloques de Ecuaciones: $$ ... $$
  let processed = htmlContent.replace(/\$\$([\s\S]+?)\$\$/g, (match, tex) => {
    try {
      return katex.renderToString(tex, { displayMode: true, throwOnError: false });
    } catch (err) {
      return match; // Si falla, devuelve el texto original
    }
  });

  // 2. Reemplazar Ecuaciones en Línea: $ ... $
  processed = processed.replace(/\$([^\$\n]+?)\$/g, (match, tex) => {
    try {
      return katex.renderToString(tex, { displayMode: false, throwOnError: false });
    } catch (err) {
      return match;
    }
  });

  return processed;
}