// Tests v1.105: despiece del OSB del piso (juntas sobre tirantes, filas trabadas, cortes y placas). Correr con: npm test
import { describe, it, expect } from 'vitest';
import { despieceOsb, textoPedidoOsb, ejesDelPiso } from './despieceOsb.js';
import { generarEstructura } from './estructura.js';
import { PARAMS_INICIALES as P, ABERTURAS_INICIALES } from './parametrosIniciales.js';

const rect = (largo, ancho) => ({ origen: [-largo / 2, -ancho / 2], u: [1, 0], largoU: largo, v: [0, 1], largoV: ancho });
const tirantesCada = (largo, ancho, sep) => {
  const r = [];
  for (let a = sep; a < largo - 1e-6; a += sep) r.push({ desde: [-largo / 2 + a, 0, -ancho / 2], hasta: [-largo / 2 + a, 0, ancho / 2] });
  return r;
};

describe('v1.105: despiece del OSB del piso', () => {
  it('los tirantes cruzan el lado corto: las placas van con el largo cruzándolos', () => {
    expect(ejesDelPiso(rect(7.5, 4.5))).toMatchObject({ largoA: 7.5, largoB: 4.5 });
  });
  it('con tirantes cada 0,61 las juntas caen justo en un tirante (2,44 = 4 × 0,61) y las filas van trabadas', () => {
    const d = despieceOsb(rect(4.88, 2.44), tirantesCada(4.88, 2.44, 0.61));
    expect(d.filas).toBe(2);
    const fila1 = d.placas.filter((p) => p.fila === 1).map((p) => p.largo);
    const fila2 = d.placas.filter((p) => p.fila === 2).map((p) => p.largo);
    expect(fila1).toEqual([2.44, 2.44]);
    expect(fila2).toEqual([1.22, 2.44, 1.22]); // trabada: arranca con media placa
    expect(d.sinApoyo).toBe(0);
    expect(d.enteras).toBe(3);
    expect(d.compradas).toBe(4); // las dos medias salen de una placa
  });
  it('cada junta cae sobre un tirante (o en el borde)', () => {
    const d = despieceOsb(rect(7.5, 4.5), tirantesCada(7.5, 4.5, 0.5));
    d.placas.forEach((p) => {
      expect(d.apoyos.some((x) => Math.abs(x - p.a0) < 0.002)).toBe(true);
      expect(d.apoyos.some((x) => Math.abs(x - p.a1) < 0.002)).toBe(true);
      expect(p.largo).toBeLessThanOrEqual(2.44 + 1e-9);
    });
    // la última fila, angosta: 4,5 − 3 × 1,22 = 0,84
    expect(d.placas.filter((p) => p.fila === 4).every((p) => Math.abs(p.ancho - 0.84) < 1e-9)).toBe(true);
    expect(d.m2).toBeCloseTo(7.5 * 4.5, 6);
  });
  it('sin tirantes a menos de 2,44: la placa queda sin apoyo y se avisa', () => {
    const d = despieceOsb(rect(6, 1.22), []);
    expect(d.sinApoyo).toBeGreaterThan(0);
  });
  it('el hueco de la escalera: lo que cae entero adentro no se pide, lo que toca se recorta', () => {
    const r = rect(4.88, 2.44);
    const d = despieceOsb(r, tirantesCada(4.88, 2.44, 0.61), [{ x1: -2.44, x2: 0.5, z1: -1.22, z2: 0 }]);
    expect(d.placas.some((p) => p.fila === 1 && p.a0 === 0)).toBe(false); // la primera de la fila 1 cae entera en el hueco
    expect(d.placas.some((p) => p.recorte)).toBe(true);
  });
  it('con la obra de fábrica: el piso sale del rectángulo y los tirantes de la estructura', () => {
    const e = generarEstructura(P, ABERTURAS_INICIALES);
    const d = despieceOsb(e.plantaPiso, e.piso.tirantes);
    expect(d.m2).toBeCloseTo(e.plantaPiso.largoU * e.plantaPiso.largoV, 3);
    expect(d.compradas).toBeGreaterThan(0);
    const texto = textoPedidoOsb([{ nombre: 'Piso', d }], 'Loft');
    expect(texto).toMatch(/Total: \d+ placas/);
  });
});
