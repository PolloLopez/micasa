// v1.185 (Leandro: "que las correas de techo empiecen desde la parte más alta hasta la más baja").
import { describe, it, expect } from 'vitest';
import { correasDelMedio } from './estructura.js';
import { luzTecho } from './geometria.js';
import { PARAMS_INICIALES as P } from './parametrosIniciales.js';

describe('correas repartidas desde la pared alta', () => {
  const params = { ...P, separacionCorreasTecho: 1, cantidades: {}, correasTechoA: [] };
  const factor = Math.sqrt(1 + (params.pendienteTecho / 100) ** 2);
  const L = luzTecho(params) * factor; // sobre la viga
  it('por defecto, desde la baja: la primera a una separación de la pared baja', () => {
    const d = correasDelMedio(params);
    expect(d[0]).toBeCloseTo(1, 2);
  });
  it('desde la alta: la última a una separación de la pared alta (lo que sobra, abajo)', () => {
    const d = correasDelMedio({ ...params, correasTechoDesde: 'alto' });
    expect(L - d[d.length - 1]).toBeCloseTo(1, 2);
    expect(d).toEqual([...d].sort((a, b) => a - b));
    expect(d.length).toBe(correasDelMedio(params).length);
  });
});
