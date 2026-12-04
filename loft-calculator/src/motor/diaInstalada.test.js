// Tests v1.115: el día que se puso cada pieza (Leandro: "seleccionar las piezas y elegir el día que fueron instaladas"). npm test
import { describe, it, expect } from 'vitest';
import { marcarPiezas, normalizarAvance, instaladasPorDia, esFecha } from './armado.js';
import { reubicarAvance } from './reubicarAvance.js';

describe('v1.115: día de instalación', () => {
  it('marcar puestas con un día; a las que ya tenían día no se les cambia', () => {
    let a = marcarPiezas({}, ['a', 'b'], 'instalada', '2026-12-01');
    expect(a.a).toEqual({ instalada: true, fecha: '2026-12-01' });
    a = marcarPiezas(a, ['a', 'c'], 'instalada', '2026-12-03');
    expect(a.a.fecha).toBe('2026-12-01');
    expect(a.c.fecha).toBe('2026-12-03');
  });
  it('"fecha" cambia el día (y la deja puesta); null lo saca; sacar "puesta" saca el día', () => {
    let a = marcarPiezas({}, ['a'], 'fecha', '2026-11-30');
    expect(a.a).toEqual({ instalada: true, fecha: '2026-11-30' });
    a = marcarPiezas(a, ['a'], 'fecha', null);
    expect(a.a).toEqual({ instalada: true });
    a = marcarPiezas(marcarPiezas(a, ['a'], 'fecha', '2026-11-30'), ['a'], 'instalada', false);
    expect(a).toEqual({});
    expect(marcarPiezas({}, ['a'], 'instalada', true).a).toEqual({ instalada: true }); // sin día (como antes)
  });
  it('normalizar: el día solo con "puesta" y con formato válido', () => {
    expect(normalizarAvance({ a: { instalada: true, fecha: '2026-12-01' } }).a.fecha).toBe('2026-12-01');
    expect(normalizarAvance({ a: { instalada: true, fecha: 'ayer' } }).a.fecha).toBeUndefined();
    expect(normalizarAvance({ a: { verificada: true, fecha: '2026-12-01' } }).a.fecha).toBeUndefined();
    expect(esFecha('2026-13-40')).toBe(false);
  });
  it('lo puesto por día, del más nuevo al más viejo (y las sin día al final)', () => {
    const piezas = [{ id: 'a', largo: 1 }, { id: 'b', largo: 2 }, { id: 'c', largo: 3 }, { id: 'd', largo: 4 }];
    const avance = { a: { instalada: true, fecha: '2026-12-01' }, b: { instalada: true, fecha: '2026-12-03' }, c: { instalada: true, fecha: '2026-12-01' }, d: { instalada: true } };
    expect(instaladasPorDia(piezas, avance)).toEqual([
      { fecha: '2026-12-03', piezas: 1, metros: 2 }, { fecha: '2026-12-01', piezas: 2, metros: 4 }, { fecha: null, piezas: 1, metros: 4 },
    ]);
  });
  it('el día viaja con la marca cuando la pieza cambia de id', () => {
    const donde = { tipo: 'columna', desde: [0, 0, 0], hasta: [0, 3, 0] };
    const r = reubicarAvance({ viejo: { instalada: true, fecha: '2026-12-02', donde } },
      [{ id: 'nuevo~1', tipo: 'columna', desde: [0, 0, 0], hasta: [0, 1.5, 0], largo: 1.5 }, { id: 'nuevo~2', tipo: 'columna', desde: [0, 1.6, 0], hasta: [0, 3, 0], largo: 1.4 }]);
    expect(r.avance['nuevo~1'].fecha).toBe('2026-12-02');
    expect(r.avance['nuevo~2'].fecha).toBe('2026-12-02');
  });
});
