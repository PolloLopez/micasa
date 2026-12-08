// ==========================================================
// GUARDAR EL PLANO Y LIMPIAR LO HECHO A MANO (v1.109)
// ----------------------------------------------------------
// Pedido de Leandro (1/12): "me gustaría guardar el plano como lo tengo
// actualmente, así limpio lo que se eliminó y editó a mano, y empieza este
// proyecto (para tener trazabilidad)". Eligió las dos formas:
//   CONGELAR: la obra queda exactamente igual, y lo hecho a mano hasta hoy
//     pasa a ser "el plano del <fecha>": deja de aparecer en la lista de
//     Piezas a mano (se puede ver), y lo nuevo se ve solo.
//   VOLVER A LA DE LA APP: se borra todo lo hecho a mano (agregadas,
//     eliminadas, editadas, cruces, empalmes y puntas) y la estructura vuelve
//     a la que calcula la app con las medidas.
// En las dos, antes se guarda una copia con fecha (archivo y Mis proyectos).
// ==========================================================

/** Lo hecho a mano sobre las piezas: campo → vacío. */
export const CAMPOS_A_MANO = {
  piezasAgregadas: [], piezasEliminadas: [], piezasEditadas: {}, piezasEnteras: [], unionesPieza: {}, empalmesPieza: {},
  crucesElegidos: {}, puntasAgregadas: {}, sostenes: {}, // v1.117: + los sostenes debajo de las fajas
};

const clavesDe = (v) => (Array.isArray(v) ? v.map((x) => (typeof x === 'string' ? x : x?.id)).filter(Boolean) : Object.keys(v ?? {}));

/** Cuánto hay hecho a mano (y cuánto ya estaba congelado). */
export function cuentaAMano(params) {
  const congeladas = new Set(params.planoCongelado?.claves ?? []);
  const todas = Object.keys(CAMPOS_A_MANO).flatMap((c) => clavesDe(params[c]).map((k) => `${c}:${k}`));
  return { total: todas.length, congeladas: todas.filter((k) => congeladas.has(k)).length, nuevas: todas.filter((k) => !congeladas.has(k)).length };
}

/** ¿Este cambio a mano es del plano congelado? */
export const esCongelado = (params, campo, clave) => (params.planoCongelado?.claves ?? []).includes(`${campo}:${clave}`);

/** Congela: la obra no cambia; lo hecho hasta hoy queda como "el plano del <fecha>". */
export function congelarPlano(params, fecha) {
  const claves = Object.keys(CAMPOS_A_MANO).flatMap((c) => clavesDe(params[c]).map((k) => `${c}:${k}`));
  return { ...params, planoCongelado: { fecha, claves } };
}

/** Vuelve a la estructura que calcula la app: sin nada hecho a mano (el avance de lo puesto en obra se queda). */
export function volverALaDeLaApp(params) {
  return { ...params, ...JSON.parse(JSON.stringify(CAMPOS_A_MANO)), planoCongelado: null };
}

/** Deja solo lo válido de lo congelado. */
export function normalizarPlanoCongelado(p) {
  if (!p || typeof p !== 'object' || !/^\d{4}-\d{2}-\d{2}$/.test(p.fecha ?? '') || !Array.isArray(p.claves)) return null;
  return { fecha: p.fecha, claves: p.claves.filter((k) => typeof k === 'string' && k.length <= 120).slice(0, 5000) };
}

/**
 * v1.136 (revisando los contramarcos de Leandro): las piezas de una abertura se llaman `ref:<id de la abertura>:…`
 * (jambas, dintel, travesaño de antepecho). Si la abertura se borró, lo hecho a mano sobre sus piezas (eliminadas,
 * editadas) quedaba guardado para siempre como "ya no existe en el modelo". Esto lo saca.
 * @returns { params, cuantas } los params sin esas piezas y cuántas se sacaron
 */
export function sinPiezasDeAberturasBorradas(params, aberturas) {
  const vivas = new Set((aberturas ?? []).map((op) => String(op.id)));
  const deUnaBorrada = (id) => { const m = /^ref:([^:]+):/.exec(id); return Boolean(m) && !vivas.has(m[1]); };
  const eliminadas = (params.piezasEliminadas ?? []).filter((id) => !deUnaBorrada(id));
  const editadas = Object.fromEntries(Object.entries(params.piezasEditadas ?? {}).filter(([id]) => !deUnaBorrada(id)));
  const cuantas = (params.piezasEliminadas ?? []).length - eliminadas.length
    + Object.keys(params.piezasEditadas ?? {}).length - Object.keys(editadas).length;
  return { params: cuantas ? { ...params, piezasEliminadas: eliminadas, piezasEditadas: editadas } : params, cuantas };
}
