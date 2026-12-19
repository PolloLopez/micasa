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
    // v1.183.6: con sus 14 alzadas no entra: lo más cerca es pisada 25,4 (el pie se corre)…
    expect(r.mismas.ok).toBe(false);
    expect(r.mismas.contrahuellas).toBe(14);
    expect(r.mismas.pisada).toBeCloseTo(0.6 - 2 * 2.427 / 14, 4);
    expect(r.mismas.base).toBeGreaterThan(3.12);
    // …o con 13 alzadas, el pie donde está.
    expect(r.otra.contrahuellas).toBe(13);
    expect(esComoda(r.otra.alzada, r.otra.pisada)).toBe(true);
    // Si con las suyas entra, es esa.
    expect(comodaParaBase(13 * 0.27, 2.427, 14).mismas.ok).toBe(true);
  });
  it('si ninguna es cómoda, propone la base cómoda más cercana', () => {
    const r = comodaParaBase(1.5, 2.427, 14);
    expect(r.mismas.ok).toBe(false);
    expect(r.otra).toBeNull();
    expect(r.mismas.base).toBeGreaterThan(1.5);
    expect(esComoda(r.mismas.alzada, r.mismas.pisada)).toBe(true);
  });
  it('largo objetivo: busca la pisada cómoda (el largo crece con la pisada)', () => {
    // Un largo "de juguete": corrida (n − 1) × pisada y altura 2,427 (Pitágoras).
    const largoCon = (h, n) => Math.hypot((n - 1) * h, 2.427);
    const r = comodaParaLargo(4.2, 2.427, 14, largoCon);
    expect(r.mismas.ok).toBe(true);
    expect(largoCon(r.mismas.pisada, 14)).toBeCloseTo(4.2, 3);
    expect(esComoda(r.mismas.alzada, r.mismas.pisada)).toBe(true);
    const corto = comodaParaLargo(3.0, 2.427, 14, largoCon);
    expect(corto.mismas.ok).toBe(false);
    expect(corto.mismas.largo).toBeGreaterThan(3.0);
  });
});
