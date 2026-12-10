// ==========================================================
// Excel de la obra (v1.26; v1.28: 4 hojas como máximo, según lo elegido)
// ----------------------------------------------------------
// Arma las hojas (filas y columnas) a partir de lo que ya calcula la app.
// El archivo en sí lo hace xlsx.js.
//
//   Obra      datos de la obra, medidas del 3D y presupuesto (cantidad, precio, subtotal)
//   Paredes   cada pared: cotas, piezas (perfil, largo, cantidad), aberturas y revestimiento
//   Plantas   piso, entrepiso y techo: piezas de cada uno
//   Cortes    cómo cortar cada barra
// ==========================================================

import { crearXlsx } from './xlsx.js';
import { nombreDePared as nombreSinLetra } from '../motor/geometria.js';
import { NOMBRE_PLANTA } from '../motor/planos.js';
import { listaDePerfiles, listaDeAberturas, resumenDeAberturas, plantasElegidas } from './listasDePlanos.js';
import { agruparBarras } from './cortesAgrupados.js';
import { fechaLegible } from '../motor/seguimiento.js';

const m = (n) => Math.round(n * 100) / 100; // metros con 2 decimales

/** Tabla de piezas agrupadas (la lista para cortar de una pared o planta). */
const filasDePiezas = (lista) => [
  { negrita: true, celdas: ['Pieza', 'Perfil', 'Largo (m)', 'Cantidad', 'Metros'] },
  ...lista.map((g) => [g.nombre, g.perfil, g.largo, g.cantidad, m(g.largo * g.cantidad)]),
  { negrita: true, celdas: ['Total', '', '', lista.reduce((a, g) => a + g.cantidad, 0), m(lista.reduce((a, g) => a + g.largo * g.cantidad, 0))] },
];

/** Nombre de una pared como en la pantalla: "Frente (A)" o la etiqueta propia "Patio (B)". */
export function nombreDePared(lado, params) {
  return `${nombreSinLetra(lado, params)} (${lado})`;
}

/** Filas de una pared (para la hoja "Paredes", una abajo de la otra). */
/** @param sinEstructura v1.60: para el proveedor de paneles (sin columnas, fajas ni piezas; sin las aberturas a futuro). */
function filasDePared(v, params, sinEstructura = false) {
  const [h1, h2] = v.alturas;
  const aberturas = sinEstructura ? v.aberturas.filter((a) => !a.futura) : v.aberturas;
  return [
    { negrita: true, celdas: [`Pared ${nombreDePared(v.lado, params)} — vista desde afuera`, `Largo ${m(v.largo)} m · alto ${m(h1)} m${Math.abs(h1 - h2) > 0.005 ? ` a ${m(h2)} m` : ''}`] },
    ...(sinEstructura ? [] : [
      ['Columnas y jambas en (m desde la esquina izq.)', ...v.cotas.columnas],
      ['Horizontales (fajas) a (m desde el piso)', ...(v.cotas.fajas.length ? v.cotas.fajas : ['sin fajas'])],
      ...filasDePiezas(v.lista),
    ]),
    ...(aberturas.length ? [
      { negrita: true, celdas: ['Abertura', 'Tipo', 'Ancho (m)', 'Alto (m)', 'Antepecho (m)', 'Desde esquina izq. (m)'] },
      ...aberturas.map((a) => [`#${a.numero}${a.etiqueta ? ` ${a.etiqueta}` : ''}${a.futura ? ' (a futuro: solo el marco)' : ''}`, a.tipo, a.ancho, a.alto, a.medido ?? a.antepecho, m(a.desde)]),
    ] : []),
    ...(v.revestimiento.length ? [
      { negrita: true, celdas: ['Revestimiento', 'Tipo', 'Qué pedir'] },
      ...v.revestimiento.map((r) => [r.cara, r.nombre, r.detalle]),
    ] : []),
    // v1.63: cada tira de panel con su ancho, lo que se pide y sus cortes.
    // v1.96: un bloque por tramo de panel.
    ...(v.panelesTramos ?? (v.paneles ? [v.paneles] : [])).flatMap((pn) => [
      { negrita: true, celdas: [pn.tramo ? `Tramo ${pn.tramo} (${pn.nombre}, desde ${pn.offsetX.toFixed(2)} m): tira` : 'Tira (desde la esquina izq.)', 'Ancho (m)', 'Pedir (m)', 'Cortes'] },
      ...pn.tiras.map((t) => [`Tira ${t.n}`, Math.round(t.ancho * 100) / 100,
        t.deRetazo ? `del retazo de ${t.deRetazo}` : t.pedidos.map((l) => l.toFixed(2)).join(' + '), t.cortes.join(' · ') || 'entera']),
    ]),
    [],
  ];
}

/** Qué partes van, si no se dice (el Excel completo). */
export const PARTES_EXCEL = { resumen: true, medidas: true, presupuesto: true, cortes: true, paredes: true, plantas: true, listaCanos: true, listaAberturas: true, seguimiento: true, compras: true,
  instElectrica: true, instAgua: true, instDesague: true, instGas: true, instEquipos: true };

/**
 * Hojas del libro (v1.28: pocas hojas, como el PDF): "Obra" (datos, medidas y presupuesto),
 * "Paredes" (todas, una abajo de la otra), "Plantas" y "Cortes", según lo elegido.
 * @param {object} datos { nombre, params, vistas: { paredes, plantas }, items, total, gruposCortes, proveedor, pago, resumen, medidas }
 * @param {object} partes { resumen, medidas, presupuesto, cortes, paredes, plantas } (true = va)
 */
export function hojasDeObra({ nombre, params, vistas, items, total, gruposCortes = [], proveedor = '', pago = '', resumen = [], medidas = [], plan = null, materiales = [], aberturas = [], cierre = null, seguimiento = null, instalaciones = [], compras = null }, partes = PARTES_EXCEL) {
  const fecha = new Date().toLocaleDateString('es-AR');
  const hojas = [];

  const obra = [
    { negrita: true, celdas: [nombre || 'Proyecto sin nombre'] },
    [`Pollo Calculator · ${fecha}${proveedor ? ` · ${proveedor}` : ''}${pago ? ` · ${pago}` : ''}`],
    [],
  ];
  if (partes.resumen && resumen.length) {
    obra.push({ negrita: true, celdas: ['Datos de la obra'] }, ...resumen.map(([que, como]) => [que, como]), []);
  }
  if (partes.medidas && medidas.length) {
    obra.push({ negrita: true, celdas: ['Medidas tomadas en el 3D'] }, ...medidas.map((md) => [md.nombre, md.texto]), []);
  }
  if (partes.presupuesto && materiales.length) {
    // v1.31.0: todo lo que lleva la obra, por material y sin proveedor (lo primero que se mira).
    obra.push({ negrita: true, celdas: ['Lista de materiales', 'Tipo, medidas y espesor', 'Cantidad', 'Unidad', 'Peso (kg)'] },
      ...materiales.map((m) => [m.nombre, [m.ficha, m.medidas && `Medidas: ${m.medidas}`].filter(Boolean).join(' — '),
        m.cantidad, m.largoBarra ? `${m.unidad} de ${m.largoBarra} m` : (m.unidad ?? ''), m.kgPorBarra ? Math.round(m.kgPorBarra * m.cantidad) : '']),
      []);
  }
  if (partes.presupuesto) {
    obra.push(
      { negrita: true, celdas: ['Insumo', 'Perfil o descripción', 'Cantidad', 'Unidad', 'Precio unit.', 'Subtotal'] },
      ...items.filter((i) => i.cantidad > 0).map((i) => [
        i.nombre, i.perfil ?? '', i.cantidad, i.unidad ?? '', { pesos: i.precio }, { pesos: i.subtotal },
      ]),
      { negrita: true, celdas: [plan && plan.compras.length > 0 ? `Total con ${proveedor || 'el proveedor elegido'} (sin lo que no vende)` : 'TOTAL', '', '', '', '', { pesos: total }] },
    );
    // v1.29: plan de compra (con más de un proveedor): a quién comprarle cada material, contando el flete.
    if (plan && plan.compras.length > 0) {
      obra.push([], { negrita: true, celdas: ['TOTAL DE LA OBRA — plan de compra (contando el flete)', '', '', '', '', { pesos: plan.total }] });
      plan.compras.forEach((c) => {
        obra.push({ negrita: true, celdas: [c.proveedor.nombre, '', '', '', '', { pesos: c.total }] });
        // v1.30.3: por material (lo que se le pide), con las medidas de lo que se vende a medida.
        // v1.30.4: con la ficha (tipo, medidas, espesor) y el largo de barra en la unidad.
        c.materiales.forEach((m) => obra.push([`  ${m.nombre}`, [m.ficha, m.medidas && `Medidas: ${m.medidas}`].filter(Boolean).join(' — '),
          m.cantidad, m.largoBarra ? `${m.unidad} de ${m.largoBarra} m` : (m.unidad ?? ''), { pesos: m.precio }, { pesos: m.subtotal }]));
        obra.push(['  Flete', '', '', '', '', { pesos: c.flete }]);
      });
      if (plan.nadieVende.length) obra.push([`Ningún proveedor vende: ${plan.nadieVende.join(', ')}`]);
    }
    // v1.46: de los materiales al precio de la obra (mano de obra, imprevistos, ganancia, IVA).
    if (cierre?.conCierre) {
      obra.push([], { negrita: true, celdas: ['Precio de la obra'] },
        ...cierre.renglones.map((r) => (r.subtotal
          ? { negrita: true, celdas: [`= ${r.concepto}`, '', '', '', '', { pesos: r.monto }] }
          : [`${r.clave === 'materiales' ? '' : '+ '}${r.concepto}`, r.detalle, '', '', '', { pesos: r.monto }])),
        { negrita: true, celdas: ['PRECIO DE LA OBRA', '', '', '', '', { pesos: cierre.total }] });
    }
  }
  if (obra.length > 3) hojas.push({ nombre: 'Obra', anchos: [30, 60, 10, 10, 14, 16], filas: obra });

  if (partes.paredes && vistas.paredes.length) {
    hojas.push({
      nombre: 'Paredes',
      anchos: [40, 32, 12, 10, 12, 14],
      filas: [
        ['Cada pared vista desde afuera: medidas desde la esquina izquierda y desde el piso.'],
        [],
        ...vistas.paredes.flatMap((v) => filasDePared(v, params, partes.paredesSinEstructura === true)),
      ],
    });
  }

  const plantas = plantasElegidas(vistas.plantas, partes); // v1.42: solo las partes elegidas
  if (partes.plantas && plantas.length) {
    hojas.push({
      nombre: 'Plantas',
      anchos: [28, 32, 12, 10, 12],
      filas: plantas.flatMap((p) => [
        { negrita: true, celdas: [`${NOMBRE_PLANTA[p.nivel]} — vista desde arriba`, `${m(p.largo)} x ${m(p.ancho)} m`] },
        ...filasDePiezas(p.lista),
        [],
      ]),
    });
  }

  // v1.42: caños y perfiles (para comprar y dónde va cada uno) y aberturas, como en el PDF.
  if (partes.listaCanos) {
    const { compra, usos } = listaDePerfiles(items, materiales, partes);
    if (compra.length) {
      hojas.push({
        nombre: 'Caños',
        anchos: [44, 40, 10, 12, 10],
        filas: [
          { negrita: true, celdas: ['Perfil', 'Tipo, medidas y espesor', 'Barras', 'Largo de barra (m)', 'Peso (kg)'] },
          ...compra.map((c) => [c.perfil, c.ficha, c.barras, c.largoBarra, c.kilos ?? '']),
          [],
          { negrita: true, celdas: ['Dónde va', 'Perfil', 'Piezas', 'Metros'] },
          ...usos.map((u) => [u.parte, u.perfil, u.piezas, u.metros]),
        ],
      });
    }
  }
  // v1.57: instalaciones: los tramos (largo y curvas) y la lista de materiales de cada sistema elegido.
  const OPCION_DE_SISTEMA = { electrica: 'instElectrica', agua: 'instAgua', desague: 'instDesague', gas: 'instGas', equipos: 'instEquipos' };
  const sistemas = instalaciones.filter((s) => partes[OPCION_DE_SISTEMA[s.sistema]]);
  if (sistemas.length) {
    const filas = [];
    sistemas.forEach((s) => {
      filas.push({ negrita: true, celdas: [s.sistema === 'equipos' ? 'Equipos: aires, salamandra y solar' : `Instalación ${s.nombre.toLowerCase()}`] });
      if (s.tramos.length) {
        filas.push({ negrita: true, celdas: ['Tramo', 'Caño o canalización', 'Largo (m)', 'Curvas'] });
        s.tramos.forEach((t) => filas.push([t.nombre, t.material, Math.round(t.largo * 100) / 100, t.curvas]));
      }
      filas.push({ negrita: true, celdas: ['Material', 'Unidad', 'Cantidad', 'Precio', 'Total'] });
      s.materiales.forEach((m) => filas.push([m.nombre, m.unidad, m.cantidad, { pesos: m.precio }, { pesos: m.total }]));
      filas.push({ negrita: true, celdas: ['Total', '', '', '', { pesos: s.total }] }, []);
    });
    hojas.push({ nombre: 'Instalaciones', anchos: [40, 30, 12, 14, 14], filas });
  }
  if (partes.listaAberturas && params.tipoProyecto === 'construccion' && aberturas.length) {
    const lista = listaDeAberturas(aberturas, params);
    hojas.push({
      nombre: 'Aberturas',
      anchos: [5, 26, 24, 10, 10, 12, 36],
      filas: [
        { negrita: true, celdas: [`Aberturas: ${resumenDeAberturas(lista)}`] },
        { negrita: true, celdas: ['#', 'Tipo', 'Pared', 'Ancho (m)', 'Alto (m)', 'Antepecho (m)', 'Dónde (vista desde afuera)'] },
        ...lista.map((x) => [x.numero, x.etiqueta ? `${x.tipo} · ${x.etiqueta}` : x.tipo, x.pared, x.ancho, x.alto, x.antepecho, x.ubicacion]),
      ],
    });
  }

  // v1.50: seguimiento de la obra (informeDeSeguimiento): resumen, cada rubro y sus pagos.
  if (partes.seguimiento && (seguimiento?.rubros.length || seguimiento?.finanzas)) {
    const r = seguimiento.resumen;
    const filas = [
      { negrita: true, celdas: ['Seguimiento de la obra'] },
      ['Presupuestado', { pesos: r.presupuestado }], ['Contratado', { pesos: r.contratado }], ['Pagado', { pesos: r.pagado }],
      ['Falta pagar', { pesos: r.saldo }], ['Terminados', `${r.terminados} de ${r.rubros}`], [],
      { negrita: true, celdas: ['Rubro', 'Quién', 'Estado', 'Contratado', 'Pagado', 'Falta', 'Contrato', 'Terminado'] },
    ];
    seguimiento.rubros.forEach((x) => {
      filas.push({ negrita: true, celdas: [x.nombre, x.quien, x.estado, { pesos: x.contratado }, { pesos: x.pagado },
        { pesos: x.falta }, fechaLegible(x.fechaContrato), fechaLegible(x.fechaFin)] });
      x.pagos.forEach((p) => filas.push([`  Pago ${fechaLegible(p.fecha)}`, p.medio, p.nota, '', { pesos: p.monto }]));
      if (x.detalle) filas.push([`  ${x.detalle}`]);
    });
    // v1.54: total por proveedor o contratista.
    if (seguimiento.porQuien?.length) {
      filas.push([], { negrita: true, celdas: ['Por proveedor o contratista', 'Rubros', '', 'Total', 'Pagado', 'Falta'] });
      seguimiento.porQuien.forEach((g) => filas.push([g.quien, g.rubros.join(', '), '', { pesos: g.contratado }, { pesos: g.pagado }, { pesos: g.falta }]));
    }
    // v1.54: terreno, créditos y acreedores (cada uno en su moneda: los dólares van como número, sin formato de pesos).
    const fz = seguimiento.finanzas;
    if (fz) {
      filas.push([], { negrita: true, celdas: ['Terreno y créditos', 'Moneda', 'Cuotas', 'Total', 'Pagado', 'Falta'] });
      const monto = (n, m) => (m === 'USD' ? Math.round(n) : { pesos: n });
      fz.compromisos.forEach((c) => filas.push([c.nombre, c.moneda, c.cuotas, monto(c.total, c.moneda), monto(c.pagado, c.moneda), monto(c.falta, c.moneda)]));
      if (fz.acreedores.length) {
        filas.push([], { negrita: true, celdas: ['Acreedor', 'Le debés'] });
        fz.acreedores.forEach((a) => filas.push([a.nombre, a.debes]));
      }
    }
    hojas.push({ nombre: 'Seguimiento', anchos: [34, 22, 14, 14, 14, 14, 12, 12], filas });
  }

  // v1.74: la lista de compras (por proveedor, con lo que falta) y las compras hechas.
  if (partes.compras && compras && (compras.grupos.length || compras.compras.length)) {
    const t = compras.totales;
    const filas = [
      { negrita: true, celdas: ['Lista de compras'] },
      ['Total', { pesos: t.total }], ['Falta comprar', { pesos: t.falta }], ['Retirado sin pagar', { pesos: t.sinPagar }],
      ['Ya gastado', { pesos: compras.gastado }], ['Debés de compras', { pesos: compras.debe }], [],
    ];
    compras.grupos.forEach((g) => {
      filas.push({ negrita: true, celdas: [g.nombre, '', '', '', { pesos: g.total }, { pesos: g.falta }] });
      filas.push({ negrita: true, celdas: ['Material', 'Para', 'Cantidad', 'Estado', 'Subtotal', 'Falta'] });
      g.filas.forEach((f) => filas.push([f.material, `${f.parte} · ${f.uso}`, f.cantidad, f.estado, f.subtotal ? { pesos: f.subtotal } : '', f.falta]));
      filas.push([]);
    });
    if (compras.compras.length) {
      filas.push({ negrita: true, celdas: ['Compras hechas'] }, { negrita: true, celdas: ['Fecha', 'Proveedor', 'Qué', 'Nota', 'Total', 'Falta pagar'] });
      compras.compras.forEach((c) => filas.push([fechaLegible(c.fecha), c.proveedor, c.que, c.nota, { pesos: c.total }, { pesos: c.falta }]));
    }
    hojas.push({ nombre: 'Compras', anchos: [36, 40, 18, 28, 14, 10], filas });
  }

  if (partes.cortes && gruposCortes.length) {
    const filas = [{ negrita: true, celdas: ['Cómo cortar cada barra'] }, []];
    gruposCortes.filter((g) => g.cortes.totalBarras > 0).forEach((g) => {
      filas.push({ negrita: true, celdas: [`${g.renglones.map((r) => r.nombre).join(' + ')} — ${g.perfil}`, `${g.cortes.totalBarras} barras de ${g.largoBarra} m`] });
      // v1.28: las barras que se cortan igual, juntas ("16 barras: 6.06").
      filas.push({ negrita: true, celdas: ['Barras', 'Piezas (m)', 'Sobrante (m)'] });
      agruparBarras(g.cortes, g.largoReal).forEach((b) => filas.push([b.veces, b.piezas.map((x) => x.toFixed(2)).join(' + '), b.sobra]));
      filas.push([]);
    });
    hojas.push({ nombre: 'Cortes', anchos: [40, 50, 14], filas });
  }
  return hojas;
}

/** El archivo .xlsx de la obra (con las partes elegidas). */
export const libroDeObra = (datos, partes) => crearXlsx(hojasDeObra(datos, partes));
