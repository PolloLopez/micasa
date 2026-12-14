// Tests v1.172: cotas de replanteo (dónde va cada cosa, a la cara de adentro de las paredes). Correr con: npm test
import { describe, it, expect } from 'vitest';
import { cotasDeReplanteo, vistaDePlanta } from './planos.js';
import { generarEstructura } from './estructura.js';
import { CATALOGO_INICIAL } from './presupuesto.js';
import { PARAMS_INICIALES as P, ABERTURAS_INICIALES } from './parametrosIniciales.js';

describe('v1.172: replanteo', () => {
  it('a la pared más cercana, a lo largo y a lo ancho, desde la cara de adentro', () => {
    const c = cotasDeReplanteo([{ nombre: 'Mesada', puntos: [[1, 0.5], [2.6, 0.5], [2.6, 1.1], [1, 1.1]] }], 7.4, 4.4, 0.04, { A: 'Frente', B: 'Patio', C: 'Vecino', D: 'Calle' });
    expect(c).toEqual([
      { objeto: 'Mesada', pared: 'Calle', distancia: 0.96, desde: [0.04, 0.8], hasta: [1, 0.8], eje: 'x' },
      { objeto: 'Mesada', pared: 'Frente', distancia: 0.46, desde: [1.8, 0.04], hasta: [1.8, 0.5], eje: 'y' },
    ]);
  });
  it('la otra pared si está más cerca', () => {
    const c = cotasDeReplanteo([{ nombre: 'X', puntos: [[7, 4], [7.2, 4.2]] }], 7.4, 4.4, 0.04);
    expect(c.map((x) => [x.pared, x.distancia])).toEqual([['B', 0.16], ['C', 0.16]]);
  });
  it('la planta de abajo trae la escalera (el escalón 1 primero) y su replanteo', () => {
    const params = { ...P, escalera: { ...P.escalera, activa: true } };
    const e = generarEstructura(params, ABERTURAS_INICIALES, CATALOGO_INICIAL);
    const v = vistaDePlanta(e, params, 'piso', CATALOGO_INICIAL);
    expect(v.escalera.escalones[0].numero).toBe(1);
    expect(v.replanteo.filter((c) => c.objeto === 'Escalera')).toHaveLength(2);
    expect(vistaDePlanta(e, params, 'piso2', CATALOGO_INICIAL)?.escalera ?? null).toBeNull();
  });
});
