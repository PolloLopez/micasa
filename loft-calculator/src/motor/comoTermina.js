// ==========================================================
// CÓMO TERMINA CADA PUNTA (v1.110)
// ----------------------------------------------------------
// Pedido de Leandro (2/12): "no es tan intuitivo los cortes y uniones de
// perfiles… hay muchos símbolos. Necesito: finaliza del lado exterior del
// otro perfil. Sencillo. O se une a la mitad del otro perfil que cruza".
//
// Hasta la v1.109 había dos formas distintas de decir lo mismo:
//   - piezas de la app: cada cruce con "se corta / pasa entera / va debajo"
//     (y una lista de 7 opciones);
//   - piezas agregadas a mano: "cara de adentro / eje / cara de afuera".
// Ahora las dos se ven igual, POR PUNTA, con tres opciones en palabras:
//   'afuera'  llega al lado de afuera de la otra  (+ media medida de la otra)
//   'eje'     llega a la mitad de la otra         (0: eje a eje)
//   'cara'    se corta en el lado de adentro      (− media medida − la luz)
// (más 'debajo' / 'arriba' si se eligió que no se toquen).
//
// Este archivo solo LEE: arma lo que muestra el panel y traduce la opción
// elegida a lo que se guarda (crucesElegidos o puntasAgregadas).
// ==========================================================

import { medidaVista } from './uniones.js';
import { idBase } from './crucesElegidos.js';
import { puntasDeLaPieza } from './puntasAgregadas.js';

/** Las tres opciones, en el orden que se muestran (texto corto y texto con la otra pieza). */
export const OPCIONES_PUNTA = [
  ['afuera', 'Llega al lado de afuera de la otra'],
  ['eje', 'Llega a la mitad de la otra'],
  ['cara', 'Se corta en el lado de adentro de la otra'],
];

/** Lo que pasó en el cruce (lo anota aplicarUniones) → la opción de la punta. */
const MODO_DE_RESULTADO = { 'se corta': 'cara', entera: 'afuera', mitad: 'eje', debajo: 'debajo', arriba: 'arriba' };

/** Cuánto cambia la punta respecto del eje de la otra (m): + se alarga, − se acorta. */
export function cambioDeLaPunta(modo, medidaOtra, luz = 0) {
  if (modo === 'afuera') return medidaOtra / 2;
  if (modo === 'cara') return -(medidaOtra / 2 + luz);
  return 0;
}

/**
 * Las dos puntas de una pieza: con qué choca cada una y cómo termina.
 * @param pieza     la pieza tocada (o uno de sus tramos: se mira la pieza entera)
 * @param estructura la estructura (crucesDePiezas) y las piezas (para buscar la otra)
 * @param params    crucesElegidos, puntasAgregadas, uniones.luz
 * @returns {{ desde, hasta }} cada una null (no toca otra) o
 *          { otra, modo, cambio, medidaOtra, aMano, clave? }
 */
export function comoTerminaCadaPunta(pieza, { cruces = {}, piezas = [] }, params = {}, catalogo = []) {
  const luz = params.uniones?.luz ?? 0;
  const armar = (otra, modo, aMano, clave) => {
    const medidaOtra = medidaVista(otra, catalogo);
    return { otra, modo, aMano, clave, medidaOtra, luz, cambio: cambioDeLaPunta(modo, medidaOtra, luz) };
  };

  // Piezas agregadas a mano: no entran en las uniones, tienen su propia elección por punta.
  if (pieza.agregada) {
    // v1.111: si la cortaron en un cruce, las puntas son las de la pieza entera.
    const entera = pieza.agregadaEntera ? { ...pieza, id: idBase(pieza.id), ...pieza.agregadaEntera } : pieza;
    const puntas = puntasDeLaPieza(entera, piezas, params.puntasAgregadas);
    const elegidas = params.puntasAgregadas?.[idBase(pieza.id)] ?? {};
    return Object.fromEntries(['desde', 'hasta'].map((punta) => {
      const p = puntas[punta];
      return [punta, p ? armar(p.otra, p.modo, Boolean(elegidas[punta])) : null];
    }));
  }

  // Piezas de la app: los cruces que caen en sus puntas (medidos desde el eje original).
  const base = idBase(pieza.id);
  const lista = cruces[base] ?? [];
  const largoEje = pieza.largoEje ?? pieza.largo;
  const porId = new Map(piezas.map((p) => [idBase(p.id), p]));
  const enPunta = (punta) => {
    const candidatos = lista.map((c) => ({ c, otra: porId.get(c.otra) })).filter(({ c, otra }) => {
      if (!otra) return false;
      const margen = medidaVista(otra, catalogo) / 2 + 0.02;
      return punta === 'desde' ? c.en <= margen : c.en >= largoEje - margen;
    });
    // La más cercana a la punta manda en lo que se muestra; en una esquina hay dos (o más) y lo elegido va para todas.
    candidatos.sort((a, b) => (punta === 'desde' ? a.c.en - b.c.en : b.c.en - a.c.en));
    if (!candidatos.length) return null;
    const { c, otra } = candidatos[0];
    const aMano = candidatos.some(({ c: x }) => Boolean(params.crucesElegidos?.[x.clave]?.forma));
    const modos = new Set(candidatos.map(({ c: x }) => MODO_DE_RESULTADO[x.resultado] ?? 'eje'));
    return {
      ...armar(otra, MODO_DE_RESULTADO[c.resultado] ?? 'eje', aMano, c.clave),
      claves: candidatos.map(({ c: x }) => x.clave),
      otras: candidatos.map(({ otra: o }) => o),
      distintas: modos.size > 1, // en la esquina, una termina distinto que la otra
    };
  };
  return { desde: enPunta('desde'), hasta: enPunta('hasta') };
}

/** Los cruces que NO están en las puntas (los del medio de la pieza). */
export function crucesDelMedio(pieza, cruces = {}, puntas = {}) {
  const enPuntas = new Set([...(puntas.desde?.claves ?? []), ...(puntas.hasta?.claves ?? [])]);
  return (cruces[idBase(pieza.id)] ?? []).filter((c) => !enPuntas.has(c.clave));
}

/**
 * Lo que se guarda en crucesElegidos para la opción elegida en la punta de una pieza de la app.
 * null = volver a la regla general.
 */
export function eleccionDeCruce(modo, pieza, otra) {
  if (modo === null) return {};
  if (modo === 'afuera') return { forma: 'corta', entera: idBase(pieza.id) };
  if (modo === 'cara') return { forma: 'corta', entera: idBase(otra.id) };
  // v1.118 (Leandro: "también debería darme la posibilidad de 'pasa por arriba de…'"): sin cortar, apoyada encima de la
  // otra (la otra queda abajo y esta sube hasta tocarla).
  if (modo === 'arriba') return { forma: 'debajo', abajo: idBase(otra.id), mueve: idBase(pieza.id) };
  return { forma: 'eje' };
}

/** Los cambios de crucesElegidos para una punta: lo mismo en cada cruce de esa punta (en una esquina, dos). */
export function cambiosDeLaPunta(modo, pieza, info) {
  const claves = info.claves ?? [info.clave];
  const otras = info.otras ?? [info.otra];
  return Object.fromEntries(claves.map((clave, i) => [clave, eleccionDeCruce(modo, pieza, otras[i])]));
}

/**
 * v1.121 (Leandro: "al seleccionar Correa de techo debería darme la opción: Va apoyada sobre: Viga de techo"): las piezas
 * horizontales que cruza una horizontal, agrupadas por tipo, y en cuántos de esos cruces va apoyada encima.
 * @returns [{ tipo, cruces: [{ clave, otra }], apoyada: n }] (solo entre dos horizontales que se cruzan)
 */
export function apoyosPosibles(pieza, cruces = {}, piezas = [], elegidos = {}, horizontal = () => true) {
  if (!horizontal(pieza)) return [];
  const base = idBase(pieza.id);
  const porId = new Map(piezas.map((p) => [idBase(p.id), p]));
  const grupos = new Map();
  (cruces[base] ?? []).forEach((c) => {
    const otra = porId.get(c.otra);
    if (!otra || !horizontal(otra)) return;
    const g = grupos.get(otra.tipo) ?? { tipo: otra.tipo, cruces: [], apoyada: 0 };
    g.cruces.push({ clave: c.clave, otra });
    const e = elegidos[c.clave];
    if (c.resultado === 'arriba' || (e?.forma === 'debajo' && e.abajo === c.otra)) g.apoyada += 1;
    grupos.set(otra.tipo, g);
  });
  return [...grupos.values()];
}
