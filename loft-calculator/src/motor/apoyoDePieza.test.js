// Tests v1.136: sobre qué perfil apoya una pieza (para deslizarla arrastrando). Correr con: npm test
import { describe, it, expect } from 'vitest';
import { apoyoDePieza, deslizarSobre } from './apoyoDePieza.js';

// Una pared en z = 0: columna en x = 0, piso (y = 0,45) y una faja a 1,60 m.
const columna = { id: 'col', tipo: 'columna', desde: [0, 0.45, 0], hasta: [0, 2.6, 0] };
const piso = { id: 'piso', tipo: 'marco-piso', desde: [0, 0.45, 0], hasta: [3, 0.45, 0] };
const faja = { id: 'faja', tipo: 'horizontal', desde: [0, 1.6, 0], hasta: [3, 1.6, 0] };
const otraFaja = { id: 'faja2', tipo: 'horizontal', desde: [0, 1.0, 0], hasta: [3, 1.0, 0] };
const piezas = [columna, piso, faja, otraFaja];

describe('v1.136: apoyoDePieza', () => {
  it('un jabalcón (de la cara de la columna al piso) se desliza por la columna', () => {
    const jab = { id: 'jab', tipo: 'jabalcon', desde: [0.04, 1.4, 0], hasta: [0.81, 0.49, 0] };
    const r = apoyoDePieza(jab, piezas);
    expect(r.apoyo.id).toBe('col');
    expect(r.direccion).toEqual([0, 1, 0]);
    expect(r.extremo).toBe('desde');
  });
  it('un sostén (vertical entre dos fajas) corre por la faja', () => {
    const sosten = { id: 'sost', tipo: 'sosten', desde: [1.5, 1.02, 0], hasta: [1.5, 1.58, 0] };
    expect(apoyoDePieza(sosten, piezas).direccion).toEqual([1, 0, 0]);
  });
  it('una faja corre por la columna (sube o baja), no por la otra faja paralela', () => {
    expect(apoyoDePieza(faja, piezas).apoyo.id).toBe('col');
  });
  it('suelta en el aire: null; y se salta a sí misma (sus tramos)', () => {
    expect(apoyoDePieza({ id: 'x', tipo: 'jabalcon', desde: [2, 2, 1], hasta: [2.5, 2.4, 1] }, piezas)).toBe(null);
    expect(apoyoDePieza({ ...columna, id: 'col~2' }, [columna])).toBe(null);
  });
});

describe('v1.136: deslizarSobre', () => {
  it('se queda con lo que va a lo largo del perfil, de a 1 cm', () => {
    expect(deslizarSobre([0.3, 0.123, 0], [0, 1, 0])).toEqual([0, 0.12, 0]);
    expect(deslizarSobre([0.257, -0.4, 0], [1, 0, 0])).toEqual([0.26, 0, 0]);
  });
});
