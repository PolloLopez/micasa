// v1.187 (Leandro: "ventanas de dos hojas, cuatro hojas, repartidas en 6 bloques con algunas que abren tipo tragaluz,
// otras con bisagras, otras corredizas, algunas con paño fijo; cantidad de hojas, ciega, vidrio repartido y combinaciones").
import { describe, it, expect } from 'vitest';
import { completarCarpinteria, armarCarpinteria, describirCarpinteria, resumenCarpinteria, MODELOS, MARCO, PARANTE } from './carpinteria.js';

const modelo = (id) => MODELOS.find(([m]) => m === id)[2];

describe('carpintería de las aberturas', () => {
  it('sin carpintería: la ventana, corrediza de 2 hojas; la puerta, ciega', () => {
    expect(describirCarpinteria(undefined, 'ventana')).toBe('Corrediza de 2 hojas');
    expect(describirCarpinteria(undefined, 'puerta')).toBe('Ciega');
  });
  it('corrediza de 4 hojas: 4 hojas solapadas que cubren el hueco, alternando adelante y atrás', () => {
    const { bloques } = armarCarpinteria(modelo('corrediza4'), 3, 1);
    const hojas = bloques[0].hojasDibujo;
    expect(hojas).toHaveLength(4);
    expect(hojas[0].x0).toBeCloseTo(MARCO, 4);
    expect(hojas[3].x1).toBeCloseTo(3 - MARCO, 4);
    expect(hojas[1].x0).toBeLessThan(hojas[0].x1); // se solapan
    expect(hojas.map((h) => h.adelante)).toEqual([false, true, false, true]);
  });
  it('6 bloques: 2 filas de 3, con los parantes entre bloques y las alturas repartidas', () => {
    const { bloques, parantes, error } = armarCarpinteria(modelo('seis'), 1.8, 1.2);
    expect(error).toBe(null);
    expect(bloques).toHaveLength(6);
    expect(parantes).toHaveLength(1 + 2 + 2); // 1 entre filas + 2 por fila
    const arriba = bloques.filter((b) => b.fila === 1);
    expect(arriba.every((b) => b.tipo === 'proyectante')).toBe(true);
    const h = (1.2 - 2 * MARCO - PARANTE) / 2;
    expect(arriba[0].y1 - arriba[0].y0).toBeCloseTo(h, 4);
  });
  it('una fila de alto fijo y la otra reparte; si no entra, avisa', () => {
    const c = modelo('corredizaConFijo'); // abajo reparte, arriba 0,40
    const { bloques } = armarCarpinteria(c, 1.5, 1.5);
    expect(bloques[1].y1 - bloques[1].y0).toBeCloseTo(0.4, 4);
    expect(armarCarpinteria({ filas: [{ alto: 1.4, bloques: [{}] }, { alto: 0.4, bloques: [{}] }] }, 1.5, 1.5).error).toMatch(/no entran/);
  });
  it('vidrio repartido 3 × 2: 6 vidrios por hoja', () => {
    const c = { filas: [{ alto: 0, bloques: [{ tipo: 'batiente', hojas: 1, vidrio: { columnas: 3, filas: 2 } }] }] };
    expect(armarCarpinteria(c, 0.9, 2).bloques[0].hojasDibujo[0].vidrios).toHaveLength(6);
    expect(describirCarpinteria(c)).toBe('De abrir de 1 hoja (vidrio repartido 3×2)');
  });
  it('lo guardado se completa y se acota (tipos, hojas)', () => {
    const c = completarCarpinteria({ filas: [{ bloques: [{ tipo: 'raro', hojas: 40 }, { tipo: 'corrediza', hojas: 9 }] }] });
    expect(c.filas[0].bloques[0].tipo).toBe('fijo');
    expect(c.filas[0].bloques[1].hojas).toBe(2);
  });
  it('resumen: hojas que abren y m² de vidrio (la ciega no suma vidrio)', () => {
    expect(resumenCarpinteria(modelo('puertaCiega'), 0.9, 2.05).m2Vidrio).toBe(0);
    expect(resumenCarpinteria(modelo('batiente2'), 1.2, 1.1).hojas).toBe(2);
  });
});
