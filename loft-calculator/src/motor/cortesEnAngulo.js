// Cortes en ángulo de una barra (jabalcones): cuánto mide cada lado y a cuántos grados va cada corte.
// v1.185: separado de refuerzosPorPlanta.js para que la edición de piezas lo use sin dependencias circulares.

/**
 * v1.130: cuánto mide cada lado de una barra con las puntas cortadas contra dos planos, y a cuántos grados va cada corte
 * (el ángulo de la sierra respecto del corte recto). Sirve para cualquier par de caras (columna, piso, faja, viga).
 * @returns { ladoLargo, ladoCorto, grados: [en desde, en hasta] }
 */
export function medidasDeCortes({ desde, hasta, puntas, normalPared }, ancho = 0.08) {
  const d = desde.map((v, i) => hasta[i] - v);
  const L = Math.hypot(...d);
  const u = d.map((v) => v / L);
  const np = normalPared;
  // Perpendicular a la barra, en el plano de la pared: u × normalPared.
  const o0 = [u[1] * np[2] - u[2] * np[1], u[2] * np[0] - u[0] * np[2], u[0] * np[1] - u[1] * np[0]];
  const lo = Math.hypot(...o0) || 1;
  const o = o0.map((v) => (v / lo) * (ancho / 2));
  const punto = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
  // Dónde corta cada arista (eje corrido ±o) al plano de cada punta, medido sobre el eje desde su punta.
  const corre = (plano, origen, signo) => {
    const den = punto(u, plano.normal);
    if (Math.abs(den) < 1e-6) return 0;
    return punto(plano.punto.map((v, i) => v - (origen[i] + signo * o[i])), plano.normal) / den;
  };
  const lados = [1, -1].map((signo) => L + corre(puntas[1], hasta, signo) - corre(puntas[0], desde, signo));
  const grados = puntas.map((pl) => Math.round((Math.acos(Math.min(1, Math.abs(punto(u, pl.normal)))) * 180) / Math.PI));
  return { ladoLargo: Number(Math.max(...lados).toFixed(3)), ladoCorto: Number(Math.min(...lados).toFixed(3)), grados };
}

