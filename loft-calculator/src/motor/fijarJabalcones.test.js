// Tests v1.144: fijar los jabalcones de la app y agregar uno con dos puntos. Correr con: npm test
import { describe, it, expect } from 'vitest';
import { fijarJabalcones, jabalconEntrePuntos, hayJabalconesDeLaApp } from './fijarJabalcones.js';
import { generarEstructura, listarPiezas } from './estructura.js';
import { PARAMS_INICIALES as P } from './parametrosIniciales.js';
import { CATALOGO_INICIAL } from './presupuesto.js';
import { validarParametros } from './validacion.js';
import { medidaAlto } from './uniones.js';

const armar = (params) => listarPiezas(generarEstructura(params, [], CATALOGO_INICIAL));
// Obra de ejemplo con jabalcones abajo y arriba en las dos esquinas del Frente.
const conJab = { ...P, paredes: { ...P.paredes, A: { ...P.paredes.A, jabalcones: [
  { columna: 0, donde: 'abajo', hacia: 'p2' }, { columna: 0, donde: 'arriba', hacia: 'p2' }] } } };
const jabalcones = (lista) => lista.filter((p) => p.tipo === 'jabalcon');

describe('v1.144: fijar los jabalcones', () => {
  const piezas = armar(conJab);
  const id0 = jabalcones(piezas)[0].id;
  const params = { ...conJab, avancePiezas: { [id0]: { instalada: true, fecha: '2026-12-08' } } };
  const r = fijarJabalcones(params, piezas);
  it('pasan a piezas propias, válidas, con la misma forma y la marca de puesta', () => {
    expect(r.cuantos).toBe(2);
    expect(validarParametros(r.params)).toEqual({});
    expect(r.params.paredes.A.jabalcones).toEqual([]);
    const fijos = r.params.piezasAgregadas.filter((a) => a.tipo === 'jabalcon');
    expect(fijos).toHaveLength(2);
    expect(fijos.every((a) => a.puntas && a.insumo === 'jabalcon')).toBe(true);
    expect(r.params.avancePiezas[fijos[0].id]).toMatchObject({ instalada: true, fecha: '2026-12-08' });
    expect(r.params.avancePiezas[id0]).toBeUndefined();
    const despues = jabalcones(armar(r.params));
    expect(despues.map((p) => p.desde)).toEqual(jabalcones(piezas).map((p) => p.desde));
    expect(hayJabalconesDeLaApp(armar(r.params))).toBe(false);
  });
  it('al cambiar el largo de la obra NO aparecen jabalcones nuevos (antes sí)', () => {
    const conUniones = { ...r.params, paredes: Object.fromEntries(Object.entries(r.params.paredes).map(([l, w]) => [l, { ...w }])) };
    expect(jabalcones(armar({ ...conUniones, largo: conUniones.largo - 0.05 }))).toHaveLength(2);
  });
  it('sin jabalcones de la app, no cambia nada', () => {
    expect(fijarJabalcones(P, armar(P))).toEqual({ params: P, cuantos: 0 });
  });
});

describe('v1.144: jabalcón por dos puntos', () => {
  // Una columna de 80×80 en x = 0 y una viga de 80×80 a 2,6 m (en el plano z = 0).
  const col = { id: 'c', tipo: 'columna', insumo: 'columna', desde: [0, 0.45, 0], hasta: [0, 3, 0] };
  const viga = { id: 'v', tipo: 'solera', insumo: 'columna', desde: [0, 2.6, 0], hasta: [3, 2.6, 0] };
  const m = medidaAlto(col, CATALOGO_INICIAL) / 2;
  const nueva = jabalconEntrePuntos({ punto: [0, 1.7, 0], pieza: col }, { punto: [0.9, 2.6, 0], pieza: viga }, [{ id: 'agr:2' }], [], () => false, CATALOGO_INICIAL);
  it('de cara a cara: arranca en la cara de la columna y termina en la cara de abajo de la viga', () => {
    expect(nueva).toMatchObject({ id: 'agr:3', tipo: 'jabalcon', insumo: 'jabalcon' });
    expect(nueva.desde[0]).toBeCloseTo(m, 3); // en la cara de la columna (x = media columna)
    expect(nueva.hasta[1]).toBeCloseTo(2.6 - m, 3); // en la cara de abajo de la viga
  });
  it('con sus cortes en ángulo (45° a 45° en este caso) y el lado largo para cortar', () => {
    expect(nueva.cortes.texto).toBe('cortes a 45° (columna) y 45° (viga)');
    expect(nueva.ladoLargo).toBeGreaterThan(nueva.ladoCorto);
    const params = { ...P, piezasAgregadas: [{ ...nueva, grupos: ['A'] }] };
    expect(validarParametros(params)).toEqual({});
    expect(armar(params).find((p) => p.id === 'agr:3').puntas).toHaveLength(2);
  });
  it('dos puntos casi iguales: no', () => {
    expect(jabalconEntrePuntos({ punto: [0, 1, 0] }, { punto: [0, 1.05, 0] })).toBe(null);
  });
});

describe('jabalcones fijos al cambiar una medida (v1.205)', () => {
  it('con la obra de prueba: los sacados no vuelven al cambiar la altura', async () => {
    const fs = await import('node:fs');
    const { generarEstructura, listarPiezas } = await import('./estructura.js');
    const { migrarParams, normalizarCatalogo } = await import('./migracion.js');
    const { conJabalconesFijos } = await import('./fijarJabalcones.js');
    const obra = JSON.parse(fs.readFileSync('tests/e2e/obra-de-prueba.json', 'utf8'));
    const cat = normalizarCatalogo(obra.catalogo);
    const antes = migrarParams(obra.params);
    const jab = (pp) => listarPiezas(generarEstructura(pp, obra.aberturas, cat)).filter((p) => ['jabalcon', 'diagonal'].includes(p.tipo));
    const piezas = listarPiezas(generarEstructura(antes, obra.aberturas, cat));
    const hoy = jab(antes).length;
    expect(hoy).toBeGreaterThan(0);
    const otra = { ...antes, altura: antes.altura - 0.16 };
    const sinFijar = jab(otra).length;
    const { params: fijos, cuantos } = conJabalconesFijos(otra, antes, piezas);
    expect(cuantos).toBeGreaterThan(0);
    // Sin fijar aparecen jabalcones que no estaban (los sacados vuelven con otro nombre); fijados, quedan los de hoy.
    expect(sinFijar).not.toBe(hoy);
    expect(jab(fijos).length).toBe(hoy);
    expect(fijos.altura).toBe(otra.altura);
  });
});
