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

import { medidaAlto, medidaVista } from './uniones.js';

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
  // v1.121: `mover` = cuánto correrla (x, y, z) para que quede entre los perfiles, justo adentro del panel (1 mm de más).
  const anotar = (pieza, donde, cuanto, texto, hacia, punto) => {
    const mover = hacia.map((c) => Number((c * (cuanto + 0.001)).toFixed(4)));
    const antes = avisos.find((a) => a.pieza.id === pieza.id && a.donde === donde);
    if (antes) {
      antes.puntos.add(punto);
      if (cuanto > antes.cuanto) Object.assign(antes, { cuanto, texto, mover });
      return;
    }
    avisos.push({ pieza, donde, cuanto, texto, mover, hacia, puntos: new Set([punto]) });
  };

  // Techo: la cara de arriba de cada pieza (en sus puntas y en el medio) contra la cara de abajo del panel.
  if (e.techo?.panel && e.techo.esquinas?.length === 4) {
    piezas.forEach((p) => {
      if (!p.desde || !p.hasta) return;
      const mitad = vertical(p) ? 0 : medidaAlto(p, catalogo) / 2; // una columna termina en su punta
      [p.desde, medio(p), p.hasta].forEach((q, punto) => {
        const techo = alturaDelTecho(e.techo, q[0], q[2]);
        if (techo === null) return;
        const sobra = q[1] + mitad - techo;
        if (sobra > TOLERANCIA) anotar(p, 'techo', sobra, `asoma ${Math.round(sobra * 100)} cm arriba del panel del techo`, [0, -1, 0], punto);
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
      // v1.123 (proyecto de Leandro: 18 tirantes del piso 2 "asomaban 2 cm" en Patio): media sección hacia afuera solo
      // cuenta si la pieza va A LO LARGO de la pared (una faja); una que llega de frente (un tirante, una viga) termina
      // en su punta: su sección queda de costado. Por eso se multiplica por el seno del ángulo con "afuera".
      const dirP = resta([p.hasta[0], p.hasta[2]], [p.desde[0], p.desde[2]]);
      const largoP = Math.hypot(dirP[0], dirP[1], p.hasta[1] - p.desde[1]) || 1;
      const deFrente = Math.abs(dirP[0] * afuera[0] + dirP[1] * afuera[1]) / largoP;
      const mitad = (medidaAlto(p, catalogo) / 2) * Math.sqrt(Math.max(0, 1 - deFrente * deFrente));
      [p.desde, medio(p), p.hasta].forEach((q, punto) => {
        const r = resta([q[0], q[2]], [a[0], a[2]]);
        const aLoLargo = r[0] * dir[0] + r[1] * dir[1];
        const haciaAfuera = r[0] * afuera[0] + r[1] * afuera[1];
        // Solo lo que está EN la pared (a lo largo, en altura y cerca de su plano).
        if (aLoLargo < 0.01 || aLoLargo > pared.largo - 0.01 || q[1] < a[1] - 0.01 || q[1] > arriba + 0.01) return;
        if (Math.abs(haciaAfuera) > 0.4) return;
        const sobra = haciaAfuera + mitad - MEDIA_SECCION_PARED;
        if (sobra > TOLERANCIA) anotar(p, pared.lado, sobra, `asoma ${Math.round(sobra * 100)} cm afuera del revestimiento de la pared`, [-afuera[0], 0, -afuera[1]], punto);
      });
    });
    // v1.208 (Leandro: "tener siempre a la vista si me salgo de las medidas"): con lo que cubre la chapa MEDIDO en obra
    // (paredes.X.altoChapa), la cara de arriba de cada pieza de la pared (y de las del techo que llegan a ella) no puede
    // pasar el borde de arriba de la chapa, ni la de abajo bajar del borde de abajo. Sin medida, la chapa sale de las
    // piezas y siempre las tapa (no hay nada que avisar).
    if (!pared.revestido?.desglose?.[0]?.medido) return;
    const altoEn = (x) => d[1] + ((c[1] - d[1]) * Math.min(Math.max(x, 0), pared.largo)) / pared.largo;
    piezas.forEach((p) => {
      if (!p.desde || !p.hasta || conMueca.has(p.id) || p.grupos?.includes('mesada') || p.grupos?.includes('tabique')) return;
      const en = (q) => { const r = resta([q[0], q[2]], [a[0], a[2]]); return { x: r[0] * dir[0] + r[1] * dir[1], d: r[0] * afuera[0] + r[1] * afuera[1] }; };
      const A = en(p.desde);
      const B = en(p.hasta);
      const enElPlano = Math.abs(A.d) < 0.12 && Math.abs(B.d) < 0.12;
      const vertical = Math.abs(p.hasta[1] - p.desde[1]) > 0.02 && Math.abs(A.x - B.x) < 0.01;
      const media = vertical ? 0 : medidaVista(p, catalogo) / 2;
      [[A, p.desde, 0], [B, p.hasta, 2]].forEach(([P, q, punto]) => {
        // En el plano: sus dos puntas. De frente (una correa que llega a la pared): la punta que toca el plano.
        if (!enElPlano && !(Math.abs(P.d) < 0.12 && Math.abs((punto === 0 ? B : A).d) > 0.15)) return;
        if (P.x < -0.06 || P.x > pared.largo + 0.06) return;
        const arribaChapa = altoEn(P.x);
        const sobraArriba = q[1] + media - arribaChapa;
        if (sobraArriba > TOLERANCIA) {
          anotar(p, `${pared.lado}-chapa`, sobraArriba, `queda ${Math.round(sobraArriba * 1000) / 10} cm arriba de la chapa de la pared (lo que medís)`, [0, -1, 0], punto);
        }
        const sobraAbajo = a[1] - (q[1] - media);
        if (enElPlano && sobraAbajo > TOLERANCIA && !['columna', 'columna-entrepiso'].includes(p.tipo)) {
          anotar(p, `${pared.lado}-chapa`, sobraAbajo, `queda ${Math.round(sobraAbajo * 1000) / 10} cm debajo de la chapa de la pared`, [0, 1, 0], punto);
        }
      });
    });
  });
  // v1.121: si la pieza va hacia afuera (una viga que llega a la pared, una columna que sube al techo) y asoma SOLO por una
  // punta, se le recorta esa punta (la medida se adapta); si asoma de costado (una faja corrida), se la corre entera.
  avisos.forEach((a) => {
    const d = resta(a.pieza.hasta, a.pieza.desde);
    const L = Math.hypot(...d) || 1;
    const cos = Math.abs(d.reduce((s2, v, i) => s2 + v * a.hacia[i], 0)) / L;
    const soloUna = a.puntos.size === 1 && !a.puntos.has(1);
    if (cos > 0.7 && soloUna) a.recortar = { punta: a.puntos.has(0) ? 'desde' : 'hasta', metros: Number(((a.cuanto + 0.001) / cos).toFixed(4)) };
    a.puntos = [...a.puntos];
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

/**
 * v1.121 (Leandro: "en ⚠ 34 perfiles asoman quiero poder seleccionar 'Colocar entre perfiles' y que las medidas se adapten,
 * y cualquier cosa corrijo lo que la app no entienda"): los cambios para meter las piezas avisadas entre los perfiles.
 * Las de la app se corren con una edición (mover x/y/z, se suma a la que tenga); las agregadas, en su lugar guardado. Los
 * largos se adaptan solos: las uniones y las puntas las vuelven a cortar contra lo que crucen.
 * @returns { piezasEditadas, piezasAgregadas }
 */
export function colocarEntrePerfiles(avisos, piezasEditadas = {}, piezasAgregadas = [], edicionVacia = {}) {
  const editadas = { ...piezasEditadas };
  let agregadas = [...piezasAgregadas];
  // Una pieza puede asomar por dos lados (pared y techo): se suman los dos corrimientos.
  const porPieza = new Map();
  avisos.forEach((a) => {
    const antes = porPieza.get(a.pieza.id) ?? { pieza: a.pieza, mover: [0, 0, 0], recorteInicio: 0, recorteFin: 0 };
    if (a.recortar) {
      if (a.recortar.punta === 'desde') antes.recorteInicio = Math.max(antes.recorteInicio, a.recortar.metros);
      else antes.recorteFin = Math.max(antes.recorteFin, a.recortar.metros);
    // v1.210: dos avisos que piden correr para el mismo lado (la misma correa sobre la chapa de Patio y de Calle) no se
    // suman: alcanza con el mayor. Para lados distintos (afuera de la pared y arriba del techo) sí se suman.
    } else antes.mover = antes.mover.map((v, i) => (v * a.mover[i] > 0 ? (Math.abs(a.mover[i]) > Math.abs(v) ? a.mover[i] : v) : v + a.mover[i]));
    porPieza.set(a.pieza.id, antes);
  });
  const r4 = (v) => Number(v.toFixed(4));
  // v1.149: una agregada partida en tramos ("agr:9~1", "agr:9~2") es UNA sola pieza guardada: se corre una vez, no
  // una vez por tramo (antes se sumaba dos veces).
  const yaMovidas = new Set();
  porPieza.forEach(({ pieza, mover, recorteInicio, recorteFin }, id) => {
    const base = String(id).split('~')[0];
    if (pieza.agregada && agregadas.some((g) => g.id === base)) {
      if (yaMovidas.has(base)) return;
      yaMovidas.add(base);
      agregadas = agregadas.map((g) => {
        if (g.id !== base) return g;
        const d = g.hasta.map((v, i) => v - g.desde[i]);
        const L = Math.hypot(...d) || 1;
        const u = d.map((v) => v / L);
        return { ...g, desde: g.desde.map((v, i) => r4(v + mover[i] + u[i] * recorteInicio)), hasta: g.hasta.map((v, i) => r4(v + mover[i] - u[i] * recorteFin)) };
      });
      return;
    }
    const e = { ...edicionVacia, ...(editadas[id] ?? {}) };
    editadas[id] = { ...e, moverX: r4((e.moverX ?? 0) + mover[0]), moverY: r4((e.moverY ?? 0) + mover[1]), moverZ: r4((e.moverZ ?? 0) + mover[2]),
      recorteInicio: r4((e.recorteInicio ?? 0) + recorteInicio), recorteFin: r4((e.recorteFin ?? 0) + recorteFin) };
  });
  return { piezasEditadas: editadas, piezasAgregadas: agregadas };
}
