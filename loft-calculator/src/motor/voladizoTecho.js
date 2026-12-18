/**
 * v1.182 (Leandro: "tampoco tiene en cuenta el alero: me quedarían las chapas a 4 cm de … ¿Es seguro?").
 *
 * Dónde apoya el panel del techo: las correas y los bordes que van a lo largo (de punta a punta del techo). Con las
 * piezas reales (después de lo sacado y lo corrido a mano) se mide, SOBRE LA PENDIENTE:
 *   - el voladizo bajo: del último apoyo al borde del panel del lado bajo (con el alero);
 *   - el voladizo alto: del último apoyo al borde del lado alto;
 *   - la luz más grande entre dos apoyos.
 * Y se avisa cuando pasa lo orientativo (un panel o una chapa en voladizo, sobre todo en el alero, es lo primero que
 * levanta el viento). Los valores de fábrica son conservadores: lo que manda es lo que diga el fabricante del panel.
 */

export const VOLADIZO_MAXIMO = 0.3; // m sobre la pendiente, más allá del último apoyo
export const LUZ_MAXIMA = 1.5; // m entre dos correas

/**
 * @param techo  estructura.techo (con planoCorreas y esquinas del panel)
 * @param piezas todas las piezas (listarPiezas, ya con lo hecho a mano)
 * @returns { apoyos: [s], voladizoBajo, voladizoAlto, luzMayor, avisos: [texto] } | null  (m sobre la pendiente)
 */
export function voladizosDelTecho(techo, piezas = []) {
  const plano = techo?.planoCorreas;
  if (!plano || !techo.esquinas?.length) return null;
  const factor = Math.sqrt(1 + plano.pendiente * plano.pendiente);
  const sDe = (q) => (q[0] - plano.origen[0]) * plano.direccion[0] + (q[2] - plano.origen[1]) * plano.direccion[1];
  const largoTecho = techo.largo ?? 0;
  // Apoyos: correas y bordes que van a lo largo (horizontales) y cruzan al menos la mitad del techo.
  const apoyos = piezas.filter((p) => ['correa-techo', 'borde-techo'].includes(p.tipo) && p.desde && p.hasta
    && Math.abs(p.hasta[1] - p.desde[1]) < 0.02 && Math.abs(sDe(p.desde) - sDe(p.hasta)) < 0.05
    && Math.hypot(p.hasta[0] - p.desde[0], p.hasta[2] - p.desde[2]) >= largoTecho / 2)
    .map((p) => sDe([(p.desde[0] + p.hasta[0]) / 2, 0, (p.desde[2] + p.hasta[2]) / 2]))
    .sort((a, b) => a - b);
  const bordes = techo.esquinas.map(sDe);
  const sMin = Math.min(...bordes);
  const sMax = Math.max(...bordes);
  if (!apoyos.length) return { apoyos: [], voladizoBajo: null, voladizoAlto: null, luzMayor: null, avisos: ['El panel del techo no apoya en ninguna correa.'] };
  const r3 = (v) => Number((v * factor).toFixed(3)); // sobre la pendiente
  const voladizoBajo = r3(apoyos[0] - sMin);
  const voladizoAlto = r3(sMax - apoyos[apoyos.length - 1]);
  let luzMayor = 0;
  for (let i = 1; i < apoyos.length; i += 1) luzMayor = Math.max(luzMayor, apoyos[i] - apoyos[i - 1]);
  luzMayor = r3(luzMayor);
  const m = (v) => v.toFixed(2).replace('.', ',');
  const avisos = [];
  if (voladizoBajo > VOLADIZO_MAXIMO) avisos.push(`Del lado bajo${techo.alero?.bajo > 0 ? ' (con el alero)' : ''} el panel vuela ${m(voladizoBajo)} m sin correa abajo: poné una correa en el borde${techo.alero?.bajo > 0 ? ' del alero' : ''} (o a menos de ${m(VOLADIZO_MAXIMO)} m).`);
  if (voladizoAlto > VOLADIZO_MAXIMO) avisos.push(`Del lado alto${techo.alero?.alto > 0 ? ' (con el alero)' : ''} el panel vuela ${m(voladizoAlto)} m sin correa abajo: poné una correa en el borde (o a menos de ${m(VOLADIZO_MAXIMO)} m).`);
  if (luzMayor > LUZ_MAXIMA) avisos.push(`Hay ${m(luzMayor)} m entre dos correas (más de ${m(LUZ_MAXIMA)} m): sumá una en el medio.`);
  return { apoyos: apoyos.map(r3), voladizoBajo, voladizoAlto, luzMayor, avisos };
}

/**
 * v1.182.1 (Leandro: "si las vuelvo a poner me duplica las soleras superiores de los bordes (patio y frente)"): una
 * pieza sacada del techo, ¿cae sobre otra que ya está? (paralela, en la misma línea en planta y casi a la misma altura).
 * @returns { otra, dy (m: cuánto más arriba va la sacada), duplica (≤ 3 cm: es la misma pieza) } | null
 */
export function piezaQueCoincide(p, piezas = []) {
  const plano = (q) => [q[0], q[2]];
  const [a, b] = [plano(p.desde), plano(p.hasta)];
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (L < 0.05) return null;
  const u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
  let mejor = null;
  piezas.forEach((o) => {
    if (!o.desde || !o.hasta || o.id === p.id) return;
    const [c, d] = [plano(o.desde), plano(o.hasta)];
    const Lo = Math.hypot(d[0] - c[0], d[1] - c[1]);
    if (Lo < 0.05) return;
    const v = [(d[0] - c[0]) / Lo, (d[1] - c[1]) / Lo];
    if (Math.abs(u[0] * v[0] + u[1] * v[1]) < 0.98) return; // no son paralelas
    const lejos = (q) => Math.abs((q[0] - a[0]) * u[1] - (q[1] - a[1]) * u[0]); // distancia en planta a la línea de p
    if (lejos(c) > 0.12 || lejos(d) > 0.12) return;
    const t = (q) => (q[0] - a[0]) * u[0] + (q[1] - a[1]) * u[1];
    const solapa = Math.min(L, Math.max(t(c), t(d))) - Math.max(0, Math.min(t(c), t(d)));
    if (solapa < 0.5 * Math.min(L, Lo)) return;
    // la altura en el medio de lo que se solapan
    const yEn = (q, s) => q.desde[1] + (q.hasta[1] - q.desde[1]) * s;
    const medio = (Math.max(0, Math.min(t(c), t(d))) + Math.min(L, Math.max(t(c), t(d)))) / 2;
    const sO = (medio - t(c)) / (t(d) - t(c));
    const dy = yEn(p, medio / L) - yEn(o, Math.min(1, Math.max(0, sO)));
    if (Math.abs(dy) > 0.25) return;
    // Un borde de techo que va en la pendiente, apilado sobre la solera de una pared de costado (que ya sigue la
    // pendiente y sostiene las correas), tampoco hace falta: esa solera ya es el borde.
    const sube = Math.abs(p.hasta[1] - p.desde[1]) > 0.02;
    const apilada = p.tipo === 'borde-techo' && sube && ['solera', 'viga-techo'].includes(o.tipo) && dy > 0.03 && dy <= 0.12;
    if (!mejor || Math.abs(dy) < Math.abs(mejor.dy)) mejor = { otra: o, dy: Number(dy.toFixed(3)), duplica: Math.abs(dy) <= 0.03 || apilada, apilada };
  });
  return mejor;
}

/**
 * v1.182.1 (Leandro: "si las vuelvo a poner me duplica las soleras…"; "las medidas son las reales, trabajá y mejorá la
 * seguridad en base a eso"): una correa NUEVA en el borde del panel del lado bajo (el alero), de punta a punta del techo,
 * con su cara de afuera al ras del borde del panel, a la altura de las correas que da Estructura. null si no hace falta.
 * @returns { agregada (para params.piezasAgregadas), voladizo (m, cómo queda), luz (m, la luz mayor que queda) }
 */
export function correaDelAlero(techo, piezas, catalogo, idNuevo, medioCorrea = 0.04) {
  const v = voladizosDelTecho(techo, piezas);
  const plano = techo?.planoCorreas;
  if (!v || !plano || v.voladizoBajo === null || v.voladizoBajo <= VOLADIZO_MAXIMO) return null;
  const sDe = (q) => (q[0] - plano.origen[0]) * plano.direccion[0] + (q[2] - plano.origen[1]) * plano.direccion[1];
  const esq = techo.esquinas;
  const sMin = Math.min(...esq.map(sDe));
  const bajas = esq.filter((q) => Math.abs(sDe(q) - sMin) < 0.01); // las dos esquinas del borde bajo
  if (bajas.length < 2) return null;
  const s = sMin + medioCorrea;
  const [dx, dz] = plano.direccion; // hacia la pared alta
  const punta = (q) => [q[0] + dx * (s - sMin), plano.y0 + s * plano.pendiente + plano.alto, q[2] + dz * (s - sMin)];
  const agregada = { id: idNuevo, tipo: 'correa-techo', grupos: ['techo'], desde: punta(bajas[0]).map((n) => Number(n.toFixed(4))),
    hasta: punta(bajas[1]).map((n) => Number(n.toFixed(4))), insumo: 'correaTecho' };
  const despues = voladizosDelTecho(techo, [...piezas, agregada]);
  return { agregada, voladizo: despues.voladizoBajo, luz: despues.luzMayor };
}
