// ==========================================================
// TORNILLOS DE LA CHAPA Y DISTANCIA ENTRE APOYOS (v1.186.2)
// ----------------------------------------------------------
// Pedido de Leandro (21/12): "¿los tornillos los está calculando poniendo una
// fila por perfil / caño estructural? Distancia mínima y máxima entre 1 m y
// 1,25 m". Hasta ahora la tornillería se estimaba por m² de panel (6 por m²).
//
// Ahora se cuentan como se ponen: UNA FILA por cada perfil acostado que la
// chapa cruza (en las paredes: bordes de piso, fajas, soleras, dinteles y
// alféizares; en el techo: las correas y los bordes que van a lo largo de la
// pared baja), con los tornillos por metro de "Paneles atornillados".
// Y se revisa la distancia entre filas seguidas (los apoyos de la chapa):
// más de 1,25 m es poco apoyo; menos de 1 m, más perfiles de los necesarios.
// ==========================================================

import { filasDeTornillos, HORIZONTALES } from './panelesAtornillados.js';

// En la pared, además de sus perfiles, los del techo que van en su plano (el borde de techo arriba de la pared alta):
// la chapa de la pared sube hasta el techo y ahí también se atornilla.
const TIPOS_FILA = new Set([...HORIZONTALES, 'borde-techo', 'correa-techo']);

export const SEPARACION_APOYOS = { min: 1, max: 1.25 }; // m (Leandro, 21/12)
const JUNTAR = 0.03; // m: dos filas a menos de esto (una faja cortada en tramos) son la misma altura

const r3 = (v) => Number(v.toFixed(3));

/** Tornillos de una fila de largo L con `porMetro`: uno en cada punta y los del medio. */
const tornillosEnFila = (L, porMetro) => (L > 0.05 ? Math.max(2, Math.round(L * porMetro) + 1) : 0);

/** Las distancias entre alturas seguidas (ya juntadas), con las que se salen del rango. */
function separaciones(alturas, rango) {
  const ys = [...alturas].sort((a, b) => a - b).reduce((acc, y) => {
    if (!acc.length || y - acc[acc.length - 1] > JUNTAR) acc.push(y);
    return acc;
  }, []);
  const tramos = [];
  for (let i = 1; i < ys.length; i++) {
    const d = ys[i] - ys[i - 1];
    tramos.push({ desde: r3(ys[i - 1]), hasta: r3(ys[i]), distancia: r3(d), estado: d > rango.max + 0.005 ? 'lejos' : d < rango.min - 0.005 ? 'cerca' : 'ok' });
  }
  return tramos;
}

/**
 * @param e          la estructura armada (paredes revestidas y techo)
 * @param piezas     listarPiezas(e)
 * @param porMetro   tornillos por metro en cada perfil (params.panelesAtornillados.tornillosPorMetro)
 * @returns { paredes: [{ lado, filas, tornillos, tramos }], techo: { filas, tornillos, tramos } | null, total, lejos, cerca }
 */
export function tornillosDeChapa(e, piezas, porMetro = 4, rango = SEPARACION_APOYOS) {
  const paredes = (e.paredes ?? []).filter((p) => p.panel).map((pared) => {
    const filas = filasDeTornillos(piezas, pared, TIPOS_FILA);
    const tornillos = filas.reduce((a, f) => a + tornillosEnFila(f.hasta - f.desde, porMetro), 0);
    // Las alturas de las filas en el medio de cada una (las soleras de los costados van con la pendiente).
    const tramos = separaciones(filas.map((f) => (f.y + (f.yHasta ?? f.y)) / 2), rango);
    return { lado: pared.lado, filas: filas.length, tornillos, tramos };
  });
  // El techo: las correas y los bordes acostados (los que van a lo largo de la pared baja: la chapa baja y los cruza).
  let techo = null;
  if (e.techo?.panel) {
    const acostadas = [...(e.techo.correas ?? []), ...(e.techo.bordes ?? [])].filter((p) => p.desde && p.hasta
      && Math.abs(p.hasta[1] - p.desde[1]) < 0.02);
    if (acostadas.length) {
      const u0 = acostadas[0].hasta.map((v, i) => v - acostadas[0].desde[i]);
      const Lu = Math.hypot(...u0) || 1;
      const u = u0.map((v) => v / Lu);
      // Distancia entre correas: de eje a eje, perpendicular a ellas (sobre la pendiente).
      const medio = (p) => p.desde.map((v, i) => (v + p.hasta[i]) / 2);
      const o = medio(acostadas[0]);
      const sobreLaPendiente = (p) => {
        const d = medio(p).map((v, i) => v - o[i]);
        const a = d.reduce((s, v, i) => s + v * u[i], 0);
        const perp = d.map((v, i) => v - a * u[i]);
        return Math.sign(perp[1] || 1) * Math.hypot(...perp);
      };
      const tornillos = acostadas.reduce((a, p) => a + tornillosEnFila(p.largo ?? Math.hypot(...p.hasta.map((v, i) => v - p.desde[i])), porMetro), 0);
      techo = { filas: acostadas.length, tornillos, tramos: separaciones(acostadas.map(sobreLaPendiente), rango) };
    }
  }
  const todos = [...paredes.flatMap((p) => p.tramos), ...(techo?.tramos ?? [])];
  return {
    paredes, techo, porMetro,
    total: paredes.reduce((a, p) => a + p.tornillos, 0) + (techo?.tornillos ?? 0),
    lejos: todos.filter((t) => t.estado === 'lejos').length,
    cerca: todos.filter((t) => t.estado === 'cerca').length,
  };
}
