// ==========================================================
// PUNTAS DE LAS PIEZAS AGREGADAS A MANO (v1.109)
// ----------------------------------------------------------
// Pedido de Leandro (1/12): "debería poder seleccionar [en la pieza] que
// llega al lado interno de la pieza que cruza, como las soldaduras. Quiero
// hacerlo en las que agregué a mano". Las agregadas no entran en las uniones
// (se dibujan de eje a eje), así que no descontaban nada. Eligió: por punta,
// con la pieza con la que choca.
//
// Cada punta de una agregada puede llegar:
//   'eje'    al eje de la pieza que cruza (como estaba, de fábrica);
//   'cara'   a la cara de adentro: se acorta media medida del otro perfil
//            (4 cm con el 80×80) y la luz para soldar, si hay;
//   'afuera' a la cara de afuera: pasa por el costado (se alarga lo mismo).
// Se guarda en params.puntasAgregadas = { 'agr:3': { desde: 'cara', hasta: 'eje' } }.
// La pieza con la que choca se busca sola: la que pasa por esa punta.
// ==========================================================

import { medidaVista } from './uniones.js';

export const MODOS_PUNTA = [['cara', 'Hasta la cara de adentro'], ['eje', 'Hasta el eje'], ['afuera', 'Hasta la cara de afuera']];
const PUNTAS = ['desde', 'hasta'];
const TOLERANCIA = 0.12; // m: una punta "toca" una pieza si queda a menos de esto de su eje

const resta = (a, b) => a.map((v, i) => v - b[i]);
const suma = (a, b) => a.map((v, i) => v + b[i]);
const por = (a, k) => a.map((v) => v * k);
const punto = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
const largo = (a) => Math.hypot(...a);

/** Deja solo lo válido (los proyectos de antes: nada). */
export function normalizarPuntasAgregadas(p) {
  if (!p || typeof p !== 'object' || Array.isArray(p)) return {};
  const modos = new Set(MODOS_PUNTA.map(([m]) => m));
  return Object.fromEntries(Object.entries(p).slice(0, 500).filter(([id]) => typeof id === 'string' && id.startsWith('agr:') && id.length <= 20)
    .map(([id, v]) => [id, Object.fromEntries(PUNTAS.filter((k) => modos.has(v?.[k]) && v[k] !== 'eje').map((k) => [k, v[k]]))])
    .filter(([, v]) => Object.keys(v).length > 0));
}

/**
 * La pieza que cruza en una punta: la más cercana cuyo eje pasa por ahí (no paralela).
 * @returns {{ otra, centro, distancia } | null} centro = el punto del eje de la otra más cercano a la punta
 */
export function piezaEnLaPunta(p, punta, piezas) {
  const q = p[punta];
  const dir = resta(p.hasta, p.desde);
  const L = largo(dir);
  if (L < 1e-9) return null;
  let mejor = null;
  piezas.forEach((o) => {
    if (o.id === p.id || String(o.id).split('~')[0] === String(p.id).split('~')[0]) return;
    const d = resta(o.hasta, o.desde);
    const Lo = largo(d);
    if (Lo < 1e-9 || Math.abs(punto(d, dir)) / (Lo * L) > 0.5) return; // casi paralela: no la cruza
    const t = punto(resta(q, o.desde), d) / (Lo * Lo);
    if (t < -0.02 || t > 1.02) return;
    const centro = suma(o.desde, por(d, Math.min(1, Math.max(0, t))));
    const distancia = largo(resta(q, centro));
    if (distancia < TOLERANCIA && (!mejor || distancia < mejor.distancia)) mejor = { otra: o, centro, distancia };
  });
  return mejor;
}

/**
 * Corre las puntas de las agregadas según lo elegido. Va después de lo hecho a mano (así se acorta la pieza ya editada).
 * @param catalogo el de la obra (para la medida del perfil que cruza)
 * @param luz      la luz para soldar (params.uniones.luz)
 */
export function aplicarPuntasAgregadas(piezas, puntas = {}, catalogo = [], luz = 0) {
  if (!Object.keys(puntas).length) return piezas;
  return piezas.map((p) => {
    const elegido = puntas[p.id];
    if (!p.agregada || !elegido) return p;
    let nueva = { ...p };
    PUNTAS.forEach((punta) => {
      const modo = elegido[punta];
      if (!modo || modo === 'eje') return;
      const cruce = piezaEnLaPunta(nueva, punta, piezas);
      if (!cruce) return;
      const dir = resta(nueva.hasta, nueva.desde);
      const u = por(dir, 1 / largo(dir));
      const afuera = punta === 'hasta' ? u : por(u, -1); // hacia afuera de la pieza en esa punta
      const mitad = medidaVista(cruce.otra, catalogo) / 2 + (modo === 'cara' ? luz : 0);
      const objetivo = modo === 'cara' ? -mitad : mitad; // a lo largo de "afuera", desde el eje de la otra
      const actual = punto(resta(nueva[punta], cruce.centro), afuera);
      nueva = { ...nueva, [punta]: suma(nueva[punta], por(afuera, objetivo - actual)) };
    });
    return { ...nueva, largo: Number(largo(resta(nueva.hasta, nueva.desde)).toFixed(4)), puntasElegidas: elegido };
  });
}

/** Con qué choca cada punta de una pieza (para el panel): { desde: { otra, modo }, hasta: … } */
export function puntasDeLaPieza(p, piezas, puntas = {}) {
  return Object.fromEntries(PUNTAS.map((punta) => {
    const cruce = piezaEnLaPunta(p, punta, piezas);
    return [punta, cruce ? { otra: cruce.otra, modo: puntas[p.id]?.[punta] ?? 'eje' } : null];
  }));
}
