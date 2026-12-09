/**
 * v1.146 (Leandro: "tampoco puedo registrar que instalé aberturas, también debo poder ingresar cuando llevé muebles e
 * instalé sanitarios, y demás").
 *
 * El avance de lo que NO es un fierro: aberturas, muebles, electrodomésticos, sanitarios (los del baño), mesadas y
 * tabiques. Se guarda aparte del avance de las piezas (params.avanceObra), por clave:
 *   'abertura:<id>', 'mueble:<id>', 'mesada:<id>', 'tabique:<id>'  →  { instalada: true, fecha: 'aaaa-mm-dd' }
 * Así no se mezcla con las marcas de los fierros (que se reubican cuando cambia una pieza).
 */
import { TIPOS_MUEBLE } from './interiores.js';
import { esFecha } from './armado.js';

export const GRUPOS_OBRA = [
  ['aberturas', 'Aberturas'], ['sanitarios', 'Sanitarios (baño)'], ['electro', 'Electrodomésticos'],
  ['muebles', 'Muebles'], ['mesadas', 'Mesadas'], ['tabiques', 'Tabiques'],
];

/** Deja solo lo válido (los proyectos de antes: vacío). */
export function normalizarAvanceObra(a) {
  if (!a || typeof a !== 'object' || Array.isArray(a)) return {};
  return Object.fromEntries(Object.entries(a).slice(0, 2000)
    .filter(([k, v]) => typeof k === 'string' && /^(abertura|mueble|mesada|tabique):[\w.-]{1,40}$/.test(k) && v?.instalada === true)
    .map(([k, v]) => [k, { instalada: true, ...(esFecha(v.fecha) ? { fecha: v.fecha } : {}) }]));
}

const nombreAbertura = (op, i) => `${op.tipo === 'puerta' ? 'Puerta' : 'Ventana'} ${op.etiqueta?.trim() || `#${i + 1}`} · ${op.ancho.toFixed(2).replace('.', ',')} × ${op.alto.toFixed(2).replace('.', ',')} m${op.futura ? ' (a futuro)' : ''}`;

/**
 * Todo lo que se puede marcar puesto, con su grupo y si ya está.
 * @returns [{ clave, grupo, nombre, lado?, instalada, fecha }]
 */
export function elementosDeObra(params, aberturas = []) {
  const avance = params.avanceObra ?? {};
  const con = (clave, grupo, nombre, extra = {}) => ({ clave, grupo, nombre, instalada: Boolean(avance[clave]?.instalada), fecha: avance[clave]?.fecha ?? null, ...extra });
  return [
    ...aberturas.map((op, i) => con(`abertura:${op.id}`, 'aberturas', nombreAbertura(op, i), { lado: op.lado, futura: Boolean(op.futura) })),
    ...(params.muebles ?? []).map((m) => {
      const g = TIPOS_MUEBLE[m.tipo]?.grupo;
      return con(`mueble:${m.id}`, g === 'bano' ? 'sanitarios' : g === 'electro' ? 'electro' : 'muebles', m.nombre?.trim() || TIPOS_MUEBLE[m.tipo]?.nombre || 'Mueble');
    }),
    ...(params.mesadas ?? []).map((m) => con(`mesada:${m.id}`, 'mesadas', m.nombre?.trim() || `Mesada ${m.id}`)),
    ...(params.tabiques ?? []).map((t) => con(`tabique:${t.id}`, 'tabiques', t.nombre?.trim() || `Tabique ${t.id}`)),
  ];
}

/**
 * Marca o desmarca (con el día; si no se dice, hoy).
 * @returns el avanceObra nuevo
 */
export function marcarEnObra(avance, claves, instalada, fecha) {
  const nuevo = { ...(avance ?? {}) };
  claves.forEach((k) => {
    if (instalada) nuevo[k] = { instalada: true, fecha: esFecha(fecha) ? fecha : nuevo[k]?.fecha ?? null };
    else delete nuevo[k];
  });
  return normalizarAvanceObra(nuevo);
}

/** Cuántos puestos de cuántos, por grupo (los grupos vacíos no aparecen). */
export function resumenAvanceObra(elementos) {
  return GRUPOS_OBRA.map(([clave, nombre]) => {
    const de = elementos.filter((e) => e.grupo === clave);
    return { clave, nombre, total: de.length, puestos: de.filter((e) => e.instalada).length };
  }).filter((g) => g.total > 0);
}
