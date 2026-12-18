/**
 * v1.180 (Leandro: "cuando muevo una pieza y llega a la cara de otro perfil, se achica, cuando debería soldarse";
 * elegido: "se estira (o acorta) hasta la cara, y que me consulte la medida final midiendo de cara exterior de ambas o
 * desde el borde de piso").
 *
 * Para una punta de una pieza: cuál es el perfil que tiene ENFRENTE (el que cruza su eje, más adelante o un poco
 * pasado) y cuánto hay que estirarla (+) o acortarla (−) para que esa punta quede justo en la cara de ese perfil, lista
 * para soldar. Funciona con cualquier pieza (de la app o agregada), como una edición de recorte.
 */
import { medidaVista } from './uniones.js';

const resta = (a, b) => a.map((v, i) => v - b[i]);
const suma = (a, b) => a.map((v, i) => v + b[i]);
const por = (a, k) => a.map((v) => v * k);
const punto = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
const largo = (a) => Math.hypot(...a);
const base = (id) => String(id).split('~')[0];

export const ALCANCE = 1.5; // m: hasta dónde se busca un perfil adelante de la punta
const PASADA = 0.3; // m: una punta que ya pasó la cara (hasta esto) también se acomoda (se acorta)

/**
 * El perfil enfrente de una punta.
 * @returns {{ otra, delta, largoFinal } | null}  delta > 0: se estira; < 0: se acorta (m)
 */
export function caraDeEnfrente(p, punta, piezas, catalogo = [], luz = 0) {
  const dir = resta(p.hasta, p.desde);
  const L = largo(dir);
  if (L < 1e-6) return null;
  const u = por(dir, 1 / L);
  const afuera = punta === 'hasta' ? u : por(u, -1);
  const q = p[punta];
  const medioPropio = medidaVista(p, catalogo) / 2;
  let mejor = null;
  piezas.forEach((o) => {
    if (o.id === p.id || base(o.id) === base(p.id) || !o.desde || !o.hasta) return;
    const d = resta(o.hasta, o.desde);
    const Lo = largo(d);
    if (Lo < 1e-6) return;
    const v = por(d, 1 / Lo);
    if (Math.abs(punto(v, afuera)) > 0.5) return; // casi paralela: no la tiene enfrente
    // Puntos más cercanos entre la recta de la punta (q + t·afuera) y el eje de la otra (o.desde + s·v).
    const w = resta(q, o.desde);
    const b = punto(afuera, v);
    const den = 1 - b * b;
    if (den < 1e-9) return;
    const t = (b * punto(w, v) - punto(w, afuera)) / den;
    const s = (punto(w, v) - b * punto(w, afuera)) / den;
    if (s < -medioPropio || s > Lo + medioPropio) return; // no llega a cruzarla a lo largo
    const sep = largo(resta(suma(q, por(afuera, t)), suma(o.desde, por(v, s))));
    const medioOtra = medidaVista(o, catalogo) / 2;
    if (sep > medioOtra + medioPropio) return; // pasa por al lado, no la toca
    const delta = t - medioOtra - luz; // hasta la cara de la otra (menos la luz para soldar)
    if (delta < -PASADA || delta > ALCANCE) return;
    if (!mejor || delta < mejor.delta) mejor = { otra: o, delta: Number(delta.toFixed(4)) };
  });
  return mejor ? { ...mejor, largoFinal: Number((L + mejor.delta).toFixed(4)) } : null;
}

/**
 * Las medidas para controlar en obra: el largo de la pieza y, si llega a dos perfiles, de la cara de afuera de uno a la
 * cara de afuera del otro (lo que se mide con el metro de punta a punta).
 */
export function medidasDeControl(p, piezas, catalogo = []) {
  const L = largo(resta(p.hasta, p.desde));
  const extremos = ['desde', 'hasta'].map((punta) => caraDeEnfrente(p, punta, piezas, catalogo));
  const tocan = extremos.map((c) => (c && Math.abs(c.delta) < 0.005 ? c.otra : null));
  const exterior = tocan[0] && tocan[1] ? L + medidaVista(tocan[0], catalogo) + medidaVista(tocan[1], catalogo) : null;
  return { largo: Number(L.toFixed(4)), exterior: exterior === null ? null : Number(exterior.toFixed(4)), entre: tocan };
}
