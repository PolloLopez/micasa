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
