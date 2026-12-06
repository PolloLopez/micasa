// ==========================================================
// SUGERENCIAS PARA QUE LA ESTRUCTURA QUEDE FIRME (v1.107)
// ----------------------------------------------------------
// Pedido de Leandro (29/11): "al hacer clic en el indicador debe mostrar las
// sugerencias para mejorar". Para cada pared que no queda 🟢, se prueban los
// refuerzos que ya sabe dibujar la app y se dice cuánto quedaría con cada uno:
//   1. diagonales largas en sus 2 esquinas (de lo alto de la columna al piso);
//   2. jabalcones abajo y arriba en sus 2 esquinas;
//   3. riostras en cruz en los vanos de las puntas (si no tienen aberturas).
// v1.123 (Leandro: "quiero tratar de evitar diagonales largas, podría poner más diagonales cortas"):
//   4. diagonales cortas (jabalcones abajo y arriba) en TODAS las columnas, hacia los dos lados, sacando las
//      que pasarían por una ventana o puerta;
//   5. cruces en todos los vanos sin aberturas.
//   Las cortas van primero: una larga solo aparece arriba si es la única que deja la pared firme.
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
    // Cortas en todas las columnas: abajo y arriba, hacia cada lado donde haya vano (la primera solo hacia adentro, etc.).
    const cortas = [];
    for (let c = 0; c <= ultima; c++) {
      ['abajo', 'arriba'].forEach((donde) => {
        if (c < ultima) cortas.push({ columna: c, donde, hacia: 'p2' });
        if (c > 0) cortas.push({ columna: c, donde, hacia: 'p1' });
      });
    }
    opciones.push({ clave: 'cortas', corta: true, sacarCortadas: true, texto: 'Diagonales cortas (jabalcones) abajo y arriba en todas las columnas, salvo donde hay ventanas o puertas',
      campo: 'jabalcones', valor: conJabalcones(cortas) });
    opciones.push({ clave: 'largas', texto: 'Diagonales largas en las 2 esquinas', campo: 'jabalcones',
      valor: conJabalcones([{ columna: 0, donde: 'larga', hacia: 'p2' }, { columna: ultima, donde: 'larga', hacia: 'p1' }]) });
    opciones.push({ clave: 'jabalcones', corta: true, texto: 'Diagonales cortas (jabalcones) abajo y arriba en las 2 esquinas', campo: 'jabalcones',
      valor: conJabalcones([{ columna: 0, donde: 'abajo', hacia: 'p2' }, { columna: 0, donde: 'arriba', hacia: 'p2' },
        { columna: ultima, donde: 'abajo', hacia: 'p1' }, { columna: ultima, donde: 'arriba', hacia: 'p1' }]) });
  }
  if ((pared.riostras ?? 'no') === 'no') opciones.push({ clave: 'cruces', corta: true, texto: 'Cruces en los vanos de las puntas (de columna a columna)', campo: 'riostras', valor: 'extremos' });
  if ((pared.riostras ?? 'no') !== 'todos') opciones.push({ clave: 'crucesTodos', corta: true, texto: 'Cruces en todos los vanos sin ventanas (de columna a columna)', campo: 'riostras', valor: 'todos' });
  // Cada opción con sus params y cambios; conValor arma lo mismo con otro valor (para sacar las que pasan por ventanas).
  return opciones.map((o) => {
    const conValor = (v) => ({ params: cambio(o.campo, v), cambios: [[`paredes.${lado}.${o.campo}`, v]] });
    return { ...o, ...conValor(o.valor), conValor };
  });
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
      let { cambios } = o;
      let r = rigidezCon(o.params)?.paredes.find((x) => x.lado === p.lado);
      // v1.123: las cortas que pasarían por una ventana o puerta se sacan (no traban y taparían la abertura) y se recalcula.
      if (o.sacarCortadas && r?.cortadas?.length) {
        const malas = new Set(r.cortadas.map((c) => c.id));
        const valor = o.valor.filter((j) => !malas.has(`jab:${p.lado}:${j.columna}:${j.donde}:${j.hacia}`));
        const otra = o.conValor(valor);
        cambios = otra.cambios;
        r = rigidezCon(otra.params)?.paredes.find((x) => x.lado === p.lado);
      }
      return r ? { clave: o.clave, texto: o.texto, corta: Boolean(o.corta), cambios, estado: r.estado, firmeza: r.firmeza, desplazamiento: r.desplazamiento } : null;
    }).filter((o) => o && o.firmeza > p.firmeza)
      // Primero las que dejan la pared mejor (🟢 antes que 🟡); a igual estado, las cortas antes que las largas.
      .sort((a, b) => ORDEN[a.estado] - ORDEN[b.estado] || Number(b.corta) - Number(a.corta) || b.firmeza - a.firmeza);
    return { lado: p.lado, estado: p.estado, firmeza: p.firmeza, desplazamiento: p.desplazamiento, opciones };
  });
}
