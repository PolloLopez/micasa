// ==========================================================
// RIGIDEZ DE LA ESTRUCTURA (v1.103) — estimación ORIENTATIVA
// ----------------------------------------------------------
// Pedido de Leandro (28/11): "el sistema debe decir qué tan rígido está
// quedando la estructura y cuán firme va a quedar". Eligió un semáforo por
// pared y un total de la obra en las dos direcciones.
//
// La pregunta que responde: con un viento fuerte, ¿cuánto se mueve arriba
// cada pared (en su plano)? Una pared se resiste a que el viento la tumbe de
// costado como un conjunto de "resortes" en paralelo (se suman):
//
//   - cada columna o montante es un resorte que se dobla:
//       k = 6·E·I / h³   (uniones soldadas: ni articulada ni empotrada del todo)
//     h es el tramo que se dobla: un JABALCÓN abajo (o arriba) lo acorta en su
//     alto. Como va al cubo, acortar la columna a la mitad la hace 8 veces más dura.
//   - cada diagonal (riostra en cruz) trabaja estirándose o acortándose:
//       k = E·A·cos²θ / L
//     un ángulo o un perfil C solo sirve estirado (en la cruz trabaja una de
//     las dos); un caño trabaja de los dos modos.
//
// El viento (presión p, kN/m², editable) empuja la cara de la casa; la mitad
// de esa fuerza baja directo al piso y la otra mitad llega arriba y la toman
// las dos paredes paralelas al viento (cada una, la mitad). El movimiento es
// δ = F / k. Se compara con el alto de la pared:
//   🟢 firme      δ ≤ alto / 500
//   🟡 aceptable  δ ≤ alto / 300 (el límite usual para viento)
//   🔴 floja      más que eso: conviene arriostrar.
//
// NO cuenta: los paneles o la chapa atornillados (ayudan, y bastante, pero
// dependen de los tornillos), el entrepiso, la resistencia de las soldaduras ni
// la fundación. Es conservador y sirve para comparar ("¿qué gano si agrego
// jabalcones?"), no reemplaza el cálculo de un ingeniero (CIRSOC 102 y 301).
// ==========================================================

import { LADOS } from './constantes.js';
import { compraDePieza } from './resaltado.js';

export const E_ACERO = 200000; // N/mm²
export const FACTOR_UNION = 6; // 6·E·I/h³: entre articulada arriba (3) y empotrada en las dos puntas (12)
export const VIENTO_INICIAL = 1; // kN/m² (≈ viento fuerte de la zona sobre una casa baja; editable)
export const LIMITE_FIRME = 500; // alto / 500
export const LIMITE_ACEPTABLE = 300; // alto / 300
// v1.107 (Leandro: "…incluyendo paneles y demás perfiles"): cuenta toda vertical de la pared que vaya de piso a solera
// (columnas, montantes, jambas largas, piezas agregadas), no solo columnas y montantes. Las diagonales van aparte.
const NO_VERTICALES = new Set(['jabalcon', 'diagonal', 'riostra']);
// v1.107: los paneles atornillados también traban (aproximado y conservador): N/mm por metro de pared sin aberturas.
export const PANELES_POR_METRO_INICIAL = 300;
const idBase = (id) => String(id).split('~')[0];

/**
 * Área (mm²) e inercia en el plano de la pared (mm⁴) de un perfil de la lista. "a" va hacia el espesor de la pared y
 * "b" queda en su plano (como en las uniones): la pieza se dobla en el plano de la pared alrededor del eje paralelo a "a".
 * @returns {{ area, inercia } | null} null si no se sabe (perfil "otro" o sin medidas)
 */
export function seccionDelPerfil(perfil) {
  if (!perfil) return null;
  const { tipo, a, b, c = 0, espesor: t } = perfil;
  if (!(a > 0 && b > 0 && t > 0)) return null;
  if (tipo === 'cuadrado' || tipo === 'rectangular') {
    if (2 * t >= Math.min(a, b)) return null;
    return { area: 2 * t * (a + b) - 4 * t * t, inercia: (a * b ** 3 - (a - 2 * t) * (b - 2 * t) ** 3) / 12 };
  }
  if (tipo === 'c') {
    // Pared delgada: alma (a) en x = 0, alas (b) y labios (c) en x = b. Eje: paralelo al alma, por el baricentro.
    const area = t * (a + 2 * b + 2 * c);
    const xc = (2 * b * t * (b / 2) + 2 * c * t * b) / area;
    const inercia = a * t * xc ** 2 + 2 * (t * b ** 3 / 12 + b * t * (b / 2 - xc) ** 2) + 2 * c * t * (b - xc) ** 2;
    return { area, inercia };
  }
  if (tipo === 'angulo') {
    const area = t * (a + b - t);
    const y = (b * t * (t / 2) + (a - t) * t * (t + (a - t) / 2)) / area; // baricentro desde el ala horizontal
    const inercia = (b * t ** 3) / 12 + b * t * (y - t / 2) ** 2 + (t * (a - t) ** 3) / 12 + (a - t) * t * (t + (a - t) / 2 - y) ** 2;
    return { area, inercia };
  }
  return null;
}

/** El perfil de la lista (con medidas) de una pieza, o null. */
function perfilDe(p, catalogo) {
  const { perfil } = compraDePieza(p, catalogo);
  return perfil ? catalogo.find((i) => i.categoria === 'hierro' && i.id === perfil) ?? null : null;
}

const esVertical = (p) => Math.hypot(p.hasta[0] - p.desde[0], p.hasta[2] - p.desde[2]) < 0.01;
const cerca = (p, q) => Math.hypot(p[0] - q[0], p[2] - q[2]) < 0.06;

/**
 * Cuánto resiste una pared a moverse en su plano (N/mm) y de qué está hecho.
 * @param piezas  las de la estructura (listarPiezas, ya con las uniones y lo hecho a mano)
 * @param opciones { jabalconesEnTodas: m } para la cuenta "¿y si pongo jabalcones abajo y arriba en todas?"
 */
export function rigidezDePared(lado, piezas, catalogo, { jabalconesEnTodas = 0, pared = null, conFuturas = true } = {}) {
  const deLaPared = piezas.filter((p) => p.grupos?.includes(lado));
  const sinDatos = new Set();
  // Las verticales enteras (sus tramos cortados en los cruces, juntos).
  const verticales = new Map();
  deLaPared.filter((p) => !NO_VERTICALES.has(p.tipo) && esVertical(p)).forEach((p) => {
    const id = idBase(p.id);
    const v = verticales.get(id) ?? { id, x: p.desde[0], z: p.desde[2], abajo: Infinity, arriba: -Infinity, pieza: p, tipo: p.tipo };
    v.abajo = Math.min(v.abajo, p.desde[1], p.hasta[1]);
    v.arriba = Math.max(v.arriba, p.desde[1], p.hasta[1]);
    verticales.set(id, v);
  });
  const jabalcones = deLaPared.filter((p) => p.tipo === 'jabalcon');
  // Solo las que van de piso a solera: un pedazo corto (ej. un montante partido por una ventana) no sostiene la pared
  // de costado, y como la cuenta va con h³ daría una rigidez enorme que no existe.
  const altoMaximo = Math.max(0, ...[...verticales.values()].map((v) => v.arriba - v.abajo));
  let kColumnas = 0;
  let columnas = 0;
  let conJabalcon = 0;
  verticales.forEach((v) => {
    const s = seccionDelPerfil(perfilDe(v.pieza, catalogo));
    if (!s) { sinDatos.add(v.tipo); return; }
    const h = v.arriba - v.abajo;
    if (h < altoMaximo * 0.6) return;
    // Lo que traban los jabalcones de esta columna (el tramo vertical de cada uno, abajo y arriba).
    const tramo = (donde) => Math.max(0, ...jabalcones.filter((j) => j.donde === donde && [j.desde, j.hasta].some((q) => cerca(q, [v.x, 0, v.z])))
      .map((j) => Math.abs(j.desde[1] - j.hasta[1])));
    const abajo = jabalconesEnTodas || tramo('abajo');
    const arriba = jabalconesEnTodas || tramo('arriba');
    if (abajo > 0 || arriba > 0) conJabalcon += 1;
    const libre = Math.max(h * 0.15, h - abajo - arriba) * 1000; // mm (nunca menos del 15 %: la diagonal también cede)
    kColumnas += (FACTOR_UNION * E_ACERO * s.inercia) / libre ** 3;
    columnas += 1;
  });
  // Diagonales (riostras en cruz de la pared).
  let kRiostras = 0;
  let riostras = 0;
  // v1.105: + las diagonales largas (de lo alto de la columna al piso): trabajan igual que una riostra.
  // v1.121 (Leandro: "revisá la resistencia de las diagonales largas cuando ya se instalen las ventanas y sus marcos"): una
  // diagonal que pasa por el vano de una ventana o puerta queda CORTADA por el marco: dos pedazos soldados al marco no
  // trabajan como diagonal (no se cuenta). Con `conFuturas`, también las ventanas que todavía no se abrieron.
  const cortadas = [];
  deLaPared.filter((p) => p.tipo === 'riostra' || p.tipo === 'diagonal').forEach((p) => {
    const hueco = pared ? huecoQueCruza(p, pared, conFuturas) : null;
    if (hueco) { cortadas.push({ id: p.id, tipo: p.tipo, hueco }); return; }
    const perfil = perfilDe(p, catalogo);
    const s = seccionDelPerfil(perfil);
    if (!s) { sinDatos.add('riostra'); return; }
    const L = p.largo * 1000;
    const horizontal = Math.hypot(p.hasta[0] - p.desde[0], p.hasta[2] - p.desde[2]) * 1000;
    if (!(L > 0)) return;
    const soloTraccion = !['cuadrado', 'rectangular'].includes(perfil.tipo); // un ángulo comprimido se pandea
    kRiostras += ((E_ACERO * s.area * (horizontal / L) ** 2) / L) * (soloTraccion ? 0.5 : 1);
    riostras += 1;
  });
  return { lado, k: kColumnas + kRiostras, kColumnas, kRiostras, columnas, conJabalcon, jabalcones: jabalcones.length, riostras, sinDatos: [...sinDatos], cortadas };
}

/**
 * v1.121: el vano (de la pared) que atraviesa una pieza, o null. El vano se achica 2 cm de cada lado: una diagonal que
 * llega a la esquina del marco (lo toca) no cuenta como cortada.
 */
export function huecoQueCruza(p, pared, conFuturas = true) {
  const [a, b] = pared.esquinasEstructura ?? pared.esquinas ?? [];
  if (!a || !b || !(pared.largo > 0)) return null;
  const dir = [(b[0] - a[0]) / pared.largo, (b[2] - a[2]) / pared.largo];
  const enPared = (q) => [(q[0] - a[0]) * dir[0] + (q[2] - a[2]) * dir[1], q[1] - a[1]];
  const [x0, y0] = enPared(p.desde);
  const [x1, y1] = enPared(p.hasta);
  const huecos = [...(pared.huecosEstructura ?? pared.huecos ?? []), ...(conFuturas ? pared.huecosFuturos ?? [] : [])];
  const MARGEN = 0.02;
  return huecos.find((h) => {
    // Liang–Barsky: ¿el segmento entra en el rectángulo del vano?
    const [xmin, xmax, ymin, ymax] = [h.desde + MARGEN, h.hasta - MARGEN, h.abajo + MARGEN, h.arriba - MARGEN];
    if (xmin >= xmax || ymin >= ymax) return false;
    let t0 = 0;
    let t1 = 1;
    const dx = x1 - x0;
    const dy = y1 - y0;
    const pruebas = [[-dx, x0 - xmin], [dx, xmax - x0], [-dy, y0 - ymin], [dy, ymax - y0]];
    for (const [pp, q] of pruebas) {
      if (Math.abs(pp) < 1e-12) { if (q < 0) return false; continue; }
      const t = q / pp;
      if (pp < 0) t0 = Math.max(t0, t); else t1 = Math.min(t1, t);
      if (t0 > t1) return false;
    }
    return true;
  }) ?? null;
}

/** 🟢 / 🟡 / 🔴 según cuánto se mueve contra el alto. */
export function estadoDelMovimiento(desplazamiento, alto) {
  const mm = alto * 1000;
  if (!Number.isFinite(desplazamiento)) return 'floja';
  if (desplazamiento <= mm / LIMITE_FIRME) return 'firme';
  if (desplazamiento <= mm / LIMITE_ACEPTABLE) return 'aceptable';
  return 'floja';
}

/** Lo puesto en obra (Obra → Armado): la pieza o la entera de la que es tramo. */
const estaPuesta = (avance, p) => Boolean(avance?.[p.id]?.instalada || avance?.[idBase(p.id)]?.instalada);

/** Cuánto aportan los paneles de una pared: N/mm por metro de pared sin aberturas (dos caras = el doble). */
function rigidezDePaneles(pared, porMetro) {
  if (!(porMetro > 0) || !pared.panel) return 0;
  const aberturas = (pared.huecos ?? []).reduce((a, h) => a + Math.max(0, h.hasta - h.desde), 0);
  return porMetro * Math.max(0, pared.largo - aberturas) * (pared.panelInterior ? 2 : 1);
}

/**
 * El semáforo de cada pared y el total en las dos direcciones del viento.
 * @param estructura la generada (paredes con largo y alturas)
 * @param piezas     listarPiezas(estructura)
 * @param catalogo   el resuelto (con la lista de perfiles y sus medidas)
 * @param viento     kN/m²
 * @param opciones   v1.107: { avance } solo lo puesto en obra (cómo está HOY); { panelesPorMetro } contar los paneles
 * @returns { viento, paredes, direcciones, peor } — cada pared y dirección con `firmeza`: % de la rigidez que hace falta
 *   para quedar en el límite (alto/300): 100 % = justo; 200 % = el doble de lo necesario.
 */
export function rigidezDeLaObra(estructura, piezas, catalogo, viento = VIENTO_INICIAL, { avance = null, panelesPorMetro = 0 } = {}) {
  const paredes = Object.fromEntries((estructura.paredes ?? []).map((p) => [p.lado, p]));
  if (!LADOS.every((l) => paredes[l])) return null;
  const usadas = avance ? piezas.filter((p) => estaPuesta(avance, p)) : piezas;
  // v1.120: la altura de la ESTRUCTURA (el revestimiento puede bajar y subir más: ver revestimientoParedes.js).
  const alto = (l) => { const h = paredes[l].alturasEstructura ?? paredes[l].alturas; return (h[0] + h[1]) / 2; };
  const pa = viento / 1000; // N/mm² (1 kN/m² = 0,001 N/mm²)
  // Viento contra una cara (A o B): la mitad de la fuerza llega arriba y la toman las dos paredes perpendiculares.
  const fuerzaArriba = (cara) => (pa * paredes[cara].largo * 1000 * alto(cara) * 1000) / 2; // N
  const r = Object.fromEntries(LADOS.map((l) => {
    const x = rigidezDePared(l, usadas, catalogo, { pared: paredes[l], conFuturas: !avance }); // v1.121: hoy, solo las ventanas que ya están
    const kPaneles = rigidezDePaneles(paredes[l], panelesPorMetro);
    return [l, { ...x, kPaneles, k: x.k + kPaneles }];
  }));
  const firmezaDe = (k, F, h) => (F > 0 ? Math.round((100 * k) / (F / ((h * 1000) / LIMITE_ACEPTABLE))) : 100);
  const direcciones = [
    { clave: 'frente', cara: 'A', resisten: ['B', 'D'] },
    { clave: 'costado', cara: 'B', resisten: ['A', 'C'] },
  ].map((d) => {
    const F = fuerzaArriba(d.cara);
    const k = d.resisten.reduce((a, l) => a + r[l].k, 0);
    const h = Math.max(...d.resisten.map(alto));
    const desplazamiento = k > 0 ? F / k : Infinity;
    return { ...d, fuerza: F, k, desplazamiento, alto: h, estado: estadoDelMovimiento(desplazamiento, h), firmeza: firmezaDe(k, F, h) };
  });
  const porPared = LADOS.map((l) => {
    const d = direcciones.find((x) => x.resisten.includes(l));
    const F = d.fuerza / 2; // cada una, la mitad (si el techo no reparte)
    const h = alto(l);
    const desplazamiento = r[l].k > 0 ? F / r[l].k : Infinity;
    // ¿Y con jabalcones abajo y arriba en todas sus columnas? (para saber qué se gana)
    const conJabalcones = rigidezDePared(l, usadas, catalogo, { jabalconesEnTodas: 0.9, pared: paredes[l], conFuturas: !avance });
    const kCon = conJabalcones.k + r[l].kPaneles;
    const desplazamientoConJabalcones = kCon > 0 ? F / kCon : Infinity;
    return { ...r[l], fuerza: F, alto: h, desplazamiento, limite: (h * 1000) / LIMITE_ACEPTABLE, estado: estadoDelMovimiento(desplazamiento, h),
      firmeza: firmezaDe(r[l].k, F, h), desplazamientoConJabalcones, estadoConJabalcones: estadoDelMovimiento(desplazamientoConJabalcones, h), direccion: d.clave };
  });
  const ORDEN = { firme: 0, aceptable: 1, floja: 2 };
  const peor = [...direcciones].sort((a, b) => ORDEN[b.estado] - ORDEN[a.estado] || a.firmeza - b.firmeza)[0];
  return { viento, paredes: porPared, direcciones, peor };
}
