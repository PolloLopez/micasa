/**
 * v1.163 (Leandro: "el antepecho, ¿se mide desde el interior o el exterior del borde de piso? … Las ventanas están
 * medidas desde la cara inferior del borde de piso (para calcular revestimiento)").
 *
 * Hasta acá el antepecho de una ventana se contaba desde el EJE del borde de piso (la línea del medio del perfil, que
 * es la "elevación" del proyecto). En la obra se mide con el metro desde una CARA del perfil: la de abajo (donde
 * arranca el revestimiento) o la de arriba. La diferencia es medio perfil (4 cm en un caño de 80 mm).
 *
 * Lo que se guarda es SIEMPRE el número que escribió Leandro (no se toca). La app lo "traduce" al eje solo para
 * armar la obra (3D, piezas, paneles, planos): así cambiar la referencia no reescribe sus medidas.
 */

/** Desde dónde se mide el antepecho: [valor, texto]. 'eje' es como fue siempre (proyectos viejos). */
export const REFERENCIAS_ANTEPECHO = [
  ['abajo', 'La cara de abajo del borde de piso (donde arranca el revestimiento)'],
  ['eje', 'El eje del borde de piso (el medio del perfil)'],
  ['arriba', 'La cara de arriba del borde de piso'],
];

/**
 * Cuánto hay que sumarle a la medida escrita para que quede contada desde el eje.
 * @param referencia 'abajo' | 'eje' | 'arriba' (otra cosa = 'eje')
 * @param altoBorde  alto del perfil del borde de piso (m)
 * @returns m (negativo si la medida arranca más abajo que el eje)
 */
export function corrimientoAntepecho(referencia, altoBorde) {
  const mitad = (altoBorde > 0 ? altoBorde : 0) / 2;
  if (referencia === 'abajo') return -mitad;
  if (referencia === 'arriba') return mitad;
  return 0;
}

/**
 * Las aberturas tal como las usa la obra (antepecho contado desde el eje). Las puertas no cambian: van al piso.
 * Cada abertura traducida lleva `cruda` (la abertura tal cual se guardó), para editarla o copiarla sin traducir dos veces.
 * Con referencia 'eje' devuelve la misma lista (no hay nada que traducir).
 */
export function aberturasParaLaObra(aberturas = [], referencia = 'eje', altoBorde = 0) {
  const corrimiento = corrimientoAntepecho(referencia, altoBorde);
  if (!corrimiento) return aberturas;
  const r4 = (v) => Math.round(v * 10000) / 10000;
  return aberturas.map((op) => (op.tipo === 'puerta' ? op
    : { ...op, alturaAntepecho: r4((op.alturaAntepecho ?? 0) + corrimiento), antepechoMedido: op.alturaAntepecho ?? 0, cruda: op }));
}

/** La abertura tal como se guardó (si vino traducida, la original). */
export const aberturaCruda = (op) => op?.cruda ?? op;
