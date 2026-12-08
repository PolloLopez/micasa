// ==========================================================
// REFUERZOS POR PLANTA (v1.124)
// ----------------------------------------------------------
// Pedido de Leandro (6/12): "quiero tratar de evitar diagonales largas,
// podría poner más diagonales cortas" y "sí, y calculando jabalcones cortos
// en todas las uniones de 80×80".
//
// Las paredes de la obra miden 4,4 m en dos plantas: una diagonal de piso a
// techo mide 5,5 m y casi siempre cruza una ventana. Este módulo trabaja con
// las piezas REALES de cada pared (no con la grilla de columnas, que en obra
// cambia: se sacan columnas y se agregan otras):
//
//   1. Las "plantas" de una pared: un nivel intermedio es una horizontal de
//      80×80 (viga del entrepiso, solera intermedia) que cubre al menos la
//      mitad de la pared. Entre niveles, cada planta se calcula aparte en la
//      firmeza (rigidez.js).
//   2. Jabalcones en todas las uniones de 80×80 (opcional por pared,
//      `paredes[lado].jabalconesUniones`): donde una columna de 80×80 se
//      encuentra con una horizontal de 80×80, un jabalcón abajo y/o arriba,
//      hacia cada lado, si entra y no pasa por una ventana o puerta.
//   3. Diagonales por planta (`paredes[lado].diagonalesPorPlanta`: 'no' |
//      'extremos' | 'todos'): en cada planta, de lo alto de una columna al pie
//      de la de al lado (≈ 3,4 m en vez de 5,5 m), solo en los vanos donde la
//      diagonal no cruza una abertura.
// ==========================================================

import { seSuperponen, esDiagonalOJabalcon } from './jabalconesRepetidos.js'; // v1.135
import { compraDePieza } from './resaltado.js';
import { huecoQueCruza, HOLGURA_ABERTURA } from './rigidez.js';
import { medidasJabalcon, jabalconEntreCaras } from './jabalcones.js';
import { medidaAlto } from './uniones.js';
import { pieza } from './segmentos.js';

export const MODOS_POR_PLANTA = ['no', 'extremos', 'todos'];
const cm = (m) => Math.round(m * 100);
const MEDIO_80 = 0.04; // m: medio caño de 80×80 (columnas y horizontales de las uniones)
export const ANCHO_MAXIMO_VANO = 4; // m: más ancho, la diagonal ya no es corta (y casi no traba)

/** ¿La pieza es de un caño de 80×80 o más grande (cuadrado o rectangular)? */
export function esDe80x80(p, catalogo = []) {
  const { perfil } = compraDePieza(p, catalogo);
  const item = perfil ? catalogo.find((i) => i.categoria === 'hierro' && i.id === perfil) : null;
  if (item) return ['cuadrado', 'rectangular'].includes(item.tipo) && item.a >= 75 && item.b >= 75;
  // Catálogos sin lista de perfiles: por el nombre ("Caño estructural 80x80x2.0").
  const uso = catalogo.find((i) => i.id === (p.insumo ?? ''));
  const m = /caño[^\d]*(\d+)\s*x\s*(\d+)/i.exec(uso?.perfil ?? '');
  return Boolean(m && Number(m[1]) >= 75 && Number(m[2]) >= 75);
}

/** Pasar de la obra (x, y, z) a la pared (s: a lo largo desde la esquina 1, y: altura, fuera: distancia al plano) y volver. */
export function ejesDePared(pared) {
  const [a, b] = pared.esquinasEstructura ?? pared.esquinas ?? [];
  if (!a || !b || !(pared.largo > 0)) return null;
  const dir = [(b[0] - a[0]) / pared.largo, (b[2] - a[2]) / pared.largo];
  return {
    largo: pared.largo,
    dir,
    aPared: (q) => ({ s: (q[0] - a[0]) * dir[0] + (q[2] - a[2]) * dir[1], y: q[1], fuera: Math.abs((q[0] - a[0]) * dir[1] - (q[2] - a[2]) * dir[0]) }),
    aObra: (s, y) => [Number((a[0] + dir[0] * s).toFixed(4)), Number(y.toFixed(4)), Number((a[2] + dir[1] * s).toFixed(4))],
  };
}

/**
 * Las piezas que están EN el plano de la pared, por dónde están y no por su grupo: en obra se mueven piezas de una pared
 * a otra (una solera de Vecino que terminó en Frente) y los bordes de piso son del grupo "piso".
 */
export function piezasEnLaPared(piezas, pared) {
  const ejes = ejesDePared(pared);
  if (!ejes) return [];
  const adentro = (q) => q.fuera < 0.12 && q.s > -0.12 && q.s < ejes.largo + 0.12;
  return piezas.filter((p) => p.desde && p.hasta && adentro(ejes.aPared(p.desde)) && adentro(ejes.aPared(p.hasta)));
}

/** Las piezas de 80×80 de una pared, separadas en verticales (columnas juntadas por posición) y horizontales. */
export function estructuraFuerte(lado, piezas, pared, catalogo) {
  const ejes = ejesDePared(pared);
  if (!ejes) return null;
  const verticales = [];
  const horizontales = [];
  // v1.137 (Leandro: "los sostenes verticales se agregan con jabalcones, yo debo poder seleccionar qué tiene jabalcón"):
  // un sostén (vertical corto debajo de una faja) no es una columna para los refuerzos automáticos; si quiere uno, lo
  // tilda en la tarjeta del sostén ("Jabalcones de esta pieza").
  piezasEnLaPared(piezas, pared).filter((p) => !['jabalcon', 'diagonal', 'riostra', 'sosten'].includes(p.tipo))
    .forEach((p) => {
      const d = ejes.aPared(p.desde);
      const h = ejes.aPared(p.hasta);
      if (!esDe80x80(p, catalogo)) return;
      if (Math.abs(d.s - h.s) < 0.02) verticales.push({ s: (d.s + h.s) / 2, abajo: Math.min(d.y, h.y), arriba: Math.max(d.y, h.y) });
      else if (Math.abs(d.y - h.y) < 0.05) horizontales.push({ s0: Math.min(d.s, h.s), s1: Math.max(d.s, h.s), y: (d.y + h.y) / 2 });
    });
  // Columnas: los tramos en la misma posición que se tocan (una columna cortada en el entrepiso) son una sola.
  const columnas = [];
  verticales.sort((x, y) => x.s - y.s || x.abajo - y.abajo).forEach((v) => {
    const c = columnas.find((k) => Math.abs(k.s - v.s) < 0.05 && v.abajo <= k.arriba + 0.15 && v.arriba >= k.abajo - 0.15);
    if (c) { c.abajo = Math.min(c.abajo, v.abajo); c.arriba = Math.max(c.arriba, v.arriba); } else columnas.push({ ...v });
  });
  columnas.sort((x, y) => x.s - y.s);
  return { ejes, columnas, horizontales };
}

/**
 * Los niveles intermedios de una pared (m de altura, de abajo hacia arriba): horizontales de 80×80 que juntas cubren al
 * menos la mitad del largo, a más de 1 m del pie y de lo alto de la pared.
 */
export function nivelesDePared(lado, piezas, pared, catalogo) {
  const f = estructuraFuerte(lado, piezas, pared, catalogo);
  if (!f || f.columnas.length === 0) return [];
  const pie = Math.min(...f.columnas.map((c) => c.abajo));
  const alto = Math.max(...f.columnas.map((c) => c.arriba));
  const grupos = [];
  f.horizontales.forEach((h) => {
    const g = grupos.find((x) => Math.abs(x.y - h.y) < 0.1);
    if (g) g.tramos.push(h); else grupos.push({ y: h.y, tramos: [h] });
  });
  return grupos.filter((g) => {
    const cubierto = g.tramos.reduce((a, h) => a + (Math.min(h.s1, f.ejes.largo) - Math.max(h.s0, 0)), 0);
    return cubierto >= f.ejes.largo * 0.5 && g.y > pie + 1 && g.y < alto - 1;
  }).map((g) => g.y).sort((a, b) => a - b);
}

/** Jabalcones en las uniones de 80×80 de una pared (los que entran y no pasan por una abertura). */
function jabalconesEnUniones(lado, f, pared, medidas, ya) {
  const piezas = [];
  const { alto, horizontal } = medidas;
  f.columnas.forEach((c) => {
    f.horizontales.forEach((h) => {
      if (h.y < c.abajo - 0.05 || h.y > c.arriba + 0.05 || c.s < h.s0 - 0.06 || c.s > h.s1 + 0.06) return; // no se tocan
      [[-1, 'p1'], [1, 'p2']].forEach(([signo, hacia]) => {
        const s2 = c.s + signo * (MEDIO_80 + horizontal); // donde toca la horizontal (desde la cara de la columna)
        if (s2 < h.s0 - 0.01 || s2 > h.s1 + 0.01 || s2 < 0 || s2 > f.ejes.largo) return; // la horizontal no llega
        [['abajo', -1], ['arriba', 1]].forEach(([lugar, sube]) => {
          // v1.126: de cara a cara (cara de la columna y cara de la horizontal, las dos de 80×80) y con las puntas en ángulo.
          const yCara = h.y + sube * MEDIO_80;
          if (yCara + sube * alto < c.abajo - 0.01 || yCara + sube * alto > c.arriba + 0.01) return; // la columna no sigue para ese lado
          const base = f.ejes.aObra(c.s, 0);
          const g = jabalconEntreCaras({ base: [base[0], base[2]], dir: f.ejes.dir, hacia: signo, yCara, sube, mitadColumna: MEDIO_80,
            alto, horizontal, ancho: f.anchoJabalcon });
          const id = `jabu:${lado}:${cm(c.s)}:${cm(h.y)}:${lugar}:${hacia}`;
          if (ya.some((j) => (cerca3(j.desde, g.desde) && cerca3(j.hasta, g.hasta)) || (cerca3(j.desde, f.ejes.aObra(c.s, h.y + sube * alto))
            && cerca3(j.hasta, f.ejes.aObra(s2, h.y)))) || piezas.some((j) => j.id === id)) return;
          const p = { ...pieza(id, 'jabalcon', [lado], g.desde, g.hasta), puntas: g.puntas, normalPared: g.normalPared, cortes: g.cortes,
            ladoLargo: g.ladoLargo, ladoCorto: g.ladoCorto, donde: 'union', automatica: true };
          // v1.135: tampoco si queda encima de uno que ya está (editado, movido o agregado a mano: las puntas ya no
          // coinciden justo, pero ocupa el mismo lugar y sería un caño de más).
          if (ya.some((j) => seSuperponen(j, p))) return;
          if (!huecoQueCruza(p, pared, true, HOLGURA_ABERTURA)) piezas.push(p);
        });
      });
    });
  });
  return piezas;
}

// v1.139: HOLGURA_ABERTURA (ver rigidez.js): un refuerzo automático no se pone a menos de eso de un vano.
export { HOLGURA_ABERTURA };

/** v1.139: ¿dos piezas de la pared se cruzan (en el plano de la pared, por el medio, no tocándose en una punta)? */
export function seCruzanEnLaPared(a, b, ejes) {
  const [p1, p2, q1, q2] = [a.desde, a.hasta, b.desde, b.hasta].map((v) => ejes.aPared(v));
  const lado = (o, x, y) => (x.s - o.s) * (y.y - o.y) - (x.y - o.y) * (y.s - o.s);
  const MARGEN = 1e-3;
  return lado(p1, p2, q1) * lado(p1, p2, q2) < -MARGEN && lado(q1, q2, p1) * lado(q1, q2, p2) < -MARGEN;
}

const cerca3 = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < 0.05;

/** Diagonales por planta de una pared: en cada planta, de lo alto de una columna al pie de la de al lado. */
function diagonalesPorPlanta(lado, f, pared, niveles, modo, obstaculos = []) {
  const piezas = [];
  const cortes = [-Infinity, ...niveles, Infinity];
  for (let k = 0; k < cortes.length - 1; k++) {
    const vanos = [];
    for (let i = 0; i < f.columnas.length - 1; i++) {
      const [ci, cj] = [f.columnas[i], f.columnas[i + 1]];
      if (cj.s - ci.s < 0.3 || cj.s - ci.s > ANCHO_MAXIMO_VANO) continue; // muy ancho: sería otra diagonal larga
      // La planta en cada columna: del nivel de abajo (o su pie) al de arriba (o su punta).
      const tramo = (c) => [Math.max(c.abajo, cortes[k]), Math.min(c.arriba, cortes[k + 1])];
      const [ai, bi] = tramo(ci);
      const [aj, bj] = tramo(cj);
      const cubre = (c, a, b) => b - a > 1 && (k === 0 || c.abajo <= cortes[k] + 0.1) && (k === cortes.length - 2 || c.arriba >= cortes[k + 1] - 0.1);
      if (!cubre(ci, ai, bi) || !cubre(cj, aj, bj)) continue;
      // Las dos formas (/ y \): la primera que no cruce una abertura.
      const opciones = [[ci.s, bi, cj.s, aj], [cj.s, bj, ci.s, ai]];
      const elegida = opciones.map(([s0, y0, s1, y1]) => ({ ...pieza(`diagp:${lado}:${k}:${cm(ci.s)}:${s0 === ci.s ? 'a' : 'b'}`, 'diagonal', [lado],
        f.ejes.aObra(s0, y0), f.ejes.aObra(s1, y1)), donde: 'planta', planta: k, automatica: true }))
        // v1.139: ni pegada a una ventana (con el caño y el contramarco) ni cruzando un jabalcón o diagonal que ya está.
        // v1.141 (Leandro: "me pide hacer una diagonal larga por arriba de un horizontal"): ni cruzando NINGUNA pieza de la
        // pared (fajas, montantes, sostenes, jabalcones, también los que se ponen en esta misma pasada). Tocarlas en sus
        // puntas sí (llega a la columna y a la viga).
        .find((p) => !huecoQueCruza(p, pared, true, HOLGURA_ABERTURA) && !obstaculos.some((o) => seCruzanEnLaPared(o, p, f.ejes)));
      if (elegida) vanos.push(elegida);
    }
    if (modo === 'todos') piezas.push(...vanos);
    else if (vanos.length) piezas.push(...new Set([vanos[0], vanos[vanos.length - 1]]));
  }
  return piezas;
}

/**
 * Los refuerzos automáticos de todas las paredes que los piden (jabalcones en uniones y diagonales por planta).
 * @param e        la estructura ya terminada (con las piezas reales de cada pared)
 * @param piezas   listarPiezas(e)
 * @returns pieza[] para sumar a e.jabalcones (van al presupuesto, al 3D y a la firmeza como los demás)
 */
export function refuerzosAutomaticos(e, piezas, catalogo, params) {
  const medidas = medidasJabalcon(params.jabalcon);
  const nuevas = [];
  (e.paredes ?? []).forEach((pared) => {
    const opciones = params.paredes?.[pared.lado] ?? {};
    const modo = MODOS_POR_PLANTA.includes(opciones.diagonalesPorPlanta) ? opciones.diagonalesPorPlanta : 'no';
    if (!opciones.jabalconesUniones && modo === 'no') return;
    const f = estructuraFuerte(pared.lado, piezas, pared, catalogo);
    if (!f) return;
    // v1.135: los jabalcones y diagonales que ya hay en la pared (de la app, editados o agregados a mano).
    const ya = piezasEnLaPared(piezas, pared).filter(esDiagonalOJabalcon);
    const enUniones = opciones.jabalconesUniones
      ? jabalconesEnUniones(pared.lado, { ...f, anchoJabalcon: medidaAlto({ tipo: 'jabalcon' }, catalogo) }, pared, medidas, ya) : [];
    nuevas.push(...enUniones);
    // v1.135: una diagonal por planta no va donde ya hay una (o un jabalcón) ocupando ese lugar.
    // v1.141: ni cruzando nada de la pared (lo que hay más los jabalcones de las uniones recién puestos).
    const sacadas = new Set(params.piezasEliminadas ?? []); // un jabalcón de las uniones que sacaste a mano no estorba
    const obstaculos = [...piezasEnLaPared(piezas, pared).filter((p) => p.desde && p.hasta), ...enUniones.filter((j) => !sacadas.has(j.id))];
    if (modo !== 'no') nuevas.push(...diagonalesPorPlanta(pared.lado, f, pared, nivelesDePared(pared.lado, piezas, pared, catalogo), modo, obstaculos)
      .filter((d) => !ya.some((j) => seSuperponen(j, d))));
  });
  return nuevas;
}

/**
 * v1.130: cuánto mide cada lado de una barra con las puntas cortadas contra dos planos, y a cuántos grados va cada corte
 * (el ángulo de la sierra respecto del corte recto). Sirve para cualquier par de caras (columna, piso, faja, viga).
 * @returns { ladoLargo, ladoCorto, grados: [en desde, en hasta] }
 */
export function medidasDeCortes({ desde, hasta, puntas, normalPared }, ancho = 0.08) {
  const d = desde.map((v, i) => hasta[i] - v);
  const L = Math.hypot(...d);
  const u = d.map((v) => v / L);
  const np = normalPared;
  // Perpendicular a la barra, en el plano de la pared: u × normalPared.
  const o0 = [u[1] * np[2] - u[2] * np[1], u[2] * np[0] - u[0] * np[2], u[0] * np[1] - u[1] * np[0]];
  const lo = Math.hypot(...o0) || 1;
  const o = o0.map((v) => (v / lo) * (ancho / 2));
  const punto = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
  // Dónde corta cada arista (eje corrido ±o) al plano de cada punta, medido sobre el eje desde su punta.
  const corre = (plano, origen, signo) => {
    const den = punto(u, plano.normal);
    if (Math.abs(den) < 1e-6) return 0;
    return punto(plano.punto.map((v, i) => v - (origen[i] + signo * o[i])), plano.normal) / den;
  };
  const lados = [1, -1].map((signo) => L + corre(puntas[1], hasta, signo) - corre(puntas[0], desde, signo));
  const grados = puntas.map((pl) => Math.round((Math.acos(Math.min(1, Math.abs(punto(u, pl.normal)))) * 180) / Math.PI));
  return { ladoLargo: Number(Math.max(...lados).toFixed(3)), ladoCorto: Number(Math.min(...lados).toFixed(3)), grados };
}

/**
 * v1.130 (Leandro: "los jabalcones cruzan con horizontales C, y no debería ser así: serían más cortos y arrancan desde
 * arriba de esos horizontales. Debería poder ingresar que empiezan sobre el perfil y terminan en el estructural, y la app
 * sola calcula el largo"). A cada jabalcón le anota la faja (horizontal que no es de 80×80) que cruza (`cruzaFaja`) y, si
 * está en `sobreFaja` (ids), lo corta ahí: arranca sobre la cara de arriba de la faja y sigue hasta su punta de arriba
 * (la que llega al estructural), en la misma línea. Devuelve la lista nueva de jabalcones.
 */
export function jabalconesSobreFajas(e, piezas, catalogo, sobreFaja = []) {
  const quiere = new Set(sobreFaja);
  return (e.jabalcones ?? []).map((j) => {
    const pared = (e.paredes ?? []).find((w) => w.lado === j.grupos?.[0]);
    if (!pared || !j.desde || !j.hasta) return j;
    const ejes = ejesDePared(pared);
    const a = ejes.aPared(j.desde);
    const b = ejes.aPared(j.hasta);
    const [abajo, arriba] = a.y < b.y ? [a, b] : [b, a];
    // Las fajas que cruza (horizontales del plano de la pared, que no son de 80×80): la más alta manda.
    const cruzadas = piezasEnLaPared(piezas, pared).filter((h) => h.id !== j.id && h.tipo === 'horizontal' // las fajas (no mesadas ni tabiques)
      && Math.abs(h.desde[1] - h.hasta[1]) < 0.02 && !esDe80x80(h, catalogo)).map((h) => {
      const y = (h.desde[1] + h.hasta[1]) / 2;
      const yCara = y + medidaAlto(h, catalogo) / 2;
      if (yCara < abajo.y + 0.03 || yCara > arriba.y - 0.1) return null; // no la cruza (o la jabalcón quedaría de nada)
      const t = (yCara - abajo.y) / (arriba.y - abajo.y);
      const s = abajo.s + t * (arriba.s - abajo.s);
      const [s0, s1] = [ejes.aPared(h.desde).s, ejes.aPared(h.hasta).s].sort((x, z) => x - z);
      return s > s0 && s < s1 ? { id: h.id, y, yCara, t } : null;
    }).filter(Boolean).sort((x, z) => z.yCara - x.yCara);
    if (!cruzadas.length) return j;
    const faja = cruzadas[0];
    const conDato = { ...j, cruzaFaja: { id: faja.id, y: Number(faja.y.toFixed(3)) } };
    if (!quiere.has(j.id)) return conDato;
    // Cortarlo sobre la faja: la punta de abajo pasa a la cara de arriba de la faja (en la misma línea).
    const bajaEsDesde = a.y < b.y;
    const [pBaja, pAlta] = bajaEsDesde ? [j.desde, j.hasta] : [j.hasta, j.desde];
    const nuevaBaja = pBaja.map((v, i) => Number((v + (pAlta[i] - v) * faja.t).toFixed(4)));
    const desde = bajaEsDesde ? nuevaBaja : j.desde;
    const hasta = bajaEsDesde ? j.hasta : nuevaBaja;
    const planoFaja = { punto: nuevaBaja, normal: [0, 1, 0], eje: nuevaBaja };
    const puntas = j.puntas ? (bajaEsDesde ? [planoFaja, { ...j.puntas[1], eje: hasta }] : [{ ...j.puntas[0], eje: desde }, planoFaja]) : null;
    const nueva = { ...pieza(j.id, j.tipo, j.grupos, desde, hasta), ...conDato, desde, hasta, sobreFaja: true };
    nueva.largo = Number(Math.hypot(...desde.map((v, i) => hasta[i] - v)).toFixed(4));
    if (puntas && j.normalPared) {
      const m = medidasDeCortes({ desde, hasta, puntas, normalPared: j.normalPared }, medidaAlto({ tipo: 'jabalcon' }, catalogo));
      const caraDe = (k) => ((bajaEsDesde ? k === 0 : k === 1) ? 'faja' : 'estructural');
      Object.assign(nueva, { puntas, ladoLargo: m.ladoLargo, ladoCorto: m.ladoCorto,
        cortes: { ...j.cortes, texto: `cortes a ${m.grados[0]}° (${caraDe(0)}) y ${m.grados[1]}° (${caraDe(1)})` } });
    }
    return nueva;
  });
}
