import { fichaDePerfil, kgPorMetro } from './perfiles.js';
// ==========================================================
// PROVEEDORES Y PRECIOS (v1.25): comparar presupuestos
// ----------------------------------------------------------
// Antes cada material tenía UN precio. Ahora el herrero carga sus
// proveedores y, en cada material, el precio de cada uno:
//
//   proveedor (en el catálogo, categoria 'proveedor'):
//     { id, categoria: 'proveedor', nombre, recargoTarjeta, nota, flete, fleteGratisDesde }
//       recargoTarjeta   = % que cobra de más con tarjeta (ej. 12)
//       flete            = $ por pedido (v1.29), se suma una vez si se le compra algo
//       fleteGratisDesde = compra desde la que no cobra flete (0 = siempre cobra)
//       moneda, dolar    = v1.81: 'USD' si cotiza en dólares (ALPANEL) y a cuántos pesos el dólar (lo carga
//                          Leandro). Sus precios se guardan en dólares (como se los pasan) y se pasan a pesos en
//                          precioEn: el resto de la app ve pesos. El flete sigue en pesos.
//
//   Material SIN precio en un proveedor = ese proveedor NO LO VENDE (v1.29).
//
//   material con precio (perfil de la lista, revestimiento, OSB, pilotines…):
//     precios: { <idProveedor>: { efectivo, tarjeta } }
//       efectivo = precio en efectivo (null = ese proveedor no lo tiene / no lo pasó)
//       tarjeta  = precio con tarjeta propio; null = efectivo + recargo del proveedor
//
// El presupuesto se calcula con UN proveedor y una forma de pago
// (`aplicarProveedor` deja el precio elegido en `precio`, que es lo que
// lee el resto del motor), o con "el más barato de cada material".
//
// Los usos de un perfil (Columnas, Zanca…) no tienen precio propio: toman
// el de su perfil (ver perfiles.js / resolverCatalogo).
// ==========================================================

export const FORMAS_DE_PAGO = ['efectivo', 'tarjeta'];
/** Proveedor "virtual": cada material con el proveedor que lo tiene más barato. */
export const MAS_BARATO = 'mas-barato';
/** v1.72: "no se lo compro a nadie" (lo consigo yo o ya lo tengo): el renglón sale del plan de compra. */
export const NINGUNO = 'ninguno';
/**
 * v1.93 (Leandro: "los ladrillos y varillas para el tapial son una idea, no será un gasto próximo"): un renglón "a
 * futuro" no se compra todavía: no entra al total ni a lo que falta, y se muestra aparte con lo que costaría.
 */
export const A_FUTURO = 'futuro';
export const LIMITES_RECARGO = { min: 0, max: 100 }; // %
export const LIMITES_FLETE = { min: 0, max: 100000000 }; // $ (v1.29)

/** Proveedor con el que arranca un proyecto (y al que pasan los precios de antes de v1.25). */
export const PROVEEDOR_INICIAL = { id: 'prov-1', categoria: 'proveedor', nombre: 'Mi proveedor', recargoTarjeta: 0, nota: '', flete: 0, fleteGratisDesde: 0 };

export const esProveedor = (item) => item?.categoria === 'proveedor';
/**
 * Los proveedores con los que se trabaja. v1.70 (Leandro: "Vastek y gramabi son proveedores que ya descarté:
 * deberían no aparecer más"): los DESCARTADOS no cuentan (ni en el presupuesto, ni en "el más barato", ni en las
 * listas de precios); quedan guardados, con sus precios, por si se vuelven a usar.
 */
export const proveedoresDe = (catalogo) => catalogo.filter((i) => esProveedor(i) && !i.descartado);
/** v1.70: todos, también los descartados (para la lista de Materiales → Proveedores). */
export const todosLosProveedores = (catalogo) => catalogo.filter(esProveedor);

/**
 * ¿Este renglón del catálogo tiene precios por proveedor?
 * Todos menos los usos de perfil ('perfil': el precio es de su perfil de la lista) y los proveedores.
 */
export const llevaPrecios = (item) => item && item.categoria !== 'perfil' && item.categoria !== 'proveedor';

const esPrecio = (n) => Number.isFinite(n) && n >= 0;
/** v1.81: el proveedor cotiza en dólares (con un dólar cargado). */
export const enDolares = (proveedor) => proveedor?.moneda === 'USD';
/** v1.81: un precio de ese proveedor, en pesos (los de dólares x su dólar). */
export const aPesos = (valor, proveedor) => (enDolares(proveedor) ? Math.round(valor * (proveedor.dolar > 0 ? proveedor.dolar : 0)) : valor);
export const LIMITES_DOLAR = { min: 0, max: 1e6 };

/**
 * v1.81: un precio escrito a mano: "38.000" y "38000" (pesos, el punto separa los miles), "245,50" o "245.5" (con
 * decimales: los dólares). Devuelve el número (redondeado al centavo) o null si no es un precio.
 */
export function leerPrecio(texto) {
  const t = String(texto ?? '').trim().replace(/^(US)?\$\s*/i, '');
  if (t === '') return null;
  const limpio = /^\d+\.\d{1,2}$/.test(t) ? t : t.replace(/\./g, '').replace(',', '.');
  const n = Number(limpio);
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : null;
}
const esMonto = (n) => Number.isFinite(n) && n >= LIMITES_FLETE.min && n <= LIMITES_FLETE.max;

/**
 * v1.77: precio de una barra cargado por kilo (muchos corralones cotizan el hierro en $/kg):
 * $/kg × kg por metro del perfil × largo de la barra. null si el perfil no tiene peso (ej. un "otro" sin kg/m).
 */
export function precioBarraPorKg(item, porKg) {
  if (!esPrecio(porKg) || item?.categoria !== 'hierro') return null;
  const kgBarra = kgPorMetro(item) * (item.largoBarra || 0);
  return kgBarra > 0 ? Math.round(porKg * kgBarra) : null;
}

/**
 * v1.77: el precio de un material en un proveedor con un campo cambiado ('efectivo', 'tarjeta' o 'porKg').
 * Por barra y por kilo se excluyen: cargar uno borra el otro (así nunca hay dos precios distintos para lo mismo).
 */
export function conPrecioCambiado(anterior = {}, campo, valor) {
  const nuevo = { efectivo: null, tarjeta: null, ...anterior, [campo]: valor };
  if (campo === 'porKg' && valor !== null) nuevo.efectivo = null;
  if (campo === 'efectivo' && valor !== null) delete nuevo.porKg;
  if (campo === 'porKg' && valor === null) delete nuevo.porKg;
  return nuevo;
}

/**
 * Precio en efectivo o con tarjeta de un material en un proveedor; null si ese proveedor no lo tiene.
 * v1.77: un hierro puede tener el precio por kilo (`porKg`) en vez de por barra.
 */
export function precioEn(item, proveedor, pago) {
  const p = item.precios?.[proveedor?.id];
  if (!p) return null;
  const efectivo = esPrecio(p.efectivo) ? p.efectivo : precioBarraPorKg(item, p.porKg);
  if (efectivo === null) return null;
  // v1.81: lo cargado en dólares se pasa a pesos acá (y en ningún otro lado).
  if (pago !== 'tarjeta') return aPesos(efectivo, proveedor);
  if (esPrecio(p.tarjeta)) return aPesos(p.tarjeta, proveedor);
  return Math.round(aPesos(efectivo, proveedor) * (1 + (proveedor.recargoTarjeta ?? 0) / 100));
}

/**
 * Catálogo con el precio del proveedor y la forma de pago elegidos en `precio`.
 * Cada material marca `sinPrecio` si ese proveedor no lo tiene (cuenta $0 y la pantalla avisa).
 * Con MAS_BARATO, cada material toma el menor precio entre los proveedores que lo tienen
 * y guarda de quién es (`proveedorDelPrecio`).
 */
export function aplicarProveedor(catalogo, idProveedor, pago = 'efectivo') {
  const proveedores = proveedoresDe(catalogo);
  if (proveedores.length === 0) return catalogo; // catálogos de prueba o viejos sin proveedores
  const elegido = proveedores.find((p) => p.id === idProveedor) ?? proveedores[0];
  return catalogo.map((item) => {
    if (!llevaPrecios(item)) return item;
    if (idProveedor === MAS_BARATO) {
      const opciones = proveedores
        .map((p) => ({ proveedor: p, precio: precioEn(item, p, pago) }))
        .filter((o) => o.precio !== null)
        .sort((a, b) => a.precio - b.precio);
      if (opciones.length === 0) return { ...item, precio: 0, sinPrecio: true, proveedorDelPrecio: null, idProveedorDelPrecio: null };
      return { ...item, precio: opciones[0].precio, sinPrecio: false, proveedorDelPrecio: opciones[0].proveedor.nombre, idProveedorDelPrecio: opciones[0].proveedor.id };
    }
    const precio = precioEn(item, elegido, pago);
    return { ...item, precio: precio ?? 0, sinPrecio: precio === null, proveedorDelPrecio: elegido.nombre, idProveedorDelPrecio: precio === null ? null : elegido.id };
  });
}

// ---------- Guardado y migración ----------

/** Proveedor guardado: se conserva si es válido (null si no). */
function normalizarProveedor(p) {
  if (typeof p?.id !== 'string' || !p.id) return null;
  const recargo = Number.isFinite(p.recargoTarjeta) && p.recargoTarjeta >= LIMITES_RECARGO.min && p.recargoTarjeta <= LIMITES_RECARGO.max
    ? p.recargoTarjeta : 0;
  return {
    id: p.id,
    categoria: 'proveedor',
    nombre: typeof p.nombre === 'string' && p.nombre.trim() ? p.nombre.slice(0, 60) : 'Proveedor',
    recargoTarjeta: recargo,
    nota: typeof p.nota === 'string' ? p.nota.slice(0, 120) : '',
    // v1.29: flete (los de antes, sin flete).
    flete: esMonto(p.flete) ? p.flete : 0,
    fleteGratisDesde: esMonto(p.fleteGratisDesde) ? p.fleteGratisDesde : 0,
    descartado: p.descartado === true, // v1.70
    preciosAl: typeof p.preciosAl === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(p.preciosAl) ? p.preciosAl : '', // v1.74: cuándo se cargaron sus precios
    moneda: p.moneda === 'USD' ? 'USD' : 'ARS', // v1.81: los de antes, en pesos
    dolar: Number.isFinite(p.dolar) && p.dolar > LIMITES_DOLAR.min && p.dolar <= LIMITES_DOLAR.max ? p.dolar : 0,
  };
}

/** Precios guardados de un material: solo los de proveedores que existen y con números válidos. */
function normalizarPrecios(precios, idsProveedores) {
  if (!precios || typeof precios !== 'object') return {};
  return Object.fromEntries(Object.entries(precios)
    .filter(([id, p]) => idsProveedores.has(id) && p && typeof p === 'object')
    .map(([id, p]) => [id, { efectivo: esPrecio(p.efectivo) ? p.efectivo : null, tarjeta: esPrecio(p.tarjeta) ? p.tarjeta : null,
      ...(esPrecio(p.porKg) ? { porKg: p.porKg } : {}) }])); // v1.77: $/kg (solo hierros)
}

/**
 * Agrega o revisa los proveedores de un catálogo (lo usa normalizarCatalogo).
 * Catálogos de antes de v1.25 (sin proveedores): se crea "Mi proveedor" y el precio
 * de cada material pasa a ser su precio en efectivo ahí. Nada se pierde.
 * @param {object[]} catalogo   ya normalizado (renglones, paneles y lista de perfiles)
 * @param {object[]} guardados  lo que vino guardado (para leer los proveedores)
 */
export function conProveedores(catalogo, guardados = []) {
  const vistos = new Set();
  let proveedores = guardados.filter(esProveedor).map(normalizarProveedor).filter(Boolean)
    .filter((p) => !vistos.has(p.id) && vistos.add(p.id));
  const habiaProveedores = proveedores.length > 0;
  if (!habiaProveedores) proveedores = [{ ...PROVEEDOR_INICIAL }];
  const ids = new Set(proveedores.map((p) => p.id));
  const primero = proveedores[0].id;

  const materiales = catalogo.filter((i) => !esProveedor(i)).map((item) => {
    if (!llevaPrecios(item)) return item;
    const guardado = guardados.find((g) => g.id === item.id);
    const precios = normalizarPrecios(guardado?.precios ?? item.precios, ids);
    // Proyecto de antes de v1.25 (no hay proveedores guardados y el material no tiene `precios`): su precio de
    // siempre, en efectivo, en el primero (también el catálogo de fábrica: los precios de ejemplo de "Mi proveedor").
    // v1.77.1: un material que la app agregó después (soleras PGU, tornillos, cemento…) en un proyecto que YA tiene
    // proveedores queda SIN precio: antes se le ponía el de ejemplo en el primer proveedor y parecía un precio real.
    const sinPrecios = !guardado?.precios && !item.precios;
    if (sinPrecios && !habiaProveedores && esPrecio(item.precio)) precios[primero] = { efectivo: item.precio, tarjeta: null };
    return { ...item, precios };
  });
  return [...materiales, ...proveedores];
}

// ---------- Comparar ----------

/**
 * Lo que no se puede comprar: renglones que se usan (cantidad > 0) y ese proveedor no vende
 * (con "lo más barato", los que no vende ninguno).
 */
export const faltanPrecios = (items) => items.filter((i) => i.cantidad > 0 && i.sinPrecio && !i.sinPrecioCargado).map((i) => i.nombre);

// ---------- Flete y plan de compra (v1.29) ----------

/** Flete de un pedido: nada si no se le compra; gratis desde cierto monto, si el proveedor lo tiene. */
export function costoFlete(proveedor, compra) {
  if (!(compra > 0) || !(proveedor?.flete > 0)) return 0;
  return proveedor.fleteGratisDesde > 0 && compra >= proveedor.fleteGratisDesde ? 0 : proveedor.flete;
}

/**
 * Renglones de flete de un presupuesto ya calculado: uno por proveedor al que se le compra algo.
 * @param items     renglones con precio (cada uno sabe de qué proveedor es: idProveedorDelPrecio)
 * @returns {object[]} renglones { id: 'flete:<prov>', categoria: 'flete', nombre, cantidad, precio, subtotal }
 */
export function renglonesDeFlete(items, catalogo) {
  const compras = new Map();
  items.forEach((i) => {
    if (!(i.cantidad > 0) || i.sinPrecio || !i.idProveedorDelPrecio) return;
    compras.set(i.idProveedorDelPrecio, (compras.get(i.idProveedorDelPrecio) ?? 0) + i.cantidad * (i.precio || 0));
  });
  return proveedoresDe(catalogo).flatMap((p) => {
    const compra = compras.get(p.id) ?? 0;
    const flete = costoFlete(p, compra);
    if (!(compra > 0) || !(p.flete > 0)) return [];
    const detalle = flete === 0 ? `gratis (compra desde ${p.fleteGratisDesde.toLocaleString('es-AR')})` : 'por pedido';
    return [{ id: `flete:${p.id}`, categoria: 'flete', nombre: `Flete ${p.nombre}`, unidad: 'viaje', cantidad: 1, precio: flete, subtotal: flete, detalle, cortes: null }];
  });
}

/** Material con precios de un renglón del presupuesto: el perfil de la lista (usos) o el mismo renglón. */
const materialDe = (item, catalogo) => catalogo.find((m) => m.id === (item.perfilId ?? item.id));

/**
 * Quién vende más barato cada renglón (sin contar el flete), para la columna del presupuesto.
 * @returns {{ id, nombre, precio } | null}  null si nadie lo vende o hay un solo proveedor
 */
export function masBaratoEn(item, catalogo, pago = 'efectivo') {
  const proveedores = proveedoresDe(catalogo);
  const material = materialDe(item, catalogo);
  if (proveedores.length < 2 || !material || !llevaPrecios(material)) return null;
  const opciones = proveedores.map((p) => ({ id: p.id, nombre: p.nombre, precio: precioEn(material, p, pago) }))
    .filter((o) => o.precio !== null).sort((a, b) => a.precio - b.precio);
  return opciones[0] ?? null;
}

const MAXIMO_PROVEEDORES_PLAN = 12; // 2^12 combinaciones: instantáneo

/**
 * Plan de compra: a qué proveedor comprarle cada material para gastar lo menos posible
 * CONTANDO EL FLETE. Prueba todas las combinaciones de proveedores (son pocos) y en cada una
 * le compra cada material al más barato de los elegidos. Gana la que deja menos materiales sin
 * comprar y, entre esas, la más barata. Así, si un proveedor ahorra menos que su flete, no se usa.
 * @param items  renglones de un presupuesto (las cantidades)
 * @returns {{ compras: { proveedor, renglones, subtotal, flete, total }[], total, nadieVende: string[] } | null}
 */
export function planDeCompra(items, catalogo, pago = 'efectivo', asignaciones = {}) {
  const proveedores = proveedoresDe(catalogo).slice(0, MAXIMO_PROVEEDORES_PLAN);
  if (proveedores.length === 0) return null;
  // v1.72 (Leandro: "a cada proveedor debo eliminarle / agregarle productos"): un renglón con proveedor elegido a mano
  // solo se le compra a ese; con NINGUNO no se compra (lo consigue él o ya lo tiene) y no entra al total.
  const elegido = (i) => asignaciones?.[i.id];
  // Cada renglón con lo que cuesta en cada proveedor (null = no lo vende).
  // v1.48: los consumibles estimados sin ningún precio cargado no entran al plan (se ven en la lista de materiales).
  // v1.178: lo presupuestado aparte (un total, ej. el aplicador del poliuretano) no se reparte entre proveedores.
  const usaPlan = (i) => i.cantidad > 0 && i.categoria !== 'flete' && elegido(i) !== NINGUNO && elegido(i) !== A_FUTURO;
  const aparte = items.filter((i) => usaPlan(i) && i.precioDesdeTotal && i.precio > 0);
  const renglones = items.filter((i) => usaPlan(i) && !i.precioDesdeTotal && !i.sinPrecioCargado).map((i) => {
    const material = materialDe(i, catalogo);
    const fijo = elegido(i);
    const precios = proveedores.map((p) => (material && llevaPrecios(material) && (!fijo || fijo === p.id) ? precioEn(material, p, pago) : null));
    return { item: i, precios };
  }).filter((r) => materialDe(r.item, catalogo) && llevaPrecios(materialDe(r.item, catalogo)));

  let mejor = null;
  for (let mascara = 1; mascara < 1 << proveedores.length; mascara++) {
    const usa = (k) => (mascara >> k) & 1;
    const asignacion = renglones.map((r) => {
      let k = -1;
      r.precios.forEach((precio, j) => { if (usa(j) && precio !== null && (k < 0 || precio < r.precios[k])) k = j; });
      return k;
    });
    const faltan = asignacion.filter((k) => k < 0).length;
    const compra = proveedores.map(() => 0);
    asignacion.forEach((k, i) => { if (k >= 0) compra[k] += renglones[i].item.cantidad * renglones[i].precios[k]; });
    const total = compra.reduce((a, c, k) => a + c + costoFlete(proveedores[k], c), 0);
    if (!mejor || faltan < mejor.faltan || (faltan === mejor.faltan && total < mejor.total)) mejor = { faltan, total, asignacion, compra };
  }

  const compras = proveedores.map((p, k) => {
    const suyos = renglones.filter((_, i) => mejor.asignacion[i] === k).map((r) => ({
      id: r.item.id, nombre: r.item.nombre, cantidad: r.item.cantidad, unidad: r.item.unidad,
      precio: r.precios[k], subtotal: r.item.cantidad * r.precios[k],
      // v1.30.3: lo que hace falta para agrupar por material (pedido al proveedor).
      perfil: r.item.perfil, perfilId: r.item.perfilId, largoBarra: r.item.largoBarra, venta: r.item.venta, detalle: r.item.detalle,
      ficha: fichaDeMaterial(r.item, catalogo), // v1.30.4: tipo, medidas y espesor para el pedido
    }));
    const subtotal = mejor.compra[k];
    const flete = costoFlete(p, subtotal);
    return { proveedor: { id: p.id, nombre: p.nombre }, renglones: suyos, materiales: materialesDeCompra(suyos), subtotal, flete, total: subtotal + flete };
  }).filter((c) => c.renglones.length > 0);
  if (aparte.length) {
    const suyos = aparte.map((i) => ({ id: i.id, nombre: i.nombre, cantidad: i.cantidad, unidad: i.unidad, precio: i.precio,
      subtotal: i.cantidad * i.precio, perfil: i.perfil, detalle: i.detalle, ficha: fichaDeMaterial(i, catalogo) }));
    const subtotal = suyos.reduce((a, r) => a + r.subtotal, 0);
    compras.push({ proveedor: { id: 'aparte', nombre: 'Presupuestado aparte' }, renglones: suyos, materiales: materialesDeCompra(suyos), subtotal, flete: 0, total: subtotal });
    mejor.total += subtotal;
  }
  return {
    compras,
    total: Math.round(mejor.total),
    nadieVende: renglones.filter((_, i) => mejor.asignacion[i] < 0).map((r) => r.item.nombre),
    sinVendedor: renglones.filter((_, i) => mejor.asignacion[i] < 0).map((r) => r.item), // v1.78: los renglones (para ir a cargarles el precio)
  };
}

/**
 * Total de la obra (v1.30.2): lo que cuesta TODO.
 * Con más de un proveedor es el total del plan de compra (cada material donde conviene, con flete), porque el
 * total de un solo proveedor deja afuera lo que ese no vende (ej. los paneles de otro proveedor).
 * Con uno solo (o sin plan), es el total del presupuesto de siempre.
 * @param {number} totalProveedor  total con el proveedor elegido (calcularPresupuesto)
 * @param {object|null} plan       resultado de planDeCompra
 * @param {number} cantidadProveedores
 */
export function totalDeLaObra(totalProveedor, plan, cantidadProveedores) {
  return usaPlanDeCompra(plan, cantidadProveedores) ? plan.total : totalProveedor;
}

/** ¿El total de la obra sale del plan de compra? (más de un proveedor y algo para comprar) */
export const usaPlanDeCompra = (plan, cantidadProveedores) => cantidadProveedores > 1 && Boolean(plan?.compras?.length);

/**
 * Lista de materiales de una compra (v1.30.3): lo que se le pide al proveedor, agrupado por MATERIAL y no por
 * dónde se usa. Los renglones del mismo perfil (columnas, zanca, ...) se suman en uno: "Caño 80x80x2.0 · barra
 * de 6 m: 11 barras". Los que se venden a medida (paneles) llevan las medidas a cortar.
 * @param renglones los de una compra del plan ({ id, nombre, perfil, perfilId, largoBarra, venta, detalle, cantidad, unidad, precio })
 * @returns {Array<{ clave, nombre, cantidad, unidad, precio, subtotal, medidas, usos }>}
 */
export function materialesDeCompra(renglones) {
  const porMaterial = new Map();
  for (const r of renglones) {
    const clave = r.perfilId ?? r.id; // mismo perfil de la lista = mismo material
    if (!porMaterial.has(clave)) {
      // v1.30.4: el largo de la barra va con la cantidad ("21 barras de 12 m"), no en el nombre.
      const nombre = r.perfilId ? r.perfil : (r.perfil ? `${r.nombre} — ${r.perfil}` : r.nombre);
      porMaterial.set(clave, { clave, nombre, cantidad: 0, unidad: r.unidad, precio: r.precio, subtotal: 0,
        medidas: r.venta === 'medida' ? r.detalle : null, usos: [],
        largoBarra: r.perfilId ? r.largoBarra : null, ficha: r.ficha?.medidas || null, kgPorBarra: r.ficha?.kgPorBarra || 0 });
    }
    const m = porMaterial.get(clave);
    m.cantidad = Math.round((m.cantidad + r.cantidad) * 100) / 100; // m² con 2 decimales, sin errores de suma
    m.subtotal += r.subtotal;
    m.usos.push(r.nombre);
  }
  return [...porMaterial.values()].filter((m) => m.cantidad > 0);
}

/**
 * Texto del pedido para un proveedor (v1.30.3), para mandar por WhatsApp o mail: solo materiales y cantidades
 * (sin precios: es lo que se le pide, no el presupuesto).
 */
export function textoPedido(compra, nombreProyecto = '') {
  return textoDeMateriales(`Pedido para ${compra.proveedor.nombre}${nombreProyecto ? ` — ${nombreProyecto}` : ''}`, compra.materiales);
}

/** Lista de materiales en texto (v1.31.0): un título y un renglón por material, con ficha, kilos y medidas. */
export function textoDeMateriales(titulo, materiales) {
  const lineas = materiales.map((m) => `• ${cantidadPedida(m)} — ${m.nombre}`
    + (m.ficha ? `\n   ${m.ficha}` : '')
    + (m.kgPorBarra ? `${m.ficha ? ' · ' : '\n   '}≈ ${Math.round(m.kgPorBarra * m.cantidad)} kg` : '')
    + (m.medidas ? `\n   Medidas: ${m.medidas}` : ''));
  return [titulo, ...lineas].join('\n');
}

/** Plural simple de las unidades del presupuesto: barra → barras, placa → placas (m², u, kg quedan igual). */
const PLURALES = { barra: 'barras', placa: 'placas', caja: 'cajas', cartucho: 'cartuchos', rollo: 'rollos' };
const unidadEn = (unidad, cantidad) => (cantidad === 1 ? unidad : PLURALES[unidad] ?? unidad) ?? '';

/** "21 barras de 12 m", "18 placas", "108.4 m²" (v1.30.4: lo primero que lee el proveedor). */
export function cantidadPedida(m) {
  const texto = `${m.cantidad} ${unidadEn(m.unidad, m.cantidad)}`.trim();
  return m.largoBarra ? `${texto} de ${m.largoBarra} m` : texto;
}

/**
 * Ficha del material para el pedido (v1.30.4). Hierros: de la lista de perfiles (tipo y medidas con nombre).
 * Paneles: espesor y ancho útil. El resto: lo que dice su descripción (el nombre ya la lleva).
 */
function fichaDeMaterial(item, catalogo) {
  if (item.perfilId) return fichaDePerfil(catalogo.find((m) => m.id === item.perfilId));
  const m = catalogo.find((x) => x.id === item.id);
  if (m?.categoria === 'panel') {
    const partes = [m.espesor && `Espesor ${m.espesor} mm`, m.anchoUtil && `ancho útil ${Number(m.anchoUtil).toFixed(2)} m`].filter(Boolean);
    return { medidas: partes.join(' · '), kgPorBarra: 0 };
  }
  return null;
}

/**
 * Todos los materiales de la obra, sin proveedor (v1.31.0): lo que hay que comprar, agrupado por material,
 * con su ficha y los kilos. Sirve para ver "qué lleva la obra" antes de pensar dónde comprarlo.
 * @param items     los del presupuesto (calcularPresupuesto)
 * @param catalogo  resuelto (resolverCatalogo), para la ficha de cada perfil
 */
export function listaDeMateriales(items, catalogo) {
  const renglones = items.filter((i) => i.cantidad > 0 && i.categoria !== 'flete').map((i) => ({
    id: i.id, nombre: i.nombre, cantidad: i.cantidad, unidad: i.unidad, precio: i.precio ?? 0, subtotal: i.subtotal ?? 0,
    perfil: i.perfil, perfilId: i.perfilId, largoBarra: i.largoBarra, venta: i.venta, detalle: i.detalle,
    ficha: fichaDeMaterial(i, catalogo),
  }));
  return materialesDeCompra(renglones);
}

/** Kilos de hierro de una lista de materiales (barras enteras). */
export const kilosDeMateriales = (materiales) => materiales.reduce((a, m) => a + (m.kgPorBarra || 0) * m.cantidad, 0);
