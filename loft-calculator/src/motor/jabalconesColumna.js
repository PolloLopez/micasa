/**
 * v1.135 (Leandro: "tengo que poder agregar jabalcones en cualquier columna, le estoy agregando a las paredes del baño,
 * no olvides que calcule la rigidez con esos jabalcones").
 *
 * Un jabalcón en CUALQUIER columna (de una pared, del baño, agregada a mano): va de cara a cara entre la columna y
 * una horizontal que la cruza o llega a ella (una viga, una solera, el borde del piso), igual que los de las uniones.
 * Se guarda en params.jabalconesColumna como una lista de:
 *   { x, z }   dónde está la columna (eje, en metros de obra)
 *   y          a qué altura está la horizontal (su eje)
 *   eje        'x' o 'z': hacia dónde va la horizontal (el plano del jabalcón)
 *   lugar      'abajo' (debajo de la horizontal: una viga) o 'arriba' (encima: el piso)
 *   hacia      1 o -1: para qué lado de la columna, a lo largo del eje
 * Se guarda por POSICIÓN (no por id de pieza) para que siga andando aunque la columna se corte en un cruce o se
 * renombre: si la columna o la horizontal ya no están, ese jabalcón no se pone (y la lista lo dice).
 */
import { jabalconEntreCaras } from './jabalcones.js';
import { medidaAlto } from './uniones.js';
import { pieza } from './segmentos.js';
import { piezasEnLaPared, ejesDePared, seCruzanEnLaPared } from './refuerzosPorPlanta.js';
import { huecoQueCruza, HOLGURA_ABERTURA } from './rigidez.js'; // v1.142
import { seSuperponen } from './jabalconesRepetidos.js'; // v1.137

const DIAGONALES = new Set(['jabalcon', 'diagonal', 'riostra']);
const NO_SIRVEN = new Set(['mesada']); // la estructura de una mesada no es donde se suelda un jabalcón de la casa
const MISMO_PLANO = 0.12; // m: la horizontal pasa a menos de esto del eje de la columna
export const EJES = ['x', 'z'];
export const LUGARES = ['abajo', 'arriba'];
const MAXIMO = 200;
const cm = (v) => Math.round(v * 100);
const r3 = (v) => Number(v.toFixed(3));

const esVertical = (p) => p.desde && p.hasta && Math.abs(p.desde[0] - p.hasta[0]) < 0.02 && Math.abs(p.desde[2] - p.hasta[2]) < 0.02
  && Math.abs(p.hasta[1] - p.desde[1]) > 0.3;
const esHorizontal = (p) => p.desde && p.hasta && Math.abs(p.hasta[1] - p.desde[1]) < 0.03;
/** 0 = va a lo largo de x, 2 = a lo largo de z, null = en diagonal (no sirve). */
const ejeDeHorizontal = (p) => {
  if (Math.abs(p.hasta[2] - p.desde[2]) < 0.02 && Math.abs(p.hasta[0] - p.desde[0]) > 0.05) return 0;
  if (Math.abs(p.hasta[0] - p.desde[0]) < 0.02 && Math.abs(p.hasta[2] - p.desde[2]) > 0.05) return 2;
  return null;
};

/** Deja solo lo válido y sin repetir (los proyectos de antes: ninguno). */
export function normalizarJabalconesColumna(lista) {
  if (!Array.isArray(lista)) return [];
  const vistos = new Set();
  return lista.slice(0, MAXIMO).filter((j) => j && [j.x, j.z, j.y].every((v) => Number.isFinite(v) && Math.abs(v) < 100)
    && EJES.includes(j.eje) && LUGARES.includes(j.lugar) && (j.hacia === 1 || j.hacia === -1))
    .map((j) => ({ x: r3(j.x), z: r3(j.z), y: r3(j.y), eje: j.eje, lugar: j.lugar, hacia: j.hacia }))
    .filter((j) => { const k = claveJabalconColumna(j); if (vistos.has(k)) return false; vistos.add(k); return true; });
}

/** Una clave por jabalcón (para no repetirlo y para su id). */
export const claveJabalconColumna = (j) => `${j.eje}:${cm(j.x)}:${cm(j.z)}:${cm(j.y)}:${j.lugar}:${j.hacia > 0 ? 'p2' : 'p1'}`;

/** La columna (sus tramos juntos) que pasa por (x, z): { x, z, abajo, arriba, pieza } o null. */
function columnaEn(piezas, x, z) {
  const tramos = piezas.filter((p) => esVertical(p) && !DIAGONALES.has(p.tipo) && !NO_SIRVEN.has(p.tipo)
    && Math.hypot(p.desde[0] - x, p.desde[2] - z) < 0.03);
  if (!tramos.length) return null;
  return { x: tramos[0].desde[0], z: tramos[0].desde[2], pieza: tramos[0],
    abajo: Math.min(...tramos.flatMap((p) => [p.desde[1], p.hasta[1]])), arriba: Math.max(...tramos.flatMap((p) => [p.desde[1], p.hasta[1]])) };
}

/** Las horizontales que tocan la columna: [{ pieza, y, eje: 'x'|'z', s0, s1 }] (s = posición a lo largo de su eje). */
function horizontalesDeColumna(piezas, c) {
  return piezas.filter((p) => esHorizontal(p) && !DIAGONALES.has(p.tipo) && !NO_SIRVEN.has(p.tipo)).map((p) => {
    const e = ejeDeHorizontal(p);
    if (e === null) return null;
    const otro = e === 0 ? 2 : 0;
    const enColumna = e === 0 ? c.x : c.z;
    const fuera = Math.abs(p.desde[otro] - (otro === 0 ? c.x : c.z));
    const [s0, s1] = [p.desde[e], p.hasta[e]].sort((a, b) => a - b);
    const y = (p.desde[1] + p.hasta[1]) / 2;
    // Pasa por el plano de la columna, a su altura, y llega a ella (la cruza o termina en ella).
    if (fuera > MISMO_PLANO || y < c.abajo - 0.06 || y > c.arriba + 0.06 || enColumna < s0 - 0.06 || enColumna > s1 + 0.06) return null;
    return { pieza: p, y, eje: e === 0 ? 'x' : 'z', s0, s1 };
  }).filter(Boolean);
}

/**
 * El jabalcón de una elección { x, z, y, eje, lugar, hacia }: { pieza } o { motivo } si no entra.
 * @param medidas { alto, horizontal } (params.jabalcon)
 */
export function jabalconDeColumna(j, piezas, catalogo, medidas, paredes = []) {
  const c = columnaEn(piezas, j.x, j.z);
  if (!c) return { motivo: 'ya no hay una columna ahí' };
  const h = horizontalesDeColumna(piezas, c).filter((x) => x.eje === j.eje && Math.abs(x.y - j.y) < 0.03)
    // si hay varias (tramos), la que llega más lejos para ese lado
    .sort((a, b) => (j.hacia > 0 ? b.s1 - a.s1 : a.s0 - b.s0))[0];
  if (!h) return { motivo: 'ya no hay una horizontal a esa altura' };
  const sube = j.lugar === 'arriba' ? 1 : -1; // 'arriba' = encima de la horizontal (sobre el piso); 'abajo' = debajo (de la viga)
  const mitadH = medidaAlto(h.pieza, catalogo) / 2;
  const mitadC = medidaAlto(c.pieza, catalogo) / 2;
  const yCara = h.y + sube * mitadH;
  const yColumna = yCara + sube * medidas.alto;
  if (yColumna < c.abajo - 0.01 || yColumna > c.arriba + 0.01) return { motivo: `la columna no sigue ${medidas.alto} m ${sube > 0 ? 'arriba' : 'abajo'} de la horizontal` };
  const enColumna = j.eje === 'x' ? c.x : c.z;
  const sLlega = enColumna + j.hacia * (mitadC + medidas.horizontal);
  if (sLlega < h.s0 - 0.01 || sLlega > h.s1 + 0.01) return { motivo: 'la horizontal no llega tan lejos para ese lado' };
  const dir = j.eje === 'x' ? [1, 0] : [0, 1];
  const g = jabalconEntreCaras({ base: [c.x, c.z], dir, hacia: j.hacia, yCara, sube, mitadColumna: mitadC,
    alto: medidas.alto, horizontal: medidas.horizontal, ancho: medidaAlto({ tipo: 'jabalcon' }, catalogo) });
  const borrador = { desde: g.desde, hasta: g.hasta };
  // Si está en el plano de una pared de afuera, es de esa pared (para la firmeza y las listas); si no, de adentro.
  const pared = paredes.find((w) => piezasEnLaPared([borrador], w).length > 0);
  const p = { ...pieza(`jabc:${claveJabalconColumna(j)}`, 'jabalcon', [pared ? pared.lado : 'tabique'], g.desde, g.hasta),
    puntas: g.puntas, normalPared: g.normalPared, cortes: g.cortes, ladoLargo: g.ladoLargo, ladoCorto: g.ladoCorto,
    donde: 'union', enColumna: true, interior: !pared };
  return { pieza: p };
}

/**
 * v1.144: un jabalcón más chico (o más grande) en la MISMA esquina: casi paralelo y con su centro dentro del triángulo
 * que forman la esquina y las dos puntas del de la medida de la obra (agrandado un poco). Así uno achicado hacia su
 * esquina (Leandro los recorta en obra) cuenta como "ese jabalcón".
 */
function enLaMismaEsquina(q, j) {
  const esquina = j.puntas?.[0]?.punto;
  if (!esquina) return false;
  const u = j.hasta.map((v, i) => v - j.desde[i]);
  const w = q.hasta.map((v, i) => v - q.desde[i]);
  const lu = Math.hypot(...u);
  const lw = Math.hypot(...w);
  if (!(lu > 0) || !(lw > 0)) return false;
  if (Math.abs(u.reduce((a, v, i) => a + v * w[i], 0)) / (lu * lw) < 0.97) return false;
  // En el plano del jabalcón: coordenadas respecto de la esquina (a lo largo de las dos caras).
  const a = j.desde.map((v, i) => v - esquina[i]);
  const b = j.hasta.map((v, i) => v - esquina[i]);
  const c = q.desde.map((v, i) => (v + q.hasta[i]) / 2 - esquina[i]);
  const n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const ln = Math.hypot(...n);
  if (!(ln > 0) || Math.abs(c.reduce((acc, v, i) => acc + v * n[i], 0)) / ln > 0.12) return false; // otro plano
  // c = s·a + t·b con s, t ≥ 0 y s + t ≤ 1 (dentro del triángulo), con algo de margen.
  const aa = a.reduce((x, v) => x + v * v, 0);
  const bb = b.reduce((x, v) => x + v * v, 0);
  const ab = a.reduce((x, v, i) => x + v * b[i], 0);
  const ca = c.reduce((x, v, i) => x + v * a[i], 0);
  const cb = c.reduce((x, v, i) => x + v * b[i], 0);
  const det = aa * bb - ab * ab;
  if (!(Math.abs(det) > 1e-9)) return false;
  const sA = (ca * bb - cb * ab) / det;
  const tB = (cb * aa - ca * ab) / det;
  return sA > -0.05 && tB > -0.05 && sA + tB < 1.05;
}

/**
 * Para la tarjeta de una columna: todos los jabalcones que se le pueden poner (con cada horizontal que la toca, para
 * cada lado, abajo y arriba), marcando los que ya están en la lista. Solo los que entran.
 */
export function opcionesJabalconColumna(columnaPieza, piezas, catalogo, medidas, lista = []) {
  if (!columnaPieza || !esVertical(columnaPieza) || DIAGONALES.has(columnaPieza.tipo)) return [];
  const c = columnaEn(piezas, columnaPieza.desde[0], columnaPieza.desde[2]);
  if (!c) return [];
  const puestos = new Set(lista.map(claveJabalconColumna));
  const vistas = new Set();
  const opciones = [];
  horizontalesDeColumna(piezas, c).sort((a, b) => a.y - b.y).forEach((h) => {
    LUGARES.forEach((lugar) => [-1, 1].forEach((hacia) => {
      const j = { x: r3(c.x), z: r3(c.z), y: r3(h.y), eje: h.eje, lugar, hacia };
      const clave = claveJabalconColumna(j);
      if (vistas.has(clave)) return;
      const r = jabalconDeColumna(j, piezas, catalogo, medidas);
      if (!r.pieza) return;
      vistas.add(clave);
      // v1.137: ¿ya hay un jabalcón ahí (automático de las uniones, de la lista de la pared, agregado a mano)? Entonces
      // se muestra tildado y destildarlo lo saca (ver App: onJabalconColumna).
      const ocupa = piezas.find((q) => q.tipo === 'jabalcon' && q.desde && q.hasta && (seSuperponen(q, r.pieza) || enLaMismaEsquina(q, r.pieza)));
      // Hacia qué pared de afuera va (x+ = B, x− = D, z+ = A, z− = C), para decirlo con su nombre.
      const haciaPared = h.eje === 'x' ? (hacia > 0 ? 'B' : 'D') : (hacia > 0 ? 'A' : 'C');
      opciones.push({ ...j, clave, puesto: puestos.has(clave) || Boolean(ocupa), ocupadoPor: ocupa ? String(ocupa.id).split('~')[0] : null,
        haciaPared, tipoHorizontal: h.pieza.tipo });
    }));
  });
  return opciones;
}

/**
 * Las piezas de todos los jabalcones elegidos en columnas (los que todavía entran) y los que no entran con su motivo.
 * @returns { piezas: [...], omitidos: [{ ...eleccion, motivo }] }
 */
export function generarJabalconesColumna(lista, piezas, catalogo, medidas, paredes = []) {
  const nuevas = [];
  const omitidos = [];
  normalizarJabalconesColumna(lista).forEach((j) => {
    const r = jabalconDeColumna(j, piezas, catalogo, medidas, paredes);
    if (r.pieza) nuevas.push(r.pieza); else omitidos.push({ ...j, motivo: r.motivo });
  });
  return { piezas: nuevas, omitidos };
}

/**
 * v1.142 (Leandro: "o que sugiera jabalcones", cuando una pared no tiene lugar para diagonales). Todos los jabalcones que
 * entran en las columnas de una pared (en su plano) SIN chocar: ni pegados a una ventana (caño + contramarco), ni cruzando
 * otra pieza de la pared, ni encima de uno que ya está.
 * @returns elecciones { x, z, y, eje, lugar, hacia } para sumar a params.jabalconesColumna
 */
export function jabalconesLibresDePared(pared, piezas, catalogo, medidas, lista = []) {
  const ejes = ejesDePared(pared);
  if (!ejes) return [];
  const ejePared = Math.abs(ejes.dir[0]) > Math.abs(ejes.dir[1]) ? 'x' : 'z';
  const deLaPared = piezasEnLaPared(piezas, pared).filter((p) => p.desde && p.hasta);
  const columnas = deLaPared.filter((p) => esVertical(p) && /columna|jamba|montante/.test(p.tipo));
  const vistas = new Set();
  const elegidos = [];
  columnas.forEach((c) => {
    opcionesJabalconColumna(c, piezas, catalogo, medidas, lista).forEach((o) => {
      if (o.puesto || o.eje !== ejePared || vistas.has(o.clave)) return;
      vistas.add(o.clave);
      const { pieza } = jabalconDeColumna(o, piezas, catalogo, medidas, [pared]);
      if (!pieza) return;
      if (huecoQueCruza(pieza, pared, true, HOLGURA_ABERTURA)) return;
      const yaElegidos = elegidos.map((e) => jabalconDeColumna(e, piezas, catalogo, medidas, [pared]).pieza).filter(Boolean);
      if ([...deLaPared, ...yaElegidos].some((q) => seCruzanEnLaPared(q, pieza, ejes) || (DIAGONALES.has(q.tipo) && seSuperponen(q, pieza)))) return;
      elegidos.push({ x: o.x, z: o.z, y: o.y, eje: o.eje, lugar: o.lugar, hacia: o.hacia });
    });
  });
  return elegidos;
}
