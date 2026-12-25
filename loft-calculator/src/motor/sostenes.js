// ==========================================================
// SOSTENES VERTICALES DEBAJO DE LAS FAJAS (v1.117)
// ----------------------------------------------------------
// Pedido de Leandro (4/12): "en los horizontales debo agregar verticales de
// sostén… debajo de las fajas, y cortes entre las mismas".
//
// A una faja (o cualquier horizontal de pared) se le ponen N verticales
// cortos repartidos parejo a lo largo, que van desde la pieza de ABAJO (otra
// faja, la solera o el borde del piso) hasta la faja, cortados contra las dos
// (cara a cara, menos la luz para soldar). Se guarda en params.sostenes:
//   { idDeLaFaja: { cantidad: n } }   n sostenes repartidos parejo
//   { idDeLaFaja: { cada: m } }       uno cada m metros (los que entren)
//   { idDeLaFaja: { en: [m, …] } }    v1.120: donde los pongas (metros desde la punta "desde"
//                                     de la faja, la primera que nombra el panel)
// Si en un lugar ya hay un vertical (columna, montante, jamba), ese sostén
// no se pone. Son piezas tipo 'sosten' (van con el perfil de los montantes).
// ==========================================================

import { medidaVista } from './uniones.js';
import { idBase } from './crucesElegidos.js';
import { LADOS } from './constantes.js';

const MISMA_PARED = 0.12; // m: a menos de esto del plano de la faja, es de la misma pared
const LARGO_MINIMO = 0.05;
export const MAXIMO_SOSTENES = 20;
// v1.135: piezas de muebles y tabiques: no son apoyo de un sostén de la pared.
const NO_SOSTIENEN = ['mesada', 'tabique'];
const VERTICALES = ['columna', 'montante', 'montante-dintel', 'montante-antepecho', 'jamba', 'sosten'];

const horizontal = (p) => p.desde && p.hasta && Math.abs(p.hasta[1] - p.desde[1]) < 0.02 && Math.hypot(p.hasta[0] - p.desde[0], p.hasta[2] - p.desde[2]) > 0.05;
const ejeDe = (p) => (Math.abs(p.hasta[0] - p.desde[0]) >= Math.abs(p.hasta[2] - p.desde[2]) ? 0 : 2);

/** ¿A esta pieza se le pueden poner sostenes? (una horizontal de una pared, que no sea el borde del piso). */
export function aceptaSostenes(p) {
  return Boolean(p && horizontal(p) && !['marco-piso', 'marco-piso2'].includes(p.tipo) && (p.grupos ?? []).some((g) => LADOS.includes(g)));
}

/** Deja solo lo válido (los proyectos de antes: vacío). */
export function normalizarSostenes(s) {
  if (!s || typeof s !== 'object' || Array.isArray(s)) return {};
  return Object.fromEntries(Object.entries(s).slice(0, 500).map(([id, v]) => {
    if (typeof id !== 'string' || id.length > 80 || !v || typeof v !== 'object') return null;
    if (Number.isInteger(v.cantidad) && v.cantidad >= 1 && v.cantidad <= MAXIMO_SOSTENES) return [id, { cantidad: v.cantidad }];
    if (Number.isFinite(v.cada) && v.cada >= 0.2 && v.cada <= 10) return [id, { cada: v.cada }];
    if (Array.isArray(v.en) && v.en.length >= 1 && v.en.length <= MAXIMO_SOSTENES && v.en.every((x) => Number.isFinite(x) && x > 0 && x < 30)) {
      return [id, { en: [...v.en].sort((x, y) => x - y).map((x) => Number(x.toFixed(3))) }];
    }
    return null;
  }).filter(Boolean));
}

/** Dónde van (metros sobre el eje de la faja, desde `a`) según lo elegido. */
export function posicionesDeSostenes(eleccion, a, b, desdeEsA = true) {
  const L = b - a;
  if (!(L > 0.1)) return [];
  // v1.120: donde los puso Leandro (desde la punta "desde"); los que caen fuera de la faja no van.
  if (Array.isArray(eleccion?.en)) return eleccion.en.filter((x) => x > 0.02 && x < L - 0.02).map((x) => (desdeEsA ? a + x : b - x));
  let n = eleccion?.cantidad ?? 0;
  if (eleccion?.cada) n = Math.max(0, Math.round(L / eleccion.cada) - 1); // los espacios ≈ "cada"; las puntas ya apoyan
  n = Math.min(n, MAXIMO_SOSTENES);
  return Array.from({ length: n }, (_, i) => a + ((i + 1) * L) / (n + 1));
}

/**
 * Las piezas de los sostenes de toda la obra.
 * @param piezas     listarPiezas de la estructura (ya unida)
 * @param sostenes   params.sostenes
 * @param luz        la luz para soldar (params.uniones.luz)
 * @returns { piezas: [...], omitidos: [{ faja, en, motivo }] }
 * @param entrepisoY v1.207: altura del entrepiso (si hay): un sostén de una faja de la planta alta no baja a la planta baja
 * @param piezasDeApoyo v1.207: dónde buscar la de abajo (las piezas con su medida real); si no, las mismas
 */
export function generarSostenes(piezas, sostenes = {}, catalogo = [], luz = 0, entrepisoY = null, piezasDeApoyo = piezas) {
  const nuevos = [];
  const omitidos = [];
  Object.entries(sostenes).forEach(([fajaId, eleccion]) => {
    const tramos = piezas.filter((p) => idBase(p.id) === fajaId && aceptaSostenes(p));
    if (tramos.length === 0) return;
    const f = tramos[0];
    const eje = ejeDe(f);
    const otro = eje === 0 ? 2 : 0;
    const y = f.desde[1];
    const plano = f.desde[otro];
    const a = Math.min(...tramos.flatMap((t) => [t.desde[eje], t.hasta[eje]]));
    const b = Math.max(...tramos.flatMap((t) => [t.desde[eje], t.hasta[eje]]));
    const mitadFaja = medidaVista(f, catalogo) / 2;
    const mitadSosten = medidaVista({ tipo: 'sosten' }, catalogo) / 2;
    const enLaPared = (p) => Math.abs(p.desde[otro] - plano) < MISMA_PARED;
    // La punta "desde" de la faja entera: la de su primer tramo (los tramos siguen la dirección de la pieza).
    const desdeEsA = f.desde[eje] <= f.hasta[eje];
    posicionesDeSostenes(eleccion, a, b, desdeEsA).forEach((x, k) => {
      const en = Number((desdeEsA ? x - a : b - x).toFixed(3));
      const contiene = (p) => Math.min(p.desde[eje], p.hasta[eje]) - 0.01 <= x && x <= Math.max(p.desde[eje], p.hasta[eje]) + 0.01;
      // Ya hay un vertical ahí (columna, montante, jamba…): no hace falta.
      const choca = piezas.some((p) => VERTICALES.includes(p.tipo) && enLaPared(p)
        && Math.abs(p.desde[eje] - x) < medidaVista(p, catalogo) / 2 + mitadSosten
        && Math.min(p.desde[1], p.hasta[1]) < y && Math.max(p.desde[1], p.hasta[1]) > y - 0.1);
      if (choca) { omitidos.push({ faja: fajaId, en, motivo: 'ya hay un vertical ahí' }); return; }
      // La de abajo: la horizontal de la misma pared más cercana que pasa por ese lugar.
      // v1.135 (Leandro: "no me deja agregar un sostén… no entra (la de abajo está pegada)"): la estructura de una mesada o
      // de un tabique no cuenta como "la de abajo" (es otro mueble apoyado contra la pared: el fondo de la mesada a 1,51 m
      // quedaba a 4 cm de la faja de 1,60 y no dejaba poner el sostén). Va hasta la pieza de la PARED que sigue abajo.
      const abajo = piezasDeApoyo.filter((p) => horizontal(p) && !NO_SOSTIENEN.includes(p.tipo) && idBase(p.id) !== fajaId && enLaPared(p) && contiene(p) && p.desde[1] < y - 0.02)
        .sort((p, q) => q.desde[1] - p.desde[1])[0];
      if (!abajo) { omitidos.push({ faja: fajaId, en, motivo: 'no hay una pieza abajo donde apoyar' }); return; }
      // v1.207: la faja está en la planta alta y lo de abajo en la planta baja: el sostén atravesaría el entrepiso.
      if (entrepisoY > 0 && y > entrepisoY + 0.05 && abajo.desde[1] < entrepisoY - 0.05) {
        omitidos.push({ faja: fajaId, en, motivo: `no hay una pieza de la planta alta abajo (la que sigue, ${abajo.id}, es de planta baja)` });
        return;
      }
      const y0 = abajo.desde[1] + medidaVista(abajo, catalogo) / 2 + luz;
      const y1 = y - mitadFaja - luz;
      if (y1 - y0 < LARGO_MINIMO) {
        // v1.135: se dice cuál es la de abajo y a qué altura, así se entiende por qué.
        omitidos.push({ faja: fajaId, en, motivo: `no entra: la pieza de abajo (${abajo.id}, a ${abajo.desde[1].toFixed(2).replace('.', ',')} m) está pegada` });
        return;
      }
      const punto = (yy) => { const q = [...f.desde]; q[eje] = x; q[1] = yy; return q.map((v) => Number(v.toFixed(4))); };
      nuevos.push({
        id: `sost:${fajaId}:${k + 1}`, tipo: 'sosten', grupos: f.grupos.filter((g) => LADOS.includes(g)).slice(0, 1),
        desde: punto(y0), hasta: punto(y1), largo: Number((y1 - y0).toFixed(4)), sostenDe: fajaId, sobre: abajo.id, enFaja: en, // v1.120
      });
    });
  });
  return { piezas: nuevos, omitidos };
}

/**
 * v1.120 (Leandro: "no me deja ingresar la ubicación y distancia entre laterales"): las distancias LIBRES (cara a cara)
 * de la punta a cada sostén, entre ellos y hasta la otra punta. `ubicaciones` en metros desde la punta "desde" (al eje
 * del sostén); `largo` = el largo de eje a eje de la faja; `mitad` = media medida del sostén; `mitadPunta` = media
 * medida de lo que hay en cada punta (la columna). Devuelve [libre desde la punta, entre 1 y 2, …, hasta la otra punta].
 */
export function libresEntreSostenes(ubicaciones, largo, mitad = 0.025, mitadPunta = 0) {
  const ejes = [0, ...[...ubicaciones].sort((x, y) => x - y), largo];
  return ejes.slice(1).map((x, i) => {
    const desde = ejes[i] + (i === 0 ? mitadPunta : mitad);
    const hasta = x - (i === ejes.length - 2 ? mitadPunta : mitad);
    return Number(Math.max(0, hasta - desde).toFixed(3));
  });
}
