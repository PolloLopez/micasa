// Tests v1.168: escalera de 2 largueros con soportes a lo largo (de la pisada) soldados contra cada larguero.
// Leandro: "yo debo ingresar el espesor de la madera, la alzada y la pisada; el sistema calcula el largo del larguero
// (desde la estructura del piso) y dónde inicia el larguero". Correr con: npm test
import { describe, it, expect } from 'vitest';
import { generarEstructura, listarPiezas, estructuraDePiso } from './estructura.js';
import { CATALOGO_INICIAL } from './presupuesto.js';
import { medidaAlto } from './uniones.js';
import { validarParametros } from './validacion.js';
import { PARAMS_INICIALES as P, ABERTURAS_INICIALES } from './parametrosIniciales.js';

const params = { ...P, escalera: { ...P.escalera, activa: true, forma: 'recta', largueros: 2, peldanos: 'soportes', huella: 0.27, contrahuellaObjetivo: 0.18, espesorPeldano: 0.05 } };
const e = generarEstructura(params, ABERTURAS_INICIALES, CATALOGO_INICIAL);
const piezas = listarPiezas(e).filter((p) => p.grupos?.includes('escalera'));
const r = e.escalera.resumen;
const C = r.contrahuella;
const altoApoyo = medidaAlto({ tipo: 'apoyo-escalon' }, CATALOGO_INICIAL);

describe('v1.168: soportes a lo largo de la pisada', () => {
  it('es un valor válido', () => {
    expect(validarParametros(params)['escalera.peldanos']).toBeUndefined();
  });
  it('dos soportes por escalón, de la profundidad de la pisada, con la cara de arriba debajo de la madera', () => {
    const soportes = piezas.filter((p) => p.tipo === 'apoyo-escalon');
    expect(soportes).toHaveLength(2 * (r.contrahuellas - 1));
    soportes.forEach((s) => expect(s.largo).toBeCloseTo(0.27, 4));
    const del1 = soportes.filter((s) => s.id.startsWith('esc-apoyo:1:'));
    del1.forEach((s) => expect(s.desde[1] + altoApoyo / 2).toBeCloseTo(r.pisoAbajo + C - 0.05, 4));
  });
  it('el larguero pasa por el medio de cada soporte y apoya abajo sobre la estructura del piso', () => {
    const larguero = piezas.find((p) => p.id === 'esc-zanca:1');
    const abajo = larguero.desde[1] < larguero.hasta[1] ? larguero.desde : larguero.hasta;
    const arriba = larguero.desde[1] < larguero.hasta[1] ? larguero.hasta : larguero.desde;
    expect(abajo[1]).toBeCloseTo(estructuraDePiso(params, CATALOGO_INICIAL, 'piso', params.elevacion), 4);
    // el medio del soporte del escalón 3 del mismo lado cae sobre el eje del larguero (en alto)
    const s = piezas.find((p) => p.id === 'esc-apoyo:3:0');
    const medio = s.desde.map((v, i) => (v + s.hasta[i]) / 2);
    const t = Math.hypot(medio[0] - arriba[0], medio[2] - arriba[2]) / Math.hypot(abajo[0] - arriba[0], abajo[2] - arriba[2]);
    expect(arriba[1] + (abajo[1] - arriba[1]) * t).toBeCloseTo(medio[1], 3);
  });
  it('da el largo del larguero (cara de arriba más larga que la de abajo) y dónde arranca respecto de la pared', () => {
    const l = r.larguero;
    expect(l.largoArriba).toBeGreaterThan(l.largoEje);
    expect(l.largoEje).toBeGreaterThan(l.largoAbajo);
    expect(l.angulo).toBeCloseTo(Math.atan2(C, 0.27) * 180 / Math.PI, 1);
    expect(l.pared).toBe(params.escalera.bajaHacia);
    expect(typeof l.distanciaPared).toBe('number');
  });
  it('más madera: el larguero baja y queda más corto', () => {
    const mas = generarEstructura({ ...params, escalera: { ...params.escalera, espesorPeldano: 0.075 } }, ABERTURAS_INICIALES, CATALOGO_INICIAL);
    expect(mas.escalera.resumen.larguero.largoEje).toBeLessThan(r.larguero.largoEje);
  });
});

describe('v1.170: los 2 largueros se mueven juntos', () => {
  it('lo hecho a mano en uno vale para el gemelo', async () => {
    const { gemeloDeLarguero, conLarguerosGemelos } = await import('./estructura.js');
    expect(gemeloDeLarguero('esc-zanca:1')).toBe('esc-zanca:1:2');
    expect(gemeloDeLarguero('esc-zanca:1:2')).toBe('esc-zanca:1');
    expect(gemeloDeLarguero('agr:13')).toBeNull();
    expect(conLarguerosGemelos({ 'esc-zanca:1': { moverZ: -0.25 } })['esc-zanca:1:2']).toEqual({ moverZ: -0.25 });
  });
  it('en la obra: con medida real en uno, los dos miden lo mismo', () => {
    const p = { ...params, avancePiezas: { 'esc-zanca:1': { medidaReal: 3.5 } } };
    const z = listarPiezas(generarEstructura(p, ABERTURAS_INICIALES, CATALOGO_INICIAL)).filter((x) => x.tipo === 'zanca');
    expect(z.map((x) => x.largo.toFixed(3))).toEqual(['3.500', '3.500']);
  });
});
