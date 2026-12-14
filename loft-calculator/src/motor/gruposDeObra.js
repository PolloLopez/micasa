/**
 * v1.149 (Leandro: "convendría seleccionar varias piezas para agrupar por 'pared Frente' por ejemplo y poder
 * alinearlas todas" · "por pared, clasificando por grupos, como así también pisos y techo. Recordá que perfiles como
 * columnas de esquina serán parte de dos paredes" · "todo lo posible, pero ordenado y simple").
 *
 * Tres cosas, todas funciones puras (reciben piezas, devuelven datos):
 *   1. GRUPOS: qué piezas son de cada pared, piso, techo… (una columna de esquina es de las dos paredes).
 *   2. PLOMO: que cada pieza de pared quede en el plano de su pared (se corre solo hacia adentro o afuera).
 *   3. NIVEL POR FILAS: las horizontales del mismo tipo que están casi a la misma altura (una fila de fajas, los
 *      transversales del piso) quedan con la cara de arriba a nivel, a la altura de la mayoría de la fila.
 * Lo que devuelven para mover es [{ pieza, mover: [dx, dy, dz] }], lo mismo que usa "colocarEntrePerfiles".
 */
import { esHorizontal, caraDeArriba } from './alinear.js';

export const PAREDES = ['A', 'B', 'C', 'D'];
// v1.163: los que van contra una pared. v1.169 (Leandro: "eso pasa en varias paredes, al igual que los pisos / techo"):
// también los del techo que caen en el plano de una pared (el borde del techo, la viga o correa de la punta).
const BORDES = new Set(['marco-piso', 'marco-piso2', 'viga-cierre', 'borde-techo', 'viga-techo', 'correa-techo']);
/** v1.169: piezas de pared que también son de un grupo fijo (la solera de cada pared es también del techo). */
const TAMBIEN_DE = { techo: new Set(['solera']) };
/** Más corrida que esto no es "fuera de plomo": es otra cosa (una pieza interior, un error grande que hay que ver). */
export const TOLERANCIA_PLOMO = 0.12;
/** Dos horizontales con la cara de arriba a menos de esto son de la misma fila. */
export const TOLERANCIA_FILA = 0.05;
const MINIMO = 0.0005; // medio milímetro: menos que eso ya está bien
const r4 = (v) => Number(v.toFixed(4)) + 0;
const mediana = (l) => { const o = [...l].sort((a, b) => a - b); return o.length ? o[Math.floor((o.length - 1) / 2)] : null; };
const centro = (p) => p.desde.map((v, i) => (v + p.hasta[i]) / 2);

/** Los grupos para elegir de un toque (las paredes se nombran afuera, con su nombre: "Frente (A)"). */
export const GRUPOS_FIJOS = [
  { clave: 'piso', nombre: 'Planta baja (piso)', grupos: ['piso'] },
  { clave: 'entrepiso', nombre: 'Entrepiso (piso 2)', grupos: ['piso2', 'entrepiso', 'interior'] },
  { clave: 'techo', nombre: 'Techo', grupos: ['techo'] },
  { clave: 'escalera', nombre: 'Escalera', grupos: ['escalera'] },
  { clave: 'tabique', nombre: 'Tabiques', grupos: ['tabique'] },
  { clave: 'mesada', nombre: 'Mesadas', grupos: ['mesada'] },
];

/** Las clases de pieza para filtrar dentro de un grupo. */
export const CLASES = [
  { clave: 'columnas', nombre: 'Columnas' },
  { clave: 'horizontales', nombre: 'Horizontales (fajas, soleras, vigas, transversales…)' },
  { clave: 'jabalcones', nombre: 'Jabalcones y diagonales' },
  { clave: 'jambas', nombre: 'Jambas y sostenes' },
  { clave: 'otras', nombre: 'Otras' },
];

/** La clase de una pieza (para el filtro "solo columnas", "solo horizontales"…). */
export function claseDePieza(p) {
  if (/^columna/.test(p.tipo)) return 'columnas';
  if (['jabalcon', 'diagonal'].includes(p.tipo)) return 'jabalcones';
  if (['jamba', 'sosten'].includes(p.tipo)) return 'jambas';
  if (esHorizontal(p)) return 'horizontales';
  return 'otras';
}

/**
 * El plano de cada pared: en qué eje es fija (0 = x, 2 = z) y en qué valor. Sale de las columnas que arma la app
 * (no de las agregadas a mano, que pueden estar corridas): las de la pared Frente van todas en la misma z, etc.
 * @returns { A: { eje, valor }, … } (solo las paredes que se pudieron sacar)
 */
export function planosDeParedes(piezas = []) {
  const planos = {};
  PAREDES.forEach((w) => {
    const deLaApp = piezas.filter((p) => p.grupos?.includes(w) && !String(p.id).startsWith('agr:'));
    const columnas = deLaApp.filter((p) => claseDePieza(p) === 'columnas');
    const base = columnas.length >= 2 ? columnas : deLaApp;
    if (base.length < 2) return;
    const puntos = base.flatMap((p) => [p.desde, p.hasta]);
    const rango = (i) => Math.max(...puntos.map((q) => q[i])) - Math.min(...puntos.map((q) => q[i]));
    const eje = rango(0) > rango(2) ? 2 : 0; // la pared va a lo largo del eje que más varía; es fija en el otro
    planos[w] = { eje, valor: r4(mediana(base.map((p) => centro(p)[eje]))) };
  });
  return planos;
}

/** ¿La pieza va en el plano de esa pared (paralela, y a menos de la tolerancia)? */
function enPlano(p, plano, tolerancia = TOLERANCIA_PLOMO) {
  if (!plano || !p?.desde) return false;
  if (Math.abs(p.desde[plano.eje] - p.hasta[plano.eje]) > 0.01) return false; // la cruza: no va en ese plano
  return Math.abs(centro(p)[plano.eje] - plano.valor) <= tolerancia;
}

/**
 * Las paredes de una pieza de pared. Manda dónde está de verdad: una agregada a mano que quedó anotada en "C" pero va
 * en el plano de Frente es de Frente; una columna de esquina es de las dos.
 */
export function paredesDePieza(p, planos) {
  const propias = PAREDES.filter((w) => p.grupos?.includes(w));
  // v1.169 (Leandro: "el borde de piso también es parte de la pared del patio, necesito agregarlo"): los bordes (de
  // piso, del piso 2, vigas de cierre) se anotan en "piso", pero el que va contra una pared también es de esa pared.
  if (!propias.length && BORDES.has(p?.tipo)) {
    const sacadas = p.paredSacada ?? [];
    return PAREDES.filter((w) => (enPlano(p, planos[w]) && !sacadas.includes(w)) || (p.paredManual ?? []).includes(w));
  }
  if (!propias.length) return PAREDES.filter((w) => (p.paredManual ?? []).includes(w));
  // v1.164: lo elegido a mano manda: las sacadas no vuelven por estar en el plano y las sumadas quedan aunque no esté.
  const sacadas = p.paredSacada ?? [];
  const dondeEsta = PAREDES.filter((w) => enPlano(p, planos[w]) && !sacadas.includes(w));
  // En el plano de alguna pared: es de esa (o esas). En ninguna (ej. una solera interior anotada en "A"): la suya.
  const segunLaApp = dondeEsta.length ? dondeEsta : propias;
  return PAREDES.filter((w) => segunLaApp.includes(w) || (p.paredManual ?? []).includes(w));
}

/**
 * v1.163 (Leandro: "no veo cuál es la que eliminé. Debería poder ver por pared las piezas eliminadas"): UN grupo para
 * listar una pieza (en listas largas, como "Piezas a mano → Eliminadas"). Primero su pared; si no tiene, la pared en
 * cuyo plano está (un borde del piso 2 que va contra la pared Frente es de Frente); si no, su grupo fijo (piso,
 * techo, escalera…); si no, 'otras'.
 * @returns 'A' | 'B' | 'C' | 'D' | clave de GRUPOS_FIJOS | 'otras'
 */
export function grupoParaListar(p, planos) {
  // v1.169: lo del techo se lista en el techo (aunque la viga de la punta también sea de su pared).
  if (p?.grupos?.includes('techo')) return 'techo';
  const suyas = paredesDePieza(p, planos);
  // Una jamba de Patio´ pegada a la esquina está en los dos planos: manda la pared que tiene anotada.
  if (suyas.length) return suyas.find((w) => p.grupos?.includes(w)) ?? suyas[0];
  // Solo los bordes (de piso, del piso 2, vigas de cierre) se ubican por el plano: una correa del techo es del techo.
  const enLaPared = BORDES.has(p?.tipo) ? PAREDES.find((w) => enPlano(p, planos[w])) : null;
  if (enLaPared) return enLaPared;
  return GRUPOS_FIJOS.find((g) => g.grupos.some((x) => p?.grupos?.includes(x)))?.clave ?? 'otras';
}

/**
 * v1.169 (Leandro: "tengo horizontales (fajas) en la pared del frente y me figuran como que son de la pared del vecino"):
 * una pieza anotada en una pared pero que está en el plano de OTRA (una agregada copiada de Vecino y llevada al Frente)
 * pasa a ser de la pared donde está, en todo (firmeza, planos, nombre). Las que están en el plano de alguna de las suyas
 * (o de ninguna, como una solera interior) no cambian.
 * @returns la pieza con los grupos corregidos (o la misma)
 */
export function conParedDondeEsta(p, planos) {
  const propias = PAREDES.filter((w) => p.grupos?.includes(w));
  if (!propias.length || !p.desde || !p.hasta) return p;
  const dondeEsta = PAREDES.filter((w) => enPlano(p, planos[w]));
  if (!dondeEsta.length || dondeEsta.some((w) => propias.includes(w))) return p;
  return { ...p, grupos: [...p.grupos.filter((g) => !PAREDES.includes(g)), ...dondeEsta], paredCorregida: propias };
}

/**
 * Las piezas de un grupo ('A'…'D' o una clave de GRUPOS_FIJOS), opcionalmente de una sola clase.
 */
export function piezasDelGrupo(piezas = [], grupo, planos = planosDeParedes(piezas), clase = null) {
  const fijo = GRUPOS_FIJOS.find((g) => g.clave === grupo);
  const del = piezas.filter((p) => (PAREDES.includes(grupo) ? paredesDePieza(p, planos).includes(grupo)
    : fijo ? fijo.grupos.some((g) => p.grupos?.includes(g)) || Boolean(TAMBIEN_DE[grupo]?.has(p.tipo)) : false));
  return clase ? del.filter((p) => claseDePieza(p) === clase) : del;
}

/** Cuántas piezas tiene cada grupo (para mostrar "Frente (A) · 28"). */
export function cuantasPorGrupo(piezas = [], planos = planosDeParedes(piezas)) {
  return Object.fromEntries([...PAREDES, ...GRUPOS_FIJOS.map((g) => g.clave)].map((g) => [g, piezasDelGrupo(piezas, g, planos).length]));
}

/**
 * PLOMO: cuánto correr cada pieza para que quede en el plano de su pared (la más cercana de las suyas).
 * Las que no son de pared, o están corridas más de la tolerancia, no se tocan.
 * @returns { mover: [{ pieza, mover }], maximo (m, lo más corrida que estaba) }
 */
export function aplomar(piezas = [], planos = {}) {
  const mover = [];
  let maximo = 0;
  piezas.forEach((p) => {
    const opciones = paredesDePieza(p, planos).map((w) => planos[w]).filter((pl) => pl && enPlano(p, pl))
      .map((pl) => ({ pl, d: pl.valor - centro(p)[pl.eje] })).sort((a, b) => Math.abs(a.d) - Math.abs(b.d));
    const mejor = opciones[0];
    if (!mejor || Math.abs(mejor.d) < MINIMO) return;
    // Columna de esquina: también hay que ponerla en el plano de la otra pared (son dos ejes distintos).
    const m = [0, 0, 0];
    opciones.forEach(({ pl, d }) => { if (Math.abs(d) >= MINIMO && m[pl.eje] === 0) m[pl.eje] = r4(d); });
    maximo = Math.max(maximo, ...m.map(Math.abs));
    mover.push({ pieza: p, mover: m });
  });
  return { mover, maximo: r4(maximo) };
}

/**
 * Las filas de horizontales: las del mismo tipo con la cara de arriba a menos de TOLERANCIA_FILA, juntas.
 * @returns [[pieza, …], …] de la más baja a la más alta
 */
export function filasDeNivel(piezas = [], catalogo = [], tolerancia = TOLERANCIA_FILA) {
  // Solo se juntan piezas del MISMO tipo (fajas con fajas, transversales con transversales): así no se mezclan, por
  // ejemplo, los tirantes apoyados SOBRE los transversales (van más arriba a propósito).
  const porTipo = new Map();
  piezas.filter(esHorizontal).forEach((p) => porTipo.set(p.tipo, [...(porTipo.get(p.tipo) ?? []), { p, y: caraDeArriba(p, catalogo) }]));
  const filas = [];
  porTipo.forEach((lista) => {
    let actual = null;
    lista.sort((a, b) => a.y - b.y).forEach((x) => {
      if (actual && x.y - actual[0].y <= tolerancia) actual.push(x); else { actual = [x]; filas.push(actual); }
    });
  });
  return filas.sort((a, b) => a[0].y - b[0].y).map((f) => f.map((x) => x.p));
}

/**
 * La altura que tiene la MAYORÍA de la fila (al milímetro); si empatan, la más alta. Así una sola pieza corrida (para
 * arriba o para abajo) no arrastra a todas las demás: se corrige la distinta.
 */
export function alturaDeLaMayoria(caras) {
  const veces = new Map(); // milímetro → las caras que caen ahí
  caras.forEach((y) => { const k = Math.round(y * 1000); veces.set(k, [...(veces.get(k) ?? []), y]); });
  const [, grupo] = [...veces.entries()].sort((a, b) => b[1].length - a[1].length || b[0] - a[0])[0];
  return grupo.reduce((a, y) => a + y, 0) / grupo.length; // el promedio real (no el redondeado: si no, todas se corren 0,5 mm)
}

/**
 * NIVEL POR FILAS: en cada fila, las agregadas y las editadas a la altura del diseño (las de la app sin tocar; de
 * esas, la de la mayoría). Sin piezas del diseño en la fila: todas a la altura de la mayoría (si empatan, la más alta:
 * lo normal en obra es suplementar).
 * @returns { mover, filas (cuántas filas de 2 o más), conDesnivel (cuántas había que corregir), maximo (m) }
 */
export function nivelarPorFilas(piezas = [], catalogo = []) {
  const filas = filasDeNivel(piezas, catalogo).filter((f) => f.length > 1);
  const mover = [];
  let maximo = 0;
  let conDesnivel = 0;
  filas.forEach((f) => {
    const caras = f.map((p) => caraDeArriba(p, catalogo));
    // Las que arma la app y no tocaste son el DISEÑO: marcan la altura y no se corren. Se corrigen las agregadas a
    // mano y las editadas. (Si la fila no tiene ninguna del diseño, manda la mayoría de todas.)
    const delDiseño = f.map((p, i) => (!p.agregada && !p.editada ? i : -1)).filter((i) => i >= 0);
    const referencia = delDiseño.length ? delDiseño.map((i) => caras[i]) : caras;
    const altura = alturaDeLaMayoria(referencia);
    let corregir = false;
    f.forEach((p, i) => {
      if (delDiseño.length && delDiseño.includes(i)) return;
      const dy = r4(altura - caras[i]);
      if (Math.abs(dy) >= MINIMO) corregir = true;
      if (Math.abs(dy) >= MINIMO) { mover.push({ pieza: p, mover: [0, dy, 0] }); maximo = Math.max(maximo, Math.abs(dy)); }
    });
    if (corregir) conDesnivel += 1;
  });
  return { mover, filas: filas.length, conDesnivel, maximo: r4(maximo) };
}

/**
 * Todo junto (lo que hace el botón "Alinear todo"): plomo + nivel por filas. Los dos corrimientos de una misma pieza
 * se suman en uno (el plomo mueve en x o z, el nivel en y: no se pisan).
 */
export function alinearTodo(piezas = [], catalogo = [], planos = planosDeParedes(piezas), { plomo = true, filas = true } = {}) {
  const p = plomo ? aplomar(piezas, planos) : { mover: [], maximo: 0 };
  const n = filas ? nivelarPorFilas(piezas, catalogo) : { mover: [], filas: 0, conDesnivel: 0, maximo: 0 };
  const porId = new Map();
  // Las que cuelgan de otra que también se corre (el sostén "sost:agr:16:1" de la faja "agr:16") la siguen solas:
  // si además se las corre, quedan corridas el doble.
  const bases = new Set([...p.mover, ...n.mover].map((x) => String(x.pieza.id).split('~')[0]));
  const cuelga = (id) => [...bases].some((b) => b !== id.split('~')[0] && id.includes(`:${b}:`));
  [...p.mover, ...n.mover].filter((x) => !cuelga(String(x.pieza.id))).forEach(({ pieza, mover }) => {
    const antes = porId.get(pieza.id);
    porId.set(pieza.id, { pieza, mover: antes ? antes.mover.map((v, i) => r4(v + mover[i])) : mover });
  });
  const movidas = [...porId.values()];
  const cuantas = (lista) => lista.filter((x) => porId.has(x.pieza.id)).length;
  return { mover: movidas, plomo: { piezas: cuantas(p.mover), maximo: p.maximo },
    nivel: { piezas: cuantas(n.mover), filas: n.filas, conDesnivel: n.conDesnivel, maximo: n.maximo } };
}
