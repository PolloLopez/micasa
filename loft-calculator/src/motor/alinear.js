/**
 * v1.145 (Leandro: "los transversales del piso quedan desalineados, debo poder seleccionar 'alinear a:' y seleccionar a
 * cuál se alinean" y "seleccionar varios perfiles y estructurales e ingresar a qué altura están todos").
 *
 * Cuánto hay que correr cada pieza ([dx, dy, dz], en metros) para:
 *   - alinearla con otra paralela: que quede en la MISMA línea (se corre solo de costado, el largo no cambia);
 *   - ponerla a una altura: la cara de arriba a tantos metros desde el piso (como en "Medidas para la obra").
 * Lo devuelto se aplica como "mover" (agregada: su lugar; de la app: su edición), igual que arrastrarla.
 */
import { medidaVista } from './uniones.js';

const PARALELAS = 0.985; // coseno: menos de ~10° de diferencia
const r4 = (v) => Number(v.toFixed(4)) + 0; // + 0: sin "-0"

/**
 * El corrimiento para que `pieza` quede en la misma línea que `objetivo` (las dos casi paralelas).
 * @returns [dx, dy, dz] o null si no son paralelas
 */
export function corrimientoParaAlinear(pieza, objetivo) {
  if (!pieza?.desde || !objetivo?.desde) return null;
  const d = pieza.hasta.map((v, i) => v - pieza.desde[i]);
  const e = objetivo.hasta.map((v, i) => v - objetivo.desde[i]);
  const ld = Math.hypot(...d);
  const le = Math.hypot(...e);
  if (!(ld > 0) || !(le > 0)) return null;
  const u = d.map((v) => v / ld);
  if (Math.abs(u.reduce((a, v, i) => a + v * e[i], 0)) / le < PARALELAS) return null;
  // Lo que separa las dos líneas: de la pieza a la otra, sin la parte a lo largo (eso sería correrla por su línea).
  const v = objetivo.desde.map((x, i) => x - pieza.desde[i]);
  const largo = v.reduce((a, x, i) => a + x * u[i], 0);
  return v.map((x, i) => r4(x - u[i] * largo));
}

/** ¿Va horizontal? (para poner su altura) */
// v1.184.3: la regla de horizontal es una sola (motor/segmentos.js); se re-exporta para los que la importan de acá.
import { esHorizontal } from './segmentos.js';
export { esHorizontal };

/**
 * Para cada pieza horizontal, cuánto subirla o bajarla para que su cara de arriba quede a `altura` desde `base`.
 * @param base  la altura del piso desde el que se mide (elevación de la obra o el piso 2)
 * @returns { mover: [{ pieza, mover }], salteadas: [pieza] } (las que no son horizontales no se tocan)
 */
export function corrimientosParaAltura(piezas, altura, base, catalogo = []) {
  const mover = [];
  const salteadas = [];
  (piezas ?? []).forEach((p) => {
    if (!esHorizontal(p)) { salteadas.push(p); return; }
    const caraArriba = (p.desde[1] + p.hasta[1]) / 2 + medidaVista(p, catalogo) / 2 - base;
    const dy = r4(altura - caraArriba);
    if (Math.abs(dy) >= 0.0005) mover.push({ pieza: p, mover: [0, dy, 0] });
  });
  return { mover, salteadas };
}

// ---------- v1.148: nivelar arriba ----------
// Leandro: "no veo útil lo de alinear; podría mejorarse para seleccionar varias y poder alinear la parte superior para
// registrar que están puestas a nivel". Nivelar = que la cara de ARRIBA de todas quede a la misma altura (se suben o
// bajan, nada de correrlas de costado), como cuando en la obra pasás el nivel por arriba de los transversales.

/** La altura (absoluta) de la cara de arriba: en una horizontal, su eje + medio perfil; en otra, su punta más alta. */
export const caraDeArriba = (p, catalogo = []) => (esHorizontal(p)
  ? (p.desde[1] + p.hasta[1]) / 2 + medidaVista(p, catalogo) / 2
  : Math.max(p.desde[1], p.hasta[1]));

/**
 * Cuánto difieren hoy las caras de arriba de las horizontales elegidas (para avisar "hay 2 cm de diferencia").
 * @returns metros, o null si hay menos de dos horizontales
 */
export function diferenciaDeNivel(piezas, catalogo = []) {
  const caras = (piezas ?? []).filter(esHorizontal).map((p) => caraDeArriba(p, catalogo));
  return caras.length < 2 ? null : r4(Math.max(...caras) - Math.min(...caras));
}

/**
 * Lleva la cara de arriba de todas las horizontales a la misma altura.
 * @param referencia 'alta' (a la más alta, lo normal: se suplementa lo bajo), 'baja', una pieza guía (a la de ella)
 *                   o un número (esa altura absoluta, en metros)
 * @returns { altura (absoluta) | null, mover: [{ pieza, mover }], horizontales: [pieza], salteadas: [pieza] }
 */
export function nivelarArriba(piezas, catalogo = [], referencia = 'alta') {
  const horizontales = (piezas ?? []).filter(esHorizontal);
  if (!horizontales.length) return { altura: null, mover: [], horizontales, salteadas: piezas ?? [] };
  const caras = horizontales.map((p) => caraDeArriba(p, catalogo));
  const altura = typeof referencia === 'number' ? referencia
    : referencia && typeof referencia === 'object' ? caraDeArriba(referencia, catalogo)
    : referencia === 'baja' ? Math.min(...caras) : Math.max(...caras);
  const { mover, salteadas } = corrimientosParaAltura(piezas, altura, 0, catalogo);
  return { altura: r4(altura), mover, horizontales, salteadas };
}

/**
 * v1.208 (Leandro: "A plomo… seleccionar sobre cuál"): las elegidas al plano de la pieza que tocás (la que ya está a
 * plomo). Cada una se corre solo de costado, hacia afuera o hacia adentro de su pared, hasta el plano de la guía: en el
 * eje (x o z) en el que más cerca están las dos. Las que quedan a más de 30 cm (otra pared) no se tocan.
 * @returns {{ mover: { pieza, mover: [dx, 0, dz] }[], lejos: number }}
 */
export const LEJOS_PARA_PLOMO = 0.3;
export function aPlomoCon(piezas, guia) {
  const centro = (p) => p.desde.map((v, i) => (v + p.hasta[i]) / 2);
  const g = centro(guia);
  const mover = [];
  let lejos = 0;
  piezas.forEach((p) => {
    if (p.id === guia.id) return;
    const c = centro(p);
    const k = Math.abs(c[0] - g[0]) <= Math.abs(c[2] - g[2]) ? 0 : 2;
    const d = Number((g[k] - c[k]).toFixed(4));
    if (Math.abs(d) > LEJOS_PARA_PLOMO) { lejos += 1; return; }
    if (Math.abs(d) < 0.0005) return;
    mover.push({ pieza: p, mover: k === 0 ? [d, 0, 0] : [0, 0, d] });
  });
  return { mover, lejos };
}
