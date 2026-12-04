// ==========================================================
// IR A UNA PIEZA Y RECORRER LA PARED (v1.115)
// ----------------------------------------------------------
// De la revisión del flujo (Leandro: "sí, seguí con eso"): elegir piezas en
// el 3D cuesta (las finitas no se agarran). Ahora:
//   - buscarPiezas: escribir el código de corte ("5.13f"), el tipo, la pared
//     o la medida ("columna frente 4,95") y elegir de la lista;
//   - recorridoDeLaPared: con una pieza elegida, ◀ ▶ pasan a la anterior y a
//     la siguiente de la misma pared (o piso, techo…), de izquierda a derecha
//     y de abajo hacia arriba.
// ==========================================================

import { coincide } from './buscar.js';
import { zonaDePieza } from './armado.js';
import { idBase } from './crucesElegidos.js';

const medio = (p) => p.desde.map((v, i) => (v + p.hasta[i]) / 2);

/**
 * Las piezas que coinciden con lo escrito (todas las palabras, sin tildes; ver buscar.js).
 * @param texto (p) => el texto de cada pieza (nombre, pared, medida, código)
 * @param maximo cuántas devolver
 */
export function buscarPiezas(piezas, busqueda, texto, maximo = 8) {
  if (!String(busqueda ?? '').trim()) return [];
  return piezas.filter((p) => coincide(`${texto(p)} ${p.id}`, busqueda)).slice(0, maximo);
}

/**
 * Las piezas de la misma zona que la elegida, en orden para recorrerlas, y dónde está la elegida.
 * Orden: a lo largo de la pared (x o z, la que más cambia en esa zona), después de abajo hacia arriba.
 * Los tramos de una misma pieza van juntos.
 * @returns { ids, indice, zona }
 */
export function recorridoDeLaPared(pieza, piezas) {
  if (!pieza?.desde) return { ids: [], indice: -1, zona: null };
  const zona = zonaDePieza(pieza);
  const deLaZona = piezas.filter((p) => p.desde && zonaDePieza(p) === zona);
  const rango = (k) => {
    const v = deLaZona.map((p) => medio(p)[k]);
    return Math.max(...v) - Math.min(...v);
  };
  const eje = rango(0) >= rango(2) ? 0 : 2;
  const redondear = (v) => Math.round(v * 100) / 100; // al cm: dos piezas "en el mismo lugar" van por altura
  const ordenadas = [...deLaZona].sort((a, b) => redondear(medio(a)[eje]) - redondear(medio(b)[eje])
    || medio(a)[1] - medio(b)[1] || idBase(a.id).localeCompare(idBase(b.id)) || a.id.localeCompare(b.id));
  const ids = ordenadas.map((p) => p.id);
  return { ids, indice: ids.indexOf(pieza.id), zona };
}
