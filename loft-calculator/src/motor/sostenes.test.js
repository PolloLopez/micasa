// Tests v1.117: sostenes verticales debajo de las fajas (Leandro: "debajo de las fajas, y cortes entre las mismas"). npm test
import { describe, it, expect } from 'vitest';
import { generarEstructura, listarPiezas, NOMBRE_TIPO_PIEZA } from './estructura.js';
import { PARAMS_INICIALES as P, ABERTURAS_INICIALES } from './parametrosIniciales.js';
import { CATALOGO_INICIAL, calcularPresupuesto } from './presupuesto.js';
import { normalizarSostenes, posicionesDeSostenes, aceptaSostenes } from './sostenes.js';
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
