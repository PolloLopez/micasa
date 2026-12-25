// Tests v1.117: sostenes verticales debajo de las fajas (Leandro: "debajo de las fajas, y cortes entre las mismas"). npm test
import { describe, it, expect } from 'vitest';
import { generarEstructura, listarPiezas, NOMBRE_TIPO_PIEZA } from './estructura.js';
import { PARAMS_INICIALES as P, ABERTURAS_INICIALES } from './parametrosIniciales.js';
import { CATALOGO_INICIAL, calcularPresupuesto } from './presupuesto.js';
import { normalizarSostenes, posicionesDeSostenes, aceptaSostenes, generarSostenes } from './sostenes.js';
import { medidaVista } from './uniones.js';
import { migrarParams } from './migracion.js';
import { validarParametros } from './validacion.js';
import { volverALaDeLaApp } from './limpiarProyecto.js';

const armar = (sostenes) => generarEstructura({ ...P, sostenes }, ABERTURAS_INICIALES, CATALOGO_INICIAL);
const FAJA = 'horiz:A:2:1'; // la segunda faja del frente: abajo tiene otra faja

describe('v1.117: sostenes debajo de una faja', () => {
  it('reparte parejo (o cada m metros)', () => {
    expect(posicionesDeSostenes({ cantidad: 1 }, 0, 1)).toEqual([0.5]);
    expect(posicionesDeSostenes({ cantidad: 3 }, 0, 2)).toEqual([0.5, 1, 1.5]);
    expect(posicionesDeSostenes({ cada: 0.6 }, 0, 2.4).length).toBe(3);
  });
  it('dos sostenes en la faja: van de la faja de abajo a esta, cortados cara a cara', () => {
    const e = armar({ [FAJA]: { cantidad: 2 } });
    const piezas = listarPiezas(e);
    const faja = piezas.find((p) => p.id.split('~')[0] === FAJA);
    const s = e.sostenes;
    expect(s).toHaveLength(2);
    const abajo = piezas.find((p) => p.id === s[0].sobre);
    expect(abajo.desde[1]).toBeLessThan(faja.desde[1]);
    const libre = faja.desde[1] - abajo.desde[1] - medidaVista(faja, CATALOGO_INICIAL) / 2 - medidaVista(abajo, CATALOGO_INICIAL) / 2;
    expect(s[0].largo).toBeCloseTo(libre, 3);
    expect(s[0].tipo).toBe('sosten');
    expect(NOMBRE_TIPO_PIEZA.sosten).toBe('Sostén vertical');
    expect(piezas.filter((p) => p.tipo === 'sosten')).toHaveLength(2);
  });
  it('se cotizan (con el renglón de los montantes)', () => {
    const sin = calcularPresupuesto(armar({}), CATALOGO_INICIAL, {}).total;
    const con = calcularPresupuesto(armar({ [FAJA]: { cantidad: 4 } }), CATALOGO_INICIAL, {}).total;
    expect(con).toBeGreaterThanOrEqual(sin);
  });
  it('donde ya hay un vertical (una columna) no se pone', () => {
    const e = armar({ 'horiz:A:1:1': { cantidad: 9 } });
    expect(e.sostenes.length + e.sostenesOmitidos.length).toBe(9);
  });
  it('normalizar, validar, migrar y "volver a la de la app"', () => {
    expect(normalizarSostenes({ a: { cantidad: 2 }, b: { cada: 0.6 }, c: { cantidad: 0 }, d: 'x' })).toEqual({ a: { cantidad: 2 }, b: { cada: 0.6 } });
    expect(migrarParams({ ...P, sostenes: { a: { cantidad: 99 } } }).sostenes).toEqual({});
    expect(validarParametros({ ...P, sostenes: { [FAJA]: { cantidad: 2 } } })).toEqual({});
    expect(volverALaDeLaApp({ ...P, sostenes: { [FAJA]: { cantidad: 2 } } }).sostenes).toEqual({});
  });
  it('a qué piezas se les puede poner', () => {
    const piezas = listarPiezas(armar({}));
    expect(aceptaSostenes(piezas.find((p) => p.id === FAJA))).toBe(true);
    expect(aceptaSostenes(piezas.find((p) => p.tipo === 'columna'))).toBe(false);
    expect(aceptaSostenes(piezas.find((p) => p.tipo === 'marco-piso'))).toBe(false);
  });
});

describe('v1.135: el fondo de una mesada no es "la de abajo" del sostén', () => {
  // Pared en el plano z = 0: la faja a 1,60 m, el fondo de una mesada a 1,51 m (pegado) y el borde del piso a 0,45 m.
  const h = (id, tipo, y) => ({ id, tipo, grupos: tipo === 'mesada' ? ['mesada:1'] : ['A'], desde: [0, y, 0], hasta: [3, y, 0], largo: 3 });
  const piezas = [h('faja', 'horizontal', 1.6), h('mesada:1:fondo-arriba', 'mesada', 1.51), h('borde', 'marco-piso', 0.45)];
  it('pasa de largo la mesada y apoya en el borde del piso', () => {
    const r = generarSostenes(piezas, { faja: { en: [1.46] } }, CATALOGO_INICIAL, 0);
    expect(r.omitidos).toEqual([]);
    expect(r.piezas).toHaveLength(1);
    expect(r.piezas[0].sobre).toBe('borde');
  });
  it('si de verdad la de abajo está pegada, dice cuál y a qué altura', () => {
    const r = generarSostenes([h('faja', 'horizontal', 1.6), h('otra', 'horizontal', 1.54)], { faja: { en: [1.46] } }, CATALOGO_INICIAL, 0);
    expect(r.omitidos[0].motivo).toBe('no entra: la pieza de abajo (otra, a 1,54 m) está pegada');
  });
});

describe('v1.164: un sostén movido o sacado a mano queda así', () => {
  it('su edición (moverlo) se aplica y se lista; si se saca, no está', () => {
    const base = listarPiezas(armar({ [FAJA]: { cantidad: 2 } })).filter((p) => p.tipo === 'sosten');
    expect(base.length).toBe(2);
    const id = base[0].id;
    const e = generarEstructura({ ...P, sostenes: { [FAJA]: { cantidad: 2 } }, piezasEditadas: { [id]: { moverX: 0.1 } } }, ABERTURAS_INICIALES, CATALOGO_INICIAL);
    const movido = listarPiezas(e).find((p) => p.id === id);
    expect(movido.desde[0]).toBeCloseTo(base[0].desde[0] + 0.1, 4);
    expect(movido.editada).toBe(true);
    expect(e.editadasEncontradas.map((p) => p.id)).toContain(id);
    const sinEl = generarEstructura({ ...P, sostenes: { [FAJA]: { cantidad: 2 } }, piezasEliminadas: [id] }, ABERTURAS_INICIALES, CATALOGO_INICIAL);
    expect(listarPiezas(sinEl).some((p) => p.id === id)).toBe(false);
    expect(sinEl.eliminadasEncontradas.map((p) => p.id)).toContain(id);
  });

  it('v1.207: un sostén de una faja de la planta alta no baja a la planta baja', () => {
    const h = (id, y, x0 = -3, x1 = 3) => ({ id, tipo: 'horizontal', grupos: ['A'], desde: [x0, y, 2.2], hasta: [x1, y, 2.2], largo: x1 - x0 });
    const piezas = [h('pb', 1.62), h('alta', 4.23), h('media', 3.46, 0, 3)];
    // En x = 0,5 hay "media" (3,46): va hasta ahí. En x = -1,5 solo está la de planta baja: no se pone.
    const r = generarSostenes(piezas, { alta: { en: [3.5, 1.5] } }, [], 0, 2.3);
    expect(r.piezas.map((p) => p.sobre)).toEqual(['media']);
    expect(r.omitidos[0].motivo).toMatch(/planta alta/);
    // Sin entrepiso: como siempre (baja hasta la de abajo).
    expect(generarSostenes(piezas, { alta: { en: [1.5] } }, [], 0, null).piezas[0].sobre).toBe('pb');
  });
});
