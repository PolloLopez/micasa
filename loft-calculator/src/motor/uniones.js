// ==========================================================
// UNIONES (v1.33, elegibles desde v1.34): qué pieza queda entera y cuál se
// corta en cada cruce
// ----------------------------------------------------------
// En el taller se arma una RED: en cada cruce una pieza sigue entera y la
// otra se corta contra sus caras (soldada o atornillada desde adentro).
//
// Cada cruce es de uno de estos tres tipos (por geometría):
//   X  las dos pasan de largo (una faja por una columna del medio):
//      la que pierde queda partida en dos.
//   T  una termina contra la otra (la columna contra la solera): la que
//      termina se corta contra la cara de la otra... salvo en los pares que
//      se pueden invertir (soleras/columnas, bordes/tirantes, dintel/jamba de
//      cada abertura): si la que termina es la que "queda entera", sigue hasta
//      la cara de afuera y la otra se corta en tramos.
//   L  las dos terminan (una esquina): la entera llega hasta la cara de afuera
//      de la otra; la otra se corta contra ella.
// A la que se corta se le descuenta la mitad de la medida del perfil entero
// (más la luz para soldar, si se cargó). La entera se alarga la mitad del otro.
//
// Qué queda entera se elige por obra (params.uniones.enteras, decisión de
// Leandro 27/10) y el marco por abertura (abertura.marcoEntero):
//   soleras ↔ columnas · columnas ↔ fajas · montantes ↔ fajas · bordes ↔ tirantes
//   jambas ↔ dintel y alféizar (cada abertura).
// No entran (siguen como antes): techo (las correas van APOYADAS sobre las
// vigas), riostras, escalera, columnas del entrepiso, viga de apoyo, piezas
// agregadas a mano.
//
// La "medida vista" del perfil es la que queda en el plano de la red: el ala
// (b) de un perfil C/U, el lado de un caño cuadrado y el ancho (b) de un caño
// rectangular (el alto "a" va hacia el espesor de la pared o parado en el piso).
// ==========================================================

import { claveCruce } from './crucesElegidos.js';
import { INSUMO } from './constantes.js';
import { INSUMO_DE_TIPO } from './piezasAgregadas.js';
import { seccionDesdePerfil } from './canos.js';

/** Qué queda entera en cada par (el valor de fábrica es el primero de cada lista). */
export const OPCIONES_ENTERAS = {
  solerasColumnas: ['soleras', 'columnas'],
  columnasFajas: ['columnas', 'fajas'],
  montantesFajas: ['montantes', 'fajas'],
  bordesTirantes: ['bordes', 'tirantes'],
  // v1.68: el piso 2 elige el suyo (antes uno para los dos pisos).
  bordesTirantes2: ['bordes', 'tirantes'],
  // v1.35: tirantes y transversales del piso: en el mismo plano (uno entero) o tirantes apoyados encima.
  tirantesTransversales: ['tirantes', 'transversales', 'apoyados'],
  // v1.43.1: el piso 2 se arma aparte (ej. planta baja todo perfil C en el mismo plano y el altillo con tirantes de madera apoyados).
  tirantesTransversales2: ['tirantes', 'transversales', 'apoyados'],
  // v1.60 (pedido de Leandro): el techo también se elige: correas apoyadas sobre las vigas (como siempre) o en el
  // mismo plano, con las vigas enteras o las correas enteras.
  vigasCorreas: ['apoyadas', 'vigas', 'correas'],
};

/**
 * v1.60: a qué altura van los perfiles de adentro de cada nivel. 'ras' = la cara de arriba al ras del borde (en el
 * techo, de las vigas): el OSB o el panel apoya parejo. 'eje' = eje con eje (como antes de v1.60: si el borde es más
 * alto, el tirante queda más abajo).
 */
export const ALTURAS_NIVEL = [['ras', 'Arriba al ras del borde'], ['eje', 'Eje con eje (centrados)']];
export const RAS_INICIAL = { piso: 'ras', piso2: 'ras', techo: 'ras' };
export const ENTERAS_INICIALES = Object.fromEntries(Object.entries(OPCIONES_ENTERAS).map(([k, v]) => [k, v[0]]));
export const UNIONES_INICIALES = { modo: 'red', luz: 0, cuidarEstructurales: true, enteras: { ...ENTERAS_INICIALES }, ras: { ...RAS_INICIAL } }; // 'eje' = eje a eje (como antes)
export const MARCOS_ABERTURA = ['jambas', 'dintel'];

/** v1.35: textos de las 3 formas de armar tirantes y transversales (tarjetas Pisos y Uniones). */
const FORMAS_PISO = [
  ['tirantes', 'Tirantes enteros, transversales entre ellos'],
  ['transversales', 'Transversales enteros, tirantes cortados'],
  ['apoyados', 'Tirantes apoyados sobre los transversales'],
];
export const OPCIONES_PISO = [
  ['tirantesTransversales', 'Tirantes y transversales (planta baja)', FORMAS_PISO],
  ['tirantesTransversales2', 'Tirantes y transversales (piso 2)', FORMAS_PISO],
];
/** v1.60: las formas del techo (tarjeta Techo y Uniones). */
export const FORMAS_TECHO = [
  ['apoyadas', 'Correas apoyadas sobre las vigas'],
  ['vigas', 'Mismo plano: vigas enteras, correas entre ellas'],
  ['correas', 'Mismo plano: correas enteras, vigas cortadas'],
]; // qué queda entero en el marco de una abertura

/** v1.43.1: alto de un tirante de madera para apoyarlo sobre los transversales (5" ≈ 12,7 cm). */
const ALTO_TIRANTE_MADERA = 0.127;
const TOLERANCIA = 0.015; // 1,5 cm: dos ejes a menos de eso se tocan
const LARGO_MINIMO = 0.05; // tramos de menos de 5 cm no se fabrican

/** Qué tipos participan en cada "red" (paredes, piso de planta baja, piso 2). */
const REDES = {
  pared: ['marco-piso', 'solera', 'columna', 'jamba', 'dintel', 'alfeizar', 'montante', 'montante-dintel', 'montante-antepecho', 'horizontal', 'travesano'],
  piso: ['marco-piso', 'piso', 'transv-piso'],
  piso2: ['marco-piso2', 'viga-cierre', 'piso2', 'transv-piso2'],
  techo: ['borde-techo', 'viga-techo', 'correa-techo'], // v1.60: solo en el mismo plano (apoyadas no se cortan)
};
const PERIMETRALES = ['marco-piso', 'solera', 'marco-piso2'];
const MONTANTES = ['montante', 'montante-dintel', 'montante-antepecho'];

// ---------- Vectores ----------
const resta = (a, b) => a.map((v, i) => v - b[i]);
const suma = (a, b) => a.map((v, i) => v + b[i]);
const por = (a, k) => a.map((v) => v * k);
const punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const largoDe = (a) => Math.hypot(...a);

/** Id de la abertura de una pieza de su marco ("ref:3:dintel" -> 3), o null. */
const aberturaDe = (p) => (p.id.startsWith('ref:') ? Number(p.id.split(':')[1]) : null);

/**
 * Rango de una pieza en una red (null si no participa). Menor = queda entera.
 * @param ctx { ejeLargo, enteras, marcos: Map(idAbertura -> 'jambas'|'dintel') }
 */
function rangoEn(red, p, ctx) {
  if (!REDES[red].includes(p.tipo)) return null;
  const { enteras } = ctx;
  if (PERIMETRALES.includes(p.tipo)) {
    // Marcos y bordes: los lados largos quedan enteros (0), los cortos van entre ellos (1).
    const d = resta(p.hasta, p.desde);
    const vaEnX = Math.abs(d[0]) >= Math.abs(d[2]);
    return (ctx.ejeLargo === 'x') === vaEnX ? 0 : 1;
  }
  if (p.tipo === 'viga-cierre') return 1;
  // v1.60: techo en el mismo plano: lo entero gana; apoyadas, no se tocan (van una arriba de la otra).
  if (p.tipo === 'viga-techo' || p.tipo === 'correa-techo' || p.tipo === 'borde-techo') {
    if (enteras.vigasCorreas === 'apoyadas') return null;
    if (p.sobreMarco) return null; // v1.118: correas apoyadas encima del marco: no se cruzan en el plano
    // v1.61: el marco perimetral queda entero y lo de adentro termina contra él; en sus esquinas, los bordes que van
    // como las correas (ids "correa-techo:…") quedan enteros y las puntas van entre ellos.
    if (p.tipo === 'borde-techo') return p.id.startsWith('correa-techo') ? -2 : -1;
    return (p.tipo === 'viga-techo') === (enteras.vigasCorreas === 'vigas') ? 0 : 1;
  }
  // Pisos: tirantes entre bordes, o enteros con los bordes cortados entre ellos.
  // v1.35: con los tirantes APOYADOS sobre los transversales no se cruzan con nada (van en otro nivel).
  // v1.43.1: cada piso con su forma (planta baja: tirantesTransversales; piso 2: tirantesTransversales2).
  const forma = p.tipo === 'piso2' || p.tipo === 'transv-piso2' ? enteras.tirantesTransversales2 : enteras.tirantesTransversales;
  if (p.tipo === 'piso' || p.tipo === 'piso2') {
    if (forma === 'apoyados') return null;
    const bordes = p.tipo === 'piso2' ? enteras.bordesTirantes2 : enteras.bordesTirantes; // v1.68: por piso
    return bordes === 'tirantes' ? -1 : 2;
  }
  // Transversales: entre tirantes (3) o enteros de borde a borde (1.5: cortan a los tirantes, no a los bordes).
  if (p.tipo === 'transv-piso' || p.tipo === 'transv-piso2') return forma === 'tirantes' ? 3 : 1.5;
  // Paredes.
  const C = enteras.solerasColumnas === 'columnas' ? -1 : 2; // columnas y jambas
  const F = enteras.columnasFajas === 'fajas' ? C - 0.5 : 5; // fajas
  const M = enteras.montantesFajas === 'montantes' ? F - 0.25 : F + 1; // montantes
  if (p.tipo === 'columna' || p.tipo === 'jamba') return C;
  if (p.tipo === 'dintel' || p.tipo === 'alfeizar') return ctx.marcos.get(aberturaDe(p)) === 'dintel' ? C - 0.1 : 3;
  if (MONTANTES.includes(p.tipo)) return M;
  if (p.tipo === 'horizontal') return F;
  return 6; // travesaños: siempre entre lo que los rodea
}

/** 'gana' si `p` queda entera frente a `q`, 'pierde' si al revés, null si no se tocan en ninguna red. */
function relacion(p, q, ctx) {
  // v1.86 (Leandro: "debo poder seleccionar cuáles son enteras"): una pieza marcada "Entera" gana sus cruces (dentro de
  // su red); si las dos están marcadas, decide la regla de su tipo.
  const enteraP = ctx.piezasEnteras?.has(baseDe(p.id));
  const enteraQ = ctx.piezasEnteras?.has(baseDe(q.id));
  for (const red of Object.keys(REDES)) {
    const rp = rangoEn(red, p, ctx);
    const rq = rangoEn(red, q, ctx);
    if (rp === null || rq === null) continue;
    if (enteraP !== enteraQ) return enteraP ? 'gana' : 'pierde';
    if (rp === rq) continue;
    return rp < rq ? 'gana' : 'pierde';
  }
  return null;
}

/** El id de la pieza entera ("piso:3~2" es el tramo 2 de "piso:3"). */
const baseDe = (id) => String(id).split('~')[0];

/** v1.86: ¿la pieza o la otra se marcaron "Entera" a mano? (así un par que no se invierte solo, se invierte). */
const marcadaEntera = (p, q, ctx) => Boolean(ctx.piezasEnteras?.has(baseDe(p.id)) !== ctx.piezasEnteras?.has(baseDe(q.id)));

/** ¿Es un par que se puede invertir en una T? (la que termina puede quedar entera y cortar a la otra) */
function parInvertible(p, q) {
  const par = (a, b) => (a.includes(p.tipo) && b.includes(q.tipo)) || (a.includes(q.tipo) && b.includes(p.tipo));
  if (par(['marco-piso', 'solera'], ['columna', 'jamba'])) return true;
  if (par(['marco-piso', 'marco-piso2', 'viga-cierre'], ['piso', 'piso2'])) return true;
  return par(['dintel', 'alfeizar'], ['jamba']) && aberturaDe(p) === aberturaDe(q);
}

/**
 * Medida vista (m) del perfil de una pieza, sacada de la lista de perfiles.
 * @param catalogo el catálogo (usos con `perfilId` + lista de perfiles `categoria: 'hierro'`)
 */
export function medidaVista(p, catalogo) {
  const deLista = (id) => catalogo.find((i) => i.categoria === 'hierro' && i.id === id);
  let perfil = p.perfilPared ? deLista(p.perfilPared) : null;
  let texto = null;
  if (!perfil) {
    const idUso = p.insumo ?? (p.esquina ? INSUMO.COLUMNA_ESQUINA : INSUMO_DE_TIPO[p.tipo]);
    const uso = catalogo.find((i) => i.id === idUso);
    perfil = uso?.perfilId ? deLista(uso.perfilId) : null;
    texto = uso?.perfil ?? null;
  }
  if (perfil && perfil.tipo !== 'otro') {
    // v1.188: los macizos y el de construcción, su diámetro o lado; el cajón de dos C, dos alas.
    // v1.219: un C PARADO (columna, sostén, jamba) puesto de costado muestra su alma (a, 8 cm) a lo ancho de la pared.
    const mm = ['cuadrado', 'redondo', 'macizoRedondo', 'macizoCuadrado', 'construccion'].includes(perfil.tipo) ? perfil.a
      : perfil.tipo === 'cajon' ? 2 * (perfil.b || perfil.a)
        : esParada(p) && vaDeCostado(p, perfil) ? perfil.a : (perfil.b || perfil.a);
    if (mm > 0) return mm / 1000;
  }
  return seccionDesdePerfil(texto) ?? 0.05; // sin datos: 5 cm (un perfil chico)
}

/**
 * v1.112 (Leandro: "me corta algunos estructurales al cruzar un perfil y queda cortado, genera que se rompa la
 * estructura"): una pieza es ESTRUCTURAL si es una columna o va en caño (cuadrado, rectangular o redondo).
 * Una estructural que PASA por un cruce no se corta para que pase una que no lo es (ver ajustarPieza).
 */
export function esEstructural(p, catalogo = []) {
  if (!p) return false;
  if (p.tipo === 'columna') return true;
  const deLista = (id) => catalogo.find((i) => i.categoria === 'hierro' && i.id === id);
  let perfil = p.perfilPared ? deLista(p.perfilPared) : null;
  if (!perfil) {
    const idUso = p.insumo ?? (p.esquina ? INSUMO.COLUMNA_ESQUINA : INSUMO_DE_TIPO[p.tipo]);
    const uso = catalogo.find((i) => i.id === idUso);
    perfil = uso?.perfilId ? deLista(uso.perfilId) : null;
    if (!perfil) return /caño/i.test(uso?.perfil ?? uso?.nombre ?? '');
  }
  return ['cuadrado', 'rectangular', 'redondo', 'cajon'].includes(perfil.tipo); // v1.188: el cajón de dos C es un caño
}

/** ¿Se cuidaría `p` frente a `q`? (p estructural, q no, y p pasa de largo por el cruce: no termina ahí). */
export function protegidaFrente(p, q, pTermina, catalogo) {
  return !pTermina && esEstructural(p, catalogo) && !esEstructural(q, catalogo);
}

/** Alto (m) del perfil de una pieza: la "a" (alto del C, del caño rectangular, lado del cuadrado). */
/**
 * v1.212 (Leandro: "los horizontales como Horizontal (faja) · Perfil C 80x40 van de costado, por lo que ocupan 4 cm
 * de alto y los 8 cm de ancho. En todos"): una faja de pared hecha con un perfil C va acostada de costado: el lado
 * chico (b, 40 mm) para arriba y el grande (a, 80 mm) hacia adentro de la pared.
 */
export function vaDeCostado(p, perfil) {
  if (!p || !(perfil?.tipo === 'c' && perfil.a > 0 && perfil.b > 0 && perfil.a !== perfil.b)) return false;
  // La elegida a mano manda; si no, las fajas (acostadas) de costado y lo demás parado.
  if (typeof p.deCostado === 'boolean') return p.deCostado;
  return p.tipo === 'horizontal' && !esParada(p);
}

/**
 * ¿Va parada (vertical o casi)? v1.219 (Leandro: "en el sostén vertical de Perfil C no puedo cambiar de costado -
 * parado"): en una parada, "de costado" es con el alma (la cara lisa, 8 cm) a lo ancho de la pared y 4 cm de fondo;
 * "parado", 4 cm a lo ancho y 8 de fondo.
 */
export function esParada(p) {
  if (!p?.desde || !p?.hasta) return false;
  const L = Math.hypot(...[0, 1, 2].map((i) => p.hasta[i] - p.desde[i]));
  return L > 0 && Math.abs(p.hasta[1] - p.desde[1]) > 0.7 * L;
}

/** v1.212: ¿se puede elegir si va de costado? (cualquier perfil C; v1.219: también los parados) */
export function puedeIrDeCostado(p, catalogo) {
  const perfil = perfilDeListaDePieza(p, catalogo);
  return Boolean(perfil?.tipo === 'c' && perfil.a > 0 && perfil.b > 0 && perfil.a !== perfil.b);
}

/** El perfil de la lista que usa la pieza (el elegido en ella o en su pared, o el de su uso). */
export function perfilDeListaDePieza(p, catalogo) {
  const deLista = (id) => catalogo.find((i) => i.categoria === 'hierro' && i.id === id);
  if (p.perfilPared) return deLista(p.perfilPared) ?? null;
  const idUso = p.insumo ?? (p.esquina ? INSUMO.COLUMNA_ESQUINA : INSUMO_DE_TIPO[p.tipo]);
  const uso = catalogo.find((i) => i.id === idUso);
  return uso?.perfilId ? deLista(uso.perfilId) ?? null : null;
}

export function medidaAlto(p, catalogo) {
  if (p.madera) return ALTO_TIRANTE_MADERA; // v1.43.1: tirante de madera (no es un perfil de la lista)
  const deLista = (id) => catalogo.find((i) => i.categoria === 'hierro' && i.id === id);
  const uso = catalogo.find((i) => i.id === (p.insumo ?? INSUMO_DE_TIPO[p.tipo]));
  const perfil = p.perfilPared ? deLista(p.perfilPared) : (uso?.perfilId ? deLista(uso.perfilId) : null);
  if (vaDeCostado(p, perfil)) return perfil.b / 1000; // v1.212: la faja de C, de costado: 4 cm de alto
  if (perfil && perfil.tipo !== 'otro' && perfil.a > 0) return perfil.a / 1000;
  return seccionDesdePerfil(uso?.perfil) ?? 0.08;
}

/**
 * v1.35: tirantes APOYADOS sobre los transversales. Suben (eje a eje) la mitad del transversal más la mitad
 * del tirante y, con la red, llegan hasta la cara de afuera de los bordes (apoyan también sobre ellos).
 */
function apoyarTirantes(e, catalogo, conRed, niveles = ['piso', 'piso2']) {
  const subir = (nivel) => (p) => {
    const sube = (medidaAlto({ tipo: `transv-${nivel}` }, catalogo) + medidaAlto(p, catalogo)) / 2;
    let desde = [p.desde[0], p.desde[1] + sube, p.desde[2]];
    let hasta = [p.hasta[0], p.hasta[1] + sube, p.hasta[2]];
    let { largo } = p;
    if (conRed) {
      const mitadBorde = medidaVista({ tipo: nivel === 'piso2' ? 'marco-piso2' : 'marco-piso' }, catalogo) / 2;
      const u = por(resta(hasta, desde), 1 / largoDe(resta(hasta, desde)));
      desde = suma(desde, por(u, -mitadBorde));
      hasta = suma(hasta, por(u, mitadBorde));
      largo = Number((largo + 2 * mitadBorde).toFixed(4));
    }
    return { ...p, desde, hasta, largo, largoEje: p.largoEje ?? p.largo, apoyado: true };
  };
  return {
    ...e,
    piso: niveles.includes('piso') ? { ...e.piso, tirantes: e.piso.tirantes.map(subir('piso')) } : e.piso,
    piso2: niveles.includes('piso2') ? { ...e.piso2, tirantes: e.piso2.tirantes.map(subir('piso2')) } : e.piso2,
  };
}

/**
 * Dónde se cruzan los ejes de p y q: t sobre p, s sobre q (o null si no se tocan o son casi paralelas).
 * v1.111: se exporta (cruces de las agregadas) y la tolerancia se puede pasar.
 */
export function cruce(p, q, tolerancia = TOLERANCIA) {
  const lp = largoDe(resta(p.hasta, p.desde));
  const lq = largoDe(resta(q.hasta, q.desde));
  if (lp < 1e-9 || lq < 1e-9) return null;
  const u = por(resta(p.hasta, p.desde), 1 / lp);
  const w = por(resta(q.hasta, q.desde), 1 / lq);
  const c = punto(u, w);
  if (Math.abs(c) > 0.2) return null; // casi paralelas: no es un cruce
  const r = resta(p.desde, q.desde);
  const d = punto(u, r);
  const e = punto(w, r);
  const den = 1 - c * c;
  const t = (c * e - d) / den; // sobre p
  const s = (e - c * d) / den; // sobre q
  const distancia = largoDe(resta(suma(p.desde, por(u, t)), suma(q.desde, por(w, s))));
  if (distancia > tolerancia) return null;
  return { t, s, lp, lq, u, distancia };
}

/**
 * Ajusta una pieza contra las demás: la alarga donde queda entera y le saca lo que ocupa la otra donde
 * pierde. Devuelve los tramos que quedan (1 o más, o ninguno).
 */
function ajustarPieza(p, otras, catalogo, ctx) {
  const hp = medidaVista(p, catalogo) / 2;
  const lp = largoDe(resta(p.hasta, p.desde));
  const u = lp > 1e-9 ? por(resta(p.hasta, p.desde), 1 / lp) : [0, 0, 0];
  let alargarInicio = 0;
  let alargarFin = 0;
  const sacar = [];
  const cortesCon = []; // v1.88: contra cuál se cortó (para la unión elegida en cada cruce)
  otras.forEach((q) => {
    const regla = relacion(p, q, ctx);
    if (!regla) return;
    const x = cruce(p, q);
    if (!x) return;
    const hq = medidaVista(q, catalogo) / 2;
    if (x.s < -hp - TOLERANCIA || x.s > x.lq + hp + TOLERANCIA) return; // el cruce cae fuera de q
    if (x.t < -hq - TOLERANCIA || x.t > lp + hq + TOLERANCIA) return; // el cruce cae fuera de p
    // v1.88 (Leandro: "dónde se une y dónde no, en cada cruce"): lo elegido en ESTE cruce manda sobre la regla.
    const clave = claveCruce(p.id, q.id);
    const elegido = ctx.cruces?.[clave];
    const forzado = elegido?.forma === 'corta';
    const rel = forzado ? (elegido.entera === baseDe(p.id) ? 'gana' : 'pierde') : regla;
    const invierte = forzado || parInvertible(p, q) || marcadaEntera(p, q, ctx);
    const anotar = (resultado) => ctx.registro?.(p, q, x.t, resultado, clave);
    if (elegido?.forma === 'debajo') { anotar(elegido.abajo === baseDe(p.id) ? 'debajo' : 'arriba'); return; } // no se tocan
    // v1.110 (Leandro: "o se une a la mitad del otro perfil que cruza"): las dos llegan al eje de la otra, sin ajustes.
    if (elegido?.forma === 'eje') { anotar('mitad'); return; }
    const pEnInicio = x.t <= hq + TOLERANCIA;
    const pEnFin = x.t >= lp - hq - TOLERANCIA;
    const pTermina = pEnInicio || pEnFin;
    const qTermina = x.s <= hp + TOLERANCIA || x.s >= x.lq - hp - TOLERANCIA;
    // v1.112: una estructural que pasa de largo no se corta por una que no lo es (manda sobre la regla y lo elegido):
    // si p es la estructural, queda entera; si es q, p se corta contra ella.
    if (ctx.cuidarEstructurales && protegidaFrente(p, q, pTermina, catalogo)) { anotar('entera'); return; }
    const qProtegida = ctx.cuidarEstructurales && protegidaFrente(q, p, qTermina, catalogo);
    const quitar = () => { sacar.push([x.t - hq - ctx.luz, x.t + hq + ctx.luz]); cortesCon.push(clave); anotar('se corta'); };
    const alargar = () => {
      // Hasta la cara de afuera de q: desde donde está el cruce, la mitad de q.
      if (pEnInicio) alargarInicio = Math.max(alargarInicio, hq - x.t);
      else alargarFin = Math.max(alargarFin, x.t + hq - lp);
      anotar('entera');
    };
    if (qProtegida) { quitar(); return; }
    if (pTermina && qTermina) { // L: esquina
      if (rel === 'gana') alargar(); else quitar();
    } else if (pTermina) { // T: p termina contra q
      if (rel === 'gana' && invierte) alargar(); else quitar();
    } else if (qTermina) { // T: q termina contra p (p pasa de largo)
      if (rel === 'pierde' && invierte) quitar(); else anotar('entera');
    } else if (rel === 'pierde') { // X: las dos pasan
      quitar();
    } else anotar('entera');
  });
  if (sacar.length === 0 && alargarInicio <= 1e-9 && alargarFin <= 1e-9) return [p];
  // Lo que queda de [-alargarInicio, lp + alargarFin] sacando cada intervalo.
  const inicio = -alargarInicio;
  const fin = lp + alargarFin;
  sacar.sort((a, b) => a[0] - b[0]);
  const tramos = [];
  let desde = inicio;
  sacar.forEach(([a, b]) => {
    if (a > desde) tramos.push([desde, Math.min(a, fin)]);
    desde = Math.max(desde, b);
  });
  if (desde < fin) tramos.push([desde, fin]);
  const utiles = tramos.filter(([a, b]) => b - a >= LARGO_MINIMO);
  return utiles.map(([a, b], i) => ({
    ...p,
    // v1.86: cuántas veces se cortó contra otra (las uniones); v1.88: y en qué cruces (la unión elegida en cada uno).
    ...(i === 0 ? { cortesEnCruces: sacar.length, cortesCon } : {}),
    id: utiles.length === 1 ? p.id : `${p.id}~${i + 1}`,
    desde: suma(p.desde, por(u, a)),
    hasta: suma(p.desde, por(u, b)),
    largo: Number((b - a).toFixed(4)),
    largoEje: p.largoEje ?? p.largo, // el largo de antes (eje a eje), para mostrar la diferencia
    // v1.131: la pieza antes de cortarla en los cruces (para arrastrar una punta en el 3D y que quede donde se soltó).
    ejeAntes: p.ejeAntes ?? { desde: p.desde, hasta: p.hasta },
  }));
}

/** Las listas de la estructura que entran en las redes (el resto queda igual). */
const LISTAS = [
  ['columnas'], ['refuerzosAberturas'], ['montantes'], ['marcos'], ['correas'],
  ['piso', 'tirantes'], ['piso', 'transversales'], ['piso2', 'tirantes'], ['piso2', 'transversales'],
  ['techo', 'vigas'], ['techo', 'correas'], ['techo', 'bordes'], // v1.60 (v1.61: + el marco perimetral)
];

/**
 * v1.60: sube o baja los perfiles de adentro para que su cara de arriba quede al ras del borde (en el techo, de las
 * vigas). Con los tirantes apoyados, los transversales quedan al ras y los tirantes arriba de ellos.
 * Solo mueve las piezas en altura: los largos (y el presupuesto) no cambian.
 */
function enrasar(e, catalogo, config) {
  const mover = (p, dy) => (Math.abs(dy) < 1e-6 ? p : { ...p, desde: [p.desde[0], p.desde[1] + dy, p.desde[2]], hasta: [p.hasta[0], p.hasta[1] + dy, p.hasta[2]] });
  const nueva = { ...e };
  ['piso', 'piso2'].forEach((nivel) => {
    if (config.ras[nivel] !== 'ras' || !e[nivel]) return;
    const bordes = (e.marcos ?? []).filter((p) => p.tipo === (nivel === 'piso2' ? 'marco-piso2' : 'marco-piso'));
    if (bordes.length === 0) return;
    const altoBorde = Math.max(...bordes.map((p) => medidaAlto(p, catalogo)));
    const altoTransversal = medidaAlto({ tipo: `transv-${nivel}` }, catalogo);
    nueva[nivel] = {
      ...e[nivel],
      transversales: e[nivel].transversales.map((p) => mover(p, (altoBorde - medidaAlto(p, catalogo)) / 2)),
      tirantes: e[nivel].tirantes.map((p) => mover(p, (altoBorde - (p.apoyado ? altoTransversal : medidaAlto(p, catalogo))) / 2)),
    };
  });
  if (config.ras.techo === 'ras' && config.enteras.vigasCorreas !== 'apoyadas' && e.techo) {
    const altoViga = medidaAlto({ tipo: 'viga-techo' }, catalogo);
    const alRas = (p) => mover(p, (altoViga - medidaAlto(p, catalogo)) / 2);
    nueva.techo = { ...e.techo, correas: e.techo.correas.map(alRas), bordes: (e.techo.bordes ?? []).map(alRas) }; // v1.61: + el marco
  }
  return nueva;
}

/**
 * v1.88 (Leandro: "poder ponerlo debajo del otro fierro"): en los cruces elegidos "debajo", la pieza que se mueve
 * (`mueve`) se corre de altura entera (todos sus tramos) hasta tocar a la otra: la de abajo baja, o la de arriba sube,
 * lo que miden de alto las dos dividido 2 (eje a eje). Si una pieza va debajo de varias, se corre lo que pida la que
 * más la mueve. Solo cambia la altura: el largo (y el presupuesto) quedan igual.
 */
function ponerDebajo(e, cruces = {}, catalogo) {
  const elegidos = Object.entries(cruces ?? {}).filter(([, v]) => v?.forma === 'debajo');
  if (elegidos.length === 0) return e;
  const todas = LISTAS.flatMap((ruta) => ruta.reduce((o, k) => o?.[k], e) ?? []);
  const deBase = (id) => todas.filter((p) => baseDe(p.id) === id);
  const altura = (lista) => (lista[0].desde[1] + lista[0].hasta[1]) / 2;
  const correr = new Map(); // id base -> cuánto sube (+) o baja (-)
  elegidos.forEach(([clave, v]) => {
    const arriba = clave.split('|').find((id) => id !== v.abajo);
    const piezasAbajo = deBase(v.abajo);
    const piezasArriba = deBase(arriba);
    if (!arriba || piezasAbajo.length === 0 || piezasArriba.length === 0) return;
    const separacion = (medidaAlto(piezasAbajo[0], catalogo) + medidaAlto(piezasArriba[0], catalogo)) / 2;
    const falta = altura(piezasArriba) - altura(piezasAbajo) - separacion; // < 0: hay que separarlas
    if (falta >= -1e-6) return; // ya está debajo
    const baja = v.mueve === v.abajo;
    const dy = baja ? falta : -falta;
    const antes = correr.get(v.mueve) ?? 0;
    correr.set(v.mueve, baja ? Math.min(antes, dy) : Math.max(antes, dy));
  });
  if (correr.size === 0) return e;
  const mover = (p) => {
    const dy = correr.get(baseDe(p.id));
    return dy ? { ...p, desde: [p.desde[0], p.desde[1] + dy, p.desde[2]], hasta: [p.hasta[0], p.hasta[1] + dy, p.hasta[2]], corridaDebajo: Number(dy.toFixed(4)) } : p;
  };
  const nueva = { ...e };
  LISTAS.forEach((ruta) => {
    const lista = ruta.reduce((o, k) => o?.[k], e);
    if (!Array.isArray(lista)) return;
    if (ruta.length === 1) nueva[ruta[0]] = lista.map(mover);
    else nueva[ruta[0]] = { ...nueva[ruta[0]], [ruta[1]]: lista.map(mover) };
  });
  return nueva;
}

/**
 * Aplica las uniones a una estructura de construcción (después de marcar los perfiles de pared,
 * antes de las ediciones a mano).
 * @param params    usa params.uniones ({ modo, luz, enteras }) y el largo/ancho (qué lados del marco son los largos)
 * @param catalogo  para la medida de cada perfil
 * @param aberturas para el marco de cada una (marcoEntero)
 * @returns la estructura con las piezas ajustadas y `uniones: { modo, metrosDescontados, cortes }`
 *          (metrosDescontados = lo que se compra de menos; negativo si las enteras alargan más de lo que se descuenta)
 */
export function aplicarUniones(e, params, catalogo, aberturas = []) {
  const config = completarUniones(params.uniones);
  // v1.88: { idPieza: [{ otra, tipoOtra, en, punto, resultado, clave }] } cada cruce de cada pieza, con lo que pasó.
  const crucesDePiezas = {};
  const anotarCruce = (p, q, t, resultado, clave) => {
    const base = baseDe(p.id);
    const lista = crucesDePiezas[base] ?? (crucesDePiezas[base] = []);
    if (lista.some((c) => c.clave === clave)) return;
    const lp = largoDe(resta(p.hasta, p.desde));
    const u = lp > 1e-9 ? por(resta(p.hasta, p.desde), 1 / lp) : [0, 0, 0];
    lista.push({ otra: baseDe(q.id), tipoOtra: q.tipo, en: Number(t.toFixed(4)), punto: suma(p.desde, por(u, t)), resultado, clave });
  };
  // v1.43.1: qué pisos llevan los tirantes apoyados (cada uno con su forma).
  const niveles = [['piso', config.enteras.tirantesTransversales], ['piso2', config.enteras.tirantesTransversales2]]
    .filter(([, f]) => f === 'apoyados').map(([n]) => n);
  const apoyados = niveles.length > 0 && catalogo;
  if (config.modo !== 'red' || !catalogo) {
    // Eje a eje: sin descuentos, pero los tirantes apoyados igual van un nivel más arriba.
    const base = apoyados ? apoyarTirantes(e, catalogo, false, niveles) : e;
    return { ...(catalogo ? enrasar(base, catalogo, config) : base), uniones: { modo: 'eje', metrosDescontados: 0, cortes: 0 } };
  }
  const ctx = {
    ejeLargo: params.largo >= params.ancho ? 'x' : 'z',
    enteras: config.enteras,
    luz: config.luz,
    cuidarEstructurales: config.cuidarEstructurales, // v1.112
    marcos: new Map(aberturas.map((op) => [op.id, op.marcoEntero === 'dintel' ? 'dintel' : 'jambas'])),
    piezasEnteras: new Set(params.piezasEnteras ?? []), // v1.86: las marcadas "Entera" a mano
    cruces: params.crucesElegidos ?? {}, // v1.88: lo elegido en cada cruce
    registro: anotarCruce, // v1.88: los cruces de cada pieza (para elegirlos en el 3D)
  };
  const leer = (ruta) => ruta.reduce((o, k) => o?.[k], e) ?? [];
  const participa = (p) => Object.keys(REDES).some((red) => rangoEn(red, p, ctx) !== null);
  const todas = LISTAS.flatMap((ruta) => leer(ruta)).filter(participa);
  let metrosDescontados = 0;
  let cortes = 0;

  const procesar = (lista) => lista.flatMap((p) => {
    if (!participa(p)) return [p];
    const resultado = ajustarPieza(p, todas.filter((q) => q !== p), catalogo, ctx);
    if (resultado.length !== 1 || resultado[0] !== p) {
      metrosDescontados += p.largo - resultado.reduce((a, r) => a + r.largo, 0);
      cortes += resultado.length;
    }
    return resultado;
  });

  const nueva = { ...e };
  LISTAS.forEach((ruta) => {
    if (ruta.length === 1) nueva[ruta[0]] = procesar(leer(ruta));
    else nueva[ruta[0]] = { ...nueva[ruta[0]], [ruta[1]]: procesar(leer(ruta)) };
  });
  const final = apoyados ? apoyarTirantes(nueva, catalogo, true, niveles) : nueva;
  if (apoyados) {
    [...final.piso.tirantes, ...final.piso2.tirantes].filter((p) => p.apoyado).forEach((p) => { metrosDescontados -= p.largo - p.largoEje; });
  }
  const enrasada = ponerDebajo(enrasar(final, catalogo, config), params.crucesElegidos, catalogo); // v1.60; v1.88
  Object.values(crucesDePiezas).forEach((lista) => lista.sort((a, b) => a.en - b.en));
  enrasada.uniones = { modo: 'red', metrosDescontados: Math.round(metrosDescontados * 100) / 100, cortes };
  enrasada.crucesDePiezas = crucesDePiezas;
  return enrasada;
}

/** Completa la configuración de uniones (proyectos de antes: con red, que es lo correcto, y la jerarquía de fábrica). */
export function completarUniones(u) {
  const base = u && typeof u === 'object' ? u : {};
  const enteras = base.enteras && typeof base.enteras === 'object' ? base.enteras : {};
  return {
    modo: base.modo === 'eje' ? 'eje' : 'red',
    luz: Number.isFinite(base.luz) && base.luz >= 0 ? base.luz : 0,
    // v1.112: las estructurales (columnas y caños) que pasan de largo no se cortan por un perfil (de fábrica, sí).
    cuidarEstructurales: base.cuidarEstructurales !== false,
    enteras: Object.fromEntries(Object.entries(OPCIONES_ENTERAS)
      .map(([par, opciones]) => [par, opciones.includes(enteras[par]) ? enteras[par]
        // v1.43.1: los proyectos de antes arman el piso 2 igual que la planta baja (como era).
        : par === 'tirantesTransversales2' && opciones.includes(enteras.tirantesTransversales) ? enteras.tirantesTransversales
          // v1.68: los proyectos de antes: el piso 2 con lo mismo que la planta baja.
          : par === 'bordesTirantes2' && opciones.includes(enteras.bordesTirantes) ? enteras.bordesTirantes : opciones[0]])),
    // v1.60: de fábrica al ras del borde (también los proyectos de antes: así se arma de verdad).
    ras: Object.fromEntries(Object.keys(RAS_INICIAL).map((n) => [n, ['ras', 'eje'].includes(base.ras?.[n]) ? base.ras[n] : RAS_INICIAL[n]])),
  };
}

/** Errores de carga de las uniones. */
export function validarUniones(u) {
  const errores = {};
  if (!u || typeof u !== 'object') return { uniones: 'Faltan los datos de las uniones' };
  if (!['red', 'eje'].includes(u.modo)) errores['uniones.modo'] = 'Elegí con descuentos o eje a eje';
  if (!Number.isFinite(u.luz) || u.luz < 0 || u.luz > 0.02) errores['uniones.luz'] = 'Entre 0 y 20 mm';
  if (u.cuidarEstructurales !== undefined && typeof u.cuidarEstructurales !== 'boolean') errores['uniones.cuidarEstructurales'] = 'Sí o no';
  if (u.ras !== undefined && Object.keys(RAS_INICIAL).some((n) => !['ras', 'eje'].includes(u.ras?.[n]))) errores['uniones.ras'] = 'Elegí al ras o eje con eje';
  if (u.enteras !== undefined) {
    Object.entries(OPCIONES_ENTERAS).forEach(([par, opciones]) => {
      if (!opciones.includes(u.enteras?.[par])) errores[`uniones.enteras.${par}`] = `Elegí ${opciones.join(' o ')}`;
    });
  }
  return errores;
}
