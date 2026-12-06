// v1.123: partes propias (ej. el pozo séptico), lo comprado para cada parte y una pieza cortada en 3. Correr con: npm test
import { describe, it, expect } from 'vitest';
import { partesDeLaObra, parteNueva, errorDePartesPropias, comprasDeLaParte } from './partesObra.js';
import { validarSeguimiento } from './seguimiento.js';
import { empalmeElegido } from './optimizadorCortes.js';
import { normalizarEmpalmes } from './armado.js';

describe('partes propias (v1.123)', () => {
  it('una parte agregada aparece aunque no tenga nada todavía', () => {
    const partes = partesDeLaObra([], null, { partesPropias: [{ clave: 'propia:1', nombre: 'Pozo séptico' }] });
    expect(partes).toHaveLength(1);
    expect(partes[0]).toMatchObject({ clave: 'propia:1', nombre: 'Pozo séptico', propia: true, terminada: false });
  });
  it('parteNueva numera después de la última y recorta el nombre', () => {
    expect(parteNueva([], 'Pozo séptico')).toEqual({ clave: 'propia:1', nombre: 'Pozo séptico' });
    expect(parteNueva([{ clave: 'propia:4', nombre: 'x' }]).clave).toBe('propia:5');
    expect(parteNueva([], 'a'.repeat(80)).nombre).toHaveLength(60);
  });
  it('valida la lista', () => {
    expect(errorDePartesPropias(undefined)).toBeNull();
    expect(errorDePartesPropias([{ clave: 'propia:1', nombre: 'Pileta' }])).toBeNull();
    expect(errorDePartesPropias([{ clave: 'pilotines', nombre: 'x' }])).toBe('Parte inválida');
    expect(errorDePartesPropias('no')).toBe('Partes inválidas');
    expect(validarSeguimiento({ rubros: [], partesPropias: [{ clave: 'mal', nombre: 1 }] })).toHaveProperty(['seguimiento.partesPropias']);
    expect(validarSeguimiento({ rubros: [], partesPropias: [{ clave: 'propia:1', nombre: 'Pozo' }] })).toEqual({});
  });
  it('suma lo comprado PARA la parte, sin importar tildes ni mayúsculas', () => {
    const compras = [
      { fecha: '2026-12-01', proveedor: 'Corralón', renglones: [
        { nombre: 'Caños 110', cantidad: 4, unidad: 'u', monto: 40000, para: 'pozo septico' },
        { nombre: 'Cemento', cantidad: 5, unidad: 'bolsas', monto: 50000, para: 'Pilotines' }] },
      { fecha: '2026-12-03', proveedor: 'Ferretería', renglones: [{ nombre: 'Codos', cantidad: 2, unidad: 'u', monto: 6000, para: 'Pozo Séptico ' }] },
    ];
    const r = comprasDeLaParte(compras, 'Pozo séptico');
    expect(r.total).toBe(46000);
    expect(r.renglones.map((x) => x.nombre)).toEqual(['Caños 110', 'Codos']);
    expect(comprasDeLaParte(compras, '').total).toBe(0);
  });
});

describe('una pieza cortada en 3 partes (v1.123)', () => {
  it('dos uniones dan tres tramos y se guardan', () => {
    const p = { id: 'solera:A', largo: 2.91, empalmeFijo: [0.97, 1.94] };
    expect(empalmeElegido(p, 6)[0].tramos).toEqual([0.97, 0.97, 0.97]);
    expect(normalizarEmpalmes({ 'solera:A': { en: [0.97, 1.94] } })['solera:A'].en).toEqual([0.97, 1.94]);
  });
});

describe('v1.125: cada etapa de obra civil con lo suyo', () => {
  it('pilotines y zapatas son una sola parte; cada parte de obra civil trae su cemento, arena, hierro…', async () => {
    const { generarEstructura } = await import('./estructura.js');
    const { calcularPresupuesto, CATALOGO_INICIAL } = await import('./presupuesto.js');
    const { PARAMS_INICIALES: P0, ABERTURAS_INICIALES } = await import('./parametrosIniciales.js');
    const { completarObraCivil } = await import('./obraCivil.js');
    const P = { ...P0, zapata: { activa: true, lado: 0.5, alto: 0.1, profundidad: 0.5 }, obraCivil: { ...completarObraCivil(P0.obraCivil), hormigonEnObra: true } };
    const e = generarEstructura(P, ABERTURAS_INICIALES, CATALOGO_INICIAL);
    const { items } = calcularPresupuesto(e, CATALOGO_INICIAL);
    const partes = partesDeLaObra(items, e, {}, P.obraCivil);
    expect(partes.some((p) => p.clave === 'oc:zapatas')).toBe(false);
    const pil = partes.find((p) => p.clave === 'pilotines');
    expect(pil.obraCivil.nombre).toMatch(/zapatas/i);
    expect(pil.materialesObraCivil.find((r) => r.id === 'cemento').cantidad).toBeGreaterThan(0);
  });
});
