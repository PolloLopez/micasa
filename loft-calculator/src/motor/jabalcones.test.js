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
    expect(medidasJabalcon(undefined)).toEqual({ alto: 0.91, horizontal: 0.77 });
    expect(largoJabalcon(medidasJabalcon({}))).toBeCloseTo(1.192, 3);
    expect(medidasJabalcon({ alto: 50, horizontal: 0.5 })).toEqual({ alto: 0.91, horizontal: 0.5 });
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
    expect(m.jabalcon).toEqual({ alto: 0.91, horizontal: 0.77 });
    expect(validarParametros(m)).toEqual({});
  });
});
