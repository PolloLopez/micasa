// ==========================================================
// LAS QUE TOCAN SIGUEN A LA QUE MOVÉS (v1.210)
// ----------------------------------------------------------
// Pedido de Leandro (25/12): "si le doy la verdadera distancia a la Estructura
// de piso 2 (el tirante) hasta el borde, no se acomodan las medidas de las
// transversales". Las piezas que llegan con una punta a la que se mueve están
// soldadas a ella: esa punta la sigue (se alargan o se acortan), la otra queda.
// Solo las que cruzan (no las que van en la misma línea) y solo lo que se movió
// a lo largo de cada una.
// ==========================================================

import { medidaVista } from './uniones.js';

const resta = (a, b) => a.map((v, i) => v - b[i]);
const punto = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
const largo = (v) => Math.hypot(...v);
const unidad = (v) => { const l = largo(v) || 1; return v.map((x) => x / l); };

/** Distancia de un punto a un segmento (3D). */
function aSegmento(q, a, b) {
  const ab = resta(b, a);
  const t = Math.max(0, Math.min(1, punto(resta(q, a), ab) / (punto(ab, ab) || 1)));
  return largo(resta(q, a.map((v, i) => v + ab[i] * t)));
}

/**
 * @param p        la pieza como está ANTES de moverla
 * @param d        cuánto se mueve [dx, dy, dz] (m)
 * @param piezas   listarPiezas de la estructura
 * @returns [{ pieza, extremo: 'desde' | 'hasta', corre (m, a lo largo de la pieza: + hacia "hasta") }]
 */
export function lasQueTocan(p, d, piezas = [], catalogo = []) {
  if (!p?.desde || largo(d) < 0.0005) return [];
  const base = String(p.id).split('~')[0];
  const up = unidad(resta(p.hasta, p.desde));
  const mitadP = medidaVista(p, catalogo) / 2;
  const resultado = [];
  piezas.forEach((q) => {
    if (!q.desde || String(q.id).split('~')[0] === base) return;
    if (['mesada', 'tabique'].some((g) => q.grupos?.includes(g))) return;
    const uq = unidad(resta(q.hasta, q.desde));
    if (Math.abs(punto(uq, up)) > 0.5) return; // en la misma línea (o casi): no es una que llega de frente
    const corre = Number(punto(d, uq).toFixed(4));
    if (Math.abs(corre) < 0.0005) return; // se movió de costado a esta: no cambia su largo
    const tolerancia = mitadP + medidaVista(q, catalogo) / 2 + 0.03;
    ['desde', 'hasta'].forEach((extremo) => {
      const otro = extremo === 'desde' ? q.hasta : q.desde;
      // La punta toca a la que se mueve y la otra punta no (si no, la atraviesa: es un cruce, no una que llega).
      if (aSegmento(q[extremo], p.desde, p.hasta) <= tolerancia && aSegmento(otro, p.desde, p.hasta) > tolerancia) {
        resultado.push({ pieza: q, extremo, corre });
      }
    });
  });
  return resultado;
}
