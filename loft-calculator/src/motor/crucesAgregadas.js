// ==========================================================
// CRUCES DE LAS PIEZAS AGREGADAS A MANO (v1.111)
// ----------------------------------------------------------
// Pedido de Leandro (3/12, con foto): "me dice que no cruza y realmente
// cruza, no puedo seleccionar que está cortada y soldada desde el interior
// con el perfil que le atraviesa".
//
// Las agregadas no entran en las uniones (se suman después, ver estructura.js),
// así que la app no sabía que un perfil la atravesaba: decía "no se cruza".
// Ahora se buscan sus cruces con TODAS las piezas (en el medio de la agregada
// o donde otra termina contra ella; las puntas de la agregada las maneja
// puntasAgregadas.js) y en cada uno se elige, con la misma clave de siempre
// (params.crucesElegidos, ver crucesElegidos.js):
//   sin elegir                         se cruzan sin cortar (como estaba)
//   { forma: 'corta', entera: otra }   la agregada se corta contra las caras
//                                      de la otra y se suelda (queda en 2)
//   { forma: 'corta', entera: agr }    la agregada pasa entera y la otra se
//                                      corta contra ella
// A la que se corta se le saca lo que ocupa la otra (media medida de cada
// lado) más la luz para soldar, igual que en las uniones.
// ==========================================================

import { cruce, medidaVista, protegidaFrente } from './uniones.js';
import { claveCruce, idBase } from './crucesElegidos.js';

const LARGO_MINIMO = 0.05; // tramos de menos de 5 cm no se fabrican
const resta = (a, b) => a.map((v, i) => v - b[i]);
const suma = (a, b) => a.map((v, i) => v + b[i]);
const por = (a, k) => a.map((v) => v * k);
const largoDe = (a) => Math.hypot(...a);

/**
 * Los cruces de cada agregada con las demás piezas (no los de sus puntas).
 * Se cruzan si el eje de una pasa por adentro de la otra (a menos de media medida de la más chica).
 * @returns [{ a, q, t, s, ha, hq, clave }] t = metros sobre la agregada, s = sobre la otra
 */
export function buscarCrucesDeAgregadas(piezas, catalogo = []) {
  const agregadas = piezas.filter((p) => p.agregada);
  const lista = [];
  const vistas = new Set();
  agregadas.forEach((a) => {
    const ha = medidaVista(a, catalogo) / 2;
    piezas.forEach((q) => {
      if (q === a || idBase(q.id) === idBase(a.id)) return;
      const clave = claveCruce(a.id, q.id);
      if (vistas.has(clave)) return; // dos agregadas que se cruzan: una sola vez
      const hq = medidaVista(q, catalogo) / 2;
      const x = cruce(a, q, Math.max(0.015, Math.min(ha, hq)));
      if (!x) return;
      // Dentro de las dos piezas (con media medida de margen en las puntas).
      if (x.t < -hq || x.t > x.lp + hq || x.s < -ha || x.s > x.lq + ha) return;
      // Las puntas de la agregada las maneja "Dónde llega cada punta".
      const margen = hq + 0.02;
      if (x.t <= margen || x.t >= x.lp - margen) return;
      vistas.add(clave);
      lista.push({ a, q, t: x.t, s: x.s, ha, hq, clave });
    });
  });
  return lista;
}

/** Saca de una pieza los intervalos dados (metros desde `desde`) y devuelve los tramos que quedan. */
function partir(p, sacar) {
  const L = largoDe(resta(p.hasta, p.desde));
  const u = por(resta(p.hasta, p.desde), 1 / L);
  const ordenados = [...sacar].sort((x, y) => x[0] - y[0]);
  const tramos = [];
  let desde = 0;
  ordenados.forEach(([i, f]) => {
    if (i > desde) tramos.push([desde, Math.min(i, L)]);
    desde = Math.max(desde, f);
  });
  if (desde < L) tramos.push([desde, L]);
  const utiles = tramos.filter(([i, f]) => f - i >= LARGO_MINIMO);
  return utiles.map(([i, f], k) => ({
    ...p,
    id: utiles.length === 1 ? p.id : `${p.id}~${k + 1}`,
    desde: suma(p.desde, por(u, i)),
    hasta: suma(p.desde, por(u, f)),
    largo: Number((f - i).toFixed(4)),
    largoEje: p.largoEje ?? p.largo,
    cortesEnCruces: (p.cortesEnCruces ?? 0) + (k === 0 ? sacar.length : 0),
    // Una agregada partida recuerda cómo era entera (para "Cómo termina cada punta").
    ...(p.agregada && utiles.length > 1 ? { agregadaEntera: p.agregadaEntera ?? { desde: p.desde, hasta: p.hasta, largo: L } } : {}),
  }));
}

/**
 * Aplica lo elegido en los cruces de las agregadas.
 * @returns { cortes: Map(id -> [[inicio, fin], ...]) qué sacarle a cada pieza,
 *            anotar: (crucesDePiezas) => nuevo, con los cruces de las agregadas agregados }
 */
export function cortesDeAgregadas(piezas, crucesElegidos = {}, catalogo = [], luz = 0, cuidarEstructurales = true) {
  const cruces = buscarCrucesDeAgregadas(piezas, catalogo);
  const cortes = new Map();
  const sumar = (id, intervalo) => cortes.set(id, [...(cortes.get(id) ?? []), intervalo]);
  const registros = [];
  cruces.forEach(({ a, q, t, s, ha, hq, clave }) => {
    const elegido = crucesElegidos[clave];
    let cortada = elegido?.forma === 'corta' ? (elegido.entera === idBase(a.id) ? q : a) : null;
    // v1.112: una estructural que pasa de largo no se corta por una que no lo es: se corta la otra.
    const qTermina = s <= ha + 0.02 || s >= largoDe(resta(q.hasta, q.desde)) - ha - 0.02;
    if (cuidarEstructurales && cortada === q && protegidaFrente(q, a, qTermina, catalogo)) cortada = a;
    if (cuidarEstructurales && cortada === a && protegidaFrente(a, q, false, catalogo)) cortada = q;
    if (cortada === a) sumar(a.id, [t - hq - luz, t + hq + luz]);
    if (cortada === q) sumar(q.id, [s - ha - luz, s + ha + luz]);
    const resultadoDe = (p) => (!cortada ? 'encimada' : cortada === p ? 'se corta' : 'entera');
    const ua = por(resta(a.hasta, a.desde), 1 / largoDe(resta(a.hasta, a.desde)));
    const punto = suma(a.desde, por(ua, t));
    registros.push([a, q, t, resultadoDe(a), clave, punto], [q, a, s, resultadoDe(q), clave, punto]);
  });
  const anotar = (crucesDePiezas = {}) => {
    const nuevo = { ...crucesDePiezas };
    registros.forEach(([p, otra, en, resultado, clave, punto]) => {
      const base = idBase(p.id);
      const lista = (nuevo[base] ?? []).filter((c) => c.clave !== clave);
      lista.push({ otra: idBase(otra.id), tipoOtra: otra.tipo, en: Number(en.toFixed(4)), punto, resultado, clave, conAgregada: true });
      nuevo[base] = lista.sort((x, y) => x.en - y.en);
    });
    return nuevo;
  };
  return { cortes, anotar };
}

/** Parte una pieza según los cortes (o la devuelve igual). Para usar con transformarPiezas. */
export function partirSiHace(cortes) {
  return (p) => (cortes.has(p.id) ? partir(p, cortes.get(p.id)) : p);
}
