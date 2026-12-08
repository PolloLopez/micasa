/**
 * v1.135 (Leandro: "hay jabalcones duplicados, no puede pasar eso… así no hay superposiciones de materiales").
 *
 * Busca jabalcones y diagonales que ocupan el MISMO lugar (uno encima del otro): se compran y se cortan dos
 * caños donde va uno. Pasa, por ejemplo, cuando:
 *  - se edita un jabalcón (recorte, mover, medida real) y "Jabalcones en todas las uniones" pone otro automático
 *    en esa unión, porque ya no encuentra uno con las puntas exactamente iguales;
 *  - se duplica una pieza a mano o se arrastra una con imán encima de otra.
 *
 * "Se superponen" = van casi en la misma dirección (menos de 12°) y al menos la mitad del más corto queda
 * a menos de un ancho de caño (8 cm) del eje del otro. Dos jabalcones que se cruzan en X NO son repetidos.
 */

const TIPOS_DIAGONALES = new Set(['jabalcon', 'diagonal', 'riostra']);
const ANGULO_MAXIMO = 12; // grados: más abiertos ya son dos piezas distintas (una cruz, una V)
const DISTANCIA_MAXIMA = 0.08; // m: un ancho de caño de 80×80
const PARTE_MINIMA = 0.5; // la mitad del más corto encima del otro

const restar = (a, b) => a.map((v, i) => v - b[i]);
const punto = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
const largoDe = (a) => Math.hypot(...a);

/** Distancia de un punto p al segmento a-b (en metros). */
function distanciaAlSegmento(p, a, b) {
  const ab = restar(b, a);
  const l2 = punto(ab, ab) || 1e-12;
  const t = Math.max(0, Math.min(1, punto(restar(p, a), ab) / l2));
  return largoDe(restar(p, a.map((v, i) => v + ab[i] * t)));
}

/** Si la pieza es un jabalcón o una diagonal (de la app o agregada a mano) con sus dos puntas. */
export function esDiagonalOJabalcon(p) {
  return Boolean(p?.desde && p?.hasta && TIPOS_DIAGONALES.has(p.tipo));
}

/**
 * ¿Las dos piezas ocupan el mismo lugar?
 * @returns true si van casi paralelas y la mitad (o más) de la más corta está encima de la otra
 */
export function seSuperponen(a, b) {
  const ua = restar(a.hasta, a.desde);
  const ub = restar(b.hasta, b.desde);
  const la = largoDe(ua);
  const lb = largoDe(ub);
  if (la < 0.01 || lb < 0.01) return false;
  const coseno = Math.abs(punto(ua, ub)) / (la * lb);
  if (coseno < Math.cos((ANGULO_MAXIMO * Math.PI) / 180)) return false;
  // Se recorre la más corta en 20 puntos y se cuenta cuántos quedan pegados al eje de la otra.
  const [corta, larga] = la <= lb ? [a, b] : [b, a];
  const pasos = 20;
  let encima = 0;
  for (let i = 0; i <= pasos; i++) {
    const t = i / pasos;
    const p = corta.desde.map((v, k) => v + (corta.hasta[k] - v) * t);
    if (distanciaAlSegmento(p, larga.desde, larga.hasta) <= DISTANCIA_MAXIMA) encima++;
  }
  return encima / (pasos + 1) >= PARTE_MINIMA;
}

/**
 * Cuál de las dos se queda: la que ya está puesta en obra; si no, la que puso Leandro (no la automática);
 * si no, la editada; si no, la primera de la lista.
 */
function puntaje(p, avance) {
  return (avance?.[p.id]?.instalada ? 8 : 0) + (p.automatica ? 0 : 4) + (p.editada ? 2 : 0);
}

/** El id de la pieza "entera" (un tramo cortado en un cruce se llama id~1, id~2…). */
const idBase = (id) => String(id).split('~')[0];

/**
 * Los jabalcones / diagonales repetidos de la obra.
 * @param piezas  listarPiezas(estructura)
 * @param avance  params.avancePiezas (para quedarse con la que ya está puesta)
 * @returns [{ queda, sobra }] con las dos piezas; `sobra` es la que conviene sacar
 */
export function jabalconesRepetidos(piezas, avance = {}) {
  const candidatas = (piezas ?? []).filter(esDiagonalOJabalcon);
  const repetidos = [];
  const yaSobra = new Set();
  for (let i = 0; i < candidatas.length; i++) {
    for (let k = i + 1; k < candidatas.length; k++) {
      const a = candidatas[i];
      const b = candidatas[k];
      if (idBase(a.id) === idBase(b.id)) continue; // tramos de la misma pieza (cortada en un cruce)
      if (yaSobra.has(idBase(a.id)) || yaSobra.has(idBase(b.id))) continue; // ya se va a sacar una de las dos
      if (!seSuperponen(a, b)) continue;
      const [queda, sobra] = puntaje(b, avance) > puntaje(a, avance) ? [b, a] : [a, b];
      yaSobra.add(idBase(sobra.id));
      repetidos.push({ queda, sobra });
    }
  }
  return repetidos;
}

/** Los ids a sacar (sin repetir, el de la pieza entera) para "Sacar los repetidos". */
export function idsQueSobran(repetidos) {
  return [...new Set(repetidos.map((r) => idBase(r.sobra.id)))];
}
