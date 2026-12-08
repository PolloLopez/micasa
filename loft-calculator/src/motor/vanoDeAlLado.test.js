// Tests v1.140: la misma horizontal en el vano de al lado (Leandro: "no me deja hacer el otro horizontal"). npm test
import { describe, it, expect } from 'vitest';
import { horizontalEnVanoDeAlLado } from './vanoDeAlLado.js';
import { generarEstructura } from './estructura.js';
import { PARAMS_INICIALES as P } from './parametrosIniciales.js';
import { CATALOGO_INICIAL } from './presupuesto.js';
import { medidaAlto } from './uniones.js';

// El Frente (pared A, en z = zA) con tres columnas de 80×80 en x = -2, 0 y 2; una faja a 1,6 m solo en el vano izquierdo.
const paredes = generarEstructura(P, [], CATALOGO_INICIAL).paredes;
const zA = paredes.find((w) => w.lado === 'A').esquinas[0][2];
const col = (id, x) => ({ id, tipo: 'columna', grupos: ['A'], insumo: 'columna', desde: [x, 0.45, zA], hasta: [x, 3, zA] });
const m = medidaAlto({ insumo: 'columna' }, CATALOGO_INICIAL) / 2;
const faja = { id: 'horiz:A:1~1', tipo: 'horizontal', grupos: ['A'], insumo: 'correa', desde: [-2 + m, 1.6, zA], hasta: [-m, 1.6, zA] };
const piezas = [col('c1', -2), col('c2', 0), col('c3', 2), faja];

describe('v1.140: horizontal en el vano de al lado', () => {
  it('del otro lado de la columna del medio: de cara a cara, misma altura y mismo perfil', () => {
    const { pieza } = horizontalEnVanoDeAlLado(faja, 1, piezas, paredes, CATALOGO_INICIAL, [{ id: 'agr:3' }]);
    expect(pieza).toMatchObject({ id: 'agr:4', tipo: 'horizontal', grupos: ['A'], insumo: 'correa' });
    const xs = [pieza.desde[0], pieza.hasta[0]].sort((a, b) => a - b);
    expect(xs[0]).toBeCloseTo(m, 3);
    expect(xs[1]).toBeCloseTo(2 - m, 3);
    expect(pieza.desde[1]).toBeCloseTo(1.6, 3);
  });
  it('si ya hay una horizontal ahí, o del otro lado no hay columna, no la pone y dice por qué', () => {
    const otra = { ...faja, id: 'x', desde: [m, 1.6, zA], hasta: [2 - m, 1.6, zA] };
    expect(horizontalEnVanoDeAlLado(faja, 1, [...piezas, otra], paredes, CATALOGO_INICIAL)).toEqual({ motivo: 'ya hay una horizontal ahí' });
    expect(horizontalEnVanoDeAlLado(faja, 1, [col('c1', -2), faja], paredes, CATALOGO_INICIAL)).toEqual({ motivo: 'no termina contra una columna de ese lado' });
  });
  it('una pieza que no es horizontal, no', () => {
    expect(horizontalEnVanoDeAlLado(col('c2', 0), 1, piezas, paredes, CATALOGO_INICIAL)).toEqual({ motivo: 'solo para piezas horizontales' });
  });
});
