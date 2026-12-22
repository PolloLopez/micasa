// Tests de los perfiles nuevos (v1.188): T, cajón de dos C, macizos, hierro de construcción, tirante, material y
// pulgadas. Correr con: npm test
import { describe, it, expect } from 'vitest';
import { generarEstructura } from './estructura.js';
import { calcularPresupuesto, CATALOGO_INICIAL } from './presupuesto.js';
import { normalizarCatalogo } from './migracion.js';
import { PARAMS_INICIALES as P } from './parametrosIniciales.js';
import { INSUMO } from './constantes.js';
import { nombrePerfil, kgPorMetro, revisarPerfil, fichaDePerfil, pulgadasAMm, enPulgadas } from './perfiles.js';
import { medidaVista, medidaAlto, esEstructural } from './uniones.js';
import { seccionDeCanto } from './cargasDelPiso.js';
import { seccionDelPerfil } from './rigidez.js';

const C80 = { id: 'c80', categoria: 'hierro', tipo: 'c', a: 80, b: 40, c: 15, espesor: 1.6, largoBarra: 6, precio: 20000 };
const CAJON = { ...C80, id: 'cajon80', tipo: 'cajon' };

describe('cajón de dos C enfrentados (Leandro: "Viga de techo hecha con dos C 80x40x1.6 enfrentados")', () => {
  it('se llama como se pide y mide 80 x 80', () => {
    expect(nombrePerfil(CAJON)).toBe('Cajón de 2 C 80x40x15x1.6 (80x80)');
    expect(revisarPerfil(CAJON)).toBeNull();
    // Una pieza (viga extra) hecha con ese perfil de la lista.
    const pieza = { tipo: 'viga-techo', perfilPared: CAJON.id };
    expect(medidaVista(pieza, [CAJON])).toBeCloseTo(0.08);
    expect(medidaAlto(pieza, [CAJON])).toBeCloseTo(0.08);
    expect(esEstructural(pieza, [CAJON])).toBe(true);
  });

  it('pesa por barra de C (cada pieza lleva dos barras) y dobla como dos C', () => {
    expect(kgPorMetro(CAJON)).toBeCloseTo(kgPorMetro(C80));
    expect(seccionDeCanto(CAJON).I).toBeCloseTo(2 * seccionDeCanto(C80).I);
    expect(seccionDelPerfil(CAJON).inercia).toBeGreaterThan(2 * seccionDelPerfil(C80).inercia);
    expect(fichaDePerfil(CAJON).medidas).toContain('se compran 2 perfiles C por pieza');
  });

  it('el presupuesto pide dos barras de C por cada pieza', () => {
    const e = generarEstructura(P, []);
    const lista = normalizarCatalogo(CATALOGO_INICIAL);
    const conCajon = (perfil) => lista.map((i) => (i.id === INSUMO.COLUMNA ? { ...i, perfilId: perfil.id } : i)).concat(perfil);
    const r1 = calcularPresupuesto(e, conCajon(C80)).items.find((i) => i.id === INSUMO.COLUMNA);
    const r2 = calcularPresupuesto(e, conCajon(CAJON)).items.find((i) => i.id === INSUMO.COLUMNA);
    expect(r2.largosPiezas).toHaveLength(2 * r1.largosPiezas.length);
    expect(r2.cantidad).toBeGreaterThan(r1.cantidad);
    expect(r2.perfil).toBe('Cajón de 2 C 80x40x15x1.6 (80x80)');
  });
});

describe('otras formas y materiales', () => {
  it('T, macizos, construcción y tirante', () => {
    expect(nombrePerfil({ tipo: 't', a: 40, b: 40, espesor: 4.76 })).toBe('Perfil T 40x40x4.76');
    expect(nombrePerfil({ tipo: 'macizoRedondo', a: 12.7 })).toBe('Hierro macizo redondo 1/2"');
    expect(nombrePerfil({ tipo: 'macizoCuadrado', a: 15 })).toBe('Hierro macizo cuadrado 15 mm');
    expect(nombrePerfil({ tipo: 'construccion', a: 8 })).toBe('Hierro de construcción ø8');
    expect(nombrePerfil({ tipo: 'tirante', a: 152.4, b: 50.8 })).toBe('Tirante 2" x 6"');
    // ø8 de construcción ≈ 0,395 kg/m (tabla de los corralones)
    expect(kgPorMetro({ tipo: 'construccion', a: 8 })).toBeCloseTo(0.395, 2);
    expect(seccionDeCanto({ tipo: 'tirante', a: 152.4, b: 50.8 }).madera).toBe(true);
  });

  it('el material cambia el nombre y el peso; uno que no existe no pasa', () => {
    const cano = { tipo: 'cuadrado', a: 40, b: 40, espesor: 1.6 };
    expect(nombrePerfil({ ...cano, material: 'galvanizado' })).toBe('Caño estructural 40x40x1.6 galvanizado');
    expect(kgPorMetro({ ...cano, material: 'madera' })).toBeLessThan(kgPorMetro(cano) / 10);
    expect(revisarPerfil({ ...cano, material: 'oro' })).toBe('Material inválido');
  });

  it('el material se guarda (y el hierro no se escribe)', () => {
    const lista = normalizarCatalogo([...CATALOGO_INICIAL, { ...C80, material: 'galvanizado' }, { ...C80, id: 'h', material: 'hierro' }]);
    expect(lista.find((i) => i.id === 'c80').material).toBe('galvanizado');
    expect(lista.find((i) => i.id === 'h').material).toBeUndefined();
  });
});

describe('pulgadas', () => {
  it('se leen y se escriben', () => {
    expect(pulgadasAMm('1/8"')).toBeCloseTo(3.175);
    expect(pulgadasAMm('1 1/2')).toBeCloseTo(38.1);
    expect(pulgadasAMm('2')).toBeCloseTo(50.8);
    expect(pulgadasAMm('hola')).toBeNull();
    expect(enPulgadas(pulgadasAMm('3/16'))).toBe('3/16"');
  });

  it('la ficha del pedido dice las pulgadas de un macizo, no las de un caño de 1,6', () => {
    expect(fichaDePerfil({ tipo: 'macizoRedondo', a: 12.7, largoBarra: 6 }).medidas).toContain('(1/2")');
    expect(fichaDePerfil({ tipo: 'cuadrado', a: 40, b: 40, espesor: 1.6, largoBarra: 6 }).medidas).not.toContain('"');
  });
});
