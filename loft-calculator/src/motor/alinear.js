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
export const esHorizontal = (p) => Boolean(p?.desde && p?.hasta) && Math.abs(p.hasta[1] - p.desde[1]) < 0.02;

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
