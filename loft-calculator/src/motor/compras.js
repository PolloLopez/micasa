// ==========================================================
// COMPRAS HECHAS Y CONTRATISTAS (v1.69)
// ----------------------------------------------------------
// Pedido de Leandro: "quiero ir ingresando las compras que ya realicé
// (x bolsas de cemento para los pilotines, los fierros que ya compré) y que
// vaya descontando del total; marcar lo que ya está pago, qué contratista lo
// realizó y agrupar lo que hacen los distintos contratistas".
// Eligió: compras por material de la lista Y tickets sueltos; el presupuesto
// muestra total, gastado y lo que falta; una lista de contratistas; una
// compra queda pagada entera al cargarla (si no, se marca lo que falta).
//
// Se guarda en params.seguimiento:
//   compras:      [{ id, fecha, proveedor, nota, pagada, faltaPagar, renglones }]
//     renglón:    { id, material, nombre, cantidad, unidad, monto, para }
//                 material = la clave de la lista de materiales (perfil o insumo), '' = ticket suelto
//   contratistas: [{ id, nombre, oficio, telefono }]  (cada rubro elige uno: rubro.contratista = id)
// ==========================================================

import { hoy } from './seguimiento.js';

const siguienteId = (lista) => Math.max(0, ...lista.map((x) => x.id)) + 1;

export function compraNueva(compras, fecha = hoy()) {
  return { id: siguienteId(compras), fecha, proveedor: '', nota: '', pagada: true, faltaPagar: 0, renglones: [] };
}

/**
 * Un renglón de una compra.
 * @param material de la lista de materiales ({ clave, nombre, unidad, precio }) o null para un ticket suelto
 */
export function renglonNuevo(renglones, material = null) {
  return {
    id: siguienteId(renglones), material: material?.clave ?? '', nombre: material?.nombre ?? '',
    cantidad: material ? 1 : 0, unidad: material?.unidad ?? '', monto: material ? Math.round(material.precio ?? 0) : 0, para: '',
  };
}

export const contratistaNuevo = (contratistas, nombre = '') => ({ id: siguienteId(contratistas), nombre: nombre || `Contratista ${contratistas.length + 1}`, oficio: '', telefono: '' });

/** Total de una compra y lo que se pagó de ella. */
export function cuentasDeCompra(c) {
  const total = c.renglones.reduce((a, r) => a + r.monto, 0);
  const falta = c.pagada ? 0 : Math.min(total, c.faltaPagar);
  return { total, pagado: total - falta, falta };
}

/** Lo comprado de cada material de la lista (por su clave): cantidad y plata. */
export function compradoPorMaterial(compras = []) {
  const por = new Map();
  compras.forEach((c) => c.renglones.filter((r) => r.material).forEach((r) => {
    const x = por.get(r.material) ?? { cantidad: 0, monto: 0 };
    x.cantidad = Math.round((x.cantidad + r.cantidad) * 100) / 100;
    x.monto += r.monto;
    por.set(r.material, x);
  }));
  return por;
}

/**
 * La lista de materiales con lo ya comprado: cada material dice cuánto se compró y cuánto falta (y su plata a los
 * precios del presupuesto). Lo que se compró de más no resta de otros materiales.
 * @returns materiales [{ ...m, comprado, faltaCantidad, faltaMonto }]
 */
export function materialesConCompras(materiales, compras = [], terminado = new Map()) {
  const por = compradoPorMaterial(compras);
  return materiales.map((m) => {
    const comprado = por.get(m.clave)?.cantidad ?? 0;
    // v1.70: lo de las partes terminadas tampoco falta (ver partesObra.js).
    const deTerminadas = terminado.get(m.clave) ?? 0;
    const faltaCantidad = Math.max(0, Math.round((m.cantidad - comprado - deTerminadas) * 100) / 100);
    const unitario = m.cantidad > 0 ? m.subtotal / m.cantidad : m.precio ?? 0;
    return { ...m, comprado, deTerminadas, faltaCantidad, faltaMonto: Math.round(faltaCantidad * unitario) };
  });
}

/**
 * Total, gastado y lo que falta (de materiales).
 *   gastado = todo lo comprado (lo pagado y lo que se debe de esas compras)
 *   falta   = lo que falta comprar a los precios del presupuesto (material por material), menos los tickets sueltos
 *             (plata que no se sabe a qué material fue: se descuenta del total)
 * @param totalMateriales el total de materiales del presupuesto
 */
export function resumenDeCompras(materiales, compras = [], totalMateriales = 0, terminado = new Map()) {
  const conCompras = materialesConCompras(materiales, compras, terminado);
  const cuentas = compras.map(cuentasDeCompra);
  const gastado = cuentas.reduce((a, c) => a + c.total, 0);
  const deuda = cuentas.reduce((a, c) => a + c.falta, 0);
  const sueltos = compras.reduce((a, c) => a + c.renglones.filter((r) => !r.material).reduce((b, r) => b + r.monto, 0), 0);
  const compradoDeLista = materiales.length > 0 ? conCompras.reduce((a, m) => a + (m.subtotal - m.faltaMonto), 0) : 0;
  // Lo que falta: el total menos lo que ya está comprado de la lista (a precio del presupuesto) y los tickets.
  const falta = Math.max(0, Math.round(totalMateriales - compradoDeLista - sueltos));
  return { gastado, deuda, pagado: gastado - deuda, falta, sueltos, compras: compras.length, materiales: conCompras };
}

// ---------- contratistas ----------

/**
 * Los trabajos (rubros) de cada contratista, con lo contratado, lo pagado y lo que falta. Los rubros sin contratista
 * que no son de materiales quedan en "Sin asignar".
 * @param cuentasDe (rubro) => { contratado, pagado, saldo } (cuentasDelRubro)
 */
export function trabajosPorContratista(seguimiento, cuentasDe) {
  const contratistas = seguimiento?.contratistas ?? [];
  const rubros = (seguimiento?.rubros ?? []).filter((r) => !esDeMateriales(r));
  const grupo = (c, lista) => {
    const cuentas = lista.map((r) => ({ rubro: r, ...cuentasDe(r) }));
    const suma = (k) => cuentas.reduce((a, x) => a + x[k], 0);
    return { contratista: c, trabajos: cuentas, contratado: suma('contratado'), pagado: suma('pagado'), falta: suma('saldo') };
  };
  const grupos = contratistas.map((c) => grupo(c, rubros.filter((r) => r.contratista === c.id)));
  const sinAsignar = rubros.filter((r) => !contratistas.some((c) => c.id === r.contratista));
  if (sinAsignar.length) grupos.push(grupo(null, sinAsignar));
  return grupos;
}

/** ¿Es un rubro de materiales (de un proveedor o de una instalación)? Esos no son trabajos de un contratista. */
export const esDeMateriales = (r) => r.origen === 'materiales' || r.origen.startsWith('proveedor:') || r.origen.startsWith('instalacion:');

/** ¿Lo que dice el presupuesto de esa parte es de materiales? (mismo criterio que esDeMateriales, por el origen) */
export const esParteDeMateriales = (p) => esDeMateriales({ origen: p.origen ?? '' });

/**
 * v1.222 (Leandro: "en avance y contratistas tengo materiales comprados… conviene moverlos a finanzas"):
 * el seguimiento visto de a una parte.
 *   - 'trabajos': los rubros de la gente que trabaja (los de Avance y contratistas), sin las compras de materiales;
 *   - 'materiales': los rubros de cada proveedor, con todas las compras (las que no son de ningún rubro también son
 *     plata pagada en materiales; ver resumenSeguimiento).
 * Devuelve un seguimiento con esos rubros, para usar las mismas cuentas (resumenSeguimiento, cuentasDelRubro).
 */
export function seguimientoDe(seguimiento, vista) {
  const rubros = seguimiento?.rubros ?? [];
  if (vista === 'trabajos') return { ...seguimiento, rubros: rubros.filter((r) => !esDeMateriales(r)), compras: [] };
  if (vista === 'materiales') return { ...seguimiento, rubros: rubros.filter(esDeMateriales) };
  return seguimiento;
}

/**
 * Para los proyectos de antes: una lista de contratistas armada con los nombres de "Quién" de los trabajos
 * (no de los de materiales), y cada trabajo apuntando al suyo.
 */
export function contratistasDesdeQuien(rubros) {
  const contratistas = [];
  const conContratista = rubros.map((r) => {
    if (r.contratista != null || esDeMateriales(r) || !(r.quien ?? '').trim()) return { contratista: null, ...r };
    const nombre = r.quien.trim();
    let c = contratistas.find((x) => x.nombre.toLowerCase() === nombre.toLowerCase());
    if (!c) { c = contratistaNuevo(contratistas, nombre); contratistas.push(c); }
    return { ...r, contratista: c.id };
  });
  return { contratistas, rubros: conContratista };
}

// ---------- validación ----------

const FECHA = /^\d{4}-\d{2}-\d{2}$/;
const monto = (n) => Number.isFinite(n) && n >= 0 && n <= 1e13;
const texto = (t, n) => typeof t === 'string' && t.length <= n;

/** Error de una compra (o null). */
export function errorDeCompra(c) {
  if (!c || typeof c.fecha !== 'string' || !FECHA.test(c.fecha)) return 'Fecha inválida';
  if (!texto(c.proveedor, 60) || !texto(c.nota, 120)) return 'Texto demasiado largo';
  if (typeof c.pagada !== 'boolean' || !monto(c.faltaPagar)) return 'Lo que falta pagar no puede ser negativo';
  if (!Array.isArray(c.renglones)) return 'Renglones inválidos';
  const malo = c.renglones.find((r) => !texto(r.material, 80) || !(r.renglon === undefined || texto(r.renglon, 80)) || !texto(r.nombre, 80) || !texto(r.unidad, 20) || !texto(r.para, 60)
    || !(Number.isFinite(r.cantidad) && r.cantidad >= 0 && r.cantidad <= 1e6) || !monto(r.monto));
  return malo ? 'Revisá los renglones: cantidad y monto no negativos' : null;
}

export function errorDeContratista(c) {
  if (!c || !texto(c.nombre, 60) || !texto(c.oficio, 60) || !texto(c.telefono, 40)) return 'Texto demasiado largo';
  return null;
}

// ---------- v1.147: filtrar las compras por "para qué" y por proveedor ----------
// Pedido de Leandro: "me falta un filtro de materiales por obra, el pozero me pidió materiales que compré en otro
// corralón, quiero agregarlos y diferenciarlos, como los de los pilotines y la estructura".

/** La parte de un renglón, para agrupar: "Pozo séptico" y "pozo séptico " son la misma; vacío = "Sin decir para qué". */
export const SIN_PARTE = 'Sin decir para qué';
const clavePara = (texto) => (texto ?? '').trim().toLowerCase();

/**
 * Las partes (el "para qué" de los renglones) con lo gastado en cada una, de la que más se gastó a la que menos.
 * @returns [{ para, total, compras, proveedores: [nombres] }]
 */
export function partesDeCompras(compras = []) {
  const porClave = new Map();
  compras.forEach((c) => (c.renglones ?? []).forEach((r) => {
    const k = clavePara(r.para) || SIN_PARTE.toLowerCase();
    const g = porClave.get(k) ?? { para: (r.para ?? '').trim() || SIN_PARTE, total: 0, compras: new Set(), proveedores: new Set() };
    g.total += Number(r.monto) || 0;
    g.compras.add(c.id);
    if (c.proveedor?.trim()) g.proveedores.add(c.proveedor.trim());
    porClave.set(k, g);
  }));
  return [...porClave.values()].map((g) => ({ ...g, compras: g.compras.size, proveedores: [...g.proveedores] }))
    .sort((a, b) => b.total - a.total);
}

/** Los proveedores (corralones) de las compras, sin repetir. */
export const proveedoresDeCompras = (compras = []) => [...new Set(compras.map((c) => c.proveedor?.trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b));

/**
 * Las compras que tienen algo de esa parte y de ese proveedor (null = todas), con lo de ESA parte sumado.
 * @returns [{ compra, renglones (los de la parte), totalParte }]
 */
export function comprasFiltradas(compras = [], para = null, proveedor = null) {
  const k = para === null ? null : (para === SIN_PARTE ? '' : clavePara(para));
  return compras.filter((c) => proveedor === null || (c.proveedor?.trim() ?? '') === proveedor).map((c) => {
    const renglones = (c.renglones ?? []).filter((r) => k === null || clavePara(r.para) === k);
    return { compra: c, renglones, totalParte: renglones.reduce((a, r) => a + (Number(r.monto) || 0), 0) };
  }).filter((x) => k === null || x.renglones.length > 0);
}
