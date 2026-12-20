// v1.185 (Leandro: "la columna del entrepiso no hace contacto con la viga de cierre"): las piezas paradas que quedan por
// poco debajo de la acostada que las tendría que sostener, aunque de costado toquen otra cosa.
import { describe, it, expect } from 'vitest';
import { noLleganPorPoco, opcionesParaPegar } from './puntasSueltas.js';
import { pieza } from './segmentos.js';
import { CATALOGO_INICIAL as CAT } from './presupuesto.js';
import { medidaAlto } from './uniones.js';

const viga = pieza('viga', 'viga-cierre', ['piso2'], [0.7, 2.835, -2.2], [0.7, 2.835, 2.2]); // cara de abajo a 2,795
const caraAbajo = () => 2.835 - medidaAlto(viga, CAT) / 2; // v1.185.2: desde abajo cuenta el alto
const zanca = pieza('zanca', 'zanca', ['escalera'], [-2.5, 0.49, -1.07], [0.66, 2.74, -1.07]); // la toca de costado arriba

describe('noLleganPorPoco', () => {
  it('la columna 4,5 cm debajo de la viga sale, aunque toque la zanca de costado', () => {
    const col = pieza('col:70,0', 'columna-entrepiso', ['entrepiso'], [0.7, -0.05, -1.05], [0.7, 2.75, -1.05]);
    const casi = noLleganPorPoco([viga, zanca, col], CAT);
    expect(casi).toHaveLength(1);
    expect(casi[0]).toMatchObject({ extremo: 'hasta', casi: true });
    expect(casi[0].falta).toBeCloseTo(caraAbajo() - 2.75, 3);
    expect(casi[0].arreglo.con.id).toBe('viga');
  });
  it('la que ya toca (o le faltan menos de 5 mm) no sale; ni la que está a más de 12 cm', () => {
    const toca = pieza('a', 'columna', ['A'], [0.7, 0.5, -1.05], [0.7, caraAbajo() - 0.003, -1.05]);
    const lejos = pieza('b', 'columna', ['A'], [0.7, 0.5, 1.05], [0.7, 2.6, 1.05]);
    expect(noLleganPorPoco([viga, toca, lejos], CAT)).toHaveLength(0);
  });
  it('con medida real, "Pegar" la corre entera (no la alarga)', () => {
    const col = { ...pieza('col:70,0', 'columna-entrepiso', ['entrepiso'], [0.7, -0.05, -1.05], [0.7, 2.75, -1.05]), medidaReal: true };
    const [x] = noLleganPorPoco([viga, col], CAT);
    const [ed] = opcionesParaPegar(x, { moverY: -0.5, recorteFin: -0.145 }, CAT);
    expect(ed.moverY).toBeCloseTo(-0.5 + caraAbajo() - 2.75, 3);
    expect(ed.recorteFin).toBe(-0.145);
  });
});

describe('v1.185.2: una columna que llega desde abajo a un perfil C acostado', () => {
  it('cuenta el ALTO del perfil (8 cm), no su vista (4 cm): la que ya toca no sale', () => {
    // Faja C 80×40 acostada: eje a 2,835; su cara de abajo, a 2,795 (por el alto). La columna llega justo ahí.
    const faja = { ...pieza('faja', 'horizontal', ['A'], [-2, 2.835, 2.2], [2, 2.835, 2.2]), insumo: 'correa' };
    const col = pieza('agr:33', 'columna', ['A'], [-0.67, 0.495, 2.2], [-0.67, 2.795, 2.2]);
    expect(noLleganPorPoco([faja, col], CAT)).toHaveLength(0);
  });
});
