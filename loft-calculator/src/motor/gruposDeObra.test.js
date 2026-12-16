// Tests v1.149: elegir por grupo (pared, piso, techo…), plomo y nivel por filas. Correr con: npm test
import { describe, it, expect } from 'vitest';
import { planosDeParedes, paredesDePieza, piezasDelGrupo, cuantasPorGrupo, claseDePieza, aplomar, filasDeNivel,
  nivelarPorFilas, alinearTodo, grupoParaListar } from './gruposDeObra.js';
import { CATALOGO_INICIAL } from './presupuesto.js';
import { caraDeArriba } from './alinear.js';

// Una obra chica como la de Leandro: Frente (A) en z = 2,2, Patio´ (B) en x = 3,7, Calle (C) en z = -2,2, Vecino (D) en x = -3,7.
const col = (id, x, z, grupos) => ({ id, tipo: 'columna', grupos, desde: [x, 0.45, z], hasta: [x, 3, z] });
const hor = (id, grupos, desde, hasta) => ({ id, tipo: 'horizontal', insumo: 'correa', grupos, desde, hasta, ...(id.startsWith('agr:') ? { agregada: true } : {}) });
const piezas = [
  col('col:-370,220', -3.7, 2.2, ['A', 'D']), col('col:370,220', 3.7, 2.2, ['A', 'B']), col('col:70,220', 0.7, 2.2, ['A']),
  col('col:370,-220', 3.7, -2.2, ['B', 'C']), col('col:-370,-220', -3.7, -2.2, ['C', 'D']),
  hor('horiz:A:1', ['A'], [-3.655, 1.2, 2.2], [0.655, 1.2, 2.2]),
  // agregadas a mano: una anotada en "C" que en realidad está en Frente, 1,9 cm corrida y 1 cm más baja
  hor('agr:16', ['C'], [0.745, 1.19, 2.219], [3.655, 1.19, 2.219]),
  // una solera interior anotada en "A" (lejos de toda pared): no se toca
  { id: 'agr:12', tipo: 'solera', grupos: ['A'], desde: [0.745, 0.45, -1.05], hasta: [3.645, 0.45, -1.05] },
  { id: 'jab:A:0', tipo: 'jabalcon', grupos: ['A'], desde: [-3.66, 2.5, 2.2], hasta: [-3.2, 2.9, 2.2] },
  { id: 't1', tipo: 'transv-piso', grupos: ['piso'], desde: [0, 0.45, 0], hasta: [0.55, 0.45, 0] },
  { id: 't2', tipo: 'transv-piso', grupos: ['piso'], editada: true, desde: [0.6, 0.44, 0], hasta: [1.15, 0.44, 0] },
  { id: 'c1', tipo: 'correa-techo', grupos: ['techo'], desde: [-3.7, 3.1, 0], hasta: [3.7, 3.1, 0] },
];
const planos = planosDeParedes(piezas);

describe('v1.149: grupos de la obra', () => {
  it('el plano de cada pared sale de sus columnas', () => {
    expect(planos).toEqual({ A: { eje: 2, valor: 2.2 }, B: { eje: 0, valor: 3.7 }, C: { eje: 2, valor: -2.2 }, D: { eje: 0, valor: -3.7 } });
  });
  it('la columna de esquina es de las dos paredes; la agregada mal anotada es de donde está', () => {
    expect(paredesDePieza(piezas[0], planos)).toEqual(['A', 'D']);
    expect(paredesDePieza(piezas[6], planos)).toEqual(['A']);
    expect(paredesDePieza(piezas[7], planos)).toEqual(['A']); // interior: queda con la suya
  });
  it('elegir Frente, solo sus columnas, el piso y el techo', () => {
    expect(piezasDelGrupo(piezas, 'A', planos).map((p) => p.id)).toEqual(['col:-370,220', 'col:370,220', 'col:70,220', 'horiz:A:1', 'agr:16', 'agr:12', 'jab:A:0']);
    expect(piezasDelGrupo(piezas, 'A', planos, 'columnas')).toHaveLength(3);
    expect(piezasDelGrupo(piezas, 'C', planos).map((p) => p.id)).toEqual(['col:370,-220', 'col:-370,-220']);
    expect(piezasDelGrupo(piezas, 'piso', planos).map((p) => p.id)).toEqual(['t1', 't2']);
    // v1.169: la solera (agr:12) también cuenta en el techo
    expect(cuantasPorGrupo(piezas, planos)).toMatchObject({ A: 7, B: 2, C: 2, D: 2, piso: 2, techo: 2, escalera: 0 });
    expect(claseDePieza(piezas[8])).toBe('jabalcones');
  });
});

describe('v1.149: plomo y nivel por filas', () => {
  it('plomo: la agregada corrida 1,9 cm vuelve al plano de Frente; la interior no se toca', () => {
    const r = aplomar(piezasDelGrupo(piezas, 'A', planos), planos);
    expect(r.mover.map((x) => [x.pieza.id, x.mover])).toEqual([['agr:16', [0, 0, -0.019]]]);
    expect(r.maximo).toBe(0.019);
  });
  it('columna de esquina corrida en los dos sentidos: se corrige en los dos', () => {
    const torcida = col('col:x', -3.69, 2.21, ['A', 'D']);
    expect(aplomar([torcida], planos).mover[0].mover).toEqual([-0.01, 0, -0.01]);
  });
  it('filas: la faja y la agregada (1 cm abajo) son una fila; las columnas no cuentan', () => {
    const filas = filasDeNivel(piezasDelGrupo(piezas, 'A', planos), CATALOGO_INICIAL);
    expect(filas.map((f) => f.map((p) => p.id))).toEqual([['agr:12'], ['agr:16', 'horiz:A:1']]);
    const n = nivelarPorFilas(piezasDelGrupo(piezas, 'A', planos), CATALOGO_INICIAL);
    expect(n).toMatchObject({ filas: 1, conDesnivel: 1, maximo: 0.01 });
    expect(n.mover.map((x) => [x.pieza.id, x.mover])).toEqual([['agr:16', [0, 0.01, 0]]]);
  });
  it('alinear todo: plomo y nivel de la misma pieza en un solo corrimiento', () => {
    const r = alinearTodo(piezasDelGrupo(piezas, 'A', planos), CATALOGO_INICIAL, planos);
    expect(r.mover.map((x) => [x.pieza.id, x.mover])).toEqual([['agr:16', [0, 0.01, -0.019]]]);
    expect(r.plomo).toEqual({ piezas: 1, maximo: 0.019 });
    expect(r.nivel).toMatchObject({ piezas: 1, filas: 1, conDesnivel: 1 });
  });
  it('los transversales del piso: la editada va a la altura de la del diseño', () => {
    const r = alinearTodo(piezasDelGrupo(piezas, 'piso', planos), CATALOGO_INICIAL, planos);
    expect(r.mover.map((x) => [x.pieza.id, x.mover[1]])).toEqual([['t2', 0.01]]);
    expect(caraDeArriba(piezas[9], CATALOGO_INICIAL)).toBeCloseTo(caraDeArriba(piezas[10], CATALOGO_INICIAL) + 0.01, 4);
  });
});

describe('v1.149: lo que cuelga de otra y los tramos', () => {
  it('el sostén de una faja que se corre no se corre aparte (la sigue solo)', () => {
    const faja = hor('agr:16', ['A'], [0.745, 1.2, 2.219], [3.655, 1.2, 2.219]);
    const sosten = { id: 'sost:agr:16:1', tipo: 'sosten', grupos: ['A'], desde: [2.1, 0.45, 2.219], hasta: [2.1, 1.2, 2.219] };
    expect(alinearTodo([faja, sosten], CATALOGO_INICIAL, planos).mover.map((x) => x.pieza.id)).toEqual(['agr:16']);
  });
  it('filas: los tirantes apoyados sobre los transversales no se mezclan con ellos', () => {
    const tr = { id: 't', tipo: 'transv-piso', desde: [0, 0.45, 0], hasta: [1, 0.45, 0] };
    const ti = { id: 'p', tipo: 'piso', desde: [0, 0.49, 0], hasta: [0, 0.49, 1] };
    expect(filasDeNivel([tr, ti], CATALOGO_INICIAL)).toHaveLength(2);
  });
});

describe('v1.149: nivel a la altura de la mayoría', () => {
  it('tres transversales a 0,45 y una 2 cm más alta: baja la distinta, las otras no se tocan', () => {
    const t = (id, y) => ({ id, tipo: 'transv-piso', grupos: ['piso'], agregada: true, desde: [0, y, 0], hasta: [0.5, y, 0] });
    const r = nivelarPorFilas([t('a', 0.45), t('b', 0.45), t('c', 0.47), t('d', 0.45)], CATALOGO_INICIAL);
    expect(r.mover.map((x) => [x.pieza.id, x.mover[1]])).toEqual([['c', -0.02]]);
  });
  it('las del diseño (de la app, sin tocar) no se corren aunque difieran entre sí: marcan la altura', () => {
    const t = (id, y, extra = {}) => ({ id, tipo: 'transv-piso2', grupos: ['piso2'], desde: [0, y, 0], hasta: [0.5, y, 0], ...extra });
    const r = nivelarPorFilas([t('f75', 2.7), t('f150', 2.68), t('f225', 2.68), t('agr:23', 2.72, { agregada: true })], CATALOGO_INICIAL);
    expect(r.mover.map((x) => [x.pieza.id, x.mover[1]])).toEqual([['agr:23', -0.04]]);
    expect(r.conDesnivel).toBe(1);
  });
});

describe('v1.163: un grupo para listar cada pieza (las eliminadas, por pared)', () => {
  it('su pared; si no tiene, la pared en cuyo plano está; si no, su grupo fijo', () => {
    expect(grupoParaListar(piezas[0], planos)).toBe('A'); // columna de esquina: la primera de sus paredes
    // un borde del piso 2 (grupo 'piso2') contra la pared Frente: es de Frente
    expect(grupoParaListar({ id: 'marco-piso2:1', tipo: 'marco-piso2', grupos: ['piso2'], desde: [-3.6, 2.7, 2.19], hasta: [0.7, 2.7, 2.19] }, planos)).toBe('A');
    // v1.176: y paredesDePieza (lo que muestra la tarjeta "también de …") lo da como de Frente, aunque esté recortado
    const recortado = { id: 'marco-piso2:1', tipo: 'marco-piso2', grupos: ['piso2'], editada: true, desde: [-3.55, 2.7, 2.17], hasta: [0.6, 2.7, 2.17] };
    expect(paredesDePieza(recortado, planos)).toEqual(['A']);
    expect(grupoParaListar(piezas[9], planos)).toBe('piso');
    expect(grupoParaListar(piezas[11], planos)).toBe('techo');
    // una correa del techo justo sobre la pared Frente sigue siendo del techo
    expect(grupoParaListar({ id: 'c0', tipo: 'correa-techo', grupos: ['techo'], desde: [-3.7, 3.2, 2.2], hasta: [3.7, 3.2, 2.2] }, planos)).toBe('techo');
    // la columna de esquina anotada en B y A: la primera que tiene anotada y está en su plano
    expect(grupoParaListar({ id: 'j', tipo: 'jamba', grupos: ['B'], desde: [3.7, 0.5, 2.15], hasta: [3.7, 2, 2.15] }, planos)).toBe('B');
    expect(grupoParaListar({ id: 'x', tipo: 'otra', grupos: [], desde: [0, 1, 0], hasta: [0, 2, 0] }, planos)).toBe('otras');
  });
});

describe('v1.169: el borde de piso es de la pared contra la que va', () => {
  it('se elige con su pared (y sigue en el piso)', () => {
    const borde = { id: 'marco-piso:B', tipo: 'marco-piso', grupos: ['piso'], desde: [3.7, 0.45, 2.2], hasta: [3.7, 0.45, -2.2] };
    const todas = [...piezas, borde];
    expect(paredesDePieza(borde, planos)).toEqual(['B']);
    expect(piezasDelGrupo(todas, 'B', planos).map((p) => p.id)).toContain('marco-piso:B');
    expect(piezasDelGrupo(todas, 'piso', planos).map((p) => p.id)).toContain('marco-piso:B');
  });
  it('un tirante del piso (no es borde) no pasa a ninguna pared', () => {
    expect(paredesDePieza({ id: 'piso:60', tipo: 'piso', grupos: ['piso'], desde: [0.6, 0.45, 2.2], hasta: [0.6, 0.45, -2.2] }, planos)).toEqual([]);
  });
});

describe('v1.169: techo y paredes', () => {
  it('la solera de una pared también es del techo; la viga del techo de la punta, de su pared', () => {
    const solera = { id: 'solera:A', tipo: 'solera', grupos: ['A'], desde: [-3.7, 3, 2.2], hasta: [3.7, 3, 2.2] };
    const viga = { id: 'viga-techo:370', tipo: 'viga-techo', grupos: ['techo'], desde: [3.7, 3.1, 2.2], hasta: [3.7, 3.4, -2.2] };
    const todas = [...piezas, solera, viga];
    expect(piezasDelGrupo(todas, 'techo', planos).map((p) => p.id)).toEqual(expect.arrayContaining(['solera:A', 'viga-techo:370']));
    expect(piezasDelGrupo(todas, 'A', planos).map((p) => p.id)).toContain('solera:A');
    expect(piezasDelGrupo(todas, 'B', planos).map((p) => p.id)).toContain('viga-techo:370');
  });
});

describe('v1.169: la pieza anotada en otra pared pasa a la pared donde está', () => {
  it('una faja anotada en Vecino que está en el Frente queda del Frente; las bien anotadas no cambian', async () => {
    const { conParedDondeEsta } = await import('./gruposDeObra.js');
    const mal = { id: 'agr:26', tipo: 'horizontal', grupos: ['C'], desde: [-3.6, 2, 2.21], hasta: [0, 2, 2.21] };
    expect(conParedDondeEsta(mal, planos).grupos).toEqual(['A']);
    expect(conParedDondeEsta(piezas[0], planos)).toBe(piezas[0]); // columna de esquina
    expect(conParedDondeEsta(piezas[7], planos)).toBe(piezas[7]); // solera interior: en ningún plano
  });
});
