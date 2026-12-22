// ==========================================================
// CARPINTERÍA DE LAS ABERTURAS (v1.187)
// ----------------------------------------------------------
// Pedido de Leandro (21/12): "las aberturas ya son parte de la estructura y en
// el 3D son vidrios prácticamente. Hay ventanas de dos hojas, cuatro hojas,
// repartidas en 6 bloques con algunas que abren horizontal al estilo
// tragaluz, otras con bisagras, otras corredizas. Algunas con paño fijo. Al
// crearla debo ingresar cantidad de hojas, paño fijo, ciega, vidrio repartido
// (con medidas para el dibujo) y combinaciones".
//
// Cómo se guarda (abertura.carpinteria): una grilla de FILAS (de abajo hacia
// arriba) y, en cada fila, sus BLOQUES (de izquierda a derecha, vista desde
// afuera). Cada bloque:
//   tipo   'fijo' (paño fijo) | 'corrediza' | 'batiente' (con bisagras) |
//          'proyectante' (tragaluz: abre hacia afuera, bisagra arriba) |
//          'banderola' (bisagra abajo) | 'ciega' (sin vidrio)
//   hojas  1 a 6 (corrediza o batiente)
//   abre   batiente de 1 hoja: 'izquierda' | 'derecha' (de qué lado van las bisagras)
//   vidrio { columnas, filas }: vidrio repartido en cada hoja (1 × 1 = entero)
// Las medidas (alto de cada fila, ancho de cada bloque) en metros; 0 = se
// reparte lo que sobra en partes iguales.
// ==========================================================

export const TIPOS_BLOQUE = [
  ['fijo', 'Paño fijo'],
  ['corrediza', 'Corrediza'],
  ['batiente', 'De abrir (con bisagras)'],
  ['proyectante', 'Tragaluz / proyectante (bisagra arriba)'],
  ['banderola', 'Banderola (bisagra abajo)'],
  ['ciega', 'Ciega (sin vidrio)'],
];
const TIPOS = new Set(TIPOS_BLOQUE.map(([t]) => t));
export const MARCO = 0.05; // m: el marco perimetral de la carpintería
export const PARANTE = 0.04; // m: el perfil entre bloques
export const PERFIL_HOJA = 0.035; // m: el marco de cada hoja
export const VARILLA = 0.015; // m: los repartidores del vidrio

const r4 = (v) => Number(v.toFixed(4));
const entero = (v, min, max, def) => (Number.isInteger(v) && v >= min && v <= max ? v : def);

/** Un bloque con todo lo que le falta. */
export function bloque(b = {}) {
  const tipo = TIPOS.has(b.tipo) ? b.tipo : 'fijo';
  return {
    ancho: Number.isFinite(b.ancho) && b.ancho >= 0 ? b.ancho : 0,
    tipo,
    hojas: ['corrediza', 'batiente'].includes(tipo) ? entero(b.hojas, 1, 6, tipo === 'corrediza' ? 2 : 1) : 1,
    abre: b.abre === 'izquierda' ? 'izquierda' : 'derecha',
    vidrio: { columnas: entero(b.vidrio?.columnas, 1, 12, 1), filas: entero(b.vidrio?.filas, 1, 12, 1) },
  };
}

/** Lo guardado, completo y válido (lo viejo, sin carpintería: la de fábrica según sea puerta o ventana). */
export function completarCarpinteria(carp, tipoAbertura = 'ventana') {
  const filas = Array.isArray(carp?.filas) && carp.filas.length ? carp.filas : carpinteriaDeFabrica(tipoAbertura).filas;
  return {
    filas: filas.slice(0, 6).map((f) => ({
      alto: Number.isFinite(f?.alto) && f.alto >= 0 ? f.alto : 0,
      bloques: (Array.isArray(f?.bloques) && f.bloques.length ? f.bloques : [{}]).slice(0, 8).map(bloque),
    })),
    color: typeof carp?.color === 'string' && /^#[0-9a-f]{6}$/i.test(carp.color) ? carp.color : '#3f3f46',
  };
}

/** La de fábrica: una ventana corrediza de 2 hojas; una puerta, de abrir y ciega. */
export function carpinteriaDeFabrica(tipoAbertura = 'ventana') {
  return tipoAbertura === 'puerta'
    ? { filas: [{ alto: 0, bloques: [{ tipo: 'ciega' }] }] }
    : { filas: [{ alto: 0, bloques: [{ tipo: 'corrediza', hojas: 2 }] }] };
}

/** Las combinaciones de siempre, para arrancar de un toque. */
export const MODELOS = [
  ['fijo', 'Paño fijo', { filas: [{ alto: 0, bloques: [{ tipo: 'fijo' }] }] }],
  ['corrediza2', 'Corrediza de 2 hojas', { filas: [{ alto: 0, bloques: [{ tipo: 'corrediza', hojas: 2 }] }] }],
  ['corrediza4', 'Corrediza de 4 hojas', { filas: [{ alto: 0, bloques: [{ tipo: 'corrediza', hojas: 4 }] }] }],
  ['batiente1', 'De abrir, 1 hoja', { filas: [{ alto: 0, bloques: [{ tipo: 'batiente', hojas: 1 }] }] }],
  ['batiente2', 'De abrir, 2 hojas', { filas: [{ alto: 0, bloques: [{ tipo: 'batiente', hojas: 2 }] }] }],
  ['tragaluz', 'Tragaluz (proyectante)', { filas: [{ alto: 0, bloques: [{ tipo: 'proyectante' }] }] }],
  ['seis', '6 bloques: 3 tragaluces arriba y 3 fijos abajo', { filas: [
    { alto: 0, bloques: [{ tipo: 'fijo' }, { tipo: 'fijo' }, { tipo: 'fijo' }] },
    { alto: 0, bloques: [{ tipo: 'proyectante' }, { tipo: 'proyectante' }, { tipo: 'proyectante' }] }] }],
  ['corredizaConFijo', 'Corrediza con paño fijo arriba', { filas: [
    { alto: 0, bloques: [{ tipo: 'corrediza', hojas: 2 }] }, { alto: 0.4, bloques: [{ tipo: 'fijo' }] }] }],
  ['fijoYabrir', 'Paño fijo y una hoja de abrir', { filas: [{ alto: 0, bloques: [{ tipo: 'fijo' }, { tipo: 'batiente', hojas: 1, abre: 'izquierda' }] }] }],
  ['puertaCiega', 'Puerta ciega', { filas: [{ alto: 0, bloques: [{ tipo: 'ciega' }] }] }],
  ['puertaVidrio', 'Puerta con vidrio repartido', { filas: [{ alto: 0, bloques: [{ tipo: 'batiente', hojas: 1, vidrio: { columnas: 1, filas: 3 } }] }] }],
  ['puertaBanderola', 'Puerta con banderola arriba', { filas: [{ alto: 0, bloques: [{ tipo: 'batiente', hojas: 1 }] }, { alto: 0.4, bloques: [{ tipo: 'banderola' }] }] }],
];

/** Repartir `total` entre medidas fijas (> 0) y las que van en 0 (partes iguales de lo que sobra). */
function repartir(medidas, total, entre) {
  const libre = total - entre * (medidas.length - 1);
  const fijas = medidas.filter((m) => m > 0).reduce((a, m) => a + m, 0);
  const sueltas = medidas.filter((m) => !(m > 0)).length;
  const cadaSuelta = sueltas ? (libre - fijas) / sueltas : 0;
  const tamanos = medidas.map((m) => (m > 0 ? m : cadaSuelta));
  const error = tamanos.some((t) => t < 0.1) || (sueltas === 0 && Math.abs(fijas - libre) > 0.005)
    ? `Las medidas no entran: suman ${fijas.toFixed(2).replace('.', ',')} m y hay ${libre.toFixed(2).replace('.', ',')} m (dejá alguna en 0 para que se reparta)` : null;
  // Sin ninguna en 0 y si sobra o falta un poco, la última se ajusta.
  if (!sueltas && !error) tamanos[tamanos.length - 1] += libre - fijas;
  return { tamanos, error };
}

/**
 * Dónde va cada cosa, en metros, dentro del hueco (x desde la izquierda vista desde afuera, y desde abajo).
 * @returns { bloques: [{ x0, x1, y0, y1, tipo, hojas: [{ x0, x1, y0, y1, adelante, vidrios: [[x0,y0,x1,y1]…] }], ... }],
 *            parantes: [[x0,y0,x1,y1]…] (los perfiles entre bloques), error }
 */
export function armarCarpinteria(carp, ancho, alto) {
  const c = completarCarpinteria(carp);
  const dentro = { x0: MARCO, y0: MARCO, x1: ancho - MARCO, y1: alto - MARCO };
  const altos = repartir(c.filas.map((f) => f.alto), dentro.y1 - dentro.y0, PARANTE);
  const bloques = [];
  const parantes = [];
  let error = altos.error;
  let y = dentro.y0;
  c.filas.forEach((f, i) => {
    const h = altos.tamanos[i];
    if (i > 0) parantes.push([dentro.x0, y - PARANTE, dentro.x1, y]);
    const anchos = repartir(f.bloques.map((b) => b.ancho), dentro.x1 - dentro.x0, PARANTE);
    error = error ?? anchos.error;
    let x = dentro.x0;
    f.bloques.forEach((b, j) => {
      const w = anchos.tamanos[j];
      if (j > 0) parantes.push([x - PARANTE, y, x, y + h]);
      bloques.push({ ...b, fila: i, columna: j, x0: r4(x), x1: r4(x + w), y0: r4(y), y1: r4(y + h), hojasDibujo: hojasDe(b, x, x + w, y, y + h) });
      x += w + PARANTE;
    });
    y += h + PARANTE;
  });
  return { bloques, parantes: parantes.map((p) => p.map(r4)), color: c.color, error };
}

/** Las hojas de un bloque (una corrediza: solapadas 5 cm, alternando adelante y atrás) y su vidrio repartido. */
function hojasDe(b, x0, x1, y0, y1) {
  const n = b.hojas;
  const solape = b.tipo === 'corrediza' && n > 1 ? 0.05 : 0;
  const w = (x1 - x0 + solape * (n - 1)) / n;
  return Array.from({ length: n }, (_, k) => {
    const hx0 = x0 + k * (w - solape);
    const hx1 = hx0 + w;
    const marco = b.tipo === 'fijo' ? 0 : PERFIL_HOJA; // un paño fijo no tiene hoja: el vidrio va al marco
    const v = { x0: hx0 + marco, x1: hx1 - marco, y0: y0 + marco, y1: y1 - marco };
    const vidrios = [];
    const { columnas, filas } = b.vidrio;
    const vw = (v.x1 - v.x0 - VARILLA * (columnas - 1)) / columnas;
    const vh = (v.y1 - v.y0 - VARILLA * (filas - 1)) / filas;
    for (let i = 0; i < columnas; i++) {
      for (let j = 0; j < filas; j++) {
        const a = v.x0 + i * (vw + VARILLA);
        const bb = v.y0 + j * (vh + VARILLA);
        vidrios.push([r4(a), r4(bb), r4(a + vw), r4(bb + vh)]);
      }
    }
    return { x0: r4(hx0), x1: r4(hx1), y0: r4(y0), y1: r4(y1), adelante: b.tipo === 'corrediza' ? k % 2 === 1 : true, marco, vidrios };
  });
}

/** En palabras: "Corrediza de 2 hojas + paño fijo arriba", para la lista y los planos. */
export function describirCarpinteria(carp, tipoAbertura = 'ventana') {
  const c = completarCarpinteria(carp, tipoAbertura);
  const nombre = (b) => {
    const base = { fijo: 'paño fijo', corrediza: 'corrediza', batiente: 'de abrir', proyectante: 'tragaluz', banderola: 'banderola', ciega: 'ciega' }[b.tipo];
    const hojas = ['corrediza', 'batiente'].includes(b.tipo) ? ` de ${b.hojas} hoja${b.hojas === 1 ? '' : 's'}` : '';
    const vidrio = b.tipo !== 'ciega' && (b.vidrio.columnas > 1 || b.vidrio.filas > 1) ? ` (vidrio repartido ${b.vidrio.columnas}×${b.vidrio.filas})` : '';
    return `${base}${hojas}${vidrio}`;
  };
  const filas = c.filas.map((f) => f.bloques.map(nombre).join(' + '));
  const texto = filas.length === 1 ? filas[0] : filas.map((t, i) => `${i === 0 ? 'abajo' : i === filas.length - 1 ? 'arriba' : `fila ${i + 1}`}: ${t}`).join(' · ');
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

/** Cuántas hojas que abren y cuántos m² de vidrio (para el presupuesto del carpintero, orientativo). */
export function resumenCarpinteria(carp, ancho, alto, tipoAbertura = 'ventana') {
  const { bloques } = armarCarpinteria(completarCarpinteria(carp, tipoAbertura), ancho, alto);
  const hojas = bloques.filter((b) => !['fijo', 'ciega'].includes(b.tipo)).reduce((a, b) => a + b.hojasDibujo.length, 0);
  const vidrio = bloques.filter((b) => b.tipo !== 'ciega').reduce((a, b) => a + b.hojasDibujo.reduce((s, h) => s + h.vidrios.reduce((t, [x0, y0, x1, y1]) => t + (x1 - x0) * (y1 - y0), 0), 0), 0);
  return { hojas, m2Vidrio: r4(vidrio), bloques: bloques.length };
}
