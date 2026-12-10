// Tests v1.165: las sugerencias de firmeza en palabras (qué agrega, dónde y qué molesta). Correr con: npm test
import { describe, it, expect } from 'vitest';
import { describirTraba, trabasNuevas, refuerzoEnPalabras, vanosDeLaPlanta, lugarEnLaPared } from './refuerzosEnPalabras.js';

// Una pared Calle (D) de 4,40 m como la de Leandro: va de (-3,7; z -2,2) a (-3,7; z 2,2), elevación 0,45.
const params = { largo: 7.4, ancho: 4.4, elevacion: 0.45 };
const pared = { lado: 'D', largo: 4.4, esquinasEstructura: [[-3.7, 0.45, -2.2], [-3.7, 0.45, 2.2]],
  huecosEstructura: [{ desde: 1.03, hasta: 4.03, abajo: 3.06, arriba: 3.56 }] };
const col = (id, z, y2 = 5.3) => ({ id, tipo: 'columna', grupos: ['D'], desde: [-3.7, 0.45, z], hasta: [-3.7, y2, z] });
const jab = { id: 'jab:D:1', tipo: 'jabalcon', grupos: ['D'], largo: 0.62, desde: [-3.7, 2.65, -2.16], hasta: [-3.7, 3.09, -1.72] };

describe('v1.165: qué agrega y dónde', () => {
  it('el lugar sobre la pared: desde la esquina izquierda (vista desde afuera) y la altura desde el borde', () => {
    const l = lugarEnLaPared(jab, 'D', params, pared);
    expect(l.s1).toBeCloseTo(0.04, 3);
    expect(l.s2).toBeCloseTo(0.48, 3);
    expect(l.y1).toBeCloseTo(2.2, 3);
    expect(describirTraba(jab, 'D', params, pared)).toBe('Jabalcón (diagonal corta) de 0,62 m · de 0,04 a 0,48 m de la esquina izquierda · de 2,20 a 2,64 m de alto');
  });
  it('lo nuevo de esa pared (no lo que ya estaba ni lo de otra pared)', () => {
    const otra = { ...jab, id: 'jab:A:1', grupos: ['A'] };
    expect(trabasNuevas([col('c1', -2.2)], [col('c1', -2.2), jab, otra], 'D').map((p) => p.id)).toEqual(['jab:D:1']);
  });
  it('si choca: contra qué abertura', () => {
    const diag = { id: 'diag:D', tipo: 'diagonal', grupos: ['D'], largo: 4.9, desde: [-3.7, 0.45, 0], hasta: [-3.7, 4.85, 2.2] };
    const r = refuerzoEnPalabras([], [diag], 'D', params, {}, { cortadas: [{ id: 'diag:D', hueco: pared.huecosEstructura[0] }] }, pared);
    expect(r.agrega).toHaveLength(1);
    expect(r.choques[0]).toMatch(/pasa por la abertura de 1,03 a 4,03 m/);
  });
});

describe('v1.165: la planta floja, vano por vano', () => {
  const planta = { desde: 2.75, hasta: 5.29 };
  it('sin columnas en el medio y con una ventana larga: dónde queda libre y qué vertical hace falta', () => {
    const v = vanosDeLaPlanta([col('c1', -2.2), col('c2', 2.2)], pared, 'D', params, planta);
    expect(v).toHaveLength(1);
    expect(v[0].estado).toBe('abertura');
    expect(v[0].texto).toMatch(/no tiene columnas en el medio/);
    expect(v[0].texto).toMatch(/de 0,00 a 1,03 m está libre: con una vertical en 1,03 m \(al lado/);
    expect(v[0].texto).toMatch(/arriba de la abertura quedan 1,28 m de alto/);
  });
  it('con una columna en el medio: el vano libre dice que entra una diagonal; el que ya tiene, que está trabado', () => {
    const sinVentana = { ...pared, huecosEstructura: [] };
    const v = vanosDeLaPlanta([col('c1', -2.2), col('c2', 2.2), col('c3', 0), jab], sinVentana, 'D', params, planta);
    expect(v.map((x) => x.estado)).toEqual(['trabado', 'libre']);
    expect(v[1].texto).toMatch(/libre: entra una diagonal/);
  });
  it('entre dos aberturas: una vertical a cada lado', () => {
    const dos = { ...pared, huecosEstructura: [{ desde: 0.1, hasta: 1.66, abajo: 2.4, arriba: 3.4 }, { desde: 3.4, hasta: 4.0, abajo: 2.4, arriba: 3.4 }] };
    const v = vanosDeLaPlanta([col('c1', -2.2), col('c2', 2.2)], dos, 'D', params, planta);
    expect(v[0].texto).toMatch(/de 1,66 a 3,40 m está libre: con dos verticales en 1,66 y 3,40 m/);
  });
  it('si ya hay una vertical de alto completo al lado de la abertura, no la pide', () => {
    const montante = { id: 'agr:50', tipo: 'montante', grupos: ['D'], desde: [-3.7, 2.7, -1.17], hasta: [-3.7, 5.3, -1.17] }; // en s = 1,03
    const v = vanosDeLaPlanta([col('c1', -2.2), col('c2', 2.2), montante], pared, 'D', params, planta);
    expect(v[0].texto).toMatch(/de 0,00 a 1,03 m está libre y ya tiene sus verticales/);
  });
});
