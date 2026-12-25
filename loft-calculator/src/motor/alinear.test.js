// Tests v1.145: alinear una pieza con otra y poner la altura de varias. Correr con: npm test
import { describe, it, expect } from 'vitest';
import { corrimientoParaAlinear, corrimientosParaAltura, nivelarArriba, diferenciaDeNivel, caraDeArriba } from './alinear.js';
import { CATALOGO_INICIAL } from './presupuesto.js';
import { medidaVista } from './uniones.js';

// Transversales del piso (van a lo largo de x): una en z = 0,44 y otra corrida 3 cm (z = 0,47) y 1 cm más abajo.
const buena = { id: 'transv-piso:fila:264~2', tipo: 'transv-piso', desde: [-3.075, 0.45, 0.44], hasta: [-2.525, 0.45, 0.44] };
const corrida = { id: 'transv-piso:fila:264~3', tipo: 'transv-piso', desde: [-2.475, 0.44, 0.47], hasta: [-1.925, 0.44, 0.47] };

describe('v1.145: alinear', () => {
  it('una transversal corrida queda en la misma línea que la otra (solo de costado, sin cambiar el largo)', () => {
    expect(corrimientoParaAlinear(corrida, buena)).toEqual([0, 0.01, -0.03]);
  });
  it('ya alineada: no se mueve; no paralelas: no se puede', () => {
    expect(corrimientoParaAlinear(buena, { ...buena, desde: [0, 0.45, 0.44], hasta: [1, 0.45, 0.44] })).toEqual([0, 0, 0]);
    expect(corrimientoParaAlinear(buena, { id: 't', desde: [0, 0.45, 0], hasta: [0, 0.45, 2] })).toBe(null);
  });
});

describe('v1.145: altura de varias', () => {
  const faja = (id, y) => ({ id, tipo: 'horizontal', insumo: 'correa', desde: [0, y, 2.2], hasta: [3, y, 2.2] });
  const columna = { id: 'col', tipo: 'columna', desde: [0, 0.45, 2.2], hasta: [0, 3, 2.2] };
  it('cada horizontal sube o baja para que su cara de arriba quede a esa altura desde el piso; las verticales no se tocan', () => {
    const m = medidaVista(faja('a', 0), CATALOGO_INICIAL) / 2;
    const r = corrimientosParaAltura([faja('a', 1.6), faja('b', 1.55), columna], 1.2, 0.45, CATALOGO_INICIAL);
    expect(r.salteadas.map((p) => p.id)).toEqual(['col']);
    expect(r.mover.map((x) => x.pieza.id)).toEqual(['a', 'b']);
    r.mover.forEach(({ pieza, mover }) => expect(pieza.desde[1] + mover[1] + m - 0.45).toBeCloseTo(1.2, 4));
  });
  it('si ya está a esa altura, no la mueve', () => {
    const m = medidaVista(faja('a', 0), CATALOGO_INICIAL) / 2;
    expect(corrimientosParaAltura([faja('a', 1.2 + 0.45 - m)], 1.2, 0.45, CATALOGO_INICIAL).mover).toEqual([]);
  });
});

describe('v1.148: nivelar arriba (las caras de arriba a la misma altura)', () => {
  // Tres transversales del piso: una 1 cm más baja y otra 0,5 cm más alta; y una columna que no se toca.
  const t = (id, y) => ({ id, tipo: 'transv-piso', desde: [0, y, 0.44], hasta: [0.55, y, 0.44] });
  const piezas = [t('a', 0.45), t('b', 0.44), t('c', 0.455), { id: 'col', tipo: 'columna', desde: [0, 0.4, 0], hasta: [0, 3, 0] }];
  const m = medidaVista(t('x', 0), CATALOGO_INICIAL) / 2;
  it('a la más alta: las otras suben; la columna queda igual', () => {
    const r = nivelarArriba(piezas, CATALOGO_INICIAL);
    expect(r.altura).toBeCloseTo(0.455 + m, 4);
    expect(r.mover.map((x) => [x.pieza.id, x.mover])).toEqual([['a', [0, 0.005, 0]], ['b', [0, 0.015, 0]]]);
    expect(r.salteadas.map((p) => p.id)).toEqual(['col']);
    expect(diferenciaDeNivel(piezas, CATALOGO_INICIAL)).toBe(0.015);
  });
  it('a la más baja o a una pieza guía', () => {
    expect(nivelarArriba(piezas, CATALOGO_INICIAL, 'baja').mover.map((x) => [x.pieza.id, x.mover[1]])).toEqual([['a', -0.01], ['c', -0.015]]);
    const guia = t('g', 0.46);
    expect(nivelarArriba(piezas, CATALOGO_INICIAL, guia).altura).toBeCloseTo(caraDeArriba(guia, CATALOGO_INICIAL), 4);
  });
  it('sin horizontales no hay nada que nivelar', () => {
    expect(nivelarArriba([piezas[3]], CATALOGO_INICIAL).altura).toBe(null);
    expect(diferenciaDeNivel([t('a', 0.45)], CATALOGO_INICIAL)).toBe(null);
  });
});

describe('v1.148: nivelar a una altura escrita', () => {
  it('un número es la altura absoluta de la cara de arriba', () => {
    const t = { id: 'a', tipo: 'transv-piso', desde: [0, 0.45, 0], hasta: [0.5, 0.45, 0] };
    const r = nivelarArriba([t], CATALOGO_INICIAL, 0.6);
    expect(r.altura).toBe(0.6);
    expect(r.mover[0].mover[1]).toBeCloseTo(0.6 - caraDeArriba(t, CATALOGO_INICIAL), 4);
  });
});

describe('v1.208: a plomo con la que tocás', () => {
  it('cada una al plano de la guía, solo de costado; las de otra pared no', async () => {
    const { aPlomoCon } = await import('./alinear.js');
    const guia = { id: 'g', desde: [3.7, 0.5, 0], hasta: [3.7, 5, 0] };
    const corrida = { id: 'a', desde: [3.73, 0.5, 1], hasta: [3.73, 5, 1] };
    const otra = { id: 'b', desde: [-3.7, 0.5, 1], hasta: [-3.7, 5, 1] };
    const r = aPlomoCon([corrida, otra, guia], guia);
    expect(r.mover).toEqual([{ pieza: corrida, mover: [-0.03, 0, 0] }]);
    expect(r.lejos).toBe(1);
  });
});
