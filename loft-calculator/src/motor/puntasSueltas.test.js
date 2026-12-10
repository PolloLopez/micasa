// Tests v1.150: puntas de perfiles que no tocan ningún otro (no hay dónde soldarlas). Correr con: npm test
import { describe, it, expect } from 'vitest';
import { puntasSueltas, dondeSoldar, distanciaEntreTramos, nombreDePunta, subirHastaLaCara, opcionesParaPegar, edicionParaCorrerPunta, sigueSuelta, masCercana, tramoDeUnion, sinRefuerzosSueltos, comoSoldarPunta } from './puntasSueltas.js';
import { CATALOGO_INICIAL } from './presupuesto.js';

// Una pared chica: dos columnas (sobre el piso, en y = 0,5), una solera arriba y una faja entre las columnas.
const col = (id, x) => ({ id, tipo: 'columna', grupos: ['A'], desde: [x, 0.5, 0], hasta: [x, 3, 0], largo: 2.5 });
const pared = [
  col('c1', 0), col('c2', 3),
  { id: 'sol', tipo: 'solera', grupos: ['A'], desde: [0, 3, 0], hasta: [3, 3, 0], largo: 3 },
  { id: 'faja', tipo: 'horizontal', insumo: 'correa', grupos: ['A'], desde: [0.04, 1.5, 0], hasta: [2.96, 1.5, 0], largo: 2.92 },
];
// Un jabalcón (45°) que arranca en la columna c1 y se queda 15 cm corto de la solera.
const jab = { id: 'agr:5', tipo: 'jabalcon', grupos: ['A'], desde: [0.04, 2.25, 0], hasta: [0.6, 2.81, 0], largo: Math.hypot(0.56, 0.56) };

describe('v1.150: puntas sueltas', () => {
  it('una pared bien armada no tiene ninguna (las columnas apoyan en el piso de la obra)', () => {
    expect(puntasSueltas(pared, CATALOGO_INICIAL)).toEqual([]);
  });
  it('el jabalcón que no llega a la solera: su punta de arriba, y cuánto le falta', () => {
    const r = puntasSueltas([...pared, jab], CATALOGO_INICIAL);
    expect(r.map((x) => [x.pieza.id, x.extremo])).toEqual([['agr:5', 'hasta']]);
    expect(nombreDePunta(jab, 'hasta')).toBe('la punta de arriba');
    expect(r[0].arreglo.con.id).toBe('sol');
    expect(r[0].arreglo.t).toBeGreaterThan(0.1); // se alarga
    expect(r[0].arreglo.t).toBeLessThan(0.25);
  });
  it('después de "Pegar" ya no está suelta', () => {
    const { t } = dondeSoldar(jab, 'hasta', [...pared, jab], CATALOGO_INICIAL);
    const d = jab.hasta.map((v, i) => (v - jab.desde[i]) / jab.largo);
    const pegado = { ...jab, hasta: jab.hasta.map((v, i) => v + d[i] * t), largo: jab.largo + t };
    expect(puntasSueltas([...pared, pegado], CATALOGO_INICIAL)).toEqual([]);
  });
  it('no se revisan: los aleros, las apoyadas, los tirantes de madera ni los muebles', () => {
    const alero = { id: 'viga', tipo: 'viga-techo', desde: [1.5, 3.05, 0], hasta: [1.5, 3.05, 0.6], largo: 0.6 }; // sale para afuera
    const correa = { id: 'cor', tipo: 'correa-techo', desde: [1, 3.2, -1], hasta: [1, 3.2, -0.5], largo: 0.5 };
    const madera = { id: 'm', tipo: 'piso2', madera: true, desde: [1, 2, -1], hasta: [1, 2, -0.5], largo: 0.5 };
    const mesada = { id: 'me', tipo: 'mesada', desde: [1, 1, -1], hasta: [1.5, 1, -1], largo: 0.5 };
    expect(puntasSueltas([...pared, alero, correa, madera, mesada], CATALOGO_INICIAL, { apoyadas: ['correa-techo'] })
      .map((x) => x.pieza.id)).toEqual([]); // el alero: su punta de adentro apoya en la solera; la de afuera es alero
  });
  it('distancia entre tramos', () => {
    expect(distanciaEntreTramos([0, 0, 0], [1, 0, 0], [0.5, 1, -1], [0.5, 1, 1])).toBeCloseTo(1, 6);
    expect(distanciaEntreTramos([0, 0, 0], [1, 0, 0], [2, 0, 0], [3, 0, 0])).toBeCloseTo(1, 6);
  });
});

describe('v1.150: cómo pegarla', () => {
  it('un jabalcón de cara a cara con la esquina 15 cm abajo de una solera inclinada: se sube hasta su cara', () => {
    const solera = { id: 'sol', tipo: 'solera', desde: [0, 3, 0], hasta: [3, 3.3, 0], largo: Math.hypot(3, 0.3) }; // sube 10 cm por metro
    const jabCara = { id: 'j', tipo: 'jabalcon', desde: [0.04, 2.3, 0], hasta: [0.6, 2.86, 0], largo: 0.79,
      puntas: [{ punto: [0.04, 2.86, 0] }, { punto: [0.04, 2.86, 0] }] };
    const dy = subirHastaLaCara(jabCara, solera, CATALOGO_INICIAL);
    // La cara de abajo de la solera en x = 0,04: 3,004 menos medio alto (medido en vertical, un poco más por la pendiente).
    expect(dy).toBeGreaterThan(0.08);
    expect(dy).toBeLessThan(0.15);
    const ops = opcionesParaPegar({ pieza: jabCara, extremo: 'hasta', arreglo: { con: solera, t: 0.1 } }, { moverY: 0, recorteFin: 0 }, CATALOGO_INICIAL);
    expect(ops).toHaveLength(2);
    expect(ops[0].moverY).toBe(dy); // primero se prueba subirlo; después, alargarlo
    expect(ops[1].recorteFin).toBe(-0.1);
  });
  it('correr la punta "desde" acorta por ese lado; sin arreglo no hay opciones', () => {
    expect(edicionParaCorrerPunta({ id: 'p', desde: [0, 0, 0], hasta: [1, 0, 0], largo: 1 }, 'desde', -0.05, {}).recorteInicio).toBe(-0.05);
    expect(opcionesParaPegar({ pieza: jab, extremo: 'hasta', arreglo: null }, {})).toEqual([]);
    expect(sigueSuelta([{ pieza: { id: 'a' }, extremo: 'hasta' }], 'a', 'hasta')).toBe(true);
  });
});

describe('v1.158: lo más cercano y el tramo de unión', () => {
  it('sin arreglo en línea, dice qué tiene más cerca, cuánto falta y para dónde', () => {
    // Un transversal que termina 6 cm debajo de una solera que va de costado (no la cruza en su línea).
    const solera = { id: 's', tipo: 'solera', desde: [0, 3, 1], hasta: [3, 3, 1], largo: 3 };
    const tr = { id: 't', tipo: 'transv-piso2', desde: [1.5, 2.86, -1], hasta: [1.5, 2.86, 1], largo: 2 };
    const c = masCercana(tr, 'hasta', [solera, tr], CATALOGO_INICIAL);
    expect(c.con.id).toBe('s');
    expect(c.hacia).toBe('arriba');
    expect(c.falta).toBeGreaterThan(0);
  });
  it('el tramo de unión va de la punta hasta la cara de la otra, del mismo tipo y renglón', () => {
    const r = puntasSueltas([...pared, jab], CATALOGO_INICIAL)[0];
    const tramo = tramoDeUnion(r, 'jabalcon');
    expect(tramo.tipo).toBe('jabalcon');
    expect(tramo.insumo).toBe('jabalcon');
    expect(tramo.desde).toEqual(jab.hasta.map((v) => Number(v.toFixed(4))));
    expect(Math.hypot(...tramo.hasta.map((v, i) => v - tramo.desde[i]))).toBeCloseTo(r.arreglo.t, 3);
    expect(tramoDeUnion({ ...r, arreglo: null })).toBe(null);
  });
});

describe('v1.161: los refuerzos con una punta suelta no cuentan para la firmeza', () => {
  it('el jabalcón corto de la solera sale de la cuenta; la pared bien armada queda igual', () => {
    const { piezas, sueltos } = sinRefuerzosSueltos([...pared, jab], CATALOGO_INICIAL);
    expect(sueltos.map((p) => p.id)).toEqual(['agr:5']);
    expect(piezas.map((p) => p.id)).toEqual(pared.map((p) => p.id));
    expect(sinRefuerzosSueltos(pared, CATALOGO_INICIAL).sueltos).toEqual([]);
  });
});

describe('v1.163: "Soldar" desde Cómo termina cada punta', () => {
  it('la punta que no llega: hay arreglo hasta la solera (no toca nada)', () => {
    const r = comoSoldarPunta(jab, 'hasta', [...pared, jab], CATALOGO_INICIAL);
    expect(r.toca).toBeNull();
    expect(r.arreglo.con.id).toBe('sol');
  });
  it('la punta apoyada de costado en la columna: ya toca (va soldada ahí)', () => {
    const r = comoSoldarPunta(jab, 'desde', [...pared, jab], CATALOGO_INICIAL);
    expect(r.toca.id).toBe('c1');
    expect(r.arreglo).toBeNull();
  });
  it('los muebles no cuentan para soldar', () => {
    const mesada = { id: 'me', tipo: 'mesada', desde: [0.6, 2.85, -1], hasta: [0.6, 2.85, 1], largo: 2 };
    const r = comoSoldarPunta(jab, 'hasta', [...pared, jab, mesada], CATALOGO_INICIAL);
    expect(r.toca).toBeNull();
  });
});
