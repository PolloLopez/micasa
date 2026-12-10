// Tests v1.136: sobre qué perfil apoya una pieza (para deslizarla arrastrando). Correr con: npm test
import { describe, it, expect } from 'vitest';
import { apoyoDePieza, deslizarSobre, apoyosDePieza, moverConIman, caraMasCercana } from './apoyoDePieza.js';
import { CATALOGO_INICIAL } from './presupuesto.js';
import { medidaVista } from './uniones.js';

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

describe('v1.142: el imán elige el apoyo según hacia dónde se arrastra', () => {
  // Una faja entre dos columnas, apoyada además sobre un sostén vertical en el medio (toca su punta de arriba).
  const c1 = { id: 'c1', tipo: 'columna', desde: [0, 0.45, 0], hasta: [0, 2.6, 0] };
  const c2 = { id: 'c2', tipo: 'columna', desde: [3, 0.45, 0], hasta: [3, 2.6, 0] };
  const faja = { id: 'faja', tipo: 'horizontal', desde: [0.04, 1.6, 0], hasta: [2.96, 1.6, 0] };
  it('apoyosDePieza junta las direcciones distintas (las dos columnas valen por una)', () => {
    expect(apoyosDePieza(faja, [c1, c2, faja]).map((a) => a.direccion)).toEqual([[0, 1, 0]]);
  });
  it('arrastrada para arriba se desliza por la columna; de costado, se mueve libre (antes no se movía)', () => {
    const apoyos = apoyosDePieza(faja, [c1, c2]);
    expect(moverConIman([0.02, 0.3, 0], apoyos)).toMatchObject({ mover: [0, 0.3, 0] });
    expect(moverConIman([0.5, 0.05, 0], apoyos)).toEqual({ mover: [0.5, 0.05, 0], apoyo: null });
  });
  it('un jabalcón entre columna y piso: por la columna o por el piso, según el arrastre', () => {
    const piso = { id: 'piso', tipo: 'marco-piso', desde: [0, 0.45, 0], hasta: [3, 0.45, 0] };
    const jab = { id: 'jab', tipo: 'jabalcon', desde: [0.04, 1.4, 0], hasta: [0.81, 0.49, 0] };
    const apoyos = apoyosDePieza(jab, [c1, piso]);
    expect(apoyos).toHaveLength(2);
    expect(moverConIman([0.4, 0.05, 0], apoyos).mover).toEqual([0.4, 0, 0]);
    expect(moverConIman([0.02, -0.3, 0], apoyos).mover).toEqual([0, -0.3, 0]);
  });
});

describe('v1.161: la cara más cercana al arrastrar', () => {
  it('dos columnas paralelas a 1 m (eje a eje): de cara a cara, 1 m menos medio caño de cada una; al acercarla, menos', () => {
    const c1 = { id: 'c1', tipo: 'columna', desde: [0, 0.5, 0], hasta: [0, 3, 0] };
    const c2 = { id: 'c2', tipo: 'columna', desde: [1, 0.5, 0], hasta: [1, 3, 0] };
    const sin = caraMasCercana(c1, [0, 0, 0], [c1, c2], CATALOGO_INICIAL);
    const medio = medidaVista(c1, CATALOGO_INICIAL);
    expect(sin.con.id).toBe('c2');
    expect(sin.distancia).toBeCloseTo(1 - medio, 3);
    expect(caraMasCercana(c1, [0.3, 0, 0], [c1, c2], CATALOGO_INICIAL).distancia).toBeCloseTo(0.7 - medio, 3);
    expect(caraMasCercana(c1, [1, 0, 0], [c1, c2], CATALOGO_INICIAL).distancia).toBeLessThan(0); // la pisa
  });
  it('una que no corre al lado (otra altura) no cuenta', () => {
    const f1 = { id: 'f1', tipo: 'horizontal', desde: [0, 1, 0], hasta: [2, 1, 0] };
    const f2 = { id: 'f2', tipo: 'horizontal', desde: [3, 1.2, 0], hasta: [5, 1.2, 0] };
    expect(caraMasCercana(f1, [0, 0, 0], [f1, f2], CATALOGO_INICIAL)).toBe(null);
  });
});
