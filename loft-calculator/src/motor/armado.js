// ==========================================================
// ARMADO EN OBRA (v1.83): qué fierros ya están puestos y con qué medida
// ----------------------------------------------------------
// Pedido de Leandro (23/11, ya empezó a construir): "necesito marcar qué
// fierros fueron ya instalados y confirmar medidas".
//
// Se guarda en params.avancePiezas, por id de pieza (el mismo del 3D y de
// la hoja de corte):
//   { [idPieza]: { instalada: true, verificada: true, medidaReal: 2.43 } }
//     instalada  = la pieza ya está puesta
//     verificada = se midió en obra y está bien
//     medidaReal = lo que midió en obra cuando NO coincidía (la pieza queda
//                  de esa medida: la aplica el motor al final de todo, después
//                  de las uniones; ver aplicarMedidasReales en estructura.js)
//
// Se marca tocando la pieza en el 3D, en la lista de Obra → Armado (por
// pared o zona, y por tipo) o de a grupos ("toda la pared A").
// ==========================================================

import { NOMBRE_TIPO_PIEZA } from './estructura.js';
import { LARGO_MINIMO_EDITADA } from './edicionPiezas.js';

/** v1.98: qué zonas del armado son cada parte de la obra (Obra → Partes), para el avance de un trabajo de esa parte. */
export const ZONAS_DE_PARTE = {
  piso: ['piso'], paredes: ['A', 'B', 'C', 'D'], entrepiso: ['entrepiso', 'piso2'], escalera: ['escalera'], techo: ['techo'],
  mesadas: ['mesada'], tabiques: ['tabique'],
};

/** Las zonas de la obra, en el orden de la lista (las paredes van con su nombre). */
const ZONAS = [
  ['A', 'Pared A'], ['B', 'Pared B'], ['C', 'Pared C'], ['D', 'Pared D'],
  ['piso', 'Piso (planta baja)'], ['entrepiso', 'Entrepiso'], ['piso2', 'Piso 2'], ['techo', 'Techo'],
  ['escalera', 'Escalera'], ['mesada', 'Mesadas'], ['tabique', 'Tabiques'],
];

/** Deja solo lo válido (los proyectos de antes: vacío). */
export function normalizarAvance(avance) {
  if (!avance || typeof avance !== 'object' || Array.isArray(avance)) return {};
  return Object.fromEntries(Object.entries(avance).slice(0, 5000)
    .filter(([id, v]) => typeof id === 'string' && id.length <= 80 && v && typeof v === 'object')
    .map(([id, v]) => [id, {
      ...(v.instalada === true ? { instalada: true } : {}),
      // v1.115: el día que se puso (solo con "puesta").
      ...(v.instalada === true && esFecha(v.fecha) ? { fecha: v.fecha } : {}),
      // v1.208 (Leandro: "no tengo fechas: debo poder marcar 'no recuerdo fecha'"): puesta sin día a propósito.
      ...(v.instalada === true && !esFecha(v.fecha) && v.sinFecha === true ? { sinFecha: true } : {}),
      ...(v.verificada === true ? { verificada: true } : {}),
      ...(Number.isFinite(v.medidaReal) && v.medidaReal > 0 && v.medidaReal <= 30 ? { medidaReal: v.medidaReal } : {}),
      // v1.114: dónde estaba la pieza (para encontrarla si cambia su id). Ver reubicarAvance.js.
      ...(dondeValido(v.donde) ? { donde: { tipo: v.donde.tipo, desde: v.donde.desde, hasta: v.donde.hasta } } : {}),
    }])
    .filter(([, v]) => v.instalada || v.verificada || v.medidaReal));
}

/** v1.208: lo que se guarda en vez del día cuando no te acordás. */
export const NO_RECUERDO = 'no-recuerdo';

/** v1.208: ¿a esta pieza puesta le falta el día? (las de "no recuerdo" no faltan: ya se contestó). */
export const faltaElDia = (a) => Boolean(a?.instalada && !a.fecha && !a.sinFecha);

/** v1.115: una fecha "aaaa-mm-dd". */
export const esFecha = (f) => typeof f === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(f) && !Number.isNaN(Date.parse(f));

/** v1.114: un `donde` guardado con una marca: { tipo, desde: [x,y,z], hasta: [x,y,z] }. */
function dondeValido(d) {
  const punto = (q) => Array.isArray(q) && q.length === 3 && q.every((x) => Number.isFinite(x) && Math.abs(x) < 1000);
  return Boolean(d && typeof d === 'object' && typeof d.tipo === 'string' && d.tipo.length <= 40 && punto(d.desde) && punto(d.hasta));
}

/**
 * Marca (o desmarca) un campo en varias piezas a la vez: una sola, un tipo, una pared entera.
 * @param campo 'instalada', 'verificada' o (v1.115) 'fecha'
 * @param valor true/false; con 'instalada', una fecha "aaaa-mm-dd" = puesta ese día (a las que ya tenían su día no se
 *              les cambia); con 'fecha', el día (y queda puesta) o null para sacarlo.
 *              v1.208: NO_RECUERDO en lugar del día = puesta sin día ("no recuerdo").
 */
export function marcarPiezas(avance, ids, campo, valor) {
  const nuevo = { ...avance };
  ids.forEach((id) => {
    const antes = nuevo[id] ?? {};
    if (campo === 'fecha') {
      const { fecha: _f, sinFecha: _s, ...sinFecha } = antes; // eslint-disable-line no-unused-vars
      nuevo[id] = esFecha(valor) ? { ...sinFecha, instalada: true, fecha: valor }
        : valor === NO_RECUERDO ? { ...sinFecha, instalada: true, sinFecha: true } : sinFecha;
      if (!(nuevo[id].instalada || nuevo[id].verificada || nuevo[id].medidaReal)) delete nuevo[id];
      return;
    }
    const { [campo]: _anterior, ...resto } = antes; // eslint-disable-line no-unused-vars
    if (campo === 'instalada' && !valor) { delete resto.fecha; delete resto.sinFecha; } // sin "puesta", no hay día
    const yaTeniaDia = antes.instalada && (antes.fecha || antes.sinFecha);
    const conFecha = campo === 'instalada' && esFecha(valor) && !yaTeniaDia ? { fecha: valor }
      : campo === 'instalada' && valor === NO_RECUERDO && !yaTeniaDia ? { sinFecha: true } : {};
    const pieza = valor ? { ...resto, [campo]: true, ...conFecha } : resto;
    // v1.114: una entrada con solo `donde` (sin nada marcado) se borra.
    if (pieza.instalada || pieza.verificada || pieza.medidaReal) nuevo[id] = pieza; else delete nuevo[id];
  });
  return nuevo;
}

/** De qué zona es una pieza (su pared, el piso, el techo…). */
export function zonaDePieza(p) {
  if (p.nivel === 'piso2') return p.grupos?.includes('mesada') ? 'mesada' : p.grupos?.includes('tabique') ? 'tabique' : 'piso2';
  const g = p.grupos ?? [];
  return ZONAS.map(([z]) => z).find((z) => g.includes(z)) ?? g[0] ?? 'otras';
}

/**
 * Las piezas para la lista de Obra → Armado: por zona (pared, piso, techo…) y dentro, por tipo (columnas, vigas…),
 * con cuántas están puestas y verificadas en cada grupo.
 * @param nombreZona (clave) => nombre para mostrar (las paredes con su nombre: "Frente (A)")
 */
export function gruposDeArmado(piezas, avance = {}, nombreZona = (z) => ZONAS.find(([c]) => c === z)?.[1] ?? z) {
  const porZona = new Map();
  piezas.forEach((p) => {
    const zona = zonaDePieza(p);
    if (!porZona.has(zona)) porZona.set(zona, new Map());
    const porTipo = porZona.get(zona);
    const tipo = NOMBRE_TIPO_PIEZA[p.tipo] ?? p.tipo;
    if (!porTipo.has(tipo)) porTipo.set(tipo, []);
    porTipo.get(tipo).push(p);
  });
  const contar = (lista) => ({
    total: lista.length,
    instaladas: lista.filter((p) => avance[p.id]?.instalada).length,
    verificadas: lista.filter((p) => avance[p.id]?.verificada).length,
  });
  const orden = (z) => { const i = ZONAS.findIndex(([c]) => c === z); return i < 0 ? 99 : i; };
  return [...porZona.entries()].sort((a, b) => orden(a[0]) - orden(b[0])).map(([zona, porTipo]) => {
    const tipos = [...porTipo.entries()].map(([nombre, lista]) => ({ nombre, piezas: lista, ...contar(lista) }));
    return { zona, nombre: nombreZona(zona), tipos, ...contar(tipos.flatMap((t) => t.piezas)) };
  });
}

/** Cuánto está armado: piezas, metros y %. */
export function resumenDeArmado(piezas, avance = {}) {
  const puestas = piezas.filter((p) => avance[p.id]?.instalada);
  const metros = (lista) => lista.reduce((a, p) => a + p.largo, 0);
  return {
    total: piezas.length,
    instaladas: puestas.length,
    verificadas: piezas.filter((p) => avance[p.id]?.verificada).length,
    porcentaje: piezas.length ? Math.round((puestas.length / piezas.length) * 100) : 0,
    metros: metros(piezas),
    metrosInstalados: metros(puestas),
  };
}

/**
 * v1.93: cuánto del HIERRO está puesto, en % de metros (sin la madera, las mesadas ni los tabiques de durlock, que
 * no los hace el herrero). Es el avance de un trabajo con "el avance sale del armado".
 */
export function porcentajeDeHierros(piezas, avance = {}, parte = null) {
  // v1.98 (Leandro: "el herrero ya realizó tareas y no se le ve en el avance de su obra"): si el trabajo es de una parte
  // (ej. "Piso (planta baja)"), el % es el de los fierros de esa parte.
  // v1.116: `parte` puede ser una lista (un trabajo de varias partes): se juntan sus zonas.
  const lista = (Array.isArray(parte) ? parte : [parte]).filter((x) => ZONAS_DE_PARTE[x]);
  const zonas = lista.length ? lista.flatMap((x) => ZONAS_DE_PARTE[x]) : null;
  const hierros = piezas.filter((p) => !p.madera && (zonas ? zonas.includes(zonaDePieza(p)) : !['mesada', 'tabique'].includes(zonaDePieza(p))));
  const total = hierros.reduce((a, p) => a + p.largo, 0);
  const puestos = hierros.filter((p) => avance[p.id]?.instalada).reduce((a, p) => a + p.largo, 0);
  return total > 0 ? Math.round((puestos / total) * 100) : 0;
}

/** v1.83: la medida real tiene que ser una pieza que se pueda fabricar (de 5 cm a 30 m). */
export function errorDeMedidaReal(medida) {
  if (!(Number.isFinite(medida) && medida >= LARGO_MINIMO_EDITADA)) return `Mínimo ${LARGO_MINIMO_EDITADA * 100} cm`;
  if (medida > 30) return 'Máximo 30 m';
  return null;
}

// ---------- v1.86: cruces y empalmes elegidos a mano ----------

/** Cómo se une una pieza donde se corta contra otra. */
export const FORMAS_DE_UNION = [['soldada', 'Soldada a tope'], ['cubrejunta', 'Con cubrejunta'], ['chapa', 'Con chapa (cartela)']];

/** Ids de las piezas que van "Enteras" (pasan de largo en sus cruces). */
export const normalizarEnteras = (lista) => (Array.isArray(lista)
  ? [...new Set(lista.filter((id) => typeof id === 'string' && id.length <= 80))].slice(0, 2000) : []);

/** { idPieza: 'cubrejunta' | 'chapa' } (soldada = la de siempre, no se guarda). */
export function normalizarUnionesPieza(u) {
  if (!u || typeof u !== 'object' || Array.isArray(u)) return {};
  return Object.fromEntries(Object.entries(u).slice(0, 2000)
    .filter(([id, v]) => id.length <= 80 && ['cubrejunta', 'chapa'].includes(v)));
}

/** { idPieza: { en: [m desde la punta], hecho } } los empalmes elegidos (o ya hechos en obra). */
export function normalizarEmpalmes(e) {
  if (!e || typeof e !== 'object' || Array.isArray(e)) return {};
  return Object.fromEntries(Object.entries(e).slice(0, 2000)
    .map(([id, v]) => [id, {
      en: (Array.isArray(v?.en) ? v.en : []).filter((x) => Number.isFinite(x) && x > 0 && x < 30).slice(0, 10),
      ...(v?.hecho === true ? { hecho: true } : {}),
    }])
    .filter(([id, v]) => id.length <= 80 && v.en.length > 0));
}

/**
 * Cuántas uniones con cubrejunta y con chapa hay (una por cada cruce donde se corta una pieza que se une así).
 * v1.88: la unión elegida en un cruce (crucesElegidos[clave].union) manda sobre la de la pieza.
 */
export function unionesConMaterial(piezas, unionesPieza = {}, crucesElegidos = {}) {
  const cuenta = { cubrejunta: 0, chapa: 0 };
  piezas.forEach((p) => {
    const dePieza = unionesPieza[String(p.id).split('~')[0]];
    if (Array.isArray(p.cortesCon) && p.cortesCon.length) {
      p.cortesCon.forEach((clave) => {
        const forma = crucesElegidos[clave]?.union ?? dePieza;
        if (forma) cuenta[forma] += 1;
      });
    } else if (dePieza && p.cortesEnCruces > 0) cuenta[dePieza] += p.cortesEnCruces;
  });
  return cuenta;
}

/**
 * v1.115 (Leandro: "seleccionar las piezas y elegir el día que fueron instaladas"): cuánto se puso cada día.
 * @returns [{ fecha | null, piezas, metros }] del día más nuevo al más viejo; null = puestas sin día cargado.
 */
export function instaladasPorDia(piezas, avance = {}) {
  const porDia = new Map();
  piezas.forEach((p) => {
    const a = avance[p.id];
    if (!a?.instalada) return;
    const dia = a.fecha ?? (a.sinFecha ? NO_RECUERDO : null); // v1.208
    const d = porDia.get(dia) ?? { fecha: dia, piezas: 0, metros: 0 };
    d.piezas += 1;
    d.metros += p.largo;
    porDia.set(dia, d);
  });
  return [...porDia.values()].map((d) => ({ ...d, metros: Math.round(d.metros * 100) / 100 }))
    .sort((a, b) => {
      // v1.208: las de un día primero (la más nueva arriba), después "no recuerdo" y al final las sin día.
      const orden = (d) => (d.fecha === null ? 2 : d.fecha === NO_RECUERDO ? 1 : 0);
      return orden(a) - orden(b) || (orden(a) === 0 ? b.fecha.localeCompare(a.fecha) : 0);
    });
}
