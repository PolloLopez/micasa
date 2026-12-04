// Tests v1.111: cruces de las piezas agregadas a mano (Leandro: "me dice que no cruza y realmente cruza"). Correr con: npm test
import { describe, it, expect } from 'vitest';
import { generarEstructura, listarPiezas } from './estructura.js';
import { PARAMS_INICIALES as P, ABERTURAS_INICIALES } from './parametrosIniciales.js';
import { CATALOGO_INICIAL } from './presupuesto.js';
import { claveCruce } from './crucesElegidos.js';
import { comoTerminaCadaPunta, crucesDelMedio } from './comoTermina.js';

// Una agregada horizontal por el frente (A), de la primera columna a la tercera: atraviesa la del medio.
const e0 = generarEstructura(P, ABERTURAS_INICIALES, CATALOGO_INICIAL);
const [c1, c2, c3] = e0.columnas.filter((c) => c.grupos.includes('A') && !c.id.includes(':arriba')).sort((a, b) => a.desde[0] - b.desde[0]);
const y = P.elevacion + 1.1;
const agregada = { id: 'agr:1', tipo: 'horizontal', grupos: ['A'], desde: [c1.desde[0], y, c1.desde[2]], hasta: [c3.desde[0], y, c3.desde[2]], insumo: 'correa' };
const base = c2.id.split('~')[0];
const armar = (crucesElegidos = {}) => {
  const params = { ...P, piezasAgregadas: [agregada], crucesElegidos };
  const e = generarEstructura(params, ABERTURAS_INICIALES, CATALOGO_INICIAL);
  return { e, params, piezas: listarPiezas(e) };
};
const clave = claveCruce('agr:1', base);

describe('v1.111: cruces de las agregadas', () => {
  it('encuentra la columna que la atraviesa y, sin elegir, se cruzan sin cortar (como antes)', () => {
    const { e, piezas } = armar();
    const delaAgregada = e.crucesDePiezas['agr:1'];
    expect(delaAgregada.map((c) => c.otra)).toContain(base);
    expect(delaAgregada.find((c) => c.otra === base).resultado).toBe('encimada');
    expect(piezas.filter((p) => p.id.startsWith('agr:1'))).toHaveLength(1);
    // la columna también lo ve
    expect(e.crucesDePiezas[base].some((c) => c.otra === 'agr:1' && c.conAgregada)).toBe(true);
  });

  it('cortada y soldada contra la columna: queda en dos y se le saca el ancho de la columna (más la luz)', () => {
    const sin = armar().piezas.find((p) => p.id === 'agr:1');
    const { e, piezas } = armar({ [clave]: { forma: 'corta', entera: base } });
    const tramos = piezas.filter((p) => p.id.startsWith('agr:1~'));
    expect(tramos).toHaveLength(2);
    const ancho = 0.1; // caño 100×100
    expect(tramos.reduce((a, p) => a + p.largo, 0)).toBeCloseTo(sin.largo - ancho - 2 * (e.uniones?.luz ?? 0), 2);
    expect(e.crucesDePiezas['agr:1'].find((c) => c.otra === base).resultado).toBe('se corta');
    expect(tramos[0].agregadaEntera.largo).toBeCloseTo(sin.largo, 4);
  });

  it('entera: la columna se corta contra la agregada (solo sin cuidar las estructurales)', () => {
    const params = { ...P, piezasAgregadas: [agregada], crucesElegidos: { [clave]: { forma: 'corta', entera: 'agr:1' } }, uniones: { ...P.uniones, cuidarEstructurales: false } };
    const piezas = listarPiezas(generarEstructura(params, ABERTURAS_INICIALES, CATALOGO_INICIAL));
    expect(piezas.filter((p) => p.id.startsWith('agr:1'))).toHaveLength(1);
    expect(piezas.filter((p) => p.id.split('~')[0] === base).length).toBeGreaterThanOrEqual(2);
  });
  it('v1.112: cuidando las estructurales (de fábrica), la columna no se corta: se corta la agregada', () => {
    const { piezas } = armar({ [clave]: { forma: 'corta', entera: 'agr:1' } });
    expect(piezas.filter((p) => p.id.split('~')[0] === base)).toHaveLength(1);
    expect(piezas.filter((p) => p.id.startsWith('agr:1~'))).toHaveLength(2);
  });

  it('en el panel: el cruce aparece en "la atraviesa" y las puntas siguen siendo las de la pieza entera', () => {
    const { e, params, piezas } = armar({ [clave]: { forma: 'corta', entera: base } });
    const tramo = piezas.find((p) => p.id === 'agr:1~2');
    const puntas = comoTerminaCadaPunta(tramo, { cruces: e.crucesDePiezas, piezas }, params, CATALOGO_INICIAL);
    expect(puntas.hasta?.otra.id.split('~')[0]).toBe(c3.id.split('~')[0]);
    expect(crucesDelMedio(tramo, e.crucesDePiezas, puntas).some((c) => c.otra === base)).toBe(true);
  });
});
