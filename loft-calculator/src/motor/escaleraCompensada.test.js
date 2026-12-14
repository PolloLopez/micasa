// Tests v1.169: escalera compensada (los primeros escalones doblados en abanico). Correr con: npm test
import { describe, it, expect } from 'vitest';
import { generarEstructura } from './estructura.js';
import { CATALOGO_INICIAL } from './presupuesto.js';
import { validarParametros } from './validacion.js';
import { PARAMS_INICIALES as P, ABERTURAS_INICIALES } from './parametrosIniciales.js';

const LADOS = ['A', 'B', 'C', 'D'];
const base = { ...P, escalera: { ...P.escalera, activa: true, forma: 'recta', largueros: 2, peldanos: 'soportes' } };
// Las dos paredes de costado de la bajada (perpendiculares a bajaHacia).
const i = LADOS.indexOf(base.escalera.bajaHacia);
const costados = [LADOS[(i + 1) % 4], LADOS[(i + 3) % 4]];
const con = (c) => generarEstructura({ ...base, escalera: { ...base.escalera, compensada: { activa: true, escalones: 3, angosto: 0.12, giroHacia: costados[0], ...c } } }, ABERTURAS_INICIALES, CATALOGO_INICIAL);
const area = (pol) => Math.abs(pol.reduce((a, p, k) => { const q = pol[(k + 1) % pol.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0) / 2);

describe('v1.169: compensada', () => {
  it('los primeros N escalones van en abanico, con su polígono; los demás siguen rectos', () => {
    const e = con({});
    const r = e.escalera.resumen;
    const escalones = e.escalera.escalones;
    expect(escalones).toHaveLength(r.contrahuellas - 1);
    const comp = escalones.filter((s) => s.compensado);
    expect(comp.map((s) => s.id).sort()).toEqual(['esc-escalon:1', 'esc-escalon:2', 'esc-escalon:3']);
    comp.forEach((s) => { expect(s.poligono.length).toBeGreaterThanOrEqual(4); expect(area(s.poligono)).toBeGreaterThan(0.1); });
    // cada uno a su altura
    expect(comp.find((s) => s.id === 'esc-escalon:2').centro[1]).toBeCloseTo(r.pisoAbajo + 2 * r.contrahuella, 6);
  });
  it('del lado de adentro cada uno mide lo angosto; en el medio, una pisada parecida a la recta', () => {
    const r = con({}).escalera.resumen.compensada;
    expect(r.angosto).toBeCloseTo(0.12, 6);
    expect(r.pisadaEnElMedio).toBeGreaterThan(0.2);
    expect(r.pared).toBe(costados[0]);
    expect(typeof r.distanciaPared).toBe('number');
  });
  it('el larguero recto termina donde empiezan los compensados', () => {
    const r = con({}).escalera.resumen;
    expect(r.larguero.hastaCompensados).toBe(true);
    const recta = generarEstructura(base, ABERTURAS_INICIALES, CATALOGO_INICIAL).escalera.resumen.larguero;
    expect(r.larguero.largoEje).toBeLessThan(recta.largoEje);
  });
  it('si la pared no es de costado, no dobla', () => {
    const e = con({ giroHacia: base.escalera.bajaHacia });
    expect(e.escalera.escalones.some((s) => s.compensado)).toBe(false);
  });
  it('valida los datos', () => {
    const p = { ...base, escalera: { ...base.escalera, compensada: { activa: true, escalones: 12, angosto: 0.01, giroHacia: 'X' } } };
    const err = validarParametros(p);
    expect(err['escalera.compensada.escalones']).toBeDefined();
    expect(err['escalera.compensada.angosto']).toBeDefined();
    expect(err['escalera.compensada.giroHacia']).toBeDefined();
  });
});
