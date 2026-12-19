/**
 * v1.183.5 (Leandro: "nunca debo perder la regla de comodidad. Es lo que manda").
 *
 * LA REGLA DE COMODIDAD de una escalera (regla de Blondel): 2 alzadas + 1 pisada entre 60 y 65 cm, con alzadas de
 * hasta 20 cm y pisadas desde 22 cm. Es la que MANDA: todo lo que mueve la escalera solo (correr el pie, la medida real
 * de la zanca, "llevar el pie hasta donde llega el larguero") busca una escalera cómoda. Primero con la alzada que
 * eligió Leandro (v1.183.6); si con esa no entra, ofrece las dos salidas: correr el pie (mismas alzadas) o cambiar la
 * cantidad de escalones (el pie donde pidió). Nunca aplica una escalera incómoda.
 *
 * Un solo lugar con la regla, así el panel, el 3D y las cuentas dicen lo mismo.
 */
import { LIMITES_ESCALERA } from './constantes.js';

// Rangos de la regla de comodidad (2 alzadas + 1 pisada). v1.184.1: viven acá (escalera.js los re-exporta).
export const BLONDEL = { min: 0.6, max: 0.65 };
export const ALZADA_MAXIMA = 0.2;
export const PISADA_MINIMA = 0.22;
const TOL = 1e-6;

/** ¿Es cómoda esta alzada con esta pisada? */
export function esComoda(alzada, pisada) {
  const b = 2 * alzada + pisada;
  return b >= BLONDEL.min - TOL && b <= BLONDEL.max + TOL && alzada <= ALZADA_MAXIMA + TOL && pisada >= PISADA_MINIMA - TOL
    && pisada >= LIMITES_ESCALERA.huella.min - TOL && pisada <= LIMITES_ESCALERA.huella.max + TOL;
}

/** Las pisadas cómodas para esa alzada: [mínima, máxima], o null si ninguna. */
export function pisadasComodas(alzada) {
  if (alzada > ALZADA_MAXIMA + TOL || alzada < LIMITES_ESCALERA.contrahuellaObjetivo.min - TOL) return null;
  const min = Math.max(BLONDEL.min - 2 * alzada, PISADA_MINIMA, LIMITES_ESCALERA.huella.min);
  const max = Math.min(BLONDEL.max - 2 * alzada, LIMITES_ESCALERA.huella.max);
  return min <= max + TOL ? [min, max] : null;
}

/** Las cantidades de alzadas a probar, de la de ahora para afuera (14, 13, 15, 12, 16…). */
export function cantidadesCercanas(nActual, rango = 3) {
  const lista = [nActual];
  for (let d = 1; d <= rango; d++) lista.push(nActual - d, nActual + d);
  return lista.filter((n) => n >= 2);
}

/**
 * Con el pie en una BASE dada (de la primera contrahuella al borde de arriba: (alzadas − 1) × pisada).
 * v1.183.6 (Leandro: "13 alzadas de 18,7 me parece alto, yo ingresé que la alzada es de 17 cm"): la alzada que eligió
 * se respeta primero. Devuelve las dos opciones para que elija:
 *   - mismas: con SU cantidad de alzadas: cómoda ahí (ok) o, si no, la base cómoda más cercana (el pie se corre);
 *   - otra: con otra cantidad de alzadas, cómoda con el pie donde pidió (o null si no hay).
 * @returns {{ mismas: { ok, contrahuellas, alzada, pisada, base } | null, otra: { contrahuellas, alzada, pisada, base } | null }}
 */
export function comodaParaBase(base, alturaTotal, nActual) {
  let mismas = null;
  let otra = null;
  for (const n of cantidadesCercanas(nActual)) {
    const alzada = alturaTotal / n;
    const rango = pisadasComodas(alzada);
    if (!rango) continue;
    const pisada = base / (n - 1);
    const entra = pisada >= rango[0] - TOL && pisada <= rango[1] + TOL;
    if (n === nActual) {
      const p = Math.min(rango[1], Math.max(rango[0], pisada));
      mismas = { ok: entra, contrahuellas: n, alzada, pisada: p, base: p * (n - 1) };
    } else if (entra && !otra) {
      otra = { contrahuellas: n, alzada, pisada, base };
    }
  }
  return { mismas, otra };
}

/**
 * La escalera cómoda con la que un largo (el de la zanca, o el del larguero) da `objetivo`; el largo crece con la
 * pisada. Igual que comodaParaBase: primero con SU cantidad de alzadas (mismas: ok, o el largo cómodo más cercano), y
 * aparte la primera otra cantidad con la que el largo entra justo (otra).
 * @param largoCon (pisada, contrahuellas) => m, o null
 * @returns {{ mismas: { ok, contrahuellas, alzada, pisada, largo } | null, otra: { contrahuellas, alzada, pisada, largo } | null }}
 */
export function comodaParaLargo(objetivo, alturaTotal, nActual, largoCon) {
  const conN = (n) => {
    const alzada = alturaTotal / n;
    const rango = pisadasComodas(alzada);
    if (!rango) return null;
    const lMin = largoCon(rango[0], n);
    const lMax = largoCon(rango[1], n);
    if (lMin === null || lMax === null) return null;
    if (objetivo < lMin - 0.0005) return { ok: false, contrahuellas: n, alzada, pisada: rango[0], largo: lMin };
    if (objetivo > lMax + 0.0005) return { ok: false, contrahuellas: n, alzada, pisada: rango[1], largo: lMax };
    // Secantes dentro del rango cómodo (el largo es casi una recta con la pisada).
    let [h0, l0, h1, l1] = [rango[0], lMin, rango[1], lMax];
    let h = h0;
    let l = l0;
    for (let i = 0; i < 6; i++) {
      h = Math.abs(l1 - l0) < 1e-9 ? h0 : Math.min(rango[1], Math.max(rango[0], h0 + (objetivo - l0) * (h1 - h0) / (l1 - l0)));
      l = largoCon(h, n);
      if (l === null || Math.abs(l - objetivo) < 0.0005) break;
      if (l < objetivo) [h0, l0] = [h, l]; else [h1, l1] = [h, l];
    }
    return { ok: true, contrahuellas: n, alzada, pisada: h, largo: l };
  };
  const mismas = conN(nActual);
  let otra = null;
  if (!mismas?.ok) {
    for (const n of cantidadesCercanas(nActual, 2).slice(1)) {
      const r = conN(n);
      if (r?.ok) { otra = r; break; }
    }
  }
  return { mismas, otra };
}

/** Los cambios para la escalera (pisada y alzada objetivo) de una opción cómoda. */
export const cambiosDeComoda = (o) => ({ huella: Number(o.pisada.toFixed(4)), contrahuellaObjetivo: Number(o.alzada.toFixed(5)) });
