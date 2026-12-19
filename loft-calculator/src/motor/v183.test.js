// v1.183: tope de escalera ubicado desde el borde de piso (cara de adentro / afuera), obra civil "ya hecha".
import { describe, it, expect } from 'vitest';
import { paralelasCercanas, medidaDesdePerfil, corrimientoDesdePerfil } from './ubicarDesdePerfil.js';
import { cuentasDeObraCivil } from './obraCivil.js';
import { INSUMO_DE_TIPO } from './piezasAgregadas.js';
import { NOMBRE_TIPO_PIEZA } from './estructura.js';

// Catálogo mínimo: borde de piso en caño 80×80 y el ángulo (apoyo de escalón) de 40 mm.
const catalogo = [
  { id: 'p80', categoria: 'hierro', tipo: 'cuadrado', a: 80 },
  { id: 'ang40', categoria: 'hierro', tipo: 'angulo', a: 40, b: 40 },
  { id: 'bordePiso', perfilId: 'p80' },
  { id: 'apoyoEscalon', perfilId: 'ang40' },
];
// Borde de piso a lo largo de x en z = 0; el tope paralelo, 0,5 m adentro (z = 0,5), a la misma altura.
const borde = { id: 'marco:A', tipo: 'marco-piso', desde: [0, 0.5, 0], hasta: [4, 0.5, 0] };
const tope = { id: 'agr:9', tipo: 'tope-escalera', insumo: 'apoyoEscalon', desde: [1, 0.5, 0.5], hasta: [2, 0.5, 0.5] };

describe('ubicar desde un perfil paralelo', () => {
  it('encuentra el borde de piso y da las medidas desde adentro, afuera y eje', () => {
    const [ref] = paralelasCercanas(tope, [borde, tope], catalogo);
    expect(ref.otra.id).toBe('marco:A');
    expect(ref.distancia).toBeCloseTo(0.5);
    // Eje a eje 0,50; a la cara cercana del ángulo (−0,02) = 0,48; desde la cara de adentro del caño (−0,04) = 0,44.
    expect(medidaDesdePerfil(ref, 'eje')).toBeCloseTo(0.5);
    expect(medidaDesdePerfil(ref, 'adentro')).toBeCloseTo(0.44);
    expect(medidaDesdePerfil(ref, 'afuera')).toBeCloseTo(0.52);
  });

  it('escribir 0,60 desde la cara de afuera corre la pieza 8 cm alejándola del borde', () => {
    const [ref] = paralelasCercanas(tope, [borde, tope], catalogo);
    const [dx, dy, dz] = corrimientoDesdePerfil(ref, 'afuera', 0.6);
    expect(dx).toBeCloseTo(0);
    expect(dy).toBeCloseTo(0);
    expect(dz).toBeCloseTo(0.08);
  });

  it('no toma perfiles que no son paralelos', () => {
    const cruzada = { id: 'piso:1', tipo: 'piso', desde: [1.5, 0.5, 0], hasta: [1.5, 0.5, 3] };
    expect(paralelasCercanas(tope, [cruzada, tope], catalogo)).toEqual([]);
  });

  it('el tope de escalera es un tipo con su nombre y va al renglón de apoyos de escalón', () => {
    expect(NOMBRE_TIPO_PIEZA['tope-escalera']).toMatch(/Tope de escalera/);
    expect(INSUMO_DE_TIPO['tope-escalera']).toBe('apoyoEscalon');
  });
});

describe('obra civil ya hecha', () => {
  const params = (hecho) => ({
    terreno: { activo: true, frente: 10, fondo: 30, elementos: [
      { id: 1, tipo: 'pozo', diametro: 1.2, hecho },
      { id: 3, tipo: 'camara', ancho: 0.6, largo: 0.6 },
    ] },
  });
  it('el pozo hecho sigue en las partes, pero no suma ladrillos', () => {
    const sinHacer = cuentasDeObraCivil(params(false));
    const hecho = cuentasDeObraCivil(params(true));
    expect(hecho.partes.map((p) => p.clave)).toEqual(sinHacer.partes.map((p) => p.clave));
    expect(hecho.partes.find((p) => p.clave === 'pozo:1').hecho).toBe(true);
    const camara = hecho.partes.find((p) => p.clave === 'camara:3');
    expect(hecho.total.ladrilloComun).toBeCloseTo(camara.ladrilloComun);
    expect(sinHacer.total.ladrilloComun).toBeGreaterThan(hecho.total.ladrilloComun);
  });
});
