// ==========================================================
// PAGO RÁPIDO A UN CONTRATISTA (v1.104)
// ----------------------------------------------------------
// Pedido de Leandro (29/11): "quiero ingresar de forma sencilla que le pagué
// a un contratista por un cierto trabajo hecho". Antes había que abrir
// Seguimiento, buscar el trabajo, desplegarlo y agregar un pago.
//
// Un solo formulario: a quién (de la lista o uno nuevo), por qué trabajo (uno
// de él o uno nuevo), cuánto, cuándo y cómo. Si el contratista o el trabajo
// no existen, se crean. Devuelve el seguimiento nuevo (no cambia el de antes).
// ==========================================================

import { rubroNuevo, pagoNuevo, hoy, MEDIOS_PAGO } from './seguimiento.js';
import { contratistaNuevo } from './compras.js';

export const NUEVO = 'nuevo';

/**
 * Error del formulario (para mostrarlo), o null si se puede registrar.
 * @param datos { contratista: id | 'nuevo', nombreContratista, trabajo: id | 'nuevo', nombreTrabajo, monto, fecha, medio, nota }
 */
export function errorDelPagoRapido(datos) {
  if (datos.contratista === NUEVO ? !datos.nombreContratista?.trim() : !Number.isInteger(datos.contratista)) return 'Elegí a quién le pagaste (o escribí su nombre)';
  if (datos.trabajo === NUEVO ? !datos.nombreTrabajo?.trim() : !Number.isInteger(datos.trabajo)) return 'Elegí por qué trabajo (o escribí uno nuevo)';
  if (!(Number.isFinite(datos.monto) && datos.monto > 0 && datos.monto <= 1e13)) return 'Poné cuánto le pagaste';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(datos.fecha ?? '')) return 'Poné la fecha';
  if (!MEDIOS_PAGO.some(([m]) => m === datos.medio)) return 'Elegí cómo le pagaste';
  return null;
}

/**
 * Registra el pago: crea el contratista y el trabajo si hacen falta y le suma el pago al trabajo.
 * @returns {{ seguimiento, rubroId, contratistaId }}
 */
export function registrarPagoRapido(seguimiento, datos) {
  let contratistas = seguimiento.contratistas ?? [];
  let rubros = seguimiento.rubros ?? [];
  let contratistaId = datos.contratista;
  if (contratistaId === NUEVO) {
    const nombre = datos.nombreContratista.trim().slice(0, 60);
    // "José" y "jose" son el mismo (sin mayúsculas ni tildes): no se duplica.
    const comparable = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
    const existente = contratistas.find((c) => comparable(c.nombre) === comparable(nombre));
    if (existente) contratistaId = existente.id;
    else {
      const c = contratistaNuevo(contratistas, nombre);
      contratistas = [...contratistas, c];
      contratistaId = c.id;
    }
  }
  const nombreContratista = contratistas.find((c) => c.id === contratistaId)?.nombre ?? '';
  let rubroId = datos.trabajo;
  if (rubroId === NUEVO) {
    const r = { ...rubroNuevo(rubros, { nombre: datos.nombreTrabajo.trim().slice(0, 60), quien: nombreContratista }), contratista: contratistaId,
      estado: 'enCurso' };
    rubros = [...rubros, r];
    rubroId = r.id;
  }
  rubros = rubros.map((r) => {
    if (r.id !== rubroId) return r;
    const pago = { ...pagoNuevo(r.pagos, Math.round(datos.monto), datos.fecha ?? hoy()), medio: datos.medio, nota: (datos.nota ?? '').slice(0, 120) };
    // El trabajo queda de ese contratista (si no tenía).
    return { ...r, contratista: r.contratista ?? contratistaId, quien: r.quien || nombreContratista, pagos: [...r.pagos, pago] };
  });
  return { seguimiento: { ...seguimiento, contratistas, rubros }, rubroId, contratistaId };
}

/** Los trabajos para elegir: primero los de ese contratista, después los que no son de nadie (no los de materiales). */
export function trabajosParaPagar(seguimiento, contratistaId, esDeMateriales) {
  const rubros = (seguimiento.rubros ?? []).filter((r) => !esDeMateriales(r));
  return [...rubros.filter((r) => r.contratista === contratistaId), ...rubros.filter((r) => r.contratista == null)];
}

/**
 * v1.212 (Leandro: "dice que a Zopapa no le pagué nada cuando no fue así"): los pagos ya cargados a un contratista, de
 * todos sus trabajos, del más viejo al más nuevo. Se muestran arriba del formulario para no cargar dos veces el mismo.
 * @returns [{ fecha, monto, trabajo }]
 */
export function pagosDelContratista(seguimiento, contratistaId) {
  return (seguimiento.rubros ?? []).filter((r) => r.contratista === contratistaId)
    .flatMap((r) => (r.pagos ?? []).map((p) => ({ fecha: p.fecha, monto: p.monto, trabajo: r.nombre })))
    .sort((a, b) => String(a.fecha).localeCompare(String(b.fecha)));
}
