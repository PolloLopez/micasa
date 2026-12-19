/**
 * v1.183.5 (Leandro: "nunca debo perder la regla de comodidad. Es lo que manda").
 *
 * LA REGLA DE COMODIDAD de una escalera (regla de Blondel): 2 alzadas + 1 pisada entre 60 y 65 cm, con alzadas de
 * hasta 20 cm y pisadas desde 22 cm. Es la que MANDA: todo lo que mueve la escalera solo (correr el pie, la medida real
 * de la zanca, "llevar el pie hasta donde llega el larguero") busca una escalera cómoda. Si para eso hace falta, cambia
 * la cantidad de escalones (con la misma altura, cada alzada cambia un poco). Si no hay ninguna cómoda, no la cambia y
 * dice dónde sí lo sería.
 *
 * Un solo lugar con la regla, así el panel, el 3D y las cuentas dicen lo mismo.
 */
import { BLONDEL } from './escalera.js';
import { LIMITES_ESCALERA } from './constantes.js';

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
 * Con el pie en una BASE dada (de la primera contrahuella al borde de arriba: (alzadas − 1) × pisada), la escalera
 * cómoda con la cantidad de alzadas más parecida a la de ahora; si no hay, la base cómoda más cercana.
 * @returns {{ ok: true, contrahuellas, alzada, pisada, base } | { ok: false, cercana: { contrahuellas, alzada, pisada, base } | null }}
 */
export function comodaParaBase(base, alturaTotal, nActual) {
  let cercana = null;
  for (const n of cantidadesCercanas(nActual)) {
    const alzada = alturaTotal / n;
    const rango = pisadasComodas(alzada);
    if (!rango) continue;
    const pisada = base / (n - 1);
    if (pisada >= rango[0] - TOL && pisada <= rango[1] + TOL) return { ok: true, contrahuellas: n, alzada, pisada, base };
    const p = Math.min(rango[1], Math.max(rango[0], pisada));
    const b = p * (n - 1);
    if (!cercana || Math.abs(b - base) < Math.abs(cercana.base - base) - 1e-9) cercana = { contrahuellas: n, alzada, pisada: p, base: b };
  }
  return { ok: false, cercana };
}

/**
 * La escalera cómoda con la que un largo (el de la zanca, o el del larguero) da `objetivo`. Para cada cantidad de
 * alzadas (de la de ahora para afuera) busca la pisada dentro de las cómodas; el largo crece con la pisada.
 * @param largoCon (pisada, contrahuellas) => m, o null
 * @returns {{ ok: true, contrahuellas, alzada, pisada, largo } | { ok: false, cercana: { contrahuellas, alzada, pisada, largo } | null }}
 */
export function comodaParaLargo(objetivo, alturaTotal, nActual, largoCon) {
  let cercana = null;
  for (const n of cantidadesCercanas(nActual, 2)) {
    const alzada = alturaTotal / n;
    const rango = pisadasComodas(alzada);
    if (!rango) continue;
    const lMin = largoCon(rango[0], n);
    const lMax = largoCon(rango[1], n);
    if (lMin === null || lMax === null) continue;
    if (objetivo >= lMin - 0.0005 && objetivo <= lMax + 0.0005) {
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
    }
    const borde = objetivo < lMin ? { pisada: rango[0], largo: lMin } : { pisada: rango[1], largo: lMax };
    if (!cercana || Math.abs(borde.largo - objetivo) < Math.abs(cercana.largo - objetivo)) cercana = { contrahuellas: n, alzada, ...borde };
  }
  return { ok: false, cercana };
}

/** Los cambios para la escalera (pisada y alzada objetivo) de una opción cómoda. */
export const cambiosDeComoda = (o) => ({ huella: Number(o.pisada.toFixed(4)), contrahuellaObjetivo: Number(o.alzada.toFixed(5)) });
