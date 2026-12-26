// ==========================================================
// tresD/dibujo.js (v1.185, auditoría punto 14): el DIBUJO del 3D, separado de LoftCanvas.jsx.
// ----------------------------------------------------------
// Acá están las funciones puras que arman la escena con three.js (materiales, paneles,
// barras con sus cortes, el modelo entero, las cotas, la cámara). No tienen estado de
// React: reciben datos y devuelven objetos 3D. LoftCanvas.jsx queda con la interacción
// (clics, arrastres, selección) y las tarjetas.
// ==========================================================

import { piezaResaltada } from '../motor/resaltado.js';
import * as THREE from 'three';

import { LADOS } from '../motor/constantes.js';

import { CAPAS, CAPAS_INSTALACIONES, CAPA_DE_SISTEMA } from '../capas.js';
import { recorridoDelTramo, posicionDelPunto, pisoDeLaObra } from '../motor/instalaciones.js';
import { ubicarAire, canoDeSalida } from '../motor/equipos.js';

import { losaGruesa, dibujarMueble, dibujarMuebleEn, materialDeColor } from '../interiores3d.js';
import { ubicarMueble } from '../motor/interiores.js';
import { posicionAbertura, listarPiezas } from '../motor/estructura.js';
import { geometriaLados, nombreDePared } from '../motor/geometria.js';

import { NOMBRE_TIPO_PIEZA } from '../motor/estructura.js';
import { seccionDesdePerfil } from '../motor/canos.js';
import { perfilDePieza } from '../motor/coloresPerfil.js';
import { INSUMO } from '../motor/constantes.js';

import { juntasDePano, pedazosDePared, encimadosDePano, tiraDeCadaPedazo } from '../motor/revestimientos.js';
import { panosDeLaPared, panosDelTecho, panoEn } from '../motor/tramosPanel.js'; // v1.96
import { panosPorRevestimiento } from '../motor/presupuesto.js';
import { tiraEnPunto, cortesDeTiras } from '../motor/cortesPaneles.js';

import { cotasGenerales } from '../motor/cotas3d.js';

import { puertasTapadas } from '../motor/recorrido.js';

import { moduloActivo } from '../modulos.js';

import { medidaVista, medidaAlto, vaDeCostado, perfilDeListaDePieza, esParada } from '../motor/uniones.js';
import { carpinteria3D } from './carpinteria3d.js'; // v1.187 // v1.120; v1.184: el 3D con las medidas de las cuentas
import { INSUMO_DE_TIPO } from '../motor/piezasAgregadas.js'; // v1.184

// Capa y sección (grosor en el 3D) de cada tipo de pieza.
export const ESTILO_PIEZA = {
  columna: { capa: 'columnas', seccion: 0.1 },
  'columna-entrepiso': { capa: 'columnas', seccion: 0.1 }, // v1.28
  dintel: { capa: 'columnas', seccion: 0.08 },
  jamba: { capa: 'columnas', seccion: 0.08 },
  alfeizar: { capa: 'columnas', seccion: 0.08 },
  travesano: { capa: 'columnas', seccion: 0.06 }, // v1.28
  montante: { capa: 'columnas', seccion: 0.05 },
  'montante-dintel': { capa: 'columnas', seccion: 0.05 },
  sosten: { capa: 'columnas', seccion: 0.05 }, // v1.117: sostén vertical debajo de una faja
  'montante-antepecho': { capa: 'columnas', seccion: 0.05 },
  'marco-piso': { capa: 'marcos', seccion: 0.12 },
  solera: { capa: 'marcos', seccion: 0.12 },
  'marco-piso2': { capa: 'marcos', seccion: 0.12 },
  'viga-cierre': { capa: 'marcos', seccion: 0.12 },
  'viga-apoyo': { capa: 'marcos', seccion: 0.12 }, // v1.28
  piso: { capa: 'piso', seccion: 0.08 },
  piso2: { capa: 'piso2', seccion: 0.08 },
  'transv-piso': { capa: 'transversales', seccion: 0.09 },
  'transv-piso2': { capa: 'transversales', seccion: 0.09 },
  horizontal: { capa: 'correas', seccion: 0.04 },
  'viga-techo': { capa: 'techo', seccion: 0.1 },
  'correa-techo': { capa: 'techo', seccion: 0.05 },
  'borde-techo': { capa: 'techo', seccion: 0.1 }, // v1.28
  zanca: { capa: 'escalera', seccion: 0.12 },
  'marco-descanso': { capa: 'escalera', seccion: 0.1 },
  'apoyo-escalon': { capa: 'escalera', seccion: 0.04 },
  'tope-escalera': { capa: 'escalera', seccion: 0.04 }, // v1.183
  'columna-escalera': { capa: 'escalera', seccion: 0.08 },
  riostra: { capa: 'escalera', seccion: 0.035 }, // en una grada va en la capa "grada" (ver capaDe)
  // v1.103.1 (Leandro: "tampoco veo que aparezcan los jabalcones"): sin estilo, el 3D no los dibujaba.
  jabalcon: { capa: 'columnas', seccion: 0.08 }, diagonal: { capa: 'columnas', seccion: 0.08 },
  'grada-zanca': { capa: 'grada', seccion: 0.1 },
  'grada-apoyo': { capa: 'grada', seccion: 0.06 },
  'grada-parante': { capa: 'grada', seccion: 0.07 },
  'grada-viga': { capa: 'grada', seccion: 0.06 },
  'grada-union': { capa: 'grada', seccion: 0.04 },
  'mont-pata': { capa: 'montaje', seccion: 0.06 },
  'mont-marco': { capa: 'montaje', seccion: 0.05 },
  'mont-travesano': { capa: 'montaje', seccion: 0.045 },
  mesada: { capa: 'mesadas', seccion: 0.035 }, // v1.38
  tabique: { capa: 'tabiques', seccion: 0.04 }, // v1.41
};

/**
 * Renglón del catálogo de cada tipo de pieza de escalera, grada y montaje: el
 * 3D dibuja la barra con el grosor del caño elegido ahí (si se puede leer).
 * Las piezas del loft mantienen su grosor fijo (para que el modelo se lea claro).
 */
export const INSUMO_POR_TIPO = {
  'viga-cierre': INSUMO.VIGA_CIERRE, 'viga-apoyo': INSUMO.VIGA_CIERRE, 'columna-entrepiso': INSUMO.COLUMNA_ENTREPISO,
  zanca: INSUMO.ZANCA, 'apoyo-escalon': INSUMO.APOYO_ESCALON, 'tope-escalera': INSUMO.APOYO_ESCALON, 'columna-escalera': INSUMO.COLUMNA_ESCALERA,
  riostra: INSUMO.RIOSTRA, jabalcon: INSUMO.JABALCON, diagonal: INSUMO.JABALCON, // v1.103.1: con el grosor de su caño
  'grada-zanca': INSUMO.GRADA_ZANCA, 'grada-parante': INSUMO.GRADA_PARANTE, 'grada-apoyo': INSUMO.GRADA_APOYO,
  'grada-viga': INSUMO.GRADA_VIGA, 'grada-union': INSUMO.GRADA_UNION,
  'mont-pata': INSUMO.MONTAJE_PATA, 'mont-marco': INSUMO.MONTAJE_MARCO, 'mont-travesano': INSUMO.MONTAJE_MARCO,
  mesada: INSUMO.ESTRUCTURA_MESADA, // v1.38: con el grosor del caño elegido
  tabique: INSUMO.ESTRUCTURA_TABIQUE, // v1.41
};

/** Grosor con el que se dibuja una pieza: el de su caño (catálogo) o el fijo de su tipo. */
/**
 * v1.131: dónde se puede enganchar la punta de una pieza al arrastrarla: el eje y las dos caras de cada pieza que cruza su
 * línea (a menos de 12 cm). `s` = metros sobre la pieza desde su punta `desde`.
 */
export function enganchesDeLaPieza(pieza, piezas, catalogo) {
  const a = pieza.desde;
  const d = pieza.hasta.map((v, i) => (v - a[i]) / pieza.largo);
  const punto = (x, y) => x[0] * y[0] + x[1] * y[1] + x[2] * y[2];
  const base = String(pieza.id).split('~')[0];
  const lista = [];
  piezas.forEach((q) => {
    if (!q.desde || !q.hasta || q.id === pieza.id || String(q.id).split('~')[0] === base || !(q.largo > 0)) return;
    const e = q.hasta.map((v, i) => (v - q.desde[i]) / q.largo);
    const w0 = a.map((v, i) => v - q.desde[i]);
    const b = punto(d, e);
    const den = 1 - b * b;
    if (den < 0.09) return; // casi paralelas: no se cruzan
    const s = (b * punto(e, w0) - punto(d, w0)) / den;
    const u = (punto(e, w0) - b * punto(d, w0)) / den;
    if (u < -0.05 || u > q.largo + 0.05 || s < -1.5 || s > pieza.largo + 1.5) return;
    const p1 = a.map((v, i) => v + d[i] * s);
    const p2 = q.desde.map((v, i) => v + e[i] * u);
    if (Math.hypot(...p1.map((v, i) => v - p2[i])) > 0.12) return; // no la cruza
    const nombre = (NOMBRE_TIPO_PIEZA[q.tipo] ?? q.tipo).toLowerCase();
    const media = mayorDe(seccionDe(q, catalogo, ESTILO_PIEZA[q.tipo] ?? { seccion: 0.08 })) / 2 / Math.sqrt(den);
    lista.push({ s, texto: `eje de ${nombre}` }, { s: s - media, texto: `cara de ${nombre}` }, { s: s + media, texto: `cara de ${nombre}` });
  });
  return lista;
}

/**
 * v1.184 (auditoría 19/12, punto 2: "el 3D no dibuja los perfiles con su medida"): el grosor con el que se dibuja una
 * pieza es el MISMO que usan las cuentas (medidaVista = el ancho que se ve de costado, medidaAlto = el alto), con el
 * perfil elegido en la pieza o en su pared. Así lo que está al ras en las cuentas se ve al ras. Solo si el catálogo no
 * tiene de dónde sacarlo, el fijo de su tipo (como antes).
 * @returns {{ ancho, alto }} en metros
 */
export function seccionDe(p, catalogo, estilo) {
  const idUso = p.insumo ?? (p.esquina ? INSUMO.COLUMNA_ESQUINA : INSUMO_DE_TIPO[p.tipo] ?? INSUMO_POR_TIPO[p.tipo]);
  const conDatos = p.perfilPared || (idUso && catalogo?.some((i) => i.id === idUso));
  if (p.madera) return { ancho: 0.05, alto: medidaAlto(p, catalogo ?? []) }; // tirante de madera (2" de ancho)
  if (!conDatos) {
    const perfil = idUso && catalogo?.find((i) => i.id === idUso)?.perfil;
    const s = seccionDesdePerfil(perfil) ?? estilo.seccion;
    return { ancho: s, alto: s };
  }
  // v1.212: la faja de C va de costado: 4 cm de alto y los 8 cm hacia adentro de la pared.
  const perfil = perfilDeListaDePieza(p, catalogo ?? []);
  // (una parada de costado ya sale bien de medidaVista y medidaAlto: 8 cm a lo ancho de la pared, 4 de fondo)
  if (vaDeCostado(p, perfil) && !esParada(p)) return { ancho: perfil.a / 1000, alto: perfil.b / 1000 };
  return { ancho: medidaVista(p, catalogo), alto: medidaAlto(p, catalogo) };
}
/** La sección agrandada (para la pieza elegida o resaltada), o un número si se pasó un número. */
export const agrandar = (s, k) => (typeof s === 'number' ? s * k : { ancho: s.ancho * k, alto: s.alto * k });
export const mayorDe = (s) => (typeof s === 'number' ? s : Math.max(s.ancho, s.alto));

/** Capa de una pieza: la de su tipo, salvo las riostras de la grada. */
export const capaDe = (p) => {
  if (p.tipo === 'riostra' && p.grupos.includes('grada')) return 'grada';
  if (p.tipo === 'riostra' && p.grupos.includes('montaje')) return 'montaje';
  if (p.tipo === 'riostra' && LADOS.some((l) => p.grupos.includes(l))) return 'columnas'; // riostras de pared (v1.17)
  if (p.tipo === 'jabalcon' || p.tipo === 'diagonal') return 'columnas'; // v1.103: jabalcones (y v1.105 diagonales), con las columnas
  return ESTILO_PIEZA[p.tipo]?.capa;
};
export const ESPESOR_ESCALON = 0.05; // madera de 2"
// Media sección de los perfiles de pared en el dibujo (marcos de 12 cm): un revestimiento
// "sobre la estructura" se dibuja por fuera de esto para tapar los marcos (v1.15).
export const MEDIA_SECCION_PARED = 0.06;


export const COLOR_SELECCION = '#facc15';
export const COLOR_RESALTADO = '#f472b6'; // v1.27: rosa, distinto de la selección (amarilla) y de las capas
export const COLOR_JUNTAS = '#fde047'; // juntas de paneles: amarillo claro, se ve sobre paneles claros y oscuros
export const COLOR_TIRA_ELEGIDA = '#22d3ee'; // v1.103: la tira tocada (celeste: distinta de las juntas amarillas)
export const COLOR_MEDIDA = '#facc15';
export const COLOR_MEDIDA_FIJA = '#fb923c'; // v1.28: medidas fijadas (naranja, distinta de la que se está tomando)
export const COLOR_COTAS = '#64748b'; // v1.28: cotas generales (gris: se leen en pantalla oscura y en el PDF blanco)
export const MAXIMO_MEDIDAS_FIJAS = 20;
export const MOVIMIENTO_MAXIMO_CLIC = 5; // px: si el mouse se movió más, fue un arrastre (orbitar)

/**
 * Crea los materiales una sola vez, con los colores elegidos.
 * Los colores después se actualizan sin recrear nada (efecto 3).
 */
export function crearMateriales(colores) {
  const materiales = {};
  Object.keys(CAPAS).forEach((clave) => {
    materiales[clave] = new THREE.MeshStandardMaterial({ color: colores[clave] });
  });
  const transparente = (material, opacity) => {
    material.transparent = true;
    material.opacity = opacity;
    material.depthWrite = false;
    material.side = THREE.DoubleSide;
  };
  transparente(materiales.osb, 0.45); // deja ver la estructura de piso y las transversales
  transparente(materiales.paneles, 0.16);
  transparente(materiales.aberturas, 0.4); // v1.187: el vidrio de la carpintería (antes la abertura entera, 0,7)
  transparente(materiales.chapa, 0.55); // se ve la estructura a través de los tanques
  // v1.42.1: tirantes de madera y machimbre (colores fijos de madera; el machimbre deja ver la estructura).
  materiales.madera = new THREE.MeshStandardMaterial({ color: '#b7791f', roughness: 0.85 });
  materiales.machimbre = new THREE.MeshStandardMaterial({ color: '#d6a35c', roughness: 0.8 });
  transparente(materiales.machimbre, 0.6);
  // v1.127: el fenólico del piso (marrón oscuro, con su film).
  materiales.fenolico = new THREE.MeshStandardMaterial({ color: '#6b3a1e', roughness: 0.45 });
  transparente(materiales.fenolico, 0.55);
  // v1.59: abertura a futuro (el marco está, la pared revestida entera): naranja casi transparente.
  materiales.aberturaFutura = new THREE.MeshStandardMaterial({ color: '#f59e0b', transparent: true, opacity: 0.25, depthWrite: false });
  // v1.187: la caja para tocar una abertura con carpintería (no se ve) y, elegida, un amarillo suave.
  materiales.invisible = new THREE.MeshBasicMaterial({ visible: false });
  materiales.seleccionSuave = new THREE.MeshBasicMaterial({ color: COLOR_SELECCION, transparent: true, opacity: 0.18, depthWrite: false });
  // v1.55: un material por color de perfil ("Color por perfil"); se crean cuando hacen falta.
  materiales.porPerfil = new Map();
  // Juntas de los paneles (v1.24: con opacidad regulable desde la leyenda).
  materiales.juntas = new THREE.LineBasicMaterial({ color: COLOR_JUNTAS, transparent: true, opacity: 1 });
  // v1.82: las franjas donde un panel monta sobre otro (naranja: el tramo de arriba por fuera; verde: el encastre).
  materiales.encimado = new THREE.MeshBasicMaterial({ color: '#f97316', transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false });
  materiales.encastre = new THREE.MeshBasicMaterial({ color: '#16a34a', transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false });
  // Pieza seleccionada: amarillo que brilla.
  materiales.seleccion = new THREE.MeshStandardMaterial({ color: COLOR_SELECCION, emissive: COLOR_SELECCION, emissiveIntensity: 0.6 });
  // v1.134 (Leandro: "los jabalcones cuando los editás se borran una parte"): no se borraban, los tapaban los paneles
  // de la pared y el piso. La pieza elegida se dibuja ENCIMA de todo (depthTest: false = no le importa qué hay adelante),
  // un poco transparente para que se entienda que está detrás del panel.
  materiales.seleccion.depthTest = false;
  materiales.seleccion.transparent = true;
  materiales.seleccion.opacity = 0.92;
  // v1.83: "Avance" del armado: lo puesto en verde, lo que falta gris claro y transparente.
  // v1.89: las piezas elegidas con Shift + clic (para marcarlas puestas de a muchas).
  materiales.variasElegidas = new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#38bdf8', emissiveIntensity: 0.8 });
  materiales.instalada = new THREE.MeshStandardMaterial({ color: '#22c55e', emissive: '#14532d', emissiveIntensity: 0.4 });
  materiales.pendiente = new THREE.MeshStandardMaterial({ color: '#94a3b8', transparent: true, opacity: 0.35, depthWrite: false });
  // v1.86: la marca de cada empalme (un anillo naranja sobre la pieza; azul si se eligió a mano).
  materiales.empalme = new THREE.MeshStandardMaterial({ color: '#f97316', emissive: '#7c2d12', emissiveIntensity: 0.5 });
  materiales.empalmeElegido = new THREE.MeshStandardMaterial({ color: '#0ea5e9', emissive: '#0c4a6e', emissiveIntensity: 0.5 });
  // v1.88: los puntos de los cruces de la pieza elegida (rojo: se corta; verde: pasa entera; violeta: una va debajo).
  materiales.cruce = {
    'se corta': new THREE.MeshStandardMaterial({ color: '#ef4444', emissive: '#7f1d1d', emissiveIntensity: 0.6 }),
    entera: new THREE.MeshStandardMaterial({ color: '#22c55e', emissive: '#14532d', emissiveIntensity: 0.6 }),
    debajo: new THREE.MeshStandardMaterial({ color: '#a855f7', emissive: '#4c1d95', emissiveIntensity: 0.6 }),
    mitad: new THREE.MeshStandardMaterial({ color: '#f59e0b', emissive: '#78350f', emissiveIntensity: 0.6 }), // v1.110: eje a eje
  };
  materiales.cruceActivo = new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#facc15', emissiveIntensity: 0.9 });
  // v1.108: las soldaduras ("Soldaduras" en el visor): naranja brillante, se ven sobre cualquier perfil.
  materiales.soldadura = new THREE.MeshStandardMaterial({ color: '#f97316', emissive: '#c2410c', emissiveIntensity: 0.8 });
  // v1.150: las puntas sueltas (no tocan nada: no hay dónde soldarlas): rojo que se ve a través de todo.
  materiales.puntaSuelta = new THREE.MeshBasicMaterial({ color: '#ef4444', depthTest: false, transparent: true, opacity: 0.9 });
  // Piezas resaltadas (v1.27): rosa que brilla y se ve A TRAVÉS de todo (depthTest apagado),
  // así una columna tapada por los paneles o por otra pared igual se ve.
  materiales.resaltado = new THREE.MeshStandardMaterial({
    color: COLOR_RESALTADO, emissive: COLOR_RESALTADO, emissiveIntensity: 0.7, depthTest: false, transparent: true, opacity: 0.95,
  });
  // v1.131: las bolitas para arrastrar las puntas de la pieza elegida (siempre a la vista).
  materiales.manija = new THREE.MeshBasicMaterial({ color: '#f97316', depthTest: false, transparent: true, opacity: 0.95 });
  // v1.64: pieza ELIMINADA vista desde la lista (para decidir si se restaura): el mismo rosa, algo transparente y más gruesa.
  materiales.fantasma = new THREE.MeshStandardMaterial({
    color: COLOR_RESALTADO, emissive: COLOR_RESALTADO, emissiveIntensity: 0.9, depthTest: false, transparent: true, opacity: 0.75, depthWrite: false,
  });
  // v1.65: la tira de panel tocada (amarilla como la selección, a medias: se ven las juntas y la ventana).
  // v1.103 (Leandro: "no muestra bien cuál es el seleccionado"): antes amarilla a medias, se confundía con las juntas (también
  // amarillas) y quedaba tapada por el panel. Ahora celeste, encima de todo y con borde.
  materiales.tira = new THREE.MeshBasicMaterial({ color: COLOR_TIRA_ELEGIDA, transparent: true, opacity: 0.55, depthWrite: false, depthTest: false, side: THREE.DoubleSide });
  materiales.bordeTira = new THREE.LineBasicMaterial({ color: '#ffffff', depthTest: false, transparent: true });
  return materiales;
}

/**
 * v1.65: la pared, el tipo de panel y la tira elegida (con su lugar), o null si ya no está (cambió la obra).
 * @param elegida { lado, cara: 'exterior' | 'interior', x, h }
 */
export function datosDeTira(e, materialesPanel, elegida) {
  // v1.90 (Leandro: "ver el techo en Solo paneles"): también una tira del techo (x a lo largo, h desde el borde bajo).
  // v1.96: la del tramo de panel donde se tocó (x y la tira, en coordenadas de ese tramo).
  if (elegida.lado === 'techo') {
    const t = e?.techo;
    if (t?.esquinas?.length !== 4) return null;
    const seg = panoEn(panosDelTecho(t), elegida.x);
    const tipo = seg ? materialesPanel.get(seg.panel)?.tipo : null;
    if (!tipo) return null;
    const pano = { largo: seg.largo, h1: t.largoFaldon, h2: t.largoFaldon, huecos: [], sentido: seg.sentido };
    const tira = tiraEnPunto(pano, tipo, elegida.x - seg.x0, elegida.h);
    if (!tira) return null;
    const [t0, t1, , t3] = t.esquinas;
    const arriba = (tipo.ubicacion === 'eje' ? -0.13 : (tipo.espesor ?? 50) / 2000) + 0.015;
    const punto = (x, h) => [0, 1, 2].map((i) => t0[i] + (t1[i] - t0[i]) * ((seg.x0 + x) / t.largo) + (t3[i] - t0[i]) * (h / t.largoFaldon) + (i === 1 ? arriba : 0));
    return { pared: { lado: 'techo', largo: seg.largo, alturas: [t.largoFaldon, t.largoFaldon] }, tipo, tira, signo: 1, fuera: 0, punto,
      donde: seg.donde, pano, tramo: panosDelTecho(t).length > 1 ? seg : null,
      // v1.97: para cambiarle el panel desde acá (en coordenadas de todo el techo).
      editar: { ruta: 'tramosPanelTecho', largo: t.largo, base: t.panel, tramos: t.tramosPanel ?? [], inicio: seg.x0, seg } };
  }
  const pared = e?.paredes?.find((p) => p.lado === elegida.lado);
  if (!pared) return null;
  const interior = elegida.cara === 'interior';
  // El exterior puede tener tramos con otro panel; el interior es uno solo.
  const seg = interior
    ? { x0: 0, x1: pared.largo, largo: pared.largo, h1: pared.alturas[0], h2: pared.alturas[1], huecos: pared.huecos ?? [], panel: pared.panelInterior, donde: `lado ${pared.lado} (interior)` }
    : panoEn(panosDeLaPared(pared), elegida.x);
  const tipo = seg ? materialesPanel.get(seg.panel)?.tipo : null;
  if (!tipo) return null;
  const pano = { largo: seg.largo, h1: seg.h1, h2: seg.h2, huecos: seg.huecos, sentido: seg.sentido };
  const tira = tiraEnPunto(pano, tipo, elegida.x - seg.x0, elegida.h);
  if (!tira) return null;
  const fuera = tipo.ubicacion === 'eje' ? 0 : MEDIA_SECCION_PARED + (tipo.espesor ?? 50) / 2000;
  const signo = interior ? -1 : 1;
  const d = (interior ? Math.max(fuera, 0.01) : fuera) + 0.015; // un poco por delante del paño
  const [a, b] = pared.esquinas;
  const dir = [(b[0] - a[0]) / pared.largo, (b[2] - a[2]) / pared.largo];
  const n = Math.hypot(a[0] + b[0], a[2] + b[2]) || 1;
  const punto = (x, h) => [a[0] + dir[0] * (seg.x0 + x) + ((a[0] + b[0]) / n) * d * signo, a[1] + h, a[2] + dir[1] * (seg.x0 + x) + ((a[2] + b[2]) / n) * d * signo];
  return { pared: { ...pared, largo: seg.largo, alturas: [seg.h1, seg.h2] }, tipo, tira, signo, fuera, punto, pano, donde: seg.donde,
    tramo: !interior && panosDeLaPared(pared).length > 1 ? seg : null,
    // v1.97: para cambiarle el panel desde acá (en coordenadas de toda la pared; el interior va entero, no por tramos).
    editar: interior ? null : { ruta: `paredes.${pared.lado}.tramosPanel`, largo: pared.largo, base: pared.panel, tramos: pared.tramosPanel ?? [], inicio: seg.x0, seg } };
}

/**
 * v1.65: de un toque sobre un paño (raycast) a { lado, cara, x, h } en coordenadas de la pared (desde su esquina
 * izquierda vista desde afuera). Usa la estructura dibujada (guardada en el grupo).
 */
export function tiraTocadaEn(estructura, toque) {
  const { lado, cara } = toque.object.userData.panelPared;
  if (lado === 'techo') { // v1.90: x a lo largo del techo, h desde el borde bajo (a lo largo del faldón)
    const t = estructura?.techo;
    if (!t || t.esquinas?.length !== 4) return null;
    const [t0, t1, , t3] = t.esquinas;
    const p = toque.point.toArray().map((v, i) => v - t0[i]);
    const eje = (q, largo) => q.map((v, i) => (v - t0[i]) / largo);
    const u = eje(t1, t.largo);
    const w = eje(t3, t.largoFaldon);
    const x = p.reduce((acc, v, i) => acc + v * u[i], 0);
    const h = p.reduce((acc, v, i) => acc + v * w[i], 0);
    return { lado, cara, x: Math.min(t.largo, Math.max(0, x)), h: Math.min(t.largoFaldon, Math.max(0, h)) };
  }
  const pared = estructura?.paredes?.find((p) => p.lado === lado);
  if (!pared) return null;
  const [a, b] = pared.esquinas;
  const dir = [(b[0] - a[0]) / pared.largo, (b[2] - a[2]) / pared.largo];
  const x = (toque.point.x - a[0]) * dir[0] + (toque.point.z - a[2]) * dir[1];
  return { lado, cara, x: Math.min(pared.largo, Math.max(0, x)), h: toque.point.y - a[1] };
}

/** Controles de opacidad de la leyenda. */
export const OPACIDADES = [
  { clave: 'paneles', nombre: 'Paneles' },
  { clave: 'osb', nombre: 'OSB' },
  { clave: 'hierros', nombre: 'Hierros' },
  { clave: 'juntas', nombre: 'Juntas' }, // v1.24: líneas de unión de los paneles
  { clave: 'terreno', nombre: 'Terreno' }, // v1.34.3: el lote, la calle y lo que hay en el terreno
];

// v1.81: lo que queda prendido con "Solo paneles" (las juntas, siempre: son las que muestran los cortes).
export const CAPAS_SOLO_PANELES = new Set(['paneles', 'juntas', 'aberturas', 'cotas', 'medidasFijas', 'etiquetasParedes', 'etiquetasAberturas']);
/** Capas de hierro (todas menos superficies y madera): comparten la opacidad "Hierros". */
export const CAPAS_SUPERFICIE = ['paneles', 'osb', 'aberturas', 'chapa', 'escalones', 'zapatas', 'tapasMesada', 'muebles', 'placasTabiques', ...CAPAS_INSTALACIONES]; // v1.57: los caños, sólidos // zapatas: hormigón, no hierro
export const CAPAS_HIERRO = Object.keys(CAPAS).filter((c) => !CAPAS_SUPERFICIE.includes(c));

/** Opacidad de un material: 1 = sólido (tapa lo de atrás); menos = se ve a través. */
export function aplicarOpacidad(material, opacidad) {
  const transparente = opacidad < 0.999;
  material.opacity = opacidad;
  material.transparent = transparente;
  material.depthWrite = !transparente; // sólido: escribe profundidad y tapa bien lo que está detrás
  material.needsUpdate = true;
}

/** Material de UNA cara de un tipo de panel (exterior = FrontSide, interior = BackSide). */
export function materialPanel(color, opacidad, lado) {
  const material = new THREE.MeshStandardMaterial({ color, side: lado });
  aplicarOpacidad(material, opacidad);
  return material;
}

/**
 * Panel con dos caras: la de afuera con el color exterior y la de adentro con el interior.
 * `haciaAfuera` es un vector que apunta al exterior; si el orden de las esquinas deja la
 * cara "de frente" mirando hacia adentro, se invierte.
 */
export function panelDosCaras(esquinas, materiales, haciaAfuera) {
  const [a, b, c] = esquinas;
  const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
  const normal = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const mira = normal[0] * haciaAfuera[0] + normal[1] * haciaAfuera[1] + normal[2] * haciaAfuera[2];
  const ordenadas = mira >= 0 ? esquinas : [...esquinas].reverse();
  const panel = new THREE.Group();
  panel.add(cuadrilatero(ordenadas, materiales.exterior), cuadrilatero(ordenadas, materiales.interior));
  return panel;
}

/**
 * Panel de pared con los huecos de las aberturas recortados (v1.24).
 * `esquinas` = [abajo p1, abajo p2, arriba p2, arriba p1] ya corridas y estiradas;
 * `corrimientoP1` = cuánto se estiró la punta 1 (los huecos se miden desde la punta 1 original).
 */
/**
 * v1.96: las esquinas de un pedazo de pared (de x0 a x1 a lo largo, desde la punta 1), en el mismo orden que las de la
 * pared [abajo p1, abajo p2, arriba p2, arriba p1]. Arriba sigue la pendiente de la pared.
 */
export function esquinasDeTramo(esquinas, largo, x0, x1) {
  const [a, b, c, d] = esquinas;
  const en = (p, q, x) => p.map((v, i) => v + ((q[i] - v) * x) / largo);
  return [en(a, b, x0), en(a, b, x1), en(d, c, x1), en(d, c, x0)];
}

export function panelConHuecos(esquinas, huecos, corrimientoP1, materiales, haciaAfuera) {
  const [o, p2, a2, a1] = esquinas;
  const largo = Math.hypot(p2[0] - o[0], p2[2] - o[2]) || 1;
  const u = [(p2[0] - o[0]) / largo, 0, (p2[2] - o[2]) / largo];
  const hA = a1[1] - o[1];
  const hB = a2[1] - p2[1];
  const altoEn = (x) => hA + ((hB - hA) * x) / largo;
  const locales = huecos.map((h) => ({ ...h, desde: h.desde + corrimientoP1, hasta: h.hasta + corrimientoP1 }));
  const a3d = ([x, y]) => [o[0] + u[0] * x, o[1] + y, o[2] + u[2] * x];
  // Normal de (u, arriba) = u × (0,1,0) = (-u.z, 0, u.x): si no mira hacia afuera, se dan vuelta los triángulos.
  const alReves = -u[2] * haciaAfuera[0] + u[0] * haciaAfuera[2] < 0;
  const vertices = [];
  pedazosDePared(largo, altoEn, locales).forEach(([q0, q1, q2, q3]) => {
    const [v0, v1, v2, v3] = [q0, q1, q2, q3].map(a3d);
    const tri = alReves ? [v0, v2, v1, v0, v3, v2] : [v0, v1, v2, v0, v2, v3];
    vertices.push(...tri.flat());
  });
  const geometria = new THREE.BufferGeometry();
  geometria.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometria.computeVertexNormals();
  if (!materiales.exterior) return new THREE.Mesh(geometria, materiales); // material genérico (dos caras)
  const panel = new THREE.Group();
  panel.add(new THREE.Mesh(geometria, materiales.exterior), new THREE.Mesh(geometria, materiales.interior));
  return panel;
}

/** Un tramo [a, b] menos los cortes [[c0, c1], …]: lo que queda (para las juntas que cruzan un hueco). */
export function restarTramos([a, b], cortes) {
  let quedan = [[a, b]];
  cortes.forEach(([c0, c1]) => {
    quedan = quedan.flatMap(([x0, x1]) => [[x0, Math.min(x1, c0)], [Math.max(x0, c1), x1]].filter(([p, q]) => q - p > 1e-3));
  });
  return quedan;
}

/**
 * v1.126 (Leandro: "los jabalcones terminan recto y no es así el corte"): una barra con las puntas cortadas a ras de una
 * cara (la de la columna, la del piso): cada arista del caño termina donde toca ese plano. null si no se puede.
 */
export function barraConPuntas({ desde, hasta, puntas, normalPared }, seccion, material) {
  const igual = (a, b) => a && b && Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 1e-4;
  if (!puntas || !normalPared || !igual(puntas[0].eje, desde) || !igual(puntas[1].eje, hasta)) return null;
  const d = new THREE.Vector3(...hasta).sub(new THREE.Vector3(...desde)).normalize();
  const n2 = new THREE.Vector3(...normalPared).normalize();
  const n1 = new THREE.Vector3().crossVectors(d, n2).normalize();
  // v1.184: sección rectangular: el ALTO del perfil va en la dirección que más sube (en una faja, n1 es vertical; en un
  // montante, n2 es la normal de la pared y lleva la profundidad), el ANCHO en la otra.
  const s = typeof seccion === 'number' ? { ancho: seccion, alto: seccion } : seccion;
  const n1Vertical = Math.abs(n1.y) > 0.7;
  const h1 = (n1Vertical ? s.alto : s.ancho) / 2;
  const h2 = (n1Vertical ? s.ancho : s.alto) / 2;
  const esquinas = [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([i, j]) => n1.clone().multiplyScalar(i * h1).add(n2.clone().multiplyScalar(j * h2)));
  // Cada arista (eje corrido a una esquina) cortada contra el plano de su punta.
  const enPlano = (origen, plano) => {
    const normal = new THREE.Vector3(...plano.normal);
    const den = d.dot(normal);
    if (Math.abs(den) < 1e-6) return null;
    const t = new THREE.Vector3(...plano.punto).sub(origen).dot(normal) / den;
    return origen.clone().add(d.clone().multiplyScalar(t));
  };
  const a = esquinas.map((e) => enPlano(new THREE.Vector3(...desde).add(e), puntas[0]));
  const b = esquinas.map((e) => enPlano(new THREE.Vector3(...hasta).add(e), puntas[1]));
  if ([...a, ...b].some((v) => !v)) return null;
  const v = [...a, ...b];
  // 6 caras de 2 triángulos: los costados y las dos puntas.
  // Cada cara mirando hacia afuera (si su normal apunta al centro de la barra, se da vuelta el orden).
  const centro = v.reduce((acc, p) => acc.add(p), new THREE.Vector3()).multiplyScalar(1 / v.length);
  const caras = [[0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7], [0, 3, 2, 1], [4, 5, 6, 7]].map((c) => {
    const [p0, p1, p2] = c.map((i) => v[i]);
    const normal = new THREE.Vector3().crossVectors(p1.clone().sub(p0), p2.clone().sub(p0));
    const medio = c.reduce((acc, i) => acc.add(v[i]), new THREE.Vector3()).multiplyScalar(1 / 4);
    return normal.dot(medio.sub(centro)) < 0 ? [...c].reverse() : c;
  });
  const posiciones = caras.flatMap(([i, j, k, l]) => [v[i], v[j], v[k], v[i], v[k], v[l]]).flatMap((p) => [p.x, p.y, p.z]);
  const geometria = new THREE.BufferGeometry();
  geometria.setAttribute('position', new THREE.Float32BufferAttribute(posiciones, 3));
  geometria.computeVertexNormals();
  return new THREE.Mesh(geometria, material);
}

/** Barra entre dos puntos 3D (vertical, horizontal o inclinada). */
export function barra(pieza, seccion, material) {
  const conPuntas = barraConPuntas(pieza, seccion, material);
  if (conPuntas) return conPuntas;
  const { desde, hasta, largo } = pieza;
  const centro = [(desde[0] + hasta[0]) / 2, (desde[1] + hasta[1]) / 2, (desde[2] + hasta[2]) / 2];
  const esVertical = Math.hypot(hasta[0] - desde[0], hasta[2] - desde[2]) < 1e-6;
  // v1.184: ancho y alto del perfil (las mismas medidas que las cuentas). Acostada: el alto, para arriba.
  const s = typeof seccion === 'number' ? { ancho: seccion, alto: seccion } : seccion;
  // v1.219: una pieza sin normalPared (una agregada a mano) toma la de su pared: Patio y Calle miran hacia x.
  const normalX = pieza.normalPared ? Math.abs(pieza.normalPared[0]) > Math.abs(pieza.normalPared[2])
    : (pieza.grupos ?? []).some((g) => g === 'B' || g === 'D');
  const malla = esVertical
    ? new THREE.Mesh(normalX ? new THREE.BoxGeometry(s.alto, largo, s.ancho) : new THREE.BoxGeometry(s.ancho, largo, s.alto), material)
    : new THREE.Mesh(new THREE.BoxGeometry(s.ancho, s.alto, largo), material);
  malla.position.set(...centro);
  if (!esVertical) malla.lookAt(...hasta); // orienta el eje largo (z local) hacia el punto final
  return malla;
}

/** Superficie de 4 esquinas (pared, techo, placa). */
export function cuadrilatero(esquinas, material) {
  const [a, b, c, d] = esquinas;
  const geometria = new THREE.BufferGeometry();
  geometria.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...d], 3));
  geometria.computeVertexNormals();
  return new THREE.Mesh(geometria, material);
}

/** Cartel chico (número de abertura, medida): mismo estilo, a la medida del texto. */
export function cartelChico(texto, fondo = 'rgba(30,41,59,0.9)') {
  const lienzo = document.createElement('canvas');
  const ctx = lienzo.getContext('2d');
  ctx.font = 'bold 44px system-ui, sans-serif';
  lienzo.width = Math.ceil(ctx.measureText(texto).width) + 32;
  lienzo.height = 64;
  ctx.fillStyle = fondo;
  ctx.fillRect(0, 0, lienzo.width, lienzo.height);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 44px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(texto, lienzo.width / 2, 34);
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(lienzo), depthTest: false }));
  const alto = 0.3;
  sprite.scale.set((alto * lienzo.width) / lienzo.height, alto, 1);
  sprite.renderOrder = 999;
  return sprite;
}

/** Líneas sueltas (pares de puntos) en un solo objeto: juntas de paneles, línea de medida. */
export function lineas(pares, colorOMaterial, encima = false) {
  const geometria = new THREE.BufferGeometry();
  geometria.setAttribute('position', new THREE.Float32BufferAttribute(pares.flat(2), 3));
  // v1.24: se puede pasar un material compartido (el de las juntas, con su opacidad regulable).
  const compartido = colorOMaterial instanceof THREE.Material;
  const material = compartido ? colorOMaterial : new THREE.LineBasicMaterial({ color: colorOMaterial, depthTest: !encima });
  const objeto = new THREE.LineSegments(geometria, material);
  objeto.userData.materialCompartido = compartido; // no se libera al redibujar
  if (encima) objeto.renderOrder = 998;
  return objeto;
}

/** Cartel de texto que siempre mira a la cámara (sprite). */
export function cartel(texto, esFrente) {
  const lienzo = document.createElement('canvas');
  lienzo.width = 512;
  lienzo.height = 96;
  const ctx = lienzo.getContext('2d');
  ctx.fillStyle = esFrente ? 'rgba(2,132,199,0.9)' : 'rgba(30,41,59,0.85)';
  ctx.fillRect(0, 0, 512, 96);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 44px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(texto, 256, 50);
  const material = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(lienzo), depthTest: false });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(2.4, 0.45, 1);
  sprite.renderOrder = 999; // se dibuja último: nunca queda tapado por paneles transparentes
  return sprite;
}

/** Arma todas las mallas del modelo dentro de `grupo`. */
export function dibujarModelo(grupo, materiales, materialesPanel, opciones) {
  const { params, estructura: e, aberturas, capas, gruposVisibles, seleccionada, catalogo, aberturaSeleccionada, medida, resaltado, medidasFijas = [],
    perfiles = null, opacidadHierros = 1, tiraElegida = null, avance = null, empalmes = null, cruces = null, cruceActivo = null, varias = null,
    soldaduras = false, manijas = false, puntasSueltas: sueltas = null } = opciones; // v1.108; v1.131: manijas en las puntas de la elegida
  // v1.55: con "Color por perfil", cada pieza del color de su caño (el mismo perfil, el mismo color).
  const colorDePerfil = perfiles ? new Map(perfiles.map((x) => [x.perfil, x.color])) : null;
  const materialDePerfil = (p) => {
    const color = colorDePerfil.get(perfilDePieza(p, catalogo));
    if (!color) return null;
    if (!materiales.porPerfil.has(color)) {
      const m = new THREE.MeshStandardMaterial({ color });
      aplicarOpacidad(m, opacidadHierros);
      materiales.porPerfil.set(color, m);
    }
    return materiales.porPerfil.get(color);
  };
  const { elevacion } = params;
  const grupoVisible = (g) => gruposVisibles[g] !== false; // 'interior' no tiene interruptor
  // v1.45: a lo que es de una pared (o del techo) se le anota cuál, para ocultarlo cuando tapa la vista
  // (ver ladosQueTapan). `desde` = cuántos objetos había antes de dibujar esa parte.
  const marcar = (desde, lados) => {
    for (let i = desde; i < grupo.children.length; i++) grupo.children[i].userData.ladosPared = lados;
  };
  const DE_PARED = new Set([...LADOS, 'techo']);

  // Piezas de hierro: una malla cada una, con su id para poder seleccionarla.
  listarPiezas(e).forEach((p) => {
    const estilo = ESTILO_PIEZA[p.tipo];
    const capa = capaDe(p);
    if (!estilo || !capas[capa] || !p.grupos.every(grupoVisible)) return;
    if (p.nivel === 'piso2' && !grupoVisible('piso2')) return; // v1.44: mesadas y tabiques del piso 2 van con él
    const elegida = p.id === seleccionada;
    const enVarias = !elegida && Boolean(varias?.has(p.id)); // v1.89: elegida con Shift + clic
    const resaltada = !elegida && !enVarias && piezaResaltada(p, resaltado, catalogo); // v1.27
    // v1.42.1: los tirantes de madera, de madera (y un poco más gruesos).
    if (p.madera && capas.madera === false) return; // v1.59: "Ver estructura de hierro" saca los tirantes de madera
    // v1.83: con "Avance", el color dice si la pieza ya está puesta (verde) o falta (gris).
    const material = elegida ? materiales.seleccion : enVarias ? materiales.variasElegidas : resaltada ? materiales.resaltado
      : avance ? (avance[p.id]?.instalada ? materiales.instalada : materiales.pendiente)
        : p.madera ? materiales.madera : (colorDePerfil && materialDePerfil(p)) || materiales[capa];
    const seccion = seccionDe(p, catalogo, estilo); // v1.184: con las medidas de las cuentas (madera incluida)
    const malla = barra(p, elegida ? agrandar(seccion, 1.6) : resaltada || enVarias ? agrandar(seccion, 1.3) : seccion, material);
    if (resaltada) malla.renderOrder = 997; // después de los paneles transparentes
    // v1.134: la elegida se dibuja última (después de paneles y piso) para que se vea entera.
    if (elegida) malla.traverse((m) => { m.renderOrder = 998; });
    malla.userData.idPieza = p.id;
    malla.userData.pieza = p; // para medir de eje a eje (ver medicion.js)
    if (!p.nivel && p.grupos.length > 0 && p.grupos.every((g) => DE_PARED.has(g))) malla.userData.ladosPared = p.grupos;
    grupo.add(malla);
    // v1.131 (Leandro: "debería poder arrastrar las puntas y terminar decidiendo dónde empieza y dónde termina"): en la
    // pieza elegida, una bolita en cada punta; se arrastra a lo largo de la pieza (ver alApretar / alMover / alSoltar).
    if (elegida && manijas && p.desde && p.hasta) {
      [['desde', p.desde], ['hasta', p.hasta]].forEach(([extremo, punto]) => {
        const bolita = new THREE.Mesh(new THREE.SphereGeometry(Math.max(0.07, mayorDe(seccion) * 1.2), 16, 12), materiales.manija);
        bolita.position.set(...punto);
        bolita.renderOrder = 1000;
        bolita.userData = { manija: extremo, idPieza: p.id, sinSombra: true };
        grupo.add(bolita);
      });
    }
    // v1.86: dónde está empalmada (una cajita apenas más gruesa que la pieza en cada unión).
    const empalme = empalmes?.get(p.id);
    if (empalme && p.largo > 0) {
      let a = 0;
      empalme.tramos.slice(0, -1).forEach((t) => {
        a += t;
        const x = a / p.largo;
        const centro = p.desde.map((v, i) => v + (p.hasta[i] - v) * x);
        const marca = new THREE.Mesh(new THREE.BoxGeometry(mayorDe(seccion) * 1.7, mayorDe(seccion) * 1.7, mayorDe(seccion) * 1.7), empalme.elegido ? materiales.empalmeElegido : materiales.empalme);
        marca.position.set(...centro);
        marca.userData.idPieza = p.id;
        marca.userData.ladosPared = malla.userData.ladosPared;
        grupo.add(marca);
      });
    }
  });
  // v1.108 (Leandro: "las soldaduras no las veo claras"): con "Soldaduras", un cubito naranja en cada unión de la obra donde
  // una pieza se corta y se suelda contra otra (la que pasa entera sigue de largo).
  if (soldaduras && cruces) {
    const vistas = new Set();
    Object.values(cruces).flat().filter((c) => (c.resultado === 'se corta' || c.resultado === 'mitad') && !vistas.has(c.clave) && vistas.add(c.clave)).forEach((c) => {
      const cubo = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.1), materiales.soldadura);
      cubo.position.set(...c.punto);
      cubo.renderOrder = 996;
      cubo.userData.sinSombra = true;
      grupo.add(cubo);
    });
  }
  // v1.152: y donde la zanca de la escalera se suelda a la viga de cierre del entrepiso (y su taco, si lleva).
  if (soldaduras) {
    (e.escalera?.uniones ?? []).forEach((u) => {
      const cubo = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.1), materiales.soldadura);
      cubo.position.set(...u.punto);
      cubo.userData.sinSombra = true;
      grupo.add(cubo);
    });
  }
  // v1.109: y en las puntas de las agregadas que llegan a la cara de la pieza que cruzan (también van soldadas).
  if (soldaduras) {
    (e.agregadas ?? []).filter((p) => p.puntasElegidas).forEach((p) => ['desde', 'hasta'].filter((k) => p.puntasElegidas[k] === 'cara').forEach((k) => {
      const cubo = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.1), materiales.soldadura);
      cubo.position.set(...p[k]);
      cubo.userData.sinSombra = true;
      grupo.add(cubo);
    }));
  }
  // v1.150: una bola roja en cada punta suelta (con "Soldaduras" o con la lista de puntas sueltas abierta).
  (sueltas ?? []).forEach((x) => {
    const bola = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 12), materiales.puntaSuelta);
    bola.position.set(...x.pieza[x.extremo]);
    bola.renderOrder = 999;
    bola.userData = { sinSombra: true };
    grupo.add(bola);
  });
  // v1.88: un punto en cada cruce de la pieza elegida; tocarlo marca ese cruce en la lista del panel.
  // v1.108: con su ícono encima (✂ se corta, ━ pasa entera, ⤓ va debajo), como en el esquema del panel.
  if (seleccionada && cruces) {
    const base = String(seleccionada).split('~')[0];
    (cruces[base] ?? []).forEach((c) => {
      const material = c.clave === cruceActivo ? materiales.cruceActivo : materiales.cruce[c.resultado] ?? materiales.cruce.debajo;
      const marca = new THREE.Mesh(new THREE.SphereGeometry(c.clave === cruceActivo ? 0.15 : 0.11, 16, 12), material);
      marca.position.set(...c.punto);
      marca.renderOrder = 998;
      marca.userData.idPieza = seleccionada; // tocarlo no cambia la pieza elegida…
      marca.userData.cruce = c.clave; // …y marca el cruce
      grupo.add(marca);
      const icono = { 'se corta': ['✂', 'rgba(220,38,38,0.95)'], entera: ['━', 'rgba(22,163,74,0.95)'], debajo: ['⤓', 'rgba(147,51,234,0.95)'], mitad: ['½', 'rgba(217,119,6,0.95)'], arriba: ['⤒', 'rgba(147,51,234,0.95)'] }[c.resultado];
      if (icono) {
        const cartel = cartelChico(icono[0], icono[1]);
        cartel.scale.multiplyScalar(0.8);
        cartel.position.set(c.punto[0], c.punto[1] + 0.26, c.punto[2]);
        cartel.userData.idPieza = seleccionada;
        cartel.userData.cruce = c.clave;
        grupo.add(cartel);
      }
    });
  }
  // v1.129: la vista previa de un refuerzo: sus piezas nuevas, en fantasma (no se pueden elegir).
  (e.vistaPrevia ?? []).forEach((p) => {
    if (!p.desde || !p.hasta) return;
    const malla = barra(p, agrandar(seccionDe(p, catalogo, ESTILO_PIEZA[p.tipo] ?? { seccion: 0.08 }), 1.3), materiales.fantasma);
    malla.renderOrder = 997;
    grupo.add(malla);
  });
  // v1.64: las eliminadas que se miran desde la lista se dibujan como fantasma en su lugar (no se pueden elegir).
  if (resaltado?.tipo === 'pieza') {
    (e.eliminadasEncontradas ?? []).filter((p) => piezaResaltada(p, resaltado, catalogo)).forEach((p) => {
      const malla = barra(p, agrandar(seccionDe(p, catalogo, ESTILO_PIEZA[p.tipo] ?? { seccion: 0.08 }), 1.8), materiales.fantasma);
      malla.renderOrder = 997;
      grupo.add(malla);
    });
  }

  // Escalones y piso del descanso (madera): cajas finas orientadas según el tramo.
  if (e.escalera && capas.escalones && grupoVisible('escalera')) {
    // v1.151: la altura de la pisada es la de ARRIBA de la madera; la madera (de su espesor) va para abajo.
    const espesor = e.escalera.resumen?.espesorPeldano ?? ESPESOR_ESCALON;
    const tabla = ({ centro, direccion, ancho, largo }) => {
      const malla = new THREE.Mesh(new THREE.BoxGeometry(ancho, espesor, largo), materiales.escalones);
      malla.position.set(centro[0], centro[1] - espesor / 2, centro[2]);
      malla.rotation.y = Math.atan2(direccion[0], direccion[1]); // el largo (z local) va a lo largo del tramo
      grupo.add(malla);
    };
    // v1.169: los compensados no son rectángulos: su madera es el polígono de la planta, con el espesor para abajo.
    const tablaPoligono = (s) => {
      const forma = new THREE.Shape(s.poligono.map(([x, z]) => new THREE.Vector2(x, z)));
      const geometria = new THREE.ExtrudeGeometry(forma, { depth: espesor, bevelEnabled: false });
      const malla = new THREE.Mesh(geometria, materiales.escalones);
      malla.rotation.x = Math.PI / 2; // el polígono (x, z) queda acostado; la extrusión va para abajo
      malla.position.set(0, s.centro[1], 0);
      grupo.add(malla);
    };
    e.escalera.escalones.forEach((s) => (s.poligono ? tablaPoligono(s) : tabla({ ...s, largo: s.huella })));
    e.escalera.descansos.forEach((d) => tabla({ centro: d.centro, direccion: d.direccion, ancho: d.lado, largo: d.lado }));
  }

  // Tablones de la grada (asiento y pie): cajas a lo largo de cada fila.
  if (e.grada) {
    if (capas.escalones && grupoVisible('grada')) {
      e.grada.tablones.forEach((t) => {
        // Acostados (asiento, pie) o parados (respaldo sobre la contrahuella, 2,5 cm de espesor).
        const malla = t.vertical
          ? new THREE.Mesh(new THREE.BoxGeometry(t.largo, t.ancho, 0.025), materiales.escalones)
          : new THREE.Mesh(new THREE.BoxGeometry(t.largo, ESPESOR_ESCALON, t.ancho), materiales.escalones);
        malla.position.set(t.centro[0], t.vertical ? t.centro[1] : t.centro[1] + ESPESOR_ESCALON / 2, t.centro[2]);
        grupo.add(malla);
      });
    }
    return; // una grada no tiene pilotines, pisos, paneles, aberturas ni carteles de paredes
  }

  // Montaje: tapas de mesa (chapa o madera) y tanques (cilindros de chapa con sus tapas).
  if (e.montaje) {
    e.montaje.placas.filter((t) => grupoVisible(`comp:${t.id.split(':')[0]}`)).forEach((t) => {
      const capa = t.material === 'madera' ? 'escalones' : 'chapa';
      if (!capas[capa]) return;
      const [lx, lz] = t.rotacion === 90 ? [t.ancho, t.largo] : [t.largo, t.ancho];
      const malla = new THREE.Mesh(new THREE.BoxGeometry(lx, 0.02, lz), materiales[capa]);
      malla.position.set(...t.centro);
      grupo.add(malla);
    });
    if (capas.chapa) {
      e.montaje.cilindros.filter((c) => grupoVisible(c.grupo)).forEach((c) => grupo.add(cilindroDeChapa(c, materiales.chapa)));
    }
    return; // un montaje no tiene pilotines, pisos, paneles, aberturas ni carteles de paredes
  }

  // v1.35: con zapata, el pilotín arranca bajo tierra, arriba de la zapata.
  const baseZapata = e.zapata ? -e.zapata.profundidad + e.zapata.alto : 0;
  if (capas.pilotines) {
    e.pilotines.forEach(({ x, z }) => {
      const alto = Math.max(elevacion - baseZapata, 0.01);
      // v1.36: redondo (diámetro) o cuadrado (lado).
      const medida = e.pilotin?.medida ?? 0.3;
      const forma = e.pilotin?.forma === 'cuadrado'
        ? new THREE.BoxGeometry(medida, alto, medida)
        : new THREE.CylinderGeometry(medida / 2, medida / 2, alto, 16);
      const p = new THREE.Mesh(forma, materiales.pilotines);
      p.position.set(x, baseZapata + alto / 2, z);
      grupo.add(p);
    });
  }
  if (capas.zapatas && e.zapata) {
    const { lado, alto, profundidad } = e.zapata;
    e.pilotines.forEach(({ x, z }) => {
      const zapata = new THREE.Mesh(new THREE.BoxGeometry(lado, alto, lado), materiales.zapatas);
      zapata.position.set(x, -profundidad + alto / 2, z);
      grupo.add(zapata);
    });
  }

  if (capas.osb) {
    const { largo, ancho } = params;
    const y = elevacion + 0.07;
    // v1.42.1: con machimbre, la cubierta se ve de madera (la capa OSB la prende y apaga igual).
    const cubierta = (nivel) => (e.cubiertas?.[nivel] === 'machimbre' ? materiales.machimbre : e.cubiertas?.[nivel] === 'fenolico' ? materiales.fenolico : materiales.osb);
    if (grupoVisible('piso')) {
      grupo.add(cuadrilatero([[-largo / 2, y, -ancho / 2], [largo / 2, y, -ancho / 2], [largo / 2, y, ancho / 2], [-largo / 2, y, ancho / 2]], cubierta('piso')));
    }
    if (e.entrepiso && grupoVisible('piso2')) {
      const y2 = e.entrepiso.y + 0.07;
      grupo.add(cuadrilatero(e.entrepiso.esquinas.map(([x, z]) => [x, y2, z]), cubierta('piso2')));
    }
  }

  if (capas.paneles) {
    // Cada revestimiento con su color exterior e interior; si el tipo no existe, el material genérico.
    // `corrimiento`: cuánto se aleja del eje de la pared hacia `haciaAfuera` (v1.15, según su ubicación).
    const dibujar = (esquinas, idPanel, haciaAfuera, corrimiento = 0, huecos = null, estirado = 0) => {
      const mats = materialesPanel.get(idPanel);
      const n = Math.hypot(...haciaAfuera) || 1;
      const d = haciaAfuera.map((c) => (c / n) * corrimiento);
      const movidas = esquinas.map((p) => [p[0] + d[0], p[1] + d[1], p[2] + d[2]]);
      // v1.24: las paredes con aberturas se dibujan con los huecos recortados (se ven las ventanas).
      if (huecos?.length) grupo.add(panelConHuecos(movidas, huecos, estirado, mats ?? materiales.paneles, haciaAfuera));
      else grupo.add(mats ? panelDosCaras(movidas, mats, haciaAfuera) : cuadrilatero(movidas, materiales.paneles));
    };
    /** Distancia al eje: "sobre la estructura" = afuera de los perfiles (tapa los marcos); "embutido" = al eje. */
    const corrimientoDe = (idPanel) => {
      const tipo = materialesPanel.get(idPanel)?.tipo;
      return tipo?.ubicacion === 'eje' ? 0 : MEDIA_SECCION_PARED + (tipo?.espesor ?? 50) / 2000;
    };
    /**
     * Estira (o acorta, si `extra` < 0) el paño a lo largo de la pared en sus dos puntas:
     * corrido hacia afuera tiene que crecer para que las esquinas cierren; hacia adentro, achicarse.
     * Esquinas en orden [abajo p1, abajo p2, arriba p2, arriba p1] (ver generarParedes).
     */
    const estirar = (esquinas, extra) => {
      const [a, b] = esquinas;
      const largo = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1;
      const dx = ((b[0] - a[0]) / largo) * extra;
      const dz = ((b[2] - a[2]) / largo) * extra;
      return esquinas.map((p, i) => (i === 0 || i === 3 ? [p[0] - dx, p[1], p[2] - dz] : [p[0] + dx, p[1], p[2] + dz]));
    };
    e.paredes.filter((pared) => grupoVisible(pared.lado)).forEach((pared) => {
      const antes = grupo.children.length;
      // Afuera = desde el centro de la planta hacia el centro de la pared (horizontal).
      const centro = pared.esquinas.reduce((acc, p) => [acc[0] + p[0] / 4, 0, acc[2] + p[2] / 4], [0, 0, 0]);
      const afuera = corrimientoDe(pared.panel);
      // v1.65: cada paño sabe de qué pared y cara es, para elegir una tira tocándolo (ver tiraEnPunto).
      const marcarPanel = (desde, cara) => {
        for (let i = desde; i < grupo.children.length; i++) grupo.children[i].traverse((o) => { o.userData.panelPared = { lado: pared.lado, cara }; });
      };
      let desde = grupo.children.length;
      // v1.96: un paño por tramo de panel; solo las puntas de la pared se estiran (para cerrar las esquinas).
      const tramos = panosDeLaPared(pared);
      // v1.120: + las muecas (donde sale el soporte del alero), en coordenadas de cada tramo.
      const muecasEn = (x0, x1) => (pared.muecas ?? []).filter((h) => h.hasta > x0 && h.desde < x1)
        .map((h) => ({ ...h, desde: Math.max(h.desde, x0) - x0, hasta: Math.min(h.hasta, x1) - x0 }));
      if (tramos.length <= 1) dibujar(estirar(pared.esquinas, afuera), pared.panel, centro, afuera, [...pared.huecos, ...muecasEn(0, pared.largo)], afuera);
      else {
        tramos.forEach((seg) => {
          const corrimiento = corrimientoDe(seg.panel);
          const ini = seg.x0 <= 1e-6 ? corrimiento : 0;
          const fin = seg.x1 >= pared.largo - 1e-6 ? corrimiento : 0;
          dibujar(esquinasDeTramo(pared.esquinas, pared.largo, seg.x0 - ini, seg.x1 + fin), seg.panel, centro, corrimiento, [...seg.huecos, ...muecasEn(seg.x0, seg.x1)], ini);
        });
      }
      marcarPanel(desde, 'exterior');
      // Revestimiento interior: su cara "exterior" (color principal) mira hacia adentro del ambiente.
      if (pared.panelInterior) {
        const adentro = corrimientoDe(pared.panelInterior) || 0.01;
        desde = grupo.children.length;
        // v1.121: el de adentro va de piso a techo de la ESTRUCTURA (no baja a tapar el borde de piso) y con sus muecas.
        dibujar(estirar(pared.esquinasEstructura ?? pared.esquinas, -adentro), pared.panelInterior, centro.map((c) => -c), adentro,
          [...(pared.huecosEstructura ?? pared.huecos), ...(pared.muecasInterior ?? [])], -adentro);
        marcarPanel(desde, 'interior');
      }
      marcar(antes, [pared.lado]);
    });
    if (grupoVisible('techo')) {
      const antes = grupo.children.length;
      // Las esquinas del techo ya están arriba de las correas; embutido baja entre las vigas.
      // v1.96: un paño por tramo de panel, a lo largo del techo.
      panosDelTecho(e.techo).forEach((seg) => {
        const tipoTecho = materialesPanel.get(seg.panel)?.tipo;
        const [t0, t1, t2, t3] = e.techo.esquinas;
        const en = (p, q, x) => p.map((v, i) => v + ((q[i] - v) * x) / e.techo.largo);
        dibujar([en(t0, t1, seg.x0), en(t0, t1, seg.x1), en(t3, t2, seg.x1), en(t3, t2, seg.x0)], seg.panel, [0, 1, 0],
          tipoTecho?.ubicacion === 'eje' ? -0.13 : (tipoTecho?.espesor ?? 50) / 2000);
      });
      // v1.90: tocar el techo elige su tira (como en las paredes).
      for (let i = antes; i < grupo.children.length; i++) grupo.children[i].traverse((o) => { o.userData.panelPared = { lado: 'techo', cara: 'exterior' }; });
      marcar(antes, ['techo']);
    }
  }

  // v1.38: mesadas (tapa, placas del revestimiento y estantes) y muebles.
  if (capas.tapasMesada && grupoVisible('mesada')) {
    (e.mesadas ?? []).filter((m) => m.nivel !== 'piso2' || grupoVisible('piso2')).forEach((m) => {
      const { tapas, placas, estantes, bachas, espesorTapa } = m.dibujo;
      // v1.38.2: cada mesada puede tener su color de tapa y de estantes ('' = el de la capa).
      const matTapa = m.colorTapa ? materialDeColor(m.colorTapa, { metal: 0.1, aspereza: 0.35 }) : materiales.tapasMesada;
      const matEstantes = m.colorEstantes ? materialDeColor(m.colorEstantes) : materiales.escalones;
      if (espesorTapa > 0) tapas.forEach((tapa) => grupo.add(losaGruesa(tapa, espesorTapa, matTapa)));
      estantes.forEach((esq) => grupo.add(losaGruesa(esq, 0.018, matEstantes, false)));
      // v1.40: bachas (acero oscuro sobre la tapa; la doble con su división) y su grifo.
      bachas.forEach((b) => {
        const matBacha = materialDeColor('#334155', { metal: 0.7, aspereza: 0.25 });
        if (b.doble) {
          const [a, bb, c, d] = b.esquinas;
          const medio = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t);
          grupo.add(losaGruesa([a, medio(a, bb, 0.48), medio(d, c, 0.48), d], 0.006, matBacha, false));
          grupo.add(losaGruesa([medio(a, bb, 0.52), bb, c, medio(d, c, 0.52)], 0.006, matBacha, false));
        } else {
          grupo.add(losaGruesa(b.esquinas, 0.006, matBacha, false));
        }
        const grifo = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.25, 12), materialDeColor('#cbd5e1', { metal: 0.8, aspereza: 0.25 }));
        grifo.position.set(b.grifo[0], b.grifo[1] + 0.125, b.grifo[2]);
        grupo.add(grifo);
      });
      if (!m.panel) return; // sin revestimiento: se ve la estructura
      const mats = materialesPanel.get(m.panel);
      // Cada placa corrida 1 cm hacia afuera de los perfiles, con su cara de color mirando afuera.
      placas.forEach(({ esquinas, afuera }) => {
        const movidas = esquinas.map((q) => [q[0] + afuera[0] * 0.01, q[1], q[2] + afuera[2] * 0.01]);
        grupo.add(mats ? panelDosCaras(movidas, mats, afuera) : cuadrilatero(movidas, materiales.paneles));
      });
    });
  }
  // v1.41: tabiques: placas de cada cara (con el hueco de la puerta) y la puerta (de abrir o granero con su riel).
  if (capas.placasTabiques && grupoVisible('tabique')) {
    const tapadas = [...puertasTapadas(params, 'piso'), ...(params.anchoEntrepiso > 0 ? puertasTapadas(params, 'piso2') : [])];
    (e.tabiques ?? []).filter((t) => t.nivel !== 'piso2' || grupoVisible('piso2')).forEach((t) => {
      const { esquinas, normal, huecos, puerta } = t.dibujo;
      [['revestimientoA', -1], ['revestimientoB', 1]].forEach(([campo, signo]) => {
        const idPanel = t.dibujo[campo];
        if (!idPanel) return;
        const afuera = normal.map((c) => c * signo);
        const corrida = esquinas.map((q) => [q[0] + afuera[0] * 0.045, q[1], q[2] + afuera[2] * 0.045]); // afuera de los montantes
        const mats = materialesPanel.get(idPanel) ?? materiales.paneles;
        grupo.add(huecos.length ? panelConHuecos(corrida, huecos, 0, mats, afuera) : (mats.exterior ? panelDosCaras(corrida, mats, afuera) : cuadrilatero(corrida, mats)));
      });
      if (!puerta) return;
      const [a, b, , d] = puerta.esquinas;
      const ancho = Math.hypot(b[0] - a[0], b[2] - a[2]);
      const alto = d[1] - a[1];
      const giro = Math.atan2(-puerta.direccion[2], puerta.direccion[0]);
      const hoja = new THREE.Mesh(new THREE.BoxGeometry(ancho + (puerta.tipo === 'granero' ? 0.1 : -0.01), alto + (puerta.tipo === 'granero' ? 0.04 : -0.01), 0.04), materiales.placasTabiques);
      // De abrir: en el vano. Granero: del lado elegido, por fuera de la placa, colgada de su riel.
      const corre = puerta.tipo === 'granero' ? puerta.cara * 0.09 : 0;
      // v1.47.1: la hoja cuelga de un "pivote" (la bisagra, o el centro si es corrediza) para poder abrirla cuando
      // pasa una persona. De abrir: la bisagra en el arranque del vano (a) y la hoja gira hacia la cara elegida.
      const pivote = new THREE.Group();
      pivote.rotation.y = giro;
      // v1.51: el sentido elegido: +1 = bisagra en el arranque del vano (a) / corre hacia la punta; -1 = al revés.
      const sentido = puerta.sentido ?? 1;
      if (puerta.tipo === 'granero') {
        pivote.position.set((a[0] + b[0]) / 2 + normal[0] * corre, a[1], (a[2] + b[2]) / 2 + normal[2] * corre);
        hoja.position.set(0, alto / 2, 0);
      } else {
        const bisagra = sentido > 0 ? a : b;
        pivote.position.set(bisagra[0], bisagra[1], bisagra[2]);
        hoja.position.set((sentido * ancho) / 2, alto / 2, 0);
      }
      pivote.add(hoja);
      // Hacia qué lado gira: el que lleva la punta de la hoja hacia la cara elegida (normal x cara).
      const puntaAlGirar = [-Math.sin(giro) * sentido, -Math.cos(giro) * sentido]; // cómo se mueve la punta al sumar giro
      const signo = Math.sign(puntaAlGirar[0] * normal[0] * (puerta.cara || 1) + puntaAlGirar[1] * normal[2] * (puerta.cara || 1)) || 1;
      // v1.51.1: el barrido de la puerta de abrir en el piso (celeste; rojo si algo la traba), para ver hacia dónde abre.
      if (puerta.tipo !== 'granero') {
        const bisagra = sentido > 0 ? a : b;
        const v1 = [puerta.direccion[0] * sentido, puerta.direccion[2] * sentido]; // la hoja cerrada
        const v2 = [normal[0] * (puerta.cara || 1), normal[2] * (puerta.cara || 1)]; // la hoja abierta
        const puntos = [];
        for (let k = 0; k <= 12; k++) {
          const ang = (k / 12) * (Math.PI / 2);
          puntos.push([bisagra[0] + (v1[0] * Math.cos(ang) + v2[0] * Math.sin(ang)) * ancho, bisagra[2] + (v1[1] * Math.cos(ang) + v2[1] * Math.sin(ang)) * ancho]);
        }
        const posiciones = [];
        for (let k = 0; k < 12; k++) posiciones.push(bisagra[0], a[1] + 0.012, bisagra[2], puntos[k][0], a[1] + 0.012, puntos[k][1], puntos[k + 1][0], a[1] + 0.012, puntos[k + 1][1]);
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(posiciones, 3));
        const trabada = tapadas.some((x) => x.tabique === t.nombre);
        const barrido = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: trabada ? '#ef4444' : '#38bdf8', transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false }));
        barrido.userData.sinSombra = true;
        grupo.add(barrido);
      }
      pivote.userData.puertaTabique = {
        abiertaFija: Boolean(puerta.mostrarAbierta), // v1.51.1: "mostrarla abierta" (queda abierta siempre)
        id: `tabique:${t.id}`, tipo: puerta.tipo, giro, signo, ancho, base: pivote.position.clone(),
        direccion: [puerta.direccion[0] * sentido, puerta.direccion[2] * sentido], // la corrediza corre para este lado
        centro: [(a[0] + b[0]) / 2, (a[2] + b[2]) / 2], nivel: t.nivel ?? 'piso',
      };
      grupo.add(pivote);
      if (puerta.tipo === 'granero') {
        const riel = new THREE.Mesh(new THREE.BoxGeometry(ancho * 2 + 0.1, 0.03, 0.03), materialDeColor('#1f2937', { metal: 0.7, aspereza: 0.3 }));
        // El riel sigue para el lado al que corre la puerta (v1.51: según su sentido).
        const s = puerta.sentido ?? 1;
        riel.position.set((a[0] + b[0]) / 2 + s * puerta.direccion[0] * ancho / 2 + normal[0] * corre, a[1] + alto + 0.06, (a[2] + b[2]) / 2 + s * puerta.direccion[2] * ancho / 2 + normal[2] * corre);
        riel.rotation.y = giro;
        grupo.add(riel);
      }
    });
  }
  if (capas.etiquetasTabiques && (capas.tabiques || capas.placasTabiques) && grupoVisible('tabique')) {
    (e.tabiques ?? []).filter((t) => t.mostrarEtiqueta && t.nombre.trim()).forEach((t) => {
      const cartelito = cartelChico(t.nombre.trim(), 'rgba(2,132,199,0.9)');
      cartelito.position.set(t.dibujo.centroArriba[0], t.dibujo.centroArriba[1] + 0.3, t.dibujo.centroArriba[2]);
      grupo.add(cartelito);
    });
  }
  // v1.40: los electrodomésticos de los huecos de las mesadas (van con la capa Muebles).
  if (capas.muebles !== false && moduloActivo('muebles') && grupoVisible('mesada')) {
    (e.mesadas ?? []).filter((m) => m.nivel !== 'piso2' || grupoVisible('piso2'))
      .forEach((m) => m.electros.forEach((el) => grupo.add(dibujarMuebleEn(el, el.centro, el.angulo, el.y))));
  }
  if (capas.muebles && moduloActivo('muebles') && params.tipoProyecto === 'construccion') {
    (params.muebles ?? []).filter((m) => m.nivel !== 'piso2' || grupoVisible('piso2')).forEach((mueble) => grupo.add(dibujarMueble(params, mueble)));
  }
  // v1.57: instalaciones: los puntos (un cubito adentro) y cada tramo por afuera, del color de su sistema.
  if (params.tipoProyecto === 'construccion' && params.instalaciones) {
    const pisoDe = pisoDeLaObra(params, e);
    const { puntos = [], tramos = [] } = params.instalaciones;
    const visible = (sistema) => capas[CAPA_DE_SISTEMA[sistema]] !== false;
    puntos.filter((p) => visible(p.sistema) && (p.nivel !== 'piso2' || grupoVisible('piso2'))).forEach((p) => {
      const cubo = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.1), materiales[CAPA_DE_SISTEMA[p.sistema]]);
      cubo.position.set(...posicionDelPunto(p, params, pisoDe));
      grupo.add(cubo);
    });
    tramos.filter((t) => visible(t.sistema)).forEach((t) => {
      const r = recorridoDelTramo(t, puntos, params, pisoDe);
      if (!r) return;
      const grosor = t.sistema === 'desague' ? 0.06 : 0.035;
      r.puntos.slice(1).forEach((hasta, k) => {
        const desde = r.puntos[k];
        const largo = Math.hypot(hasta[0] - desde[0], hasta[1] - desde[1], hasta[2] - desde[2]);
        if (largo > 1e-6) grupo.add(barra({ desde, hasta, largo }, grosor, materiales[CAPA_DE_SISTEMA[t.sistema]]));
      });
    });
  }
  // v1.58: equipos (van con la capa Muebles): el split y la condensadora de cada aire; la salamandra y su caño.
  if (params.tipoProyecto === 'construccion' && params.equipos && capas.muebles !== false) {
    const pisoDe = pisoDeLaObra(params, e);
    const blanco = materialDeColor('#f1f5f9', { metal: 0.1, aspereza: 0.5 });
    const negro = materialDeColor('#1f2937', { metal: 0.6, aspereza: 0.4 });
    (params.equipos.aires ?? []).filter((a) => a.nivel !== 'piso2' || grupoVisible('piso2')).forEach((a) => {
      const u = ubicarAire(a, params, pisoDe);
      const split = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.28, 0.2), blanco);
      split.position.set(...u.split);
      split.rotation.y = u.angulo + Math.PI / 2;
      const cond = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.55, 0.3), blanco);
      cond.position.set(...u.condensadora);
      cond.rotation.y = u.angulo + Math.PI / 2;
      grupo.add(split, cond);
    });
    (params.equipos.salamandras ?? []).filter((s) => s.nivel !== 'piso2' || grupoVisible('piso2')).forEach((s) => {
      // Medida desde el lateral izquierdo y el frente, como los muebles (por dentro de la casa).
      const { centro, y } = ubicarMueble(params, { ...s, ancho: 0.5, profundidad: 0.5, distanciaLateral: s.desdeLateral, distanciaFrente: s.desdeFrente,
        desdeLateral: 'izquierdo', desdeFrente: 'frente', giro: 0, elevacion: 0 });
      const cuerpo = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.8, 0.5), negro);
      cuerpo.position.set(centro[0], y + 0.4, centro[1]);
      const c = canoDeSalida(s, params, e);
      const vertical = s.salida === 'techo' ? c.metros : c.metros - (c.pared ?? 0) - 0.3;
      const cano = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, Math.max(0.1, vertical), 16), negro);
      cano.position.set(centro[0], y + 0.8 + Math.max(0.1, vertical) / 2, centro[1]);
      grupo.add(cuerpo, cano);
    });
  }
  // v1.38.1: carteles con el nombre (como paredes y aberturas): por capa "Etiquetas" y por cada uno en su ficha.
  if (capas.etiquetasMesadas && (capas.mesadas || capas.tapasMesada) && grupoVisible('mesada')) {
    (e.mesadas ?? []).filter((m) => m.mostrarEtiqueta && m.nombre.trim()).forEach((m) => {
      const t = m.dibujo.tapas[0]; // arriba de la primera tapa, en el medio
      const cartelito = cartelChico(m.nombre.trim(), 'rgba(124,58,237,0.9)');
      cartelito.position.set((t[0][0] + t[2][0]) / 2, t[0][1] + 0.3, (t[0][2] + t[2][2]) / 2);
      grupo.add(cartelito);
    });
  }
  if (capas.etiquetasMuebles && capas.muebles && moduloActivo('muebles') && params.tipoProyecto === 'construccion') {
    (params.muebles ?? []).filter((m) => m.mostrarEtiqueta !== false && m.nombre.trim()).forEach((m) => {
      const { centro, y } = ubicarMueble(params, m);
      const cartelito = cartelChico(m.nombre.trim(), 'rgba(161,98,7,0.9)');
      cartelito.position.set(centro[0], y + m.alto + 0.3, centro[1]);
      grupo.add(cartelito);
    });
  }

  // v1.65: la tira (o placa) tocada en el 3D, pintada encima del paño.
  const elegidaEnPared = tiraElegida && capas.paneles ? datosDeTira(e, materialesPanel, tiraElegida) : null;
  if (elegidaEnPared) {
    const { pared, tira, punto } = elegidaEnPared; // v1.90: punto() sirve para la pared y para el techo
    const [h1, h2] = pared.alturas;
    const altoEn = (x) => h1 + ((h2 - h1) * x) / pared.largo;
    const x1 = tira.x0 + tira.ancho;
    const y0 = tira.placa ? tira.y0 : 0;
    const arriba = (x) => (tira.placa ? Math.min(altoEn(x), tira.y0 + tira.alto) : altoEn(x));
    const malla = cuadrilatero([punto(tira.x0, y0), punto(x1, y0), punto(x1, arriba(x1)), punto(tira.x0, arriba(tira.x0))], materiales.tira);
    malla.renderOrder = 998;
    malla.userData.ladosPared = [pared.lado];
    malla.userData.sinSombra = true;
    grupo.add(malla);
    // v1.103: el borde, para que se lea aunque el panel sea del mismo color.
    const esquinas = [punto(tira.x0, y0), punto(x1, y0), punto(x1, arriba(x1)), punto(tira.x0, arriba(tira.x0))];
    const borde = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(esquinas.map((q) => new THREE.Vector3(...q))), materiales.bordeTira);
    borde.renderOrder = 999;
    borde.userData.ladosPared = [pared.lado];
    grupo.add(borde);
  }

  // Juntas de los paneles (v1.16): dónde termina cada tira o placa, para acomodar las aberturas.
  if (capas.paneles && capas.juntas) {
    // v1.82: de qué tira entera sale cada pedazo (una cuenta por tipo de panel, la misma que el presupuesto).
    const panosDe = capas.numerosTiras ? panosPorRevestimiento(e) : {};
    const cacheTiras = new Map();
    const tirasDelPanel = (tipo) => {
      if (!cacheTiras.has(tipo.id)) cacheTiras.set(tipo.id, tiraDeCadaPedazo(tipo, panosDe[tipo.id] ?? []));
      return cacheTiras.get(tipo.id);
    };
    const paresDe = {}; // v1.45: las juntas de cada pared aparte (para ocultarlas con su pared)
    e.paredes.filter((pared) => grupoVisible(pared.lado)).forEach((pared) => {
      const pares = (paresDe[pared.lado] = []);
      // v1.96: cada tramo de panel de la pared, con su tipo, sus juntas, sus T y sus encimados (x0 = donde arranca).
      panosDeLaPared(pared).forEach((seg) => {
      const tipo = materialesPanel.get(seg.panel)?.tipo;
      const { h1, h2, largo: L } = seg;
      const { verticales, horizontales } = juntasDePano({ largo: L, h1, h2, sentido: seg.sentido }, tipo); // v1.99: con su sentido
      const [a, b] = pared.esquinas; // abajo p1, abajo p2
      const y0 = a[1];
      const dir = [(b[0] - a[0]) / pared.largo, (b[2] - a[2]) / pared.largo];
      const n = Math.hypot(a[0] + b[0], a[2] + b[2]) || 1; // afuera = del centro a la pared
      const fuera = (tipo?.ubicacion === 'eje' ? 0 : MEDIA_SECCION_PARED + (tipo?.espesor ?? 50) / 2000) + 0.01;
      const punto = (x, h) => [a[0] + dir[0] * (seg.x0 + x) + ((a[0] + b[0]) / n) * fuera, y0 + h, a[2] + dir[1] * (seg.x0 + x) + ((a[2] + b[2]) / n) * fuera];
      const altoEn = (x) => h1 + ((h2 - h1) * x) / L;
      const huecos = seg.huecos;
      const afuera0 = (pt, mas) => [pt[0] + ((a[0] + b[0]) / n) * mas, pt[1], pt[2] + ((a[2] + b[2]) / n) * mas];
      // v1.68: donde una abertura parte la tira: el relleno del costado (arriba y abajo de él, y su costado de afuera).
      if (tipo && tipo.venta !== 'estandar') {
        cortesDeTiras({ largo: L, h1, h2, huecos, sentido: seg.sentido }, tipo).tiras.forEach((t) => (t.rellenos ?? []).forEach((r) => {
          pares.push([punto(r.x0, r.abajo), punto(r.x1, r.abajo)], [punto(r.x0, r.arriba), punto(r.x1, r.arriba)]);
        }));
      }
      // v1.96: el límite entre dos tramos de panel, de arriba abajo.
      if (seg.x0 > 0) pares.push([punto(0, 0), punto(0, h1)]);
      // v1.24: las juntas no cruzan los huecos de las aberturas.
      verticales.forEach((x) => {
        const cortes = huecos.filter((hh) => hh.desde < x && hh.hasta > x).map((hh) => [hh.abajo, hh.arriba]);
        restarTramos([0, altoEn(x)], cortes).forEach(([y0, y1]) => pares.push([punto(x, y0), punto(x, y1)]));
      });
      // v1.82: con "Solo paneles", cada pedazo de un panel por tira entera dice de qué tira sale ("T3"; borde azul si
      // se eligió a mano en la hoja de corte).
      const numeros = capas.numerosTiras && tipo?.cobro === 'tira' ? tirasDelPanel(tipo) : null;
      if (numeros) {
        numeros.pedazosDe(seg.donde).forEach((l) => {
          const tira = l;
          const cartel = cartelChico(`T${tira.n}`, tira.manual ? 'rgba(14,165,233,0.95)' : 'rgba(30,41,59,0.85)');
          cartel.position.set(...afuera0(punto((l.x0 + l.x1) / 2, l.y0 + l.largo / 2), 0.02));
          cartel.scale.multiplyScalar(0.6);
          grupo.add(cartel);
        });
      }
      // v1.82: cuál queda arriba de cuál: el tramo de arriba por fuera (naranja) y el costado que monta (verde).
      // v1.120 (Leandro: "lo que monta entre las chapas es muy visible"): las franjas de encimado y encastre solo con
      // "Solo paneles" (donde está la leyenda que las explica); en la vista normal quedan solo las juntas finas.
      const encimados = tipo && capas.numerosTiras ? encimadosDePano({ largo: L, h1, h2, sentido: seg.sentido }, tipo) : null;
      const afuera = afuera0;
      (encimados?.verticales ?? []).forEach((f) => {
        let desde = 0;
        let hasta = L;
        if (Math.abs(h2 - h1) > 1e-9) {
          const cruce = ((f.arriba - h1) / (h2 - h1)) * L;
          if (h2 > h1) desde = Math.max(0, cruce); else hasta = Math.min(L, cruce);
        }
        if (hasta - desde < 0.05) return;
        const franja = cuadrilatero([punto(desde, f.abajo), punto(hasta, f.abajo), punto(hasta, f.arriba), punto(desde, f.arriba)].map((pt) => afuera(pt, 0.004)), materiales.encimado);
        franja.userData.ladosPared = [pared.lado];
        franja.renderOrder = 999;
        grupo.add(franja);
      });
      (encimados?.laterales ?? []).forEach((f) => {
        const x0 = Math.max(0, f.desde);
        const x1 = Math.min(L, f.hasta);
        if (x1 - x0 < 0.005) return;
        const franja = cuadrilatero([punto(x0, 0), punto(x1, 0), punto(x1, altoEn(x1)), punto(x0, altoEn(x0))].map((pt) => afuera(pt, 0.003)), materiales.encastre);
        franja.userData.ladosPared = [pared.lado];
        franja.renderOrder = 999;
        grupo.add(franja);
      });
      horizontales.forEach((h) => {
        // En una pared inclinada la junta llega solo hasta donde la pared es más alta que h.
        let desde = 0;
        let hasta = L;
        if (Math.abs(h2 - h1) > 1e-9) {
          const cruce = ((h - h1) / (h2 - h1)) * L;
          if (h2 > h1) desde = Math.max(0, cruce); else hasta = Math.min(L, cruce);
        }
        const cortes = huecos.filter((hh) => hh.abajo < h && hh.arriba > h).map((hh) => [hh.desde, hh.hasta]);
        restarTramos([desde, hasta], cortes)
          .filter(([x0, x1]) => x1 - x0 > 0.05)
          .forEach(([x0, x1]) => pares.push([punto(x0, h), punto(x1, h)]));
      });
      });
    });
    if (grupoVisible('techo') && e.techo.esquinas.length === 4) {
      const pares = (paresDe.techo = []);
      const [t0, t1, , t3] = e.techo.esquinas;
      // v1.96: cada tramo de panel del techo, con su tipo (x0 = donde arranca, a lo largo del techo).
      panosDelTecho(e.techo).forEach((seg) => {
        const tipo = materialesPanel.get(seg.panel)?.tipo;
        const { verticales, horizontales } = juntasDePano({ largo: seg.largo, h1: e.techo.largoFaldon, h2: e.techo.largoFaldon, sentido: seg.sentido }, tipo);
        const arriba = (tipo?.ubicacion === 'eje' ? -0.13 : (tipo?.espesor ?? 50) / 2000) + 0.01;
        const punto = (x, h) => [0, 1, 2].map((i) => t0[i] + (t1[i] - t0[i]) * ((seg.x0 + x) / e.techo.largo)
          + (t3[i] - t0[i]) * (h / e.techo.largoFaldon) + (i === 1 ? arriba : 0));
        if (seg.x0 > 0) pares.push([punto(0, 0), punto(0, e.techo.largoFaldon)]); // el límite entre tramos
        verticales.forEach((x) => pares.push([punto(x, 0), punto(x, e.techo.largoFaldon)]));
        horizontales.forEach((h) => pares.push([punto(0, h), punto(seg.largo, h)]));
        // v1.90 (Leandro: "ver el techo en Solo paneles"): cada pedazo del techo dice de qué tira entera sale.
        const numeros = capas.numerosTiras && tipo?.cobro === 'tira' ? tirasDelPanel(tipo) : null;
        (numeros?.pedazosDe(seg.donde) ?? []).forEach((l) => {
          const cartel = cartelChico(`T${l.n}`, l.manual ? 'rgba(14,165,233,0.95)' : 'rgba(30,41,59,0.85)');
          const centro = punto((l.x0 + l.x1) / 2, l.y0 + l.largo / 2);
          cartel.position.set(centro[0], centro[1] + 0.03, centro[2]);
          cartel.scale.multiplyScalar(0.6);
          cartel.userData.ladosPared = ['techo'];
          grupo.add(cartel);
        });
      });
    }
    Object.entries(paresDe).filter(([, pares]) => pares.length > 0).forEach(([lado, pares]) => {
      const l = lineas(pares, materiales.juntas);
      l.userData.ladosPared = [lado];
      grupo.add(l);
    });
  }

  if (capas.aberturas) {
    const lados = geometriaLados(params);
    aberturas.forEach((op, i) => {
      if (!grupoVisible(op.lado)) return;
      const antes = grupo.children.length;
      const { x, y, z, rotacionY } = posicionAbertura(op, params);
      const elegida = op.id === aberturaSeleccionada;
      // v1.59: la abertura "a futuro" (solo el marco, revestida entera): una caja naranja casi transparente.
      // v1.187 (Leandro: "en el 3D son vidrios prácticamente"): las demás, con su carpintería (marco, hojas, vidrios,
      // ciegas, repartidores). La caja queda para tocarla y arrastrarla, invisible (y amarilla y suave si está elegida).
      const conCarpinteria = !op.futura;
      const malla = new THREE.Mesh(new THREE.BoxGeometry(op.ancho, op.alto, elegida ? 0.2 : op.futura ? 0.16 : 0.14),
        conCarpinteria ? (elegida ? materiales.seleccionSuave : materiales.invisible) : elegida ? materiales.seleccion : materiales.aberturaFutura);
      malla.position.set(x, y, z);
      malla.rotation.y = rotacionY;
      malla.userData.idAbertura = op.id; // se puede seleccionar con un clic (v1.16)
      malla.userData.direccionPared = lados[op.lado].direccion; // v1.49: para arrastrarla a lo largo de su pared
      grupo.add(malla);
      if (conCarpinteria) {
        // "De izquierda a derecha vista desde afuera" contra el x de la abertura girada: si van al revés, se espeja.
        const xLocal = [Math.cos(rotacionY), -Math.sin(rotacionY)];
        const [dx, dz] = lados[op.lado].direccion;
        const carp = carpinteria3D(op, materiales.aberturas, elegida ? materiales.seleccion : null, xLocal[0] * dx + xLocal[1] * dz < 0);
        carp.position.set(x, y, z);
        carp.rotation.y = rotacionY;
        carp.children.forEach((m) => { m.userData.direccionPared = lados[op.lado].direccion; });
        grupo.add(carp);
      }
      // Número de la abertura (el mismo de la lista: #1, #2…) y su etiqueta, un poco afuera de la pared.
      if (capas.etiquetasAberturas && op.mostrarEtiqueta !== false) {
        const geo = lados[op.lado];
        const texto = `${op.etiqueta?.trim() ? `#${i + 1} ${op.etiqueta.trim()}` : `#${i + 1}`}${op.futura ? ' (a futuro)' : ''}`;
        const cartelito = cartelChico(texto, elegida ? 'rgba(202,138,4,0.95)' : 'rgba(2,132,199,0.9)');
        cartelito.position.set(x - geo.direccion[1] * 0.35, y + op.alto / 2 + 0.2, z + geo.direccion[0] * 0.35);
        grupo.add(cartelito);
      }
      marcar(antes, [op.lado]);
      // v1.49: la abertura en sí queda a la vista aunque su pared se oculte con "Ver adentro" (se ve dónde está y se
      // puede tocar para moverla); solo su cartel se oculta con la pared.
      delete malla.userData.ladosPared;
    });
  }

  // Medidas fijadas (v1.28): quedan dibujadas aunque se termine de medir; salen en el PDF.
  if (capas.medidasFijas !== false) {
    medidasFijas.forEach((m) => {
      grupo.add(lineas([[m.a, m.b]], COLOR_MEDIDA_FIJA, true));
      const texto = cartelChico(`${m.nombre} · ${m.resultado.principal.toFixed(2)} m`, 'rgba(234,88,12,0.95)');
      texto.position.set(...m.a.map((v, i) => (v + m.b[i]) / 2 + (i === 1 ? 0.25 : 0)));
      grupo.add(texto);
    });
  }

  // Medición (v1.16): puntos elegidos y la línea con su medida.
  if (medida?.a) {
    const marca = (q) => {
      const bolita = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), materiales.seleccion);
      bolita.position.set(...q);
      bolita.renderOrder = 998;
      grupo.add(bolita);
    };
    marca(medida.a);
    if (medida.b) {
      marca(medida.b);
      grupo.add(lineas([[medida.a, medida.b]], COLOR_MEDIDA, true));
      const texto = cartelChico(`${medida.resultado.principal.toFixed(2)} m`, 'rgba(202,138,4,0.95)');
      texto.position.set(...medida.a.map((v, i) => (v + medida.b[i]) / 2 + (i === 1 ? 0.25 : 0)));
      grupo.add(texto);
    }
  }

  // Carteles con el nombre de cada lado, un poco afuera de la pared.
  // Cada pared puede tener su propio texto (etiqueta) u ocultar el cartel.
  const lados = geometriaLados(params);
  LADOS.forEach((lado) => {
    const pared = params.paredes[lado];
    if (!pared.mostrarEtiqueta || !capas.etiquetasParedes) return; // v1.33.1: se pueden sacar todas
    const geo = lados[lado];
    const afuera = [-geo.direccion[1], geo.direccion[0]];
    const texto = pared.etiqueta.trim() || `${nombreDePared(lado, params)} (${lado})`;
    const sprite = cartel(texto, lado === params.ladoFrente);
    sprite.position.set(
      (geo.p1[0] + geo.p2[0]) / 2 + afuera[0] * 1.3,
      0.35,
      (geo.p1[1] + geo.p2[1]) / 2 + afuera[1] * 1.3
    );
    sprite.userData.ladosPared = [lado];
    grupo.add(sprite);
  });
}

/**
 * Tanque: envolvente abierta + tapas planas (discos). En vertical la tapa
 * "una" es la de abajo (tanque abierto arriba); en horizontal, la de un extremo.
 */
export function cilindroDeChapa({ centro, eje, radio, largo, tapas }, material) {
  const tanque = new THREE.Group();
  tanque.add(new THREE.Mesh(new THREE.CylinderGeometry(radio, radio, largo, 40, 1, true), material));
  const extremos = { ninguna: [], una: [-1], dos: [-1, 1] }[tapas];
  extremos.forEach((lado) => {
    const tapa = new THREE.Mesh(new THREE.CircleGeometry(radio, 40), material);
    tapa.rotation.x = Math.PI / 2;
    tapa.position.y = (lado * largo) / 2;
    tanque.add(tapa);
  });
  // CylinderGeometry es vertical (eje y): se acuesta si el tanque es horizontal.
  if (eje === 'x') tanque.rotation.z = Math.PI / 2;
  if (eje === 'z') tanque.rotation.x = Math.PI / 2;
  tanque.position.set(...centro);
  return tanque;
}

/**
 * Cotas generales (v1.28): largo, ancho y altos (ver motor/cotas3d.js). Van en su propio
 * grupo para poder prenderlas solo para la foto del PDF sin redibujar todo el modelo.
 */
export function dibujarCotas(grupo, params, estructura) {
  vaciarGrupo(grupo);
  if (!estructura?.paredes?.length) return; // grada y montaje: no tienen paredes
  cotasGenerales(params).forEach((c) => {
    grupo.add(lineas([[c.desde, c.hasta], ...c.ticks], COLOR_COTAS, true));
    const texto = cartelChico(c.texto, 'rgba(51,65,85,0.92)');
    texto.position.set(...c.desde.map((v, i) => (v + c.hasta[i]) / 2 + (i === 1 && c.desde[1] === c.hasta[1] ? 0.22 : 0)));
    grupo.add(texto);
  });
}

/**
 * Cámara ortográfica (sin perspectiva) que encuadra la caja mirando desde `vista.desde`,
 * con `vista.arriba` hacia arriba en la foto (v1.28, vistas fijas del PDF).
 */
export function camaraOrtografica(caja, vista, aspecto) {
  const centro = caja.getCenter(new THREE.Vector3());
  const radio = caja.getSize(new THREE.Vector3()).length() || 10;
  const camara = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, radio * 4);
  camara.up.set(...vista.arriba);
  camara.position.copy(centro).addScaledVector(new THREE.Vector3(...vista.desde), radio * 2);
  camara.lookAt(centro);
  camara.updateMatrixWorld();
  // Se pasan las 8 esquinas de la caja a coordenadas de la cámara para ver cuánto ocupan.
  const vista2D = new THREE.Box3();
  [0, 1].forEach((i) => [0, 1].forEach((j) => [0, 1].forEach((k) => {
    const punto = new THREE.Vector3(i ? caja.max.x : caja.min.x, j ? caja.max.y : caja.min.y, k ? caja.max.z : caja.min.z);
    vista2D.expandByPoint(punto.applyMatrix4(camara.matrixWorldInverse));
  })));
  const margen = 1.08;
  let medioAncho = ((vista2D.max.x - vista2D.min.x) / 2) * margen;
  let medioAlto = ((vista2D.max.y - vista2D.min.y) / 2) * margen;
  if (medioAncho / medioAlto > aspecto) medioAlto = medioAncho / aspecto; else medioAncho = medioAlto * aspecto;
  const cx = (vista2D.max.x + vista2D.min.x) / 2;
  const cy = (vista2D.max.y + vista2D.min.y) / 2;
  Object.assign(camara, { left: cx - medioAncho, right: cx + medioAncho, top: cy + medioAlto, bottom: cy - medioAlto });
  camara.updateProjectionMatrix();
  return camara;
}

/**
 * Copia el lienzo recortando el blanco de alrededor (con un margen chico) y lo devuelve como imagen PNG.
 * Se llama justo después de dibujar (si no, WebGL ya borró el lienzo).
 */
export function recortarBlanco(lienzo) {
  const copia = document.createElement('canvas');
  copia.width = lienzo.width;
  copia.height = lienzo.height;
  const ctx = copia.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(lienzo, 0, 0);
  const { data, width, height } = ctx.getImageData(0, 0, copia.width, copia.height);
  let [x0, y0, x1, y1] = [width, height, -1, -1];
  for (let y = 0; y < height; y += 2) {
    for (let x = 0; x < width; x += 2) {
      const i = (y * width + x) * 4;
      if (data[i] < 245 || data[i + 1] < 245 || data[i + 2] < 245) { // no es blanco
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
  }
  if (x1 < 0) return copia.toDataURL('image/png'); // todo blanco: va entera
  const margen = Math.round(Math.max(width, height) * 0.02);
  [x0, y0] = [Math.max(0, x0 - margen), Math.max(0, y0 - margen)];
  [x1, y1] = [Math.min(width - 1, x1 + margen), Math.min(height - 1, y1 + margen)];
  const recorte = document.createElement('canvas');
  recorte.width = x1 - x0 + 1;
  recorte.height = y1 - y0 + 1;
  recorte.getContext('2d').drawImage(copia, x0, y0, recorte.width, recorte.height, 0, 0, recorte.width, recorte.height);
  return recorte.toDataURL('image/png');
}

/** Texto de una medida: "2.50 m entre ejes (horizontal 2.50 · vertical 0.00)". */
export const textoMedida = (r) => `${r.principal.toFixed(2)} m${r.entreEjes ? ' entre ejes' : ''} (horizontal ${r.horizontal.toFixed(2)} · vertical ${r.vertical.toFixed(2)})`;

/** Libera la memoria de GPU del grupo (geometrías, texturas de carteles) y lo vacía. */
export function vaciarGrupo(grupo) {
  grupo.traverse((obj) => {
    obj.geometry?.dispose();
    if (obj.isLineSegments && !obj.userData.materialCompartido) obj.material.dispose();
    if (obj.isSprite) {
      obj.material.map?.dispose();
      obj.material.dispose();
    }
  });
  grupo.clear();
}

/** v1.49: capa de Three.js de lo que "Ver adentro" oculta (la cámara mira solo la 0; el sol, las dos). */
export const CAPA_OCULTA = 1;

/**
 * v1.47.1: las puertas de los tabiques dibujadas (sus pivotes): se le pasan a las personas (para abrirlas al pasar)
 * y se guardan para moverlas en cada cuadro.
 */
export function juntarPuertas(visor) {
  visor.puertasDibujadas = visor.grupo.children.filter((o) => o.userData.puertaTabique);
  visor.personas.definirPuertas(visor.puertasDibujadas.map((o) => o.userData.puertaTabique));
}

/** Abre cada puerta lo que dicen las personas: la de abrir gira sobre su bisagra; la granero corre por su riel. */
export function moverPuertasDibujadas(visor) {
  (visor.puertasDibujadas ?? []).forEach((pivote) => {
    const d = pivote.userData.puertaTabique;
    const a = d.abiertaFija ? 1 : visor.personas.apertura(d.id);
    if (d.tipo === 'granero') {
      pivote.position.set(d.base.x + d.direccion[0] * d.ancho * a, d.base.y, d.base.z + d.direccion[1] * d.ancho * a);
    } else {
      pivote.rotation.y = d.giro + d.signo * a * 1.45; // hasta unos 83°
    }
  });
}

/**
 * Medidas que usa la cámara: las de la construcción o, en una grada, las de
 * la grada (largo de fila x profundidad x altura), mirando desde adelante (A).
 */
export function medidasVista(params, estructura) {
  const m = estructura?.grada?.medidas ?? estructura?.montaje?.medidas;
  if (!m) return params;
  return { ...params, largo: m.largo, ancho: m.profundidad, altura: m.alturaTotal, ladoFrente: 'A' };
}

/** Ubica la cámara mirando el frente en diagonal. */
export function mirarAlFrente(camara, controles, params) {
  const geo = geometriaLados(params)[params.ladoFrente];
  const afuera = [-geo.direccion[1], geo.direccion[0]];
  const centro = [(geo.p1[0] + geo.p2[0]) / 2, (geo.p1[1] + geo.p2[1]) / 2];
  const distancia = Math.max(params.largo, params.ancho) * 1.6 + 4;
  camara.position.set(
    centro[0] + afuera[0] * distancia + geo.direccion[0] * distancia * 0.6,
    params.altura + 4,
    centro[1] + afuera[1] * distancia + geo.direccion[1] * distancia * 0.6
  );
  controles.target.set(0, params.altura / 2, 0);
  controles.update();
}

