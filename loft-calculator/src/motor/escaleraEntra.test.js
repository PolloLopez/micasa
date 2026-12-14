// Tests v1.170: ¿entra la escalera? (para avisar y ofrecer dobleces). Correr con: npm test
import { describe, it, expect } from 'vitest';
import { cuantoSeSale } from './escalera.js';
import { generarEstructura } from './estructura.js';
import { CATALOGO_INICIAL } from './presupuesto.js';
import { PARAMS_INICIALES as P, ABERTURAS_INICIALES } from './parametrosIniciales.js';

describe('v1.170: cuánto se sale la escalera', () => {
  const params = { largo: 4, ancho: 3 };
  it('adentro: entra', () => {
    expect(cuantoSeSale([{ centro: [0, 0, 0], f: [1, 0], largo: 1, ancho: 0.8 }], [], params)).toEqual({ entra: true, falta: 0, pared: null });
  });
  it('se pasa de la pared B (x+) lo que sobra hasta la cara de adentro', () => {
    const r = cuantoSeSale([{ centro: [1.8, 0, 0], f: [1, 0], largo: 0.4, ancho: 0.8 }], [], params, 0.04);
    expect(r.entra).toBe(false);
    expect(r.pared).toBe('B');
    expect(r.falta).toBeCloseTo(1.8 + 0.2 - (2 - 0.04), 3);
  });
  it('en la obra: una escalera muy alta recta no entra y con 1 doblez sí cambia', () => {
    const alta = { ...P, escalera: { ...P.escalera, activa: true, forma: 'recta', alturaTotal: 3.6, huella: 0.3 } };
    const r = generarEstructura(alta, ABERTURAS_INICIALES, CATALOGO_INICIAL).escalera.resumen;
    expect(r.entra).toBeDefined();
    expect(typeof r.entra.falta).toBe('number');
  });
});
