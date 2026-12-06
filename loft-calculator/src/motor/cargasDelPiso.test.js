// Tests v1.125: lo pesado sobre los pisos y sus refuerzos. Correr con: npm test
import { describe, it, expect } from 'vitest';
import { vigaApoyada, seccionDeCanto, cargasDelPiso, cosasPesadas, PESOS_MUEBLE, estadoDeUso } from './cargasDelPiso.js';
import { generarEstructura } from './estructura.js';
import { PARAMS_INICIALES as P, ABERTURAS_INICIALES } from './parametrosIniciales.js';
import { CATALOGO_INICIAL } from './presupuesto.js';
import { resolverCatalogo } from './perfiles.js';
import { muebleNuevo, validarMueble } from './interiores.js';

const cat = resolverCatalogo(CATALOGO_INICIAL);

describe('v1.125: viga apoyada (la cuenta de cada tirante)', () => {
  it('carga repartida: momento qL²/8 y flecha 5qL⁴/384EI', () => {
    const r = vigaApoyada(4, [{ desde: 0, hasta: 4, kNm: 1 }], { E: 200000, I: 1e6 });
    expect(r.momento).toBeCloseTo(2, 2);
    expect(r.flecha).toBeCloseTo((5 * 4000 ** 4) / (384 * 200000 * 1e6), 1);
  });
  it('carga en el medio (casi puntual): momento PL/4', () => {
    const r = vigaApoyada(4, [{ desde: 1.99, hasta: 2.01, kNm: 1 / 0.02 }], { E: 200000, I: 1e6 });
    expect(r.momento).toBeCloseTo(1, 1);
  });
  it('C 80x40x15x1,6 de canto: inercia ≈ 31 cm⁴ (como las tablas)', () => {
    const s = seccionDeCanto({ tipo: 'c', a: 80, b: 40, c: 15, espesor: 1.6 });
    expect(s.I / 1e4).toBeGreaterThan(29);
    expect(s.I / 1e4).toBeLessThan(33);
    expect(seccionDeCanto({ tipo: 'cuadrado', a: 80, b: 80, espesor: 2 }).I).toBeCloseTo((80 ** 4 - 76 ** 4) / 12, 0);
  });
});

describe('v1.125: cargas del piso', () => {
  const conMuebles = (muebles) => ({ ...P, muebles });
  it('los pesos de fábrica y el peso propio del mueble (ficha)', () => {
    const h = { ...muebleNuevo('heladera', [], 1), nivel: 'piso' };
    expect(cosasPesadas(conMuebles([h]))[0].kg).toBe(PESOS_MUEBLE.heladera);
    expect(cosasPesadas(conMuebles([{ ...h, peso: 90 }]))[0]).toMatchObject({ kg: 90, propio: true });
    const silla = { ...muebleNuevo('silla', [], 2), nivel: 'piso' };
    expect(cosasPesadas(conMuebles([silla]))).toHaveLength(0); // no pesa como para contarla
    expect(validarMueble({ ...h, peso: -1 }, P)).toMatch(/peso/i);
    expect(validarMueble({ ...h, peso: 120 }, P)).toBeNull();
  });
  it('cada cosa pesada dice qué tirantes la llevan, cuánto los usa y, si hace falta, un refuerzo que la mejora', () => {
    const h = { ...muebleNuevo('heladera', [], 1), nivel: 'piso' };
    const params = conMuebles([h]);
    const e = generarEstructura(params, ABERTURAS_INICIALES, CATALOGO_INICIAL);
    const r = cargasDelPiso(params, e, cat);
    expect(r.base.piso.uso).toBeGreaterThan(0);
    const c = r.cosas[0];
    expect(c.cuantos).toBeGreaterThan(0);
    expect(c.tirantes.length).toBeGreaterThan(0);
    expect(c.uso).toBeGreaterThan(0);
    // más peso, más uso
    const pesada = cargasDelPiso(conMuebles([{ ...h, peso: 600 }]), e, cat).cosas[0];
    expect(pesada.uso).toBeGreaterThan(c.uso);
    // con un apoyo en el medio queda mejor que sin nada
    if (pesada.opciones.length) expect(pesada.opciones[0].uso).toBeLessThan(pesada.uso);
  });
  it('semáforo', () => {
    expect(estadoDeUso(80)).toBe('bien');
    expect(estadoDeUso(95)).toBe('justo');
    expect(estadoDeUso(150)).toBe('reforzar');
  });
});
