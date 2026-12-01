// Tests v1.109: puntas de las piezas agregadas (cara de adentro / eje / cara de afuera) y limpiar el proyecto. Correr con: npm test
import { describe, it, expect } from 'vitest';
import { aplicarPuntasAgregadas, piezaEnLaPunta, puntasDeLaPieza, normalizarPuntasAgregadas } from './puntasAgregadas.js';
import { congelarPlano, volverALaDeLaApp, cuentaAMano, esCongelado, normalizarPlanoCongelado } from './limpiarProyecto.js';
import { generarEstructura } from './estructura.js';
import { CATALOGO_INICIAL } from './presupuesto.js';
import { PARAMS_INICIALES as P, ABERTURAS_INICIALES } from './parametrosIniciales.js';
import { migrarParams } from './migracion.js';
import { validarParametros } from './validacion.js';

// Una columna (caño 80×80) en x = 0 y una agregada horizontal que llega a su eje.
const catalogo = [{ id: 'columna', categoria: 'perfil', perfilId: 'p80' }, { id: 'p80', categoria: 'hierro', tipo: 'cuadrado', a: 80, b: 80, espesor: 2 }];
const columna = { id: 'col:0', tipo: 'columna', grupos: ['A'], desde: [0, 0, 0], hasta: [0, 3, 0], largo: 3 };
const agregada = { id: 'agr:1', tipo: 'horizontal', grupos: ['A'], desde: [2, 1, 0], hasta: [0, 1, 0], largo: 2, agregada: true };

describe('v1.109: puntas de las agregadas (Leandro: "llega al lado interno de la pieza que cruza")', () => {
  it('encuentra la pieza que cruza en cada punta', () => {
    expect(piezaEnLaPunta(agregada, 'hasta', [columna, agregada]).otra.id).toBe('col:0');
    expect(piezaEnLaPunta(agregada, 'desde', [columna, agregada])).toBeNull();
    expect(puntasDeLaPieza(agregada, [columna, agregada], { 'agr:1': { hasta: 'cara' } }).hasta).toMatchObject({ modo: 'cara' });
  });
  it('cara de adentro: 4 cm menos (medio 80×80); cara de afuera: 4 cm más; eje: igual', () => {
    const corre = (modo, luz = 0) => aplicarPuntasAgregadas([columna, agregada], { 'agr:1': { hasta: modo } }, catalogo, luz).find((p) => p.id === 'agr:1');
    expect(corre('cara').largo).toBeCloseTo(1.96, 6);
    expect(corre('cara').hasta[0]).toBeCloseTo(0.04, 6);
    expect(corre('afuera').largo).toBeCloseTo(2.04, 6);
    expect(corre('eje').largo).toBeCloseTo(2, 6);
    expect(corre('cara', 0.005).largo).toBeCloseTo(1.955, 6); // con la luz para soldar
  });
  it('es estable: si la punta ya está en la cara, no se acorta dos veces', () => {
    const ya = { ...agregada, hasta: [0.04, 1, 0], largo: 1.96 };
    expect(aplicarPuntasAgregadas([columna, ya], { 'agr:1': { hasta: 'cara' } }, catalogo).find((p) => p.id === 'agr:1').largo).toBeCloseTo(1.96, 6);
  });
  it('con la obra: una agregada copiada de una faja, a la cara de la columna', () => {
    const e0 = generarEstructura(P, ABERTURAS_INICIALES, CATALOGO_INICIAL);
    // de eje a eje entre las dos primeras columnas del frente (A), a 1 m de alto
    const [c1, c2] = e0.columnas.filter((c) => c.grupos.includes('A')).sort((a, b) => a.desde[0] - b.desde[0]);
    const y = P.elevacion + 1;
    const params = { ...P, piezasAgregadas: [{ id: 'agr:1', tipo: 'horizontal', grupos: ['A'], desde: [c1.desde[0], y, c1.desde[2]], hasta: [c2.desde[0], y, c2.desde[2]], insumo: 'correa' }] };
    const sin = generarEstructura(params, ABERTURAS_INICIALES, CATALOGO_INICIAL).agregadas[0];
    const con = generarEstructura({ ...params, puntasAgregadas: { 'agr:1': { desde: 'cara', hasta: 'cara' } } }, ABERTURAS_INICIALES, CATALOGO_INICIAL).agregadas[0];
    expect(sin.largo - con.largo).toBeGreaterThan(0.05); // medio perfil de cada columna
    expect(normalizarPuntasAgregadas({ 'agr:1': { desde: 'cara', hasta: 'eje' }, x: { desde: 'cara' }, 'agr:2': { desde: 'nada' } })).toEqual({ 'agr:1': { desde: 'cara' } });
  });
});

describe('v1.109: guardar el plano y limpiar lo hecho a mano', () => {
  const conMano = { ...P, piezasEliminadas: ['col:1'], piezasEnteras: ['col:2'], crucesElegidos: { 'a|b': { forma: 'corta', entera: 'a' } } };
  it('congelar: la obra no cambia y lo hecho hasta hoy queda congelado (lo nuevo, no)', () => {
    const c = congelarPlano(conMano, '2026-12-01');
    expect(c.piezasEliminadas).toEqual(['col:1']);
    expect(cuentaAMano(c)).toEqual({ total: 3, congeladas: 3, nuevas: 0 });
    expect(esCongelado(c, 'piezasEliminadas', 'col:1')).toBe(true);
    const despues = { ...c, piezasEliminadas: [...c.piezasEliminadas, 'col:9'] };
    expect(cuentaAMano(despues)).toMatchObject({ congeladas: 3, nuevas: 1 });
    expect(validarParametros(migrarParams(c))).toEqual({});
    expect(normalizarPlanoCongelado({ fecha: 'ayer', claves: [] })).toBeNull();
  });
  it('volver a la de la app: se va todo lo hecho a mano (el avance de obra se queda)', () => {
    const v = volverALaDeLaApp({ ...conMano, avancePiezas: { 'col:3': { instalada: true } }, planoCongelado: { fecha: '2026-12-01', claves: [] } });
    expect(cuentaAMano(v).total).toBe(0);
    expect(v.avancePiezas).toEqual({ 'col:3': { instalada: true } });
    expect(v.planoCongelado).toBeNull();
    expect(validarParametros(migrarParams(v))).toEqual({});
  });
});
