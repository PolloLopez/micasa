import { describe, it, expect } from 'vitest';
import { escalerasComodasEnObra, escaleraEnObra } from './escaleraEnObra.js';

// La escalera de Leandro (22/12): zanca a 37,1°, 2,34 m de piso terminado a piso terminado.
const d = { corrida: 3.2316, subida: 2.34, alto: 0.08, pisoAbajo: 0.018, alturaTotal: 2.34, espesorPeldano: 0.04, anchoViga: 0.08 };

describe('escaleras cómodas en obra (v1.196)', () => {
  const ops = escalerasComodasEnObra(d);
  it('todas cómodas, de más escalones a menos y ninguna de más de 20 cm', () => {
    expect(ops.map((o) => o.alzadas)).toEqual([14, 13, 12]);
    ops.forEach((o) => {
      expect(o.alzada).toBeLessThanOrEqual(0.2);
      expect(escaleraEnObra({ ...d, corrida: o.corrida, alzadaObjetivo: o.alzada }).comoda).toBe(true);
    });
  });
  it('la de ahora no mueve el pie; 13 de 18 cm pide correrlo unos cm y es la recomendada', () => {
    expect(ops.find((o) => o.alzadas === 12).mover).toBe(0);
    const trece = ops.find((o) => o.alzadas === 13);
    expect(trece.alzada).toBeCloseTo(0.18, 4);
    expect(trece.mover).toBeGreaterThan(0);
    expect(trece.mover).toBeLessThanOrEqual(0.15);
    expect(trece.recomendada).toBe(true);
    expect(ops.filter((o) => o.recomendada)).toHaveLength(1);
  });
  it('con el largo real de la zanca dice cuánto le falta', () => {
    const conLargo = escalerasComodasEnObra({ ...d, largoReal: 4.05 });
    expect(conLargo.find((o) => o.alzadas === 13).falta).toBeGreaterThan(0.05);
  });
  it('sin datos, ninguna', () => {
    expect(escalerasComodasEnObra({ ...d, alturaTotal: 0 })).toEqual([]);
  });
});
