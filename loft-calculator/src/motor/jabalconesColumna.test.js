// Tests v1.135: jabalcones en cualquier columna (las paredes del baño) y que cuenten en la firmeza. Correr con: npm test
import { describe, it, expect } from 'vitest';
import { normalizarJabalconesColumna, opcionesJabalconColumna, jabalconDeColumna, claveJabalconColumna, jabalconesLibresDePared } from './jabalconesColumna.js';
import { generarEstructura, listarPiezas } from './estructura.js';
import { PARAMS_INICIALES as P, ABERTURAS_INICIALES } from './parametrosIniciales.js';
import { CATALOGO_INICIAL } from './presupuesto.js';
import { rigidezDeLaObra, planosInteriores } from './rigidez.js';
import { resolverCatalogo } from './perfiles.js';
import { migrarParams } from './migracion.js';
import { validarParametros } from './validacion.js';
import { jabalconesRepetidos } from './jabalconesRepetidos.js';
import { medidaAlto } from './uniones.js';

const MEDIDAS = { alto: 0.91, horizontal: 0.77 };
const columna80 = 'columna';
// Una pared de adentro (z = -1): dos columnas de 80×80 en x = 0 y x = 2,5, el borde del piso abajo y una viga a 2,6 m.
const adentro = [
  { id: 'c1', tipo: 'columna', grupos: ['tabique'], insumo: columna80, desde: [0, 0.45, -1], hasta: [0, 2.6, -1], largo: 2.15 },
  { id: 'c2', tipo: 'columna', grupos: ['tabique'], insumo: columna80, desde: [2.5, 0.45, -1], hasta: [2.5, 2.6, -1], largo: 2.15 },
  { id: 'piso', tipo: 'solera', grupos: ['tabique'], insumo: columna80, desde: [0, 0.45, -1], hasta: [2.5, 0.45, -1], largo: 2.5 },
  { id: 'viga', tipo: 'solera', grupos: ['tabique'], insumo: columna80, desde: [0, 2.6, -1], hasta: [2.5, 2.6, -1], largo: 2.5 },
];

describe('v1.135: jabalcones en cualquier columna', () => {
  it('normaliza: deja solo lo válido y sin repetir', () => {
    const j = { x: 0, z: -1, y: 0.45, eje: 'x', lugar: 'arriba', hacia: 1 };
    expect(normalizarJabalconesColumna([j, j, { ...j, eje: 'y' }, null, { ...j, hacia: 2 }])).toEqual([j]);
    expect(normalizarJabalconesColumna(undefined)).toEqual([]);
  });
  it('en una columna de adentro ofrece los que entran: sobre el piso y bajo la viga, para el lado donde sigue la horizontal', () => {
    const o = opcionesJabalconColumna(adentro[0], adentro, CATALOGO_INICIAL, MEDIDAS);
    // c1 está en la punta: solo hacia +x (la horizontal no sigue para el otro lado).
    expect(o.map((x) => `${x.lugar}:${x.y}:${x.hacia}`).sort()).toEqual(['abajo:2.6:1', 'arriba:0.45:1']);
    expect(o.every((x) => x.eje === 'x' && x.haciaPared === 'B' && !x.puesto)).toBe(true);
  });
  it('v1.137: si ya hay un jabalcón en ese lugar (automático, de la pared, a mano), sale tildado y dice cuál', () => {
    const { pieza } = jabalconDeColumna({ x: 0, z: -1, y: 0.45, eje: 'x', lugar: 'arriba', hacia: 1 }, adentro, CATALOGO_INICIAL, MEDIDAS);
    const yaHay = { ...pieza, id: 'jabu:X:0:45:arriba:p2', automatica: true };
    const o = opcionesJabalconColumna(adentro[0], [...adentro, yaHay], CATALOGO_INICIAL, MEDIDAS);
    const piso = o.find((x) => x.lugar === 'arriba');
    expect(piso).toMatchObject({ puesto: true, ocupadoPor: 'jabu:X:0:45:arriba:p2' });
    expect(o.find((x) => x.lugar === 'abajo')).toMatchObject({ puesto: false, ocupadoPor: null });
  });
  it('v1.144: uno achicado hacia su esquina (recortado en obra) también cuenta como puesto', () => {
    const { pieza } = jabalconDeColumna({ x: 0, z: -1, y: 0.45, eje: 'x', lugar: 'arriba', hacia: 1 }, adentro, CATALOGO_INICIAL, MEDIDAS);
    const esquina = pieza.puntas[0].punto;
    const achicado = { id: 'agr:9', tipo: 'jabalcon', desde: pieza.desde.map((v, i) => esquina[i] + (v - esquina[i]) * 0.6),
      hasta: pieza.hasta.map((v, i) => esquina[i] + (v - esquina[i]) * 0.6) };
    const o = opcionesJabalconColumna(adentro[0], [...adentro, achicado], CATALOGO_INICIAL, MEDIDAS);
    expect(o.find((x) => x.lugar === 'arriba')).toMatchObject({ puesto: true, ocupadoPor: 'agr:9' });
  });
  it('el jabalcón va de cara a cara: toca la cara de la columna y la del piso', () => {
    const { pieza } = jabalconDeColumna({ x: 0, z: -1, y: 0.45, eje: 'x', lugar: 'arriba', hacia: 1 }, adentro, CATALOGO_INICIAL, MEDIDAS);
    expect(pieza.tipo).toBe('jabalcon');
    const m = medidaAlto({ insumo: 'columna' }, CATALOGO_INICIAL) / 2; // media columna (y medio piso: el mismo caño)
    const r = (v) => v.map((x) => Number(x.toFixed(3)));
    expect(r(pieza.desde)).toEqual(r([m, 0.45 + m + 0.91, -1])); // en la cara de la columna, 91 cm arriba de la cara del piso
    expect(r(pieza.hasta)).toEqual(r([m + 0.77, 0.45 + m, -1])); // en la cara de arriba del piso, a 77 cm de la columna
    expect(pieza.interior).toBe(true);
  });
  it('si la columna ya no está, no se pone y dice por qué', () => {
    const r = jabalconDeColumna({ x: 9, z: -1, y: 0.45, eje: 'x', lugar: 'arriba', hacia: 1 }, adentro, CATALOGO_INICIAL, MEDIDAS);
    expect(r).toEqual({ motivo: 'ya no hay una columna ahí' });
  });
  it('migrar y validar', () => {
    expect(migrarParams({ ...P, jabalconesColumna: undefined }).jabalconesColumna).toEqual([]);
    expect(validarParametros({ ...P, jabalconesColumna: [{ x: 0 }] }).jabalconesColumna).toBe('Lista inválida');
    expect(validarParametros({ ...P, jabalconesColumna: [{ x: 0, z: 0, y: 1, eje: 'z', lugar: 'abajo', hacia: -1 }] }).jabalconesColumna).toBeUndefined();
  });
});

describe('v1.135: en la obra de ejemplo y en la firmeza', () => {
  const armar = (params) => {
    const e = generarEstructura(params, ABERTURAS_INICIALES, CATALOGO_INICIAL);
    return { e, piezas: listarPiezas(e) };
  };
  // Una pared de adentro como la del baño: dos columnas y una viga en z = 0 (en el medio de la casa), agregadas a mano.
  const conPared = { ...P, piezasAgregadas: [
    { id: 'agr:1', tipo: 'columna', grupos: ['A'], insumo: 'columna', desde: [-1, 0.45, 0], hasta: [-1, 2.6, 0] },
    { id: 'agr:2', tipo: 'columna', grupos: ['A'], insumo: 'columna', desde: [1, 0.45, 0], hasta: [1, 2.6, 0] },
    { id: 'agr:3', tipo: 'solera', grupos: ['A'], insumo: 'columna', desde: [-1, 2.6, 0], hasta: [1, 2.6, 0] },
    { id: 'agr:4', tipo: 'solera', grupos: ['A'], insumo: 'columna', desde: [-1, 0.45, 0], hasta: [1, 0.45, 0] },
  ] };
  it('se generan, no se repiten y suman a la firmeza de su dirección (la pared de adentro aparece aparte)', () => {
    const { piezas } = armar(conPared);
    const col = piezas.find((p) => p.id.startsWith('agr:1'));
    // Solo los del plano de la pared de adentro (a lo largo de x); la columna también toca tirantes del piso (en z).
    const opciones = opcionesJabalconColumna(col, piezas, CATALOGO_INICIAL, MEDIDAS).filter((o) => o.eje === 'x');
    expect(opciones.length).toBeGreaterThan(0);
    const lista = opciones.map(({ x, z, y, eje, lugar, hacia }) => ({ x, z, y, eje, lugar, hacia }));
    const con = armar({ ...conPared, jabalconesColumna: lista, jabalcon: MEDIDAS });
    const nuevos = con.piezas.filter((p) => p.id.startsWith('jabc:'));
    expect(nuevos.length).toBe(lista.length);
    expect(nuevos.map((p) => p.id)).toEqual(lista.map((j) => `jabc:${claveJabalconColumna(j)}`));
    expect(jabalconesRepetidos(con.piezas)).toEqual([]);
    // La firmeza: aparece "Adentro (z = 0)" y el viento de costado queda más firme que sin ellos.
    const cat = resolverCatalogo(CATALOGO_INICIAL);
    const sin = rigidezDeLaObra(armar(conPared).e, armar(conPared).piezas, cat, 1);
    const r = rigidezDeLaObra(con.e, con.piezas, cat, 1);
    expect(planosInteriores(con.e, con.piezas).map((x) => x.lado)).toEqual(['int:z:0.00']);
    expect(r.interiores[0]).toMatchObject({ direccion: 'costado', jabalcones: lista.length });
    expect(r.interiores[0].k).toBeGreaterThan(0);
    const costado = (x) => x.direcciones.find((d) => d.clave === 'costado');
    expect(costado(r).k).toBeGreaterThan(costado(sin).k);
    expect(costado(r).kAdentro).toBeCloseTo(r.interiores[0].k);
    expect(sin.interiores).toEqual([]);
  });
});

describe('v1.142: jabalcones que entran sin chocar (para sugerirlos)', () => {
  // Pared en z = -1 de 2,5 m (las columnas de adentro): una ventana pegada a la columna de la izquierda, arriba del piso.
  const pared = { lado: 'X', largo: 2.5, esquinas: [[0, 0.45, -1], [2.5, 0.45, -1]], huecos: [], huecosFuturos: [] };
  const conVentana = { ...pared, huecos: [{ desde: 0.1, hasta: 1, abajo: 0.2, arriba: 1.4 }] };
  it('sin ventana: los del piso y la viga en las dos columnas; ninguno repetido ni cruzado', () => {
    const libres = jabalconesLibresDePared(pared, adentro, CATALOGO_INICIAL, MEDIDAS);
    expect(libres.length).toBe(4); // abajo y arriba, en cada columna, hacia adentro del vano
    expect(new Set(libres.map(claveJabalconColumna)).size).toBe(4);
  });
  it('con una ventana pegada a la columna izquierda, ese jabalcón (el de abajo) no se sugiere', () => {
    const libres = jabalconesLibresDePared(conVentana, adentro, CATALOGO_INICIAL, MEDIDAS);
    expect(libres.some((j) => j.x === 0 && j.lugar === 'arriba')).toBe(false);
    expect(libres.length).toBeLessThan(4);
  });
  it('los que ya están en la lista no se repiten', () => {
    const todos = jabalconesLibresDePared(pared, adentro, CATALOGO_INICIAL, MEDIDAS);
    expect(jabalconesLibresDePared(pared, adentro, CATALOGO_INICIAL, MEDIDAS, todos.slice(0, 1))).toHaveLength(3);
  });
});
