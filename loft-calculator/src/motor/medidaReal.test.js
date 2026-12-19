// v1.184.2 (auditoría, punto 6): la medida real corre la punta libre.
import { describe, it, expect } from 'vitest';
import { puntaQueSeMueve, conLaMedida } from './medidaReal.js';

const pieza = (id, desde, hasta) => ({ id, desde, hasta, largo: Math.hypot(...hasta.map((v, i) => v - desde[i])) });
const columna = pieza('col:1', [0, 0, 0], [0, 3, 0]);

describe('medida real: qué punta se corre', () => {
  it('una faja soldada en su punta "hasta" a una columna se estira por la punta "desde"', () => {
    const faja = pieza('horiz:1', [-2, 1, 0], [0, 1, 0]);
    expect(puntaQueSeMueve(faja, [faja, columna])).toBe('desde');
    const { desde, hasta } = conLaMedida(faja, 2.1, 'desde');
    expect(hasta).toEqual([0, 1, 0]);
    expect(desde[0]).toBeCloseTo(-2.1);
  });
  it('si las dos puntas tocan, una vertical crece para arriba', () => {
    const viga = pieza('v:1', [-1, 3, 0], [1, 3, 0]);
    const piso = pieza('p:1', [-1, 0, 0], [1, 0, 0]);
    const dada = pieza('col:2', [0, 3, 0], [0, 0, 0]); // dibujada de arriba hacia abajo
    expect(puntaQueSeMueve(dada, [dada, viga, piso])).toBe('desde'); // su "desde" es la de arriba
  });
  it('sin nada que la toque, por la punta "hasta" (como antes)', () => {
    const suelta = pieza('agr:1', [5, 1, 5], [7, 1, 5]);
    expect(puntaQueSeMueve(suelta, [suelta, columna])).toBe('hasta');
  });
});
