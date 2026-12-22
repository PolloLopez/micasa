// ==========================================================
// Partes de la obra (v1.190): qué es una pieza agregada a mano, en dos pasos
// ----------------------------------------------------------
// Leandro (21/12): "en 'Qué pieza es (agregada a mano)' me falta contramarco
// de ventana y creo que se podría unificar enormemente con el mismo criterio que
// el armado de los distintos caños y perfiles, como de las aberturas".
// Como un perfil (primero la forma, después las medidas), una pieza se elige:
//   1. la PARTE de la obra (Pared, Contramarco de abertura, Piso, Piso 2, Techo,
//      Escalera);
//   2. la PIEZA dentro de esa parte (Columna, Jamba, Correa…);
//   3. y DÓNDE, solo si hace falta: la pared, o la abertura del contramarco.
// El tipo de pieza sigue siendo el de siempre (jamba, dintel…): el presupuesto,
// las uniones y el 3D no cambian. Funciones puras.
// ==========================================================

import { LADOS } from './constantes.js';
import { geometriaLados } from './geometria.js';
import { inicioAbertura } from './validacion.js';

/**
 * donde: 'pared' (se elige la pared), 'abertura' (se elige la abertura: va en su pared) o el grupo fijo de la parte.
 * nombres: cómo se llama cada pieza ADENTRO de la parte (si no, el de NOMBRE_TIPO_PIEZA).
 * grupoDe: la pieza que la app pone en otro grupo que el de su parte (así se ve y se elige igual que las de la app).
 */
export const PARTES = [
  { clave: 'pared', nombre: 'Pared', donde: 'pared',
    tipos: ['columna', 'horizontal', 'solera', 'montante', 'sosten', 'riostra', 'jabalcon', 'diagonal'] },
  { clave: 'contramarco', nombre: 'Contramarco de abertura', donde: 'abertura',
    tipos: ['jamba', 'dintel', 'alfeizar', 'travesano'],
    nombres: { jamba: 'Jamba (costado)', dintel: 'Dintel (arriba)', alfeizar: 'Antepecho (abajo)', travesano: 'Travesaño hasta la columna' } },
  { clave: 'piso', nombre: 'Piso (planta baja)', donde: 'piso', tipos: ['marco-piso', 'piso', 'transv-piso'] },
  { clave: 'piso2', nombre: 'Piso 2 y entrepiso', donde: 'piso2',
    tipos: ['marco-piso2', 'piso2', 'transv-piso2', 'viga-cierre', 'viga-apoyo', 'columna-entrepiso'],
    grupoDe: { 'columna-entrepiso': 'interior' } }, // como las arma la app: la columna del entrepiso va en 'interior'
  { clave: 'techo', nombre: 'Techo', donde: 'techo', tipos: ['viga-techo', 'correa-techo', 'borde-techo'] },
  { clave: 'escalera', nombre: 'Escalera', donde: 'escalera', tipos: ['zanca', 'apoyo-escalon', 'tope-escalera'],
    grupoDe: { 'tope-escalera': 'piso' } }, // el tope va soldado al piso (así lo arma la app)
];

/** La parte de un tipo de pieza (o null si no es de ninguna: grada, montaje…). */
export const parteDeTipo = (tipo) => PARTES.find((p) => p.tipos.includes(tipo)) ?? null;

/** La parte de una agregada: por su tipo; una columna "del entrepiso" o una jamba sin pared siguen su tipo. */
export const parteDeAgregada = (a) => parteDeTipo(a?.tipo);

/** El nombre de una abertura como en Paredes: "#3 Ventana “cocina patio”". */
export function nombreDeAbertura(op, aberturas) {
  const numero = aberturas.indexOf(op) + 1;
  const tipo = op.tipo === 'puerta' ? 'Puerta' : 'Ventana';
  return `#${numero} ${tipo}${op.etiqueta?.trim() ? ` “${op.etiqueta.trim()}”` : ''}`;
}

/**
 * La abertura de un contramarco: la que tiene anotada (agregada.abertura) o, si no, la más cerca en su pared (las
 * piezas de antes no la anotaban). null si su pared no tiene aberturas.
 */
export function aberturaDeLaPieza(agregada, aberturas, params) {
  const anotada = aberturas.find((op) => op.id === agregada.abertura);
  if (anotada) return anotada;
  const lado = agregada.grupos?.find((g) => LADOS.includes(g));
  const geo = lado ? geometriaLados(params)[lado] : null;
  if (!geo) return null;
  // Distancia del medio de la pieza al medio del vano, a lo largo de la pared.
  const medio = agregada.desde.map((v, i) => (v + agregada.hasta[i]) / 2);
  const d = (medio[0] - geo.p1[0]) * geo.direccion[0] + (medio[2] - geo.p1[1]) * geo.direccion[1];
  const deLaPared = aberturas.filter((op) => op.lado === lado);
  const distancia = (op) => Math.abs(inicioAbertura(op, params) + op.ancho / 2 - d) - op.ancho / 2;
  return deLaPared.sort((x, y) => distancia(x) - distancia(y))[0] ?? null;
}

/**
 * Los cambios de una agregada al elegir otra parte, pieza o dónde.
 * @param agregada la pieza guardada
 * @param eleccion { parte?, tipo?, lado?, abertura? (id) }  lo que se eligió
 * @returns { tipo, grupos, abertura? }  (abertura: undefined = se borra)
 */
export function cambiosDeParte(agregada, eleccion, aberturas = [], params = {}) {
  const parte = PARTES.find((p) => p.clave === eleccion.parte) ?? parteDeAgregada(agregada) ?? PARTES[0];
  const tipo = eleccion.tipo && parte.tipos.includes(eleccion.tipo) ? eleccion.tipo
    : parte.tipos.includes(agregada.tipo) ? agregada.tipo : parte.tipos[0];
  const ladoActual = agregada.grupos?.find((g) => LADOS.includes(g));
  if (parte.donde === 'pared') {
    return { tipo, grupos: [eleccion.lado ?? ladoActual ?? LADOS[0]], abertura: undefined };
  }
  if (parte.donde === 'abertura') {
    const op = aberturas.find((x) => x.id === eleccion.abertura) ?? aberturaDeLaPieza(agregada, aberturas, params) ?? aberturas[0];
    if (!op) return { tipo, grupos: [ladoActual ?? LADOS[0]], abertura: undefined };
    return { tipo, grupos: [op.lado], abertura: op.id };
  }
  return { tipo, grupos: [parte.grupoDe?.[tipo] ?? parte.donde], abertura: undefined };
}

// ---------- v1.191: "＋ Pieza (2 puntos)" (ver componentes/PiezaNueva.jsx) ----------

/** Lo que se elige de entrada: un jabalcón en la pared de los puntos, con el perfil de los jabalcones (como antes). */
export const PIEZA_NUEVA_INICIAL = { parte: 'pared', tipo: 'jabalcon', lado: '', abertura: null, perfil: null, perfilNuevo: null };

/** Los grupos y la abertura de la pieza según lo elegido (null = la pared en la que caen los dos puntos). */
export function dondeDeLaPiezaNueva(eleccion, aberturas) {
  const parte = PARTES.find((p) => p.clave === eleccion.parte);
  if (!parte) return { grupos: null };
  if (parte.donde === 'pared') return { grupos: eleccion.lado ? [eleccion.lado] : null };
  if (parte.donde === 'abertura') {
    const op = aberturas.find((x) => x.id === eleccion.abertura) ?? aberturas[0];
    return op ? { grupos: [op.lado], abertura: op.id } : { grupos: null };
  }
  return { grupos: [parte.grupoDe?.[eleccion.tipo] ?? parte.donde] };
}

