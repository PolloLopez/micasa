// v1.185 (Leandro: "agregué jabalcones a mano y no realiza el corte en el ángulo correspondiente"): un jabalcón hecho
// tocando dos puntos sigue cortado en ángulo después de recortarlo, moverlo o cargarle la medida real.
import { describe, it, expect } from 'vitest';
import { jabalconEntrePuntos } from './fijarJabalcones.js';
import { aplicarEdicion } from './edicionPiezas.js';
import { pieza } from './segmentos.js';

const columna = pieza('col', 'columna', ['A'], [0, 0, 0], [0, 3, 0]);
const viga = pieza('viga', 'solera', ['A'], [-2, 2.5, 0], [2, 2.5, 0]);
const nuevo = () => jabalconEntrePuntos({ punto: [0, 2.2, 0], pieza: columna }, { punto: [0.35, 2.5, 0], pieza: viga });
const mismoPunto = (a, b) => Math.hypot(...a.map((v, i) => v - b[i])) < 1e-4;

describe('jabalcón a mano editado', () => {
  it('al nacer tiene sus dos caras y los grados', () => {
    const j = { ...nuevo(), ...pieza('agr:1', 'jabalcon', ['A'], nuevo().desde, nuevo().hasta) };
    expect(j.puntas).toHaveLength(2);
    expect(j.cortes.texto).toMatch(/cortes a \d+° \(columna\) y \d+° \(viga\)/);
  });
  it('recortado: cada cara se corre con su punta (el 3D lo sigue dibujando en ángulo)', () => {
    const n = nuevo();
    const j = { ...n, ...pieza('agr:1', 'jabalcon', ['A'], n.desde, n.hasta) };
    const ed = aplicarEdicion(j, { recorteInicio: 0.03, recorteFin: 0.02 });
    expect(mismoPunto(ed.puntas[0].eje, ed.desde)).toBe(true);
    expect(mismoPunto(ed.puntas[1].eje, ed.hasta)).toBe(true);
    // El ángulo no cambia (la barra es la misma, más corta) y el lado largo se achica.
    expect(ed.cortes.texto).toBe(j.cortes.texto);
    expect(ed.ladoLargo).toBeLessThan(j.ladoLargo);
  });
  it('movido: las caras se mueven con él', () => {
    const n = nuevo();
    const j = { ...n, ...pieza('agr:1', 'jabalcon', ['A'], n.desde, n.hasta) };
    const ed = aplicarEdicion(j, { moverY: -0.1 });
    expect(ed.puntas[0].punto[1]).toBeCloseTo(j.puntas[0].punto[1] - 0.1, 4);
    expect(mismoPunto(ed.puntas[1].eje, ed.hasta)).toBe(true);
    expect(ed.ladoLargo).toBeCloseTo(j.ladoLargo, 3);
  });
});
