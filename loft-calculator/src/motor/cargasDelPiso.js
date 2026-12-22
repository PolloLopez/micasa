// ==========================================================
// CARGAS DEL PISO: LO PESADO Y SUS REFUERZOS (v1.125) — ORIENTATIVO
// ----------------------------------------------------------
// Pedido de Leandro (6/12): "necesito saber los refuerzos a poner en las
// distintas partes del piso donde va a haber más peso (heladera, copero,
// lavarropas) y en el segundo piso, la cama".
//
// Cómo se cuenta (simple, para decidir; no reemplaza a un ingeniero):
//   1. Cada mueble pesado pesa lo de la tabla PESOS_MUEBLE (cargado: la
//      heladera llena, el lavarropas con agua y centrifugando, la cama con dos
//      personas) o lo que cargues vos en su ficha (`peso`, kg).
//   2. Su peso baja por el piso (OSB) a los tirantes que tiene debajo: los que
//      pasan por su huella, más medio entre-tirante de cada lado (la placa
//      reparte). Cada uno se lleva una parte igual.
//   3. Cada tirante es una viga apoyada en sus dos puntas (los bordes del
//      piso): con su peso propio y el del piso (0,3 kN/m²), el uso normal de una
//      casa (2 kN/m², CIRSOC 101) en todo su largo menos donde está el mueble,
//      y el mueble. Se mira:
//        - la tensión del perfil contra la admisible (acero 140 MPa; madera 8 MPa);
//        - la flecha (cuánto baja en el medio) contra largo/300.
//      "Uso" = lo peor de las dos, en % (100 % = justo en el límite).
//   4. Si pasa de 100 %, se prueban refuerzos y se dice cuánto quedaría:
//        - un apoyo en el medio del tirante (una viga debajo, de lado a lado,
//          sobre pilotines o columnas): el tirante queda en dos tramos;
//        - doblar los tirantes de debajo (otro perfil igual pegado, en cajón).
// ==========================================================

import { listarPiezas } from './estructura.js';
import { compraDePieza } from './resaltado.js';
import { ubicarMueble, tramosDeMesada, TIPOS_MUEBLE } from './interiores.js';

export const CARGA_USO = 2; // kN/m²: vivienda (CIRSOC 101)
export const CARGA_PISO = 0.3; // kN/m²: OSB, machimbre y lo que va arriba
export const E_ACERO = 200000; // MPa
export const E_MADERA = 10000; // MPa (pino)
export const TENSION_ACERO = 140; // MPa admisible (F-24 con su coeficiente)
export const TENSION_MADERA = 8; // MPa admisible (pino)
export const FLECHA_LIMITE = 300; // largo / 300

/** Peso CARGADO (kg) de cada tipo de mueble que pesa de verdad; los demás no se cuentan (salvo que cargues su peso). */
export const PESOS_MUEBLE = {
  heladera: 120, // con comida
  copero: 150, // con la vajilla
  placard: 150, // con la ropa
  lavarropas: 150, // con agua; centrifugando pega más
  cocina: 60,
  cama2: 260, // colchón y dos personas
  cama1: 140,
  sillon: 250, // tres personas sentadas
  ducha: 150, // una persona y el agua
};
/** Electrodomésticos que pueden ir en un hueco de la mesada (el peso, igual que sueltos). */
const ELECTRO_HUECO = { heladera: 'heladera', lavarropas: 'lavarropas', cocina: 'cocina' };

const kgAkN = (kg) => (kg * 9.81) / 1000;
const idBase = (id) => String(id).split('~')[0];

/** Medidas de un perfil para doblar de canto (el alto "a" vertical): { I (mm⁴), W (mm³), E, admisible }. */
export function seccionDeCanto(perfil) {
  if (!perfil) return null;
  const { tipo, a, b, c = 0, espesor: t } = perfil;
  // v1.188: un tirante de madera de la lista (b de ancho, a de alto).
  if (tipo === 'tirante' && a > 0 && b > 0) return { I: (b * a ** 3) / 12, W: (b * a ** 2) / 6, E: E_MADERA, admisible: TENSION_MADERA, alto: a, madera: true };
  if (!(a > 0 && b > 0 && t > 0)) return null;
  let I = null;
  if (tipo === 'cuadrado' || tipo === 'rectangular') I = (b * a ** 3 - (b - 2 * t) * (a - 2 * t) ** 3) / 12;
  if (tipo === 'c') {
    // Alma de alto a, dos alas de b y dos labios de c (pared delgada, eje horizontal por el medio del alma).
    I = (t * a ** 3) / 12 + 2 * b * t * (a / 2 - t / 2) ** 2 + (c > 0 ? 2 * ((t * c ** 3) / 12 + c * t * (a / 2 - t - c / 2) ** 2) : 0);
  }
  // v1.188: el cajón de dos C enfrentados dobla como los dos C juntos.
  if (tipo === 'cajon') I = 2 * seccionDeCanto({ ...perfil, tipo: 'c' }).I;
  if (tipo === 'angulo') return null;
  return I ? { I, W: I / (a / 2), E: E_ACERO, admisible: TENSION_ACERO, alto: a } : null;
}

/** Un tirante de madera por su nombre ("Tirante de pino 2" x 5"" → 50,8 x 127 mm). */
function seccionDeMadera(texto) {
  const m = /(\d+(?:[.,]\d+)?)\s*"\s*x\s*(\d+(?:[.,]\d+)?)\s*"/i.exec(texto ?? '');
  const [b, h] = m ? [Number(m[1].replace(',', '.')) * 25.4, Number(m[2].replace(',', '.')) * 25.4] : [50.8, 127];
  return { I: (b * h ** 3) / 12, W: (b * h ** 2) / 6, E: E_MADERA, admisible: TENSION_MADERA, alto: h, madera: true };
}

/** La sección de un tirante (perfil de la lista o madera). */
function seccionDelTirante(p, catalogo) {
  const { renglon, perfil } = compraDePieza(p, catalogo);
  if (p.madera) return seccionDeMadera(catalogo.find((i) => i.id === renglon)?.perfil);
  return seccionDeCanto(perfil ? catalogo.find((i) => i.categoria === 'hierro' && i.id === perfil) : null);
}

/**
 * Viga apoyada en sus puntas (largo L, m) con cargas repartidas por tramos [{ desde, hasta, kNm }] (kN/m).
 * Cuenta por pedacitos: reacciones, momento y flecha (doble integración con las puntas en cero).
 * @returns { momento (kN·m), flecha (mm) }
 */
export function vigaApoyada(L, cargas, { E, I }) {
  const N = 200;
  const dx = L / N;
  const q = Array.from({ length: N }, (_, i) => {
    const x = (i + 0.5) * dx;
    return cargas.reduce((a, c) => a + (x >= c.desde && x < c.hasta ? c.kNm : 0), 0);
  });
  const total = q.reduce((a, v) => a + v * dx, 0);
  const brazo = q.reduce((a, v, i) => a + v * dx * (i + 0.5) * dx, 0);
  const RB = brazo / L;
  const RA = total - RB;
  // Momento en cada punto (kN·m).
  const M = [0];
  let corte = RA;
  for (let i = 0; i < N; i++) {
    corte -= q[i] * dx;
    M.push(M[i] + (corte + q[i] * dx / 2) * dx);
  }
  // Flecha: y'' = -M/EI (en mm, con M en N·mm y x en mm); y(0) = y(L) = 0.
  const EI = E * I; // N·mm²
  const dxmm = dx * 1000;
  const giro = [0];
  for (let i = 0; i < N; i++) giro.push(giro[i] + ((M[i] + M[i + 1]) / 2) * 1e6 * dxmm / EI);
  const y = [0];
  for (let i = 0; i < N; i++) y.push(y[i] + ((giro[i] + giro[i + 1]) / 2) * dxmm);
  const correccion = y[N] / N; // para que la otra punta también quede en 0
  const flecha = Math.max(...y.map((v, i) => Math.abs(v - correccion * i)));
  return { momento: Math.max(...M.map(Math.abs)), flecha };
}

/** % de uso de un tirante (lo peor entre tensión y flecha). */
function usoDelTirante(L, cargas, seccion) {
  const { momento, flecha } = vigaApoyada(L, cargas, seccion);
  const tension = (momento * 1e6) / seccion.W; // MPa
  const limiteFlecha = (L * 1000) / FLECHA_LIMITE;
  return { uso: Math.round(100 * Math.max(tension / seccion.admisible, flecha / limiteFlecha)), tension, flecha, limiteFlecha };
}

/** Las cosas pesadas de un nivel: { id, nombre, kg, huella: [[x, z] ×4], nivel }. */
export function cosasPesadas(params) {
  const lista = [];
  (params.muebles ?? []).forEach((m) => {
    const kg = Number.isFinite(m.peso) && m.peso > 0 ? m.peso : PESOS_MUEBLE[m.tipo] ?? 0;
    if (!(kg > 0)) return;
    if (TIPOS_MUEBLE[m.tipo]?.apoyable && m.apoyado) return; // arriba de una mesada: pesa sobre la mesada
    const { centro, angulo } = ubicarMueble(params, m);
    const [c, s] = [Math.cos(angulo), Math.sin(angulo)];
    const u = [c * m.ancho / 2, -s * m.ancho / 2];
    const v = [s * m.profundidad / 2, c * m.profundidad / 2];
    const huella = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [centro[0] + i * u[0] + j * v[0], centro[1] + i * u[1] + j * v[1]]);
    lista.push({ id: `mueble:${m.id}`, nombre: m.nombre?.trim() || TIPOS_MUEBLE[m.tipo]?.nombre || 'Mueble', kg, huella, nivel: m.nivel ?? 'piso', propio: Number.isFinite(m.peso) && m.peso > 0 });
  });
  // Electrodomésticos en los huecos de las mesadas (el lavarropas debajo de la mesada, etc.).
  (params.mesadas ?? []).forEach((x) => {
    const tramos = tramosDeMesada(params, x);
    (x.huecos ?? []).forEach((h, k) => {
      const tipo = ELECTRO_HUECO[h.electro];
      const t = tramos.find((tt) => tt.clave === (h.tramo ?? 'principal'));
      if (!tipo || !t) return;
      const p = (a, b) => [t.origen[0] + t.alongo[0] * a + t.adentro[0] * b, t.origen[1] + t.alongo[1] * a + t.adentro[1] * b];
      const huella = [p(h.desde, 0), p(h.desde + h.ancho, 0), p(h.desde + h.ancho, x.profundidad), p(h.desde, x.profundidad)];
      lista.push({ id: `hueco:${x.id}:${k}`, nombre: `${h.nombre?.trim() || TIPOS_MUEBLE[tipo].nombre} (${x.nombre?.trim() || 'mesada'})`,
        kg: PESOS_MUEBLE[tipo], huella, nivel: x.nivel ?? 'piso', propio: false });
    });
  });
  return lista;
}

/** Los tirantes de un nivel, enteros (los tramos de un mismo tirante, juntos): { ids, desde, hasta, largo, dir, seccion }. */
export function tirantesDelNivel(estructura, catalogo, nivel) {
  const tipo = nivel === 'piso2' ? 'piso2' : 'piso';
  const porBase = new Map();
  listarPiezas(estructura).filter((p) => p.tipo === tipo && p.desde && p.hasta).forEach((p) => {
    const k = idBase(p.id);
    const t = porBase.get(k);
    if (!t) { porBase.set(k, { ids: [p.id], puntos: [p.desde, p.hasta], pieza: p }); return; }
    t.ids.push(p.id);
    t.puntos.push(p.desde, p.hasta);
  });
  return [...porBase.values()].map((t) => {
    // Las dos puntas más lejanas (por si los tramos vienen desordenados).
    let [a, b, mejor] = [t.puntos[0], t.puntos[1], -1];
    t.puntos.forEach((p) => t.puntos.forEach((q) => { const d = Math.hypot(p[0] - q[0], p[2] - q[2]); if (d > mejor) { mejor = d; a = p; b = q; } }));
    const largo = Math.hypot(b[0] - a[0], b[2] - a[2]);
    const dir = [(b[0] - a[0]) / largo, (b[2] - a[2]) / largo];
    // Los apoyos: sus puntas y, en la planta baja, los pilotines que tiene justo debajo (ej. la viga sobre la fila del medio).
    const enMedio = nivel === 'piso' ? (estructura.pilotines ?? []).map((pl) => {
      const s = (pl.x - a[0]) * dir[0] + (pl.z - a[2]) * dir[1];
      const lejos = Math.abs((pl.x - a[0]) * dir[1] - (pl.z - a[2]) * dir[0]);
      return lejos < 0.1 && s > 0.3 && s < largo - 0.3 ? s : null;
    }).filter((s) => s !== null) : [];
    const apoyos = [0, ...enMedio.sort((x, y) => x - y), largo];
    return { ids: t.ids, desde: a, hasta: b, largo, dir, apoyos, seccion: seccionDelTirante(t.pieza, catalogo), pieza: t.pieza };
  }).filter((t) => t.largo > 0.3 && t.seccion);
}

/** El tramo (de apoyo a apoyo) donde cae una posición del tirante: [desde, hasta] en m. */
const tramoEn = (t, s) => { const i = t.apoyos.findIndex((x, k) => k > 0 && s <= x); const k = i < 1 ? t.apoyos.length - 1 : i; return [t.apoyos[k - 1], t.apoyos[k]]; };
/** El tramo más largo del tirante. */
const tramoMasLargo = (t) => t.apoyos.slice(1).map((x, k) => [t.apoyos[k], x]).sort((a, b) => (b[1] - b[0]) - (a[1] - a[0]))[0];

/** Separación entre tirantes paralelos (la mediana), m. */
function separacionTipica(tirantes, normal) {
  const pos = tirantes.map((t) => t.desde[0] * normal[0] + t.desde[2] * normal[1]).sort((a, b) => a - b);
  const gaps = pos.slice(1).map((p, i) => p - pos[i]).filter((g) => g > 0.05).sort((a, b) => a - b);
  return gaps.length ? gaps[Math.floor(gaps.length / 2)] : 0.6;
}

/**
 * Para cada cosa pesada: qué tirantes la llevan, cuánto los usa y qué refuerzo la deja bien.
 * @returns {{ cosas: object[], base: { piso, piso2 } }} base = el uso de un tirante típico con el piso vacío y uso normal
 */
export function cargasDelPiso(params, estructura, catalogo) {
  const porNivel = {};
  const tirantesDe = (nivel) => {
    if (porNivel[nivel]) return porNivel[nivel];
    const tirantes = tirantesDelNivel(estructura, catalogo, nivel);
    // La dirección de la mayoría: las piezas de otra dirección (vigas sueltas) no son de este entramado.
    const principal = tirantes.length ? tirantes[0].dir : [1, 0];
    const paralelos = tirantes.filter((t) => Math.abs(t.dir[0] * principal[0] + t.dir[1] * principal[1]) > 0.95);
    const normal = [-principal[1], principal[0]];
    const sep = separacionTipica(paralelos, normal);
    porNivel[nivel] = { tirantes: paralelos, normal, sep };
    return porNivel[nivel];
  };
  const usoBase = (t, sep, largo) => usoDelTirante(largo, [{ desde: 0, hasta: largo, kNm: (CARGA_USO + CARGA_PISO) * sep }], t.seccion);
  // El piso vacío, con el uso normal de una casa: el tirante que peor queda (su tramo más largo, de apoyo a apoyo).
  const base = Object.fromEntries(['piso', 'piso2'].map((nivel) => {
    const { tirantes, sep } = tirantesDe(nivel);
    if (!tirantes.length) return [nivel, null];
    const todos = tirantes.map((t) => { const [a, b] = tramoMasLargo(t); return { t, luz: b - a, ...usoBase(t, sep, b - a) }; });
    const peorDe = todos.reduce((m, r) => (r.uso > m.uso ? r : m));
    return [nivel, { uso: peorDe.uso, tension: peorDe.tension, flecha: peorDe.flecha, limiteFlecha: peorDe.limiteFlecha, luz: peorDe.luz,
      separacion: sep, cuantos: tirantes.length, ids: peorDe.t.ids, estado: estadoDeUso(peorDe.uso),
      conApoyo: usoBase(peorDe.t, sep, peorDe.luz / 2).uso }];
  }));

  const cosas = cosasPesadas(params).map((cosa) => {
    const { tirantes, normal, sep } = tirantesDe(cosa.nivel);
    if (!tirantes.length) return { ...cosa, tirantes: [], uso: null, estado: 'sinDatos', opciones: [] };
    const sobre = (p, eje) => p[0] * eje[0] + p[1] * eje[1];
    const ws = cosa.huella.map((p) => sobre(p, normal));
    const [w0, w1] = [Math.min(...ws), Math.max(...ws)];
    const area = Math.abs(cosa.huella.reduce((a, p, i) => { const q = cosa.huella[(i + 1) % cosa.huella.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
    // Los que la llevan: los que pasan por su huella ± medio entre-tirante (la placa reparte).
    let debajo = tirantes.filter((t) => { const w = t.desde[0] * normal[0] + t.desde[2] * normal[1]; return w >= w0 - sep / 2 && w <= w1 + sep / 2; });
    debajo = debajo.filter((t) => {
      const as = cosa.huella.map((p) => (p[0] - t.desde[0]) * t.dir[0] + (p[1] - t.desde[2]) * t.dir[1]);
      return Math.max(...as) > 0 && Math.min(...as) < t.largo; // la huella cae dentro de su largo
    });
    if (!debajo.length) return { ...cosa, area, tirantes: [], uso: null, estado: 'sinDatos', opciones: [] };
    const porTirante = cosa.kg / debajo.length;
    // El tirante con el mueble, en el tramo (de apoyo a apoyo) donde cae su centro; `partir` = con un apoyo más en el medio.
    const conMueble = (t, { seccion = t.seccion, partir = false } = {}) => {
      const as0 = cosa.huella.map((p) => (p[0] - t.desde[0]) * t.dir[0] + (p[1] - t.desde[2]) * t.dir[1]);
      const centro = as0.reduce((a, v) => a + v, 0) / as0.length;
      let [s0, s1] = tramoEn(t, Math.min(Math.max(centro, 0), t.largo));
      if (partir) { const m = (s0 + s1) / 2; if (centro > m) s0 = m; else s1 = m; }
      const largo = s1 - s0;
      const as = as0.map((v) => v - s0);
      const [a0, a1] = [Math.max(0, Math.min(...as)), Math.min(largo, Math.max(...as))];
      const largoHuella = Math.max(0.05, a1 - a0);
      const uso = (CARGA_USO + CARGA_PISO) * sep;
      return usoDelTirante(largo, [
        { desde: 0, hasta: largo, kNm: CARGA_PISO * sep }, // el piso, en todo el largo
        { desde: 0, hasta: a0, kNm: uso - CARGA_PISO * sep }, { desde: a1, hasta: largo, kNm: uso - CARGA_PISO * sep }, // gente, fuera del mueble
        { desde: a0, hasta: a1, kNm: kgAkN(porTirante) / largoHuella }, // el mueble
      ], seccion);
    };
    const peor = (fn) => debajo.map(fn).reduce((m, r) => (r.uso > m.uso ? r : m));
    const actual = peor((t) => conMueble(t));
    const opciones = [];
    if (actual.uso > 100) {
      // 1) Un apoyo en el medio del tirante: queda el tramo donde cae el mueble (la mitad).
      const conApoyo = peor((t) => conMueble(t, { partir: true }));
      opciones.push({ clave: 'apoyo', texto: cosa.nivel === 'piso2'
        ? 'Una viga debajo del entrepiso, en el medio de los tirantes (de lado a lado, sobre columnas)'
        : 'Un apoyo en el medio de los tirantes: una viga debajo, de lado a lado, sobre los pilotines de la fila del medio', uso: conApoyo.uso });
      // 2) Doblar los tirantes de debajo (otro igual pegado: el doble de inercia).
      const doble = peor((t) => conMueble(t, { seccion: { ...t.seccion, I: t.seccion.I * 2, W: t.seccion.W * 2 } }));
      opciones.push({ clave: 'doble', texto: `Doblar los ${debajo.length} tirantes de debajo (otro igual pegado, en cajón)`, uso: doble.uso });
      opciones.sort((a, b) => a.uso - b.uso);
    }
    return { ...cosa, area, presion: cosa.kg / Math.max(area, 0.01), tirantes: debajo.flatMap((t) => t.ids), cuantos: debajo.length,
      porTirante, uso: actual.uso, flecha: actual.flecha, limiteFlecha: actual.limiteFlecha, estado: estadoDeUso(actual.uso), opciones };
  });
  return { cosas, base };
}

/** 🟢 hasta 80 %, 🟡 hasta 100 %, 🔴 más. */
export const estadoDeUso = (uso) => (uso === null ? 'sinDatos' : uso <= 80 ? 'bien' : uso <= 100 ? 'justo' : 'reforzar');
