// Tests v1.118: correas encima del marco del techo y "pasa por arriba". Correr con: npm test
import { describe, it, expect } from 'vitest';
import { generarEstructura, listarPiezas } from './estructura.js';
import { PARAMS_INICIALES as P, ABERTURAS_INICIALES } from './parametrosIniciales.js';
import { CATALOGO_INICIAL } from './presupuesto.js';
import { eleccionDeCruce } from './comoTermina.js';
import { validarParametros } from './validacion.js';
import { migrarParams } from './migracion.js';

const techo = (params) => generarEstructura({ ...P, techoConBorde: true, ...params }, ABERTURAS_INICIALES, CATALOGO_INICIAL);

describe('v1.118: correas encima del marco (Leandro: "no veo los 5 C sobre los bordes de techo")', () => {
  it('de fábrica: las de las puntas son el borde', () => {
    const e = techo({});
    const n = e.techo.correas.length;
    const e2 = techo({ correasSobreMarco: true });
    expect(e2.techo.correas.length).toBe(n + 2); // las de las puntas también, como C
    expect(e2.techo.bordes.length).toBe(e.techo.bordes.length); // el marco sigue
  });
  it('encima del marco: van más arriba que el borde, ids propios y no se cortan contra él', () => {
    const e = techo({ correasSobreMarco: true });
    const ids = listarPiezas(e).map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length); // sin ids repetidos
    const borde = e.techo.bordes.find((b) => b.id.startsWith('correa-techo:'));
    const arriba = e.techo.correas.find((c) => c.id === `${borde.id}:arriba`);
    expect(arriba).toBeTruthy();
    expect(arriba.desde[1]).toBeGreaterThan(borde.desde[1]);
    expect(e.techo.correas.every((c) => !c.id.includes('~'))).toBe(true); // enteras (apoyadas, no cortadas)
  });
  it('se valida y se migra', () => {
    expect(validarParametros({ ...P, correasSobreMarco: true })).toEqual({});
    expect(validarParametros({ ...P, correasSobreMarco: 'si' }).correasSobreMarco).toBeTruthy();
    expect(migrarParams({ ...P, correasSobreMarco: undefined }).correasSobreMarco).toBe(false);
  });
  it('"pasa por arriba": la otra queda abajo y esta sube', () => {
    expect(eleccionDeCruce('arriba', { id: 'a~2' }, { id: 'b' })).toEqual({ forma: 'debajo', abajo: 'b', mueve: 'a' });
  });
});
