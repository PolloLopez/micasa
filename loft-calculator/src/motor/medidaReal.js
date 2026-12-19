/**
 * v1.184.2 (auditoría 19/12, punto 6: "la medida real estira siempre la punta 'hasta', sea la libre o la soldada").
 *
 * Con la medida real, la pieza se alarga o acorta por su punta LIBRE: la que no toca ningún otro perfil (la otra queda
 * soldada donde está). Si las dos tocan algo (o ninguna), una vertical crece para arriba (el pie queda en el piso) y
 * una acostada por su punta "hasta" (como antes).
 */
const base = (id) => String(id).split('~')[0];
const resta = (a, b) => a.map((v, i) => v - b[i]);
const punto = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);

/** Distancia de un punto a un tramo. */
function aTramo(q, a, b) {
  const d = resta(b, a);
  const L2 = punto(d, d);
  const t = L2 < 1e-12 ? 0 : Math.max(0, Math.min(1, punto(resta(q, a), d) / L2));
  return Math.hypot(...resta(q, a.map((v, i) => v + t * d[i])));
}

/** Lo que tiene más cerca una punta (otro perfil), en m. */
function cercania(p, punta, piezas) {
  let menor = Infinity;
  piezas.forEach((o) => {
    if (!o.desde || !o.hasta || base(o.id) === base(p.id)) return;
    menor = Math.min(menor, aTramo(p[punta], o.desde, o.hasta));
  });
  return menor;
}

const TOCA = 0.09; // m: hasta un caño de 8 cm de eje a eje + 1 cm, "toca"

/**
 * Qué punta se corre con la medida real.
 * @returns 'desde' | 'hasta'
 */
export function puntaQueSeMueve(p, piezas = []) {
  const tocaDesde = cercania(p, 'desde', piezas) <= TOCA;
  const tocaHasta = cercania(p, 'hasta', piezas) <= TOCA;
  if (tocaDesde && !tocaHasta) return 'hasta';
  if (tocaHasta && !tocaDesde) return 'desde';
  const vertical = Math.hypot(p.hasta[0] - p.desde[0], p.hasta[2] - p.desde[2]) < 0.05 * Math.abs(p.hasta[1] - p.desde[1]);
  if (vertical) return p.hasta[1] >= p.desde[1] ? 'hasta' : 'desde'; // crece para arriba
  return 'hasta';
}

/** La pieza con la medida real: se corre la punta que se mueve (a lo largo de la pieza). */
export function conLaMedida(p, medida, punta) {
  const fija = punta === 'hasta' ? p.desde : p.hasta;
  const otra = punta === 'hasta' ? p.hasta : p.desde;
  const nueva = fija.map((v, i) => v + ((otra[i] - v) / p.largo) * medida);
  return punta === 'hasta' ? { desde: p.desde, hasta: nueva } : { desde: nueva, hasta: p.hasta };
}
