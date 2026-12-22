// Tests v1.105: despiece del OSB del piso (juntas sobre tirantes, filas trabadas, cortes y placas). Correr con: npm test
import { describe, it, expect } from 'vitest';
import { despieceOsb, textoPedidoOsb, ejesDelPiso } from './despieceOsb.js';
import { generarEstructura } from './estructura.js';
import { PARAMS_INICIALES as P, ABERTURAS_INICIALES } from './parametrosIniciales.js';

const rect = (largo, ancho) => ({ origen: [-largo / 2, -ancho / 2], u: [1, 0], largoU: largo, v: [0, 1], largoV: ancho });
const tirantesCada = (largo, ancho, sep) => {
  const r = [];
  for (let a = sep; a < largo - 1e-6; a += sep) r.push({ desde: [-largo / 2 + a, 0, -ancho / 2], hasta: [-largo / 2 + a, 0, ancho / 2] });
  return r;
};

describe('v1.105: despiece del OSB del piso', () => {
  it('los tirantes cruzan el lado corto: las placas van con el largo cruzándolos', () => {
    expect(ejesDelPiso(rect(7.5, 4.5))).toMatchObject({ largoA: 7.5, largoB: 4.5 });
  });
  it('con tirantes cada 0,61 las juntas caen justo en un tirante (2,44 = 4 × 0,61) y las filas van trabadas', () => {
    const d = despieceOsb(rect(4.88, 2.44), tirantesCada(4.88, 2.44, 0.61));
    expect(d.filas).toBe(2);
    const fila1 = d.placas.filter((p) => p.fila === 1).map((p) => p.largo);
    const fila2 = d.placas.filter((p) => p.fila === 2).map((p) => p.largo);
    expect(fila1).toEqual([2.44, 2.44]);
    expect(fila2).toEqual([1.22, 2.44, 1.22]); // trabada: arranca con media placa
    expect(d.sinApoyo).toBe(0);
    expect(d.enteras).toBe(3);
    expect(d.compradas).toBe(4); // las dos medias salen de una placa
  });
  it('cada junta cae sobre un tirante (o en el borde)', () => {
    const d = despieceOsb(rect(7.5, 4.5), tirantesCada(7.5, 4.5, 0.5));
    d.placas.forEach((p) => {
      expect(d.apoyos.some((x) => Math.abs(x - p.a0) < 0.002)).toBe(true);
      expect(d.apoyos.some((x) => Math.abs(x - p.a1) < 0.002)).toBe(true);
      expect(p.largo).toBeLessThanOrEqual(2.44 + 1e-9);
    });
    // la última fila, angosta: 4,5 − 3 × 1,22 = 0,84
    expect(d.placas.filter((p) => p.fila === 4).every((p) => Math.abs(p.ancho - 0.84) < 1e-9)).toBe(true);
    expect(d.m2).toBeCloseTo(7.5 * 4.5, 6);
  });
  it('sin tirantes a menos de 2,44: la placa queda sin apoyo y se avisa', () => {
    const d = despieceOsb(rect(6, 1.22), []);
    expect(d.sinApoyo).toBeGreaterThan(0);
  });
  it('el hueco de la escalera: lo que cae entero adentro no se pide, lo que toca se recorta', () => {
    const r = rect(4.88, 2.44);
    const d = despieceOsb(r, tirantesCada(4.88, 2.44, 0.61), [{ x1: -2.44, x2: 0.5, z1: -1.22, z2: 0 }]);
    expect(d.placas.some((p) => p.fila === 1 && p.a0 === 0)).toBe(false); // la primera de la fila 1 cae entera en el hueco
    expect(d.placas.some((p) => p.recorte)).toBe(true);
  });
  it('con la obra de fábrica: el piso sale del rectángulo y los tirantes de la estructura', () => {
    const e = generarEstructura(P, ABERTURAS_INICIALES);
    const d = despieceOsb(e.plantaPiso, e.piso.tirantes);
    expect(d.m2).toBeCloseTo(e.plantaPiso.largoU * e.plantaPiso.largoV, 3);
    expect(d.compradas).toBeGreaterThan(0);
    const texto = textoPedidoOsb([{ nombre: 'Piso', d }], 'Loft');
    expect(texto).toMatch(/Total: \d+ placas/);
  });
});

describe('v1.127: placas fenólicas del piso', () => {
  it('mismo despiece que el OSB, con su espesor; un renglón por piso y el OSB que queda', async () => {
    const { generarEstructura } = await import('./estructura.js');
    const { PARAMS_INICIALES: P0, ABERTURAS_INICIALES } = await import('./parametrosIniciales.js');
    const { calcularPresupuesto, CATALOGO_INICIAL } = await import('./presupuesto.js');
    const { despiecesDeLaObra } = await import('./despieceOsb.js');
    const { validarParametros } = await import('./validacion.js');
    const P = { ...P0, cubiertaPiso: 'fenolico', espesorFenolicoPiso: 15 };
    const e = generarEstructura(P, ABERTURAS_INICIALES, CATALOGO_INICIAL);
    const d = despiecesDeLaObra(e);
    const piso = d.find((x) => x.clave === 'piso');
    expect(piso).toMatchObject({ material: 'fenolico', espesor: 15 });
    const { items } = calcularPresupuesto(e, CATALOGO_INICIAL);
    const fen = items.find((i) => i.id === 'fenolicoPiso');
    expect(fen.cantidad).toBe(piso.d.compradas);
    expect(fen.perfil).toMatch(/15 mm/);
    expect(items.find((i) => i.id === 'osb').cantidad).toBe(d.filter((x) => x.material === 'osb').reduce((a, x) => a + x.d.compradas, 0));
    expect(validarParametros({ ...P, espesorFenolicoPiso: 2 }, ABERTURAS_INICIALES)).toHaveProperty('espesorFenolicoPiso');
  });
});

describe('tirantes reales (v1.202)', () => {
  it('cuenta los tirantes agregados a mano y avisa la luz más grande', async () => {
    const { generarEstructura } = await import('./estructura.js');
    const { PARAMS_INICIALES: P0, ABERTURAS_INICIALES } = await import('./parametrosIniciales.js');
    const { CATALOGO_INICIAL } = await import('./presupuesto.js');
    const { despiecesDeLaObra: despieces } = await import('./despieceOsb.js');
    const P = { ...P0, cubiertaPiso: 'fenolico' };
    const e0 = generarEstructura(P, ABERTURAS_INICIALES, CATALOGO_INICIAL);
    const piso0 = despieces(e0).find((x) => x.clave === 'piso');
    // Se sacan todos los tirantes de la app: el despiece se queda con los bordes y avisa la luz.
    const tirantes = e0.piso.tirantes.map((t) => t.id);
    const e1 = generarEstructura({ ...P, piezasEliminadas: tirantes }, ABERTURAS_INICIALES, CATALOGO_INICIAL);
    const piso1 = despieces(e1).find((x) => x.clave === 'piso');
    expect(piso1.d.apoyos.length).toBeLessThan(piso0.d.apoyos.length);
    expect(piso1.d.luzMaxima).toBeGreaterThan(piso0.d.luzMaxima);
    // Uno agregado a mano en el medio, como los de la app (a lo largo de "b"): cuenta como apoyo.
    const t = e0.piso.tirantes[Math.floor(tirantes.length / 2)];
    const agregado = { id: 'agr:1', tipo: 'piso', grupos: ['piso'], desde: t.desde, hasta: t.hasta, insumo: 'piso' };
    const e2 = generarEstructura({ ...P, piezasEliminadas: tirantes, piezasAgregadas: [agregado] }, ABERTURAS_INICIALES, CATALOGO_INICIAL);
    expect(despieces(e2).find((x) => x.clave === 'piso').d.apoyos.length).toBe(piso1.d.apoyos.length + 1);
  });
});

