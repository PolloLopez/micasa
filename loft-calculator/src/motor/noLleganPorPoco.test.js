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

describe('v1.212: una columna que llega desde abajo a una faja de C (va de costado)', () => {
  it('la faja C 80x40 ocupa 4 cm de alto (Leandro, 25/12): su cara de abajo está 2 cm bajo el eje', () => {
    // Faja C 80×40 de costado: eje a 2,835; su cara de abajo, a 2,815. La columna que llega ahí ya toca.
    const faja = { ...pieza('faja', 'horizontal', ['A'], [-2, 2.835, 2.2], [2, 2.835, 2.2]), insumo: 'correa' };
    const toca = pieza('agr:33', 'columna', ['A'], [-0.67, 0.495, 2.2], [-0.67, 2.815, 2.2]);
    expect(noLleganPorPoco([faja, toca], CAT)).toHaveLength(0);
    // La que termina 2 cm más abajo (donde tocaba con la cuenta vieja de 8 cm) no llega.
    const corta = pieza('agr:34', 'columna', ['A'], [-0.67, 0.495, 2.2], [-0.67, 2.795, 2.2]);
    const [x] = noLleganPorPoco([faja, corta], CAT);
    expect(x.falta).toBeCloseTo(0.02, 3);
  });
  it('v1.212: la columna de esquina que termina al ras de la solera de al lado no "le falta" al borde de arriba', () => {
    const solera = { ...pieza('solera:A', 'solera', ['A'], [-3.655, 4.97, 2.2], [3.655, 4.97, 2.2]), insumo: 'columna' };
    const borde = { ...pieza('correa-techo:-50', 'correa-techo', ['techo'], [-3.7, 5.135, 2.2], [3.7, 5.135, 2.2]), insumo: 'correaTecho' };
    const col = pieza('col:370,220', 'columna', ['A', 'B'], [3.7, 0.495, 2.2], [3.7, 4.97 + medidaAlto(solera, CAT) / 2, 2.2]);
    expect(noLleganPorPoco([solera, borde, col], CAT)).toHaveLength(0);
    // Sin la solera al lado, sí le falta.
    expect(noLleganPorPoco([borde, col], CAT)).toHaveLength(1);
  });
});

describe('v1.216: la columna que termina debajo de una solera inclinada', () => {
  it('está soldada ahí: la cara de abajo de la solera, a la altura de la columna', () => {
    // Solera de Calle de 80x80 que baja 38 cm en 5 m; la columna de la esquina del Frente llega a su cara de abajo.
    const solera = { ...pieza('solera:D', 'solera', ['D'], [-3.7, 5.432, -2.24], [-3.7, 5.051, 2.745]), insumo: 'columna' };
    const borde = { ...pieza('correa-techo:-50', 'correa-techo', ['techo'], [-3.7, 5.174, 2.2], [3.7, 5.174, 2.2]), insumo: 'correaTecho' };
    const yEje = 5.432 + (5.051 - 5.432) * (4.44 / 4.985);
    const alto = medidaAlto(solera, CAT);
    const pend = 0.381 / 4.985;
    const col = pieza('col:-370,220', 'columna', ['A', 'D'], [-3.7, 0.495, 2.2], [-3.7, yEje - (alto / 2) * Math.sqrt(1 + pend * pend), 2.2]);
    expect(noLleganPorPoco([solera, borde, col], CAT)).toHaveLength(0);
  });
});
