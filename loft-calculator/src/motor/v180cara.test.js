// v1.180: estirar (o acortar) una punta hasta la cara del perfil de enfrente, y las medidas de control.
import { describe, it, expect } from 'vitest';
import { caraDeEnfrente, medidasDeControl } from './caraDeEnfrente.js';
import { CATALOGO_INICIAL } from './presupuesto.js';
import { resolverCatalogo } from './perfiles.js';
import { medidaVista } from './uniones.js';

const cat = resolverCatalogo(CATALOGO_INICIAL);
// Dos columnas a 2 m (ejes en x = 0 y x = 2) y un horizontal entre ellas, a 1 m de alto.
const col = (id, x) => ({ id, tipo: 'columna', grupos: ['A'], desde: [x, 0, 0], hasta: [x, 3, 0] });
const c1 = col('c1', 0);
const c2 = col('c2', 2);
const medio = medidaVista(c1, cat) / 2;
const horiz = (x0, x1) => ({ id: 'h', tipo: 'horizontal', grupos: ['A'], desde: [x0, 1, 0], hasta: [x1, 1, 0] });

describe('hasta la cara de enfrente (v1.180)', () => {
  it('una punta corta se estira justo hasta la cara de la columna', () => {
    const h = horiz(0.5, 1.5);
    const c = caraDeEnfrente(h, 'hasta', [c1, c2, h], cat);
    expect(c.otra.id).toBe('c2');
    expect(c.delta).toBeCloseTo(2 - medio - 1.5, 4);
    const d = caraDeEnfrente(h, 'desde', [c1, c2, h], cat);
    expect(d.otra.id).toBe('c1');
    expect(d.delta).toBeCloseTo(0.5 - medio, 4);
  });
  it('una punta que pasó la cara (metida en la columna) se acorta', () => {
    const h = horiz(medio, 2); // la punta "hasta" llega al eje de c2
    const c = caraDeEnfrente(h, 'hasta', [c1, c2, h], cat);
    expect(c.delta).toBeCloseTo(-medio, 4);
  });
  it('con luz para soldar, queda esa luz antes de la cara', () => {
    const h = horiz(0.5, 1.5);
    expect(caraDeEnfrente(h, 'hasta', [c2, h], cat, 0.005).delta).toBeCloseTo(2 - medio - 1.5 - 0.005, 4);
  });
  it('si no hay nada enfrente (o queda muy lejos), nada', () => {
    const h = horiz(0.5, 1.5);
    expect(caraDeEnfrente(h, 'hasta', [h, col('lejos', 5)], cat)).toBeNull();
    // una columna que pasa al costado (corrida 1 m en z) no está enfrente
    expect(caraDeEnfrente(h, 'hasta', [h, { ...c2, desde: [2, 0, 1], hasta: [2, 3, 1] }], cat)).toBeNull();
  });
  it('medidas de control: largo y de cara de afuera a cara de afuera (si toca las dos)', () => {
    const h = horiz(medio, 2 - medio);
    const m = medidasDeControl(h, [c1, c2, h], cat);
    expect(m.largo).toBeCloseTo(2 - 2 * medio, 4);
    expect(m.exterior).toBeCloseTo(2 + 2 * medio, 4);
    expect(medidasDeControl(horiz(0.5, 1.5), [c1, c2], cat).exterior).toBeNull();
  });
});
