/**
 * v1.150 (Leandro, con una captura del 3D: "¿qué hay de perfiles que no los veo soldados a otros? Como por ejemplo:
 * Jabalcón · 0,72 m · Caño estructural 80x80x2.0 · Calle · … · editada").
 *
 * Una PUNTA SUELTA es la punta de un perfil que no toca a ningún otro: no hay dónde soldarla. Pasa sobre todo después
 * de editar a mano (correr una pieza, cambiarle el largo, mover la de al lado).
 *
 * Cómo se decide si una punta está sostenida: en sus últimos 20 cm tiene que pasar, como mucho, a medio grosor de
 * cada perfil (los dos caños se apoyan) más 1,5 cm de otra pieza. También cuentan como sostenidas las que llegan al
 * piso de la obra (donde van las bases y los pilotines) y las que quedan afuera de las paredes (aleros).
 * No se revisan los muebles, los tabiques, los tirantes de madera ni las piezas apoyadas (correas, tirantes encima).
 *
 * Para cada punta suelta se busca con qué se puede soldar: la pieza que cruza su línea más cerca (hasta 50 cm),
 * y cuánto alargarla o acortarla para que llegue a su cara. Con eso, "Pegar" la deja soldada.
 */
import { medidaVista, medidaAlto } from './uniones.js';

export const TOLERANCIA_TOQUE = 0.015; // m: 1,5 cm de más (la luz de la soldadura, un corte imperfecto)
export const BUSCAR_HASTA = 0.5; // m: hasta dónde se busca con qué soldarla
export const TRAMO_DE_PUNTA = 0.2; // m: lo que se mira cerca de la punta (una pieza apoyada encima, a 10 cm, la sostiene igual)
const NO_SE_SUELDAN = new Set(['mesada', 'tabique']); // muebles y tabiques: van atornillados, no son de la estructura
const ALERO = 0.03; // m: una punta más afuera que las paredes es un alero (la viga del techo, la solera inclinada)

const resta = (a, b) => a.map((v, i) => v - b[i]);
const punto = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
const largoDe = (a) => Math.hypot(...a);
const base = (id) => String(id).split('~')[0];
const r3 = (v) => Math.round(v * 1000) / 1000 + 0;
const entre = (v, a, b) => Math.max(a, Math.min(b, v));

/** La altura que más se repite (al centímetro). */
function alturaMasRepetida(alturas) {
  const veces = new Map();
  alturas.forEach((y) => { const k = Math.round(y * 100); veces.set(k, (veces.get(k) ?? 0) + 1); });
  return [...veces.entries()].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0][0] / 100;
}

/** Distancia de un punto al segmento de una pieza (de eje a eje). */
export function distanciaAPieza(x, q) {
  const e = resta(q.hasta, q.desde);
  const L2 = punto(e, e);
  const t = L2 > 0 ? entre(punto(resta(x, q.desde), e) / L2, 0, 1) : 0;
  return largoDe(resta(x, q.desde.map((v, i) => v + e[i] * t)));
}

/** Distancia entre dos segmentos [a1, a2] y [b1, b2] (lo más cerca que pasan). */
export function distanciaEntreTramos(a1, a2, b1, b2) {
  const d1 = resta(a2, a1);
  const d2 = resta(b2, b1);
  const r = resta(a1, b1);
  const a = punto(d1, d1);
  const e = punto(d2, d2);
  const f = punto(d2, r);
  let s = 0;
  let t = 0;
  if (a <= 1e-12 && e <= 1e-12) return largoDe(r);
  if (a <= 1e-12) t = entre(f / e, 0, 1);
  else {
    const c = punto(d1, r);
    if (e <= 1e-12) s = entre(-c / a, 0, 1);
    else {
      const b = punto(d1, d2);
      const den = a * e - b * b;
      s = den > 1e-12 ? entre((b * f - c * e) / den, 0, 1) : 0;
      t = (b * s + f) / e;
      if (t < 0) { t = 0; s = entre(-c / a, 0, 1); } else if (t > 1) { t = 1; s = entre((b - c) / a, 0, 1); }
    }
  }
  return largoDe(resta(a1.map((v, i) => v + d1[i] * s), b1.map((v, i) => v + d2[i] * t)));
}

/** Medio grosor de una pieza: la mitad de su medida mayor (así un caño rectangular o un C de canto también tocan). */
const radio = (p, catalogo) => Math.max(medidaVista(p, catalogo), medidaAlto(p, catalogo)) / 2;

/** El contorno de la obra (las caras de las paredes): lo que queda afuera es alero. */
function contornoDe(piezas) {
  const cols = piezas.filter((p) => /^columna/.test(p.tipo) && p.tipo !== 'columna-escalera' && !String(p.id).startsWith('agr:'));
  if (cols.length < 2) return null;
  const xs = cols.flatMap((p) => [p.desde[0], p.hasta[0]]);
  const zs = cols.flatMap((p) => [p.desde[2], p.hasta[2]]);
  return { xMin: Math.min(...xs), xMax: Math.max(...xs), zMin: Math.min(...zs), zMax: Math.max(...zs) };
}

/** ¿Esa punta está sostenida? (toca algo cerca de la punta, llega al piso de la obra o es un alero) */
function estaSostenida(p, extremo, piezas, catalogo, pisoDeLaObra, contorno) {
  const x = p[extremo];
  const otra = extremo === 'desde' ? p.hasta : p.desde;
  // Una pieza que BAJA hasta el piso de la obra apoya en la base (aunque arranque un poco más abajo, en el marco).
  // Las horizontales del piso no: esas tienen que tocar algo.
  if (otra[1] - x[1] > 0.05 && x[1] <= pisoDeLaObra + 0.06) return true;
  if (contorno && (x[0] < contorno.xMin - ALERO || x[0] > contorno.xMax + ALERO || x[2] < contorno.zMin - ALERO || x[2] > contorno.zMax + ALERO)) return true;
  const L = largoDe(resta(otra, x));
  const tramo = L > 0 ? x.map((v, i) => v + (otra[i] - v) * Math.min(1, TRAMO_DE_PUNTA / L)) : x;
  const rp = radio(p, catalogo);
  return piezas.some((q) => q !== p && base(q.id) !== base(p.id)
    && distanciaEntreTramos(x, tramo, q.desde, q.hasta) <= rp + radio(q, catalogo) + TOLERANCIA_TOQUE);
}

/**
 * v1.158 (Leandro: "una punta no toca nada (no hay con qué soldarla cerca)"): la pieza que queda más cerca de la punta,
 * en cualquier dirección, y cuánto falta (de cara a cara) y para dónde: así se sabe qué hacer aunque no haya arreglo.
 * @returns { con, falta (m), hacia: 'arriba' | 'abajo' | 'al costado' } o null
 */
export function masCercana(p, extremo, piezas, catalogo = []) {
  const x = p[extremo];
  const rp = radio(p, catalogo);
  let mejor = null;
  piezas.forEach((q) => {
    if (q === p || base(q.id) === base(p.id) || !q.desde || !q.hasta) return;
    const e = resta(q.hasta, q.desde);
    const L2 = punto(e, e);
    const t = L2 > 0 ? entre(punto(resta(x, q.desde), e) / L2, 0, 1) : 0;
    const enQ = q.desde.map((v, i) => v + e[i] * t);
    const falta = largoDe(resta(enQ, x)) - rp - radio(q, catalogo);
    if (!mejor || falta < mejor.falta) {
      const d = resta(enQ, x);
      const hacia = Math.abs(d[1]) > Math.hypot(d[0], d[2]) ? (d[1] > 0 ? 'arriba' : 'abajo') : 'al costado';
      mejor = { con: q, falta: r3(Math.max(0, falta)), hacia };
    }
  });
  return mejor && mejor.falta <= 1 ? mejor : null;
}

/**
 * Con qué se puede soldar la punta suelta: la pieza que cruza la LÍNEA de la pieza más cerca de esa punta.
 * @returns { con: pieza, t (m: + = hacia "hasta"; lo que se corre la punta), texto } o null
 */
export function dondeSoldar(p, extremo, piezas, catalogo = []) {
  const L = p.largo ?? largoDe(resta(p.hasta, p.desde));
  if (!(L > 0)) return null;
  const d = resta(p.hasta, p.desde).map((v) => v / L);
  const opciones = [];
  piezas.forEach((q) => {
    if (q === p || !q.desde || !q.hasta || base(q.id) === base(p.id) || NO_SE_SUELDAN.has(q.tipo)) return;
    const Lq = q.largo ?? largoDe(resta(q.hasta, q.desde));
    if (!(Lq > 0)) return;
    const e = resta(q.hasta, q.desde).map((v) => v / Lq);
    const w0 = resta(p.desde, q.desde);
    const b = punto(d, e);
    const den = 1 - b * b;
    if (den < 0.09) return; // casi paralelas: no se cruzan
    const s = (b * punto(e, w0) - punto(d, w0)) / den; // sobre p, desde su "desde"
    const u = (punto(e, w0) - b * punto(d, w0)) / den; // sobre q
    if (u < -0.03 || u > Lq + 0.03) return; // pasa por al lado de la punta de q, no la cruza
    const p1 = p.desde.map((v, i) => v + d[i] * s);
    const p2 = q.desde.map((v, i) => v + e[i] * u);
    if (largoDe(resta(p1, p2)) > (medidaVista(p, catalogo) + medidaVista(q, catalogo)) / 2) return; // no la cruza
    // La punta llega a la cara de q que mira hacia el cuerpo de p.
    // v1.185.2: una pieza parada que llega a una acostada desde abajo o desde arriba llega a su cara de arriba o de
    // abajo: cuenta su ALTO (un perfil C de 80×40 acostado tiene 8 cm de alto y 4 de vista). Antes se usaba la vista y
    // decía "le faltan 2 cm" a columnas que ya tocaban una faja o una solera C.
    const llegaDeArribaOAbajo = Math.abs(d[1]) > 0.7 && Math.abs(e[1]) < 0.3;
    const media = (llegaDeArribaOAbajo ? medidaAlto(q, catalogo) : medidaVista(q, catalogo)) / 2 / Math.sqrt(den);
    const t = extremo === 'desde' ? s + media : (s - media) - L;
    if (Math.abs(t) > BUSCAR_HASTA) return;
    if (L + (extremo === 'desde' ? -t : t) < 0.1) return; // quedaría de menos de 10 cm: no es eso
    opciones.push({ con: q, t: r3(t) });
  });
  return opciones.sort((a, b) => Math.abs(a.t) - Math.abs(b.t))[0] ?? null;
}

/**
 * Las puntas sueltas de la obra.
 * @param apoyadas tipos de pieza que van apoyadas encima de otras (ej. 'correa-techo' con "correas apoyadas sobre las
 *                 vigas"): se sostienen por el medio, sus puntas no se revisan
 * @returns [{ pieza, extremo: 'desde' | 'hasta', arreglo: { con, t } | null }]
 */
export function puntasSueltas(piezas = [], catalogo = [], { apoyadas = [] } = {}) {
  const conEje = piezas.filter((p) => p?.desde && p?.hasta);
  if (!conEje.length) return [];
  // El piso de la obra: donde arrancan la mayoría de las columnas (sobre las bases); si no hay columnas, lo más bajo.
  const abajo = (p) => Math.min(p.desde[1], p.hasta[1]);
  const columnas = conEje.filter((p) => p.tipo === 'columna').map(abajo);
  const pisoDeLaObra = columnas.length ? alturaMasRepetida(columnas) : Math.min(...conEje.map(abajo));
  const contorno = contornoDe(conEje);
  // Las que no se sueldan: muebles, tabiques, tirantes de madera. Las apoyadas (tirantes sobre los transversales,
  // correas sobre las vigas) se sostienen por el medio: sus puntas pueden quedar libres a propósito.
  const seSueldan = (p) => !NO_SE_SUELDAN.has(p.tipo) && !p.madera;
  const contra = conEje.filter((q) => !NO_SE_SUELDAN.has(q.tipo));
  const sueltas = [];
  const apoyada = (p) => p.apoyado || apoyadas.includes(p.tipo);
  // La escalera la arma su propio cálculo (los ángulos de cada escalón van soldados al costado de la zanca): se
  // revisan solo sus piezas agregadas o editadas a mano.
  const deLaEscaleraSinTocar = (p) => p.grupos?.includes('escalera') && !p.agregada && !p.editada && !String(p.id).startsWith('agr:');
  conEje.filter((p) => seSueldan(p) && !apoyada(p) && !deLaEscaleraSinTocar(p)).forEach((p) => {
    ['desde', 'hasta'].forEach((extremo) => {
      if (estaSostenida(p, extremo, contra, catalogo, pisoDeLaObra, contorno)) return;
      sueltas.push({ pieza: p, extremo, arreglo: dondeSoldar(p, extremo, contra, catalogo), cercana: masCercana(p, extremo, contra, catalogo) });
    });
  });
  return sueltas;
}

/**
 * v1.185 (Leandro: "la columna del entrepiso no hace contacto con la viga de cierre"; con su archivo del 20/12 le faltan
 * 4,5 cm): una pieza parada (columna, sostén, jamba) cuya punta queda POR POCO debajo (o arriba) de una acostada que
 * cruza su línea. No sale en las sueltas porque de costado toca otra cosa (la zanca, un jabalcón), pero no llega a la
 * pieza que la tendría que sostener. "Pegar" la alarga hasta esa cara (si tiene medida real, queda de esa medida y se
 * corre la otra punta).
 * @returns [{ pieza, extremo, arreglo: { con, t }, falta (m), casi: true }]
 */
export const POR_POCO = { desde: 0.005, hasta: 0.12 }; // m: menos de 5 mm es soldadura; más de 12 cm ya es otra cosa
/**
 * v1.212 (Leandro: las columnas de las esquinas 1.7a, 1.8a, 1.9a y 1.10a "no llegan" al borde de techo de arriba):
 * una columna que termina AL RAS de la cara de una pieza acostada que llega a su costado (la solera superior que va
 * entre columnas) está soldada ahí: la de más arriba apoya en otra cosa (las vigas), no en la columna.
 */
function alAsDeUnaCara(p, extremo, acostadas, catalogo) {
  const x = p[extremo];
  const rp = radio(p, catalogo);
  return acostadas.some((q) => {
    if (base(q.id) === base(p.id)) return false;
    // v1.216: también una inclinada (la solera de Calle, que sigue la caída del techo): su altura donde está la columna.
    const dx = q.hasta[0] - q.desde[0];
    const dz = q.hasta[2] - q.desde[2];
    const enPlanta2 = dx * dx + dz * dz;
    const t = enPlanta2 > 0 ? entre(((x[0] - q.desde[0]) * dx + (x[2] - q.desde[2]) * dz) / enPlanta2, 0, 1) : 0;
    const yEje = q.desde[1] + (q.hasta[1] - q.desde[1]) * t;
    const pendiente = enPlanta2 > 0 ? Math.abs(q.hasta[1] - q.desde[1]) / Math.sqrt(enPlanta2) : 0;
    // Al ras de la cara del mismo lado (la solera al costado) o contra la cara de enfrente (la solera que le pasa por encima).
    const medio = (medidaAlto(q, catalogo) / 2) * Math.sqrt(1 + pendiente * pendiente);
    if (Math.min(Math.abs(yEje + medio - x[1]), Math.abs(yEje - medio - x[1])) > 0.012) return false;
    // En planta, la pieza llega al costado de la columna (cara contra cara).
    const enPlano = distanciaEntreTramos([x[0], 0, x[2]], [x[0], 0, x[2]], [q.desde[0], 0, q.desde[2]], [q.hasta[0], 0, q.hasta[2]]);
    return enPlano <= rp + radio(q, catalogo) + TOLERANCIA_TOQUE;
  });
}

export function noLleganPorPoco(piezas = [], catalogo = []) {
  const conEje = piezas.filter((p) => p?.desde && p?.hasta && !NO_SE_SUELDAN.has(p.tipo) && !p.madera);
  const parada = (p) => Math.abs(p.hasta[1] - p.desde[1]) > 0.9 * largoDe(resta(p.hasta, p.desde));
  const acostada = (q) => Math.abs(q.hasta[1] - q.desde[1]) < 0.02 && largoDe(resta(q.hasta, q.desde)) > 0.2;
  const contra = conEje.filter(acostada);
  // v1.216: lo que va tendido (acostado o poco inclinado, como las soleras de los costados): donde termina al ras.
  const tendidas = conEje.filter((q) => !parada(q) && Math.abs(q.hasta[1] - q.desde[1]) <= 0.3 * largoDe(resta(q.hasta, q.desde)));
  const casi = [];
  conEje.filter((p) => parada(p) && !String(p.id).startsWith('esc-')).forEach((p) => {
    ['desde', 'hasta'].forEach((extremo) => {
      const arreglo = dondeSoldar(p, extremo, contra, catalogo);
      if (!arreglo) return;
      const alarga = extremo === 'hasta' ? arreglo.t > 0 : arreglo.t < 0;
      const falta = Math.abs(arreglo.t);
      if (alAsDeUnaCara(p, extremo, tendidas.filter((q) => q !== arreglo.con), catalogo)) return;
      if (alarga && falta > POR_POCO.desde && falta <= POR_POCO.hasta) casi.push({ pieza: p, extremo, arreglo, falta: r3(falta), casi: true });
    });
  });
  return casi;
}

/** "la de arriba", "la de abajo" o "la de un lado": para que se entienda cuál de las dos puntas es. */
export function nombreDePunta(p, extremo) {
  const otra = extremo === 'desde' ? 'hasta' : 'desde';
  const dy = p[extremo][1] - p[otra][1];
  if (Math.abs(dy) > 0.05) return dy > 0 ? 'la punta de arriba' : 'la punta de abajo';
  return extremo === 'desde' ? 'una punta' : 'la otra punta';
}

// ---------- Cómo pegarla ----------
// Hay piezas que no se alargan "derecho": el jabalcón de cara a cara se agranda hacia su esquina (sigue en ángulo
// contra la columna), así que si su esquina quedó a la altura equivocada, alargarlo no lo hace llegar. Por eso se
// arman OPCIONES de edición y quien las usa (App) prueba cada una armando la obra de nuevo, y se queda con la primera
// que de verdad la deja soldada.

/**
 * La edición que corre esa punta `t` metros por su línea (+ = hacia "hasta"), igual que arrastrar la punta en el 3D.
 * El recorte se aplica antes de las uniones: se cuenta desde dónde estaba esa punta antes de que la corten (ejeAntes).
 */
export function edicionParaCorrerPunta(pieza, extremo, t, edicion) {
  const ed = { ...edicion };
  const L = pieza.largo ?? largoDe(resta(pieza.hasta, pieza.desde));
  const d = resta(pieza.hasta, pieza.desde).map((v) => v / L);
  const antes = !String(pieza.id).includes('~') ? pieza.ejeAntes?.[extremo] : null;
  const corrida = antes ? pieza[extremo].reduce((a, v, i) => a + (v - antes[i]) * d[i], 0) : 0;
  const delta = t + corrida;
  if (extremo === 'desde') ed.recorteInicio = r3((ed.recorteInicio ?? 0) + delta);
  else ed.recorteFin = r3((ed.recorteFin ?? 0) - delta);
  return ed;
}

/**
 * Para un jabalcón de cara a cara: cuánto subirlo o bajarlo (por su columna) para que su esquina llegue a la cara de
 * `con` (una viga, una solera, aunque esté inclinada). null si no aplica (sin esquina, o `con` es vertical).
 */
export function subirHastaLaCara(pieza, con, catalogo = []) {
  const esq = pieza.puntas?.[0]?.punto;
  if (!esq || !pieza.puntas?.[1]?.punto || !esq.every((v, i) => Math.abs(v - pieza.puntas[1].punto[i]) < 1e-6)) return null;
  const qd = resta(con.hasta, con.desde);
  const h2 = qd[0] * qd[0] + qd[2] * qd[2];
  if (h2 < 1e-6) return null; // vertical: subir no la acerca
  const u = ((esq[0] - con.desde[0]) * qd[0] + (esq[2] - con.desde[2]) * qd[2]) / h2;
  if (u < -0.02 || u > 1.02) return null;
  const yEje = con.desde[1] + u * qd[1];
  const media = medidaAlto(con, catalogo) / 2 / (Math.sqrt(h2) / largoDe(qd)); // medio alto, medido en vertical
  const dy = r3(esq[1] < yEje ? yEje - media - esq[1] : yEje + media - esq[1]);
  return Math.abs(dy) <= BUSCAR_HASTA ? dy : null;
}

/** Las ediciones a probar para pegar una punta suelta (de la más simple a la otra). */
export function opcionesParaPegar(suelta, edicion, catalogo = []) {
  const { pieza, extremo, arreglo } = suelta;
  if (!arreglo) return [];
  const opciones = [];
  // v1.185: si la pieza tiene medida real, alargarla no sirve (vuelve a su medida corriendo la punta que llegó): se la
  // CORRE entera por su línea hasta la cara (la columna de 2,80 m sube 4,5 cm y queda soldada a la viga).
  if (pieza.medidaReal) {
    const L = pieza.largo ?? largoDe(resta(pieza.hasta, pieza.desde));
    const d = resta(pieza.hasta, pieza.desde).map((v) => v / L);
    const mov = d.map((v) => v * arreglo.t);
    return [{ ...edicion, moverX: r3((edicion.moverX ?? 0) + mov[0]), moverY: r3((edicion.moverY ?? 0) + mov[1]), moverZ: r3((edicion.moverZ ?? 0) + mov[2]) }];
  }
  const dy = subirHastaLaCara(pieza, arreglo.con, catalogo);
  if (dy !== null) opciones.push({ ...edicion, moverY: r3((edicion.moverY ?? 0) + dy) });
  opciones.push(edicionParaCorrerPunta(pieza, extremo, arreglo.t, edicion));
  return opciones;
}

/**
 * v1.163 (Leandro: "debería poder seleccionar 'soldar' o algo similar en Cómo termina cada punta… Punta arriba: No toca
 * otra pieza: termina donde está"): para UNA punta, qué hay para soldarla.
 *   - toca: la pieza que ya toca de costado (cara contra cara, sin cruzarse: un ángulo al costado de la zanca);
 *   - arreglo: { con, t } si no toca y hay una pieza que cruza su línea (alargarla o acortarla la suelda; "Pegar");
 *   - cercana: la más cercana en cualquier dirección y cuánto falta (para decir qué hacer a mano).
 * @returns { pieza, extremo, toca: pieza | null, arreglo, cercana }
 */
export function comoSoldarPunta(p, extremo, piezas = [], catalogo = []) {
  const contra = piezas.filter((q) => q?.desde && q?.hasta && !NO_SE_SUELDAN.has(q.tipo));
  const cercana = masCercana(p, extremo, contra, catalogo);
  if (cercana && cercana.falta <= TOLERANCIA_TOQUE) {
    // v1.184.3 (Leandro: "el larguero dice que apoya de costado en la columna del entrepiso; debe apoyar sobre la viga
    // de cierre"): si la punta toca varias, se dice primero la que la SOSTIENE (en una zanca arriba, la viga de cierre o
    // el borde del piso 2; abajo, el piso), y las demás como "también toca".
    const tocan = contra.filter((q) => q !== p && base(q.id) !== base(p.id))
      .map((q) => ({ q, falta: masCercana(p, extremo, [q], catalogo)?.falta ?? Infinity }))
      .filter((x) => x.falta <= TOLERANCIA_TOQUE).map((x) => x.q);
    const arriba = extremo === 'hasta' ? p.hasta[1] >= p.desde[1] : p.desde[1] >= p.hasta[1];
    const sostienen = p.tipo === 'zanca'
      ? (arriba ? ['viga-cierre', 'marco-piso2', 'viga-apoyo'] : ['marco-piso', 'piso', 'transv-piso', 'tope-escalera'])
      : [];
    const principal = tocan.find((q) => sostienen.includes(q.tipo)) ?? cercana.con;
    return { pieza: p, extremo, toca: principal, tocaTambien: tocan.filter((q) => q !== principal), arreglo: null, cercana };
  }
  return { pieza: p, extremo, toca: null, arreglo: dondeSoldar(p, extremo, contra, catalogo), cercana };
}

/** ¿Sigue suelta esa punta de esa pieza? (en la lista de puntas sueltas de la obra ya armada) */
export const sigueSuelta = (sueltas, id, extremo) => sueltas.some((x) => x.pieza.id === id && x.extremo === extremo);

/**
 * v1.158 (Leandro: "no me permite unir a los hierros que lo rodean"): cuando alargar la pieza no se puede (la vuelve a
 * cortar una abertura o un cruce), un TRAMO nuevo del mismo perfil, de la punta hasta la cara de la otra pieza, para
 * guardar como pieza agregada (las agregadas no se cortan solas). Se suelda a las dos.
 * @returns { tipo, grupos, desde, hasta, insumo } o null (si no hay arreglo o sería de menos de 1 cm)
 */
export function tramoDeUnion(suelta, insumo = null) {
  const { pieza: p, extremo, arreglo } = suelta;
  if (!arreglo) return null;
  const L = p.largo ?? largoDe(resta(p.hasta, p.desde));
  const d = resta(p.hasta, p.desde).map((v) => v / L);
  const desde = p[extremo];
  const hasta = desde.map((v, i) => v + d[i] * arreglo.t); // t: + hacia "hasta"
  const alarga = (extremo === 'desde' ? -arreglo.t : arreglo.t) > 0;
  if (!alarga || Math.abs(arreglo.t) < 0.01) return null; // acortar no se arregla con un tramo
  const r = (v) => Number(v.toFixed(4));
  return { tipo: p.tipo, grupos: [...(p.grupos ?? [])], desde: desde.map(r), hasta: hasta.map(r), ...(insumo ? { insumo } : {}) };
}

/**
 * v1.161 (Leandro: "hay jabalcones en la pared del frente que no se unen a la solera superior y creo que eso me hace
 * calcular mal la firmeza"): un jabalcón, diagonal o riostra con una punta suelta NO traba nada (no está soldado de
 * los dos lados): para la firmeza se lo saca. Devuelve las piezas sin esos, y cuáles se sacaron.
 * @returns { piezas, sueltos: [pieza] }
 */
export function sinRefuerzosSueltos(piezas = [], catalogo = [], opciones = {}) {
  const REFUERZOS = new Set(['jabalcon', 'diagonal', 'riostra']);
  const ids = new Set(puntasSueltas(piezas, catalogo, opciones).filter((x) => REFUERZOS.has(x.pieza.tipo)).map((x) => x.pieza.id));
  if (!ids.size) return { piezas, sueltos: [] };
  return { piezas: piezas.filter((p) => !ids.has(p.id)), sueltos: piezas.filter((p) => ids.has(p.id)) };
}
