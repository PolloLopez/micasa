// Tests v1.167: los paneles atornillados, contando los tornillos. Correr con: npm test
import { describe, it, expect } from 'vitest';
import { rigidezDeTornillo, rigidezDePanelesEnPlanta, filasDeTornillos, PANELES_INICIALES } from './panelesAtornillados.js';
import { rigidezDeLaObra } from './rigidez.js';
import { generarEstructura, listarPiezas } from './estructura.js';
import { CATALOGO_INICIAL } from './presupuesto.js';
import { resolverCatalogo } from './perfiles.js';
import { PARAMS_INICIALES as P, ABERTURAS_INICIALES } from './parametrosIniciales.js';

// Cover LS de Leandro: 30 mm, cresta, 2,5 por m, sin costura (v1.216: estos casos, como chapa simple: sin chapa de adentro)
const COVER = { ...PANELES_INICIALES, chapaInterior: false };
// Una planta de 2,3 m y 4,4 m de largo, con perfiles abajo, a 0,75 m, a 1,90 m (cada 1,15) y arriba.
const filas = [0, 0.75, 1.9, 2.3].map((y) => ({ desde: 0, hasta: 4.4, y }));
const planta = { desde: 0, hasta: 2.3 };

describe('v1.167: cada tornillo', () => {
  it('en el valle frena mucho más que en la cresta (la teoría de Leandro)', () => {
    const cresta = rigidezDeTornillo(COVER);
    const valle = rigidezDeTornillo({ ...COVER, donde: 'valle' });
    expect(cresta.libre).toBe(68);
    expect(valle.libre).toBe(30);
    expect(valle.k / cresta.k).toBeGreaterThan(10);
  });
  it('el dato del fabricante manda', () => {
    expect(rigidezDeTornillo({ ...COVER, kTornillo: 500 })).toEqual({ k: 500, libre: null, manual: true });
  });
});

describe('v1.167: los paneles de una planta', () => {
  it('suman más con más tornillos, en el valle y con costura', () => {
    const k = (c) => rigidezDePanelesEnPlanta(filas, [], planta, 4.4, { ...COVER, ...c }).k;
    const base = k({});
    expect(base).toBeGreaterThan(0);
    expect(k({ tornillosPorMetro: 5 })).toBeGreaterThan(base);
    expect(k({ donde: 'valle' })).toBeGreaterThan(base * 10);
    expect(k({ donde: 'valle', costura: true })).toBeGreaterThan(k({ donde: 'valle' }) * 3);
  });
  it('una sola fila de tornillos no traba nada', () => {
    expect(rigidezDePanelesEnPlanta([{ desde: 0, hasta: 4.4, y: 0 }], [], planta, 4.4, COVER).k).toBe(0);
  });
  it('una abertura corta los paneles: traban menos', () => {
    const sin = rigidezDePanelesEnPlanta(filas, [], planta, 4.4, COVER);
    const con = rigidezDePanelesEnPlanta(filas, [{ desde: 1, hasta: 3, abajo: 0.9, arriba: 1.8 }], planta, 4.4, COVER);
    expect(con.k).toBeLessThan(sin.k);
  });
  it('la solera inclinada da tornillos a distintas alturas', () => {
    const r = rigidezDePanelesEnPlanta([{ desde: 0, hasta: 4.4, y: 0 }, { desde: 0, hasta: 4.4, y: 2.1, yHasta: 2.5 }], [], { desde: 0, hasta: 2.5 }, 4.4, COVER);
    expect(r.tornillos).toBe(22);
    expect(r.k).toBeGreaterThan(0);
  });
});

describe('v1.167: en la obra', () => {
  const e = generarEstructura(P, ABERTURAS_INICIALES, CATALOGO_INICIAL);
  const cat = resolverCatalogo(CATALOGO_INICIAL);
  it('las filas salen de los perfiles horizontales de la pared', () => {
    const pared = e.paredes.find((w) => w.lado === 'B');
    const f = filasDeTornillos(listarPiezas(e), pared);
    expect(f.length).toBeGreaterThan(1);
    f.forEach((x) => { expect(x.desde).toBeGreaterThanOrEqual(0); expect(x.hasta).toBeLessThanOrEqual(pared.largo + 1e-9); });
  });
  it('con paneles la pared queda más firme; en el valle, más que en la cresta', () => {
    const sin = rigidezDeLaObra(e, listarPiezas(e), cat, 1);
    const cresta = rigidezDeLaObra(e, listarPiezas(e), cat, 1, { paneles: COVER });
    const valle = rigidezDeLaObra(e, listarPiezas(e), cat, 1, { paneles: { ...COVER, donde: 'valle' } });
    sin.paredes.forEach((p) => {
      const c = cresta.paredes.find((x) => x.lado === p.lado);
      const v = valle.paredes.find((x) => x.lado === p.lado);
      expect(c.k).toBeGreaterThanOrEqual(p.k - 1e-6);
      expect(v.k).toBeGreaterThanOrEqual(c.k - 1e-6);
    });
  });
});

describe('v1.216: panel sándwich (la chapa de adentro apoya en el perfil)', () => {
  it('el tornillo trabaja apretado (sin tramo en el aire) y frena decenas de veces más que en la cresta', () => {
    const sandwich = rigidezDeTornillo(PANELES_INICIALES);
    expect(sandwich.libre).toBe(0);
    expect(sandwich.k).toBeGreaterThan(20 * rigidezDeTornillo(COVER).k);
  });
  it('con 4 tornillos por m en perfiles cada 1,15 m, una planta de 4,4 m traba más que su estructura sola', () => {
    const r = rigidezDePanelesEnPlanta(filas, [], planta, 4.4, { ...PANELES_INICIALES, tornillosPorMetro: 4 });
    expect(r.k).toBeGreaterThan(1000); // N/mm: del orden de la de varias diagonales
  });
});

