// Tests de "lo que ya compraste" (v1.193). Correr con: npm test
import { describe, it, expect } from 'vitest';
import { cortarDeLoComprado, compradasValidas, precioPorMetroComprado } from './loComprado.js';
import { cuentaRevestimiento, unidadDePrecio } from './revestimientos.js';

describe('cortar de lo comprado (Leandro: 8 tiras de 4,50 y 24 de 5,00 por $ 3.417.475)', () => {
  const compradas = [{ largo: 4.5, cantidad: 8 }, { largo: 5, cantidad: 24 }];

  it('cada pedazo va donde calza mejor y se ve lo que sobra', () => {
    const r = cortarDeLoComprado([4.86, 4.4, 2.3, 2.1, 0.4], compradas);
    expect(r.faltan).toEqual([]);
    expect(r.comprados).toBe(156);
    // 4,86 en una de 5; 4,40 en una de 4,50; 2,30 + 2,10 juntas en otra de 4,50 (calzan mejor que en una de 5)
    expect(r.tiras.find((t) => t.cortes.includes(4.86)).largo).toBe(5);
    expect(r.tiras.find((t) => t.cortes.includes(4.4)).largo).toBe(4.5);
    expect(r.tiras.length).toBeLessThanOrEqual(4);
    expect(r.sinUsar).toHaveLength(32 - r.tiras.length);
    expect(r.usados).toBeCloseTo(14.06);
  });

  it('un pedazo más largo que todas las tiras falta', () => {
    const r = cortarDeLoComprado([5.19, 4], compradas);
    expect(r.faltan).toEqual([5.19]);
  });

  it('el metro de lo comprado', () => {
    expect(precioPorMetroComprado(compradas, 3417475)).toBeCloseTo(21906.89, 1);
    expect(compradasValidas([{ largo: -1, cantidad: 2 }, { largo: 5, cantidad: 1.5 }, { largo: 5, cantidad: 2 }])).toEqual([{ largo: 5, cantidad: 2 }]);
  });
});

describe('chapa por metro lineal', () => {
  it('cuenta metros de tira (no m²) y el precio va por metro', () => {
    const tipo = { venta: 'medida', anchoUtil: 1, anchoTotal: 1.1, largoMaximo: 12, cobro: 'metro', descontarAberturas: true };
    const pano = { largo: 3, h1: 2.5, h2: 2.5, neto: 7.5, huecos: [], donde: 'lado A' };
    const c = cuentaRevestimiento(tipo, [pano]);
    expect(c.unidad).toBe('m');
    expect(c.cantidad).toBeCloseTo(7.5);
    expect(c.piezasReales).toHaveLength(3);
    expect(unidadDePrecio(tipo)).toBe('metro');
  });
});

// v1.194: con "costado mínimo" 0, una ventana que tapa la tira de borde a borde la parte
import { parteLaTira, pedazosDeTira } from './revestimientos.js';
describe('ventana que tapa la tira justo (Leandro: tira 1 de 3, "hay que descontarle el 1,33 de la ventana")', () => {
  it('con costado 0 la parte; con un costado de 5 cm no; sin descontar aberturas, nunca', () => {
    const ventana = { desde: 1.4, hasta: 3, abajo: 3.09, arriba: 4.42 };
    expect(parteLaTira(ventana, 1.4, 2.4, 0)).toBe(true);
    expect(pedazosDeTira(1.4, 2.4, 5.02, [ventana], 0)).toEqual([3.09, 0.6]);
    expect(parteLaTira({ ...ventana, desde: 1.45 }, 1.4, 2.4, 0)).toBe(false);
    expect(parteLaTira({ ...ventana, desde: 1.45 }, 1.4, 2.4, 0.3)).toBe(true);
    expect(parteLaTira(ventana, 1.4, 2.4, -1)).toBe(false);
  });
});
