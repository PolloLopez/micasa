// Tests v1.103: rigidez orientativa de las paredes (columnas, cruces y jabalcones). Correr con: npm test
import { describe, it, expect } from 'vitest';
import { seccionDelPerfil, rigidezDePared, rigidezDeLaObra, estadoDelMovimiento, E_ACERO, FACTOR_UNION } from './rigidez.js';
import { generarEstructura, listarPiezas } from './estructura.js';
import { CATALOGO_INICIAL } from './presupuesto.js';
import { resolverCatalogo } from './perfiles.js';
import { PARAMS_INICIALES as P, ABERTURAS_INICIALES } from './parametrosIniciales.js';

describe('v1.103: secciones de los perfiles', () => {
  it('caño 80×80×2: área 624 mm² e inercia 633.152 mm⁴', () => {
    const s = seccionDelPerfil({ tipo: 'cuadrado', a: 80, b: 80, espesor: 2 });
    expect(s.area).toBe(624);
    expect(s.inercia).toBeCloseTo(633152, 0);
  });
  it('un C se dobla por su lado débil (las alas en el plano): mucho menos que el caño', () => {
    const c = seccionDelPerfil({ tipo: 'c', a: 80, b: 40, c: 15, espesor: 1.6 });
    expect(c.area).toBeCloseTo(1.6 * (80 + 80 + 30), 6);
    expect(c.inercia).toBeGreaterThan(50000);
    expect(c.inercia).toBeLessThan(200000);
  });
  it('ángulo y "otro"', () => {
    expect(seccionDelPerfil({ tipo: 'angulo', a: 31.75, b: 31.75, espesor: 3.175 }).area).toBeCloseTo(3.175 * (63.5 - 3.175), 6);
    expect(seccionDelPerfil({ tipo: 'otro', a: 0, b: 0, espesor: 0 })).toBeNull();
  });
});

describe('v1.103: rigidez de las paredes', () => {
  const cat = resolverCatalogo(CATALOGO_INICIAL);
  const obra = (cambios = {}) => {
    const params = { ...P, paredes: Object.fromEntries(Object.entries(P.paredes).map(([l, p]) => [l, { ...p, ...(cambios[l] ?? {}) }])) };
    const e = generarEstructura(params, ABERTURAS_INICIALES, CATALOGO_INICIAL);
    return { e, piezas: listarPiezas(e) };
  };
  it('una columna sola: 6·E·I / h³', () => {
    const piezas = [{ id: 'col:1', tipo: 'columna', grupos: ['A'], desde: [0, 0, 0], hasta: [0, 3, 0], largo: 3 }];
    const catP = [{ id: 'columna', categoria: 'perfil', perfilId: 'p' }, { id: 'p', categoria: 'hierro', tipo: 'cuadrado', a: 80, b: 80, espesor: 2 }];
    const r = rigidezDePared('A', piezas, catP);
    expect(r.k).toBeCloseTo((FACTOR_UNION * E_ACERO * 633152) / 3000 ** 3, 6);
    // con un jabalcón abajo de 0,91: el tramo que se dobla es 2,09 m
    const jab = { id: 'jab:A:0:abajo:p2', tipo: 'jabalcon', grupos: ['A'], desde: [0, 0.91, 0], hasta: [0.77, 0, 0], largo: 1.19, donde: 'abajo' };
    const r2 = rigidezDePared('A', [...piezas, jab], catP);
    expect(r2.k / r.k).toBeCloseTo((3 / 2.09) ** 3, 6);
    expect(r2.conJabalcon).toBe(1);
  });
  it('las cruces y los jabalcones la hacen más firme', () => {
    const sin = obra();
    const r0 = rigidezDeLaObra(sin.e, sin.piezas, cat, 1);
    const todos = { riostras: 'todos' };
    const conCruz = obra({ A: todos, B: todos, C: todos, D: todos });
    const r1 = rigidezDeLaObra(conCruz.e, conCruz.piezas, cat, 1);
    const lado = 'B'; // un costado: con cruces en sus vanos (sin aberturas)
    const a0 = r0.paredes.find((p) => p.lado === lado);
    const a1 = r1.paredes.find((p) => p.lado === lado);
    expect(a1.riostras).toBeGreaterThan(0);
    expect(a1.desplazamiento).toBeLessThan(a0.desplazamiento / 20); // de ~257 mm a ~3 mm
    const conJab = obra({ [lado]: { jabalcones: [{ columna: 0, donde: 'abajo', hacia: 'p2' }, { columna: 0, donde: 'arriba', hacia: 'p2' }] } });
    const a2 = rigidezDeLaObra(conJab.e, conJab.piezas, cat, 1).paredes.find((p) => p.lado === lado);
    expect(a2.desplazamiento).toBeLessThan(a0.desplazamiento);
    expect(a0.desplazamientoConJabalcones).toBeLessThan(a0.desplazamiento);
  });
  it('el viento contra el frente lo toman los costados (B y D), y con más viento se mueve más', () => {
    const { e, piezas } = obra();
    const r1 = rigidezDeLaObra(e, piezas, cat, 1);
    const r2 = rigidezDeLaObra(e, piezas, cat, 2);
    expect(r1.direcciones.find((d) => d.clave === 'frente').resisten).toEqual(['B', 'D']);
    expect(r2.direcciones[0].desplazamiento).toBeCloseTo(r1.direcciones[0].desplazamiento * 2, 6);
  });
  it('semáforo: alto/500 firme, alto/300 aceptable', () => {
    expect(estadoDelMovimiento(5, 3)).toBe('firme');
    expect(estadoDelMovimiento(9, 3)).toBe('aceptable');
    expect(estadoDelMovimiento(11, 3)).toBe('floja');
    expect(estadoDelMovimiento(Infinity, 3)).toBe('floja');
  });
  it('v1.105: una diagonal larga traba la pared como una riostra', () => {
    const sin = obra();
    const con = obra({ B: { jabalcones: [{ columna: 0, donde: 'larga', hacia: 'p2' }] } });
    const b0 = rigidezDeLaObra(sin.e, sin.piezas, cat, 1).paredes.find((p) => p.lado === 'B');
    const b1 = rigidezDeLaObra(con.e, con.piezas, cat, 1).paredes.find((p) => p.lado === 'B');
    expect(b1.riostras).toBe(1);
    expect(b1.desplazamiento).toBeLessThan(b0.desplazamiento / 20);
  });
});
