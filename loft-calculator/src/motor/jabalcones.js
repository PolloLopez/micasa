// ==========================================================
// JABALCONES (v1.103)
// ----------------------------------------------------------
// Pedido de Leandro (28/11): "en las esquinas estoy poniendo un 80×80 que
// mide 1,20, llega a 91 cm de altura y queda a 70 y pico en el piso. Debo
// instalarlos". Eligió: en cada columna que quiera (por pared), abajo
// (columna → piso) y/o arriba (columna → viga o solera), hacia un lado o el
// otro.
//
// Un jabalcón es una diagonal corta que traba la esquina entre la columna y
// el piso (o la viga): la columna deja de doblarse en ese tramo, y la pared
// se mueve mucho menos con el viento (ver rigidez.js).
//
// Se guarda por pared: params.paredes[lado].jabalcones = [{ columna, donde, hacia }]
//   columna: el número de columna de esa pared (0 = la de la punta 1, la de la
//            izquierda vista desde afuera);
//   donde:   'abajo' (de la columna al piso) | 'arriba' (de la columna a la viga);
//   hacia:   'p1' (hacia la punta 1) | 'p2' (hacia la punta 2).
// Las medidas son de la obra: params.jabalcon = { alto, horizontal } (m): cuánto
// sube por la columna y cuánto se aleja de ella. De fábrica, las de Leandro
// (0,91 y 0,77 → 1,19 m de largo).
// ==========================================================

import { pieza, cm } from './segmentos.js';

/**
 * v1.126 (Leandro: "los jabalcones terminan recto y no es así el corte, al ir prácticamente a 45º; en la app se meten en
 * la columna"): un jabalcón de CARA a CARA. Toca la cara de la columna y la de arriba del piso (o la de abajo de la viga);
 * "alto" y "horizontal" se miden desde la esquina que forman esas dos caras (como con el metro en la obra). Sus puntas
 * van cortadas en ángulo, a ras de cada cara (en el 3D también) y la tarjeta dice a cuántos grados.
 * @param o.base      [x, z] del eje de la columna (sobre la línea de la pared)
 * @param o.dir       [dx, dz] a lo largo de la pared (unitario)
 * @param o.hacia     +1 / -1: para qué lado de la columna va
 * @param o.yCara     altura de la cara del piso o de la viga donde apoya
 * @param o.sube      +1 si va de esa cara hacia arriba (abajo, sobre el piso) / -1 si baja (arriba, bajo la viga)
 * @param o.mitadColumna  media columna (m) en el plano de la pared
 * @returns { desde (en la columna), hasta (en el piso o la viga), largo (al eje), puntas, cortes: { columna, viga } (grados), ladoLargo, ladoCorto }
 */
export function jabalconEntreCaras({ base, dir, hacia, yCara, sube, mitadColumna, alto, horizontal, ancho = 0.08 }) {
  const P = (s, y) => [Number((base[0] + dir[0] * s).toFixed(4)), Number(y.toFixed(4)), Number((base[1] + dir[1] * s).toFixed(4))];
  const sCara = hacia * mitadColumna;
  const desde = P(sCara, yCara + sube * alto);
  const hasta = P(sCara + hacia * horizontal, yCara);
  const largo = Math.hypot(alto, horizontal);
  // Ángulo entre el eje y la cara de la columna (vertical); el corte de la sierra es su complemento.
  const conColumna = (Math.atan2(horizontal, alto) * 180) / Math.PI;
  // Las aristas: cada una se estira o se acorta medio ancho × (cotangente + tangente) respecto del eje.
  const extra = (ancho / 2) * (horizontal / alto + alto / horizontal);
  return {
    desde, hasta, largo: Number(largo.toFixed(4)),
    // Las caras donde termina cada punta (para el 3D): la de la columna y la del piso o la viga.
    // `eje`: para el 3D, saber que la pieza sigue donde se calculó (si se la mueve a mano, se dibuja recta como antes).
    puntas: [{ punto: P(sCara, yCara), normal: [dir[0], 0, dir[1]], eje: desde }, { punto: P(sCara, yCara), normal: [0, 1, 0], eje: hasta }],
    normalPared: [-dir[1], 0, dir[0]],
    cortes: { columna: Math.round(90 - conColumna), viga: Math.round(conColumna) },
    ladoLargo: Number((largo + extra).toFixed(3)), ladoCorto: Number((largo - extra).toFixed(3)),
  };
}

export const JABALCON_INICIAL = { alto: 0.91, horizontal: 0.77, largaHorizontal: 0 }; // largaHorizontal 0 = hasta la columna de al lado
export const LIMITES_JABALCON = { alto: { min: 0.2, max: 3 }, horizontal: { min: 0.2, max: 3 }, largaHorizontal: { min: 0, max: 8 } };
// v1.105 (Leandro, con la foto de la obra: "jabalcones son diagonales chicas, implementá también diagonales largas"):
// 'larga' = de lo alto de la columna al piso, hasta la columna de al lado (la diagonal del vano) o a la distancia elegida.
export const DONDES = ['abajo', 'arriba', 'larga'];
export const HACIAS = ['p1', 'p2'];
const MAXIMO = 80;

/** Deja solo los jabalcones válidos y sin repetir (los proyectos de antes: ninguno). */
export function normalizarJabalcones(lista) {
  if (!Array.isArray(lista)) return [];
  const vistos = new Set();
  return lista.slice(0, MAXIMO).filter((j) => j && Number.isInteger(j.columna) && j.columna >= 0 && j.columna < 100
    && DONDES.includes(j.donde) && HACIAS.includes(j.hacia))
    .map((j) => ({ columna: j.columna, donde: j.donde, hacia: j.hacia }))
    .filter((j) => { const k = claveJabalcon(j); if (vistos.has(k)) return false; vistos.add(k); return true; });
}

/** Las medidas de la obra (las guardadas si son válidas; si no, las de fábrica). */
export function medidasJabalcon(j) {
  const ok = (campo) => Number.isFinite(j?.[campo]) && j[campo] >= LIMITES_JABALCON[campo].min && j[campo] <= LIMITES_JABALCON[campo].max;
  return { alto: ok('alto') ? j.alto : JABALCON_INICIAL.alto, horizontal: ok('horizontal') ? j.horizontal : JABALCON_INICIAL.horizontal,
    largaHorizontal: ok('largaHorizontal') ? j.largaHorizontal : JABALCON_INICIAL.largaHorizontal };
}

export const claveJabalcon = (j) => `${j.columna}:${j.donde}:${j.hacia}`;

/** El largo de cada jabalcón (la diagonal). */
export const largoJabalcon = (m) => Math.hypot(m.alto, m.horizontal);

/**
 * v1.105: dónde apoya en el piso una diagonal larga: en la columna de al lado (hacia donde va) o, si se eligió una
 * distancia, a esa distancia de la columna. null si no hay columna de ese lado.
 */
export function pieDeLaLarga(columnas, j, m) {
  const d = columnas[j.columna];
  if (m.largaHorizontal > 0) return d + (j.hacia === 'p2' ? m.largaHorizontal : -m.largaHorizontal);
  const vecina = columnas[j.columna + (j.hacia === 'p2' ? 1 : -1)];
  return vecina === undefined ? null : vecina;
}

/** Pone o saca un jabalcón de la lista de una pared. */
export function alternarJabalcon(lista = [], j, si) {
  const sin = lista.filter((x) => claveJabalcon(x) !== claveJabalcon(j));
  return si ? [...sin, j] : sin;
}

/**
 * Las piezas de los jabalcones de todas las paredes.
 * @param columnasDe  (lado) => distancias de sus columnas desde la punta 1 (m), en orden
 * @param puntoEn     (lado, d) => [x, z] del punto a d metros de la punta 1
 * @param altoEn      (lado, d) => alto de la pared ahí (desde el piso)
 * @param largoDe     (lado) => largo de la pared
 * @param mitades     v1.126: { columna, abajo, arriba, ancho } (m) media columna, medio borde de piso, media solera y el ancho
 *                    del jabalcón; con ellas va de cara a cara (sin ellas, de eje a eje como antes)
 * @returns piezas { id, tipo: 'jabalcon', grupos: [lado], desde, hasta, largo, columna, donde }
 */
export function piezasDeJabalcones(params, lados, { columnasDe, puntoEn, altoEn, largoDe, mitades = null }) {
  const m = medidasJabalcon(params.jabalcon);
  const y0 = params.elevacion ?? 0;
  const piezas = [];
  lados.forEach((lado) => {
    const columnas = columnasDe(lado);
    normalizarJabalcones(params.paredes?.[lado]?.jabalcones).forEach((j) => {
      const d = columnas[j.columna];
      if (d === undefined) return; // esa columna ya no está (cambió el largo o la separación)
      const d2 = j.donde === 'larga' ? pieDeLaLarga(columnas, j, m) : d + (j.hacia === 'p2' ? m.horizontal : -m.horizontal);
      if (d2 === null) return;
      if (d2 < -1e-6 || d2 > largoDe(lado) + 1e-6) return; // se saldría de la pared
      const [xa, za] = puntoEn(lado, d);
      const [xb, zb] = puntoEn(lado, d2);
      const id = `jab:${lado}:${j.columna}:${j.donde}:${j.hacia}`;
      // v1.126: con las medidas de los perfiles (catálogo), de cara a cara y con las puntas en ángulo.
      if (mitades && j.donde !== 'larga') {
        const largoPared = largoDe(lado) || 1;
        const [x1, z1] = puntoEn(lado, largoPared);
        const [x0, z0] = puntoEn(lado, 0);
        const dirPared = [(x1 - x0) / largoPared, (z1 - z0) / largoPared];
        const hacia = j.hacia === 'p2' ? 1 : -1;
        const abajo = j.donde === 'abajo';
        const yCara = abajo ? y0 + mitades.abajo : y0 + altoEn(lado, d) - mitades.arriba;
        const g = jabalconEntreCaras({ base: [xa, za], dir: dirPared, hacia, yCara, sube: abajo ? 1 : -1, mitadColumna: mitades.columna,
          alto: m.alto, horizontal: m.horizontal, ancho: mitades.ancho });
        piezas.push({ ...pieza(id, 'jabalcon', [lado], g.desde, g.hasta), puntas: g.puntas, normalPared: g.normalPared, cortes: g.cortes,
          ladoLargo: g.ladoLargo, ladoCorto: g.ladoCorto, columna: { lado, d: cm(d) / 100 }, donde: j.donde });
        return;
      }
      const p = j.donde === 'abajo'
        ? pieza(id, 'jabalcon', [lado], [xa, y0 + m.alto, za], [xb, y0, zb])
        : j.donde === 'larga' // de lo alto de la columna (la solera) al piso
          ? pieza(id, 'diagonal', [lado], [xa, y0 + altoEn(lado, d), za], [xb, y0, zb])
          : pieza(id, 'jabalcon', [lado], [xa, y0 + altoEn(lado, d) - m.alto, za], [xb, y0 + altoEn(lado, d2), zb]);
      piezas.push({ ...p, columna: { lado, d: cm(d) / 100 }, donde: j.donde });
    });
  });
  return piezas;
}
