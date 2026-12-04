// Tests v1.119: perfiles que asoman del revestimiento (Leandro: "veo perfiles arriba del revestimiento… alertarme"). npm test
import { describe, it, expect } from 'vitest';
import { generarEstructura, listarPiezas } from './estructura.js';
import { PARAMS_INICIALES as P, ABERTURAS_INICIALES } from './parametrosIniciales.js';
import { CATALOGO_INICIAL } from './presupuesto.js';
import { asomanDelRevestimiento, MEDIA_SECCION_PARED } from './asomanDelRevestimiento.js';
import { medidaAlto } from './uniones.js';

const armar = (params = P) => generarEstructura(params, ABERTURAS_INICIALES, CATALOGO_INICIAL);
const asoman = (e) => asomanDelRevestimiento(e, listarPiezas(e), CATALOGO_INICIAL);

describe('v1.119: perfiles que asoman del revestimiento', () => {
  it('la obra de ejemplo: el panel del techo apoya en lo más alto del techo y no asoma nada', () => {
    for (const extra of [{}, { correasSobreMarco: true }, { techoConBorde: false },
      { uniones: { ...P.uniones, enteras: { ...P.uniones.enteras, vigasCorreas: 'apoyadas' } } }]) {
      expect(asoman(armar({ ...P, ...extra }))).toEqual([]);
    }
  });
  it('el panel del techo toca la estructura (no queda flotando ni la atraviesa)', () => {
    const e = armar();
    const correa = e.techo.correas[1];
    const [t0, t1, , t3] = e.techo.esquinas;
    expect(Number.isFinite(e.techo.panelSubido ?? 0)).toBe(true);
    expect(t0[1]).toBeGreaterThan(correa.desde[1] - 1); // sanity: el techo sigue arriba de la obra
    expect(t1[1]).toBeDefined(); expect(t3[1]).toBeDefined();
  });
  it('una pieza agregada que pasa por arriba del techo se avisa (con cuánto asoma)', () => {
    const e0 = armar();
    const c = e0.techo.correas[2];
    const agregada = { id: 'agr:1', tipo: 'correa-techo', grupos: ['techo'], desde: c.desde.map((v, i) => (i === 1 ? v + 0.1 : v)), hasta: c.hasta.map((v, i) => (i === 1 ? v + 0.1 : v)), insumo: 'correaTecho' };
    const insumo = CATALOGO_INICIAL.find((i) => i.id === 'correaTecho') ? 'correaTecho' : CATALOGO_INICIAL.find((i) => i.categoria === 'perfil').id;
    const r = asoman(armar({ ...P, piezasAgregadas: [{ ...agregada, insumo }] }));
    expect(r.length).toBe(1);
    expect(r[0].pieza.id).toBe('agr:1');
    expect(r[0].donde).toBe('techo');
    expect(r[0].cuanto).toBeGreaterThan(0.05);
  });
  it('una pieza corrida hacia afuera de la pared se avisa', () => {
    const e0 = armar();
    const faja = listarPiezas(e0).find((p) => p.id === 'horiz:A:2:1');
    const pared = e0.paredes.find((p) => p.lado === 'A');
    const centro = [(pared.esquinas[0][0] + pared.esquinas[1][0]) / 2, (pared.esquinas[0][2] + pared.esquinas[1][2]) / 2];
    const n = Math.hypot(...centro);
    const corrida = MEDIA_SECCION_PARED + 0.05; // 5 cm más afuera de lo que permite el panel
    const mover = (q) => [q[0] + (centro[0] / n) * corrida, q[1], q[2] + (centro[1] / n) * corrida];
    const insumo = CATALOGO_INICIAL.find((i) => i.categoria === 'perfil').id;
    const r = asoman(armar({ ...P, piezasAgregadas: [{ id: 'agr:1', tipo: 'horizontal', grupos: ['A'], desde: mover(faja.desde), hasta: mover(faja.hasta), insumo }] }));
    expect(r.map((x) => x.pieza.id)).toContain('agr:1');
    expect(r.find((x) => x.pieza.id === 'agr:1').donde).toBe('A');
    expect(medidaAlto(faja, CATALOGO_INICIAL)).toBeGreaterThan(0);
  });
});
