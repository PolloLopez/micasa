/**
 * v1.184 (auditoría 19/12, punto 1: "tres alturas distintas para el piso terminado"; Leandro: "el piso se debe tomar
 * desde el borde de piso, no desde la tierra (incluyendo la altura del pilotín)").
 *
 * UN SOLO LUGAR para la altura del PISO TERMINADO de cada nivel. Se arma desde el BORDE DE PISO (la estructura): su
 * cara de arriba, más los tirantes si van apoyados encima (de madera o de hierro), más la placa (OSB o fenólico, con su
 * espesor; o el grosor escrito a mano en la escalera), más el piso flotante a futuro. Lo usan la escalera, los
 * muebles, las mesadas, los tabiques, las personas y el recorrido: todos apoyan en el mismo piso.
 *
 * Las alturas que se muestran se cuentan desde la cara de arriba del borde de piso de planta baja (no desde la tierra:
 * la elevación incluye los pilotines).
 */
import { medidaAlto, completarUniones } from './uniones.js';
import { ALTURA_PISO_2, ALTO_PISO_TERMINADO } from './constantes.js';

const r4 = (v) => Number(v.toFixed(4));

/**
 * v1.184.1 (auditoría 19/12, punto 5: "la escalera no ve las ediciones de los bordes"): si los bordes de piso de un
 * nivel se corrieron a mano de alto ("Subir" en Editar), el piso apoya en el más alto de ellos.
 * @returns m que suben (0 si ninguno está corrido; negativo si todos bajaron)
 */
export function subidaDeLosBordes(params, nivel) {
  const esDelNivel = nivel === 'piso2' ? (id) => /^marco-piso2:\d+$/.test(id) : (id) => /^marco-piso:[ABCD]$/.test(id);
  const subidas = Object.entries(params.piezasEditadas ?? {}).filter(([id]) => esDelNivel(id)).map(([, e]) => e?.moverY ?? 0);
  if (subidas.length === 0) return 0;
  // Los que no están editados no se movieron (0): el piso apoya en el más alto.
  const cuantos = nivel === 'piso2' ? Infinity : 4;
  return Math.max(...subidas, ...(subidas.length < cuantos ? [0] : []));
}

/** El eje del borde de piso de un nivel (y, desde la tierra), con lo que se corrieron a mano (v1.184.1). */
export const ejeDelBorde = (params, nivel) => params.elevacion + (nivel === 'piso2' ? (params.alturaPiso2 ?? ALTURA_PISO_2) : 0)
  + subidaDeLosBordes(params, nivel);

/**
 * La estructura del piso (sin la placa): la cara de arriba del borde, más los tirantes apoyados encima si los hay.
 * @param y el eje del borde de piso de ese nivel (si no se pasa, el de params)
 */
export function estructuraDePiso(params, catalogo, nivel, y = ejeDelBorde(params, nivel)) {
  const dos = nivel === 'piso2' ? '2' : '';
  const borde = medidaAlto({ tipo: nivel === 'piso2' ? 'marco-piso2' : 'marco-piso' }, catalogo) / 2;
  const apoyados = completarUniones(params.uniones).enteras[`tirantesTransversales${dos}`] === 'apoyados' || params[`tirantesPiso${dos}`] === 'madera';
  const tirante = apoyados ? medidaAlto({ tipo: nivel, madera: params[`tirantesPiso${dos}`] === 'madera' }, catalogo) : 0;
  return r4(y + borde + tirante);
}

/**
 * v1.155: el piso terminado de un nivel, sin el flotante (la cara de arriba de la placa).
 * @param grosorAMano el grosor del piso escrito a mano (manda sobre el de la placa)
 */
export function pisoTerminado(params, catalogo, nivel, y = ejeDelBorde(params, nivel), grosorAMano = 0) {
  const dos = nivel === 'piso2' ? '2' : '';
  const borde = medidaAlto({ tipo: nivel === 'piso2' ? 'marco-piso2' : 'marco-piso' }, catalogo) / 2;
  if (grosorAMano > 0) return r4(y + borde + grosorAMano);
  const cubierta = params[`cubiertaPiso${dos}`] ?? 'osb';
  const placa = cubierta === 'fenolico' ? (params[`espesorFenolicoPiso${dos}`] ?? 18) / 1000 : cubierta === 'osb' ? 0.018 : 0;
  return r4(estructuraDePiso(params, catalogo, nivel, y) + placa);
}

/**
 * Los pisos de la obra, ya terminados (con el flotante a futuro). Es lo que se guarda en `params.pisosTerminados`
 * (calculado, no se graba en el proyecto) para que todos lean el mismo.
 * @returns {{ piso: { borde, estructura, terminado }, piso2: { borde, estructura, terminado } | null, referencia }}
 *   borde: cara de arriba del borde · referencia: la cara de arriba del borde de planta baja (el "0" de las medidas)
 */
export function pisosTerminados(params, catalogo) {
  const esc = params.escalera ?? {};
  const flotante = esc.pisoFlotante ?? 0;
  const nivel = (n, grosor) => {
    const y = ejeDelBorde(params, n);
    return {
      borde: r4(y + medidaAlto({ tipo: n === 'piso2' ? 'marco-piso2' : 'marco-piso' }, catalogo) / 2),
      estructura: estructuraDePiso(params, catalogo, n, y),
      terminado: r4(pisoTerminado(params, catalogo, n, y, grosor ?? 0) + flotante),
    };
  };
  const piso = nivel('piso', esc.grosorPisoAbajo);
  return { piso, piso2: params.anchoEntrepiso > 0 ? nivel('piso2', esc.grosorPisoArriba) : null, referencia: piso.borde };
}

/** Los params con sus pisos terminados calculados (para pasarle a todo lo que apoya en el piso). */
export const conPisos = (params, catalogo) => ({ ...params, pisosTerminados: pisosTerminados(params, catalogo) });

/**
 * Altura (y, desde la tierra) del piso terminado de un nivel. Sin `pisosTerminados` (sin catálogo a mano), la cuenta de
 * antes: 9 cm sobre el eje del borde.
 */
export function alturaDelPiso(params, nivel = 'piso') {
  const p = params.pisosTerminados?.[nivel === 'piso2' ? 'piso2' : 'piso'];
  return p ? p.terminado : ejeDelBorde(params, nivel) + ALTO_PISO_TERMINADO;
}

/** El piso terminado medido desde el eje del borde de planta baja (la "elevación"): lo que usan los altos de adentro. */
export const pisoSobreLaElevacion = (params, nivel = 'piso') => alturaDelPiso(params, nivel) - params.elevacion;
