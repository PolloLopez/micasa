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
  it('una correa agregada a mano, metida en la viga, sube a la altura que da Estructura (la de las correas de la app)', () => {
    const base = armar(apoyadas());
    const app = base.filter((p) => p.tipo === 'correa-techo').sort((a, b) => a.desde[2] - b.desde[2]);
    const [c1, c2] = [app[1], app[2]];
    // una agregada en el medio de dos correas de la app, 5 cm más abajo de lo que correspondería
    const z = (c1.desde[2] + c2.desde[2]) / 2;
    const yEstructura = (c1.desde[1] + c2.desde[1]) / 2; // el plano es recto: en el medio, el promedio
    const agregada = { id: 'agr:1', tipo: 'correa-techo', grupos: ['techo'], desde: [c1.desde[0], yEstructura - 0.05, z], hasta: [c1.hasta[0], yEstructura - 0.05, z], insumo: 'correaTecho' };
    const p = armar(apoyadas({ piezasAgregadas: [agregada] })).find((x) => x.id === 'agr:1');
    expect(p.desde[1]).toBeCloseTo(yEstructura, 3);
    expect(p.desde[1]).toBeCloseTo(p.hasta[1], 6);
    expect(p.apoyadaEnVigas).toBe(true);
  });
  it('las correas de la app quedan donde dice Estructura (no se mueven)', () => {
    expect(armar(apoyadas()).filter((p) => p.tipo === 'correa-techo').some((p) => p.apoyadaEnVigas)).toBe(false);
  });
  it('una agregada editada a mano (corrida por vos) no se toca', () => {
    const base = armar(apoyadas());
    const c = base.find((p) => p.tipo === 'correa-techo');
    const agregada = { id: 'agr:1', tipo: 'correa-techo', grupos: ['techo'], desde: c.desde.map((v, i) => (i === 2 ? v + 0.3 : v)), hasta: c.hasta.map((v, i) => (i === 2 ? v + 0.3 : v)), insumo: 'correaTecho' };
    const edicion = { recorteInicio: 0, recorteFin: 0, moverX: 0, moverY: -0.03, moverZ: 0, perfil: null, perfilLista: null };
    const p = armar(apoyadas({ piezasAgregadas: [agregada], piezasEditadas: { 'agr:1': edicion } })).find((x) => x.id === 'agr:1');
    expect(p.apoyadaEnVigas).toBeFalsy();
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

describe('v1.182.1: correas que no tocan el panel (medidas reales)', async () => {
  const { correasQueNoTocanElPanel } = await import('./correasSobreVigas.js');
  it('una correa más baja que la cara de arriba de la viga que cruza se avisa con cuánto le falta', () => {
    const viga = { id: 'v', tipo: 'viga-techo', desde: [0, 3, -2], hasta: [0, 3, 2] };
    const alta = 3 + medidaAlto(viga, cat) / 2 + medidaAlto({ tipo: 'correa-techo' }, cat) / 2;
    const correa = (id, y) => ({ id, tipo: 'correa-techo', desde: [-1, y, 0], hasta: [1, y, 0] });
    const r = correasQueNoTocanElPanel([viga, correa('baja', alta - 0.013), correa('bien', alta)], cat);
    expect(r.map((x) => x.pieza.id)).toEqual(['baja']);
    expect(r[0].falta).toBeCloseTo(0.013, 4);
  });
});
