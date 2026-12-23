/**
 * v1.144 (Leandro: "estuve tomando medidas reales, cuando cambio Largo (lados A y C) se agregan jabalcones").
 *
 * Los jabalcones que arma la app (los de la lista de cada pared, los de "todas las uniones", los de una columna y las
 * diagonales por planta) se llaman por su LUGAR (jabu:A:440:274:…). Al cambiar una medida de la obra las columnas se
 * corren, cambian de nombre y los que se habían sacado, editado o marcado puestos vuelven como nuevos.
 *
 * "Fijar" los convierte en piezas propias (agregadas a mano, agr:…) tal como están ahora: misma forma (con sus cortes
 * en ángulo), mismo caño y las mismas marcas de puesta / medida. Desde ahí no cambian más al tocar medidas, y se
 * agregan nuevos marcando dos puntos (ver jabalconEntrePuntos).
 */
import { idNuevaAgregada, insumoDePieza } from './piezasAgregadas.js';
import { LADOS } from './constantes.js';
import { medidaAlto } from './uniones.js';
import { medidasDeCortes } from './refuerzosPorPlanta.js';

const DE_LA_APP = /^(jab|jabu|jabc|diagp):/; // los que arma la app (no los agregados a mano)
const base = (id) => String(id).split('~')[0];

/**
 * @param params  los de la obra
 * @param piezas  listarPiezas(estructura) (con todo lo hecho a mano ya aplicado)
 * @returns { params, cuantos } los params con los jabalcones fijos y cuántos se fijaron
 */
export function fijarJabalcones(params, piezas) {
  const lista = [...(params.piezasAgregadas ?? [])];
  const avance = { ...(params.avancePiezas ?? {}) };
  const editadas = { ...(params.piezasEditadas ?? {}) };
  const nuevos = [];
  const vistos = new Set();
  (piezas ?? []).filter((p) => ['jabalcon', 'diagonal'].includes(p.tipo) && DE_LA_APP.test(p.id) && p.desde && p.hasta).forEach((p) => {
    // Un jabalcón cortado en un cruce (id~1, id~2) se fija entero una sola vez: con el primer tramo y el último.
    const id = base(p.id);
    if (vistos.has(id)) return;
    vistos.add(id);
    const tramos = piezas.filter((q) => base(q.id) === id);
    const desde = tramos[0].desde;
    const hasta = tramos[tramos.length - 1].hasta;
    const nueva = { id: idNuevaAgregada(lista), tipo: p.tipo, grupos: (p.grupos ?? []).filter((g) => LADOS.includes(g) || g === 'tabique').slice(0, 1),
      desde: desde.map((v) => Number(v.toFixed(4))), hasta: hasta.map((v) => Number(v.toFixed(4))), insumo: insumoDePieza(p) };
    if (!nueva.grupos.length) nueva.grupos = [...(p.grupos ?? ['tabique'])].slice(0, 1);
    // La forma de las puntas (cortadas en ángulo contra las dos caras), si la pieza sigue donde se calculó.
    if (tramos.length === 1 && p.puntas && p.normalPared) {
      Object.assign(nueva, { puntas: p.puntas, normalPared: p.normalPared, cortes: p.cortes, ladoLargo: p.ladoLargo, ladoCorto: p.ladoCorto });
    }
    lista.push(nueva);
    nuevos.push(nueva);
    // Lo marcado en obra (puesta, día, medida verificada) pasa a la pieza fija. La medida real ya está en su largo.
    const marca = avance[id] ?? avance[p.id];
    if (marca) { const { medidaReal: _m, ...resto } = marca; avance[nueva.id] = { ...resto, ...(marca.medidaReal ? { verificada: true } : {}) }; } // eslint-disable-line no-unused-vars
    delete avance[id];
    // El caño elegido a mano, también.
    const ed = editadas[id] ?? editadas[p.id];
    if (ed && (ed.perfil || ed.perfilLista)) {
      editadas[nueva.id] = { recorteInicio: 0, recorteFin: 0, moverX: 0, moverY: 0, moverZ: 0, perfil: ed.perfil ?? null, perfilLista: ed.perfilLista ?? null };
    }
  });
  if (!nuevos.length) return { params, cuantos: 0 };
  // Lo de la app sobre jabalcones ya no hace falta (sus ediciones y eliminaciones quedaron en las piezas fijas).
  Object.keys(editadas).filter((id) => DE_LA_APP.test(id)).forEach((id) => delete editadas[id]);
  const paredes = Object.fromEntries(Object.entries(params.paredes ?? {}).map(([l, w]) => [l, {
    ...w, jabalcones: [], jabalconesUniones: false, ...(w.diagonalesPorPlanta ? { diagonalesPorPlanta: 'no' } : {}),
  }]));
  return {
    cuantos: nuevos.length,
    params: {
      ...params, paredes, piezasAgregadas: lista, avancePiezas: avance, piezasEditadas: editadas,
      piezasEliminadas: (params.piezasEliminadas ?? []).filter((id) => !DE_LA_APP.test(id)),
      jabalconesColumna: [], jabalconesSobreFaja: [],
    },
  };
}

/** ¿Hay jabalcones de la app (que se corren o reaparecen al cambiar medidas)? */
export const hayJabalconesDeLaApp = (piezas) => (piezas ?? []).some((p) => ['jabalcon', 'diagonal'].includes(p.tipo) && DE_LA_APP.test(p.id));

/**
 * v1.144 (Leandro: "los jabalcones al crearlo debo marcar los dos puntos y luego ingresar medidas reales"): un jabalcón
 * entre dos puntos tocados en el 3D (cada uno sobre el EJE de la pieza tocada). Queda de CARA a CARA: cada punta llega
 * a la cara de su pieza (corrida medio caño en diagonal, no a lo largo) y va cortada en ángulo contra ella, con los
 * grados y el lado largo para cortarlo, como los de la app. Después se le carga la medida real.
 * @param a, b    { punto: [x,y,z], pieza } los dos toques
 * @param paredes estructura.paredes; dentroDe(pieza, pared) dice si está en esa pared
 */
export function jabalconEntrePuntos(a, b, agregadas = [], paredes = [], dentroDe = () => false, catalogo = []) {
  return piezaEntrePuntos(a, b, agregadas, paredes, dentroDe, catalogo);
}

/** v1.191: las piezas que van a nivel o a plomo (las demás, como el jabalcón, van de punto a punto). */
const ACOSTADAS = new Set(['horizontal', 'solera', 'marco-piso', 'marco-piso2', 'piso', 'piso2', 'transv-piso', 'transv-piso2',
  'viga-cierre', 'viga-apoyo', 'dintel', 'alfeizar', 'travesano', 'viga-techo', 'correa-techo', 'borde-techo', 'apoyo-escalon', 'tope-escalera']);
const PARADAS = new Set(['columna', 'columna-entrepiso', 'montante', 'sosten', 'jamba']);

/**
 * v1.191 (Leandro: "en herramientas debería poder agregar y ahí seleccionar material, tipo, espesor, desde dónde hasta
 * dónde y qué paneles va a conformar"): cualquier pieza entre dos puntos, como el jabalcón (de cara a cara, cortada en
 * ángulo contra cada pieza; si llega derecha, a 90°).
 * @param opciones { tipo, insumo, grupos (null = la pared de los puntos), abertura, perfil (id de la lista) }
 */
export function piezaEntrePuntos(a, b, agregadas = [], paredes = [], dentroDe = () => false, catalogo = [], opciones = {}) {
  const { tipo = 'jabalcon', insumo = 'jabalcon', grupos = null, abertura = null, perfil = null, planoPared = null } = opciones;
  // v1.191: una pieza de pared queda EN el plano de su pared (planoPared = { p1: [x, z], direccion: [dx, dz] }): si un
  // toque cayó en el hierro de la pared de al lado, igual va derecha por la suya.
  const alPlano = (t) => {
    if (!planoPared || !t?.punto) return t;
    const [x, y, z] = t.punto;
    const d = (x - planoPared.p1[0]) * planoPared.direccion[0] + (z - planoPared.p1[1]) * planoPared.direccion[1];
    return { ...t, punto: [planoPared.p1[0] + d * planoPared.direccion[0], y, planoPared.p1[1] + d * planoPared.direccion[1]] };
  };
  a = alPlano(a); b = alPlano(b);
  // v1.191: una pieza acostada queda a nivel (a la altura del primer toque) y una parada, a plomo (sobre el primero):
  // un toque nunca cae justo, y una faja "casi" horizontal sería un error en obra.
  if (a?.punto && b?.punto && ACOSTADAS.has(tipo)) b = { ...b, punto: [b.punto[0], a.punto[1], b.punto[2]] };
  if (a?.punto && b?.punto && PARADAS.has(tipo)) b = { ...b, punto: [a.punto[0], b.punto[1], a.punto[2]] };
  if (!a?.punto || !b?.punto) return null;
  const sub = (x, y) => x.map((v, i) => v - y[i]);
  const suma = (x, y) => x.map((v, i) => v + y[i]);
  const por = (x, k) => x.map((v) => v * k);
  const pto = (x, y) => x.reduce((acc, v, i) => acc + v * y[i], 0);
  const cruz = (x, y) => [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
  const largo = (x) => Math.hypot(...x);
  const uni = (x) => { const l = largo(x) || 1; return x.map((v) => v / l); };
  const r4 = (x) => x.map((v) => Number(v.toFixed(4)));
  const L = largo(sub(b.punto, a.punto));
  if (!(L > 0.1)) return null;
  const u = uni(sub(b.punto, a.punto));
  // Cada punta: de la cara de su pieza. Distancia a lo largo del jabalcón = media pieza / seno del ángulo entre los dos.
  const punta = (toque, hacia) => {
    const p = toque.pieza;
    if (!p?.desde || !p?.hasta) return { eje: toque.punto, plano: null };
    const d = uni(sub(p.hasta, p.desde));
    const seno = largo(cruz(u, d));
    if (seno < 0.2) return { eje: toque.punto, plano: null }; // casi paralelos: sin recorte
    const mitad = medidaAlto(p, catalogo) / 2;
    const n = uni(sub(por(u, hacia), por(d, pto(por(u, hacia), d)))); // de la pieza hacia el jabalcón, perpendicular a la pieza
    const eje = suma(toque.punto, por(u, (hacia * mitad) / seno));
    return { eje, plano: { punto: r4(suma(toque.punto, por(n, mitad))), normal: r4(n) } };
  };
  const pa = punta(a, 1);
  const pb = punta(b, -1);
  const desde = r4(pa.eje);
  const hasta = r4(pb.eje);
  if (!(largo(sub(hasta, desde)) > 0.05) || pto(sub(hasta, desde), u) <= 0) return null;
  const nueva = { id: idNuevaAgregada(agregadas), tipo, grupos: grupos ?? ['tabique'], desde, hasta, insumo,
    // v1.191: el perfil elegido para la pieza (como "editada a mano": manda sobre el de su tipo)
    ...(perfil ? { perfilPared: perfil, ladoPared: 'editada a mano' } : {}),
    ...(abertura !== null ? { abertura } : {}) };
  // Con las dos caras: cortes en ángulo (para el 3D y la tarjeta), como un jabalcón de la app.
  const dA = a.pieza?.desde ? uni(sub(a.pieza.hasta, a.pieza.desde)) : null;
  const normalPared = dA ? uni(cruz(dA, u)) : null;
  if (pa.plano && pb.plano && normalPared && largo(normalPared) > 0.5) {
    const puntas = [{ ...pa.plano, eje: desde }, { ...pb.plano, eje: hasta }];
    const m = medidasDeCortes({ desde, hasta, puntas, normalPared: r4(normalPared) }, medidaAlto(nueva, catalogo));
    const nombre = (t) => (NOMBRES[t] ?? t);
    Object.assign(nueva, { puntas, normalPared: r4(normalPared), ladoLargo: m.ladoLargo, ladoCorto: m.ladoCorto,
      cortes: { texto: `cortes a ${m.grados[0]}° (${nombre(a.pieza.tipo)}) y ${m.grados[1]}° (${nombre(b.pieza.tipo)})` } });
  }
  // Sin dónde elegido: la pared en la que caen los dos puntos (si caen en una).
  if (!grupos) {
    const pared = (paredes ?? []).find((w) => dentroDe(nueva, w));
    if (pared) nueva.grupos = [pared.lado];
  }
  return nueva;
}

const NOMBRES = { columna: 'columna', 'columna-entrepiso': 'columna', 'marco-piso': 'piso', 'marco-piso2': 'piso 2', solera: 'viga', horizontal: 'faja',
  'viga-cierre': 'viga', jamba: 'jamba', montante: 'montante', sosten: 'sostén' };

/**
 * v1.205 (Leandro: "cambié medidas y aparecieron diagonales que no existían; es muy molesto, está MAL"): los jabalcones
 * de la app se llaman por su lugar (ej. "jabu:A:440:281", a 2,81 m): al cambiar una altura cambia el nombre, y los que
 * habías sacado o editado vuelven como nuevos. Antes de aplicar una medida que los corre, se fijan como están (pasan a
 * ser piezas tuyas, como "📌 Fijarlos como están") y la medida se aplica encima.
 * @param nuevos  los params con la medida nueva
 * @param params  los de antes (de donde salen los jabalcones de hoy)
 * @param piezas  las piezas de hoy (listarPiezas)
 * @returns {{ params, cuantos }}  los params nuevos con los jabalcones fijos (cuantos = 0: no había, quedan igual)
 */
export function conJabalconesFijos(nuevos, params, piezas) {
  const r = fijarJabalcones(params, piezas);
  if (!r.cuantos) return { params: nuevos, cuantos: 0 };
  // Las ediciones de la medida nueva (ej. el techo que deja quietas las piezas) se conservan; las de jabalcones de la
  // app ya no sirven (quedaron en las piezas fijas) y se suman las de las fijas (su caño).
  const editadas = Object.fromEntries(Object.entries(nuevos.piezasEditadas ?? {}).filter(([id]) => !DE_LA_APP.test(id)));
  Object.entries(r.params.piezasEditadas ?? {}).forEach(([id, ed]) => { if (!(id in editadas)) editadas[id] = ed; });
  const paredes = Object.fromEntries(Object.entries(nuevos.paredes ?? {}).map(([l, w]) => [l, { ...w, ...r.params.paredes?.[l] && {
    jabalcones: [], jabalconesUniones: false, ...(w.diagonalesPorPlanta ? { diagonalesPorPlanta: 'no' } : {}) } }]));
  return {
    cuantos: r.cuantos,
    params: {
      ...nuevos, paredes, piezasAgregadas: r.params.piezasAgregadas, avancePiezas: r.params.avancePiezas, piezasEditadas: editadas,
      piezasEliminadas: (nuevos.piezasEliminadas ?? []).filter((id) => !DE_LA_APP.test(id)),
      jabalconesColumna: [], jabalconesSobreFaja: [],
    },
  };
}
