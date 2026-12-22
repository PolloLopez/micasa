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
import { nivelesDePared, piezasEnLaPared } from './refuerzosPorPlanta.js'; // v1.124
import { filasDeTornillos, rigidezDePanelesEnPlanta } from './panelesAtornillados.js'; // v1.167

export const E_ACERO = 200000; // N/mm²
export const FACTOR_UNION = 6; // 6·E·I/h³: entre articulada arriba (3) y empotrada en las dos puntas (12)
export const VIENTO_INICIAL = 1; // kN/m² (≈ viento fuerte de la zona sobre una casa baja; editable)
export const LIMITE_FIRME = 500; // alto / 500
export const LIMITE_ACEPTABLE = 300; // alto / 300
// v1.107 (Leandro: "…incluyendo paneles y demás perfiles"): cuenta toda vertical de la pared que vaya de piso a solera
// (columnas, montantes, jambas largas, piezas agregadas), no solo columnas y montantes. Las diagonales van aparte.
const NO_VERTICALES = new Set(['jabalcon', 'diagonal', 'riostra']);
/**
 * v1.139 (Leandro revisando "Diagonales por planta" del Patio: la diagonal pasaba a 1 cm de la esquina de la ventana de
 * la cocina). Un refuerzo no puede pasar a menos de esto de un vano: medio caño (4 cm) + el contramarco (4 cm) + 2 cm de
 * aire. Antes solo se miraba que el EJE no entrara al vano.
 */
export const HOLGURA_ABERTURA = 0.1;

/** v1.139: las trabas de la pared que no cortan el vano pero pasan pegadas a él (chocarían con el caño o el contramarco). */
function pegadasAVentanas(deLaPared, pared, conFuturas) {
  if (!pared) return [];
  return deLaPared.filter((p) => NO_VERTICALES.has(p.tipo) && p.desde && p.hasta
    && !huecoQueCruza(p, pared, conFuturas) && huecoQueCruza(p, pared, conFuturas, HOLGURA_ABERTURA)).map((p) => p.id);
}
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
  if (tipo === 'cajon') {
    // v1.188: dos C enfrentados (labio contra labio): almas a ±b del medio, alas del medio a cada alma.
    const area = 2 * t * (a + 2 * b + 2 * c);
    const inercia = 2 * (a * t * b ** 2 + (2 * t * b ** 3) / 3); // los labios quedan en el medio: casi no suman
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
export function rigidezDePared(lado, piezas, catalogo, { jabalconesEnTodas = 0, pared = null, conFuturas = true, niveles = [] } = {}) {
  const deLaPared = piezas.filter((p) => p.grupos?.includes(lado));
  // v1.124: con un nivel intermedio (viga del entrepiso de 80×80), cada planta se calcula aparte (ver rigidezPorPlantas).
  // Con plantas, las piezas de la pared van por dónde están (no por su grupo): ver piezasEnLaPared.
  if (niveles.length > 0 && pared) return rigidezPorPlantas(lado, piezasEnLaPared(piezas, pared), catalogo, { jabalconesEnTodas, pared, conFuturas, niveles });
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
  // v1.181.2 (Leandro: "me está creando jabalcones en la puerta de ingreso"): un jabalcón que pasa por el vano de una
  // puerta o ventana no se puede poner (el marco lo corta): no traba y se avisa, como las diagonales.
  const cortadas = [];
  const jabalcones = jabalconesQueEntran(deLaPared, pared, conFuturas, cortadas);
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
    // v1.135: por DÓNDE toca la columna (no por su nombre): los de las uniones, los de cualquier columna y los agregados
    // a mano no dicen "abajo"/"arriba". Toca cerca del pie → traba el pie; cerca de la punta → la punta.
    let pieTrabado = 0;
    let puntaTrabada = 0;
    jabalcones.filter((j) => [j.desde, j.hasta].some((q) => cerca(q, [v.x, 0, v.z]))).forEach((j) => {
      const jl = Math.min(j.desde[1], j.hasta[1]);
      const jh = Math.max(j.desde[1], j.hasta[1]);
      if (jl - v.abajo < 0.2) pieTrabado = Math.max(pieTrabado, jh - v.abajo);
      else if (v.arriba - jh < 0.2) puntaTrabada = Math.max(puntaTrabada, v.arriba - jl);
    });
    const abajo = jabalconesEnTodas || pieTrabado;
    const arriba = jabalconesEnTodas || puntaTrabada;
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
  return { lado, k: kColumnas + kRiostras, kColumnas, kRiostras, columnas, conJabalcon, jabalcones: jabalcones.length, riostras, sinDatos: [...sinDatos], cortadas,
    pegadas: pegadasAVentanas(deLaPared, pared, conFuturas) };
}

/**
 * v1.124 (Leandro: "más diagonales cortas… jabalcones cortos en todas las uniones de 80×80"): una pared de dos plantas.
 * Cada planta (entre el pie, la viga del entrepiso y lo alto) es un piso de resortes:
 *   - las columnas que la cubren (los tramos en la misma posición se juntan: una columna cortada en la viga sigue siendo
 *     columna en las dos plantas), con k = 6·E·I / libre³ y "libre" = la planta menos lo que traban los jabalcones
 *     que tocan la columna en su pie o en su punta de esa planta;
 *   - las diagonales que la cubren: una diagonal larga (de piso a techo) trabaja en las dos; repartida entre plantas su
 *     resorte vale k·(lo que sube)/(alto de la planta), así la suma da lo mismo que la diagonal sola.
 * El viento que llega arriba pasa por las dos plantas (una arriba de la otra): los movimientos se SUMAN
 * (δ = F/k₁ + F/k₂), es decir k = 1 / (1/k₁ + 1/k₂). La planta más floja manda.
 */
function rigidezPorPlantas(lado, deLaPared, catalogo, { jabalconesEnTodas, pared, conFuturas, niveles }) {
  const sinDatos = new Set();
  const cortadas = [];
  // Columnas por posición (tramos que se tocan, juntos).
  const columnas = [];
  deLaPared.filter((p) => !NO_VERTICALES.has(p.tipo) && esVertical(p)).forEach((p) => {
    const s = seccionDelPerfil(perfilDe(p, catalogo));
    if (!s) { sinDatos.add(p.tipo); return; }
    const abajo = Math.min(p.desde[1], p.hasta[1]);
    const arriba = Math.max(p.desde[1], p.hasta[1]);
    const c = columnas.find((k) => cerca(k.punto, p.desde) && abajo <= k.arriba + 0.15 && arriba >= k.abajo - 0.15);
    if (c) { c.abajo = Math.min(c.abajo, abajo); c.arriba = Math.max(c.arriba, arriba); c.inercia = Math.min(c.inercia, s.inercia); }
    else columnas.push({ punto: p.desde, abajo, arriba, inercia: s.inercia });
  });
  if (columnas.length === 0) return { lado, k: 0, kColumnas: 0, kRiostras: 0, columnas: 0, conJabalcon: 0, jabalcones: 0, riostras: 0, sinDatos: [...sinDatos], cortadas, plantas: [] };
  const pie = Math.min(...columnas.map((c) => c.abajo));
  const tope = Math.max(...columnas.map((c) => c.arriba));
  const limites = [pie, ...niveles.filter((y) => y > pie + 0.5 && y < tope - 0.5), tope];
  const jabalcones = jabalconesQueEntran(deLaPared, pared, conFuturas, cortadas); // v1.181.2
  // Diagonales (cruces, largas y por planta) que no pasan por una abertura.
  const diagonales = [];
  deLaPared.filter((p) => p.tipo === 'riostra' || p.tipo === 'diagonal').forEach((p) => {
    const hueco = pared ? huecoQueCruza(p, pared, conFuturas) : null;
    if (hueco) { cortadas.push({ id: p.id, tipo: p.tipo, hueco }); return; }
    const perfil = perfilDe(p, catalogo);
    const s = seccionDelPerfil(perfil);
    if (!s) { sinDatos.add('riostra'); return; }
    const L = p.largo * 1000;
    const horizontal = Math.hypot(p.hasta[0] - p.desde[0], p.hasta[2] - p.desde[2]) * 1000;
    if (!(L > 0)) return;
    const soloTraccion = !['cuadrado', 'rectangular'].includes(perfil.tipo);
    diagonales.push({ abajo: Math.min(p.desde[1], p.hasta[1]), arriba: Math.max(p.desde[1], p.hasta[1]),
      k: ((E_ACERO * s.area * (horizontal / L) ** 2) / L) * (soloTraccion ? 0.5 : 1) });
  });
  let conJabalcon = 0;
  const plantas = limites.slice(0, -1).map((ya, i) => {
    const yb = limites[i + 1];
    const h = yb - ya;
    let kColumnas = 0;
    let cuantas = 0;
    columnas.forEach((c) => {
      const cubre = Math.min(c.arriba, yb) - Math.max(c.abajo, ya);
      if (cubre < h * 0.8) return; // un tramo corto (ej. una jamba) no sostiene la planta
      // Lo que traban los jabalcones que tocan esta columna dentro de la planta: en su pie y en su punta.
      let pieTrabado = jabalconesEnTodas;
      let puntaTrabada = jabalconesEnTodas;
      jabalcones.filter((j) => cerca(j.desde, c.punto) || cerca(j.hasta, c.punto)).forEach((j) => {
        const jl = Math.min(j.desde[1], j.hasta[1]);
        const jh = Math.max(j.desde[1], j.hasta[1]);
        if (jl < ya - 0.05 || jh > yb + 0.05) return;
        if (jl - ya < 0.2) pieTrabado = Math.max(pieTrabado, jh - ya);
        else if (yb - jh < 0.2) puntaTrabada = Math.max(puntaTrabada, yb - jl);
      });
      if (pieTrabado > 0 || puntaTrabada > 0) conJabalcon += 1;
      const libre = Math.max(h * 0.15, h - pieTrabado - puntaTrabada) * 1000;
      kColumnas += (FACTOR_UNION * E_ACERO * c.inercia) / libre ** 3;
      cuantas += 1;
    });
    let kRiostras = 0;
    let riostras = 0;
    diagonales.forEach((d) => {
      const sube = Math.min(d.arriba, yb) - Math.max(d.abajo, ya);
      if (sube < h * 0.8) return;
      kRiostras += d.k * Math.max(1, (d.arriba - d.abajo) / h);
      riostras += 1;
    });
    return { desde: ya, hasta: yb, alto: h, k: kColumnas + kRiostras, kColumnas, kRiostras, columnas: cuantas, riostras };
  });
  const k = plantas.some((x) => !(x.k > 0)) ? 0 : 1 / plantas.reduce((a, x) => a + 1 / x.k, 0);
  // Para mostrar: los totales de la pared como antes (lo de cada planta va en `plantas`).
  const suma = (campo) => plantas.reduce((a, x) => a + x[campo], 0);
  return { lado, k, kColumnas: suma('kColumnas'), kRiostras: suma('kRiostras'), columnas: Math.max(...plantas.map((x) => x.columnas)),
    conJabalcon, jabalcones: jabalcones.length, riostras: diagonales.length, sinDatos: [...sinDatos], cortadas, plantas,
    pegadas: pegadasAVentanas(deLaPared, pared, conFuturas) };
}

/**
 * v1.135: los planos de ADENTRO de la casa que tienen jabalcones, diagonales o cruces (las paredes del baño, un tabique
 * con columnas): las piezas de traba que no están en ninguna pared de afuera, juntas por plano (x o z constante).
 * Cada plano se arma como una pared más (copiando la de afuera paralela, corrida a ese lugar y sin aberturas).
 * @returns [{ lado: 'int:z:-1.00', nombre, eje: 'x'|'z', direccion: 'frente'|'costado', pared }]
 */
export function planosInteriores(estructura, piezas) {
  const paredes = Object.fromEntries((estructura.paredes ?? []).map((p) => [p.lado, p]));
  if (!LADOS.every((l) => paredes[l])) return [];
  const traba = piezas.filter((p) => p.desde && p.hasta && NO_VERTICALES.has(p.tipo)
    && !LADOS.some((l) => piezasEnLaPared([p], paredes[l]).length > 0));
  const planos = [];
  traba.forEach((p) => {
    // Plano z constante (paralelo al Frente: va a lo largo de x) o x constante (paralelo al costado).
    const eje = Math.abs(p.hasta[2] - p.desde[2]) < 0.03 ? 'z' : Math.abs(p.hasta[0] - p.desde[0]) < 0.03 ? 'x' : null;
    if (!eje) return; // en diagonal en planta: no está en un plano de pared
    const valor = eje === 'z' ? (p.desde[2] + p.hasta[2]) / 2 : (p.desde[0] + p.hasta[0]) / 2;
    const plano = planos.find((q) => q.eje === eje && Math.abs(q.valor - valor) < 0.12);
    if (!plano) planos.push({ eje, valor });
  });
  return planos.map(({ eje, valor }) => {
    // z constante: como el Frente (A), traba el viento de costado; x constante: como el costado (B), el de frente.
    const base = paredes[eje === 'z' ? 'A' : 'B'];
    const [a, b] = base.esquinasEstructura ?? base.esquinas;
    const i = eje === 'z' ? 2 : 0;
    const corrida = (q) => q.map((v, k) => (k === i ? valor : v));
    const pared = { ...base, lado: `int:${eje}:${valor.toFixed(2)}`, esquinasEstructura: [corrida(a), corrida(b)], esquinas: [corrida(a), corrida(b)],
      huecos: [], huecosEstructura: [], huecosFuturos: [] };
    return { lado: pared.lado, nombre: `Adentro (${eje} = ${valor.toFixed(2).replace('.', ',')} m)`, eje,
      direccion: eje === 'z' ? 'costado' : 'frente', pared };
  });
}

/**
 * v1.121: el vano (de la pared) que atraviesa una pieza, o null. El vano se achica 2 cm de cada lado: una diagonal que
 * llega a la esquina del marco (lo toca) no cuenta como cortada.
 */
/** v1.181.2: los jabalcones de la pared que no pasan por una abertura (los que pasan, a `cortadas`). */
function jabalconesQueEntran(deLaPared, pared, conFuturas, cortadas) {
  return deLaPared.filter((p) => p.tipo === 'jabalcon').filter((p) => {
    const hueco = pared ? huecoQueCruza(p, pared, conFuturas) : null;
    if (hueco) cortadas.push({ id: p.id, tipo: p.tipo, hueco });
    return !hueco;
  });
}

export function huecoQueCruza(p, pared, conFuturas = true, holgura = -0.02) {
  const [a, b] = pared.esquinasEstructura ?? pared.esquinas ?? [];
  if (!a || !b || !(pared.largo > 0)) return null;
  const dir = [(b[0] - a[0]) / pared.largo, (b[2] - a[2]) / pared.largo];
  const enPared = (q) => [(q[0] - a[0]) * dir[0] + (q[2] - a[2]) * dir[1], q[1] - a[1]];
  const [x0, y0] = enPared(p.desde);
  const [x1, y1] = enPared(p.hasta);
  const huecos = [...(pared.huecosEstructura ?? pared.huecos ?? []), ...(conFuturas ? pared.huecosFuturos ?? [] : [])];
  // Sin holgura (la firmeza): el vano se achica 2 cm (tocar la esquina no corta). v1.139: al PONER un refuerzo se agranda
  // (holgura > 0): el ancho del caño y el del contramarco también tienen que pasar libres.
  const MARGEN = -holgura;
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

/**
 * v1.167: cuánto aportan los paneles de una pared contando sus tornillos (motor/panelesAtornillados.js), planta por
 * planta, y cómo queda la pared: cada planta suma su estructura y sus paneles, y las plantas van en serie.
 * @returns { k (la pared con paneles), kPaneles (lo que suman), plantas: [{ desde, hasta, kPaneles, paneles, tornillos }] }
 */
function paredConPaneles(x, piezas, pared, config) {
  const [a] = pared.esquinasEstructura ?? pared.esquinas ?? [];
  if (!a || !pared.panel) return { k: x.k, kPaneles: 0, plantas: [] };
  const filas = filasDeTornillos(piezas, pared);
  if (!filas.length) return { k: x.k, kPaneles: 0, plantas: [] };
  const huecos = pared.huecosEstructura ?? pared.huecos ?? [];
  const caras = pared.panelInterior ? 2 : 1;
  const plantasEstructura = (x.plantas ?? []).length ? x.plantas
    : [{ desde: a[1] + Math.min(...filas.map((f) => Math.min(f.y, f.yHasta ?? f.y))), hasta: a[1] + Math.max(...filas.map((f) => Math.max(f.y, f.yHasta ?? f.y))), k: x.k }];
  const plantas = plantasEstructura.map((p) => {
    const r = rigidezDePanelesEnPlanta(filas, huecos, { desde: p.desde - a[1], hasta: p.hasta - a[1] }, pared.largo, config);
    return { desde: p.desde, hasta: p.hasta, kEstructura: p.k, kPaneles: r.k * caras, paneles: r.paneles, tornillos: r.tornillos };
  });
  const conTodo = plantas.map((p) => p.kEstructura + p.kPaneles);
  const k = conTodo.some((v) => !(v > 0)) ? 0 : 1 / conTodo.reduce((s, v) => s + 1 / v, 0);
  return { k, kPaneles: Math.max(0, k - x.k), plantas };
}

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
export function rigidezDeLaObra(estructura, piezas, catalogo, viento = VIENTO_INICIAL, { avance = null, panelesPorMetro = 0, paneles = null } = {}) {
  const paredes = Object.fromEntries((estructura.paredes ?? []).map((p) => [p.lado, p]));
  if (!LADOS.every((l) => paredes[l])) return null;
  const usadas = avance ? piezas.filter((p) => estaPuesta(avance, p)) : piezas;
  // v1.120: la altura de la ESTRUCTURA (el revestimiento puede bajar y subir más: ver revestimientoParedes.js).
  const alto = (l) => { const h = paredes[l].alturasEstructura ?? paredes[l].alturas; return (h[0] + h[1]) / 2; };
  const pa = viento / 1000; // N/mm² (1 kN/m² = 0,001 N/mm²)
  // Viento contra una cara (A o B): la mitad de la fuerza llega arriba y la toman las dos paredes perpendiculares.
  const fuerzaArriba = (cara) => (pa * paredes[cara].largo * 1000 * alto(cara) * 1000) / 2; // N
  const nivelesDe = {};
  // v1.135 (Leandro: "jabalcones en las paredes del baño… que calcule la rigidez con esos jabalcones"): las paredes de
  // ADENTRO que tienen jabalcones o diagonales también traban la casa en su dirección (suman a las dos de afuera).
  const interiores = planosInteriores(estructura, piezas).map((plano) => {
    const niveles = nivelesDePared(plano.lado, piezas, plano.pared, catalogo);
    const x = rigidezPorPlantas(plano.lado, piezasEnLaPared(usadas, plano.pared), catalogo, { jabalconesEnTodas: 0, pared: plano.pared, conFuturas: !avance, niveles });
    return { ...x, nombre: plano.nombre, eje: plano.eje, direccion: plano.direccion };
  });
  const r = Object.fromEntries(LADOS.map((l) => {
    // v1.124: los niveles intermedios con la obra TERMINADA (la viga del entrepiso), así "hoy" y "terminada" se comparan igual.
    const niveles = nivelesDePared(l, piezas, paredes[l], catalogo);
    nivelesDe[l] = niveles;
    const x = rigidezDePared(l, usadas, catalogo, { pared: paredes[l], conFuturas: !avance, niveles }); // v1.121: hoy, solo las ventanas que ya están
    // v1.167: con `paneles` (cómo van atornillados) se cuentan los tornillos; si no, el número fijo de antes (por metro).
    if (paneles) {
      const conPaneles = paredConPaneles(x, piezasEnLaPared(usadas, paredes[l]), paredes[l], paneles);
      return [l, { ...x, kPaneles: conPaneles.kPaneles, panelesPorPlanta: conPaneles.plantas, k: conPaneles.k }];
    }
    const kPaneles = rigidezDePaneles(paredes[l], panelesPorMetro);
    return [l, { ...x, kPaneles, k: x.k + kPaneles }];
  }));
  const firmezaDe = (k, F, h) => (F > 0 ? Math.round((100 * k) / (F / ((h * 1000) / LIMITE_ACEPTABLE))) : 100);
  const direcciones = [
    { clave: 'frente', cara: 'A', resisten: ['B', 'D'] },
    { clave: 'costado', cara: 'B', resisten: ['A', 'C'] },
  ].map((d) => {
    const F = fuerzaArriba(d.cara);
    // v1.135: + las paredes de adentro paralelas (las del baño, con sus jabalcones).
    const kAdentro = interiores.filter((x) => x.direccion === d.clave).reduce((a, x) => a + x.k, 0);
    const k = d.resisten.reduce((a, l) => a + r[l].k, 0) + kAdentro;
    const h = Math.max(...d.resisten.map(alto));
    const desplazamiento = k > 0 ? F / k : Infinity;
    return { ...d, fuerza: F, k, kAdentro, desplazamiento, alto: h, estado: estadoDelMovimiento(desplazamiento, h), firmeza: firmezaDe(k, F, h) };
  });
  const porPared = LADOS.map((l) => {
    const d = direcciones.find((x) => x.resisten.includes(l));
    const F = d.fuerza / 2; // cada una, la mitad (si el techo no reparte)
    const h = alto(l);
    const desplazamiento = r[l].k > 0 ? F / r[l].k : Infinity;
    // ¿Y con jabalcones abajo y arriba en todas sus columnas? (para saber qué se gana)
    const conJabalcones = rigidezDePared(l, usadas, catalogo, { jabalconesEnTodas: 0.9, pared: paredes[l], conFuturas: !avance, niveles: nivelesDe[l] });
    const kCon = conJabalcones.k + r[l].kPaneles;
    const desplazamientoConJabalcones = kCon > 0 ? F / kCon : Infinity;
    return { ...r[l], fuerza: F, alto: h, desplazamiento, limite: (h * 1000) / LIMITE_ACEPTABLE, estado: estadoDelMovimiento(desplazamiento, h),
      firmeza: firmezaDe(r[l].k, F, h), desplazamientoConJabalcones, estadoConJabalcones: estadoDelMovimiento(desplazamientoConJabalcones, h), direccion: d.clave };
  });
  const ORDEN = { firme: 0, aceptable: 1, floja: 2 };
  const peor = [...direcciones].sort((a, b) => ORDEN[b.estado] - ORDEN[a.estado] || a.firmeza - b.firmeza)[0];
  return { viento, paredes: porPared, direcciones, peor, interiores };
}
