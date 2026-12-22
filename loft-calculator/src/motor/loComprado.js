// ==========================================================
// Lo que ya compraste (v1.193)
// ----------------------------------------------------------
// Leandro (22/12): "quiero cargar las chapas que ya compré y que me haga el
// cálculo en base a lo que me compré, para ver cuánto me sobra, si sobra, para
// optimizar los cortes: compré 8 tiras de 450 cm y 24 tiras de 500 cm, lo pagué
// $ 3.417.475".
// De las tiras compradas (de largos distintos) salen los pedazos que pide la obra:
// cada pedazo, del más largo al más corto, va a la tira (o al sobrante) donde
// entra más justo ("el que mejor calza"). Así lo que sobra queda en pocos
// pedazos largos, que sirven para otra cosa. Funciones puras.
// ==========================================================

const MERMA = 0.005; // m que se lleva cada corte (amoladora / tijera)
const r3 = (v) => Math.round(v * 1000) / 1000;

/** Las compras válidas: [{ largo (m), cantidad }] con largo > 0 y cantidad entera > 0. */
export function compradasValidas(compradas) {
  return (Array.isArray(compradas) ? compradas : [])
    .filter((c) => Number.isFinite(c?.largo) && c.largo > 0 && c.largo <= 30 && Number.isInteger(c?.cantidad) && c.cantidad > 0 && c.cantidad <= 1000)
    .map((c) => ({ largo: r3(c.largo), cantidad: c.cantidad }));
}

/**
 * @param piezas    largos (m) de los pedazos que pide la obra (sin redondear al múltiplo del proveedor)
 * @param compradas [{ largo, cantidad }]
 * @param merma     m que se lleva cada corte
 * @returns {{ tiras: { largo, cortes: number[], sobra }[], faltan: number[], comprados, usados, sobran, sinUsar: number[],
 *            sobrantes: number[] }}  metros; sobrantes = lo que queda de cada tira abierta (mayor a 5 cm)
 */
export function cortarDeLoComprado(piezas, compradas, merma = MERMA) {
  const stock = compradasValidas(compradas).flatMap((c) => Array.from({ length: c.cantidad }, () => c.largo));
  const tiras = stock.map((largo) => ({ largo, cortes: [], queda: largo }));
  const faltan = [];
  [...piezas].filter((l) => l > 0).sort((a, b) => b - a).forEach((largo) => {
    // La que mejor calza: la que, después del corte, deja menos (entre las que alcanzan).
    const necesita = (t) => largo + (t.cortes.length ? merma : 0);
    const candidata = tiras.filter((t) => t.queda + 1e-9 >= necesita(t)).sort((a, b) => (a.queda - necesita(a)) - (b.queda - necesita(b)))[0];
    if (!candidata) { faltan.push(r3(largo)); return; }
    candidata.queda = r3(candidata.queda - necesita(candidata));
    candidata.cortes.push(r3(largo));
  });
  const comprados = r3(stock.reduce((a, l) => a + l, 0));
  const usados = r3(tiras.reduce((a, t) => a + t.cortes.reduce((x, l) => x + l, 0), 0));
  const abiertas = tiras.filter((t) => t.cortes.length);
  return {
    tiras: abiertas.map(({ largo, cortes, queda }) => ({ largo, cortes, sobra: queda })),
    faltan,
    comprados,
    usados,
    sobran: r3(comprados - usados - abiertas.reduce((a, t) => a + Math.max(0, t.cortes.length - 1) * merma, 0)),
    sinUsar: tiras.filter((t) => !t.cortes.length).map((t) => t.largo),
    sobrantes: abiertas.map((t) => t.queda).filter((q) => q > 0.05).sort((a, b) => b - a),
  };
}

/** Lo que salió el metro de lo comprado ($ / m), o 0 si no se cargó lo pagado. */
export const precioPorMetroComprado = (compradas, pagado) => {
  const m = compradasValidas(compradas).reduce((a, c) => a + c.largo * c.cantidad, 0);
  return pagado > 0 && m > 0 ? pagado / m : 0;
};
