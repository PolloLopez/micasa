/**
 * v1.135 (Leandro: "eliminé una columna de una pared y ahora al volver a ingresar que quiero 3 columnas, la columna no
 * vuelve a aparecer"). Las columnas se llaman por su lugar (col:x,z): si sacaste una a mano y después pedís otra vez
 * N columnas en esa pared, la nueva cae en el mismo lugar, se llama igual y seguía "eliminada".
 * Ahora: cuando cambiás la cantidad (o la separación) de columnas de una pared, las columnas de ESA pared vuelven todas
 * (se sacan de params.piezasEliminadas). Pedir "3 columnas" es pedir que estén las 3.
 */
import { generarEstructura, listarPiezas } from './estructura.js';

const RUTA_COLUMNAS = /^paredes\.([A-D])\.separacionVerticales$/;

/** ¿El cambio es la cantidad o separación de columnas de una pared? Devuelve el lado o null. */
export function ladoDeColumnas(ruta) {
  return RUTA_COLUMNAS.exec(ruta ?? '')?.[1] ?? null;
}

/** Las eliminadas (de `eliminadas`) que son columnas de cada pared, con UNA sola vuelta de la obra: { A: [ids], … }. */
export function columnasSacadasPorPared(params, aberturas, catalogo) {
  const eliminadas = params.piezasEliminadas ?? [];
  if (!eliminadas.some((id) => id.startsWith('col:'))) return {};
  const columnas = listarPiezas(generarEstructura({ ...params, piezasEliminadas: [] }, aberturas, catalogo)).filter((p) => p.id.startsWith('col:'));
  const resultado = {};
  ['A', 'B', 'C', 'D'].forEach((lado) => {
    const ids = new Set(columnas.filter((p) => (p.grupos ?? []).includes(lado)).map((p) => p.id.split('~')[0]));
    const sacadas = eliminadas.filter((id) => esTramoDe(id, ids));
    if (sacadas.length) resultado[lado] = sacadas;
  });
  return resultado;
}

/** ¿La eliminada `id` es una de esas columnas (o un tramo suyo: id~1, :abajo, :arriba)? */
function esTramoDe(id, ids) {
  const base = id.split('~')[0];
  return ids.has(base) || [...ids].some((c) => base.startsWith(`${c.replace(/:(abajo|arriba)$/, '')}:`));
}

/**
 * Los params con las columnas de esa pared otra vez puestas (si no cambia nada, los mismos params).
 * @param nuevos  los params ya con el cambio de columnas
 */
export function devolverColumnasDeLaPared(nuevos, ruta, aberturas, catalogo) {
  const lado = ladoDeColumnas(ruta);
  const eliminadas = nuevos.piezasEliminadas ?? [];
  if (!lado || eliminadas.length === 0) return nuevos;
  // Las columnas que la pared tiene con el cambio, armando la obra SIN lo eliminado (si no, las sacadas no aparecen).
  const sinEliminar = generarEstructura({ ...nuevos, piezasEliminadas: [] }, aberturas, catalogo);
  const ids = new Set(listarPiezas(sinEliminar).filter((p) => p.id.startsWith('col:') && (p.grupos ?? []).includes(lado))
    .map((p) => p.id.split('~')[0]));
  // Una eliminada es de esas columnas si es la misma (o un tramo suyo: id~1, :abajo, :arriba).
  const quedan = eliminadas.filter((id) => !esTramoDe(id, ids));
  return quedan.length === eliminadas.length ? nuevos : { ...nuevos, piezasEliminadas: quedan };
}
