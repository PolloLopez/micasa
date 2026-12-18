/**
 * v1.180 (Leandro: "las correas del techo no las puedo unir, debería poder apoyarlas sobre las vigas de techo"; elegido:
 * "encima de las vigas", también las que agregué a mano).
 *
 * Con "Vigas y correas: apoyadas" (Estructura → Techo), cada correa va ENCIMA de lo que la sostiene: las vigas de techo,
 * los bordes de techo que van en la pendiente y las soleras de las paredes de los costados (que siguen la pendiente).
 * Para cada correa (de la app, agregada a mano o corrida) se buscan los apoyos que cruza en planta y se la sube o baja
 * hasta que su cara de abajo toca la cara de arriba del apoyo más alto. Así una correa agregada "a ojo" (que quedó
 * metida en la viga) queda apoyada, y si se corre una viga las correas la siguen.
 *
 * Cuentas (eje a eje): la correa queda a  medio alto de la viga (sobre la pendiente, × factor)  +  medio alto de la
 * correa, arriba del eje de la viga en ese punto.
 */
import { medidaAlto } from './uniones.js';

const EPS = 1e-6;
export const FLOTA_MAXIMO = 0.05; // m: más arriba que esto, la correa se deja donde está
/** Piezas que sostienen correas: van en la dirección de la pendiente (suben de una punta a la otra). */
const esApoyo = (p) => {
  if (!p?.desde || !p?.hasta) return false;
  const sube = Math.abs(p.hasta[1] - p.desde[1]) > 0.01;
  if (p.tipo === 'viga-techo') return true;
  // Los bordes de las puntas del techo y las soleras de los costados siguen la pendiente; los bordes que van a lo
  // largo (las "correas" de los bordes bajo y alto) no sostienen correas.
  return (p.tipo === 'borde-techo' || p.tipo === 'solera') && sube;
};

/** Cruce en planta (x, z) de dos tramos: [t de a, u de b] entre 0 y 1, o null. */
function cruceEnPlanta(a, b) {
  const [ax, az] = [a.desde[0], a.desde[2]];
  const [rx, rz] = [a.hasta[0] - ax, a.hasta[2] - az];
  const [bx, bz] = [b.desde[0], b.desde[2]];
  const [sx, sz] = [b.hasta[0] - bx, b.hasta[2] - bz];
  const den = rx * sz - rz * sx;
  if (Math.abs(den) < EPS) return null; // paralelas
  const t = ((bx - ax) * sz - (bz - az) * sx) / den;
  const u = ((bx - ax) * rz - (bz - az) * rx) / den;
  const margen = 0.06; // que llegue hasta la cara del apoyo también cuenta
  return t >= -margen && t <= 1 + margen && u >= -0.02 && u <= 1.02 ? [t, u] : null;
}

/**
 * A qué altura (eje) tiene que ir una correa para quedar apoyada, o null si no cruza ningún apoyo.
 * @param apoyos piezas que la sostienen (ver esApoyo)
 */
export function alturaApoyada(correa, apoyos, catalogo) {
  const altoCorrea = medidaAlto(correa, catalogo);
  let mejor = null;
  apoyos.forEach((v) => {
    const c = cruceEnPlanta(correa, v);
    if (!c) return;
    const u = Math.min(1, Math.max(0, c[1]));
    const yEje = v.desde[1] + (v.hasta[1] - v.desde[1]) * u;
    const largoPlanta = Math.hypot(v.hasta[0] - v.desde[0], v.hasta[2] - v.desde[2]);
    const factor = largoPlanta > EPS ? Math.hypot(largoPlanta, v.hasta[1] - v.desde[1]) / largoPlanta : 1;
    const y = yEje + (medidaAlto(v, catalogo) / 2) * factor + altoCorrea / 2;
    if (mejor === null || y > mejor) mejor = y;
  });
  return mejor === null ? null : Number(mejor.toFixed(4));
}

/**
 * v1.180.1 (Leandro: "lo que siempre debe respetar es la medida ingresada en estructura"): las correas AGREGADAS a mano
 * van a la altura que dice Estructura para las correas en ese punto del faldón (la de la app: misma altura, pendiente
 * y caída), no a lo que cruzan. Las de la app ya están ahí y no se tocan; una editada a mano tampoco (lo hiciste vos).
 * @param plano techo.planoCorreas: { origen: [x, z] (eje de la pared baja), direccion: [ax, az], y0, pendiente, alto }
 * @returns Map id → y del eje (solo las que hay que mover)
 */
export function correasAlPlano(piezas, plano) {
  const mover = new Map();
  piezas.filter((p) => p.tipo === 'correa-techo' && p.agregada && !p.editada && Math.abs(p.hasta[1] - p.desde[1]) < 0.01).forEach((p) => {
    const x = (p.desde[0] + p.hasta[0]) / 2;
    const z = (p.desde[2] + p.hasta[2]) / 2;
    const s = (x - plano.origen[0]) * plano.direccion[0] + (z - plano.origen[1]) * plano.direccion[1];
    const y = Number((plano.y0 + s * plano.pendiente + plano.alto).toFixed(4));
    // Metida (más baja): sube. Flotando un poco (hasta 5 cm, "a ojo"): baja. Más alta que eso, se deja (es a propósito).
    if (Math.abs(y - p.desde[1]) > 0.0005 && p.desde[1] - y < FLOTA_MAXIMO) mover.set(p.id, y);
  });
  return mover;
}

/**
 * Todas las correas del techo (tipo 'correa-techo', también agregadas y editadas) apoyadas sobre sus apoyos.
 * (v1.180; desde v1.180.1 no se usa para mover: queda para avisar si un apoyo queda más alto que las correas.)
 * @param piezas todas las piezas de la estructura (listarPiezas)
 * @returns Map id → y del eje (solo las que hay que mover)
 */
export function correasApoyadas(piezas, catalogo) {
  const apoyos = piezas.filter(esApoyo);
  const mover = new Map();
  piezas.filter((p) => p.tipo === 'correa-techo' && Math.abs(p.hasta[1] - p.desde[1]) < 0.01).forEach((p) => {
    const y = alturaApoyada(p, apoyos, catalogo);
    // Metida en la viga (más baja): sube. Flotando un poco (hasta 5 cm, "a ojo"): baja. Más alta que eso, se deja
    // (es a propósito, ej. sobre otro perfil; si asoma del techo lo avisa "Asoman del revestimiento").
    if (y !== null && Math.abs(y - p.desde[1]) > 0.0005 && p.desde[1] - y < FLOTA_MAXIMO) mover.set(p.id, y);
  });
  return mover;
}

/**
 * v1.182.1 (Leandro: "las medidas son las reales, trabajá y mejorá la seguridad en base a eso"): las correas que quedan
 * MÁS BAJAS que la cara de arriba de lo que cruzan (una solera de 80×80 medida en obra, una viga corrida). En la obra el
 * panel apoya en lo más alto: esas correas no lo tocan y no lo sostienen (hay que calzarlas o subirlas). No mueve nada:
 * avisa. @returns [{ pieza, falta (m) }] de la que más falta a la que menos
 */
export function correasQueNoTocanElPanel(piezas, catalogo, tolerancia = 0.005) {
  const apoyos = piezas.filter(esApoyo);
  return piezas.filter((p) => p.tipo === 'correa-techo' && Math.abs(p.hasta[1] - p.desde[1]) < 0.01)
    .map((p) => ({ pieza: p, y: alturaApoyada(p, apoyos, catalogo) }))
    .filter(({ pieza, y }) => y !== null && y - pieza.desde[1] > tolerancia)
    .map(({ pieza, y }) => ({ pieza, falta: Number((y - pieza.desde[1]).toFixed(4)) }))
    .sort((a, b) => b.falta - a.falta);
}
