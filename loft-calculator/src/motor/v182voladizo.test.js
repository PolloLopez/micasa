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
