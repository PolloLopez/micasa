// ==========================================================
// pagosDelCierre (v1.195): cuánto se pagó de cada segmento de mano de obra
// ----------------------------------------------------------
// Leandro (22/12): "en Mano de obra, imprevistos, ganancia e IVA debería ver
// y/o tildar cuánto está pago y cuánto falta pagar".
// Los pagos se cargan en Obra → Seguimiento (un rubro por trabajo). Acá:
//   - cada segmento se cuenta con SU rubro: el que se eligió a mano
//     (segmento.rubro = id del rubro, ej. "Albañil") o, si no, el que armó
//     el presupuesto (origen "manoDeObra:<id del segmento>");
//   - "Pagado todo" agrega al rubro un pago por lo que falta (si no hay
//     rubro, lo crea). Así hay un solo lugar con la plata: el seguimiento.
// ==========================================================

import { rubroNuevo, pagoNuevo, hoy } from './seguimiento.js';

/** El rubro del seguimiento donde se pagan los trabajos de un segmento (o null). */
export function rubroDelSegmento(segmento, rubros = []) {
  if (segmento?.rubro != null) {
    const elegido = rubros.find((r) => r.id === segmento.rubro);
    if (elegido) return elegido;
  }
  return rubros.find((r) => r.origen === `manoDeObra:${segmento?.id}`) ?? null;
}

/** Lo pagado de un segmento: los pagos de su rubro. */
export function pagadoDelSegmento(segmento, rubros = []) {
  const rubro = rubroDelSegmento(segmento, rubros);
  return rubro ? rubro.pagos.reduce((a, p) => a + p.monto, 0) : 0;
}

/**
 * Marca un segmento como pagado: un pago por lo que falta en su rubro (o un rubro nuevo con ese pago).
 * @param monto lo que cobra el segmento (lo que "da" en el cierre)
 * @returns los rubros nuevos (los mismos si no falta nada)
 */
export function pagarLoQueFalta(rubros, segmento, monto, fecha = hoy()) {
  const falta = Math.round(monto - pagadoDelSegmento(segmento, rubros));
  if (!(falta > 0)) return rubros;
  const rubro = rubroDelSegmento(segmento, rubros);
  const conPago = (r) => ({ ...r, pagos: [...r.pagos, { ...pagoNuevo(r.pagos, falta, fecha), nota: 'Pagado todo (desde el cierre)' }] });
  if (rubro) return rubros.map((r) => (r.id === rubro.id ? conPago(r) : r));
  const nuevo = rubroNuevo(rubros, { nombre: `Mano de obra — ${segmento.nombre}`.slice(0, 60), origen: `manoDeObra:${segmento.id}` });
  return [...rubros, conPago(nuevo)];
}

/**
 * Totales de la mano de obra por segmento: cuánto cobran, cuánto se pagó y cuánto falta (los "a futuro" no cuentan).
 * @param montos  { [id del segmento]: lo que da }
 */
export function resumenPagosDelCierre(segmentos = [], montos = {}, rubros = []) {
  const cuentan = segmentos.filter((x) => !x.aFuturo && (montos[x.id] ?? 0) > 0);
  const total = cuentan.reduce((a, x) => a + montos[x.id], 0);
  const pagado = cuentan.reduce((a, x) => a + Math.min(montos[x.id], pagadoDelSegmento(x, rubros)), 0);
  return { total, pagado, falta: Math.max(0, total - pagado) };
}
