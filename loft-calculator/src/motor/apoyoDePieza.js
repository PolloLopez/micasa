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
const esHorizontal = (d) => Math.abs(d[1]) < 0.05;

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
  const quiere = esVertical(d) ? esHorizontal : esVertical;
  candidatos.sort((a, b) => (quiere(b.direccion) - quiere(a.direccion)) || (a.dist - b.dist));
  const { apoyo, direccion, extremo } = candidatos[0];
  return { apoyo, direccion: direccion.map((v) => Number(v.toFixed(6))), extremo };
}

/** Lo arrastrado [dx, dy, dz] llevado a lo largo del perfil de apoyo (de a 1 cm). */
export function deslizarSobre(mover, direccion) {
  const t = Math.round(punto(mover, direccion) * 100) / 100;
  return direccion.map((v) => Math.round(v * t * 1000) / 1000);
}
