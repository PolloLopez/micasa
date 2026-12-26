// Tests v1.167: los paneles atornillados, contando los tornillos. Correr con: npm test
import { describe, it, expect } from 'vitest';
import { rigidezDeTornillo, rigidezDePanelesEnPlanta, filasDeTornillos, PANELES_INICIALES } from './panelesAtornillados.js';
import { rigidezDeLaObra } from './rigidez.js';
import { generarEstructura, listarPiezas } from './estructura.js';
import { CATALOGO_INICIAL } from './presupuesto.js';
import { resolverCatalogo } from './perfiles.js';
import { PARAMS_INICIALES as P, ABERTURAS_INICIALES } from './parametrosIniciales.js';

// Chapa simple en la cresta, 2,5 por m, sin costura (v1.217: lo de fábrica)
const COVER = { ...PANELES_INICIALES };
// Una planta de 2,3 m y 4,4 m de largo, con perfiles abajo, a 0,75 m, a 1,90 m (cada 1,15) y arriba.
const filas = [0, 0.75, 1.9, 2.3].map((y) => ({ desde: 0, hasta: 4.4, y }));
const planta = { desde: 0, hasta: 2.3 };

describe('v1.167: cada tornillo', () => {
  it('en el valle frena mucho más que en la cresta (la teoría de Leandro)', () => {
    const cresta = rigidezDeTornillo(COVER);
    const valle = rigidezDeTornillo({ ...COVER, donde: 'valle' });
    expect(cresta.libre).toBe(38); // v1.217: chapa simple, solo la cresta en el aire
    expect(valle.libre).toBe(0); // en el valle apoya plana en el perfil
    expect(valle.k / cresta.k).toBeGreaterThan(5);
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
    expect(k({ donde: 'valle' })).toBeGreaterThan(base * 5);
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

describe('v1.217: chapa simple o panel sándwich', () => {
  it('el sándwich y la chapa simple en el valle trabajan apretados (sin tramo en el aire)', () => {
    expect(rigidezDeTornillo({ ...COVER, tipoChapa: 'sandwich' }).libre).toBe(0);
    expect(rigidezDeTornillo({ ...COVER, donde: 'valle' }).libre).toBe(0);
    expect(rigidezDeTornillo({ ...COVER, tipoChapa: 'sandwich' }).k).toBeGreaterThan(5 * rigidezDeTornillo(COVER).k);
  });
  it('chapa simple en el valle, 4 por m en perfiles cada 1,15 m: una planta de 4,4 m traba en serio', () => {
    const r = rigidezDePanelesEnPlanta(filas, [], planta, 4.4, { ...COVER, donde: 'valle', tornillosPorMetro: 4 });
    expect(r.k).toBeGreaterThan(1000); // N/mm: del orden de la de varias diagonales
  });
});
