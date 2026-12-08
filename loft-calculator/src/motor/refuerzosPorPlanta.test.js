// Tests v1.124: jabalcones en las uniones de 80×80, diagonales por planta y la firmeza por planta. Correr con: npm test
import { describe, it, expect } from 'vitest';
import { generarEstructura, listarPiezas } from './estructura.js';
import { PARAMS_INICIALES as P, ABERTURAS_INICIALES } from './parametrosIniciales.js';
import { CATALOGO_INICIAL } from './presupuesto.js';
import { esDe80x80, ejesDePared, nivelesDePared, piezasEnLaPared, refuerzosAutomaticos, HOLGURA_ABERTURA } from './refuerzosPorPlanta.js';
import { rigidezDePared, rigidezDeLaObra, huecoQueCruza } from './rigidez.js';
import { resolverCatalogo } from './perfiles.js';

const cat = resolverCatalogo(CATALOGO_INICIAL);
const columna80 = CATALOGO_INICIAL.find((i) => i.id === 'columna') ? 'columna' : null;

// Una pared de prueba de 6 m (lado B de la obra de ejemplo) con columnas de 80×80 en 0, 3 y 6 m, partidas en una viga a 2,5 m.
function paredDePrueba() {
  const e = generarEstructura(P, ABERTURAS_INICIALES, CATALOGO_INICIAL);
  const pared = { ...e.paredes.find((w) => w.lado === 'B'), huecos: [], huecosEstructura: [], huecosFuturos: [] };
  const ejes = ejesDePared(pared);
  const L = pared.largo;
  const piezas = [];
  [0, L / 2, L].forEach((s, i) => {
    piezas.push({ id: `c${i}a`, tipo: 'columna', grupos: ['B'], insumo: columna80, desde: ejes.aObra(s, 0.5), hasta: ejes.aObra(s, 3), largo: 2.5 });
    piezas.push({ id: `c${i}b`, tipo: 'columna', grupos: ['B'], insumo: columna80, desde: ejes.aObra(s, 3), hasta: ejes.aObra(s, 5.5), largo: 2.5 });
  });
  piezas.push({ id: 'viga', tipo: 'solera', grupos: ['C'], insumo: columna80, desde: ejes.aObra(0, 3), hasta: ejes.aObra(L, 3), largo: L }); // grupo de otra pared: va igual
  piezas.push({ id: 'pie', tipo: 'marco-piso', grupos: ['piso'], insumo: columna80, desde: ejes.aObra(0, 0.5), hasta: ejes.aObra(L, 0.5), largo: L });
  piezas.push({ id: 'arriba', tipo: 'solera', grupos: ['B'], insumo: columna80, desde: ejes.aObra(0, 5.5), hasta: ejes.aObra(L, 5.5), largo: L });
  return { e, pared, ejes, piezas, L };
}

describe('v1.124: refuerzos por planta', () => {
  it('reconoce los caños de 80×80', () => {
    expect(esDe80x80({ tipo: 'columna', insumo: 'columna' }, cat)).toBe(true);
    expect(esDe80x80({ tipo: 'horizontal', insumo: 'correa' }, cat)).toBe(false); // Perfil C
  });
  it('las piezas de la pared van por dónde están, no por su grupo; la viga a 3 m es un nivel', () => {
    const { pared, piezas } = paredDePrueba();
    expect(piezasEnLaPared(piezas, pared).map((p) => p.id)).toContain('viga');
    expect(nivelesDePared('B', piezas, pared, cat)).toEqual([3]);
  });
  it('jabalcones en todas las uniones de 80×80, sin pasar por una ventana', () => {
    const { e, pared, piezas, L } = paredDePrueba();
    const conUniones = { ...P, paredes: { ...P.paredes, B: { ...P.paredes.B, jabalconesUniones: true } } };
    const est = { ...e, paredes: [pared] };
    const j = refuerzosAutomaticos(est, piezas, cat, conUniones);
    // 3 columnas × (pie: arriba / viga: abajo y arriba / solera: abajo) × lados con lugar (las puntas, uno; la del medio, dos)
    expect(j.length).toBe(4 * 4);
    j.forEach((p) => { expect(p.tipo).toBe('jabalcon'); expect(p.largo).toBeCloseTo(Math.hypot(0.91, 0.77), 2); });
    // con una ventana en el primer vano de la planta baja, los que la cruzarían no van
    const conVentana = { ...pared, huecosEstructura: [{ desde: 0.3, hasta: L / 2 - 0.3, abajo: 0.6, arriba: 2.4 }] };
    const j2 = refuerzosAutomaticos({ ...e, paredes: [conVentana] }, piezas, cat, conUniones);
    expect(j2.length).toBeLessThan(j.length);
    j2.forEach((p) => expect(huecoQueCruza(p, conVentana, true)).toBeNull());
  });
  it('diagonales por planta: una por vano y planta, más cortas que la de piso a techo', () => {
    const { e, pared, piezas } = paredDePrueba();
    const todos = { ...P, paredes: { ...P.paredes, B: { ...P.paredes.B, diagonalesPorPlanta: 'todos' } } };
    const d = refuerzosAutomaticos({ ...e, paredes: [pared] }, piezas, cat, todos);
    expect(d.length).toBe(4); // 2 vanos × 2 plantas
    d.forEach((p) => { expect(p.tipo).toBe('diagonal'); expect(p.largo).toBeLessThan(Math.hypot(3, 5)); });
    const extremos = { ...P, paredes: { ...P.paredes, B: { ...P.paredes.B, diagonalesPorPlanta: 'extremos' } } };
    expect(refuerzosAutomaticos({ ...e, paredes: [pared] }, piezas, cat, extremos).length).toBe(4); // con 2 vanos, son las puntas
  });
  it('firmeza por planta: los movimientos de las plantas se suman; los jabalcones en uniones la hacen mucho más firme', () => {
    const { e, pared, piezas } = paredDePrueba();
    const sola = rigidezDePared('B', piezas, cat, { pared, niveles: [3] });
    expect(sola.plantas).toHaveLength(2);
    expect(sola.k).toBeCloseTo(1 / (1 / sola.plantas[0].k + 1 / sola.plantas[1].k), 6);
    expect(sola.plantas[0].columnas).toBe(3); // la columna partida en la viga cuenta en las dos plantas
    const conUniones = { ...P, paredes: { ...P.paredes, B: { ...P.paredes.B, jabalconesUniones: true } } };
    const j = refuerzosAutomaticos({ ...e, paredes: [pared] }, piezas, cat, conUniones);
    const con = rigidezDePared('B', [...piezas, ...j], cat, { pared, niveles: [3] });
    expect(con.k).toBeGreaterThan(sola.k * 5);
    // una diagonal larga (de piso a techo) repartida en las dos plantas vale lo mismo que sola
    const ejes = ejesDePared(pared);
    const larga = { id: 'd', tipo: 'diagonal', grupos: ['B'], insumo: 'jabalcon', desde: ejes.aObra(0, 5.5), hasta: ejes.aObra(3, 0.5) };
    larga.largo = Math.hypot(3, 5);
    const conLarga = rigidezDePared('B', [...piezas, larga], cat, { pared, niveles: [3] });
    expect(conLarga.plantas.every((x) => x.riostras === 1)).toBe(true);
  });
  it('en la obra: sin pedirlos no hay refuerzos automáticos; pidiéndolos, entran al presupuesto como jabalcones', () => {
    const e = generarEstructura(P, ABERTURAS_INICIALES, CATALOGO_INICIAL);
    expect((e.jabalcones ?? []).some((j) => j.automatica)).toBe(false);
    const todos = { ...P, paredes: Object.fromEntries(Object.entries(P.paredes).map(([l, w]) => [l, { ...w, jabalconesUniones: true }])) };
    const e2 = generarEstructura(todos, ABERTURAS_INICIALES, CATALOGO_INICIAL);
    const r = rigidezDeLaObra(e2, listarPiezas(e2), cat, 1);
    expect(r.paredes).toHaveLength(4);
  });
});

describe('v1.130: jabalcón sobre la faja y ediciones de los automáticos', () => {
  it('medidasDeCortes: entre una cara vertical y una horizontal (como jabalconEntreCaras) y entre dos horizontales (paralelas)', async () => {
    const { medidasDeCortes } = await import('./refuerzosPorPlanta.js');
    const { jabalconEntreCaras } = await import('./jabalcones.js');
    const g = jabalconEntreCaras({ base: [0, 0], dir: [1, 0], hacia: 1, yCara: 0.49, sube: 1, mitadColumna: 0.04, alto: 0.91, horizontal: 0.77, ancho: 0.08 });
    const m = medidasDeCortes({ desde: g.desde, hasta: g.hasta, puntas: g.puntas, normalPared: g.normalPared }, 0.08);
    expect(m.ladoLargo).toBeCloseTo(g.ladoLargo, 3);
    expect(m.ladoCorto).toBeCloseTo(g.ladoCorto, 3);
    expect(m.grados).toEqual([50, 40]);
    // Dos caras horizontales: cortes paralelos, los dos lados iguales.
    const d = [0, 1, 0]; const h = [0.6, 1.5, 0];
    const par = medidasDeCortes({ desde: d, hasta: h, puntas: [{ punto: d, normal: [0, 1, 0] }, { punto: h, normal: [0, 1, 0] }], normalPared: [0, 0, 1] }, 0.08);
    expect(par.ladoLargo).toBeCloseTo(par.ladoCorto, 3);
  });
  it('un jabalcón que cruza una faja se anota; si se pide, arranca sobre ella (más corto, en la misma línea)', async () => {
    const { jabalconesSobreFajas, ejesDePared } = await import('./refuerzosPorPlanta.js');
    const { jabalconEntreCaras } = await import('./jabalcones.js');
    const { e, pared } = paredDePrueba();
    const ejes = ejesDePared(pared);
    const base = ejes.aObra(0, 0);
    const g = jabalconEntreCaras({ base: [base[0], base[2]], dir: ejes.dir, hacia: 1, yCara: 0.54, sube: 1, mitadColumna: 0.04, alto: 0.91, horizontal: 0.77, ancho: 0.08 });
    const jab = { ...g, id: 'jab:B:0:abajo:p2', tipo: 'jabalcon', grupos: ['B'] };
    const faja = { id: 'horiz:B:1', tipo: 'horizontal', grupos: ['B'], insumo: 'correa', desde: ejes.aObra(0.04, 1.0), hasta: ejes.aObra(2, 1.0), largo: 1.96 };
    const est = { ...e, paredes: [pared], jabalcones: [jab] };
    const [anotado] = jabalconesSobreFajas(est, [jab, faja], cat, []);
    expect(anotado.cruzaFaja.id).toBe('horiz:B:1');
    expect(anotado.largo).toBe(jab.largo);
    const [sobre] = jabalconesSobreFajas(est, [jab, faja], cat, ['jab:B:0:abajo:p2']);
    expect(sobre.sobreFaja).toBe(true);
    expect(sobre.largo).toBeLessThan(jab.largo);
    expect(Math.min(sobre.desde[1], sobre.hasta[1])).toBeGreaterThan(1.0); // arranca arriba de la faja
    expect(sobre.cortes.texto).toMatch(/faja/);
  });
  it('a un jabalcón de "todas las uniones" se le aplica lo editado a mano (el perfil)', () => {
    const P2 = { ...P, paredes: Object.fromEntries(Object.entries(P.paredes).map(([l, w]) => [l, { ...w, jabalconesUniones: true }])) };
    const e = generarEstructura(P2, ABERTURAS_INICIALES, CATALOGO_INICIAL);
    const j = e.jabalcones.find((x) => x.automatica);
    if (!j) return; // la obra de ejemplo sin uniones de 80×80: nada que probar
    const e2 = generarEstructura({ ...P2, piezasEditadas: { [j.id]: { recorteInicio: 0, recorteFin: 0, moverX: 0, moverY: 0, moverZ: 0, perfil: null, perfilLista: 'perfil-2' } } }, ABERTURAS_INICIALES, CATALOGO_INICIAL);
    const j2 = e2.jabalcones.find((x) => x.id === j.id);
    expect(j2.perfilPared).toBe('perfil-2');
    expect(j2.cortes).toBeDefined(); // conserva los cortes en ángulo
  });
});

describe('v1.137: los sostenes no llevan jabalcones automáticos', () => {
  it('un sostén de 80×80 entre dos horizontales de 80×80 no recibe jabalcones de "todas las uniones"', () => {
    const { pared, ejes, piezas, L } = paredDePrueba();
    const s = L / 4;
    const conSosten = [...piezas, { id: 'sost:viga:1', tipo: 'sosten', grupos: ['B'], insumo: columna80, desde: ejes.aObra(s, 0.54), hasta: ejes.aObra(s, 2.96), largo: 2.42 }];
    const e = { paredes: [pared] };
    const params = { ...P, paredes: { ...P.paredes, B: { ...P.paredes.B, jabalconesUniones: true } } };
    const nuevas = refuerzosAutomaticos(e, conSosten, CATALOGO_INICIAL, params).filter((p) => p.tipo === 'jabalcon');
    const tocaSosten = nuevas.filter((j) => [j.desde, j.hasta].some((q) => Math.abs(ejes.aPared(q).s - s) < 0.1));
    expect(nuevas.length).toBeGreaterThan(0); // las columnas sí
    expect(tocaSosten).toEqual([]);
  });
});

describe('v1.139: los refuerzos automáticos no pasan pegados a una ventana (caño + contramarco)', () => {
  // Pared de 4 m en z = 0, piso en y = 0; una ventana de s 0,1 a 1,66 y de 1,21 a 2,19 (la de la cocina del Patio).
  const pared = { lado: 'B', largo: 4, esquinas: [[0, 0, 0], [4, 0, 0]], huecos: [{ desde: 0.1, hasta: 1.66, abajo: 1.21, arriba: 2.19 }], huecosFuturos: [] };
  // Una diagonal que pasa 1 cm por debajo de la esquina de abajo a la derecha del vano.
  const diagonal = { desde: [0, 0.04, 0], hasta: [3.25, 2.22, 0] };
  it('para la firmeza no la "corta" (el eje no entra al vano)', () => {
    expect(huecoQueCruza(diagonal, pared, true)).toBe(null);
  });
  it('para ponerla, con la holgura del caño y el contramarco, choca', () => {
    expect(huecoQueCruza(diagonal, pared, true, HOLGURA_ABERTURA)).toMatchObject({ desde: 0.1, hasta: 1.66 });
  });
  it('lejos (a 30 cm) no choca ni con holgura', () => {
    expect(huecoQueCruza({ desde: [2.2, 0.04, 0], hasta: [4, 2.22, 0] }, pared, true, HOLGURA_ABERTURA)).toBe(null);
  });
});

describe('v1.141: una diagonal por planta no cruza fajas ni jabalcones', () => {
  it('con una faja de lado a lado en medio de la planta de abajo, ahí no va diagonal (arriba sí)', () => {
    const { pared, ejes, piezas, L } = paredDePrueba();
    const e = { paredes: [pared] };
    const params = { ...P, paredes: { ...P.paredes, B: { ...P.paredes.B, diagonalesPorPlanta: 'todos' } } };
    const abajo = (lista) => refuerzosAutomaticos(e, lista, CATALOGO_INICIAL, params)
      .filter((p) => p.tipo === 'diagonal' && Math.min(p.desde[1], p.hasta[1]) < 2.9);
    expect(abajo(piezas).length).toBeGreaterThan(0);
    const faja = { id: 'faja', tipo: 'horizontal', grupos: ['B'], insumo: 'correa', desde: ejes.aObra(0, 1.7), hasta: ejes.aObra(L, 1.7), largo: L };
    expect(abajo([...piezas, faja])).toEqual([]);
    // arriba (de la viga a la solera) no hay faja: siguen estando
    const arriba = refuerzosAutomaticos(e, [...piezas, faja], CATALOGO_INICIAL, params).filter((p) => p.tipo === 'diagonal' && Math.min(p.desde[1], p.hasta[1]) >= 2.9);
    expect(arriba.length).toBeGreaterThan(0);
  });
  it('tampoco cruza los jabalcones de las uniones que se ponen en la misma pasada', () => {
    const { pared, piezas } = paredDePrueba();
    const e = { paredes: [pared] };
    const params = { ...P, paredes: { ...P.paredes, B: { ...P.paredes.B, diagonalesPorPlanta: 'todos', jabalconesUniones: true } } };
    const nuevas = refuerzosAutomaticos(e, piezas, CATALOGO_INICIAL, params);
    const ejes = ejesDePared(pared);
    const cruzan = (a, b) => { const [p1, p2, q1, q2] = [a.desde, a.hasta, b.desde, b.hasta].map((v) => ejes.aPared(v));
      const l = (o, x, y) => (x.s - o.s) * (y.y - o.y) - (x.y - o.y) * (y.s - o.s);
      return l(p1, p2, q1) * l(p1, p2, q2) < -1e-3 && l(q1, q2, p1) * l(q1, q2, p2) < -1e-3; };
    const diag = nuevas.filter((p) => p.tipo === 'diagonal');
    const jab = nuevas.filter((p) => p.tipo === 'jabalcon');
    expect(jab.length).toBeGreaterThan(0);
    expect(diag.some((d) => jab.some((j) => cruzan(d, j)))).toBe(false);
  });
});
