// v1.185 (Leandro: "la medida real es 3,32 del tope a la columna del entrepiso; en la app no lo puedo modificar").
import { describe, it, expect } from 'vitest';
import { paralelasCercanas, medidaDesdePerfil, corrimientoDesdePerfil } from './ubicarDesdePerfil.js';
import { pieza } from './segmentos.js';
import { CATALOGO_INICIAL as CAT } from './presupuesto.js';
import { medidaVista } from './uniones.js';

const tope = pieza('agr:56', 'tope-escalera', ['piso'], [-2.73, 0.47, -2.2], [-2.73, 0.47, -1.45]);
const col = pieza('col:70,0', 'columna-entrepiso', ['entrepiso'], [0.7, 0, -1.05], [0.7, 2.79, -1.05]);

describe('medir entre el tope y una columna', () => {
  it('el tope se mide desde la columna aunque no la tenga enfrente (en planta, a lo largo de su normal)', () => {
    const ref = paralelasCercanas(tope, [tope, col], CAT).find((r) => r.otra.id === 'col:70,0');
    expect(ref?.columna).toBe(true);
    const esperado = (0.7 - medidaVista(col, CAT) / 2) - (-2.73 + medidaVista(tope, CAT) / 2);
    expect(medidaDesdePerfil(ref, 'adentro', 'cerca')).toBeCloseTo(esperado, 3);
    // Con la medida real (3,32) se corre el tope hacia Calle (−x) lo que sobra.
    const [dx, dy, dz] = corrimientoDesdePerfil(ref, 'adentro', 3.32, 'cerca');
    expect(dx).toBeCloseTo(-(3.32 - esperado), 3);
    expect(dy).toBe(0); expect(dz).toBeCloseTo(0, 6);
  });
  it('y la columna se mide desde el tope (a más de 3 m)', () => {
    const ref = paralelasCercanas(col, [tope, col], CAT).find((r) => r.otra.id === 'agr:56');
    expect(ref).toBeTruthy();
    expect(medidaDesdePerfil(ref, 'adentro', 'cerca')).toBeGreaterThan(3);
  });
  it('una columna que no llega a la altura de la pieza no sirve', () => {
    const alta = pieza('col:alta', 'columna', ['A'], [0.7, 2.9, -1.05], [0.7, 5, -1.05]);
    expect(paralelasCercanas(tope, [tope, alta], CAT).some((r) => r.otra.id === 'col:alta')).toBe(false);
  });
});
