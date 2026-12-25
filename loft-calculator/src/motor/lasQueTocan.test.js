// Tests v1.210: las que llegan a una pieza la siguen cuando se mueve; y la hoja de medidas. Correr con: npm test
import { describe, it, expect } from 'vitest';
import { lasQueTocan } from './lasQueTocan.js';
import { medidasQueFaltan, hojaHTML } from './hojaDeMedidas.js';

// El entrepiso de Leandro: el tirante (a lo largo de x, en z = -1,05) y las transversales que llegan a él.
const tirante = { id: 'agr:12', tipo: 'piso2', desde: [0.745, 2.79, -1.05], hasta: [3.645, 2.79, -1.05] };
const haciaVecino = { id: 'agr:22', tipo: 'transv-piso2', desde: [2.95, 2.81, -1.09], hasta: [2.95, 2.81, -2.21] };
const haciaFrente = { id: 'transv-piso2:fila:75', tipo: 'transv-piso2', desde: [2.95, 2.81, 2.155], hasta: [2.95, 2.81, -1.055] };
const lejos = { id: 'transv-piso2:fila:60', tipo: 'transv-piso2', desde: [3.1, 2.79, 2.2], hasta: [3.1, 2.79, -2.2] }; // lo cruza entero
const paralela = { id: 'agr:25', tipo: 'piso2', desde: [0.745, 2.75, 0.17], hasta: [3.655, 2.75, 0.17] };

describe('v1.210: las que tocan siguen a la que movés', () => {
  it('el tirante corrido 5 cm hacia Vecino: las transversales que llegan a él se estiran o acortan', () => {
    const r = lasQueTocan(tirante, [0, 0, -0.05], [tirante, haciaVecino, haciaFrente, lejos, paralela]);
    expect(r.map((x) => [x.pieza.id, x.extremo, x.corre])).toEqual([
      ['agr:22', 'desde', 0.05], // su punta "desde" va 5 cm hacia "hasta" (se acorta)
      ['transv-piso2:fila:75', 'hasta', 0.05], // su punta "hasta" va 5 cm más allá (se alarga)
    ]);
  });
  it('si se mueve a lo largo de su propia línea, las que llegan no cambian', () => {
    expect(lasQueTocan(tirante, [0.05, 0, 0], [tirante, haciaVecino, haciaFrente])).toEqual([]);
  });
});

describe('v1.210: hoja de medidas que faltan', () => {
  it('numera la chapa de cada pared y las puestas sin medida ✓, por pared', () => {
    const piezas = [{ id: 'a', tipo: 'columna', grupos: ['B'], desde: [3.7, 0.5, 0], hasta: [3.7, 5, 0], largo: 4.5 },
      { id: 'b', tipo: 'columna', grupos: ['A'], desde: [0, 0.5, 2.2], hasta: [0, 5, 2.2], largo: 4.5 },
      { id: 'c', tipo: 'columna', grupos: ['A'], desde: [1, 0.5, 2.2], hasta: [1, 5, 2.2], largo: 4.5 }];
    const avance = { a: { instalada: true }, b: { instalada: true, verificada: true }, c: { instalada: true } };
    const r = medidasQueFaltan(piezas, avance, { paredes: { A: { altoChapa: 4.75 } } }, [{ lado: 'B', alturasEstructura: [4.6, 4.97] }]);
    expect(r.chapa.map((c) => [c.n, c.lado, c.puntas, c.actual])).toEqual([[1, 'A', 1, [4.75, 4.75]], [2, 'B', 2, null], [3, 'C', 1, null], [4, 'D', 1, null]]);
    expect(r.piezas.map((p) => [p.n, p.id, p.zona])).toEqual([[5, 'c', 'A'], [6, 'a', 'B']]);
    expect(r.techo).toEqual([]);
    const html = hojaHTML(r, { nombreZona: (z) => ({ A: 'Frente', B: 'Patio' }[z] ?? z) });
    expect(html).toMatch(/<h2>Frente <small>\(1\)/);
    expect(html).toMatch(/izq: ______ der: ______/);
  });
});

describe('v1.210: la hoja con el techo', () => {
  it('cada pieza del techo con la cara de arriba de cada punta desde abajo del borde, y el lado de cada punta', () => {
    const borde = { id: 'marco-piso:A', tipo: 'marco-piso', desde: [-3.7, 0.45, 2.2], hasta: [3.7, 0.45, 2.2], largo: 7.4 };
    const viga = { id: 'v', tipo: 'viga-techo', desde: [0.7, 5.1, 2.2], hasta: [0.7, 5.45, -2.2], largo: 4.4 };
    const r = medidasQueFaltan([borde, viga], {}, { largo: 7.4, ancho: 4.4 }, [], []);
    // Sin catálogo: perfiles de 5 cm → base 0,425; cara de arriba = eje + 0,025.
    expect(r.techo[0].puntas.map((p) => [p.lado, p.actual])).toEqual([['A', 4.7], ['C', 5.05]]);
    expect(hojaHTML(r, {})).toMatch(/lado A/);
  });
});

