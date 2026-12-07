// Tests v1.114: las marcas de avance no se pierden al cambiar una unión o una medida. Correr con: npm test
import { describe, it, expect } from 'vitest';
import { generarEstructura, listarPiezas } from './estructura.js';
import { PARAMS_INICIALES as P, ABERTURAS_INICIALES } from './parametrosIniciales.js';
import { CATALOGO_INICIAL } from './presupuesto.js';
import { reubicarAvance, dondeDe, tieneMarca, sinHuerfanas } from './reubicarAvance.js';
import { normalizarAvance, marcarPiezas } from './armado.js';
import { idBase } from './crucesElegidos.js';

const piezasCon = (params) => listarPiezas(generarEstructura(params, ABERTURAS_INICIALES, CATALOGO_INICIAL));
const sinCuidar = { ...P, uniones: { ...P.uniones, cuidarEstructurales: false } };
const marcar = (piezas, ids, extra = {}) => Object.fromEntries(ids.map((id) => [id, { instalada: true, ...extra, donde: dondeDe(piezas.find((p) => p.id === id)) }]));

describe('v1.114: reubicar el avance', () => {
  it('una columna entera marcada, que al marcar una faja "entera" queda en tramos: la marca pasa a sus tramos', () => {
    const antes = piezasCon(sinCuidar);
    const col = 'col:-125,225';
    expect(antes.some((p) => p.id === col)).toBe(true);
    const despues = piezasCon({ ...sinCuidar, piezasEnteras: ['horiz:A:1:2'] });
    expect(despues.some((p) => p.id === col)).toBe(false); // cambió de id
    const r = reubicarAvance(marcar(antes, [col]), despues);
    const tramos = despues.filter((p) => idBase(p.id) === col).map((p) => p.id);
    expect(tramos.length).toBeGreaterThan(1);
    tramos.forEach((id) => expect(r.avance[id]?.instalada).toBe(true));
    expect(r.huerfanas).toEqual([]);
    expect(r.movidas[0].de).toBe(col);
  });

  it('y al volver (la columna entera otra vez), la marca vuelve a la pieza entera', () => {
    const partida = piezasCon({ ...sinCuidar, piezasEnteras: ['horiz:A:1:2'] });
    const tramos = partida.filter((p) => idBase(p.id) === 'col:-125,225').map((p) => p.id);
    const entera = piezasCon(sinCuidar);
    const r = reubicarAvance(marcar(partida, tramos), entera);
    expect(r.avance['col:-125,225']?.instalada).toBe(true);
    expect(r.huerfanas).toEqual([]);
  });

  it('cambiar el ancho de la obra: las columnas marcadas pasan a las nuevas (corridas pocos cm)', () => {
    const antes = piezasCon(P);
    const columnas = antes.filter((p) => p.tipo === 'columna').slice(0, 4).map((p) => p.id);
    const despues = piezasCon({ ...P, ancho: P.ancho + 0.3 });
    const r = reubicarAvance(marcar(antes, columnas), despues);
    expect(Object.values(r.avance).filter((v) => v.instalada).length).toBe(4);
    expect(r.huerfanas.length).toBe(0);
  });

  it('una marca vieja (sin "dónde") se encuentra por el id base', () => {
    const despues = piezasCon({ ...sinCuidar, piezasEnteras: ['horiz:A:1:2'] });
    const r = reubicarAvance({ 'col:-125,225': { instalada: true } }, despues);
    expect(Object.keys(r.avance).every((id) => idBase(id) === 'col:-125,225')).toBe(true);
    expect(Object.keys(r.avance).length).toBeGreaterThan(1);
  });

  it('una pieza eliminada a propósito no se busca: queda huérfana; y se puede borrar', () => {
    const antes = piezasCon(P);
    const id = 'col:-125,225';
    const despues = piezasCon({ ...P, piezasEliminadas: [id] });
    const r = reubicarAvance(marcar(antes, [id]), despues, [id]);
    expect(r.huerfanas).toEqual([id]);
    expect(sinHuerfanas(r.avance, r.huerfanas)).toEqual({});
  });

  it('la medida real no se copia a varios tramos (no tendría sentido)', () => {
    const antes = piezasCon(sinCuidar);
    const despues = piezasCon({ ...sinCuidar, piezasEnteras: ['horiz:A:1:2'] });
    const r = reubicarAvance(marcar(antes, ['col:-125,225'], { medidaReal: 4.9 }), despues);
    Object.values(r.avance).forEach((v) => expect(v.medidaReal).toBeUndefined());
  });

  it('sin cambios de id, solo se agrega "dónde" (y no cambia nada más)', () => {
    const piezas = piezasCon(P);
    const id = piezas[0].id;
    const r1 = reubicarAvance({ [id]: { instalada: true } }, piezas);
    expect(r1.cambio).toBe(true);
    expect(r1.avance[id].donde.tipo).toBe(piezas[0].tipo);
    expect(reubicarAvance(r1.avance, piezas).cambio).toBe(false);
  });

  it('normalizarAvance guarda "dónde"; marcarPiezas borra la entrada sin marcas', () => {
    const donde = { tipo: 'columna', desde: [0, 0, 0], hasta: [0, 3, 0] };
    expect(normalizarAvance({ a: { instalada: true, donde } }).a.donde).toEqual(donde);
    expect(normalizarAvance({ a: { donde } })).toEqual({});
    expect(marcarPiezas({ a: { instalada: true, donde } }, ['a'], 'instalada', false)).toEqual({});
    expect(tieneMarca({ donde })).toBe(false);
  });
});

describe('v1.129: por qué quedó cada marca sin pieza', () => {
  it('eliminada, repetida, vieja (sin lugar) o perdida', async () => {
    const { motivosDeHuerfanas } = await import('./reubicarAvance.js');
    const piezas = [{ id: 'col:370,220', tipo: 'columna', desde: [3.7, 0.5, 2.2], hasta: [3.7, 4.8, 2.2], largo: 4.3 }];
    const avance = {
      'col:370,220': { instalada: true },
      'col:375,225': { instalada: true }, // de antes de la v1.114: sin `donde`
      'horiz:D:1~2': { instalada: true, donde: { tipo: 'horizontal', desde: [0, 1, 0], hasta: [1, 1, 0] } }, // eliminada
      'col:370,220~2': { verificada: true, donde: { tipo: 'columna', desde: [3.7, 0.5, 2.2], hasta: [3.7, 4.8, 2.2] } }, // repetida
      'piso:999': { instalada: true, donde: { tipo: 'piso', desde: [9, 0, 0], hasta: [9, 0, 4] } }, // perdida
    };
    const r = motivosDeHuerfanas(avance, ['col:375,225', 'horiz:D:1~2', 'col:370,220~2', 'piso:999'], piezas, ['horiz:D:1~2']);
    expect(r).toEqual({ eliminadas: ['horiz:D:1~2'], repetidas: ['col:370,220~2'], viejas: ['col:375,225'], perdidas: ['piso:999'] });
  });
});

describe('v1.132: volver a medir', () => {
  it('saca la medida verificada y la medida real; deja puesta, día y lugar', async () => {
    const { volverAMedir } = await import('./reubicarAvance.js');
    const avance = { 'jab:A:2:arriba:p1': { instalada: true, fecha: '2026-12-03', verificada: true, medidaReal: 0.75, donde: { tipo: 'jabalcon' } }, otra: { verificada: true } };
    expect(volverAMedir(avance, ['jab:A:2:arriba:p1'])).toEqual({ 'jab:A:2:arriba:p1': { instalada: true, fecha: '2026-12-03', donde: { tipo: 'jabalcon' } }, otra: { verificada: true } });
  });
});
