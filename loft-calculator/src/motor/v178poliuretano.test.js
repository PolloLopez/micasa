// v1.178: chapa común + poliuretano proyectado; cada uno por m² o con el total presupuestado.
import { describe, it, expect } from 'vitest';
import { sistemaChapaPoliuretano } from './sistemaPorCapas.js';
import { generarEstructura } from './estructura.js';
import { CATALOGO_INICIAL, calcularPresupuesto, conTotalPresupuestado } from './presupuesto.js';
import { normalizarCatalogo } from './migracion.js';
import { planDeCompra } from './proveedores.js';
import { filasDeLaLista, PROPIO } from './listaCompras.js';
import { PARAMS_INICIALES as P, ABERTURAS_INICIALES } from './parametrosIniciales.js';
import { LADOS } from './constantes.js';

const conChapa = (idChapa) => ({ ...P, paredes: Object.fromEntries(LADOS.map((l) => [l, { ...P.paredes[l], panel: idChapa, panelInterior: '' }])) });

describe('v1.178: chapa común + poliuretano proyectado', () => {
  const nuevos = sistemaChapaPoliuretano(CATALOGO_INICIAL);
  const [chapa, pu] = nuevos;
  it('arma la chapa y una capa de poliuretano con 1 m² por m² de chapa', () => {
    expect(chapa.nombre).toBe('Chapa común + poliuretano proyectado');
    expect(pu).toMatchObject({ nombre: 'Poliuretano proyectado', unidad: 'm²', coeficiente: 1, modo: 'estimado', base: `rev:${chapa.id}` });
  });
  it('la forma de precio sobrevive a la migración (y la inválida vuelve a "por unidad")', () => {
    const cat = normalizarCatalogo([...CATALOGO_INICIAL, { ...chapa, precioComo: 'total', totalPresupuestado: 900000 }, { ...pu, precioComo: 'raro', totalPresupuestado: -5 }]);
    expect(cat.find((i) => i.id === chapa.id)).toMatchObject({ precioComo: 'total', totalPresupuestado: 900000 });
    expect(cat.find((i) => i.id === pu.id)).toMatchObject({ precioComo: 'unidad', totalPresupuestado: 0 });
  });
  it('por m²: chapa y poliuretano con su precio; los m² del poliuretano son los netos de las paredes', () => {
    const cat = normalizarCatalogo([...CATALOGO_INICIAL, { ...chapa, precio: 10000 }, { ...pu, precio: 20000 }]);
    const e = generarEstructura(conChapa(chapa.id), ABERTURAS_INICIALES, cat);
    const { items } = calcularPresupuesto(e, cat);
    const m2 = e.paredes.reduce((a, p) => a + p.superficieNeta, 0);
    const itemPu = items.find((i) => i.id === pu.id);
    expect(itemPu.cantidad).toBe(Math.ceil(m2 - 1e-9));
    expect(itemPu.subtotal).toBe(itemPu.cantidad * 20000);
    expect(items.find((i) => i.id === chapa.id).subtotal).toBeGreaterThan(0);
  });
  it('total presupuestado: el renglón vale ese total y muestra cuánto sale el m²', () => {
    const cat = normalizarCatalogo([...CATALOGO_INICIAL, chapa, { ...pu, precioComo: 'total', totalPresupuestado: 1500000 }]);
    const e = generarEstructura(conChapa(chapa.id), ABERTURAS_INICIALES, cat);
    const { items } = calcularPresupuesto(e, cat);
    const itemPu = items.find((i) => i.id === pu.id);
    expect(itemPu.subtotal).toBeCloseTo(1500000, 4);
    expect(itemPu.precio).toBeCloseTo(1500000 / itemPu.cantidad, 6);
    expect(itemPu.sinPrecio).toBe(false);
    expect(itemPu.detalle).toContain('total presupuestado');
  });
  it('total sin cargar: falta el precio (no suma)', () => {
    const r = conTotalPresupuestado({ id: 'x', cantidad: 10, precio: 5, precioComo: 'total', totalPresupuestado: 0, detalle: '' });
    expect(r.precio).toBe(0);
    expect(r.sinPrecio).toBe(true);
  });
  it('en el plan de compra va "Presupuestado aparte" (no se reparte entre proveedores)', () => {
    const items = [{ id: 'pu', nombre: 'Poliuretano proyectado', cantidad: 50, unidad: 'm²', precio: 30000, precioDesdeTotal: true, categoria: 'accesorio' }];
    const catalogo = [{ id: 'prov-1', categoria: 'proveedor', nombre: 'Uno' }];
    const plan = planDeCompra(items, catalogo);
    expect(plan).not.toBeNull();
    const aparte = plan.compras.find((c) => c.proveedor.id === 'aparte');
    expect(aparte.total).toBe(1500000);
    expect(plan.total).toBe(1500000);
    expect(plan.nadieVende).toEqual([]);
  });
  it('en la lista de compras va con su precio propio ("presupuestado aparte"), no "nadie lo vende"', () => {
    const items = [{ id: 'pu', nombre: 'Poliuretano proyectado', cantidad: 50, unidad: 'm²', precio: 30000, precioDesdeTotal: true, categoria: 'accesorio' }];
    const [f] = filasDeLaLista({ items, proveedores: [{ id: 'prov-1', nombre: 'Uno' }] });
    expect(f).toMatchObject({ proveedor: PROPIO, aparte: true, subtotal: 1500000 });
  });
  it('con la misma chapa en el techo, el poliuretano suma también los m² del techo', () => {
    const cat = normalizarCatalogo([...CATALOGO_INICIAL, chapa, { ...pu, precio: 1 }]);
    const soloParedes = calcularPresupuesto(generarEstructura(conChapa(chapa.id), ABERTURAS_INICIALES, cat), cat).items.find((i) => i.id === pu.id);
    const conTecho = calcularPresupuesto(generarEstructura({ ...conChapa(chapa.id), panelTecho: chapa.id }, ABERTURAS_INICIALES, cat), cat).items.find((i) => i.id === pu.id);
    expect(conTecho.cantidad).toBeGreaterThan(soloParedes.cantidad + 10);
  });
});
