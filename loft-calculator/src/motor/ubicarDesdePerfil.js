/**
 * v1.183 (Leandro: "agregar un ángulo soldado sobre la estructura del piso que le haga tope a la escalera, y esa medida la
 * tengo que poder tener desde el interior y el exterior del borde de piso").
 *
 * Ubicar una pieza midiendo desde otra que va PARALELA (ej. el borde de piso): cuánto hay hoy y cuánto correrla para que
 * mida lo que se escribe, desde la cara de adentro (la que mira a la pieza), desde la cara de afuera (la de atrás) o eje
 * a eje. La medida va siempre hasta la cara más cercana de la pieza (lo que se mide con el metro en la obra).
 * El corrimiento se guarda como una edición "mover" (como cualquier pieza corrida a mano).
 */
import { medidaVista, medidaAlto } from './uniones.js';

const resta = (a, b) => a.map((v, i) => v - b[i]);
const por = (a, k) => a.map((v) => v * k);
const punto = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
const largo = (a) => Math.hypot(...a);
const base = (id) => String(id).split('~')[0];

// La cara de adentro es la que mira a la pieza; la de afuera, la de atrás.
export const DESDE = [['adentro', 'cara de adentro'], ['afuera', 'cara de afuera'], ['eje', 'eje (el medio)']];

/** Medio perfil en una dirección: lo ancho (vista) si es de costado, lo alto si es para arriba o abajo. */
const medioEn = (p, n, catalogo) => (Math.abs(n[1]) > 0.7 ? medidaAlto(p, catalogo) : medidaVista(p, catalogo)) / 2;

/**
 * Las piezas paralelas a `p`, de la más cercana a la más lejana (hasta `alcance`), con la distancia de hoy.
 * @returns [{ otra, distancia (eje a eje, m), normal (de p hacia la otra), medioOtra, medioPropio }]
 */
export function paralelasCercanas(p, piezas = [], catalogo = [], alcance = 3) {
  const d = resta(p.hasta, p.desde);
  const L = largo(d);
  if (L < 1e-6) return [];
  const u = por(d, 1 / L);
  return piezas.filter((o) => o.desde && o.hasta && base(o.id) !== base(p.id)).map((o) => {
    const dO = resta(o.hasta, o.desde);
    const Lo = largo(dO);
    if (Lo < 1e-6 || Math.abs(punto(por(dO, 1 / Lo), u)) < 0.98) return null; // no es paralela
    // Que se solapen a lo largo (si no, no se "enfrentan").
    const t0 = punto(resta(o.desde, p.desde), u);
    const t1 = punto(resta(o.hasta, p.desde), u);
    if (Math.min(L, Math.max(t0, t1)) - Math.max(0, Math.min(t0, t1)) < Math.min(L, Lo) * 0.3) return null;
    const w = resta(o.desde, p.desde);
    const perp = resta(w, por(u, punto(w, u)));
    const distancia = largo(perp);
    if (distancia < 0.005 || distancia > alcance) return null;
    const normal = por(perp, 1 / distancia);
    return { otra: o, distancia, normal, medioOtra: medioEn(o, normal, catalogo), medioPropio: medioEn(p, normal, catalogo) };
  }).filter(Boolean).sort((a, b) => a.distancia - b.distancia);
}

/** La medida de hoy desde la otra (hasta la cara más cercana de la pieza). */
export function medidaDesdePerfil(ref, desde = 'adentro') {
  const hastaCara = ref.distancia - ref.medioPropio; // del eje de la otra a la cara cercana de la pieza
  if (desde === 'eje') return Number(ref.distancia.toFixed(4));
  return Number((desde === 'afuera' ? hastaCara + ref.medioOtra : hastaCara - ref.medioOtra).toFixed(4));
}

/**
 * Cuánto correr la pieza (en x, y, z) para que la medida quede en `valor`.
 * @returns [dx, dy, dz] (sumar a moverX, moverY, moverZ)
 */
export function corrimientoDesdePerfil(ref, desde, valor) {
  const delta = valor - medidaDesdePerfil(ref, desde); // > 0: más lejos de la otra
  return por(ref.normal, -delta).map((v) => Number(v.toFixed(4)));
}
