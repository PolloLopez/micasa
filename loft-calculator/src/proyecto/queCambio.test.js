import { describe, it, expect } from 'vitest';
import { cambiosDelHistorial } from './queCambio.js';

describe('qué cambió (v1.203)', () => {
  it('dice el lugar y el antes y después, del más nuevo al más viejo', () => {
    const foto = (sentido, altura = 4.68) => ({ params: { altura, paredes: { C: { sentidoPanel: sentido } } }, aberturas: [], catalogo: [] });
    const r = cambiosDelHistorial([foto('izqDer'), foto('derIzq'), foto('derIzq', 4.52)]);
    expect(r.map((p) => p.cambios.map((c) => `${c.donde}: ${c.antes} → ${c.ahora}`))).toEqual([
      ['Altura: 4.68 → 4.52'],
      ['Paredes · C · Se monta: de izquierda a derecha → de derecha a izquierda'],
    ]);
  });
  it('las piezas editadas, por cuántas', () => {
    const a = { params: { piezasEditadas: { x: { moverY: 0 } } }, aberturas: [], catalogo: [] };
    const b = { params: { piezasEditadas: { x: { moverY: 0.1 }, y: { moverY: 1 } } }, aberturas: [], catalogo: [] };
    expect(cambiosDelHistorial([a, b])[0].cambios[0]).toMatchObject({ donde: 'Piezas editadas a mano', ahora: '2 (x, y)' });
  });
});
