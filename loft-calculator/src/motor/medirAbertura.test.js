// Tests v1.156: medir una abertura desde la cara de un perfil. Correr con: npm test
import { describe, it, expect } from 'vitest';
import { perfilesDeReferencia, medidaDesde, corrimientoParaMedida, vanoDeAbertura } from './medirAbertura.js';
import { moverAbertura } from './validacion.js';
import { generarEstructura, listarPiezas } from './estructura.js';
import { CATALOGO_INICIAL } from './presupuesto.js';
import { PARAMS_INICIALES as P, ABERTURAS_INICIALES } from './parametrosIniciales.js';

const piezas = listarPiezas(generarEstructura(P, ABERTURAS_INICIALES, CATALOGO_INICIAL));
const ventana = ABERTURAS_INICIALES.find((a) => a.tipo !== 'puerta') ?? ABERTURAS_INICIALES[0];

describe('v1.156: medir una abertura desde un perfil', () => {
  const refs = perfilesDeReferencia(ventana, piezas, P, CATALOGO_INICIAL);
  it('encuentra perfiles a los costados y abajo / arriba, todos afuera del vano', () => {
    expect(refs.length).toBeGreaterThan(0);
    refs.forEach((r) => expect(medidaDesde(ventana, P, r, 'cara')).toBeGreaterThanOrEqual(-0.006));
    const sentidos = new Set(refs.map((r) => r.sentido));
    expect(sentidos.has('izquierda') || sentidos.has('derecha')).toBe(true);
  });
  it('de la cara al eje hay medio perfil; a la cara de atrás, un perfil entero', () => {
    const r = refs[0];
    expect(medidaDesde(ventana, P, r, 'eje') - medidaDesde(ventana, P, r, 'cara')).toBeCloseTo(r.medio, 6);
    expect(medidaDesde(ventana, P, r, 'atras') - medidaDesde(ventana, P, r, 'cara')).toBeCloseTo(2 * r.medio, 6);
  });
  it('correrla para que mida lo escrito: después mide eso (al cm)', () => {
    const lateral = refs.find((r) => r.sentido === 'izquierda' || r.sentido === 'derecha');
    const { du, dv } = corrimientoParaMedida(ventana, P, lateral, 'cara', medidaDesde(ventana, P, lateral, 'cara') + 0.1);
    const movida = moverAbertura(ventana, P, du, dv);
    expect(medidaDesde(movida, P, lateral, 'cara')).toBeCloseTo(medidaDesde(ventana, P, lateral, 'cara') + 0.1, 2);
  });
  it('antepecho desde la cara de arriba de un perfil de abajo', () => {
    const abajo = { pieza: {}, sentido: 'abajo', posicion: 0, medio: 0.04 }; // el borde de piso (eje en la elevación)
    expect(medidaDesde(ventana, P, abajo, 'cara')).toBeCloseTo(vanoDeAbertura(ventana, P).abajo - 0.04, 6);
    const { dv } = corrimientoParaMedida(ventana, P, abajo, 'cara', 1);
    expect(moverAbertura(ventana, P, 0, dv).alturaAntepecho).toBeCloseTo(1.04, 2);
  });
});

describe('v1.156: lo que no sirve para medir', () => {
  it('una mesada pegada a la pared no aparece como perfil de referencia', () => {
    const v = vanoDeAbertura(ventana, P);
    const mesada = { id: 'mesada:1', tipo: 'mesada', desde: [0, 0, 0], hasta: [0, 0, 0] };
    const lado = { A: [[-P.largo / 2, P.ancho / 2], [1, 0]] }[ventana.lado];
    if (!lado) return; // la ventana de ejemplo es de otra pared: alcanza con que no se rompa
    mesada.desde = [lado[0][0] + v.inicio + 0.1, 0.9, lado[0][1]];
    mesada.hasta = [lado[0][0] + v.fin - 0.1, 0.9, lado[0][1]];
    expect(perfilesDeReferencia(ventana, [mesada], P, CATALOGO_INICIAL)).toEqual([]);
  });
});

describe('v1.180: apoyar una ventana sobre un horizontal', () => {
  it('con distancia 0 desde la cara de arriba del perfil de abajo, la ventana queda apoyada (mide 0)', () => {
    const refs = perfilesDeReferencia(ventana, piezas, P, CATALOGO_INICIAL);
    const abajo = refs.find((r) => r.sentido === 'abajo');
    expect(abajo).toBeTruthy();
    const { du, dv } = corrimientoParaMedida(ventana, P, abajo, 'cara', 0);
    expect(du).toBeCloseTo(0, 6); // no se corre de costado
    const apoyada = moverAbertura(ventana, P, du, dv);
    expect(medidaDesde(apoyada, P, abajo, 'cara')).toBeCloseTo(0, 2);
  });
});
