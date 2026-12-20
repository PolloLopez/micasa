/**
 * v1.183 (Leandro: "agregar un ángulo soldado sobre la estructura del piso que le haga tope a la escalera, y esa medida la
 * tengo que poder tener desde el interior y el exterior del borde de piso").
 * v1.183.1 (Leandro: "no lo puedo apoyar sobre el piso, y quiero medirlo desde ambas caras del Borde de piso de Calle"):
 *   - la medida es EN PLANTA (de costado), y vale también para una pieza que no es paralela al perfil (ej. un tope que
 *     llega de punta al borde de piso: se mide hasta su punta más cercana);
 *   - "Apoyarla encima": la baja (o sube) hasta la cara de arriba de lo que tiene debajo (el piso, el borde…).
 *
 * Desde qué cara: "adentro" es la del perfil que mira a la pieza, "afuera" la de atrás, "eje" el medio.
 * La medida va siempre hasta la cara (o punta) más cercana de la pieza: lo que se mide con el metro en la obra.
 * El corrimiento se guarda como una edición "mover" (como cualquier pieza corrida a mano); el otro perfil no se toca.
 */
import { medidaVista, medidaAlto } from './uniones.js';

const resta = (a, b) => a.map((v, i) => v - b[i]);
const por = (a, k) => a.map((v) => v * k);
const punto = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
const largo = (a) => Math.hypot(...a);
const base = (id) => String(id).split('~')[0];
const r4 = (v) => Number(v.toFixed(4));


const ALCANCE = 3; // m: hasta dónde se buscan perfiles para medir
const ALCANCE_BORDES = 12; // m: los bordes de piso y vigas de cierre, de toda la casa
const ALCANCE_COLUMNAS = 6; // m (v1.185): de una pieza acostada a una columna (el tope y la columna del entrepiso)
export const DE_TODA_LA_CASA = ['marco-piso', 'marco-piso2', 'viga-cierre', 'viga-apoyo'];
// Piezas que no sirven para medir (los apoyos de escalón van pegados a la zanca).
const NO_SIRVEN = ['apoyo-escalon'];
const MARGEN = 0.15; // m: la pieza tiene que quedar "enfrente" del perfil (a lo largo), con este margen en las puntas
import { esHorizontal } from './segmentos.js'; // v1.184.3: una sola regla de horizontal

/** Dirección en planta (x, z) de una pieza, de largo 1 (null si es vertical). */
function enPlanta(p) {
  const d = [p.hasta[0] - p.desde[0], 0, p.hasta[2] - p.desde[2]];
  const L = largo(d);
  return L < 1e-6 ? null : por(d, 1 / L);
}

/** Centro de la casa en planta (el medio de los bordes de piso), o null si no hay bordes. */
function centroDeLaCasa(piezas) {
  const bordes = piezas.filter((o) => o.tipo === 'marco-piso' && o.desde && o.hasta);
  if (bordes.length < 2) return null;
  const suma = bordes.reduce((a, o) => [a[0] + o.desde[0] + o.hasta[0], 0, a[2] + o.desde[2] + o.hasta[2]], [0, 0, 0]);
  return por(suma, 1 / (2 * bordes.length));
}

/**
 * Los perfiles horizontales desde los que se puede medir la pieza (en planta), del más cercano al más lejano.
 * Cada uno con una normal en planta: para los bordes de piso (los del perímetro) apunta HACIA ADENTRO DE LA CASA (así
 * "cara de adentro" es la interior y "de afuera" la exterior, como se mide en la obra); para los demás, hacia la pieza.
 * v1.183.1 (foto de Leandro: el ángulo va soldado ENCIMA del borde de piso): la pieza puede estar sobre el perfil (la
 * medida da negativa si queda más afuera que esa cara).
 * @returns [{ otra, normal, sMin, sMax (sus caras o puntas a lo largo de la normal, desde el eje de la otra), medioOtra,
 *            paralela, deLaCasa (la normal va hacia adentro de la casa), distancia (a lo más cercano, para ordenar) }]
 */
export function paralelasCercanas(p, piezas = [], catalogo = [], alcance = ALCANCE) {
  // v1.183.1: también una zanca (inclinada) o una columna (vertical: en planta es un punto, con caras para todos lados).
  const uP = enPlanta(p);
  if (largo(resta(p.hasta, p.desde)) < 1e-6) return [];
  const yMin = Math.min(p.desde[1], p.hasta[1]);
  const yMax = Math.max(p.desde[1], p.hasta[1]);
  const casa = centroDeLaCasa(piezas);
  const medioPropio = medidaVista(p, catalogo) / 2;
  const horizontales = piezas.filter((o) => o.desde && o.hasta && base(o.id) !== base(p.id) && esHorizontal(o) && !NO_SIRVEN.includes(o.tipo)).map((o) => {
    const u = enPlanta(o);
    if (!u) return null;
    // Solo los de su nivel (hasta 50 cm arriba o abajo): las fajas de las paredes o el techo no sirven para medir.
    const yO = (o.desde[1] + o.hasta[1]) / 2;
    if (yO < yMin - 0.5 || yO > yMax + 0.5) return null;
    const Lo = largo([o.hasta[0] - o.desde[0], 0, o.hasta[2] - o.desde[2]]);
    // La pieza tiene que estar enfrente del perfil (a lo largo de él), si no, no se "miran".
    const a = punto(resta(p.desde, o.desde), u);
    const b = punto(resta(p.hasta, o.desde), u);
    // v1.185: una columna (vertical) se mide desde una pieza aunque quede hasta 1 m pasada de su punta (el tope y la columna).
    const margen = uP ? MARGEN : 1;
    if (Math.max(a, b) < -margen || Math.min(a, b) > Lo + margen) return null;
    const origen = [o.desde[0], 0, o.desde[2]];
    let n = [-u[2], 0, u[0]];
    const centro = por([p.desde[0] + p.hasta[0], 0, p.desde[2] + p.hasta[2]], 0.5);
    const deLaCasa = ['marco-piso', 'marco-piso2'].includes(o.tipo) && casa && Math.abs(punto(resta(casa, origen), n)) > 0.05;
    const hacia = deLaCasa ? casa : centro;
    if (punto(resta(hacia, origen), n) < 0) n = por(n, -1);
    // Sus caras a lo largo de la normal: si va paralela, sus dos costados; si llega de punta, sus dos puntas.
    const deCostado = uP ? Math.sqrt(Math.max(0, 1 - punto(uP, n) ** 2)) : 1; // 1 si es paralela (o vertical)
    const s1 = punto(resta(p.desde, o.desde), n);
    const s2 = punto(resta(p.hasta, o.desde), n);
    const sMin = Math.min(s1, s2) - medioPropio * deCostado;
    const sMax = Math.max(s1, s2) + medioPropio * deCostado;
    const medioOtra = medidaVista(o, catalogo) / 2;
    // Que la pieza no quede del otro lado (afuera de la casa, o detrás del perfil), ni demasiado lejos.
    if (sMax < -medioOtra - 0.01) return null;
    const distancia = Math.max(0, sMin);
    const tope = DE_TODA_LA_CASA.includes(o.tipo) ? Math.max(alcance, ALCANCE_BORDES) : uP ? alcance : Math.max(alcance, ALCANCE_COLUMNAS); // v1.185: una columna, más lejos
    if (distancia > tope) return null;
    // sPuntas: dónde queda cada punta (desde, hasta) a lo largo de la normal (v1.183.4: el pie de una zanca).
    return { otra: o, normal: n, sMin, sMax, sPuntas: [s1, s2], medioOtra, paralela: deCostado > 0.98 || !uP, deLaCasa: Boolean(deLaCasa), distancia };
  }).filter(Boolean);
  return [...horizontales, ...desdeColumnas(p, uP, piezas, catalogo, medioPropio)].sort((x, y) => x.distancia - y.distancia);
}

/**
 * v1.185 (Leandro: "la medida real es 3,32 del tope a la columna del entrepiso; en la app no lo estoy pudiendo
 * modificar"): una pieza acostada (el tope) también se mide desde una COLUMNA que pasa por su altura, aunque no esté
 * enfrente: en planta la columna es un punto y se mide a lo largo de la normal de la pieza (perpendicular a ella).
 */
const TIPOS_COLUMNA = ['columna', 'columna-entrepiso', 'columna-escalera'];
function desdeColumnas(p, uP, piezas, catalogo, medioPropio) {
  if (!uP) return [];
  const yP = (p.desde[1] + p.hasta[1]) / 2;
  const centro = por([p.desde[0] + p.hasta[0], 0, p.desde[2] + p.hasta[2]], 0.5);
  return piezas.filter((o) => o.desde && o.hasta && base(o.id) !== base(p.id) && TIPOS_COLUMNA.includes(o.tipo) && !enPlanta(o)
    && yP >= Math.min(o.desde[1], o.hasta[1]) - 0.05 && yP <= Math.max(o.desde[1], o.hasta[1]) + 0.05).map((o) => {
    const origen = [o.desde[0], 0, o.desde[2]];
    let n = [-uP[2], 0, uP[0]]; // perpendicular a la pieza, en planta
    if (punto(resta(centro, origen), n) < 0) n = por(n, -1); // de la columna hacia la pieza
    const s1 = punto(resta(p.desde, origen), n);
    const s2 = punto(resta(p.hasta, origen), n);
    const medioOtra = medidaVista(o, catalogo) / 2;
    const sMin = Math.min(s1, s2) - medioPropio;
    const sMax = Math.max(s1, s2) + medioPropio;
    const distancia = Math.max(0, sMin);
    if (sMax < -medioOtra - 0.01 || distancia > ALCANCE_COLUMNAS) return null;
    return { otra: o, normal: n, sMin, sMax, sPuntas: [s1, s2], medioOtra, paralela: true, deLaCasa: false, distancia, columna: true };
  }).filter(Boolean);
}

/**
 * Hasta qué cara de la pieza se mide por defecto: la más cercana; pero si esa ya toca el perfil (la zanca soldada a la
 * viga de cierre), la otra (la punta de abajo): eso es lo que se controla con el metro.
 */
export const hastaPorDefecto = (ref) => (!ref.paralela && ref.sMin < ref.medioOtra + 0.02 ? 'lejos' : 'cerca');

/**
 * La medida de hoy (m) desde una cara del perfil (`desde`: adentro, afuera o eje) hasta una cara de la pieza
 * (`hasta`: 'cerca' = la que da al lado de afuera de la normal, 'lejos' = la otra). Negativa: queda más afuera que esa cara.
 */
export function medidaDesdePerfil(ref, desde = 'adentro', hasta = 'cerca') {
  const caraOtra = desde === 'adentro' ? ref.medioOtra : desde === 'afuera' ? -ref.medioOtra : 0;
  return r4((hasta === 'lejos' ? ref.sMax : ref.sMin) - caraOtra);
}

/**
 * Cuánto correr la pieza (en x, y, z) para que la medida quede en `valor`.
 * @returns [dx, dy, dz] (sumar a moverX, moverY, moverZ)
 */
export function corrimientoDesdePerfil(ref, desde, valor, hasta = 'cerca') {
  const delta = valor - medidaDesdePerfil(ref, desde, hasta); // > 0: hacia adentro (o más lejos de la otra)
  return por(ref.normal, delta).map((v) => r4(v));
}

/** Distancia en planta (x, z) entre dos tramos. */
function distanciaEnPlanta(p, q) {
  const A = [p.desde[0], p.desde[2]]; const B = [p.hasta[0], p.hasta[2]];
  const C = [q.desde[0], q.desde[2]]; const D = [q.hasta[0], q.hasta[2]];
  const aPunto = (P, X, Y) => {
    const d = [Y[0] - X[0], Y[1] - X[1]];
    const L2 = d[0] ** 2 + d[1] ** 2;
    const t = L2 < 1e-12 ? 0 : Math.max(0, Math.min(1, ((P[0] - X[0]) * d[0] + (P[1] - X[1]) * d[1]) / L2));
    return Math.hypot(P[0] - X[0] - t * d[0], P[1] - X[1] - t * d[1]);
  };
  const cruz = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const seCruzan = cruz(A, B, C) * cruz(A, B, D) < 0 && cruz(C, D, A) * cruz(C, D, B) < 0;
  return seCruzan ? 0 : Math.min(aPunto(A, C, D), aPunto(B, C, D), aPunto(C, A, B), aPunto(D, A, B));
}

/**
 * Lo que tiene debajo una pieza horizontal (en planta la toca o la cruza) y cuánto subirla (+) o bajarla (−) para que
 * quede apoyada encima (la más alta de las que están a su altura o hasta 30 cm más abajo).
 * @returns {{ otra, delta } | null}
 */
export function apoyoDebajo(p, piezas = [], catalogo = []) {
  if (!esHorizontal(p)) return null;
  const y = (p.desde[1] + p.hasta[1]) / 2;
  const medioAlto = medidaAlto(p, catalogo) / 2;
  const abajo = y - medioAlto; // la cara de abajo de la pieza
  let mejor = null;
  piezas.forEach((o) => {
    if (!o.desde || !o.hasta || base(o.id) === base(p.id) || !esHorizontal(o)) return;
    const toca = distanciaEnPlanta(p, o) <= (medidaVista(p, catalogo) + medidaVista(o, catalogo)) / 2 + 0.005;
    if (!toca) return;
    const yOtra = (o.desde[1] + o.hasta[1]) / 2;
    const arriba = yOtra + medidaAlto(o, catalogo) / 2; // la cara de arriba de la otra
    // Solo las que están a su altura o más abajo (una que está arriba no la sostiene), y a no más de 30 cm.
    if (yOtra > y + 0.01 || arriba < abajo - 0.3) return;
    if (!mejor || arriba > mejor.arriba) mejor = { otra: o, arriba };
  });
  return mejor ? { otra: mejor.otra, delta: r4(mejor.arriba - abajo) } : null;
}

/**
 * v1.183.1 (Leandro: "y la altura a la que está posicionada sobre el piso"): de la cara de arriba del borde de piso a lo
 * más bajo de la pieza (la cara de abajo si es horizontal; la punta de abajo si es columna o zanca).
 * @param pisoArriba altura (m) de la cara de arriba del borde de piso
 */
export function alturaSobreElPiso(p, catalogo, pisoArriba) {
  const abajo = esHorizontal(p) ? (p.desde[1] + p.hasta[1]) / 2 - medidaAlto(p, catalogo) / 2 : Math.min(p.desde[1], p.hasta[1]);
  return r4(abajo - pisoArriba);
}

/** v1.183.1: ¿dos piezas horizontales van paralelas y sobre la misma línea en planta (a menos de `tolerancia`)? */
export function mismaLineaEnPlanta(p, q, tolerancia = 0.3) {
  const u = enPlanta(p);
  const v = enPlanta(q);
  if (!u || !v || Math.abs(punto(u, v)) < 0.98) return false;
  const w = resta([q.desde[0], 0, q.desde[2]], [p.desde[0], 0, p.desde[2]]);
  return Math.abs(punto(w, [-u[2], 0, u[0]])) < tolerancia;
}

/**
 * v1.183.4 (Leandro: "si muevo la zanca desde el borde de piso se mueve la parte del segundo piso y no debería: eso debe
 * hacer variar el largo de la zanca"). Para una zanca de la escalera: la medida hasta su PIE (la punta de abajo) y la
 * pisada nueva para que el pie quede en `valor` (arriba no se mueve; el pie corre sobre el piso y la zanca se alarga o
 * acorta). Solo con un perfil que la zanca tiene enfrente o detrás (no de costado).
 * @param zanca   la pieza
 * @param pie     { direccion: [fx, fz] (hacia dónde baja la escalera), contrahuellas, huella }
 * @returns {{ medida, pisada }} (pisada null si no se pide valor)
 */
export function pieDeZancaDesdePerfil(ref, desde, zanca, pie, valor = null) {
  const caraOtra = desde === 'adentro' ? ref.medioOtra : desde === 'afuera' ? -ref.medioOtra : 0;
  const iPie = zanca.desde[1] <= zanca.hasta[1] ? 0 : 1;
  const medida = r4(ref.sPuntas[iPie] - caraOtra);
  if (valor === null || !(pie?.contrahuellas > 1)) return { medida, pisada: null };
  const correr = valor - medida; // > 0: el pie se aleja del perfil (a lo largo de la normal)
  const aLoLargo = correr * (ref.normal[0] * pie.direccion[0] + ref.normal[2] * pie.direccion[1]); // + alarga la escalera
  return { medida, pisada: r4(pie.huella + aLoLargo / (pie.contrahuellas - 1)) };
}

/**
 * v1.184.3 (Leandro: "necesito que el tope de escalera (ángulo) quede pegado contra el pie de la escalera"): cuánto
 * correr el tope (en planta, a lo largo de la bajada) para que su cara de enfrente quede contra el pie de los largueros.
 * El pie de un larguero es donde su cara de arriba toca el piso: (medio alto) / seno del ángulo más allá del eje.
 * @returns {{ mover: [dx, 0, dz], distancia (m que se corre; + hacia afuera de la escalera), zancas } | null}
 */
export function topeContraElPie(tope, piezas = [], catalogo = []) {
  const zancas = piezas.filter((p) => p.tipo === 'zanca' && p.desde && p.hasta);
  if (zancas.length === 0 || !tope?.desde || !tope?.hasta) return null;
  // La bajada (en planta): de arriba hacia el pie de la primera zanca.
  const pieDe = (z) => (z.desde[1] <= z.hasta[1] ? [z.desde, z.hasta] : [z.hasta, z.desde]);
  const [pie0, arriba0] = pieDe(zancas[0]);
  const fx = pie0[0] - arriba0[0];
  const fz = pie0[2] - arriba0[2];
  const Lf = Math.hypot(fx, fz);
  if (Lf < 1e-6) return null;
  const f = [fx / Lf, 0, fz / Lf];
  // Lo más adelantado de los pies (sobre la bajada).
  const delPie = zancas.map((z) => {
    const [pie, arriba] = pieDe(z);
    const largo = Math.hypot(...resta(arriba, pie));
    const seno = Math.max(0.05, (arriba[1] - pie[1]) / largo);
    return punto(pie, f) + medidaAlto(z, catalogo) / 2 / seno;
  });
  const sPie = Math.max(...delPie);
  // La cara del tope que mira a la escalera: lo más atrás del tope sobre la bajada.
  const uT = [tope.hasta[0] - tope.desde[0], 0, tope.hasta[2] - tope.desde[2]];
  const LT = Math.hypot(...uT);
  const deCostado = LT < 1e-6 ? 1 : Math.sqrt(Math.max(0, 1 - (punto(uT, f) / LT) ** 2));
  const sTope = Math.min(punto(tope.desde, f), punto(tope.hasta, f)) - (medidaVista(tope, catalogo) / 2) * deCostado;
  const distancia = r4(sPie - sTope);
  return { mover: [r4(f[0] * distancia), 0, r4(f[2] * distancia)], distancia, zancas: zancas.length };
}
