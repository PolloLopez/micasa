// Tests v1.146: marcar puestas aberturas, muebles, sanitarios, mesadas y tabiques. Correr con: npm test
import { describe, it, expect } from 'vitest';
import { normalizarAvanceObra, elementosDeObra, marcarEnObra, resumenAvanceObra } from './avanceObra.js';
import { migrarParams } from './migracion.js';
import { validarParametros } from './validacion.js';
import { PARAMS_INICIALES as P } from './parametrosIniciales.js';

const params = { ...P,
  muebles: [{ id: 1, tipo: 'inodoro', nombre: '' }, { id: 2, tipo: 'heladera', nombre: 'Heladera' }, { id: 3, tipo: 'cama2', nombre: 'Cama' }],
  mesadas: [{ id: 1, nombre: 'Mesada Baño' }], tabiques: [{ id: 2, nombre: 'Baño-Cocina' }] };
const aberturas = [{ id: 1, tipo: 'puerta', lado: 'A', ancho: 1.2, alto: 2.2 }, { id: 77, tipo: 'ventana', lado: 'B', ancho: 0.6, alto: 0.3, etiqueta: 'Baño' }];

describe('v1.146: avance de aberturas, muebles y demás', () => {
  it('lista todo por grupo: el inodoro va a sanitarios, la heladera a electrodomésticos', () => {
    const e = elementosDeObra(params, aberturas);
    expect(e.map((x) => `${x.clave}:${x.grupo}`)).toEqual(['abertura:1:aberturas', 'abertura:77:aberturas', 'mueble:1:sanitarios',
      'mueble:2:electro', 'mueble:3:muebles', 'mesada:1:mesadas', 'tabique:2:tabiques']);
    expect(e[1].nombre).toBe('Ventana Baño · 0,60 × 0,30 m');
    expect(e[2].nombre).toBe('Inodoro');
  });
  it('marcar con el día, desmarcar, y el resumen por grupo', () => {
    let a = marcarEnObra({}, ['abertura:1', 'mueble:1'], true, '2026-12-09');
    expect(a).toEqual({ 'abertura:1': { instalada: true, fecha: '2026-12-09' }, 'mueble:1': { instalada: true, fecha: '2026-12-09' } });
    a = marcarEnObra(a, ['mueble:1'], false);
    const r = resumenAvanceObra(elementosDeObra({ ...params, avanceObra: a }, aberturas));
    expect(r.find((g) => g.clave === 'aberturas')).toMatchObject({ total: 2, puestos: 1 });
    expect(r.find((g) => g.clave === 'sanitarios')).toMatchObject({ total: 1, puestos: 0 });
  });
  it('normalizar, migrar y validar (los proyectos de antes: vacío)', () => {
    expect(normalizarAvanceObra({ 'abertura:1': { instalada: true, fecha: 'mal' }, 'otra:1': { instalada: true }, 'mueble:2': { instalada: false } }))
      .toEqual({ 'abertura:1': { instalada: true } });
    expect(migrarParams({ ...P, avanceObra: undefined }).avanceObra).toEqual({});
    expect(validarParametros({ ...P, avanceObra: { 'abertura:1': { instalada: true } } }).avanceObra).toBeUndefined();
    expect(validarParametros({ ...P, avanceObra: [] }).avanceObra).toBe('Avance inválido');
  });
});
