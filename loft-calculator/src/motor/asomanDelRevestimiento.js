// ==========================================================
// PERFILES QUE ASOMAN DEL REVESTIMIENTO (v1.119)
// ----------------------------------------------------------
// Pedido de Leandro (4/12): "veo que hay perfiles que se ven arriba del
// revestimiento, eso debería verificarse y alertarme cuáles están mal
// instalados".
//
// El revestimiento se apoya sobre la estructura:
//   - techo: el panel va sobre `techo.esquinas` (su cara de abajo es ese
//     plano, ver generarTecho). Un perfil cuya cara de ARRIBA queda más alta
//     que ese plano, dentro del techo, atraviesa el panel.
//   - paredes: el panel de afuera va a MEDIA_SECCION (6 cm) del eje de la
//     pared, hacia afuera (igual que en el 3D). Un perfil cuya cara de AFUERA
//     pasa de ese plano, dentro de la pared, atraviesa el panel.
// La cara de un perfil sale de su "alto" (medidaAlto): la mitad hacia cada
// lado del eje. Tolerancia: 5 mm (lo que absorbe un tornillo o una arandela).
// ==========================================================

import { medidaAlto } from './uniones.js';

export const MEDIA_SECCION_PARED = 0.06; // m: del eje de la pared a la cara de adentro del panel (igual que el 3D)
const TOLERANCIA = 0.005;

const resta = (a, b) => a.map((v, i) => v - b[i]);
const medio = (p) => p.desde.map((v, i) => (v + p.hasta[i]) / 2);
const vertical = (p) => Math.hypot(p.hasta[0] - p.desde[0], p.hasta[2] - p.desde[2]) < 1e-3;

/** La altura de la cara de abajo del panel del techo en (x, z), o null si (x, z) cae fuera del techo. */
function alturaDelTecho(techo, x, z) {
  const [t0, t1, , t3] = techo.esquinas;
  const ux = [t1[0] - t0[0], t1[2] - t0[2]];
  const vx = [t3[0] - t0[0], t3[2] - t0[2]];
  const det = ux[0] * vx[1] - ux[1] * vx[0];
  if (Math.abs(det) < 1e-9) return null;
  const px = x - t0[0];
  const pz = z - t0[2];
  const u = (px * vx[1] - pz * vx[0]) / det;
  const v = (ux[0] * pz - ux[1] * px) / det;
  if (u < -0.001 || u > 1.001 || v < -0.001 || v > 1.001) return null;
  return t0[1] + u * (t1[1] - t0[1]) + v * (t3[1] - t0[1]);
}

/**
 * Las piezas que atraviesan el revestimiento.
 * @param e        la estructura (techo con esquinas y panel; paredes con esquinas y panel)
 * @param piezas   listarPiezas(e)
 * @returns [{ pieza, donde: 'techo' | lado, cuanto (m), texto }] de la que más asoma a la que menos
 */
export function asomanDelRevestimiento(e, piezas, catalogo = []) {
  const avisos = [];
  const anotar = (pieza, donde, cuanto, texto) => {
    const antes = avisos.find((a) => a.pieza.id === pieza.id && a.donde === donde);
    if (antes) { if (cuanto > antes.cuanto) Object.assign(antes, { cuanto, texto }); return; }
    avisos.push({ pieza, donde, cuanto, texto });
  };

  // Techo: la cara de arriba de cada pieza (en sus puntas y en el medio) contra la cara de abajo del panel.
  if (e.techo?.panel && e.techo.esquinas?.length === 4) {
    piezas.forEach((p) => {
      if (!p.desde || !p.hasta) return;
      const mitad = vertical(p) ? 0 : medidaAlto(p, catalogo) / 2; // una columna termina en su punta
      [p.desde, medio(p), p.hasta].forEach((q) => {
        const techo = alturaDelTecho(e.techo, q[0], q[2]);
        if (techo === null) return;
        const sobra = q[1] + mitad - techo;
        if (sobra > TOLERANCIA) anotar(p, 'techo', sobra, `asoma ${Math.round(sobra * 100)} cm arriba del panel del techo`);
      });
    });
  }

  // Paredes: la cara de afuera de cada pieza contra la cara de adentro del panel exterior.
  (e.paredes ?? []).forEach((pared) => {
    if (!pared.panel || pared.esquinas?.length < 4) return;
    const [a, b, c, d] = pared.esquinas;
    const dir = [(b[0] - a[0]) / pared.largo, (b[2] - a[2]) / pared.largo];
    // Hacia afuera: del centro de la obra hacia la pared (igual que el 3D).
    const centro = [(a[0] + b[0]) / 2, (a[2] + b[2]) / 2];
    const largoC = Math.hypot(...centro) || 1;
    const afuera = [centro[0] / largoC, centro[1] / largoC];
    const arriba = Math.max(c[1], d[1]);
    const conMueca = new Set((pared.muecas ?? []).map((h) => h.pieza)); // v1.120: salen por su mueca
    piezas.forEach((p) => {
      if (!p.desde || !p.hasta || conMueca.has(p.id)) return;
      const mitad = medidaAlto(p, catalogo) / 2;
      [p.desde, medio(p), p.hasta].forEach((q) => {
        const r = resta([q[0], q[2]], [a[0], a[2]]);
        const aLoLargo = r[0] * dir[0] + r[1] * dir[1];
        const haciaAfuera = r[0] * afuera[0] + r[1] * afuera[1];
        // Solo lo que está EN la pared (a lo largo, en altura y cerca de su plano).
        if (aLoLargo < 0.01 || aLoLargo > pared.largo - 0.01 || q[1] < a[1] - 0.01 || q[1] > arriba + 0.01) return;
        if (Math.abs(haciaAfuera) > 0.4) return;
        const sobra = haciaAfuera + mitad - MEDIA_SECCION_PARED;
        if (sobra > TOLERANCIA) anotar(p, pared.lado, sobra, `asoma ${Math.round(sobra * 100)} cm afuera del revestimiento de la pared`);
      });
    });
  });
  return avisos.sort((x, y) => y.cuanto - x.cuanto);
}

/**
 * v1.119: el panel del techo se APOYA en lo más alto de la estructura del techo (vigas, correas y bordes), no a una altura
 * fija: así el 3D no muestra perfiles del techo atravesando el panel por un número aproximado (antes, 9 cm sobre el eje de
 * las vigas, sin importar el perfil). Lo que asome después de esto es de verdad (una pieza movida, agregada o editada).
 * @returns la estructura con `techo.esquinas` corridas en altura (y `techo.panelSubido`: cuánto, en m)
 */
export function apoyarPanelDelTecho(e, catalogo = []) {
  const t = e.techo;
  if (!t || t.esquinas?.length !== 4 || !catalogo.length) return e;
  const propias = [...(t.vigas ?? []), ...(t.correas ?? []), ...(t.bordes ?? [])];
  let mayor = -Infinity;
  propias.forEach((p) => {
    const mitad = medidaAlto(p, catalogo) / 2;
    [p.desde, medio(p), p.hasta].forEach((q) => {
      const techo = alturaDelTecho(t, q[0], q[2]);
      if (techo !== null) mayor = Math.max(mayor, q[1] + mitad - techo);
    });
  });
  if (!Number.isFinite(mayor) || Math.abs(mayor) < 0.0005) return e;
  const dy = Number(mayor.toFixed(4));
  return { ...e, techo: { ...t, esquinas: t.esquinas.map((q) => [q[0], q[1] + dy, q[2]]), panelSubido: dy } };
}
