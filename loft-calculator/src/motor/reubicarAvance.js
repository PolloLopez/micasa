// ==========================================================
// QUE LAS MARCAS DE AVANCE NO SE PIERDAN (v1.114)
// ----------------------------------------------------------
// Pedido de Leandro (3/12, "sí, arrancá" al 🔴 de la revisión del flujo):
// el avance (puesta, verificada, medida real) se guarda por el id de cada
// pieza, y el id depende de dónde está y de en cuántos pedazos queda:
//   - al cambiar una unión, "col:…" pasa a "col:…~1" + "col:…~2" (o al revés);
//   - al cambiar una medida (el ancho de 4,50 a 4,80), "col:-375,225" pasa
//     a llamarse por su nueva posición.
// Las marcas quedaban "huérfanas" (con un id que ya no existe).
//
// Ahora cada marca guarda también DÓNDE estaba la pieza (`donde`: tipo,
// desde y hasta, al mm). Cuando su id deja de existir se busca la pieza nueva:
//   1. la del mismo tipo que ocupa el mismo lugar (en la misma línea, cubriendo
//      al menos la mitad de la más corta de las dos): sirve para los tramos;
//   2. si no hay, la del mismo tipo más cercana y parecida (a menos de 35 cm,
//      largo parecido) que no tenga marca: sirve cuando cambió una medida;
//   3. las marcas viejas sin `donde`: por el id base ("X~2" → "X", "X" → "X~n").
// Lo que no se encuentra queda como huérfana (se lista para borrarla).
// ==========================================================

import { idBase } from './crucesElegidos.js';

const resta = (a, b) => a.map((v, i) => v - b[i]);
const suma = (a, b) => a.map((v, i) => v + b[i]);
const por = (a, k) => a.map((v) => v * k);
const punto = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
const largoDe = (a) => Math.hypot(...a);
const mm = (v) => v.map((x) => Math.round(x * 1000) / 1000);

const EN_LA_LINEA = 0.05; // m: a menos de esto de la línea de la marca, está "en el mismo lugar"
const CERCA = 0.35; // m: con una medida cambiada, la pieza nueva puede estar corrida hasta esto
const CAMPOS = ['instalada', 'fecha', 'verificada', 'medidaReal']; // v1.115: + el día que se puso

/** ¿La marca tiene algo marcado? (una entrada con solo `donde` no es una marca). */
export const tieneMarca = (v) => Boolean(v && (v.instalada || v.verificada || v.medidaReal));

/** Dónde está una pieza (para guardar con la marca). */
export const dondeDe = (p) => ({ tipo: p.tipo, desde: mm(p.desde), hasta: mm(p.hasta) });

/** Cuánto se superponen la pieza `p` y `donde` (0 a 1, sobre la más corta), o 0 si no están en la misma línea. */
function cobertura(donde, p) {
  const d = resta(donde.hasta, donde.desde);
  const L = largoDe(d);
  const lp = largoDe(resta(p.hasta, p.desde));
  if (L < 1e-6 || lp < 1e-6) return 0;
  const u = por(d, 1 / L);
  const fuera = (q) => { const r = resta(q, donde.desde); return largoDe(resta(r, por(u, punto(r, u)))); };
  if (fuera(p.desde) > EN_LA_LINEA || fuera(p.hasta) > EN_LA_LINEA) return 0;
  const [a, b] = [punto(resta(p.desde, donde.desde), u), punto(resta(p.hasta, donde.desde), u)].sort((x, y) => x - y);
  const solapa = Math.min(b, L) - Math.max(a, 0);
  // Sobre la más corta de las dos: un tramo cubre la pieza entera que vuelve a armarse, y al revés.
  return Math.max(0, solapa) / Math.min(L, lp);
}

/** La pieza más parecida a `donde` (mismo tipo, cerca y de largo parecido), entre las que no tienen marca. */
function masParecida(donde, piezas, marcadas) {
  const medio = (q) => por(suma(q.desde, q.hasta), 0.5);
  const L = largoDe(resta(donde.hasta, donde.desde));
  let mejor = null;
  piezas.forEach((p) => {
    if (p.tipo !== donde.tipo || marcadas.has(p.id)) return;
    const distancia = largoDe(resta(medio(p), medio(donde)));
    const parecido = Math.abs(p.largo - L) <= Math.max(0.3 * L, 0.1);
    if (distancia <= CERCA && parecido && (!mejor || distancia < mejor.distancia)) mejor = { p, distancia };
  });
  return mejor?.p ?? null;
}

/**
 * Pone al día el avance con las piezas de ahora.
 * @param avance     params.avancePiezas
 * @param piezas     listarPiezas(estructura) de ahora
 * @param eliminadas params.piezasEliminadas (una pieza eliminada a propósito no se busca)
 * @returns { avance, movidas: [{ de, a: [ids] }], huerfanas: [ids], cambio }
 */
export function reubicarAvance(avance = {}, piezas = [], eliminadas = []) {
  const porId = new Map(piezas.map((p) => [p.id, p]));
  const sacadas = new Set(eliminadas);
  const nuevo = {};
  const movidas = [];
  const huerfanas = [];
  let cambio = false;

  // 1) Las que siguen existiendo: quedan, con su `donde` al día.
  const perdidas = [];
  Object.entries(avance).forEach(([id, v]) => {
    if (!tieneMarca(v)) { cambio = true; return; } // sin nada marcado: se limpia
    const p = porId.get(id);
    if (!p) { perdidas.push([id, v]); return; }
    const donde = dondeDe(p);
    if (JSON.stringify(donde) !== JSON.stringify(v.donde)) cambio = true;
    nuevo[id] = { ...v, donde };
  });
  const marcadas = new Set(Object.keys(nuevo));
  // Las que recibieron una marca movida en esta pasada pueden recibir otra (dos tramos que vuelven a ser una pieza).
  const recibieron = new Set();
  const libre = (p) => !marcadas.has(p.id) || recibieron.has(p.id);

  // 2) Las que perdieron su pieza: se busca dónde quedó.
  perdidas.forEach(([id, v]) => {
    if (sacadas.has(id) || sacadas.has(idBase(id))) { nuevo[id] = v; huerfanas.push(id); return; }
    let destino = [];
    if (v.donde) {
      destino = piezas.filter((p) => p.tipo === v.donde.tipo && libre(p) && cobertura(v.donde, p) >= 0.5);
      if (destino.length === 0) { const p = masParecida(v.donde, piezas, marcadas); if (p) destino = [p]; }
    } else {
      // Marcas de antes de v1.114 (sin `donde`): por el id base.
      destino = piezas.filter((p) => libre(p) && (idBase(p.id) === idBase(id)));
    }
    if (destino.length === 0) { nuevo[id] = v; huerfanas.push(id); return; }
    cambio = true;
    const marca = Object.fromEntries(CAMPOS.filter((c) => v[c] !== undefined && (c !== 'medidaReal' || destino.length === 1)).map((c) => [c, v[c]]));
    if (!tieneMarca(marca)) { nuevo[id] = v; huerfanas.push(id); return; }
    destino.forEach((p) => {
      // Si ya había otra marca vieja movida acá, se suman los campos.
      nuevo[p.id] = { ...(nuevo[p.id] ?? {}), ...marca, donde: dondeDe(p) };
      marcadas.add(p.id);
      recibieron.add(p.id);
    });
    movidas.push({ de: id, a: destino.map((p) => p.id) });
  });
  return { avance: nuevo, movidas, huerfanas, cambio };
}

/** Saca del avance las marcas huérfanas (las que no se encontraron). */
export function sinHuerfanas(avance, huerfanas) {
  const fuera = new Set(huerfanas);
  return Object.fromEntries(Object.entries(avance).filter(([id]) => !fuera.has(id)));
}

/**
 * v1.129 (Leandro: "no entiendo qué es: ⚠ 93 marcas de avance sin pieza"): por qué quedó cada marca sin pieza.
 *   - eliminada: es de una pieza que eliminaste a propósito;
 *   - repetida:  en ese lugar hay una pieza de hoy que YA tiene su marca (la vieja sobra);
 *   - vieja:     es de antes de la v1.114 (no guardaba dónde estaba) y su id es de otra medida de la obra;
 *   - perdida:   guardaba dónde estaba, pero ahí no hay ninguna pieza de ese tipo: conviene mirarla.
 * Las tres primeras sobran (lo puesto no se pierde al borrarlas); la última hay que mirarla.
 * @returns { eliminadas, repetidas, viejas, perdidas } listas de ids
 */
export function motivosDeHuerfanas(avance = {}, huerfanas = [], piezas = [], eliminadas = []) {
  const sacadas = new Set(eliminadas);
  const r = { eliminadas: [], repetidas: [], viejas: [], perdidas: [] };
  huerfanas.forEach((id) => {
    const v = avance[id] ?? {};
    if (sacadas.has(id) || sacadas.has(idBase(id))) r.eliminadas.push(id);
    else if (!v.donde) r.viejas.push(id);
    else if (piezas.some((p) => p.tipo === v.donde.tipo && tieneMarca(avance[p.id]) && cobertura(v.donde, p) >= 0.5)) r.repetidas.push(id);
    else r.perdidas.push(id);
  });
  return r;
}

/**
 * v1.132 (Leandro: "con los jabalcones ya instalados, reemplazalos por el nuevo formato y ponelos para que verifique las
 * medidas"): desde la v1.126 van de cara a cara (con cortes en ángulo); lo medido antes era de eje a eje. A esas piezas
 * se les saca la medida verificada y la medida real vieja: siguen puestas (con su día) y aparecen en "sin medida ✓".
 */
export function volverAMedir(avance = {}, ids = []) {
  const cuales = new Set(ids);
  return Object.fromEntries(Object.entries(avance).map(([id, v]) => {
    if (!cuales.has(id)) return [id, v];
    const { verificada: _v, medidaReal: _m, ...resto } = v; // eslint-disable-line no-unused-vars
    return [id, resto];
  }));
}
