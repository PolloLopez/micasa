import { describe, it, expect } from 'vitest';
import { rubroDelSegmento, pagadoDelSegmento, pagarLoQueFalta, resumenPagosDelCierre } from './pagosDelCierre.js';
import { validarCierre, CIERRE_INICIAL } from './cierre.js';

// Como en el proyecto de Leandro: el albañil se pagó en un rubro suyo ("Albañil"), no en el que armó el presupuesto.
const rubro = (id, nombre, origen, pagos = []) => ({ id, nombre, origen, quien: '', estado: 'pendiente', presupuestado: 0, contratado: null,
  fechaContrato: '', fechaFin: '', pagos: pagos.map((monto, i) => ({ id: i + 1, fecha: '2026-12-01', monto, medio: 'transferencia', nota: '', cuota: null, acreedor: null })) });
const rubros = [rubro(1, 'Albañil', '', [100000, 200000, 600000]), rubro(14, 'Mano de obra — Pilotines', 'manoDeObra:1')];

describe('pagos del cierre (v1.195)', () => {
  it('sin elegir, cuenta el rubro que armó el presupuesto; elegido a mano, ese', () => {
    expect(rubroDelSegmento({ id: 1 }, rubros).id).toBe(14);
    expect(pagadoDelSegmento({ id: 1 }, rubros)).toBe(0);
    expect(rubroDelSegmento({ id: 1, rubro: 1 }, rubros).id).toBe(1);
    expect(pagadoDelSegmento({ id: 1, rubro: 1 }, rubros)).toBe(900000);
    // Un rubro elegido que ya no existe: vuelve al del presupuesto.
    expect(rubroDelSegmento({ id: 1, rubro: 99 }, rubros).id).toBe(14);
  });
  it('"pagado todo" carga un pago por lo que falta (y nada si ya está pago)', () => {
    const nuevos = pagarLoQueFalta(rubros, { id: 1, rubro: 1, nombre: 'Pilotines' }, 1000000, '2026-12-22');
    const albanil = nuevos.find((r) => r.id === 1);
    expect(albanil.pagos.at(-1)).toMatchObject({ monto: 100000, fecha: '2026-12-22', id: 4 });
    expect(pagarLoQueFalta(nuevos, { id: 1, rubro: 1 }, 1000000)).toBe(nuevos);
  });
  it('sin rubro, crea uno con el pago', () => {
    const nuevos = pagarLoQueFalta(rubros, { id: 6, nombre: 'Pozo séptico' }, 1400000, '2026-12-22');
    expect(nuevos).toHaveLength(3);
    expect(nuevos[2]).toMatchObject({ origen: 'manoDeObra:6', nombre: 'Mano de obra — Pozo séptico' });
    expect(nuevos[2].pagos[0].monto).toBe(1400000);
  });
  it('totales: los "a futuro" no cuentan y lo pagado de más no resta de otro', () => {
    const segs = [{ id: 1, rubro: 1 }, { id: 2 }, { id: 3, aFuturo: true }];
    expect(resumenPagosDelCierre(segs, { 1: 800000, 2: 500000, 3: 6000000 }, rubros)).toEqual({ total: 1300000, pagado: 800000, falta: 500000 });
  });
  it('el rubro elegido se valida', () => {
    const seg = (rubro) => ({ ...CIERRE_INICIAL, segmentos: [{ id: 1, nombre: 'A', modo: 'global', valor: 0, rubro }] });
    expect(validarCierre(seg(3))).toEqual({});
    expect(validarCierre(seg(null))).toEqual({});
    expect(validarCierre(seg('x'))).toHaveProperty('cierre.segmentos.0');
  });
});
