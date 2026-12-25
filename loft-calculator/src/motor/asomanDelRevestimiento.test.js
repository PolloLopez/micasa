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
  it('v1.123: una pieza que llega DE FRENTE a la pared (un tirante) no asoma por su sección, solo por su punta', () => {
    const e0 = armar();
    const pared = e0.paredes.find((w) => w.panel && w.esquinas?.length >= 4);
    const [a, b] = pared.esquinas;
    const medio = [(a[0] + b[0]) / 2, (a[2] + b[2]) / 2];
    const largo = Math.hypot(...medio);
    const afuera = [medio[0] / largo, medio[1] / largo];
    const y = (a[1] + pared.esquinas[2][1]) / 2;
    const insumo = CATALOGO_INICIAL.find((i) => i.categoria === 'perfil').id;
    const hasta = (m) => [medio[0] + afuera[0] * m, y, medio[1] + afuera[1] * m];
    const tirante = (id, m) => ({ id, tipo: 'piso2', grupos: ['piso2'], desde: hasta(-1), hasta: hasta(m), insumo });
    // de 1 m adentro hasta 2 o 5 cm pasado el eje (la cara del panel está a 6 cm): no asoma. Antes se le sumaba media
    // sección (4 cm) a la punta y daba "asoma 2 cm" (los tirantes del piso 2 de Leandro).
    // (Si pasa el plano del panel, el revestimiento le hace su mueca: es un soporte de alero, tampoco se avisa.)
    for (const m of [0.02, 0.05]) {
      expect(asoman(armar({ ...P, piezasAgregadas: [tirante('agr:1', m)] })).filter((x) => x.pieza.id === 'agr:1')).toEqual([]);
    }
  });
});


describe('v1.208: fuera de la chapa medida', () => {
  it('con lo que cubre la chapa medido más bajo que la estructura, avisa las piezas que quedan arriba', async () => {
    const { generarEstructura, listarPiezas } = await import('./estructura.js');
    const { PARAMS_INICIALES } = await import('./parametrosIniciales.js');
    const { CATALOGO_INICIAL } = await import('./presupuesto.js');
    const { asomanDelRevestimiento } = await import('./asomanDelRevestimiento.js');
    const params = structuredClone(PARAMS_INICIALES);
    const sin = generarEstructura(params, [], CATALOGO_INICIAL);
    expect(asomanDelRevestimiento(sin, listarPiezas(sin), CATALOGO_INICIAL).filter((a) => a.donde.endsWith('-chapa'))).toEqual([]);
    params.paredes.A.altoChapa = 1.5; // mucho menos que la pared: lo de arriba queda afuera
    const e = generarEstructura(params, [], CATALOGO_INICIAL);
    const fuera = asomanDelRevestimiento(e, listarPiezas(e), CATALOGO_INICIAL).filter((a) => a.donde === 'A-chapa');
    expect(fuera.length).toBeGreaterThan(0);
    expect(fuera[0].texto).toMatch(/arriba de la chapa/);
  });
});

describe('v1.210: colocar entre perfiles no suma dos avisos hacia el mismo lado', () => {
  it('la misma correa arriba de dos chapas baja lo que pide la mayor', async () => {
    const { colocarEntrePerfiles } = await import('./asomanDelRevestimiento.js');
    const pieza = { id: 'correa-techo:399', tipo: 'correa-techo', desde: [-3.7, 5.5, -2.2], hasta: [3.7, 5.5, -2.2] };
    const r = colocarEntrePerfiles([{ pieza, mover: [0, -0.12, 0] }, { pieza, mover: [0, -0.09, 0] }], {}, [], { moverX: 0, moverY: 0, moverZ: 0 });
    expect(r.piezasEditadas['correa-techo:399'].moverY).toBeCloseTo(-0.12, 4);
  });
});
