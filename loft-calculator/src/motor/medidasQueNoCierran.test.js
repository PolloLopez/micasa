import { describe, it, expect } from 'vitest';
import { medidasQueNoCierran } from './medidasQueNoCierran.js';

const p = (id, tipo, y) => ({ id, tipo, desde: [0, y, 0], hasta: [4, y, 0] });

describe('medidas que no cierran (v1.200)', () => {
  it('una verificada que se corrió después, y una de referencia corrida a mano', () => {
    const piezas = [p('agr:7', 'solera', 0.47), p('solera:A', 'solera', 5.0), p('viga-techo:370', 'viga-techo', 5.3), p('col:1', 'columna', 2), p('correa-techo:100', 'correa-techo', 5.4)];
    const params = {
      avancePiezas: { 'solera:A': { verificada: true, donde: { desde: [0, 5.16, 0], hasta: [4, 5.16, 0] } },
        'col:1': { verificada: true, donde: { desde: [0, 2.005, 0], hasta: [4, 2.005, 0] } } }, // 5 mm: no cuenta
      piezasEditadas: { 'viga-techo:370': { moverY: 0.1 }, 'col:1': { moverY: 0.3 }, 'correa-techo:100': { moverY: 0.004 }, 'agr:7': { moverY: -5 } },
    };
    const r = medidasQueNoCierran(piezas, params);
    expect(r.map((x) => [x.tipo, x.id, x.dy])).toEqual([['movida', 'solera:A', -0.16], ['corrida', 'viga-techo:370', 0.1]]);
  });
  it('sin marcas ni ediciones, nada', () => {
    expect(medidasQueNoCierran([p('solera:A', 'solera', 5)], {})).toEqual([]);
  });
});
