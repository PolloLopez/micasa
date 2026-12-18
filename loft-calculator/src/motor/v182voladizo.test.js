// v1.182: dónde apoya el panel del techo, cuánto vuela (con el alero) y la luz entre correas.
import { describe, it, expect } from 'vitest';
import { voladizosDelTecho, VOLADIZO_MAXIMO } from './voladizoTecho.js';
import { generarEstructura, listarPiezas } from './estructura.js';
import { CATALOGO_INICIAL } from './presupuesto.js';
import { PARAMS_INICIALES as P, ABERTURAS_INICIALES } from './parametrosIniciales.js';

const armar = (params) => { const e = generarEstructura(params, ABERTURAS_INICIALES, CATALOGO_INICIAL); return voladizosDelTecho(e.techo, listarPiezas(e)); };

describe('voladizo del panel del techo (v1.182)', () => {
  it('con las correas de la app, sin alero: no vuela (hay correa en cada borde) y sin avisos', () => {
    const v = armar({ ...P, alero: { A: 0, B: 0, C: 0, D: 0 } });
    expect(v.voladizoBajo).toBeLessThanOrEqual(VOLADIZO_MAXIMO);
    expect(v.voladizoAlto).toBeLessThanOrEqual(VOLADIZO_MAXIMO);
    expect(v.avisos).toEqual([]);
  });
  it('con alero de 0,5 m y sacando las correas del alero y de la pared baja: avisa que vuela', () => {
    const conAlero = { ...P, alero: { ...{ A: 0, B: 0, C: 0, D: 0 }, [P.caidaTecho]: 0.5 } };
    const e = generarEstructura(conAlero, ABERTURAS_INICIALES, CATALOGO_INICIAL);
    const s0 = listarPiezas(e).filter((p) => ['correa-techo', 'borde-techo'].includes(p.tipo) && Math.abs(p.hasta[1] - p.desde[1]) < 0.02)
      .sort((a, b) => a.desde[1] - b.desde[1]).slice(0, 2).map((p) => p.id); // las dos más bajas: alero y pared baja
    const v = armar({ ...conAlero, piezasEliminadas: s0 });
    expect(v.voladizoBajo).toBeGreaterThan(VOLADIZO_MAXIMO + 0.3);
    expect(v.avisos.some((a) => /lado bajo/.test(a) && /alero/.test(a))).toBe(true);
  });
  it('luz grande entre correas: avisa', () => {
    const v = armar({ ...P, correasTechoA: [0.3] }); // una sola correa en el medio, pegada a la pared baja
    expect(v.luzMayor).toBeGreaterThan(1.5);
    expect(v.avisos.some((a) => /entre dos correas/.test(a))).toBe(true);
  });
});

describe('v1.182.1: sacadas que duplican y correa del alero', async () => {
  const { piezaQueCoincide, correaDelAlero } = await import('./voladizoTecho.js');
  it('un borde de techo en la pendiente apilado sobre la solera de costado "duplica"; igual que uno en el mismo lugar', () => {
    const solera = { id: 's', tipo: 'solera', desde: [3.7, 5.13, 2.7], hasta: [3.7, 5.46, -2.29] };
    const borde = { id: 'b', tipo: 'borde-techo', desde: [3.7, 5.21, 2.7], hasta: [3.7, 5.54, -2.29] };
    expect(piezaQueCoincide(borde, [solera])).toMatchObject({ duplica: true, apilada: true });
    expect(piezaQueCoincide({ ...borde, desde: [3.7, 5.13, 2.7], hasta: [3.7, 5.46, -2.29] }, [solera]).duplica).toBe(true);
    // una correa a lo largo, 10 cm arriba de la solera de la pared baja, NO duplica (el panel apoya en la correa)
    const soleraA = { id: 'a', tipo: 'solera', desde: [-3.7, 5.13, 2.2], hasta: [3.7, 5.13, 2.2] };
    const correa = { id: 'c', tipo: 'correa-techo', desde: [-3.7, 5.23, 2.2], hasta: [3.7, 5.23, 2.2] };
    expect(piezaQueCoincide(correa, [soleraA]).duplica).toBe(false);
  });
  it('con alero y sin correa en el borde, propone una nueva con la cara de afuera al ras del borde del panel', () => {
    const conAlero = { ...P, alero: { A: 0, B: 0, C: 0, D: 0, [P.caidaTecho]: 0.5 } };
    const e0 = generarEstructura(conAlero, ABERTURAS_INICIALES, CATALOGO_INICIAL);
    const bajas = listarPiezas(e0).filter((p) => ['correa-techo', 'borde-techo'].includes(p.tipo) && Math.abs(p.hasta[1] - p.desde[1]) < 0.02)
      .sort((a, b) => a.desde[1] - b.desde[1]).slice(0, 2).map((p) => p.id);
    const params = { ...conAlero, piezasEliminadas: bajas };
    const e = generarEstructura(params, ABERTURAS_INICIALES, CATALOGO_INICIAL);
    const r = correaDelAlero(e.techo, listarPiezas(e), CATALOGO_INICIAL, 'agr:99', 0.04);
    expect(r).toBeTruthy();
    expect(r.voladizo).toBeLessThan(0.05);
    // agregada y armada: queda apoyada (no se mete en nada) y el voladizo baja
    const e2 = generarEstructura({ ...params, piezasAgregadas: [r.agregada] }, ABERTURAS_INICIALES, CATALOGO_INICIAL);
    expect(voladizosDelTecho(e2.techo, listarPiezas(e2)).voladizoBajo).toBeLessThan(0.05);
  });
});
