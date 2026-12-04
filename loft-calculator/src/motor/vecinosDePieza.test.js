// Tests v1.112: a qué distancia está la pieza anterior (Leandro: "no me dice antepecho, o medida del perfil anterior"). npm test
import { describe, it, expect } from 'vitest';
import { generarEstructura, listarPiezas } from './estructura.js';
import { PARAMS_INICIALES as P, ABERTURAS_INICIALES } from './parametrosIniciales.js';
import { CATALOGO_INICIAL } from './presupuesto.js';
import { vecinosDePieza, orientacion } from './vecinosDePieza.js';

const e = generarEstructura(P, ABERTURAS_INICIALES, CATALOGO_INICIAL);
const piezas = listarPiezas(e);
const buscar = (id) => piezas.find((p) => p.id === id);

describe('v1.112: vecinos de una pieza', () => {
  it('orientación', () => {
    expect(orientacion(buscar('horiz:A:1:1'))).toBe('horizontal');
    expect(orientacion(buscar('col:-375,225'))).toBe('vertical');
  });

  it('una faja: la altura desde el piso, la de abajo y la de arriba (entre ejes y libre)', () => {
    const faja = buscar('horiz:A:1:1');
    const v = vecinosDePieza(faja, piezas, CATALOGO_INICIAL, P.elevacion);
    expect(v.altura).toBeCloseTo(faja.desde[1] - P.elevacion, 4);
    expect(v.abajo).not.toBeNull();
    expect(v.abajo.entreEjes).toBeCloseTo(faja.desde[1] - v.abajo.pieza.desde[1], 4);
    expect(v.abajo.libre).toBeLessThan(v.abajo.entreEjes);
    expect(v.arriba).not.toBeNull();
    expect(v.arriba.pieza.desde[1]).toBeGreaterThan(faja.desde[1]);
  });

  it('una columna: la de cada costado en la misma pared', () => {
    const col = buscar('col:-125,225');
    const v = vecinosDePieza(col, piezas, CATALOGO_INICIAL, P.elevacion);
    expect(v.tipo).toBe('vertical');
    expect(v.antes || v.despues).toBeTruthy();
    const vecina = v.antes ?? v.despues;
    expect(vecina.entreEjes).toBeGreaterThan(0);
    expect(vecina.libre).toBeLessThan(vecina.entreEjes);
  });

  it('inclinada: no da vecinos', () => {
    expect(vecinosDePieza({ id: 'x', desde: [0, 0, 0], hasta: [1, 1, 0] }, piezas)).toBeNull();
  });
});
