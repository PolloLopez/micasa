// v1.183.1: correr el pie de la escalera cambia la pisada (la alzada no) y los apoyos de escalón se vuelven a ubicar.
import { describe, it, expect } from 'vitest';
import { arranqueEnPlanta, distanciasDelPie, pisadaParaElPie } from './pieDeEscalera.js';

// Casa de 8 × 4 (paredes en x = ±4, z = ±2); la escalera baja hacia D (x negativo), su primer escalón centrado en x = −2.
const lados = {
  A: { p1: [-4, 2], direccion: [1, 0] }, B: { p1: [4, 2], direccion: [0, -1] },
  C: { p1: [4, -2], direccion: [-1, 0] }, D: { p1: [-4, -2], direccion: [0, 1] },
};
const escalera = { escalones: [{ id: 'esc-escalon:1', centro: [-2, 0.2, -1], direccion: [-1, 0], huella: 0.24 }] };

describe('pie de la escalera', () => {
  it('el arranque es la nariz del primer escalón (media pisada más allá de su centro)', () => {
    expect(arranqueEnPlanta(escalera).punto).toEqual([-2.12, -1]);
  });
  it('mide desde la cara interior y exterior de los bordes de las paredes de enfrente y de atrás', () => {
    const [d, b] = distanciasDelPie(arranqueEnPlanta(escalera), lados, 0.04);
    expect(d.lado).toBe('D');
    expect(d.interior).toBeCloseTo(4 - 2.12 - 0.04);
    expect(d.exterior).toBeCloseTo(4 - 2.12 + 0.04);
    expect(b.lado).toBe('B');
  });
  it('acercar el pie 10 cm a D con 14 alzadas alarga cada pisada 10 / 13 cm', () => {
    const a = arranqueEnPlanta(escalera);
    const [d] = distanciasDelPie(a, lados, 0.04);
    expect(pisadaParaElPie(d, 'interior', d.interior - 0.1, a.direccion, 0.24, 14)).toBeCloseTo(0.24 + 0.1 / 13, 4);
    // Desde B (atrás): alejarse de B también es alargar.
    const b = distanciasDelPie(a, lados, 0.04)[1];
    expect(pisadaParaElPie(b, 'exterior', b.exterior + 0.1, a.direccion, 0.24, 14)).toBeCloseTo(0.24 + 0.1 / 13, 4);
  });
});

import { generarEstructura } from './estructura.js';
import { CATALOGO_INICIAL } from './presupuesto.js';
import { PARAMS_INICIALES as P, ABERTURAS_INICIALES } from './parametrosIniciales.js';

describe('v1.183.1: piso flotante a futuro', () => {
  it('sube los dos pisos terminados lo mismo: la altura a salvar no cambia, el arranque sube 8 mm', () => {
    const sin = generarEstructura(P, ABERTURAS_INICIALES, CATALOGO_INICIAL).escalera.resumen;
    const con = generarEstructura({ ...P, escalera: { ...P.escalera, pisoFlotante: 0.008 } }, ABERTURAS_INICIALES, CATALOGO_INICIAL).escalera.resumen;
    expect(con.alturaTotal).toBeCloseTo(sin.alturaTotal, 6);
    expect(con.pisoAbajo - sin.pisoAbajo).toBeCloseTo(0.008, 6);
  });
});
