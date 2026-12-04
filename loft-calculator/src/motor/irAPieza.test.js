// Tests v1.115: ir a una pieza y recorrer la pared. Correr con: npm test
import { describe, it, expect } from 'vitest';
import { generarEstructura, listarPiezas, NOMBRE_TIPO_PIEZA } from './estructura.js';
import { PARAMS_INICIALES as P, ABERTURAS_INICIALES } from './parametrosIniciales.js';
import { CATALOGO_INICIAL } from './presupuesto.js';
import { buscarPiezas, recorridoDeLaPared } from './irAPieza.js';
import { zonaDePieza } from './armado.js';

const piezas = listarPiezas(generarEstructura(P, ABERTURAS_INICIALES, CATALOGO_INICIAL));
const texto = (p) => `${NOMBRE_TIPO_PIEZA[p.tipo]} ${p.largo.toFixed(2)}`;

describe('v1.115: ir a pieza', () => {
  it('busca por tipo y medida (con coma), y por id', () => {
    const r = buscarPiezas(piezas, 'columna 4,90', texto);
    expect(r.length).toBeGreaterThan(0);
    r.forEach((p) => expect(p.tipo).toBe('columna'));
    expect(buscarPiezas(piezas, 'horiz:A:1:1', texto)[0].id).toBe('horiz:A:1:1');
    expect(buscarPiezas(piezas, '', texto)).toEqual([]);
    expect(buscarPiezas(piezas, 'columna', texto, 3)).toHaveLength(3);
  });
  it('recorre la pared: todas de la misma zona, la elegida adentro, y el orden va a lo largo de la pared', () => {
    const faja = piezas.find((p) => p.id === 'horiz:A:1:1');
    const r = recorridoDeLaPared(faja, piezas);
    expect(r.indice).toBeGreaterThanOrEqual(0);
    expect(r.ids.length).toBeGreaterThan(5);
    const deLaLista = r.ids.map((id) => piezas.find((p) => p.id === id));
    deLaLista.forEach((p) => expect(zonaDePieza(p)).toBe(zonaDePieza(faja)));
    const x = deLaLista.map((p) => Math.round(((p.desde[0] + p.hasta[0]) / 2) * 100));
    expect(x).toEqual([...x].sort((a, b) => a - b));
  });
});
