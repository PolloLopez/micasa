import { describe, it, expect } from 'vitest';
import { generarEstructura, listarPiezas } from './estructura.js';
import { PARAMS_INICIALES, ABERTURAS_INICIALES } from './parametrosIniciales.js';
import { CATALOGO_INICIAL } from './presupuesto.js';
import { comoTerminaCadaPunta, crucesDelMedio, eleccionDeCruce, cambioDeLaPunta, cambiosDeLaPunta } from './comoTermina.js';
import { cambiarCrucesElegidos, normalizarCrucesElegidos, aOpcion, deOpcion } from './crucesElegidos.js';

// La faja de abajo del frente, entre la columna de la esquina y la jamba de la puerta.
const FAJA = 'horiz:A:1:1';
const COLUMNA = 'col:-375,225';

function armar(params = PARAMS_INICIALES) {
  const e = generarEstructura(params, ABERTURAS_INICIALES, CATALOGO_INICIAL);
  const piezas = listarPiezas(e);
  const faja = piezas.filter((p) => p.id.split('~')[0] === FAJA);
  return { e, piezas, faja: faja[0], largo: faja.reduce((a, p) => a + p.largo, 0) };
}
const puntas = ({ e, piezas, faja }, params = PARAMS_INICIALES) =>
  comoTerminaCadaPunta(faja, { cruces: e.crucesDePiezas, piezas }, params, CATALOGO_INICIAL);

describe('cómo termina cada punta (v1.110)', () => {
  it('la faja se corta en el lado de adentro de la columna: −5 cm (caño 100×100)', () => {
    const r = puntas(armar());
    expect(r.desde.otra.id).toBe(COLUMNA);
    expect(r.desde.modo).toBe('cara');
    expect(r.desde.medidaOtra).toBeCloseTo(0.1, 3);
    expect(r.desde.cambio).toBeLessThanOrEqual(-0.05);
    expect(r.desde.aMano).toBe(false);
    expect(r.hasta).not.toBeNull();
  });

  it('cambioDeLaPunta: afuera suma media medida, mitad 0, adentro resta media medida y la luz', () => {
    expect(cambioDeLaPunta('afuera', 0.08)).toBeCloseTo(0.04);
    expect(cambioDeLaPunta('eje', 0.08)).toBe(0);
    expect(cambioDeLaPunta('cara', 0.08, 0.002)).toBeCloseTo(-0.042);
  });

  it('elegir "llega a la mitad" deja esa punta en el eje (la faja crece y la columna no se toca)', () => {
    const antes = armar();
    const r = puntas(antes);
    const crucesElegidos = cambiarCrucesElegidos({}, { [r.desde.clave]: eleccionDeCruce('eje', antes.faja, r.desde.otra) });
    const params = { ...PARAMS_INICIALES, crucesElegidos };
    const despues = armar(params);
    const r2 = puntas(despues, params);
    expect(r2.desde.modo).toBe('eje');
    expect(r2.desde.aMano).toBe(true);
    expect(despues.largo - antes.largo).toBeCloseTo(-r.desde.cambio, 3);
  });

  it('elegir "llega al lado de afuera" alarga la faja hasta la cara de afuera de la columna (sin cuidar las estructurales)', () => {
    const antes = armar();
    const r = puntas(antes);
    const crucesElegidos = cambiarCrucesElegidos({}, { [r.desde.clave]: eleccionDeCruce('afuera', antes.faja, r.desde.otra) });
    const params = { ...PARAMS_INICIALES, crucesElegidos, uniones: { ...PARAMS_INICIALES.uniones, cuidarEstructurales: false } };
    const despues = armar(params);
    expect(puntas(despues, params).desde.modo).toBe('afuera');
    expect(despues.largo - antes.largo).toBeCloseTo(0.05 - r.desde.cambio, 3);
  });

  it('volver a la regla borra lo elegido', () => {
    const c = cambiarCrucesElegidos({ 'a|b': { forma: 'eje' } }, { 'a|b': eleccionDeCruce(null) });
    expect(c).toEqual({});
  });

  it('la forma "eje" se guarda, se lee y se normaliza', () => {
    expect(normalizarCrucesElegidos({ 'a|b': { forma: 'eje', union: 'chapa' } })).toEqual({ 'a|b': { forma: 'eje', union: 'chapa' } });
    expect(aOpcion({ forma: 'eje' }, 'a')).toBe('eje');
    expect(deOpcion('eje', 'a', 'b')).toEqual({ forma: 'eje' });
  });

  it('los cruces del medio no repiten los de las puntas', () => {
    const a = armar();
    const r = puntas(a);
    const medio = crucesDelMedio(a.faja, a.e.crucesDePiezas, r);
    expect(medio.some((c) => c.clave === r.desde.clave)).toBe(false);
  });

  it('una pieza agregada usa las mismas tres opciones (con lo elegido en puntasAgregadas)', () => {
    const catalogo = [{ id: 'columna', categoria: 'perfil', perfilId: 'p80' }, { id: 'p80', categoria: 'hierro', tipo: 'cuadrado', a: 80, b: 80, espesor: 2 }];
    const columna = { id: 'col:0', tipo: 'columna', grupos: ['A'], desde: [0, 0, 0], hasta: [0, 3, 0], largo: 3 };
    const agregada = { id: 'agr:1', tipo: 'horizontal', grupos: ['A'], desde: [2, 1, 0], hasta: [0, 1, 0], largo: 2, agregada: true };
    const r = comoTerminaCadaPunta(agregada, { piezas: [columna, agregada] }, { puntasAgregadas: { 'agr:1': { hasta: 'cara' } } }, catalogo);
    expect(r.desde).toBeNull();
    expect(r.hasta).toMatchObject({ modo: 'cara', aMano: true });
    expect(r.hasta.cambio).toBeCloseTo(-0.04);
  });
});

describe('cómo termina cada punta: esquinas (v1.110)', () => {
  it('la columna de la esquina choca abajo con los dos bordes de piso, y lo elegido va para los dos', () => {
    const e = generarEstructura(PARAMS_INICIALES, ABERTURAS_INICIALES, CATALOGO_INICIAL);
    const piezas = listarPiezas(e);
    const col = piezas.find((p) => p.id === COLUMNA);
    const r = comoTerminaCadaPunta(col, { cruces: e.crucesDePiezas, piezas }, PARAMS_INICIALES, CATALOGO_INICIAL);
    const abajo = r.desde.otras.map((o) => o.id).sort();
    expect(abajo).toEqual(['marco-piso:A', 'marco-piso:D']);
    const cambios = cambiosDeLaPunta('eje', col, r.desde);
    expect(Object.values(cambios)).toEqual([{ forma: 'eje' }, { forma: 'eje' }]);
    expect(crucesDelMedio(col, e.crucesDePiezas, r).some((c) => c.otra.startsWith('marco-piso'))).toBe(false);
  });
});

describe('v1.112: cuidar las estructurales', () => {
  it('con la columna pasando de largo, "llega al lado de afuera" no la corta: la faja sigue cortada contra ella', () => {
    const antes = armar();
    const r = puntas(antes);
    const crucesElegidos = cambiarCrucesElegidos({}, { [r.desde.clave]: eleccionDeCruce('afuera', antes.faja, r.desde.otra) });
    const params = { ...PARAMS_INICIALES, crucesElegidos };
    const despues = armar(params);
    expect(despues.largo).toBeCloseTo(antes.largo, 4);
    expect(listarPiezas(despues.e).filter((p) => p.id.split('~')[0] === COLUMNA)).toHaveLength(1);
  });
});
