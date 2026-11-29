// ==========================================================
// SUGERENCIAS PARA QUE LA ESTRUCTURA QUEDE FIRME (v1.107)
// ----------------------------------------------------------
// Pedido de Leandro (29/11): "al hacer clic en el indicador debe mostrar las
// sugerencias para mejorar". Para cada pared que no queda 🟢, se prueban los
// refuerzos que ya sabe dibujar la app y se dice cuánto quedaría con cada uno:
//   1. diagonales largas en sus 2 esquinas (de lo alto de la columna al piso);
//   2. jabalcones abajo y arriba en sus 2 esquinas;
//   3. riostras en cruz en los vanos de las puntas (si no tienen aberturas).
// Cada sugerencia trae los cambios para aplicarla con un toque.
// Se calcula con la obra entera regenerada (es lo mismo que hacer el cambio a mano).
// ==========================================================

import { LADOS } from './constantes.js';

const ORDEN = { firme: 0, aceptable: 1, floja: 2 };

/** Los refuerzos posibles de una pared: { clave, texto, params } (params ya con el cambio). */
function refuerzos(params, lado, columnas) {
  const pared = params.paredes[lado];
  const lista = pared.jabalcones ?? [];
  const ultima = columnas - 1;
  const conJabalcones = (nuevos) => {
    const clave = (j) => `${j.columna}:${j.donde}:${j.hacia}`;
    const ya = new Set(lista.map(clave));
    return [...lista, ...nuevos.filter((j) => !ya.has(clave(j)))];
  };
  const cambio = (campo, valor) => ({ ...params, paredes: { ...params.paredes, [lado]: { ...pared, [campo]: valor } } });
  const opciones = [];
  if (columnas > 1) {
    opciones.push({ clave: 'largas', texto: 'Diagonales largas en las 2 esquinas', campo: 'jabalcones',
      valor: conJabalcones([{ columna: 0, donde: 'larga', hacia: 'p2' }, { columna: ultima, donde: 'larga', hacia: 'p1' }]) });
    opciones.push({ clave: 'jabalcones', texto: 'Jabalcones abajo y arriba en las 2 esquinas', campo: 'jabalcones',
      valor: conJabalcones([{ columna: 0, donde: 'abajo', hacia: 'p2' }, { columna: 0, donde: 'arriba', hacia: 'p2' },
        { columna: ultima, donde: 'abajo', hacia: 'p1' }, { columna: ultima, donde: 'arriba', hacia: 'p1' }]) });
  }
  if ((pared.riostras ?? 'no') === 'no') opciones.push({ clave: 'cruces', texto: 'Riostras en cruz en los vanos de las puntas', campo: 'riostras', valor: 'extremos' });
  return opciones.map((o) => ({ ...o, params: cambio(o.campo, o.valor), cambios: [[`paredes.${lado}.${o.campo}`, o.valor]] }));
}

/**
 * @param params      los de la obra
 * @param rigidez     la de la obra terminada (rigidezDeLaObra)
 * @param rigidezCon  (params) => rigidezDeLaObra de la obra con esos params
 * @param columnasDe  (lado) => cuántas columnas tiene la pared
 * @returns {{ lado, estado, firmeza, opciones: { clave, texto, estado, firmeza, desplazamiento, cambios, util }[] }[]}
 *   solo las paredes que no quedan firmes; las opciones de mejor a peor (las que no cambian nada, afuera)
 */
export function sugerenciasDeFirmeza(params, rigidez, rigidezCon, columnasDe) {
  if (!rigidez) return [];
  return LADOS.map((lado) => rigidez.paredes.find((p) => p.lado === lado)).filter((p) => p && p.estado !== 'firme').map((p) => {
    const opciones = refuerzos(params, p.lado, columnasDe(p.lado)).map((o) => {
      const r = rigidezCon(o.params)?.paredes.find((x) => x.lado === p.lado);
      return r ? { clave: o.clave, texto: o.texto, cambios: o.cambios, estado: r.estado, firmeza: r.firmeza, desplazamiento: r.desplazamiento } : null;
    }).filter((o) => o && o.firmeza > p.firmeza)
      .sort((a, b) => ORDEN[a.estado] - ORDEN[b.estado] || b.firmeza - a.firmeza);
    return { lado: p.lado, estado: p.estado, firmeza: p.firmeza, desplazamiento: p.desplazamiento, opciones };
  });
}
