// Tests v1.116: un trabajo de varias partes (Leandro: "José hace pilotines y pilar de luz, Zopapa estructura y revestimiento"). npm test
import { describe, it, expect } from 'vitest';
import { partesDelTrabajo, conPartes, rubroNuevo, validarSeguimiento, SEGUIMIENTO_INICIAL } from './seguimiento.js';
import { trabajosDeLaParte } from './partesObra.js';
import { porcentajeDeHierros } from './armado.js';
import { elegirCotizacion } from './manoDeObraPartes.js';

describe('v1.116: un trabajo con varias partes de la obra', () => {
  it('los de antes (una sola parte) siguen andando; los nuevos guardan la lista y la primera', () => {
    expect(partesDelTrabajo({ parteObra: 'pilotines' })).toEqual(['pilotines']);
    expect(partesDelTrabajo({ parteObra: null })).toEqual([]);
    const r = conPartes(rubroNuevo([]), ['pilotines', 'pilarLuz', 'pilotines']);
    expect(r.partesObra).toEqual(['pilotines', 'pilarLuz']);
    expect(r.parteObra).toBe('pilotines');
    expect(conPartes(r, []).parteObra).toBeNull();
  });
  it('el trabajo de José aparece en las dos partes', () => {
    const jose = { ...conPartes(rubroNuevo([]), ['pilotines', 'pilarLuz']), id: 1 };
    const zopapa = { ...conPartes(rubroNuevo([jose]), ['paredes', 'revestimiento']), id: 2 };
    expect(trabajosDeLaParte([jose, zopapa], 'pilarLuz').map((r) => r.id)).toEqual([1]);
    expect(trabajosDeLaParte([jose, zopapa], 'paredes').map((r) => r.id)).toEqual([2]);
    expect(trabajosDeLaParte([{ id: 3, parteObra: 'techo' }], 'techo')).toHaveLength(1);
  });
  it('el % de hierro de un trabajo de varias partes junta sus zonas', () => {
    const piezas = [{ id: 'a', largo: 2, grupos: ['piso'] }, { id: 'b', largo: 2, grupos: ['techo'] }, { id: 'c', largo: 4, grupos: ['A'] }];
    const avance = { a: { instalada: true } };
    expect(porcentajeDeHierros(piezas, avance, 'piso')).toBe(100);
    expect(porcentajeDeHierros(piezas, avance, ['piso', 'techo'])).toBe(50);
    expect(porcentajeDeHierros(piezas, avance, [])).toBe(25); // sin partes: toda la estructura
  });
  it('se valida la lista', () => {
    const ok = { ...SEGUIMIENTO_INICIAL, rubros: [conPartes(rubroNuevo([]), ['pilotines', 'pilarLuz'])] };
    expect(validarSeguimiento(ok)).toEqual({});
    const mal = { ...SEGUIMIENTO_INICIAL, rubros: [{ ...rubroNuevo([]), partesObra: 'pilotines' }] };
    expect(Object.values(validarSeguimiento(mal))[0]).toMatch(/Partes/);
  });
  it('elegir el presupuesto de mano de obra de otra parte la SUMA al trabajo (no le saca la anterior)', () => {
    const cotizacion = { id: 1, parte: 'pilarLuz', quien: 'José', contratista: 1, monto: 50000 };
    const primero = elegirCotizacion({ seguimiento: { rubros: [], cotizaciones: [cotizacion] }, cierre: null, cotizacion, parteNombre: 'Pilar de luz' });
    expect(partesDelTrabajo(primero.rubros[0])).toEqual(['pilarLuz']);
    const yaCon = [{ ...primero.rubros[0], partesObra: ['pilotines', 'pilarLuz'], parteObra: 'pilotines' }];
    const otra = elegirCotizacion({ seguimiento: { rubros: yaCon, cotizaciones: [cotizacion] }, cierre: null, cotizacion: { ...cotizacion, monto: 60000 }, parteNombre: 'Pilar de luz' });
    expect(partesDelTrabajo(otra.rubros[0])).toEqual(['pilotines', 'pilarLuz']);
  });
});
