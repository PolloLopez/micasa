/**
 * v1.164 (Leandro: "¿puedo seleccionar varias piezas y dejarlas como 'Pared Frente'? Algunas van a coincidir en dos o
 * más paredes"; elegido: "para todo" y "sumarla, queda en las dos").
 *
 * La app decide sola de qué pared es cada pieza (por cómo la arma y por dónde está). Acá se guarda lo que Leandro
 * corrige a mano, por id base (los tramos "…~2" siguen a su pieza):
 *   params.paredesAMano = { 'agr:9': { suma: ['A'] }, 'col:-370,220': { saca: ['D'] } }
 *   - suma: paredes que se le agregan (queda en las suyas Y en estas);
 *   - saca: paredes que se le quitan (aunque la app diga que es de ahí).
 * Cuenta para todo lo que mira las paredes de una pieza: elegir por pared, la firmeza de cada pared, los planos, las
 * eliminadas por pared. El revestimiento no cambia (sale de dónde están las piezas, no de su pared).
 */

// v1.206 (Leandro: "la solera también es borde de techo: debería poder seleccionarlas como del techo, además de las
// paredes"): también 'techo' (la pieza queda en su pared Y en el techo).
export const LADOS_A_MANO = ['A', 'B', 'C', 'D', 'techo'];
const idBase = (id) => String(id).split('~')[0];
const sinRepetir = (l) => [...new Set(l)];

/**
 * La pieza con sus paredes corregidas a mano (o la misma, si no tiene nada elegido).
 * Anota `paredManual` y `paredSacada` para que la cuenta por plano (gruposDeObra.paredesDePieza) también las respete.
 */
export function conParedesAMano(p, paredesAMano = {}) {
  const elegido = paredesAMano[idBase(p.id)];
  if (!elegido) return p;
  const suma = elegido.suma ?? [];
  const saca = elegido.saca ?? [];
  const grupos = sinRepetir([...(p.grupos ?? []).filter((g) => !saca.includes(g)), ...suma]);
  return { ...p, grupos, paredManual: suma, paredSacada: saca };
}

/**
 * Lo elegido después de tocar "Sumar a / Sacar de / Como la app" en varias piezas.
 * @param accion 'sumar' | 'sacar' | 'app' (volver a lo que dice la app para esa pared)
 * @returns el mapa nuevo (sin entradas vacías)
 */
export function cambiarParedesAMano(paredesAMano = {}, ids = [], lado, accion) {
  const nuevo = { ...paredesAMano };
  sinRepetir(ids.map(idBase)).forEach((id) => {
    const antes = nuevo[id] ?? {};
    let suma = (antes.suma ?? []).filter((l) => l !== lado);
    let saca = (antes.saca ?? []).filter((l) => l !== lado);
    if (accion === 'sumar') suma = [...suma, lado];
    if (accion === 'sacar') saca = [...saca, lado];
    if (!suma.length && !saca.length) delete nuevo[id];
    else nuevo[id] = { ...(suma.length ? { suma } : {}), ...(saca.length ? { saca } : {}) };
  });
  return nuevo;
}
