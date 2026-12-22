// ==========================================================
// techoApilado (v1.197): pasar el techo a "apilado" sin perder lo editado a mano
// ----------------------------------------------------------
// Leandro (22/12): el borde de techo abajo, las vigas apoyadas y soldadas
// encima, las correas apoyadas encima de las vigas y la chapa arriba de todo
// (ver generarTecho en estructura.js). Al prenderlo, las piezas del techo que
// la app arma se acomodan (suben o bajan). Las que corriste a mano guardan su
// corrimiento RELATIVO ("subir 17 cm"): acá se recalcula para que queden donde
// están en la obra (lo editado a mano gana).
// También: pasar las medidas como se toman en obra (desde la cara de abajo del
// borde de piso hasta la cara de arriba del apoyo) a las alturas de la app
// (eje del borde de piso al eje del apoyo).
// ==========================================================

import { piezasCrudasDelTecho } from './estructura.js';
import { medidaAlto } from './uniones.js';

const medioY = (p) => (p.desde[1] + p.hasta[1]) / 2;

/**
 * Las ediciones con el "subir" corregido para que cada pieza del techo editada a mano quede donde está al pasar de
 * `antes` a `despues` (apilar, otra altura u otra pendiente). Las agregadas a mano no se tocan: guardan sus puntos.
 * @returns {{ piezasEditadas, corregidas: string[] }}
 */
export function edicionesQueQuedanQuietas(antes, despues, catalogo) {
  const de = new Map(piezasCrudasDelTecho(antes, catalogo).map((p) => [p.id, p]));
  const a = new Map(piezasCrudasDelTecho(despues, catalogo).map((p) => [p.id, p]));
  const piezasEditadas = { ...(despues.piezasEditadas ?? {}) };
  const corregidas = [];
  Object.entries(piezasEditadas).forEach(([id, ed]) => {
    const base = id.split('~')[0];
    const p0 = de.get(id) ?? de.get(base);
    const p1 = a.get(id) ?? a.get(base);
    if (!p0 || !p1) return;
    const corrida = medioY(p0) - medioY(p1); // lo que la app la mueve, se le descuenta
    if (Math.abs(corrida) < 0.0005) return;
    piezasEditadas[id] = { ...ed, moverY: Number(((ed.moverY ?? 0) + corrida).toFixed(4)) };
    corregidas.push(id);
  });
  return { piezasEditadas, corregidas };
}

/** Hasta dónde llega la medida de obra (v1.198): la cara de arriba del apoyo, o la de la viga que va encima. */
export const MEDIDA_HASTA = [['apoyo', 'la cara de arriba del apoyo (solera o borde): la viga va encima'],
  ['viga', 'la cara de arriba de la viga de techo: encima solo van las correas']];

/** Lo que hay entre el eje del borde de piso y el punto medido, además de la altura (eje a eje). */
function deMas(catalogo, apoyo, hasta) {
  const viga = hasta === 'viga' ? medidaAlto({ tipo: 'viga-techo' }, catalogo) : 0;
  return medidaAlto({ tipo: 'marco-piso' }, catalogo) / 2 + medidaAlto({ tipo: apoyo }, catalogo) / 2 + viga;
}

/**
 * De la medida de obra a la altura de la app: desde la cara de abajo del borde de piso hasta la cara de arriba del
 * apoyo (la solera, o el borde de techo) → eje a eje (menos medio borde de piso y medio apoyo).
 * v1.198 (Leandro: "solo debe sumar la correa, la viga de techo ya está contada en la medida"): con hasta = 'viga',
 * la medida llega a la cara de arriba de la viga (se descuenta también la viga).
 */
export function alturaDesdeMedidaDeObra(medida, catalogo, apoyo = 'solera', hasta = 'apoyo') {
  return Number((medida - deMas(catalogo, apoyo, hasta)).toFixed(4));
}

/** Lo contrario: la altura de la app como se mide en obra. */
export function medidaDeObraDesdeAltura(altura, catalogo, apoyo = 'solera', hasta = 'apoyo') {
  return Number((altura + deMas(catalogo, apoyo, hasta)).toFixed(4));
}
