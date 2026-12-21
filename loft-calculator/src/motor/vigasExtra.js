// ==========================================================
// VIGAS EXTRA DEL TECHO (v1.186.3)
// ----------------------------------------------------------
// Pedido de Leandro (21/12): "tengo que agregar 3 vigas de techo hechas con dos
// perfiles C 80x40x1.6 enfrentados, que quedan a 1,38 m de las otras".
// Vigas además de las de la separación (params.vigasTechoExtra), en metros
// sobre el lado bajo desde su punta 1, como las de la app.
// ==========================================================

const MARGEN_BORDE = 0.5; // m: no se propone una viga a menos de esto de un borde

/**
 * v1.186.3: las vigas extra del techo (params.vigasTechoExtra = { en: [m…], doble, perfil }), solo las que caen sobre el
 * lado bajo. `en` en metros desde la punta 1 del lado bajo.
 */
export const MEDIO_C_ENFRENTADO = 0.02; // m: medio ala de un C de 40 mm (dos C enfrentados = 80 mm)
export function vigasExtra(config, largo) {
  const en = Array.isArray(config?.en) ? config.en.filter((d) => Number.isFinite(d) && d > 0.05 && d < largo - 0.05) : [];
  return [...new Set(en.map((d) => Number(d.toFixed(3))))].sort((a, b) => a - b)
    .map((d) => ({ d, doble: config?.doble === true, perfil: typeof config?.perfil === 'string' && config.perfil ? config.perfil : null }));
}

/** Las posiciones cada `paso` desde `desde`, hacia los dos lados, sin pisar los bordes (0 y largo). */
export function proponerVigas(desde, paso, largo) {
  if (!(paso > 0.3) || !(largo > 0)) return [];
  const lista = [];
  for (let d = desde - paso; d >= MARGEN_BORDE; d -= paso) lista.push(Number(d.toFixed(3)));
  for (let d = desde + paso; d <= largo - MARGEN_BORDE; d += paso) lista.push(Number(d.toFixed(3)));
  return lista.sort((a, b) => a - b);
}

