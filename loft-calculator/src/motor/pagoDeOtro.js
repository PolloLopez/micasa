// ==========================================================
// "LO PAGÓ OTRO POR MÍ" (v1.223)
// ----------------------------------------------------------
// Pedido de Leandro (26/12): "falta cargar las maderas fenólicos de ambos
// pisos que los pagó mi papá y tengo esa deuda con él" … "no encontré cómo
// cargar". Antes había que: agregar el acreedor (abajo de todo en Finanzas),
// armar el rubro del proveedor, abrirlo, agregar un pago y recién ahí elegir
// "Lo pagó…". Ahora es una frase:
//   "Lo pagó [Papá] $ [monto] el día [fecha] a [proveedor] por [qué]".
// Si el acreedor o el rubro del proveedor no existen, se crean. El pago queda
// en el rubro del proveedor con "lo pagó X": así suma a lo pagado de la obra y
// queda como deuda con X (deudasConAcreedores, en pesos).
// ==========================================================

import { rubroNuevo, pagoNuevo, hoy } from './seguimiento.js';
import { acreedorNuevo } from './finanzas.js';

export const NUEVO = 'nuevo';

/** Para comparar nombres: "Papá" = "papa" (sin mayúsculas ni tildes). */
const comparable = (t) => (t ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

/**
 * Error del formulario (para mostrarlo), o null si se puede registrar.
 * @param datos { acreedor: id | 'nuevo', nombreAcreedor, proveedor: id del catálogo | 'nuevo', nombreProveedor, monto, fecha, nota }
 */
export function errorDelPagoDeOtro(datos) {
  if (datos.acreedor === NUEVO ? !datos.nombreAcreedor?.trim() : !Number.isInteger(datos.acreedor)) return 'Elegí quién lo pagó (o escribí su nombre)';
  if (datos.proveedor === NUEVO ? !datos.nombreProveedor?.trim() : !datos.proveedor) return 'Elegí a quién se le pagó (o escribí el nombre)';
  if (!(Number.isFinite(datos.monto) && datos.monto > 0 && datos.monto <= 1e13)) return 'Poné cuánto pagó';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(datos.fecha ?? '')) return 'Poné la fecha';
  return null;
}

/**
 * Registra el pago hecho por otro.
 * @param seguimiento params.seguimiento
 * @param finanzas    params.finanzas (completo: { compromisos, acreedores })
 * @param proveedores los del catálogo ({ id, nombre })
 * @returns {{ seguimiento, finanzas, rubroId, acreedorId }}
 */
export function registrarPagoDeOtro(seguimiento, finanzas, proveedores, datos) {
  // 1. Quién lo pagó: uno de la lista, o uno nuevo (si ya hay uno con ese nombre, es ese).
  let acreedores = finanzas.acreedores ?? [];
  let acreedorId = datos.acreedor;
  if (acreedorId === NUEVO) {
    const nombre = datos.nombreAcreedor.trim().slice(0, 60);
    const existente = acreedores.find((a) => comparable(a.nombre) === comparable(nombre));
    if (existente) acreedorId = existente.id;
    else {
      const a = acreedorNuevo(acreedores, nombre);
      acreedores = [...acreedores, a];
      acreedorId = a.id;
    }
  }
  // 2. A quién se le pagó: el rubro de ese proveedor (por su origen, o por el nombre si fue escrito a mano).
  let rubros = seguimiento.rubros ?? [];
  const prov = datos.proveedor === NUEVO ? null : proveedores.find((p) => p.id === datos.proveedor);
  const nombreProveedor = (prov?.nombre ?? datos.nombreProveedor ?? '').trim().slice(0, 60);
  const origen = prov ? `proveedor:${prov.id}` : null;
  let rubro = rubros.find((r) => (origen ? r.origen === origen : r.origen.startsWith('proveedor:') && comparable(r.quien) === comparable(nombreProveedor)));
  if (!rubro) {
    // Un proveedor escrito a mano no está en el catálogo: su origen lo marca como de materiales igual.
    const otroOrigen = `proveedor:otro-${comparable(nombreProveedor).replace(/[^a-z0-9]+/g, '-').slice(0, 30)}`;
    // Lo contratado = este pago (si no, un proveedor que no estaba en el presupuesto diría "pagado de más").
    rubro = { ...rubroNuevo(rubros, { nombre: `Materiales — ${nombreProveedor}`.slice(0, 60), origen: origen ?? otroOrigen, quien: nombreProveedor }),
      contratado: Math.round(datos.monto) };
    rubros = [...rubros, rubro];
  }
  const rubroId = rubro.id;
  rubros = rubros.map((r) => (r.id !== rubroId ? r : {
    ...r,
    pagos: [...r.pagos, { ...pagoNuevo(r.pagos, Math.round(datos.monto), datos.fecha ?? hoy()), medio: 'otro', acreedor: acreedorId, nota: (datos.nota ?? '').slice(0, 120) }],
  }));
  return { seguimiento: { ...seguimiento, rubros }, finanzas: { ...finanzas, acreedores }, rubroId, acreedorId };
}
