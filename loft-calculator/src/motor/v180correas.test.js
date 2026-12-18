// v1.180: correas apoyadas encima de las vigas (también las agregadas) y correas del medio a mano.
import { describe, it, expect } from 'vitest';
import { generarEstructura, listarPiezas, correasDelMedio } from './estructura.js';
import { alturaApoyada } from './correasSobreVigas.js';
import { CATALOGO_INICIAL } from './presupuesto.js';
import { resolverCatalogo } from './perfiles.js';
import { completarUniones, medidaAlto } from './uniones.js';
import { PARAMS_INICIALES as P, ABERTURAS_INICIALES } from './parametrosIniciales.js';
import { validarParametros } from './validacion.js';

const cat = resolverCatalogo(CATALOGO_INICIAL);
const apoyadas = (extra = {}) => ({ ...P, uniones: { ...completarUniones(P.uniones), enteras: { ...completarUniones(P.uniones).enteras, vigasCorreas: 'apoyadas' } }, ...extra });
const armar = (params) => listarPiezas(generarEstructura(params, ABERTURAS_INICIALES, cat));

describe('correas encima de las vigas (v1.180)', () => {
  it('alturaApoyada: medio alto de la viga más medio alto de la correa, arriba del eje de la viga', () => {
    const viga = { id: 'v', tipo: 'viga-techo', desde: [0, 3, -2], hasta: [0, 3, 2] }; // horizontal para la cuenta simple
    const correa = { id: 'c', tipo: 'correa-techo', desde: [-1, 2.9, 0], hasta: [1, 2.9, 0] };
    const esperado = 3 + medidaAlto(viga, cat) / 2 + medidaAlto(correa, cat) / 2;
    expect(alturaApoyada(correa, [viga], cat)).toBeCloseTo(esperado, 4);
    expect(alturaApoyada({ ...correa, desde: [2, 2.9, 0], hasta: [3, 2.9, 0] }, [viga], cat)).toBeNull(); // no la cruza
  });
  it('una correa agregada a mano, metida en la viga, queda apoyada encima (y sigue horizontal)', () => {
    const base = armar(apoyadas());
    const viga = base.find((p) => p.tipo === 'viga-techo');
    const correaApp = base.find((p) => p.tipo === 'correa-techo');
    const z = (viga.desde[2] + viga.hasta[2]) / 2;
    const agregada = { id: 'agr:1', tipo: 'correa-techo', grupos: ['techo'], desde: [correaApp.desde[0], 0, z], hasta: [correaApp.hasta[0], 0, z], insumo: 'correaTecho' };
    // a la altura del eje de la viga en ese punto (metida adentro)
    const t = (z - viga.desde[2]) / (viga.hasta[2] - viga.desde[2]);
    const yViga = viga.desde[1] + (viga.hasta[1] - viga.desde[1]) * t;
    agregada.desde[1] = yViga; agregada.hasta[1] = yViga;
    const p = armar(apoyadas({ piezasAgregadas: [agregada] })).find((x) => x.id === 'agr:1');
    expect(p.desde[1]).toBeGreaterThan(yViga + 0.05);
    expect(p.desde[1]).toBeCloseTo(p.hasta[1], 6);
    expect(p.apoyadaEnVigas).toBe(true);
  });
  it('las correas de la app también apoyan sobre la viga (no flotan ni se meten)', () => {
    const piezas = armar(apoyadas());
    const vigas = piezas.filter((p) => p.tipo === 'viga-techo');
    piezas.filter((p) => p.tipo === 'correa-techo').forEach((c) => {
      const y = alturaApoyada(c, vigas, cat);
      if (y !== null) expect(c.desde[1]).toBeGreaterThanOrEqual(y - 0.0006);
    });
  });
  it('una correa 10 cm arriba (a propósito) se deja; una que flota 2 cm baja a la viga', () => {
    const base = armar(apoyadas());
    const c = base.find((p) => p.tipo === 'correa-techo' && !p.id.includes(':0'));
    const subir = (d) => ({ id: 'agr:1', tipo: 'correa-techo', grupos: ['techo'], desde: c.desde.map((v, i) => (i === 1 ? v + d : v)), hasta: c.hasta.map((v, i) => (i === 1 ? v + d : v)), insumo: 'correaTecho' });
    expect(armar(apoyadas({ piezasAgregadas: [subir(0.1)] })).find((x) => x.id === 'agr:1').desde[1]).toBeCloseTo(c.desde[1] + 0.1, 4);
    expect(armar(apoyadas({ piezasAgregadas: [subir(0.02)] })).find((x) => x.id === 'agr:1').desde[1]).toBeCloseTo(c.desde[1], 3);
  });
  it('sin "apoyadas", no se mueven', () => {
    const p = { ...P, uniones: { ...completarUniones(P.uniones), enteras: { ...completarUniones(P.uniones).enteras, vigasCorreas: 'vigas' } } };
    expect(armar(p).some((x) => x.apoyadaEnVigas)).toBe(false);
  });
});

describe('correas del medio a mano (v1.180)', () => {
  it('sin lista, parejas como siempre; con lista, esas distancias (ordenadas, sin las que pasan la pared)', () => {
    expect(correasDelMedio(P).length).toBeGreaterThan(0);
    expect(correasDelMedio({ ...P, correasTechoA: [2.2, 1.1, 99] })).toEqual([1.1, 2.2]);
  });
  it('el techo arma las correas del medio en esas distancias (una más en la lista = una correa más)', () => {
    const cuantas = (lista) => armar({ ...P, correasTechoA: lista }).filter((p) => p.tipo === 'correa-techo').length;
    expect(cuantas([1, 2, 3])).toBe(cuantas([1, 2]) + 1);
  });
  it('la validación rechaza distancias raras', () => {
    expect(validarParametros({ ...P, correasTechoA: [1, -2] }).correasTechoA).toBeTruthy();
    expect(validarParametros({ ...P, correasTechoA: [1, 2] }).correasTechoA).toBeUndefined();
  });
});
