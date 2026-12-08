/**
 * v1.140 (Leandro: "no me deja hacer el otro horizontal", con la faja de la Calle de un solo lado de la columna del medio).
 *
 * Una horizontal igual (misma altura, mismo perfil) en el vano de AL LADO de la misma pared: de la cara de la columna
 * donde termina esta, hasta la cara de la siguiente vertical (columna, jamba, montante) o el final de la pared.
 * Se agrega como pieza a mano (agr:…), así se mueve, se recorta y se marca puesta como las demás.
 */
import { ejesDePared, piezasEnLaPared } from './refuerzosPorPlanta.js';
import { medidaAlto } from './uniones.js';
import { idNuevaAgregada, insumoDePieza } from './piezasAgregadas.js';
import { LADOS } from './constantes.js';

const TRABAS = new Set(['jabalcon', 'diagonal', 'riostra', 'mesada', 'tabique']);
const r4 = (v) => Number(v.toFixed(4));

/** La pared (de afuera) donde está la pieza, por dónde está y no por su grupo. */
function paredDe(pieza, paredes) {
  return (paredes ?? []).find((w) => LADOS.includes(w.lado) && piezasEnLaPared([pieza], w).length > 0) ?? null;
}

/**
 * La horizontal nueva en el vano de al lado.
 * @param hacia  +1 = hacia el final de la pared (más "s"), −1 = hacia el principio
 * @returns { pieza } (lista para params.piezasAgregadas) o { motivo }
 */
export function horizontalEnVanoDeAlLado(pieza, hacia, piezas, paredes, catalogo, agregadas = []) {
  if (!pieza?.desde || !pieza?.hasta || Math.abs(pieza.desde[1] - pieza.hasta[1]) > 0.02) return { motivo: 'solo para piezas horizontales' };
  const pared = paredDe(pieza, paredes);
  if (!pared) return { motivo: 'no está en una pared' };
  const ejes = ejesDePared(pared);
  const [a, b] = [ejes.aPared(pieza.desde), ejes.aPared(pieza.hasta)];
  const s0 = Math.min(a.s, b.s);
  const s1 = Math.max(a.s, b.s);
  const y = (pieza.desde[1] + pieza.hasta[1]) / 2;
  // Las verticales de la pared que pasan por esa altura (columnas, jambas, montantes, sostenes).
  const verticales = piezasEnLaPared(piezas, pared).filter((p) => !TRABAS.has(p.tipo)).map((p) => {
    const [d, h] = [ejes.aPared(p.desde), ejes.aPared(p.hasta)];
    if (Math.abs(d.s - h.s) > 0.02 || Math.abs(d.y - h.y) < 0.3) return null;
    if (Math.min(d.y, h.y) > y + 0.02 || Math.max(d.y, h.y) < y - 0.02) return null;
    return { s: (d.s + h.s) / 2, mitad: medidaAlto(p, catalogo) / 2 };
  }).filter(Boolean).sort((x, z) => (x.s - z.s) * hacia);
  // La que corta el paso (donde termina esta) y la siguiente.
  const borde = hacia > 0 ? s1 : s0;
  const tope = verticales.find((v) => (v.s - borde) * hacia > -0.02 && (v.s - borde) * hacia < 0.25);
  if (!tope) return { motivo: 'no termina contra una columna de ese lado' };
  const siguiente = verticales.find((v) => (v.s - tope.s) * hacia > 0.3);
  const inicio = tope.s + hacia * tope.mitad;
  const fin = siguiente ? siguiente.s - hacia * siguiente.mitad : (hacia > 0 ? ejes.largo : 0);
  if ((fin - inicio) * hacia < 0.2) return { motivo: 'del otro lado no hay lugar' };
  // ¿Ya hay una horizontal ahí, a esa altura?
  const yaHay = piezasEnLaPared(piezas, pared).some((p) => {
    if (Math.abs(p.desde[1] - p.hasta[1]) > 0.02 || Math.abs(p.desde[1] - y) > 0.06 || TRABAS.has(p.tipo)) return false;
    const [d, h] = [ejes.aPared(p.desde).s, ejes.aPared(p.hasta).s].sort((x, z) => x - z);
    const [i, f] = [inicio, fin].sort((x, z) => x - z);
    return Math.min(h, f) - Math.max(d, i) > 0.2;
  });
  if (yaHay) return { motivo: 'ya hay una horizontal ahí' };
  const punto = (s) => { const q = ejes.aObra(s, y); const fuera = (pieza.desde[2] + pieza.hasta[2]) / 2; const fx = (pieza.desde[0] + pieza.hasta[0]) / 2;
    // en el mismo plano que la pieza (por si está corrida unos milímetros del eje de la pared)
    return Math.abs(ejes.dir[0]) > Math.abs(ejes.dir[1]) ? [r4(q[0]), r4(y), r4(fuera)] : [r4(fx), r4(y), r4(q[2])]; };
  const [desde, hasta] = hacia > 0 ? [punto(inicio), punto(fin)] : [punto(fin), punto(inicio)];
  return { pieza: { id: idNuevaAgregada(agregadas), tipo: pieza.tipo, grupos: [pared.lado], desde, hasta, insumo: insumoDePieza(pieza) } };
}
