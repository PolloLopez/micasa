// Tests v1.104: pago rápido a un contratista. Correr con: npm test
import { describe, it, expect } from 'vitest';
import { registrarPagoRapido, errorDelPagoRapido, trabajosParaPagar, NUEVO } from './pagoRapido.js';
import { pagosDelContratista } from './pagoRapido.js';
import { rubroNuevo, validarSeguimiento, cuentasDelRubro } from './seguimiento.js';
import { esDeMateriales } from './compras.js';

const base = () => ({
  rubros: [{ ...rubroNuevo([], { nombre: 'Estructura' }), id: 1, contratista: 1, quien: 'Zopapa' }, { ...rubroNuevo([], { nombre: 'Materiales' }), id: 2, origen: 'materiales' }],
  contratistas: [{ id: 1, nombre: 'Zopapa', oficio: 'herrero', telefono: '' }], compras: [],
});
const datos = (cambios) => ({ contratista: 1, trabajo: 1, monto: 500000, fecha: '2026-11-29', medio: 'efectivo', nota: 'Piso terminado', ...cambios });

describe('v1.104: pago rápido (Leandro: "ingresar de forma sencilla que le pagué a un contratista por un trabajo")', () => {
  it('suma el pago al trabajo elegido', () => {
    const { seguimiento } = registrarPagoRapido(base(), datos());
    const r = seguimiento.rubros.find((x) => x.id === 1);
    expect(r.pagos).toEqual([expect.objectContaining({ monto: 500000, fecha: '2026-11-29', medio: 'efectivo', nota: 'Piso terminado' })]);
    expect(cuentasDelRubro(r).pagado).toBe(500000);
    expect(validarSeguimiento(seguimiento)).toEqual({});
  });
  it('contratista y trabajo nuevos: los crea (y no duplica un nombre que ya está)', () => {
    const { seguimiento, rubroId, contratistaId } = registrarPagoRapido(base(), datos({ contratista: NUEVO, nombreContratista: 'José', trabajo: NUEVO, nombreTrabajo: 'Pilotines' }));
    expect(seguimiento.contratistas.map((c) => c.nombre)).toEqual(['Zopapa', 'José']);
    expect(seguimiento.rubros.find((r) => r.id === rubroId)).toMatchObject({ nombre: 'Pilotines', contratista: contratistaId, quien: 'José', estado: 'enCurso' });
    const otra = registrarPagoRapido(seguimiento, datos({ contratista: NUEVO, nombreContratista: 'jose ', trabajo: rubroId })); // sin tilde: el mismo
    expect(otra.seguimiento.contratistas).toHaveLength(2);
    expect(validarSeguimiento(otra.seguimiento)).toEqual({});
  });
  it('avisa lo que falta', () => {
    expect(errorDelPagoRapido(datos({ monto: 0 }))).toMatch(/cuánto/);
    expect(errorDelPagoRapido(datos({ contratista: NUEVO, nombreContratista: ' ' }))).toMatch(/a quién/);
    expect(errorDelPagoRapido(datos({ trabajo: NUEVO, nombreTrabajo: '' }))).toMatch(/trabajo/);
    expect(errorDelPagoRapido(datos())).toBeNull();
  });
  it('para elegir: los trabajos de ese contratista y los de nadie, no los de materiales', () => {
    const s = base();
    s.rubros.push({ ...rubroNuevo(s.rubros, { nombre: 'Pozo' }), id: 3 });
    expect(trabajosParaPagar(s, 1, esDeMateriales).map((r) => r.nombre)).toEqual(['Estructura', 'Pozo']);
  });
});

describe('v1.212: pagos ya cargados a un contratista', () => {
  it('junta los de todos sus trabajos, ordenados por fecha', () => {
    const seg = { rubros: [
      { id: 6, nombre: 'Estructura', contratista: 2, pagos: [{ fecha: '2026-12-04', monto: 800 }, { fecha: '2026-11-24', monto: 700 }] },
      { id: 17, nombre: 'Mano de obra — Herrero', contratista: null, pagos: [] },
      { id: 8, nombre: 'Rejas', contratista: 2, pagos: [{ fecha: '2026-12-11', monto: 400 }] },
    ] };
    expect(pagosDelContratista(seg, 2).map((p) => p.monto)).toEqual([700, 800, 400]);
    expect(pagosDelContratista(seg, 9)).toEqual([]);
  });
});
