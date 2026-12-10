/**
 * v1.165 (Leandro: "el piso del segundo piso me quedó de madera con tirantes y será igual que el de abajo").
 *
 * "Igual que la planta baja": el piso 2 se arma con lo mismo que el de abajo, de un toque:
 *   - tirantes (hierro o madera), separación de tirantes y de transversales, cubierta (OSB/fenólico) y su espesor;
 *   - cómo se arma (Estructura → Uniones del piso): qué queda entero, a qué altura (al ras / eje) y borde con tirantes;
 *   - el perfil de sus tirantes y transversales (renglones de la lista de compras).
 * No toca lo que es solo del piso 2: si lleva entrepiso, su altura, dónde apoya, sus columnas.
 */
import { INSUMO } from './constantes.js';
import { completarUniones } from './uniones.js';

/** Los campos de params que son "del piso": [el de la planta baja, el del piso 2]. */
export const PARES_DE_PISO = [
  ['tirantesPiso', 'tirantesPiso2'],
  ['separacionPiso', 'separacionPiso2'],
  ['separacionTransversalesPiso', 'separacionTransversalesPiso2'],
  ['cubiertaPiso', 'cubiertaPiso2'],
  ['espesorFenolicoPiso', 'espesorFenolicoPiso2'],
];
/** Lo mismo en el catálogo: el renglón de la planta baja y el del piso 2 (qué perfil). */
export const PARES_DE_PERFIL = [[INSUMO.PISO, INSUMO.PISO_2], [INSUMO.TRANSVERSAL_PISO, INSUMO.TRANSVERSAL_PISO_2]];

/**
 * Los cambios para dejar el piso 2 igual al de abajo.
 * @returns { params: [[ruta, valor]], perfiles: [[idInsumo, { perfilId, perfil }]], distintos (cuántas cosas cambian) }
 */
export function piso2IgualAlDeAbajo(params, catalogo = []) {
  const cambios = PARES_DE_PISO.filter(([abajo, arriba]) => params[abajo] !== undefined && params[abajo] !== params[arriba])
    .map(([abajo, arriba]) => [arriba, params[abajo]]);
  const u = completarUniones(params.uniones);
  const deUniones = [
    ['uniones.enteras.tirantesTransversales2', u.enteras.tirantesTransversales],
    ['uniones.enteras.bordesTirantes2', u.enteras.bordesTirantes],
  ].filter(([ruta, valor]) => u.enteras[ruta.split('.').pop()] !== valor);
  const ras = u.ras.piso2 !== u.ras.piso ? [['uniones.ras', { ...u.ras, piso2: u.ras.piso }]] : [];
  const porId = new Map(catalogo.map((i) => [i.id, i]));
  const perfiles = PARES_DE_PERFIL.map(([abajo, arriba]) => [arriba, porId.get(abajo), porId.get(arriba)])
    .filter(([, a, b]) => a && b && (a.perfilId !== b.perfilId || a.perfil !== b.perfil))
    .map(([id, a]) => [id, { perfilId: a.perfilId, perfil: a.perfil }]);
  const todos = [...cambios, ...deUniones, ...ras];
  return { params: todos, perfiles, distintos: todos.length + perfiles.length };
}
