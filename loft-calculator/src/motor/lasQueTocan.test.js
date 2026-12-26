// Tests v1.210: las que llegan a una pieza la siguen cuando se mueve; y la hoja de medidas. Correr con: npm test
import { describe, it, expect } from 'vitest';
import { lasQueTocan } from './lasQueTocan.js';
import { medidasQueFaltan, hojaHTML, cambiosDeLaHoja, aMetros } from './hojaDeMedidas.js';

// El entrepiso de Leandro: el tirante (a lo largo de x, en z = -1,05) y las transversales que llegan a él.
const tirante = { id: 'agr:12', tipo: 'piso2', desde: [0.745, 2.79, -1.05], hasta: [3.645, 2.79, -1.05] };
const haciaVecino = { id: 'agr:22', tipo: 'transv-piso2', desde: [2.95, 2.81, -1.09], hasta: [2.95, 2.81, -2.21] };
const haciaFrente = { id: 'transv-piso2:fila:75', tipo: 'transv-piso2', desde: [2.95, 2.81, 2.155], hasta: [2.95, 2.81, -1.055] };
const lejos = { id: 'transv-piso2:fila:60', tipo: 'transv-piso2', desde: [3.1, 2.79, 2.2], hasta: [3.1, 2.79, -2.2] }; // lo cruza entero
const paralela = { id: 'agr:25', tipo: 'piso2', desde: [0.745, 2.75, 0.17], hasta: [3.655, 2.75, 0.17] };

describe('v1.210: las que tocan siguen a la que movés', () => {
  it('el tirante corrido 5 cm hacia Vecino: las transversales que llegan a él se estiran o acortan', () => {
    const r = lasQueTocan(tirante, [0, 0, -0.05], [tirante, haciaVecino, haciaFrente, lejos, paralela]);
    expect(r.map((x) => [x.pieza.id, x.extremo, x.corre])).toEqual([
      ['agr:22', 'desde', 0.05], // su punta "desde" va 5 cm hacia "hasta" (se acorta)
      ['transv-piso2:fila:75', 'hasta', 0.05], // su punta "hasta" va 5 cm más allá (se alarga)
    ]);
  });
  it('si se mueve a lo largo de su propia línea, las que llegan no cambian', () => {
    expect(lasQueTocan(tirante, [0.05, 0, 0], [tirante, haciaVecino, haciaFrente])).toEqual([]);
  });
});

describe('v1.211: verificar medidas (la mini app y su archivo)', () => {
  const borde = { id: 'marco-piso:A', tipo: 'marco-piso', grupos: ['piso'], desde: [-3.7, 0.45, 2.2], hasta: [3.7, 0.45, 2.2], largo: 7.4 };
  const colPB = { id: 'c1', tipo: 'columna', grupos: ['A'], desde: [-0.67, 0.5, 2.2], hasta: [-0.67, 2.8, 2.2], largo: 2.3 };
  const faja = { id: 'h1', tipo: 'horizontal', grupos: ['A'], desde: [-3.66, 1.62, 2.2], hasta: [-0.75, 1.62, 2.2], largo: 2.91 };
  const colPA = { id: 'c2', tipo: 'columna', grupos: ['A'], desde: [0.7, 2.85, 2.2], hasta: [0.7, 5.0, 2.2], largo: 2.15 };
  const viga = { id: 'v', tipo: 'viga-techo', grupos: ['techo'], desde: [0.7, 5.1, 2.2], hasta: [0.7, 5.45, -2.2], largo: 4.4 };
  const piezas = [borde, colPB, faja, colPA, viga];
  const opciones = { entrepisoY: 2.79, nombre: (z) => ({ A: 'Frente', B: 'Patio', C: 'Vecino', D: 'Calle' }[z] ?? z), codigo: (id) => ({ c1: '1.5b' }[id] ?? '') };
  const datos = medidasQueFaltan(piezas, { c1: { instalada: true, verificada: true } }, { largo: 7.4, ancho: 4.4 }, [], [], opciones);

  it('todos los perfiles, numerados por pared, planta y de abajo hacia arriba, con dónde están', () => {
    expect(datos.chapa.map((c) => c.n)).toEqual([1, 2, 3, 4]);
    expect(datos.piezas.map((p) => [p.n, p.id, p.zona, p.planta])).toEqual([
      [5, 'c1', 'A', 'baja'], [6, 'h1', 'A', 'baja'], [7, 'c2', 'A', 'alta'], [8, 'marco-piso:A', 'piso', null], [9, 'v', 'techo', null]]);
    expect(datos.piezas[0].donde).toBe('a 3,03 m de la esquina de Calle · de 0,08 a 2,38 m de alto');
    expect(datos.piezas[1].donde).toBe('cara de arriba a 1,22 m de alto · desde la esquina de Calle hasta 2,95 m de la esquina de Calle · 1,09 m sobre el borde de piso');
    expect(datos.piezas[0].codigo).toBe('1.5b');
    expect(datos.piezas[4].puntas.map((q) => q.lado)).toEqual(['A', 'C']);
  });

  it('la mini app: un html con un campo por perfil, que guarda en el teléfono y arma el archivo', () => {
    const html = hojaHTML(datos, { nombreZona: opciones.nombre, fecha: '2026-12-25', proyecto: 'Loft' });
    expect(html).toMatch(/<h2>Frente · planta baja<\/h2>/);
    expect(html).toMatch(/data-campo="alto-hasta"/);
    expect(html).toMatch(/localStorage/);
    expect(html).toMatch(/micasa-medidas/);
  });

  it('el archivo se aplica: largo distinto = medida real, igual = ✓, alturas del techo por punta, chapa', () => {
    const porId = new Map(piezas.map((p) => [p.id, p]));
    const archivo = { formato: 'micasa-medidas', medidas: { h1: { largo: 2.95 }, c2: { igual: true }, v: { 'alto-desde': 4.80 }, 'chapa:A': { 'chapa-0': 4.75 }, viejo: { largo: 1 } } };
    const r = cambiosDeLaHoja(archivo, porId, datos);
    expect(r.avance).toEqual({ h1: { medidaReal: 2.95, verificada: true }, c2: { verificada: true } });
    expect(r.chapa).toEqual({ A: 4.75 });
    expect(r.puntas).toHaveLength(1);
    expect(r.puntas[0].subirInicio).toBeCloseTo(0.1, 4);
    expect(r.puntas[0].subirFin).toBe(0);
    expect(r.resumen).toEqual({ largos: 1, iguales: 1, alturas: 1, chapas: 1, correas: 0, noEstan: 1 });
    expect(cambiosDeLaHoja({ formato: 'otro' }, porId, datos).error).toBeTruthy();
  });

  it('v1.212: la chapa escrita en centímetros (475) se toma como 4,75 m', () => {
    expect(aMetros(475)).toBe(4.75);
    expect(aMetros('4,75')).toBe(4.75);
    expect(aMetros(4750)).toBe(4.75);
    expect(aMetros(2.31)).toBe(2.31);
    const datos = { chapa: [{ n: 1, lado: 'A', puntas: 1, actual: null }, { n: 2, lado: 'B', puntas: 2, actual: [4.8, 5.2] }], piezas: [] };
    const r = cambiosDeLaHoja({ formato: 'micasa-medidas', medidas: { 'chapa:A': { 'chapa-0': 475 }, 'chapa:B': { 'chapa-0': 475, 'chapa-1': 510 } } }, new Map(), datos);
    expect(r.chapa).toEqual({ A: 4.75, B: [4.75, 5.1] });
    expect(r.resumen.chapas).toBe(2);
  });
});
