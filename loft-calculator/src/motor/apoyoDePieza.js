/**
 * v1.136 (Leandro: "las piezas debería poder moverlas en los perfiles, arrastrándolas").
 *
 * Sobre qué perfil APOYA una pieza: el que toca una de sus puntas y no va paralelo a ella. Al arrastrarla con imán, la
 * pieza se desliza a lo largo de ese perfil (un jabalcón sube o baja por su columna, un sostén corre por la faja, una
 * faja sube o baja por las columnas) en vez de moverse libre, y después el imán vuelve a apoyar sus puntas.
 */

const TRABAS = new Set(['jabalcon', 'diagonal', 'riostra']);
const TOCA = 0.08; // m: la punta está a menos de esto del eje del otro perfil (media sección + luz)
const MINIMO_ANGULO = 20; // grados: más paralelos que esto no es "apoyar", es "seguir"

const restar = (a, b) => a.map((v, i) => v - b[i]);
import { medidaVista } from './uniones.js'; // v1.161: el ancho de cada perfil (para cara a cara)
const punto = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
const largoDe = (a) => Math.hypot(...a);
const unitario = (a) => { const l = largoDe(a) || 1; return a.map((v) => v / l); };

/** Distancia de un punto al segmento a-b. */
function distancia(p, a, b) {
  const ab = restar(b, a);
  const t = Math.max(0, Math.min(1, punto(restar(p, a), ab) / (punto(ab, ab) || 1e-12)));
  return largoDe(restar(p, a.map((v, i) => v + ab[i] * t)));
}

const esVertical = (d) => Math.abs(d[1]) > 0.95;
import { esHorizontal } from './segmentos.js'; // v1.184.3: una sola regla de horizontal (sobre la pieza, no la dirección)

/**
 * El perfil donde apoya la pieza y la dirección para deslizarla, o null si no apoya en nada.
 * Preferencias: una pieza vertical corre por una horizontal; las demás (jabalcones, fajas) por una vertical.
 * @returns { apoyo, direccion: [x, y, z] unitario, extremo: 'desde' | 'hasta' (la punta que apoya) } | null
 */
export function apoyoDePieza(pieza, piezas) {
  if (!pieza?.desde || !pieza?.hasta) return null;
  const d = unitario(restar(pieza.hasta, pieza.desde));
  const coseno = Math.cos((MINIMO_ANGULO * Math.PI) / 180);
  const base = (id) => String(id).split('~')[0];
  const candidatos = [];
  (piezas ?? []).forEach((q) => {
    if (!q?.desde || !q?.hasta || base(q.id) === base(pieza.id) || TRABAS.has(q.tipo)) return;
    const dq = unitario(restar(q.hasta, q.desde));
    if (Math.abs(punto(d, dq)) > coseno) return; // va casi paralelo: no apoya
    ['desde', 'hasta'].forEach((extremo) => {
      const dist = distancia(pieza[extremo], q.desde, q.hasta);
      if (dist <= TOCA) candidatos.push({ apoyo: q, direccion: dq, extremo, dist });
    });
  });
  if (!candidatos.length) return null;
  // Una vertical (montante, sostén) corre por una horizontal; el resto, por una vertical (la columna).
  const quiere = esVertical(d) ? (c) => esHorizontal(c.apoyo) : (c) => esVertical(c.direccion);
  candidatos.sort((a, b) => (quiere(b) - quiere(a)) || (a.dist - b.dist));
  const { apoyo, direccion, extremo } = candidatos[0];
  return { apoyo, direccion: direccion.map((v) => Number(v.toFixed(6))), extremo };
}

/** Lo arrastrado [dx, dy, dz] llevado a lo largo del perfil de apoyo (de a 1 cm). */
export function deslizarSobre(mover, direccion) {
  const t = Math.round(punto(mover, direccion) * 100) / 100;
  return direccion.map((v) => Math.round(v * t * 1000) / 1000 + 0); // + 0: sin "-0"
}

/**
 * v1.142 (Leandro: "tampoco mueve las piezas que quiero mover en el 3D"): con un solo apoyo, una faja arrastrada de costado
 * no se movía (solo podía subir o bajar por la columna). Ahora se juntan TODAS las direcciones en las que puede deslizar
 * (cada perfil que toca una punta) y se elige la que va más para donde se arrastra.
 * @returns [{ apoyo, direccion }] sin repetir direcciones
 */
export function apoyosDePieza(pieza, piezas) {
  if (!pieza?.desde || !pieza?.hasta) return [];
  const d = unitario(restar(pieza.hasta, pieza.desde));
  const coseno = Math.cos((MINIMO_ANGULO * Math.PI) / 180);
  const base = (id) => String(id).split('~')[0];
  const lista = [];
  (piezas ?? []).forEach((q) => {
    if (!q?.desde || !q?.hasta || base(q.id) === base(pieza.id) || TRABAS.has(q.tipo)) return;
    const dq = unitario(restar(q.hasta, q.desde));
    if (Math.abs(punto(d, dq)) > coseno) return;
    if (!['desde', 'hasta'].some((e) => distancia(pieza[e], q.desde, q.hasta) <= TOCA)) return;
    if (lista.some((x) => Math.abs(punto(x.direccion, dq)) > 0.98)) return; // misma dirección que otro apoyo
    lista.push({ apoyo: q, direccion: dq.map((v) => Number(v.toFixed(6))) });
  });
  return lista;
}

/**
 * v1.142: hacia dónde va lo arrastrado. Si va bastante a lo largo de un apoyo (más de 0,7 de lo arrastrado), se desliza por
 * ese apoyo; si no, se mueve libre (en el plano de la pared). @returns { mover, apoyo|null }
 */
export function moverConIman(mover, apoyos) {
  const largo = Math.hypot(...mover);
  if (!(largo > 0) || !apoyos?.length) return { mover, apoyo: null };
  const mejor = apoyos.map((a) => ({ a, c: Math.abs(punto(mover, a.direccion)) / largo })).sort((x, z) => z.c - x.c)[0];
  return mejor.c >= 0.7 ? { mover: deslizarSobre(mover, mejor.a.direccion), apoyo: mejor.a } : { mover, apoyo: null };
}

/**
 * v1.161 (Leandro: "cuando quiero mover un perfil… debería decirme la distancia a la cara más próxima del siguiente
 * perfil"): mientras se arrastra, la pieza paralela más cercana (que corre al lado, en el mismo tramo) y cuánto hay de
 * cara a cara. Negativo = se están pisando.
 * @param mover [dx, dy, dz] lo que se corrió la pieza
 * @returns { con: pieza, distancia (m, de cara a cara) } o null
 */
export function caraMasCercana(pieza, mover, piezas, catalogo = []) {
  const a = pieza.desde.map((v, i) => v + mover[i]);
  const b = pieza.hasta.map((v, i) => v + mover[i]);
  const d = b.map((v, i) => v - a[i]);
  const L = Math.hypot(...d);
  if (!(L > 0)) return null;
  const u = d.map((v) => v / L);
  const base = String(pieza.id).split('~')[0];
  const medio = medidaVista(pieza, catalogo) / 2;
  let mejor = null;
  piezas.forEach((q) => {
    if (!q?.desde || !q?.hasta || String(q.id).split('~')[0] === base) return;
    const e = q.hasta.map((v, i) => v - q.desde[i]);
    const Lq = Math.hypot(...e);
    if (!(Lq > 0) || Math.abs(punto(u, e) / Lq) < 0.985) return; // no son paralelas
    // Que corran al lado: sus tramos se solapan a lo largo de la pieza.
    const s1 = punto(q.desde.map((v, i) => v - a[i]), u);
    const s2 = punto(q.hasta.map((v, i) => v - a[i]), u);
    if (Math.max(s1, s2) < 0.02 || Math.min(s1, s2) > L - 0.02) return;
    const w = q.desde.map((v, i) => v - a[i]);
    const perp = w.map((v, i) => v - u[i] * punto(w, u));
    const entreEjes = Math.hypot(...perp);
    if (entreEjes > 1.5) return; // lejos: no es "la de al lado"
    const distancia = entreEjes - medio - medidaVista(q, catalogo) / 2;
    if (!mejor || distancia < mejor.distancia) mejor = { con: q, distancia: Math.round(distancia * 1000) / 1000 };
  });
  return mejor;
}
