// Tests v1.112: empalme cargado en una pieza más corta que la barra (Leandro: "debo poder ingresar qué medida es hasta la unión"). npm test
import { describe, it, expect } from 'vitest';
import { optimizarCortes, empalmeElegido } from './optimizadorCortes.js';

describe('v1.112: empalme en una pieza corta', () => {
  it('una pieza de 4 m con unión a 1,5 m se corta en 1,5 + 2,5 aunque entre en la barra de 6 m', () => {
    const r = optimizarCortes([{ largo: 4, id: 'p1', empalmeFijo: [1.5] }], 6, {});
    expect(r.piezasEmpalmadas).toBe(1);
    const tramos = r.barras.flatMap((b) => b.piezas ?? b.cortes ?? []).map((x) => x.largo ?? x).sort();
    expect(tramos.map((x) => Number(Number(x).toFixed(2)))).toEqual([1.5, 2.5]);
  });
  it('sin empalme cargado, una pieza corta va entera', () => {
    expect(optimizarCortes([{ largo: 4, id: 'p1' }], 6, {}).piezasEmpalmadas).toBe(0);
    expect(empalmeElegido({ largo: 4 }, 6)).toBeNull();
  });
});
