// v1.181.1: una faja sacada sigue sacada aunque una abertura la parta en pedazos (horiz:C:3 → horiz:C:3:1, :2).
import { describe, it, expect } from 'vitest';
import { ancestrosNumericos, generarEstructura, listarPiezas } from './estructura.js';
import { CATALOGO_INICIAL } from './presupuesto.js';
import { PARAMS_INICIALES as P, ABERTURAS_INICIALES } from './parametrosIniciales.js';

describe('pedazos de una pieza sacada (v1.181.1)', () => {
  it('ancestrosNumericos: saca los ":número" del final (y el tramo "~n")', () => {
    expect(ancestrosNumericos('horiz:C:3:2~1')).toEqual(['horiz:C:3', 'horiz:C']);
    expect(ancestrosNumericos('jabu:C:299:270:abajo:p2')).toEqual([]);
    expect(ancestrosNumericos('col:70,220')).toEqual([]);
  });
  it('una faja que una ventana parte en pedazos: sacando la faja entera no queda ningún pedazo', () => {
    const piezas = listarPiezas(generarEstructura(P, ABERTURAS_INICIALES, CATALOGO_INICIAL));
    const partida = piezas.find((p) => /^horiz:[ABCD]:\d+:\d+$/.test(p.id.split('~')[0]));
    expect(partida).toBeTruthy();
    const faja = partida.id.split('~')[0].replace(/:\d+$/, '');
    const sin = listarPiezas(generarEstructura({ ...P, piezasEliminadas: [faja] }, ABERTURAS_INICIALES, CATALOGO_INICIAL));
    expect(sin.some((p) => p.id.startsWith(`${faja}:`) || p.id === faja)).toBe(false);
    // las otras fajas siguen
    expect(sin.filter((p) => p.tipo === 'horizontal').length).toBeGreaterThan(0);
  });
});
