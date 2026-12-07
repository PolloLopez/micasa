// Tests v1.103: jabalcones (columna → piso o viga). Correr con: npm test
import { describe, it, expect } from 'vitest';
import { normalizarJabalcones, medidasJabalcon, alternarJabalcon, largoJabalcon } from './jabalcones.js';
import { generarEstructura, listarPiezas } from './estructura.js';
import { CATALOGO_INICIAL, calcularPresupuesto } from './presupuesto.js';
import { PARAMS_INICIALES as P, ABERTURAS_INICIALES } from './parametrosIniciales.js';
import { migrarParams } from './migracion.js';
import { validarParametros } from './validacion.js';

const conJabalcones = (lado, lista) => ({ ...P, paredes: { ...P.paredes, [lado]: { ...P.paredes[lado], jabalcones: lista } } });

describe('v1.103: jabalcones (Leandro: "un 80×80 de 1,20 que llega a 91 cm y queda a 70 y pico en el piso")', () => {
  it('las medidas de fábrica son las de Leandro: 1,19 m de largo', () => {
    expect(medidasJabalcon(undefined)).toEqual({ alto: 0.91, horizontal: 0.77, largaHorizontal: 0 });
    expect(largoJabalcon(medidasJabalcon({}))).toBeCloseTo(1.192, 3);
    expect(medidasJabalcon({ alto: 50, horizontal: 0.5 })).toEqual({ alto: 0.91, horizontal: 0.5, largaHorizontal: 0 });
  });
  it('descarta los inválidos y los repetidos; alternar pone y saca', () => {
    expect(normalizarJabalcones([{ columna: 0, donde: 'abajo', hacia: 'p2' }, { columna: 0, donde: 'abajo', hacia: 'p2' }, { columna: -1, donde: 'abajo', hacia: 'p2' }, { columna: 1, donde: 'x', hacia: 'p1' }, null]))
      .toEqual([{ columna: 0, donde: 'abajo', hacia: 'p2' }]);
    const j = { columna: 2, donde: 'arriba', hacia: 'p1' };
    expect(alternarJabalcon(alternarJabalcon([], j, true), j, false)).toEqual([]);
  });
  it('abajo: de la columna (a 0,91 m) al piso (a 0,77 m); arriba: de la columna a la viga', () => {
    const e = generarEstructura(conJabalcones('A', [{ columna: 0, donde: 'abajo', hacia: 'p2' }, { columna: 0, donde: 'arriba', hacia: 'p2' }]), ABERTURAS_INICIALES);
    expect(e.jabalcones).toHaveLength(2);
    const [abajo, arriba] = e.jabalcones;
    expect(abajo.largo).toBeCloseTo(1.192, 3);
    expect(abajo.desde[1] - P.elevacion).toBeCloseTo(0.91, 6);
    expect(abajo.hasta[1]).toBeCloseTo(P.elevacion, 6);
    expect(Math.abs(abajo.hasta[0] - abajo.desde[0])).toBeCloseTo(0.77, 6); // la A va a lo largo de x
    expect(arriba.hasta[1]).toBeGreaterThan(arriba.desde[1]);
    expect(listarPiezas(e).filter((p) => p.tipo === 'jabalcon')).toHaveLength(2);
  });
  it('no se sale de la pared (la columna de la punta 1 hacia la punta 1) ni usa columnas que no están', () => {
    const e = generarEstructura(conJabalcones('A', [{ columna: 0, donde: 'abajo', hacia: 'p1' }, { columna: 99, donde: 'abajo', hacia: 'p2' }]), ABERTURAS_INICIALES);
    expect(e.jabalcones).toHaveLength(0);
  });
  it('van a su renglón "Jabalcones" del presupuesto (y en un proyecto de antes, con el perfil de las columnas)', () => {
    const e = generarEstructura(conJabalcones('B', [{ columna: 0, donde: 'abajo', hacia: 'p2' }, { columna: 1, donde: 'abajo', hacia: 'p1' }]), ABERTURAS_INICIALES);
    const { items } = calcularPresupuesto(e, CATALOGO_INICIAL);
    const r = items.find((i) => i.id === 'jabalcon');
    expect(r.largosPiezas).toHaveLength(2);
    expect(calcularPresupuesto(generarEstructura(P, ABERTURAS_INICIALES), CATALOGO_INICIAL).items.find((i) => i.id === 'jabalcon')).toBeUndefined();
  });
  it('un proyecto de antes arranca sin jabalcones y con las medidas de fábrica, y valida', () => {
    const viejo = { ...P, paredes: Object.fromEntries(Object.entries(P.paredes).map(([l, p]) => { const { jabalcones: _j, ...resto } = p; return [l, resto]; })) }; // eslint-disable-line no-unused-vars
    delete viejo.jabalcon;
    const m = migrarParams(viejo);
    expect(m.paredes.A.jabalcones).toEqual([]);
    expect(m.jabalcon).toEqual({ alto: 0.91, horizontal: 0.77, largaHorizontal: 0 });
    expect(validarParametros(m)).toEqual({});
  });
  it('v1.105: diagonal larga: de lo alto de la columna al piso, hasta la columna de al lado (o a la distancia elegida)', () => {
    const e = generarEstructura(conJabalcones('A', [{ columna: 0, donde: 'larga', hacia: 'p2' }]), ABERTURAS_INICIALES);
    const [d] = e.jabalcones;
    expect(d.tipo).toBe('diagonal');
    expect(d.hasta[1]).toBeCloseTo(P.elevacion, 6);
    expect(d.desde[1]).toBeGreaterThan(P.elevacion + 2);
    const columnas = e.columnas.filter((c) => c.grupos.includes('A')).map((c) => c.desde[0]).sort((a, b) => a - b);
    expect(columnas.some((x) => Math.abs(x - d.hasta[0]) < 0.01)).toBe(true); // llega a otra columna
    const corta = generarEstructura({ ...conJabalcones('A', [{ columna: 0, donde: 'larga', hacia: 'p2' }]), jabalcon: { alto: 0.91, horizontal: 0.77, largaHorizontal: 1.5 } }, ABERTURAS_INICIALES);
    expect(Math.abs(corta.jabalcones[0].hasta[0] - corta.jabalcones[0].desde[0])).toBeCloseTo(1.5, 6);
    // la columna de la punta 2 no tiene vecina hacia la derecha: no se pone
    expect(generarEstructura(conJabalcones('A', [{ columna: 99, donde: 'larga', hacia: 'p2' }]), ABERTURAS_INICIALES).jabalcones).toHaveLength(0);
    // van al renglón de los jabalcones
    expect(calcularPresupuesto(e, CATALOGO_INICIAL).items.find((i) => i.id === 'jabalcon').largosPiezas).toHaveLength(1);
  });
});

describe('v1.126: jabalcón de cara a cara, con las puntas en ángulo', () => {
  it('toca la cara de la columna y la del piso; cortes que suman 90°; lado largo y corto', async () => {
    const { jabalconEntreCaras } = await import('./jabalcones.js');
    const g = jabalconEntreCaras({ base: [0, 0], dir: [1, 0], hacia: 1, yCara: 0.49, sube: 1, mitadColumna: 0.04, alto: 0.91, horizontal: 0.77, ancho: 0.08 });
    expect(g.desde).toEqual([0.04, 1.4, 0]); // en la cara de la columna, 91 cm arriba de la cara del piso
    expect(g.hasta).toEqual([0.81, 0.49, 0]); // en la cara del piso, a 77 cm de la cara de la columna
    expect(g.largo).toBeCloseTo(Math.hypot(0.91, 0.77), 3);
    expect(g.cortes.columna + g.cortes.viga).toBe(90);
    expect(g.cortes).toEqual({ columna: 50, viga: 40 });
    const extra = 0.04 * (0.77 / 0.91 + 0.91 / 0.77);
    expect(g.ladoLargo).toBeCloseTo(g.largo + extra, 3);
    expect(g.ladoCorto).toBeCloseTo(g.largo - extra, 3);
  });
  it('en la obra (con catálogo) los jabalcones ya no se meten en la columna', async () => {
    const { generarEstructura } = await import('./estructura.js');
    const { PARAMS_INICIALES: P0, ABERTURAS_INICIALES } = await import('./parametrosIniciales.js');
    const { CATALOGO_INICIAL } = await import('./presupuesto.js');
    const P = { ...P0, paredes: { ...P0.paredes, B: { ...P0.paredes.B, jabalcones: [{ columna: 0, donde: 'abajo', hacia: 'p2' }] } } };
    const e = generarEstructura(P, ABERTURAS_INICIALES, CATALOGO_INICIAL);
    const j = e.jabalcones.find((x) => x.id === 'jab:B:0:abajo:p2');
    expect(j.cortes).toBeDefined();
    expect(j.puntas).toHaveLength(2);
    expect(j.desde[1]).toBeGreaterThan(P.elevacion + 0.91); // arriba de la cara del borde de piso, no del eje
  });
});

describe('v1.132: un jabalcón acortado sigue apoyado', () => {
  it('al recortarlo (o con su medida real) se achica hacia la esquina: mismo ángulo, tocando las dos caras', async () => {
    const { jabalconEntreCaras } = await import('./jabalcones.js');
    const { aplicarEdicion } = await import('./edicionPiezas.js');
    const { pieza } = await import('./segmentos.js');
    const g = jabalconEntreCaras({ base: [0, 0], dir: [1, 0], hacia: 1, yCara: 0.49, sube: 1, mitadColumna: 0.04, alto: 0.91, horizontal: 0.77, ancho: 0.08 });
    const j = { ...pieza('jab:X', 'jabalcon', ['B'], g.desde, g.hasta), ...g, desde: g.desde, hasta: g.hasta };
    const corto = aplicarEdicion(j, { recorteFin: 0.3 });
    expect(corto.largo).toBeCloseTo(j.largo - 0.3, 3);
    expect(corto.desde[0]).toBeCloseTo(0.04, 4); // sigue en la cara de la columna
    expect(corto.hasta[1]).toBeCloseTo(0.49, 4); // y en la cara del piso
    const ang = (q) => Math.atan2(q.hasta[0] - q.desde[0], q.desde[1] - q.hasta[1]);
    expect(ang(corto)).toBeCloseTo(ang(j), 6);
    expect(corto.puntas[0].eje).toEqual(corto.desde); // el 3D lo sigue dibujando en ángulo
  });
});
