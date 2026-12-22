// Tests de las partes de la obra para las piezas agregadas (v1.190). Correr con: npm test
import { describe, it, expect } from 'vitest';
import { PARTES, parteDeTipo, cambiosDeParte, aberturaDeLaPieza, nombreDeAbertura } from './partesDeObra.js';
import { contramarcoAMano } from './contramarcoAMano.js';
import { NOMBRE_TIPO_PIEZA } from './estructura.js';
import { INSUMO_DE_TIPO } from './piezasAgregadas.js';
import { PARAMS_INICIALES as P } from './parametrosIniciales.js';

const ventana = { id: 7, tipo: 'ventana', lado: 'B', ancho: 1.2, alto: 1, alturaAntepecho: 1, offsetHorizontal: 1, ladoReferencia: 'izquierda', etiqueta: 'cocina patio' };
const puerta = { id: 8, tipo: 'puerta', lado: 'A', ancho: 0.9, alto: 2, alturaAntepecho: 0, offsetHorizontal: 1, ladoReferencia: 'izquierda' };
const aberturas = [puerta, ventana];

describe('partes', () => {
  it('cada tipo es de una sola parte, tiene nombre y renglón', () => {
    const todos = PARTES.flatMap((p) => p.tipos);
    expect(new Set(todos).size).toBe(todos.length);
    todos.forEach((t) => { expect(NOMBRE_TIPO_PIEZA[t]).toBeTruthy(); expect(INSUMO_DE_TIPO[t]).toBeTruthy(); });
    expect(parteDeTipo('jamba').clave).toBe('contramarco');
    expect(parteDeTipo('grada-zanca')).toBeNull();
  });

  it('cambiar de parte: la pieza y dónde van solos', () => {
    const solera = { id: 'agr:1', tipo: 'solera', grupos: ['C'], desde: [0, 2, 0], hasta: [1, 2, 0] };
    expect(cambiosDeParte(solera, { parte: 'piso' })).toMatchObject({ tipo: 'marco-piso', grupos: ['piso'] });
    expect(cambiosDeParte(solera, { parte: 'piso2', tipo: 'columna-entrepiso' }).grupos).toEqual(['interior']);
    expect(cambiosDeParte(solera, { parte: 'pared', tipo: 'columna' })).toMatchObject({ tipo: 'columna', grupos: ['C'] });
    expect(cambiosDeParte(solera, { parte: 'pared', lado: 'D' }).grupos).toEqual(['D']);
  });

  it('contramarco: va en la pared de la abertura y la anota', () => {
    const pieza = { id: 'agr:2', tipo: 'columna', grupos: ['C'], desde: [0, 0, 0], hasta: [0, 1, 0] };
    expect(cambiosDeParte(pieza, { parte: 'contramarco', abertura: 7 }, aberturas, P)).toEqual({ tipo: 'jamba', grupos: ['B'], abertura: 7 });
    expect(nombreDeAbertura(ventana, aberturas)).toBe('#2 Ventana “cocina patio”');
  });

  it('un contramarco hecho con "Contramarco a mano" sabe de qué abertura es; uno viejo, por la más cerca', () => {
    const piezas = contramarcoAMano(ventana, P, [], [], []);
    expect(piezas.every((p) => p.abertura === 7)).toBe(true);
    const viejo = { ...piezas[0], abertura: undefined };
    expect(aberturaDeLaPieza(viejo, [{ ...ventana, offsetHorizontal: 3, id: 9 }, ventana], P).id).toBe(7);
  });
});
