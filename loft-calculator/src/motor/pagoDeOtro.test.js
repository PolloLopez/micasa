// v1.223: "lo pagó otro por mí" (los fenólicos que pagó el papá de Leandro).
import { describe, it, expect } from 'vitest';
import { NUEVO, errorDelPagoDeOtro, registrarPagoDeOtro } from './pagoDeOtro.js';
import { completarSeguimiento, validarSeguimiento, cuentasDelRubro } from './seguimiento.js';
import { completarFinanzas, validarFinanzas, deudasConAcreedores } from './finanzas.js';

const proveedores = [{ id: 'prov-8', nombre: 'Maderas Itati' }, { id: 'prov-11', nombre: 'Maderas Mercedes' }];
const seguimiento = completarSeguimiento({ rubros: [{ id: 6, nombre: 'Estructura', origen: '', quien: 'Zopapa', pagos: [] }] });
const finanzas = completarFinanzas({ compromisos: [], acreedores: [] });
const datos = { acreedor: NUEVO, nombreAcreedor: 'Papá', proveedor: 'prov-8', nombreProveedor: '', monto: 650000, fecha: '2026-12-10', nota: 'Fenólicos de los dos pisos' };

describe('lo pagó otro por mí', () => {
  it('pide quién, a quién, cuánto y cuándo', () => {
    expect(errorDelPagoDeOtro(datos)).toBeNull();
    expect(errorDelPagoDeOtro({ ...datos, nombreAcreedor: ' ' })).toMatch(/quién lo pagó/);
    expect(errorDelPagoDeOtro({ ...datos, proveedor: NUEVO })).toMatch(/a quién se le pagó/);
    expect(errorDelPagoDeOtro({ ...datos, monto: 0 })).toMatch(/cuánto/);
  });

  it('crea el acreedor y el rubro del proveedor, y el pago queda como deuda con él', () => {
    const r = registrarPagoDeOtro(seguimiento, finanzas, proveedores, datos);
    expect(r.finanzas.acreedores.map((a) => a.nombre)).toEqual(['Papá']);
    const rubro = r.seguimiento.rubros.find((x) => x.id === r.rubroId);
    expect(rubro).toMatchObject({ nombre: 'Materiales — Maderas Itati', origen: 'proveedor:prov-8', quien: 'Maderas Itati', contratado: 650000 });
    expect(rubro.pagos).toEqual([expect.objectContaining({ monto: 650000, fecha: '2026-12-10', acreedor: r.acreedorId, nota: 'Fenólicos de los dos pisos' })]);
    // Suma a lo pagado del proveedor y es deuda con Papá (en pesos).
    expect(cuentasDelRubro(rubro, [], []).pagado).toBe(650000);
    expect(deudasConAcreedores(r.finanzas, r.seguimiento.rubros)[0]).toMatchObject({ nombre: 'Papá' });
    expect(JSON.stringify(deudasConAcreedores(r.finanzas, r.seguimiento.rubros)[0])).toContain('650000');
    // Y lo que se guarda es válido.
    expect(validarSeguimiento(r.seguimiento)).toEqual({});
    expect(validarFinanzas(r.finanzas)).toEqual({});
  });

  it('no duplica: el mismo acreedor (sin tildes ni mayúsculas) y el mismo rubro del proveedor', () => {
    const una = registrarPagoDeOtro(seguimiento, finanzas, proveedores, datos);
    const dos = registrarPagoDeOtro(una.seguimiento, una.finanzas, proveedores, { ...datos, nombreAcreedor: 'papa', monto: 100000 });
    expect(dos.finanzas.acreedores).toHaveLength(1);
    expect(dos.rubroId).toBe(una.rubroId);
    expect(dos.seguimiento.rubros.find((x) => x.id === dos.rubroId).pagos.map((p) => p.monto)).toEqual([650000, 100000]);
  });

  it('un proveedor escrito a mano queda como de materiales', () => {
    const r = registrarPagoDeOtro(seguimiento, finanzas, proveedores, { ...datos, proveedor: NUEVO, nombreProveedor: 'Corralón López' });
    expect(r.seguimiento.rubros.find((x) => x.id === r.rubroId).origen).toBe('proveedor:otro-corralon-lopez');
  });
});
