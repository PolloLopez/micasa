// Tests v1.145: alinear una pieza con otra y poner la altura de varias. Correr con: npm test
import { describe, it, expect } from 'vitest';
import { corrimientoParaAlinear, corrimientosParaAltura } from './alinear.js';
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
