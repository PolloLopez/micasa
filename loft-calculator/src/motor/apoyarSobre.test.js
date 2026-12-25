import { describe, it, expect } from 'vitest';
import { apoyoDePieza } from './apoyarSobre.js';

// Perfiles de 8 cm (el catálogo vacío usa 0,08 de alto y de vista).
const pieza = (id, tipo, desde, hasta) => ({ id, tipo, desde, hasta });

describe('apoyar sobre lo de abajo (v1.198)', () => {
  it('una correa baja hasta la viga más alta que cruza; en la otra queda el hueco', () => {
    const correa = pieza('correa', 'correa-techo', [-3, 5.3, 0], [3, 5.3, 0]);
    const vigas = [pieza('v1', 'viga-techo', [-2, 5.1, -2], [-2, 5.1, 2]), pieza('v2', 'viga-techo', [2, 5.12, -2], [2, 5.12, 2])];
    const r = apoyoDePieza(correa, vigas, []);
    // Cara de abajo de la correa 5,26; cara de arriba de v2 5,16 → baja 10 cm; v1 queda a 2 cm.
    expect(r.subir).toBeCloseTo(-0.1, 4);
    expect(r.apoyos.map((a) => [a.id, a.hueco])).toEqual([['v2', 0], ['v1', 0.02]]);
  });
  it('una solera sube hasta la punta de las columnas', () => {
    const solera = pieza('solera', 'solera', [-3.7, 5.0, -2.2], [3.7, 5.0, -2.2]);
    const cols = [pieza('c1', 'columna', [-3.7, 0.5, -2.2], [-3.7, 5.1, -2.2]), pieza('c2', 'columna', [3.7, 0.5, -2.2], [3.7, 5.1, -2.2])];
    expect(apoyoDePieza(solera, cols, []).subir).toBeCloseTo(0.14, 4); // cara de abajo 4,96 → 5,10
  });
  it('lo que va encima (las vigas sobre la solera) no es apoyo', () => {
    const solera = pieza('solera', 'solera', [-3.7, 5.0, -2.2], [3.7, 5.0, -2.2]);
    const viga = pieza('v', 'viga-techo', [0, 5.08, -2.5], [0, 5.3, 2.2]);
    const col = pieza('c1', 'columna', [-3.7, 0.5, -2.2], [-3.7, 4.96, -2.2]);
    const r = apoyoDePieza(solera, [viga, col], []);
    expect(r.apoyos.map((a) => a.id)).toEqual(['c1']);
    expect(r.subir).toBeCloseTo(0, 4);
  });
  it('lo que está muy abajo o la atraviesa no es apoyo; una columna no se apoya', () => {
    const correa = pieza('correa', 'correa-techo', [-3, 5.3, 0], [3, 5.3, 0]);
    expect(apoyoDePieza(correa, [pieza('lejos', 'horizontal', [0, 2, -2], [0, 2, 2])], [])).toBeNull();
    expect(apoyoDePieza(correa, [pieza('pasa', 'columna', [0, 0.5, 0], [0, 6, 0])], [])).toBeNull();
    expect(apoyoDePieza(pieza('c', 'columna', [0, 0, 0], [0, 3, 0]), [correa], [])).toBeNull();
  });

  it('v1.206: una viga dibujada adentro de la solera sube hasta su cara de arriba (la solera no sube a la viga)', () => {
    const solera = pieza('s', 'solera', [-3.7, 5.05, 2.2], [3.7, 5.05, 2.2]);
    const borde = pieza('b', 'borde-techo', [-3.7, 5.35, -2.16], [3.7, 5.35, -2.16]);
    const viga = pieza('v', 'viga-techo', [0.7, 5.02, 2.78], [0.7, 5.44, -2.2]);
    const r = apoyoDePieza(viga, [solera, borde], []);
    expect(r.apoyos.map((a) => a.id).sort()).toEqual(['b', 's']);
    expect(r.subir).toBeGreaterThan(0.05);
    expect(apoyoDePieza(solera, [viga], [])).toBeNull();
  });

  it('v1.208: sobre la que elegís, aunque el orden diga otra cosa y desde más lejos', () => {
    const correa = pieza('c', 'correa-techo', [-3, 5.4, 0], [3, 5.4, 0]);
    const viga = pieza('v', 'viga-techo', [0, 5.0, 2], [0, 5.0, -2]);
    // La viga va debajo de la correa: sin elegir no la toma; eligiéndola sube hasta su cara de arriba.
    expect(apoyoDePieza(viga, [correa], [])).toBeNull();
    const r = apoyoDePieza(viga, [correa], [], { elegida: true });
    expect(r.apoyos[0].id).toBe('c');
    expect(r.subir).toBeGreaterThan(0.4);
  });
});

describe('v1.209: apoyar cada punta', () => {
  it('una solera inclinada apoya cada punta en la columna de su esquina (cambia la caída)', async () => {
    const { apoyoPorPuntas } = await import('./apoyarSobre.js');
    const col = (id, z, arriba) => ({ id, tipo: 'columna', desde: [-3.7, 0.5, z], hasta: [-3.7, arriba, z], largo: arriba - 0.5 });
    // Solera de Calle: punta de Vecino (z -2,2) a 5,50; la de Frente (z 2,78) a 5,08. Columnas: Vecino 5,415, Frente 5,09.
    const solera = { id: 's', tipo: 'solera', desde: [-3.7, 5.5, -2.2], hasta: [-3.7, 5.081, 2.782], largo: 5 };
    const r = apoyoPorPuntas(solera, [col('cv', -2.2, 5.415), col('cf', 2.2, 5.09)], []);
    expect(r.apoyos.map((a) => a.id)).toEqual(['cv', 'cf']);
    expect(r.subirInicio).toBeCloseTo(-0.045, 2); // baja 4,5 cm sobre la de Vecino
    expect(Math.abs(r.subirFin)).toBeLessThan(0.01);
  });
});
