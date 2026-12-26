// ==========================================================
// medidasQueNoCierran (v1.200): dónde lo dibujado no coincide con lo medido
// ----------------------------------------------------------
// Auditoría del 22/12, punto 1: "lo medido en obra y el 3D no coinciden, y la
// app no avisa" (en el Frente había 16 cm de diferencia y nadie lo dijo).
// Dos cosas que se pueden ver sin adivinar:
//   - 'movida': una pieza que marcaste "medida ✓" ya no está donde la
//     verificaste (se guardó su lugar al marcarla): algo la corrió después
//     (cambiaste una altura en Estructura, la arrastraste, etc.).
//   - 'corrida': una pieza de referencia (solera, borde de piso o de techo,
//     viga o correa de techo) corrida a mano para arriba o abajo: el dibujo ya
//     no sigue las alturas de Estructura en ese lugar.
// Solo lee: los arreglos los elige Leandro (botones en Estructura).
// ==========================================================

import { idBase } from './crucesElegidos.js';

import { DIFERENCIA_QUE_IMPORTA as TOLERANCIA } from './reglasDeObra.js'; // v1.203: menos de 1 cm no importa en obra
const DE_REFERENCIA = new Set(['solera', 'marco-piso', 'marco-piso2', 'borde-techo', 'viga-techo', 'correa-techo']);
const medio = (a, b) => a.map((v, i) => (v + b[i]) / 2);

/**
 * @param piezas listarPiezas(estructura) (las de ahora)
 * @param params avancePiezas y piezasEditadas
 * @returns {{ tipo: 'movida' | 'corrida', id, pieza, dy, distancia }[]}  de la diferencia más grande a la más chica
 */
export function medidasQueNoCierran(piezas, params) {
  const porId = new Map(piezas.map((p) => [p.id, p]));
  const lista = [];
  Object.entries(params.avancePiezas ?? {}).forEach(([id, a]) => {
    if (!a?.verificada || !a.donde?.desde || !a.donde?.hasta) return;
    const p = porId.get(id);
    if (!p) return; // las que ya no están las avisa Armado (marcas huérfanas)
    const antes = medio(a.donde.desde, a.donde.hasta);
    const ahora = medio(p.desde, p.hasta);
    const distancia = Math.hypot(...ahora.map((v, i) => v - antes[i]));
    if (distancia > TOLERANCIA) lista.push({ tipo: 'movida', id, pieza: p, dy: Number((ahora[1] - antes[1]).toFixed(4)), distancia: Number(distancia.toFixed(4)) });
  });
  const yaMovidas = new Set(lista.map((x) => x.id));
  Object.entries(params.piezasEditadas ?? {}).forEach(([id, ed]) => {
    const dy = ed?.moverY ?? 0;
    // Las agregadas a mano guardan su lugar: su "subir" no es contra Estructura.
    if (Math.abs(dy) <= TOLERANCIA || yaMovidas.has(id) || id.startsWith('agr:')) return;
    const p = porId.get(id) ?? piezas.find((q) => idBase(q.id) === id);
    if (!p || !DE_REFERENCIA.has(p.tipo)) return;
    // v1.217 (Leandro: "Corridas de su medida: 11 piezas (techo), entiendo que es un error de la app"): si la pieza está
    // verificada en obra y sigue donde la verificaste, lo corrido a mano es lo de la obra: no es un error.
    const a = (params.avancePiezas ?? {})[p.id] ?? (params.avancePiezas ?? {})[id];
    if (a?.verificada && a.donde?.desde && a.donde?.hasta) {
      const antes = medio(a.donde.desde, a.donde.hasta);
      const ahora = medio(p.desde, p.hasta);
      if (Math.hypot(...ahora.map((v, i) => v - antes[i])) <= TOLERANCIA) return;
    }
    lista.push({ tipo: 'corrida', id, pieza: p, dy: Number(dy.toFixed(4)), distancia: Math.abs(dy) });
  });
  return lista.sort((a, b) => b.distancia - a.distancia);
}
