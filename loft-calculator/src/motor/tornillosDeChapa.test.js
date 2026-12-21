// v1.186.2 (Leandro: "¿los tornillos los está calculando poniendo una fila por perfil / caño estructural? Distancia
// mínima y máxima entre 1 m y 1,25 m").
import { describe, it, expect } from 'vitest';
import { tornillosDeChapa, SEPARACION_APOYOS } from './tornillosDeChapa.js';
import { generarEstructura, listarPiezas } from './estructura.js';
import { PARAMS_INICIALES as P, ABERTURAS_INICIALES } from './parametrosIniciales.js';
import { CATALOGO_INICIAL } from './presupuesto.js';
import { filasDeTornillos, HORIZONTALES } from './panelesAtornillados.js';

describe('tornillos de la chapa', () => {
  const e = generarEstructura(P, ABERTURAS_INICIALES, CATALOGO_INICIAL);
  const piezas = listarPiezas(e);
  it('una fila por cada perfil acostado que cruza la chapa, con los tornillos por metro', () => {
    const r = tornillosDeChapa(e, piezas, 4);
    const pared = e.paredes[0];
    const filas = filasDeTornillos(piezas, pared, new Set([...HORIZONTALES, 'borde-techo', 'correa-techo']));
    expect(r.paredes[0].filas).toBe(filas.length);
    const esperado = filas.reduce((a, f) => a + Math.max(2, Math.round((f.hasta - f.desde) * 4) + 1), 0);
    expect(r.paredes[0].tornillos).toBe(esperado);
    // Con el doble por metro, casi el doble.
    expect(tornillosDeChapa(e, piezas, 8).total).toBeGreaterThan(r.total * 1.7);
  });
  it('el techo: una fila por correa o borde acostado', () => {
    const r = tornillosDeChapa(e, piezas, 4);
    expect(r.techo.filas).toBe([...e.techo.correas, ...e.techo.bordes].filter((p) => Math.abs(p.hasta[1] - p.desde[1]) < 0.02).length);
    expect(r.total).toBe(r.paredes.reduce((a, p) => a + p.tornillos, 0) + r.techo.tornillos);
  });
  it('las distancias entre apoyos se marcan fuera de 1 a 1,25 m', () => {
    const r = tornillosDeChapa(e, piezas, 4);
    [...r.paredes.flatMap((p) => p.tramos), ...r.techo.tramos].forEach((t) => {
      if (t.distancia > SEPARACION_APOYOS.max + 0.005) expect(t.estado).toBe('lejos');
      else if (t.distancia < SEPARACION_APOYOS.min - 0.005) expect(t.estado).toBe('cerca');
      else expect(t.estado).toBe('ok');
    });
    expect(r.lejos + r.cerca).toBe([...r.paredes.flatMap((p) => p.tramos), ...r.techo.tramos].filter((t) => t.estado !== 'ok').length);
  });
  it('va en la estructura y en el presupuesto (base "tornillos de la chapa")', () => {
    expect(e.tornillosChapa.total).toBeGreaterThan(0);
  });
});
