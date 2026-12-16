// ==========================================================
// PLANOS PARA EXPORTAR (v1.26): cada pared y cada planta en 2D
// ----------------------------------------------------------
// Pasa las piezas 3D de la estructura a dibujos de taller:
//
//   vistaDePared(e, params, lado, catalogo)  pared vista DESDE AFUERA:
//       x = distancia desde la punta 1 (la esquina izquierda vista desde
//       afuera, como las aberturas), y = altura desde el piso.
//   vistaDePlanta(e, params, nivel, catalogo)  piso, entrepiso o techo
//       vistos desde arriba: x a lo largo (lado A), y a lo ancho.
//
// Cada vista trae sus piezas (con perfil y largo), las cotas y la lista
// de piezas agrupada ("Montante · 60x60 · 1,85 m · 4 u") para cortar.
// Las dibuja PlanosParaImprimir.jsx y las exporta exportarExcel.js.
// ==========================================================

import { panosDeLaPared, panosDelTecho } from './tramosPanel.js'; // v1.96
import { INSUMO, LADOS } from './constantes.js';
import { inicioAbertura } from './validacion.js';
import { cortesDeTiras, retazosEntreParedes, pedazosDeLaTira, rellenosDeLaObra } from './cortesPaneles.js';
import { geometriaLados, nombreDePared } from './geometria.js';
import { listarPiezas, NOMBRE_TIPO_PIEZA } from './estructura.js';
import { medidaVista } from './uniones.js'; // v1.172
import { INSUMO_DE_TIPO } from './piezasAgregadas.js';
import { nombrePerfil } from './perfiles.js';
import { tirasDePano, placasDePano, resumirLargos, REVESTIMIENTO_POR_DEFECTO, encimadosDePano, juntasDePano, tiraDeCadaPedazo, tipoEnPano } from './revestimientos.js';
import { panosPorRevestimiento } from './presupuesto.js';
import { cuentaRevestimiento } from './revestimientos.js'; // v1.173
import { ubicarMueble, tramosDeMesada, TIPOS_MUEBLE } from './interiores.js';
import { ubicarTabique, inicioDePuerta, MEDIO_ESPESOR_TABIQUE } from './tabiques.js';

const cm = (n) => Math.round(n * 100) / 100; // redondeo al cm (metros)
const unicos = (lista) => [...new Set(lista.map(cm))].sort((a, b) => a - b);

/**
 * Perfil con el que se hace una pieza (texto), mirando en este orden:
 * el elegido a mano (`insumo`), el de su pared (`perfilPared`), el de esquina o el de su tipo.
 * @param catalogo  catálogo RESUELTO (los usos ya tienen el nombre de su perfil)
 */
export function perfilDePieza(p, catalogo) {
  if ((!p.insumo || p.ladoPared === 'editada a mano') && p.perfilPared) { // v1.88: lo elegido a mano manda
    const deLaPared = catalogo.find((i) => i.categoria === 'hierro' && i.id === p.perfilPared);
    if (deLaPared) return nombrePerfil(deLaPared);
  }
  const id = p.insumo ?? (p.esquina ? INSUMO.COLUMNA_ESQUINA : INSUMO_DE_TIPO[p.tipo]);
  return catalogo.find((i) => i.id === id)?.perfil ?? '';
}

/** Nombre de taller de un tipo de pieza ("Columna", "Horizontal (faja)"…). */
export const nombreDeTipo = (p) => (p.esquina ? 'Columna de esquina' : NOMBRE_TIPO_PIEZA[p.tipo] ?? p.tipo);

/**
 * Lista para cortar: las piezas iguales (mismo tipo, perfil y largo al cm) juntas.
 * @returns {{ nombre, perfil, largo, cantidad }[]} de la más larga a la más corta, por tipo
 */
export function listaDePiezas(piezas, catalogo) {
  const grupos = new Map();
  piezas.forEach((p) => {
    const nombre = nombreDeTipo(p);
    const perfil = perfilDePieza(p, catalogo);
    const largo = cm(p.largo);
    const clave = `${nombre}|${perfil}|${largo}`;
    if (!grupos.has(clave)) grupos.set(clave, { nombre, perfil, largo, cantidad: 0 });
    grupos.get(clave).cantidad++;
  });
  return [...grupos.values()].sort((a, b) => a.nombre.localeCompare(b.nombre) || b.largo - a.largo);
}

// ---------------- Paredes ----------------

/**
 * v1.66 (Leandro: "en el 2do piso el marco queda sobre el frente reutilizando un estructural, y en el plano del
 * frente no sale"): las piezas del entrepiso (grupo 'piso2') que quedan EN el plano de una pared (el borde del
 * entrepiso apoyado sobre ella) también son de esa pared: se ven en su plano. Tolerancia: medio caño de la pared.
 */
const TOLERANCIA_PLANO = 0.1;
function enElPlanoDeLaPared(p, geo) {
  if (!geo || !p.grupos.includes('piso2')) return false;
  const [dx, dz] = geo.direccion;
  const fuera = ([x, , z]) => Math.abs(-(x - geo.p1[0]) * dz + (z - geo.p1[1]) * dx); // distancia a la línea de la pared
  const aLoLargo = ([x, , z]) => (x - geo.p1[0]) * dx + (z - geo.p1[1]) * dz; // desde la esquina p1
  const dentro = (q) => aLoLargo(q) > -TOLERANCIA_PLANO && aLoLargo(q) < geo.largo + TOLERANCIA_PLANO;
  return [p.desde, p.hasta].every((q) => fuera(q) < TOLERANCIA_PLANO && dentro(q));
}

/** ¿La pieza es de esta pared? (el marco de piso está en el grupo 'piso': su pared sale del id). */
// v1.164: la que se sacó a mano de esa pared no va en su plano, aunque esté en el plano.
const esDeLaPared = (p, lado, geo = null) => !(p.paredSacada ?? []).includes(lado) && (p.grupos.includes(lado) || p.id === `marco-piso:${lado}` || enElPlanoDeLaPared(p, geo));

/**
 * Tiras o placas de un revestimiento en una pared (con las aberturas descontadas).
 * @returns {{ cara, nombre, detalle } | null}
 */
function revestimientoDePared(pared, idTipo, cara, catalogo) {
  const tipo = catalogo.find((i) => i.id === idTipo);
  if (!tipo) return null;
  const t = { ...REVESTIMIENTO_POR_DEFECTO, ...tipo };
  const pano = { largo: pared.largo, h1: pared.alturas[0], h2: pared.alturas[1], huecos: pared.huecos ?? [] };
  if (t.venta === 'estandar') {
    const { placas } = placasDePano(pano, t);
    return { cara, nombre: tipo.nombre, detalle: `${placas} placas de ${t.anchoPlaca.toFixed(2)} x ${t.largoPlaca.toFixed(2)} m` };
  }
  const tiras = tirasDePano(pano, t);
  const m2 = tiras.reduce((a, l) => a + l, 0) * t.anchoUtil;
  return { cara, nombre: tipo.nombre, detalle: `${resumirLargos(tiras)} (ancho útil ${t.anchoUtil.toFixed(2)} m) = ${m2.toFixed(2)} m²` };
}

/**
 * v1.63: los paneles del exterior de una pared (a medida): cada tira con su ancho, lo que se pide y sus cortes, y
 * dónde caen las juntas (para dibujarlas y acomodar las aberturas). null si el revestimiento es de placas o no hay.
 */
/**
 * v1.175: si montando el paño al revés (la tira angosta del otro lado) se compra menos, cuánto. null si no conviene
 * (menos de 0,1 m² de diferencia) o si la angosta va repartida (da igual el lado).
 */
export function mejorSentidoDelPano(pano, t, c = cortesDeTiras(pano, t)) {
  if (t.tiraAngosta === 'repartida') return null;
  const otro = pano.sentido === 'derIzq' ? 'izqDer' : 'derIzq';
  const alReves = cortesDeTiras({ ...pano, sentido: otro }, t);
  return alReves.comprado < c.comprado - 0.1
    ? { sentido: otro, ahorroM2: Number((c.comprado - alReves.comprado).toFixed(2)), desperdicio: Number(alReves.desperdicio.toFixed(2)) } : null;
}

function panelesDePared(pared, catalogo, donde, e = null, claveTiras = `lado ${pared.lado}`, opciones = {}) {
  const tipo = catalogo.find((i) => i.id === pared.panel);
  if (!tipo) return null;
  // v1.91 (Leandro: "poder seleccionar si agrega los cortes de abertura, o no"): para el proveedor, las tiras enteras
  // (las aberturas se cortan en obra), aunque el panel esté cargado descontándolas.
  const t = { ...REVESTIMIENTO_POR_DEFECTO, ...tipo, ...(opciones.sinCortesAberturas ? { descontarAberturas: false } : {}) };
  if (t.venta === 'estandar') return null;
  const pano = { largo: pared.largo, h1: pared.alturas[0], h2: pared.alturas[1], huecos: pared.huecos ?? [], donde, sentido: pared.sentido }; // v1.99
  const c = cortesDeTiras(pano, t);
  // v1.175 (Leandro: "esa tira cortada a lo largo me genera mucho desperdicio"): ¿montando al revés (la angosta del
  // otro lado) se tira menos? Solo en esta pared (sin contar los retazos entre paredes).
  const mejorSentido = mejorSentidoDelPano(pano, t, c);
  // v1.67: el plano de cada pedazo a pedir (medidas, recortes, lado que superpone).
  let despiece = c.tiras.flatMap((tira) => pedazosDeLaTira(pano, t, tira).map((p) => ({ ...p, tira: tira.n })));
  // v1.91: tiras enteras para el proveedor: sin los recortes de las aberturas (se hacen en obra; el dibujo de la pared
  // igual muestra dónde van).
  if (opciones.sinCortesAberturas) {
    c.tiras = c.tiras.map((tira) => {
      const cortes = tira.cortes.filter((x) => !x.startsWith('recortar'));
      return { ...tira, cortes, aberturasEnObra: tira.cortes.length - cortes.length };
    });
    despiece = despiece.map((d) => ({ ...d, recortes: [] }));
  }
  // v1.82: dónde termina cada tramo (horizontales) y las franjas donde un panel monta sobre otro.
  const { horizontales } = juntasDePano(pano, t);
  // v1.82.2: por tira entera, cada pedazo con la tira de donde sale (lo mismo que el 3D y la hoja de corte).
  const porTira = e ? tiraDeCadaPedazo(t, panosPorRevestimiento(e)[tipo.id]) : null; // (con `t`: lo mismo que se dibuja)
  return { nombre: tipo.nombre, anchoUtil: t.anchoUtil, ...c, mejorSentido, juntas: c.tiras.slice(1).map((x) => x.x0), pano, tipo: tipoEnPano(t, pano), tipoBase: t, despiece,
    horizontales, encimados: encimadosDePano(pano, t), pedazosTira: porTira ? porTira.pedazosDe(claveTiras) : null };
}

/**
 * Una pared vista desde afuera, lista para dibujar y acotar.
 * @param aberturas  las del proyecto (para numerarlas igual que en la pantalla: #1, #2…)
 */
export function vistaDePared(e, params, lado, catalogo, aberturas = [], opciones = {}) {
  const geo = geometriaLados(params)[lado];
  const pared = e.paredes.find((p) => p.lado === lado);
  const y0 = params.elevacion;
  // Coordenadas de la pared: x a lo largo desde p1, y desde el piso.
  const enPared = ([x, y, z]) => [
    (x - geo.p1[0]) * geo.direccion[0] + (z - geo.p1[1]) * geo.direccion[1],
    y - y0,
  ];
  const piezas = listarPiezas(e).filter((p) => esDeLaPared(p, lado, geo)).map((p) => {
    const [x1, y1] = enPared(p.desde);
    const [x2, y2] = enPared(p.hasta);
    return { id: p.id, tipo: p.tipo, esquina: Boolean(p.esquina), nombre: nombreDeTipo(p), perfil: perfilDePieza(p, catalogo), largo: p.largo, x1, y1, x2, y2 };
  });
  const verticales = piezas.filter((p) => ['columna', 'jamba'].includes(p.tipo) && Math.abs(p.x1 - p.x2) < 1e-6);
  const fajas = piezas.filter((p) => p.tipo === 'horizontal');
  // v1.66: el borde del entrepiso apoyado en la pared también se acota en altura (como una faja).
  const delEntrepiso = piezas.filter((p) => p.tipo === 'marco-piso2' && Math.abs(p.y1 - p.y2) < 1e-6);
  const numeroDe = (op) => aberturas.findIndex((a) => a.id === op.id) + 1;
  return {
    lado,
    largo: geo.largo,
    alturas: pared?.alturas ?? [0, 0],
    piezas,
    huecos: pared?.huecos ?? [],
    // v1.60: cada abertura con su lugar en la pared. Las "a futuro" no tienen hueco (la pared va revestida entera):
    // los huecos de la pared son solo las demás, en el mismo orden (antes se emparejaban mal por posición).
    aberturas: aberturas.filter((op) => op.lado === lado).map((op) => {
      const desde = inicioAbertura(op, params);
      const antepecho = op.alturaAntepecho ?? 0;
      return { numero: numeroDe(op), tipo: op.tipo, etiqueta: op.etiqueta ?? '', ancho: op.ancho, alto: op.alto, antepecho, desde,
        hasta: desde + op.ancho, arriba: antepecho + op.alto, futura: op.futura === true,
        medido: op.antepechoMedido ?? antepecho }; // v1.163: el antepecho como lo midió Leandro (para las tablas)
    }),
    cotas: {
      columnas: unicos([0, geo.largo, ...verticales.map((p) => p.x1)]), // posiciones a lo largo
      fajas: unicos([...fajas, ...delEntrepiso].map((p) => Math.min(p.y1, p.y2))), // alturas de las horizontales (y del entrepiso)
    },
    lista: listaDePiezas(listarPiezas(e).filter((p) => esDeLaPared(p, lado, geo)), catalogo),
    // v1.63: tamaños y cortes; v1.96: uno por tramo de panel (`panelesTramos`, cada uno con `offsetX` desde la esquina
    // izquierda). `paneles` = el primero (el de toda la pared si no tiene tramos).
    ...(() => {
      const tramos = pared ? panelesPorTramo(pared, catalogo, nombreDePared(lado, params), e, opciones) : [];
      return { paneles: tramos[0] ?? null, panelesTramos: tramos };
    })(),
    revestimiento: pared ? [
      ...revestimientoPorTramo(pared, catalogo),
      pared.panelInterior ? revestimientoDePared(pared, pared.panelInterior, 'interior', catalogo) : null,
    ].filter(Boolean) : [],
  };
}

/** v1.96: los paneles de cada tramo de la pared (o del techo), cada uno con dónde arranca (offsetX) y su nombre. */
function panelesPorTramo(pared, catalogo, nombre, e, opciones = {}) {
  const panos = pared.lado === 'techo' ? panosDelTecho(pared.techo) : panosDeLaPared(pared);
  return panos.map((s, k) => {
    const sub = { lado: pared.lado, largo: s.largo, alturas: [s.h1, s.h2], huecos: s.huecos, panel: s.panel, sentido: s.sentido };
    const p = panelesDePared(sub, catalogo, panos.length > 1 ? `${nombre} · tramo ${k + 1}` : nombre, e, s.donde, opciones);
    return p && { ...p, offsetX: s.x0, tramo: panos.length > 1 ? k + 1 : null };
  }).filter(Boolean);
}

/** v1.96: qué pedir de revestimiento exterior, por tramo ("exterior, tramo 2 (de 2,40 a 4,40 m)"). */
function revestimientoPorTramo(pared, catalogo) {
  const panos = pared.lado === 'techo' ? panosDelTecho(pared.techo) : panosDeLaPared(pared);
  const m = (n) => n.toFixed(2).replace('.', ',');
  return panos.map((s, k) => revestimientoDePared({ largo: s.largo, alturas: [s.h1, s.h2], huecos: s.huecos }, s.panel,
    panos.length > 1 ? `exterior, tramo ${k + 1} (de ${m(s.x0)} a ${m(s.x1)} m)` : 'exterior', catalogo));
}

/**
 * v1.91 (Leandro: "no necesito mostrarle la estructura de hierros, solo los 5 paneles para revestir"): el techo como
 * un paño más, igual que una pared: a lo largo (x) y a lo largo del faldón (y, desde el borde bajo, con el alero),
 * con sus tiras y de qué tira entera sale cada pedazo. null si el techo no lleva panel.
 */
export function vistaDelTecho(e, params, catalogo) {
  const t = e.techo;
  if (!t?.panel || !(t.largo > 0) || !(t.largoFaldon > 0)) return null;
  const pared = { lado: 'techo', largo: t.largo, alturas: [t.largoFaldon, t.largoFaldon], huecos: [], panel: t.panel, techo: t };
  const tramos = panelesPorTramo(pared, catalogo, 'Techo', e); // v1.96: por tramo de panel
  return {
    lado: 'techo', esTecho: true, largo: t.largo, alturas: pared.alturas, piezas: [], huecos: [], aberturas: [],
    cotas: { columnas: [0, t.largo], fajas: [] }, lista: [],
    alero: t.alero ?? null, caida: params.caidaTecho ?? null,
    paneles: tramos[0] ?? null, panelesTramos: tramos,
    revestimiento: revestimientoPorTramo(pared, catalogo).filter(Boolean),
  };
}

// ---------------- Plantas ----------------

const PIEZAS_DE_PLANTA = {
  piso: (e) => [...e.piso.tirantes, ...e.piso.transversales, ...e.marcos.filter((p) => p.tipo === 'marco-piso')],
  piso2: (e) => [...e.piso2.tirantes, ...e.piso2.transversales, ...e.marcos.filter((p) => ['marco-piso2', 'viga-cierre', 'viga-apoyo'].includes(p.tipo))],
  techo: (e) => [...(e.techo.bordes ?? []), ...e.techo.vigas, ...e.techo.correas],
};
export const NOMBRE_PLANTA = { piso: 'Piso (planta baja)', piso2: 'Entrepiso (piso 2)', techo: 'Techo' };

/**
 * Una planta vista desde arriba: x a lo largo (de la esquina A-D a la A-B), y a lo ancho (desde el lado A).
 * @returns {{ nivel, largo, ancho, contorno, piezas, lista } | null}  null si no hay piezas (ej. sin entrepiso)
 */
export function vistaDePlanta(e, params, nivel, catalogo) {
  const piezasReales = PIEZAS_DE_PLANTA[nivel](e);
  if (piezasReales.length === 0) return null;
  const { largo, ancho } = params;
  // Vista desde arriba con el lado A abajo: x crece hacia B, y crece hacia C.
  const enPlanta = ([x, , z]) => [x + largo / 2, ancho / 2 - z];
  const piezas = piezasReales.map((p) => {
    const [x1, y1] = enPlanta(p.desde);
    const [x2, y2] = enPlanta(p.hasta);
    return { id: p.id, tipo: p.tipo, nombre: nombreDeTipo(p), perfil: perfilDePieza(p, catalogo), largo: p.largo, x1, y1, x2, y2 };
  });
  const contorno = nivel === 'piso2' && e.entrepiso
    ? e.entrepiso.esquinas.map(([x, z]) => enPlanta([x, 0, z]))
    : [[0, 0], [largo, 0], [largo, ancho], [0, ancho]];
  // v1.52: el nombre de cada pared (su etiqueta o el automático) para escribirlo alrededor de la planta.
  const nombres = Object.fromEntries(LADOS.map((l) => [l, `${nombreDePared(l, params)} (${l})`]));
  const extras = extrasDePlanta(e, params, nivel, enPlanta);
  // v1.172 (Leandro: "falta el plano con las cotas de dónde empieza la escalera, la mesada y el baño"): la escalera en la
  // planta (en la de abajo) y las cotas de replanteo de cada cosa a la cara de adentro de las paredes.
  const escalera = nivel === 'piso' ? escaleraEnPlanta(e, enPlanta) : null;
  const medioColumna = catalogo ? medidaVista({ tipo: 'columna' }, catalogo) / 2 : 0.04;
  const objetos = [
    ...(escalera ? [{ nombre: 'Escalera', puntos: escalera.escalones.flatMap((x) => x.puntos).concat(escalera.descansos.flatMap((x) => x.puntos)) }] : []),
    ...(extras.mesadas ?? []).map((m) => ({ nombre: conPrefijo('Mesada', m.nombre), puntos: m.puntos })),
    ...(extras.tabiques ?? []).map((t) => ({ nombre: conPrefijo('Tabique', t.nombre), puntos: t.tramos.flat() })),
    ...(extras.muebles ?? []).filter((m) => !m.colgado).map((m) => ({ nombre: m.nombre ?? 'Mueble', puntos: m.puntos })),
  ];
  const replanteo = cotasDeReplanteo(objetos, largo, ancho, medioColumna, nombres);
  return { nivel, largo, ancho, contorno, piezas, nombres, lista: listaDePiezas(piezasReales, catalogo), ...extras, escalera, replanteo, medioColumna };
}

/** v1.172: "Mesada Cocina", pero no "Mesada Mesada Baño". */
const conPrefijo = (tipo, nombre) => (!nombre ? tipo : nombre.toLowerCase().startsWith(tipo.toLowerCase()) ? nombre : `${tipo} ${nombre}`);

/**
 * v1.172: la escalera vista desde arriba (cada escalón, compensados y descansos), en coordenadas de la planta, y cuál es
 * el primero (el arranque).
 */
function escaleraEnPlanta(e, enPlanta) {
  if (!e.escalera) return null;
  const rect = (c, f, l, a) => { const w = [-f[1], f[0]]; return [[1, 1], [1, -1], [-1, -1], [-1, 1]]
    .map(([s, t]) => enPlanta([c[0] + f[0] * (l / 2) * s + w[0] * (a / 2) * t, 0, c[2] + f[1] * (l / 2) * s + w[1] * (a / 2) * t])); };
  const escalones = [...e.escalera.escalones].sort((a, b) => a.centro[1] - b.centro[1]).map((s, i) => ({
    numero: i + 1, puntos: s.poligono ? s.poligono.map(([x, z]) => enPlanta([x, 0, z])) : rect(s.centro, s.direccion, s.huella, s.ancho) }));
  const descansos = (e.escalera.descansos ?? []).map((d) => ({ puntos: rect(d.centro, d.direccion, d.lado, d.lado) }));
  return { escalones, descansos };
}

/**
 * v1.172: las cotas de replanteo: de cada cosa (escalera, mesada, tabique, mueble) a la cara de adentro de la pared más
 * cercana, a lo largo y a lo ancho. Es lo que se mide con el metro en la obra para marcar dónde va.
 * @param objetos [{ nombre, puntos: [[x, y]] }] en coordenadas de la planta (x de D a B, y de A a C)
 * @returns [{ objeto, pared, distancia, desde: [x, y], hasta: [x, y], eje: 'x' | 'y' }]
 */
export function cotasDeReplanteo(objetos, largo, ancho, medioColumna = 0.04, nombres = {}) {
  const m = medioColumna;
  const cotas = [];
  objetos.filter((o) => o.puntos?.length).forEach((o) => {
    const xs = o.puntos.map((p) => p[0]);
    const ys = o.puntos.map((p) => p[1]);
    const [x1, x2, y1, y2] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const [mx, my] = [(x1 + x2) / 2, (y1 + y2) / 2];
    // A lo largo: a la pared D (x = 0) o a la B (x = largo), la más cercana.
    const aD = x1 - m;
    const aB = largo - m - x2;
    if (aD <= aB) cotas.push({ objeto: o.nombre, pared: nombres.D ?? 'D', distancia: aD, desde: [m, my], hasta: [x1, my], eje: 'x' });
    else cotas.push({ objeto: o.nombre, pared: nombres.B ?? 'B', distancia: aB, desde: [x2, my], hasta: [largo - m, my], eje: 'x' });
    // A lo ancho: a la pared A (y = 0) o a la C (y = ancho).
    const aA = y1 - m;
    const aC = ancho - m - y2;
    if (aA <= aC) cotas.push({ objeto: o.nombre, pared: nombres.A ?? 'A', distancia: aA, desde: [mx, m], hasta: [mx, y1], eje: 'y' });
    else cotas.push({ objeto: o.nombre, pared: nombres.C ?? 'C', distancia: aC, desde: [mx, y2], hasta: [mx, ancho - m], eje: 'y' });
  });
  return cotas.map((c) => ({ ...c, distancia: Number(Math.max(0, c.distancia).toFixed(3)) }));
}

/**
 * v1.50: lo que se dibuja arriba de la estructura en cada planta (pedido de Leandro): en la planta baja los pilotines y
 * las zapatas (punteados: van debajo); en cada piso sus tabiques (con el hueco de la puerta), mesadas y muebles.
 * Todo en las mismas coordenadas que las piezas (x a lo largo desde la esquina A-D, y a lo ancho desde el lado A).
 */
function extrasDePlanta(e, params, nivel, enPlanta) {
  const en2D = ([x, z]) => enPlanta([x, 0, z]);
  const rect = (centro, u, v, mu, mv) => [[-1, -1], [1, -1], [1, 1], [-1, 1]]
    .map(([a, b]) => en2D([centro[0] + u[0] * mu * a + v[0] * mv * b, centro[1] + u[1] * mu * a + v[1] * mv * b]));
  if (nivel === 'techo') return { pilotines: [], tabiques: [], mesadas: [], muebles: [] };
  const pilotines = nivel === 'piso' ? (e.pilotines ?? []).map(({ x, z }) => {
    const [px, py] = en2D([x, z]);
    return { x: px, y: py, forma: e.pilotin?.forma ?? 'redondo', medida: e.pilotin?.medida ?? 0.3, zapata: e.zapata?.lado ?? 0 };
  }) : [];
  const delNivel = (lista) => (lista ?? []).filter((x) => (x.nivel ?? 'piso') === nivel);
  const tabiques = delNivel(params.tabiques).map((t) => {
    const { inicio, direccion } = ubicarTabique(params, t);
    const punto = (d) => en2D([inicio[0] + direccion[0] * d, inicio[1] + direccion[1] * d]);
    const conPuerta = t.puerta && t.puerta.tipo !== 'ninguna';
    const pa = conPuerta ? inicioDePuerta(t) : 0;
    const tramos = conPuerta ? [[0, pa], [pa + t.puerta.ancho, t.largo]] : [[0, t.largo]];
    return {
      nombre: t.nombre, espesor: MEDIO_ESPESOR_TABIQUE * 2,
      tramos: tramos.filter(([a, b]) => b - a > 0.01).map(([a, b]) => [punto(a), punto(b)]),
      puerta: conPuerta ? { tipo: t.puerta.tipo, desde: punto(pa), hasta: punto(pa + t.puerta.ancho) } : null,
      medio: punto(t.largo / 2),
    };
  });
  const mesadas = delNivel(params.mesadas).flatMap((m) => tramosDeMesada(params, m).map((t) => {
    const fondo = m.profundidad;
    const centro = [t.origen[0] + t.alongo[0] * t.largo / 2 + t.adentro[0] * fondo / 2, t.origen[1] + t.alongo[1] * t.largo / 2 + t.adentro[1] * fondo / 2];
    return { nombre: m.nombre, puntos: rect(centro, t.alongo, t.adentro, t.largo / 2, fondo / 2), medio: en2D(centro) };
  }));
  const muebles = delNivel(params.muebles).map((m) => {
    const { centro, angulo } = ubicarMueble(params, m);
    const [c, s] = [Math.cos(angulo), Math.sin(angulo)];
    return { nombre: m.nombre || TIPOS_MUEBLE[m.tipo]?.nombre, puntos: rect(centro, [c, -s], [s, c], m.ancho / 2, m.profundidad / 2), medio: en2D(centro),
      colgado: (m.elevacion ?? 0) > 0.3 }; // colgado o arriba de una mesada: punteado
  });
  return { pilotines, tabiques, mesadas, muebles };
}

/**
 * v1.173 (Leandro: "exportar solo los paneles de revestimiento y sus planos… detallando cantidades"): el pedido de
 * paneles del revestimiento de afuera (paredes y techo), por tipo de panel: cuántas tiras de cada largo, los m², y
 * cuántas salen de retazos o de recortes (no se compran). Es la misma cuenta que el presupuesto.
 * @returns [{ nombre, unidad, cantidad, anchoUtil, filas: [{ largo, cantidad, m2 }], tiras, m2, deRecortes, detalle }]
 */
export function pedidoDePaneles(e, catalogo, opciones = {}) {
  const porTipo = {};
  (e.paredes ?? []).forEach((p) => panosDeLaPared(p).forEach(({ panel, ...pano }) => { if (panel) (porTipo[panel] ??= []).push(pano); }));
  panosDelTecho(e.techo).forEach(({ panel, ...pano }) => { if (panel) (porTipo[panel] ??= []).push(pano); });
  return Object.entries(porTipo).map(([id, panos]) => {
    const tipo = catalogo.find((i) => i.id === id);
    if (!tipo) return null;
    const t = { ...REVESTIMIENTO_POR_DEFECTO, ...tipo, ...(opciones.sinCortesAberturas ? { descontarAberturas: false } : {}) };
    if (t.venta === 'estandar') return null;
    const r = cuentaRevestimiento(t, panos);
    const porLargo = new Map();
    r.piezas.forEach((l) => porLargo.set(l.toFixed(2), (porLargo.get(l.toFixed(2)) ?? 0) + 1));
    const filas = [...porLargo.entries()].sort((a, b) => Number(b[0]) - Number(a[0]))
      .map(([largo, cantidad]) => ({ largo: Number(largo), cantidad, m2: Number((Number(largo) * cantidad * t.anchoUtil).toFixed(2)) }));
    const deRecortes = panos.flatMap((p) => cortesDeTiras(p, t).tiras.filter((x) => x.deRecortes).map((x) => ({ donde: p.donde, ancho: x.ancho, alto: x.alto })));
    const m2 = Number(filas.reduce((a, f) => a + f.m2, 0).toFixed(2));
    // v1.175 (Leandro: "también necesito el cálculo del total"): metros lineales a pedir y la plata (al precio del panel).
    const metros = Number(filas.reduce((a, f) => a + f.largo * f.cantidad, 0).toFixed(2));
    const precio = Number(tipo.precio) > 0 ? Number(tipo.precio) : 0;
    const total = precio > 0 ? Math.round((r.unidad === 'tiras' ? r.cantidad * (r.largoTira ?? 0) * t.anchoUtil : m2) * precio) : null;
    return { nombre: tipo.nombre, unidad: r.unidad, cantidad: r.cantidad, anchoUtil: t.anchoUtil, filas, tiras: r.piezas.length,
      m2, metros, precio, total, multiploLargo: t.multiploLargo ?? 0, deRecortes, detalle: r.detalle, largoTira: r.largoTira ?? null };
  }).filter(Boolean);
}

/** Todas las vistas de una construcción (para imprimir y para el Excel). */
/** @param opciones v1.91: { sinCortesAberturas } las tiras enteras, para el proveedor de paneles */
export function todasLasVistas(e, params, catalogo, aberturas, opciones = {}) {
  if (!e.paredes?.length) return { paredes: [], plantas: [], techo: null };
  const paredes = LADOS.map((lado) => vistaDePared(e, params, lado, catalogo, aberturas, opciones));
  // v1.63: las tiras angostas que salen del retazo de otra pared (del mismo panel), marcadas en cada una.
  const porTipo = new Map();
  // v1.96: cada tramo de panel cuenta como una "vista" (con su propio tipo).
  paredes.flatMap((v) => v.panelesTramos ?? []).forEach((pn) => porTipo.set(pn.tipo.id, [...(porTipo.get(pn.tipo.id) ?? []), { paneles: pn }]));
  porTipo.forEach((vistas) => {
    const tipo = vistas[0].paneles.tipoBase ?? vistas[0].paneles.tipo; // v1.99: sin el sentido (cada paño trae el suyo)
    const panos = vistas.map((v) => v.paneles.pano);
    let sobrantes = [];
    if (vistas.length > 1 && tipo.aprovecharRetazos !== false) {
      const r = retazosEntreParedes(panos, tipo);
      sobrantes = r.sobrantes;
      r.reusos.forEach((x) => vistas.forEach((v) => v.paneles.tiras.forEach((t) => {
        const esta = `${v.paneles.pano.donde}, tira ${t.n}`;
        if (esta === x.para) t.deRetazo = x.de;
        // v1.175 (Leandro: "esa tira cortada me genera mucho desperdicio"): la que da el retazo dice adónde va lo que le sobra.
        if (esta === x.de) t.retazoPara = [...(t.retazoPara ?? []), { para: x.para, ancho: x.ancho, alto: x.alto }];
      })));
      // v1.175: las cuentas de cada pared con eso: la que sale de un retazo no se compra, y lo que se usa de un retazo no se tira.
      vistas.forEach((v) => {
        v.paneles.tiras.forEach((t) => {
          if (t.deRetazo) { t.comprado = 0; t.desperdicio = 0; }
          if (t.retazoPara) t.desperdicio = Math.max(0, t.desperdicio - t.retazoPara.reduce((a, x) => a + x.ancho * x.alto, 0));
        });
        const suma = (k) => v.paneles.tiras.reduce((a, t) => a + t[k], 0);
        v.paneles.comprado = suma('comprado');
        v.paneles.desperdicio = suma('desperdicio');
        v.paneles.deRetazosM2 = v.paneles.tiras.filter((t) => t.deRetazo).reduce((a, t) => a + t.usado, 0); // lo que pone otra pared
      });
    }
    // v1.68: de dónde sale cada relleno al costado de una abertura (un recorte, o se compra).
    const { rellenos } = rellenosDeLaObra(panos, tipo, sobrantes);
    vistas.forEach((v) => v.paneles.tiras.forEach((t) => (t.rellenos ?? []).forEach((r) => {
      const asignado = rellenos.find((x) => x.para === `${v.paneles.pano.donde}, tira ${t.n} (costado ${r.lado})`);
      r.de = asignado?.de ?? null; // null = se compra
    })));
  });
  return {
    paredes,
    pedidoPaneles: pedidoDePaneles(e, catalogo, opciones), // v1.173
    plantas: ['piso', 'piso2', 'techo'].map((nivel) => vistaDePlanta(e, params, nivel, catalogo)).filter(Boolean),
    techo: vistaDelTecho(e, params, catalogo), // v1.91: el panel del techo, para el proveedor de paneles
  };
}
