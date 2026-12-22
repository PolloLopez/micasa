// ==========================================================
// apoyarSobre (v1.198): bajar o subir piezas hasta que apoyen en lo de abajo
// ----------------------------------------------------------
// Leandro (22/12): "me falta poder seleccionar todas las correas de techo y
// apoyarlas sobre las vigas" y "que la solera superior se apoye sobre la
// columna y soldarlas". Para cada pieza elegida se buscan las que tiene
// DEBAJO en planta (las que la cruzan, o una columna que llega a ella) y se
// la corre en vertical para que su cara de abajo toque la cara de arriba más
// alta de esas. Las otras quedan con un hueco (se avisa cuánto).
// Solo se corre para arriba o abajo: no gira la pieza.
// ==========================================================

import { medidaAlto, medidaVista } from './uniones.js';

const EPS = 1e-6;
const VENTANA_ABAJO = 0.5; // m: lo que está más de esto por debajo no es su apoyo
const VENTANA_ARRIBA = 0.3; // m: lo que se mete más de esto en la pieza no está debajo (la atraviesa)

const esVertical = (p) => Math.hypot(p.hasta[0] - p.desde[0], p.hasta[2] - p.desde[2]) < 0.02;
const yEn = (p, t) => p.desde[1] + (p.hasta[1] - p.desde[1]) * t;

/** Dónde se cruzan dos piezas en planta: { t (en a), u (en b) } o null. */
function cruceEnPlanta(a, b, holgura) {
  const [ax, az, bx, bz] = [a.desde[0], a.desde[2], b.desde[0], b.desde[2]];
  const r = [a.hasta[0] - ax, a.hasta[2] - az];
  const s = [b.hasta[0] - bx, b.hasta[2] - bz];
  const det = r[0] * s[1] - r[1] * s[0];
  const largoA = Math.hypot(...r);
  if (Math.abs(det) < EPS * largoA) return null; // paralelas en planta
  const t = ((bx - ax) * s[1] - (bz - az) * s[0]) / det;
  const u = ((bx - ax) * r[1] - (bz - az) * r[0]) / det;
  const margenA = holgura / largoA;
  const margenB = holgura / Math.hypot(...s);
  if (t < -margenA || t > 1 + margenA || u < -margenB || u > 1 + margenB) return null;
  return { t: Math.min(1, Math.max(0, t)), u: Math.min(1, Math.max(0, u)) };
}

/** Una columna (vertical) debajo de la pieza: el punto más cercano de la pieza en planta, si la toca. */
function columnaDebajo(a, col, holgura) {
  const r = [a.hasta[0] - a.desde[0], a.hasta[2] - a.desde[2]];
  const largo2 = r[0] * r[0] + r[1] * r[1];
  const t = Math.min(1, Math.max(0, ((col.desde[0] - a.desde[0]) * r[0] + (col.desde[2] - a.desde[2]) * r[1]) / largo2));
  const d = Math.hypot(a.desde[0] + r[0] * t - col.desde[0], a.desde[2] + r[1] * t - col.desde[2]);
  return d <= holgura ? t : null;
}

/**
 * Cuánto correr una pieza para que apoye en lo que tiene debajo.
 * @returns {{ subir: number, apoyos: { id, tipo, hueco }[] } | null}  null = no tiene nada debajo
 */
export function apoyoDePieza(p, piezas, catalogo) {
  if (esVertical(p)) return null;
  const medio = medidaAlto(p, catalogo) / 2;
  const candidatos = [];
  piezas.forEach((q) => {
    if (q.id === p.id || !q.desde || !q.hasta) return;
    const holgura = (medidaVista(p, catalogo) + medidaVista(q, catalogo)) / 2;
    let t; let arriba; let centro;
    if (esVertical(q)) {
      t = columnaDebajo(p, q, holgura);
      if (t === null) return;
      arriba = Math.max(q.desde[1], q.hasta[1]); // la punta de arriba de la columna
      centro = Math.min(q.desde[1], q.hasta[1]);
    } else {
      const c = cruceEnPlanta(p, q, holgura);
      if (!c) return;
      t = c.t;
      centro = yEn(q, c.u);
      arriba = centro + medidaAlto(q, catalogo) / 2;
    }
    // Solo lo que está DEBAJO: su eje (o el pie de la columna) más abajo que el de la pieza. Lo que va encima (ej. las
    // vigas sobre la solera) no es apoyo.
    if (centro >= yEn(p, t) - EPS) return;
    const abajo = yEn(p, t) - medio; // la cara de abajo de la pieza ahí
    const falta = arriba - abajo; // > 0: se mete; < 0: hay hueco
    if (falta < -VENTANA_ABAJO || falta > VENTANA_ARRIBA) return;
    candidatos.push({ id: q.id, tipo: q.tipo, falta });
  });
  if (!candidatos.length) return null;
  const subir = Math.max(...candidatos.map((c) => c.falta));
  return {
    subir: Number(subir.toFixed(4)),
    apoyos: candidatos.map((c) => ({ id: c.id, tipo: c.tipo, hueco: Number((subir - c.falta).toFixed(4)) }))
      .sort((a, b) => a.hueco - b.hueco),
  };
}
