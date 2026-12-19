/**
 * v1.183.6 (Leandro: "necesito que la cara de arriba quede a 2385 mm de la cara superior del piso de planta baja, y
 * poder nivelar los transversales, la estructura y los bordes del piso 2 con esa altura: hoy los perfiles quedan por
 * encima"; elegido: "hierro a hierro" y "todo al ras de los bordes, la madera encima").
 *
 * Mide HIERRO A HIERRO: de la cara de arriba del borde de planta baja a la cara de arriba del borde del piso 2.
 * Nivelar deja a esa altura la cara de arriba de los bordes, vigas de cierre, estructura (tirantes de hierro) y
 * transversales del piso 2, de la app y agregados a mano. Los tirantes de madera apoyados van encima (no se tocan).
 *   1. "Altura del piso 2" pasa a la que deja los bordes a esa medida (es la medida de Estructura: la pide Leandro).
 *   2. El piso 2 queda "al ras" (sus perfiles con la cara de arriba en la de los bordes).
 *   3. Lo que estaba corrido a mano de alto se lleva justo a esa cara (se corrige el "Subir" de su edición).
 * Solo cambia alturas: los largos y el presupuesto quedan igual.
 */
import { generarEstructura, listarPiezas } from './estructura.js';
import { medidaAlto, completarUniones } from './uniones.js';
import { EDICION_VACIA, esEdicionVacia } from './edicionPiezas.js';
import { ALTURA_PISO_2 } from './constantes.js';

// Lo que es "piso 2" para nivelar (los tirantes de madera no: van apoyados encima).
const TIPOS_PISO_2 = ['marco-piso2', 'viga-cierre', 'viga-apoyo', 'transv-piso2', 'piso2'];
const VENTANA = 0.12; // m: lo que está hasta 12 cm arriba o abajo de los bordes se considera del piso 2
const base = (id) => String(id).split('~')[0];
const r4 = (v) => Number(v.toFixed(4));
const yMedio = (p) => (p.desde[1] + p.hasta[1]) / 2;
const esHorizontal = (p) => Math.abs(p.desde[1] - p.hasta[1]) < 0.005;

/** De la cara de arriba del borde de planta baja a la cara de arriba de los bordes del piso 2 (los de ahora), o null. */
export function alturaHierroAHierro(piezas, catalogo, params) {
  const arribaPB = params.elevacion + medidaAlto({ tipo: 'marco-piso' }, catalogo) / 2;
  const bordes2 = piezas.filter((p) => ['marco-piso2', 'viga-cierre'].includes(p.tipo) && esHorizontal(p));
  if (bordes2.length === 0) return null;
  const arriba = Math.max(...bordes2.map((p) => yMedio(p) + medidaAlto(p, catalogo) / 2));
  return r4(arriba - arribaPB);
}

/** ¿Es una pieza del piso 2 para nivelar? (horizontal, de esos tipos, no de madera, cerca de la altura de los bordes) */
const esDelPiso2 = (p, arriba, catalogo) => esHorizontal(p) && !p.madera
  && (TIPOS_PISO_2.includes(p.tipo) || (String(p.id).startsWith('agr:') && (p.grupos?.includes('piso2') || p.tipo === 'solera')))
  && Math.abs(yMedio(p) + medidaAlto(p, catalogo) / 2 - arriba) <= VENTANA;

/**
 * Los cambios para dejar el piso 2 a `alturaHierro` (hierro a hierro) y todo al ras.
 * @returns {{ cambios: [ruta, valor][], arriba, movidas: { id, tipo, subir }[] } | { error }}
 */
export function nivelarPiso2(params, aberturas, catalogo, alturaHierro) {
  if (!(params.anchoEntrepiso > 0)) return { error: 'No hay piso 2' };
  if (!(alturaHierro > 0.5 && alturaHierro < 6)) return { error: 'Entre 0,5 y 6 m' };
  const arribaPB = params.elevacion + medidaAlto({ tipo: 'marco-piso' }, catalogo) / 2;
  const arriba = arribaPB + alturaHierro; // la cara de arriba del piso 2
  const altoBorde2 = medidaAlto({ tipo: 'marco-piso2' }, catalogo);
  // El entrepiso (y) es el eje de sus bordes: ahí la cara de arriba queda en `arriba`.
  const alturaPiso2 = r4(arriba - altoBorde2 / 2 - params.elevacion);
  const antes = listarPiezas(generarEstructura(params, aberturas, catalogo));
  const arribaAntes = (params.elevacion + (params.alturaPiso2 ?? ALTURA_PISO_2)) + altoBorde2 / 2;
  // Las del piso 2 de ahora (para no perder las que estaban corridas): sus ids.
  const ids = new Set(antes.filter((p) => esDelPiso2(p, arribaAntes, catalogo) || esDelPiso2(p, arribaAntes + 0.06, catalogo)).map((p) => base(p.id)));
  const u = completarUniones(params.uniones);
  const uniones = { ...params.uniones, ras: { ...u.ras, piso2: 'ras' } };
  // Paso 1 y 2: la altura nueva y al ras; a las del piso 2 de la app se les saca el "Subir" (se recalcula abajo).
  const editadas = { ...(params.piezasEditadas ?? {}) };
  ids.forEach((id) => {
    if (!editadas[id] || id.startsWith('agr:')) return;
    editadas[id] = { ...EDICION_VACIA, ...editadas[id], moverY: 0 };
  });
  const prueba = { ...params, alturaPiso2, uniones, piezasEditadas: editadas };
  const despues = listarPiezas(generarEstructura(prueba, aberturas, catalogo));
  // Paso 3: cada una, justo con su cara de arriba en `arriba`.
  const movidas = [];
  const yaVista = new Set();
  despues.forEach((p) => {
    const id = base(p.id);
    if (!ids.has(id) || yaVista.has(id) || !esHorizontal(p) || p.madera) return;
    yaVista.add(id);
    const subir = r4(arriba - (yMedio(p) + medidaAlto(p, catalogo) / 2));
    if (Math.abs(subir) < 0.0005) return;
    const e = { ...EDICION_VACIA, ...(editadas[id] ?? {}) };
    editadas[id] = { ...e, moverY: r4((e.moverY ?? 0) + subir) };
    movidas.push({ id, tipo: p.tipo, subir });
  });
  // Las fajas de las paredes que estaban a la altura de los bordes no se tocan (son medidas de Estructura): se avisan.
  const fajas = [...new Set(despues.filter((p) => p.tipo === 'horizontal' && esHorizontal(p)
    && Math.abs(yMedio(p) + medidaAlto(p, catalogo) / 2 - arribaAntes) < 0.006).map((p) => base(p.id)))];
  Object.keys(editadas).forEach((id) => { if (esEdicionVacia({ ...EDICION_VACIA, ...editadas[id] })) delete editadas[id]; });
  return {
    cambios: [['alturaPiso2', alturaPiso2], ['uniones', uniones], ['piezasEditadas', editadas]],
    arriba: r4(arriba), alturaPiso2, movidas, cuantas: ids.size, fajas,
  };
}
