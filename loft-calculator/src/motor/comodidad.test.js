// v1.183.5: la regla de comodidad manda (2 alzadas + 1 pisada de 60 a 65 cm, alzada ≤ 20, pisada ≥ 22).
import { describe, it, expect } from 'vitest';
import { esComoda, pisadasComodas, comodaParaBase, comodaParaLargo } from './comodidad.js';

describe('regla de comodidad', () => {
  it('17,3 + 17,3 + 24 = 58,6: no es cómoda; con 27 sí', () => {
    expect(esComoda(0.173, 0.24)).toBe(false);
    expect(esComoda(0.173, 0.27)).toBe(true);
    expect(esComoda(0.21, 0.22)).toBe(false); // alzada de más de 20
  });
  it('las pisadas cómodas para una alzada', () => {
    const [min, max] = pisadasComodas(0.18);
    expect(min).toBeCloseTo(0.24);
    expect(max).toBeCloseTo(0.29);
  });
  it('con el pie en una base dada busca la cantidad de alzadas que la deja cómoda', () => {
    // 2,427 m de alto, 14 alzadas (17,34 cm): base de 13 × 24 = 3,12 m no es cómoda; con 13 alzadas (18,67) y
    // pisadas de 3,12 / 12 = 26 cm, 2 × 18,67 + 26 = 63,3: cómoda.
    const r = comodaParaBase(3.12, 2.427, 14);
    expect(r.ok).toBe(true);
    expect(r.contrahuellas).toBe(13);
    expect(esComoda(r.alzada, r.pisada)).toBe(true);
  });
  it('si ninguna es cómoda, propone la base cómoda más cercana', () => {
    const r = comodaParaBase(1.5, 2.427, 14);
    expect(r.ok).toBe(false);
    expect(r.cercana.base).toBeGreaterThan(1.5);
    expect(esComoda(r.cercana.alzada, r.cercana.pisada)).toBe(true);
  });
  it('largo objetivo: busca la pisada cómoda (el largo crece con la pisada)', () => {
    // Un largo "de juguete": corrida (n − 1) × pisada y altura 2,427 (Pitágoras).
    const largoCon = (h, n) => Math.hypot((n - 1) * h, 2.427);
    const r = comodaParaLargo(4.0, 2.427, 14, largoCon);
    expect(r.ok).toBe(true);
    expect(largoCon(r.pisada, r.contrahuellas)).toBeCloseTo(4.0, 3);
    expect(esComoda(r.alzada, r.pisada)).toBe(true);
    const corto = comodaParaLargo(3.0, 2.427, 14, largoCon);
    expect(corto.ok).toBe(false);
    expect(corto.cercana.largo).toBeGreaterThan(3.0);
  });
});
