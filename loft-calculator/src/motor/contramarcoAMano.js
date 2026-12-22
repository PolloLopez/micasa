/**
 * v1.136 (Leandro: "los contramarcos… las pongo yo a mano"; "permitime agregar las piezas que quiera, o jambas y poder
 * moverlas y verificando las medidas").
 *
 * Arma el contramarco de una ventana o puerta como piezas AGREGADAS a mano (agr:…), alrededor del vano:
 *   - dos jambas del alto del vano (no de piso a solera), con su cara de adentro a ras del borde del vano;
 *   - el dintel arriba y, si no arranca del piso, el travesaño de antepecho abajo, de punta a punta por encima de las
 *     jambas.
 * Como son agregadas: se arrastran, se recortan, se les cambia el caño, se marcan puestas y se verifica su medida como
 * cualquier otra pieza. Van con el renglón "Marcos de aberturas".
 */
import { geometriaLados, puntoSobreLado } from './geometria.js';
import { inicioAbertura } from './validacion.js';
import { INSUMO } from './constantes.js';
import { idNuevaAgregada } from './piezasAgregadas.js';
import { medidaAlto } from './uniones.js';

const r4 = (v) => Number(v.toFixed(4));

/**
 * Las piezas del contramarco (para sumar a params.piezasAgregadas).
 * @param op        la abertura
 * @param agregadas params.piezasAgregadas (para los ids nuevos)
 * @param piezasDeLaObra las de la obra: si ya hay una columna pegada al vano, de ese lado no va jamba
 * @returns pieza[] { id, tipo, grupos, desde, hasta, insumo, abertura }
 */
export function contramarcoAMano(op, params, catalogo, agregadas = [], piezasDeLaObra = []) {
  const geo = geometriaLados(params)[op.lado];
  if (!geo) return [];
  const y0 = params.elevacion ?? 0;
  const inicio = inicioAbertura(op, params);
  const fin = inicio + op.ancho;
  const abajo = op.alturaAntepecho ?? 0;
  const arriba = abajo + op.alto;
  // Media sección del perfil del marco: el eje va corrido para que la cara de adentro quede justo en el borde del vano.
  const m = medidaAlto({ tipo: 'jamba', insumo: INSUMO.MARCO_ABERTURA }, catalogo ?? []) / 2;
  const punto = (d, h) => { const [x, z] = puntoSobreLado(geo, d); return [r4(x), r4(y0 + h), r4(z)]; };
  const piezas = [];
  const lista = [...agregadas];
  const agregar = (tipo, desde, hasta) => {
    const p = { id: idNuevaAgregada(lista), tipo, grupos: [op.lado], desde, hasta, insumo: INSUMO.MARCO_ABERTURA, abertura: op.id }; // v1.190: de qué abertura es
    lista.push(p);
    piezas.push(p);
  };
  // Dintel y antepecho de punta a punta (pasan por encima de las jambas); las jambas, entre los dos.
  agregar('dintel', punto(inicio - 2 * m, arriba + m), punto(fin + 2 * m, arriba + m));
  if (abajo > 0) agregar('alfeizar', punto(inicio - 2 * m, abajo - m), punto(fin + 2 * m, abajo - m));
  // Donde ya hay una columna (o una jamba, un montante) pegada al vano, esa hace de jamba: no se agrega otra.
  const hayVerticalEn = (d) => {
    const [x, z] = puntoSobreLado(geo, d);
    return piezasDeLaObra.some((p) => p.desde && p.hasta && ['columna', 'jamba', 'montante'].includes(p.tipo)
      && Math.abs(p.desde[0] - p.hasta[0]) < 0.02 && Math.abs(p.desde[2] - p.hasta[2]) < 0.02
      && Math.hypot(p.desde[0] - x, p.desde[2] - z) < 0.1
      && Math.min(p.desde[1], p.hasta[1]) < y0 + arriba && Math.max(p.desde[1], p.hasta[1]) > y0 + abajo);
  };
  if (!hayVerticalEn(inicio - m)) agregar('jamba', punto(inicio - m, abajo), punto(inicio - m, arriba));
  if (!hayVerticalEn(fin + m)) agregar('jamba', punto(fin + m, abajo), punto(fin + m, arriba));
  return piezas;
}
