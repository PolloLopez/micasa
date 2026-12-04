// ==========================================================
// A QUÉ DISTANCIA ESTÁ DE LA PIEZA ANTERIOR (v1.112)
// ----------------------------------------------------------
// Pedido de Leandro (3/12): "las medidas de los horizontales no me dice
// antepecho, o medida del perfil anterior. Eso lo necesito".
//
// Para medir en obra hace falta saber, de una pieza, a qué distancia está
// la de al lado (la anterior y la siguiente):
//   - horizontales (fajas, soleras, dintel, alféizar…): la de ABAJO y la de
//     ARRIBA, y la altura desde el piso (el antepecho, en una ventana);
//   - verticales (columnas, montantes, jambas): la de cada COSTADO en la
//     misma pared.
// De cada una se da la distancia entre ejes y la LIBRE (cara a cara: lo
// que se mide con el metro entre los dos perfiles).
// ==========================================================

import { medidaVista } from './uniones.js';
import { idBase } from './crucesElegidos.js';

const resta = (a, b) => a.map((v, i) => v - b[i]);
const largoDe = (a) => Math.hypot(...a);
const MISMA_PARED = 0.12; // m: dos piezas a menos de esto del mismo plano están en la misma pared

/** 'horizontal', 'vertical' o null (inclinada o sin puntas). */
export function orientacion(p) {
  if (!p?.desde || !p?.hasta) return null;
  const d = resta(p.hasta, p.desde);
  const L = largoDe(d);
  if (L < 1e-6) return null;
  if (Math.abs(d[1]) / L < 0.05) return 'horizontal';
  if (Math.abs(d[1]) / L > 0.98) return 'vertical';
  return null;
}

/**
 * v1.121: ¿la pieza va acostada (horizontal o con poca pendiente, como una viga de techo)? Para "va apoyada sobre" y
 * "pasa por arriba": entre dos acostadas, una puede ir encima de la otra.
 */
export function acostada(p) {
  if (!p?.desde || !p?.hasta) return false;
  const d = resta(p.hasta, p.desde);
  const L = largoDe(d);
  return L > 1e-6 && Math.abs(d[1]) / L < 0.5;
}

/** ¿Se superponen los rangos [a1,a2] y [b1,b2] (en m) en al menos 2 cm? */
const seSuperponen = (a1, a2, b1, b2) => Math.min(Math.max(a1, a2), Math.max(b1, b2)) - Math.max(Math.min(a1, a2), Math.min(b1, b2)) > 0.02;

/** El eje horizontal donde corre una pieza horizontal: 0 (x) o 2 (z). */
const ejeDe = (p) => (Math.abs(p.hasta[0] - p.desde[0]) >= Math.abs(p.hasta[2] - p.desde[2]) ? 0 : 2);

/** Un vecino: { pieza, entreEjes, libre } con la libre = entre ejes − media medida de cada una. */
function vecino(p, q, entreEjes, catalogo) {
  const libre = entreEjes - medidaVista(p, catalogo) / 2 - medidaVista(q, catalogo) / 2;
  return { pieza: q, entreEjes: Number(entreEjes.toFixed(4)), libre: Number(Math.max(0, libre).toFixed(4)) };
}

/**
 * Las piezas de al lado de una pieza horizontal o vertical (en la misma pared o plano).
 * @param elevacion la altura del piso (params.elevacion) para la altura desde el piso
 * @returns null (si no es horizontal ni vertical) o
 *   { tipo: 'horizontal', altura, abajo, arriba }  altura = el eje sobre el piso
 *   { tipo: 'vertical', antes, despues, eje }      antes/despues a lo largo de la pared (eje 0 = x, 2 = z)
 */
export function vecinosDePieza(p, piezas, catalogo = [], elevacion = 0) {
  const tipo = orientacion(p);
  if (!tipo) return null;
  const otras = piezas.filter((q) => idBase(q.id) !== idBase(p.id) && orientacion(q) === tipo);

  if (tipo === 'horizontal') {
    const eje = ejeDe(p);
    const otro = eje === 0 ? 2 : 0;
    const y = p.desde[1];
    // Misma pared: corre en la misma dirección, en el mismo plano y se superpone a lo largo.
    const enLaPared = otras.filter((q) => ejeDe(q) === eje
      && Math.abs(q.desde[otro] - p.desde[otro]) < MISMA_PARED
      && seSuperponen(p.desde[eje], p.hasta[eje], q.desde[eje], q.hasta[eje]));
    const abajo = enLaPared.filter((q) => q.desde[1] < y - 0.01).sort((a, b) => b.desde[1] - a.desde[1])[0];
    const arriba = enLaPared.filter((q) => q.desde[1] > y + 0.01).sort((a, b) => a.desde[1] - b.desde[1])[0];
    return {
      tipo,
      altura: Number((y - elevacion).toFixed(4)),
      caraArriba: Number((y - elevacion + medidaVista(p, catalogo) / 2).toFixed(4)),
      abajo: abajo ? vecino(p, abajo, y - abajo.desde[1], catalogo) : null,
      arriba: arriba ? vecino(p, arriba, arriba.desde[1] - y, catalogo) : null,
    };
  }

  // Vertical: las de la misma pared (comparten un grupo) a cada costado, que se superponen en altura.
  const grupos = new Set(p.grupos ?? []);
  const deLaPared = otras.filter((q) => (q.grupos ?? []).some((g) => grupos.has(g))
    && seSuperponen(p.desde[1], p.hasta[1], q.desde[1], q.hasta[1]));
  // La pared corre por x o por z: la que tenga más diferencia entre las piezas.
  const rango = (k) => Math.max(...deLaPared.map((q) => Math.abs(q.desde[k] - p.desde[k])), 0);
  const eje = rango(0) >= rango(2) ? 0 : 2;
  const otro = eje === 0 ? 2 : 0;
  const alineadas = deLaPared.filter((q) => Math.abs(q.desde[otro] - p.desde[otro]) < MISMA_PARED);
  const x = p.desde[eje];
  const antes = alineadas.filter((q) => q.desde[eje] < x - 0.01).sort((a, b) => b.desde[eje] - a.desde[eje])[0];
  const despues = alineadas.filter((q) => q.desde[eje] > x + 0.01).sort((a, b) => a.desde[eje] - b.desde[eje])[0];
  return {
    tipo,
    eje,
    antes: antes ? vecino(p, antes, x - antes.desde[eje], catalogo) : null,
    despues: despues ? vecino(p, despues, despues.desde[eje] - x, catalogo) : null,
  };
}

/**
 * v1.122 (Leandro: "con los paneles en vista, al seleccionar Horizontal (faja) no tengo la opción de mover adentro de la
 * estructura y sigue sobresaliendo del panel"): cuánto está corrida una pieza de pared del plano de su pared (el eje).
 * @param paredes estructura.paredes (con esquinas o esquinasEstructura)
 * @returns null (no es de una pared o está en su plano) o { lado, d (m, + = hacia afuera), mover: [x, 0, z] para volver }
 */
export function fueraDeSuPared(p, paredes = []) {
  if (!p?.desde || !p?.hasta) return null;
  const pared = paredes.find((w) => (p.grupos ?? []).includes(w.lado));
  if (!pared) return null;
  const [a, b] = pared.esquinasEstructura ?? pared.esquinas ?? [];
  if (!a || !b) return null;
  const centro = [(a[0] + b[0]) / 2, (a[2] + b[2]) / 2];
  const n = Math.hypot(...centro) || 1;
  const afuera = [centro[0] / n, centro[1] / n];
  const m = p.desde.map((v, i) => (v + p.hasta[i]) / 2);
  const d = (m[0] - a[0]) * afuera[0] + (m[2] - a[2]) * afuera[1];
  if (Math.abs(d) < 0.005 || Math.abs(d) > 0.6) return null; // en su plano, o lejos (es de otra cosa)
  return { lado: pared.lado, d: Number(d.toFixed(4)), mover: [Number((-afuera[0] * d).toFixed(4)), 0, Number((-afuera[1] * d).toFixed(4))] };
}
