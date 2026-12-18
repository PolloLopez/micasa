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
//   4. cruces en todos los vanos sin aberturas.
// v1.124 ("…y calculando jabalcones cortos en todas las uniones de 80×80"), con las piezas reales de la pared:
//   5. jabalcones en todas las uniones de 80×80 (refuerzosPorPlanta.js);
//   6. diagonales por planta en los vanos sin ventanas.
//   Las cortas van primero: una larga solo aparece arriba si es la única que deja la pared firme.
// v1.181 (Leandro: "quiero evitar diagonales largas; busco sugerencias de jabalcones cortos"): 7. jabalcones en todas
//   las columnas; con { soloCortas } no se ofrecen diagonales largas, cruces ni diagonales por planta.
// Cada sugerencia trae los cambios para aplicarla con un toque.
// Se calcula con la obra entera regenerada (es lo mismo que hacer el cambio a mano).
// ==========================================================

import { LADOS } from './constantes.js';
import { refuerzoEnPalabras, vanosDeLaPlanta } from './refuerzosEnPalabras.js'; // v1.165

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
    opciones.push({ clave: 'jabalcones', corta: true, texto: 'Diagonales cortas (jabalcones) abajo y arriba en las 2 esquinas', campo: 'jabalcones',
      valor: conJabalcones([{ columna: 0, donde: 'abajo', hacia: 'p2' }, { columna: 0, donde: 'arriba', hacia: 'p2' },
        { columna: ultima, donde: 'abajo', hacia: 'p1' }, { columna: ultima, donde: 'arriba', hacia: 'p1' }]) });
  }
  // v1.181 (Leandro: "quiero evitar diagonales largas; busco sugerencias de jabalcones cortos"): jabalcones abajo y arriba
  // en TODAS las columnas (las del medio, a los dos lados), no solo en las esquinas.
  if (columnas > 2) {
    const todas = [];
    for (let c = 0; c < columnas; c += 1) {
      const lados = c === 0 ? ['p2'] : c === ultima ? ['p1'] : ['p1', 'p2'];
      lados.forEach((hacia) => ['abajo', 'arriba'].forEach((donde) => todas.push({ columna: c, donde, hacia })));
    }
    opciones.push({ clave: 'jabalconesTodas', corta: true, texto: 'Jabalcones cortos abajo y arriba en todas las columnas (las del medio, a los dos lados)', campo: 'jabalcones', valor: conJabalcones(todas) });
  }
  // Las cruces van de columna a columna: son diagonales largas (v1.181: se marcan así).
  if ((pared.riostras ?? 'no') === 'no') opciones.push({ clave: 'cruces', corta: false, texto: 'Cruces en los vanos de las puntas (de columna a columna)', campo: 'riostras', valor: 'extremos' });
  // v1.124 (Leandro: "jabalcones cortos en todas las uniones de 80×80" y diagonales por planta): con las piezas reales.
  if (!pared.jabalconesUniones) opciones.push({ clave: 'uniones', corta: true, texto: 'Jabalcones cortos en todas las uniones de 80×80 (columna con viga, solera o borde de piso)', campo: 'jabalconesUniones', valor: true });
  if ((pared.diagonalesPorPlanta ?? 'no') === 'no') opciones.push({ clave: 'porPlanta', corta: false, texto: 'Diagonales por planta en los vanos sin ventanas (piso → entrepiso y entrepiso → solera)', campo: 'diagonalesPorPlanta', valor: 'todos' });
  if ((pared.riostras ?? 'no') !== 'todos') opciones.push({ clave: 'crucesTodos', corta: false, texto: 'Cruces en todos los vanos sin ventanas (de columna a columna)', campo: 'riostras', valor: 'todos' });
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
export function sugerenciasDeFirmeza(params, rigidez, rigidezCon, columnasDe, extras = () => [], piezasHoy = null, paredes = [], { soloCortas = false } = {}) {
  if (!rigidez) return [];
  // v1.181 (Leandro: "quiero evitar diagonales largas"): con "solo cortos", ni diagonales largas, ni cruces, ni por planta.
  const sirve = (o) => !soloCortas || o.corta;
  return LADOS.map((lado) => rigidez.paredes.find((p) => p.lado === lado)).filter((p) => p && p.estado !== 'firme').map((p) => {
    // v1.165: las que no se pueden usar (chocan con una abertura), con contra qué chocan y cuánto darían.
    const descartadas = [];
    // v1.142: + las opciones que arma App con las piezas reales (jabalcones donde entran sin chocar).
    const yaMalas = new Set([...(p.pegadas ?? []), ...(p.cortadas ?? []).map((c) => c.id)]);
    // v1.181.2 (Leandro: "me está creando jabalcones en la puerta de ingreso"): de una lista de jabalcones por columna,
    // se sacan los que pasan por una puerta o ventana (o quedan pegados al marco) y se prueba con los que quedan.
    const sinLosQueChocan = (o) => {
      if (o.campo !== 'jabalcones' || !Array.isArray(o.valor)) return o;
      const obra = rigidezCon(o.params);
      const r = obra?.paredes.find((x) => x.lado === p.lado);
      if (!r) return o;
      const malas = new Set([...(r.pegadas ?? []), ...(r.cortadas ?? []).map((c) => c.id)].filter((id) => !yaMalas.has(id)));
      if (!malas.size) return o;
      const clave = (j) => `jab:${p.lado}:${j.columna}:${j.donde}:${j.hacia}`;
      const queda = o.valor.filter((j) => ![...malas].some((id) => String(id).split('~')[0] === clave(j)));
      if (queda.length === o.valor.length || queda.length === (params.paredes[p.lado].jabalcones ?? []).length) return o;
      const ruta = `paredes.${p.lado}.jabalcones`;
      return { ...o, valor: queda, cambios: [[ruta, queda]],
        params: { ...o.params, paredes: { ...o.params.paredes, [p.lado]: { ...o.params.paredes[p.lado], jabalcones: queda } } },
        texto: `${o.texto} (menos ${o.valor.length - queda.length} que pasa${o.valor.length - queda.length === 1 ? '' : 'n'} por una abertura)` };
    };
    const opciones = [...refuerzos(params, p.lado, columnasDe(p.lado)), ...(extras(p.lado) ?? [])].filter(sirve).map(sinLosQueChocan).map((o) => {
      const obra = rigidezCon(o.params);
      const r = obra?.paredes.find((x) => x.lado === p.lado);
      if (!r) return null;
      // v1.165 (Leandro: "no veo claro qué debería agregar"): pieza por pieza, qué agrega y dónde (si App pasó las piezas).
      const pared = paredes.find((w) => w.lado === p.lado) ?? null;
      const palabras = piezasHoy && obra.piezasVariante ? refuerzoEnPalabras(piezasHoy, obra.piezasVariante, p.lado, params, p, r, pared) : { agrega: [], choques: [] };
      const sugerencia = { clave: o.clave, texto: o.texto, corta: Boolean(o.corta), cambios: o.cambios, estado: r.estado, firmeza: r.firmeza,
        desplazamiento: r.desplazamiento, agrega: palabras.agrega, choques: palabras.choques };
      // (los jabalcones en uniones y las diagonales por planta ya saltan las ventanas y puertas: refuerzosPorPlanta.js)
      // v1.139: una sugerencia que pone una pieza pegada a una ventana (chocaría con el contramarco) no se ofrece.
      // Tampoco una que cruza una ventana o puerta (quedaría cortada por el marco).
      const yaPegadas = new Set([...(p.pegadas ?? []), ...(p.cortadas ?? []).map((c) => c.id)]);
      if ([...(r.pegadas ?? []), ...(r.cortadas ?? []).map((c) => c.id)].some((id) => !yaPegadas.has(id))) {
        descartadas.push(sugerencia);
        return null;
      }
      return sugerencia;
    }).filter((o) => o && o.firmeza > p.firmeza)
      // Primero las que dejan la pared mejor (🟢 antes que 🟡); a igual estado, las cortas antes que las largas.
      .sort((a, b) => ORDEN[a.estado] - ORDEN[b.estado] || Number(b.corta) - Number(a.corta) || b.firmeza - a.firmeza);
    // v1.141: la planta más floja (la de menos rigidez), para decir dónde está el problema cuando no hay refuerzo posible.
    const plantas = (p.plantas ?? []).filter((x) => x.k > 0);
    const floja = plantas.length > 1 ? [...plantas].sort((x, z) => x.k - z.k)[0] : null;
    const plantaFloja = floja ? { desde: floja.desde, hasta: floja.hasta, arriba: floja === plantas[plantas.length - 1] } : null;
    // v1.165: de las que chocan, las que más ayudarían (para saber qué ventana o faja correr para hacerles lugar).
    const queChocan = descartadas.filter((o) => o.firmeza > p.firmeza).sort((a, b) => b.firmeza - a.firmeza).slice(0, 2);
    // v1.165: la planta floja (o la única), vano por vano: qué tiene y dónde entra una diagonal.
    const plantaAMirar = floja ?? (plantas.length === 1 ? plantas[0] : null);
    const vanos = piezasHoy && plantaAMirar ? vanosDeLaPlanta(piezasHoy, paredes.find((w) => w.lado === p.lado) ?? null, p.lado, params, plantaAMirar, { soloCortas }) : [];
    return { lado: p.lado, estado: p.estado, firmeza: p.firmeza, desplazamiento: p.desplazamiento, opciones, plantaFloja, queChocan, vanos };
  });
}
