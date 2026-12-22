// Tests de "＋ Pieza (2 puntos)" (v1.191). Correr con: npm test
import { describe, it, expect } from 'vitest';
import { piezaEntrePuntos, jabalconEntrePuntos } from './fijarJabalcones.js';
import { dondeDeLaPiezaNueva, PIEZA_NUEVA_INICIAL } from './partesDeObra.js';

// Dos columnas de 80 mm en la pared x = -3,7 (a z = 0 y z = 2,2)
const col = (z) => ({ id: `c${z}`, tipo: 'columna', grupos: ['D'], desde: [-3.7, 0, z], hasta: [-3.7, 3, z] });
const toque = (z, y, x = -3.7) => ({ punto: [x, y, z], pieza: col(z) });

describe('piezaEntrePuntos', () => {
  it('una faja entre dos columnas: de cara a cara, a nivel y con su perfil', () => {
    const p = piezaEntrePuntos(toque(0, 1.6), toque(2.2, 1.63), [], [], () => false, [],
      { tipo: 'horizontal', insumo: 'correa', grupos: ['D'], perfil: 'perfil-16' });
    expect(p.desde[1]).toBe(p.hasta[1]);
    expect(p.hasta[2] - p.desde[2]).toBeCloseTo(2.2 - 0.08, 2);
    expect(p).toMatchObject({ tipo: 'horizontal', grupos: ['D'], insumo: 'correa', perfilPared: 'perfil-16' });
    expect(p.abertura).toBeUndefined();
  });

  it('en el plano de su pared aunque un toque caiga corrido', () => {
    const plano = { p1: [-3.7, -2.2], direccion: [0, 1] };
    const p = piezaEntrePuntos(toque(0, 1.6), toque(2.2, 1.6, -3.62), [], [], () => false, [], { tipo: 'horizontal', insumo: 'correa', grupos: ['D'], planoPared: plano });
    expect(p.hasta[0]).toBeCloseTo(-3.7);
  });

  it('una columna queda a plomo; el jabalcón de siempre sigue igual', () => {
    const viga = { id: 'v', tipo: 'viga-techo', grupos: ['techo'], desde: [-3.7, 3, 0], hasta: [3.7, 3, 0] };
    const piso = { id: 'p', tipo: 'piso', grupos: ['piso'], desde: [-3.7, 0, 0], hasta: [3.7, 0, 0] };
    const c = piezaEntrePuntos({ punto: [1, 0, 0], pieza: piso }, { punto: [1.05, 3, 0], pieza: viga }, [], [], () => false, [], { tipo: 'columna', insumo: 'columna' });
    expect(c.hasta[0]).toBe(c.desde[0]);
    const j1 = jabalconEntrePuntos({ punto: [1, 0, 0], pieza: piso }, { punto: [2, 1, 0], pieza: col(2) });
    const j2 = piezaEntrePuntos({ punto: [1, 0, 0], pieza: piso }, { punto: [2, 1, 0], pieza: col(2) });
    expect(j1).toEqual(j2);
    expect(j1.tipo).toBe('jabalcon');
  });

  it('dónde va, según lo elegido', () => {
    const ab = [{ id: 7, lado: 'B' }];
    expect(dondeDeLaPiezaNueva(PIEZA_NUEVA_INICIAL, ab)).toEqual({ grupos: null });
    expect(dondeDeLaPiezaNueva({ ...PIEZA_NUEVA_INICIAL, lado: 'C' }, ab)).toEqual({ grupos: ['C'] });
    expect(dondeDeLaPiezaNueva({ parte: 'contramarco', tipo: 'jamba', abertura: 7 }, ab)).toEqual({ grupos: ['B'], abertura: 7 });
    expect(dondeDeLaPiezaNueva({ parte: 'techo', tipo: 'correa-techo' }, ab)).toEqual({ grupos: ['techo'] });
  });
});
