// Tests v1.164: paredes elegidas a mano para varias piezas. Correr con: npm test
import { describe, it, expect } from 'vitest';
import { conParedesAMano, cambiarParedesAMano } from './paredesAMano.js';
import { generarEstructura, listarPiezas } from './estructura.js';
import { planosDeParedes, paredesDePieza, piezasDelGrupo } from './gruposDeObra.js';
import { CATALOGO_INICIAL } from './presupuesto.js';
import { PARAMS_INICIALES as P, ABERTURAS_INICIALES } from './parametrosIniciales.js';

describe('v1.164: lo elegido a mano', () => {
  it('sumar deja la pieza en las dos paredes; sacar se la quita; "como la app" lo borra', () => {
    let m = cambiarParedesAMano({}, ['col:1', 'col:1~2', 'agr:9'], 'A', 'sumar');
    expect(m).toEqual({ 'col:1': { suma: ['A'] }, 'agr:9': { suma: ['A'] } });
    m = cambiarParedesAMano(m, ['col:1'], 'D', 'sacar');
    expect(m['col:1']).toEqual({ suma: ['A'], saca: ['D'] });
    m = cambiarParedesAMano(m, ['col:1'], 'A', 'app');
    expect(m['col:1']).toEqual({ saca: ['D'] });
    m = cambiarParedesAMano(m, ['col:1'], 'D', 'app');
    expect(m['col:1']).toBeUndefined();
  });
  it('a la pieza (y a sus tramos) se le suman y quitan paredes', () => {
    const p = { id: 'col:1~2', grupos: ['C', 'D'] };
    expect(conParedesAMano(p, { 'col:1': { suma: ['A'], saca: ['D'] } }).grupos).toEqual(['C', 'A']);
    expect(conParedesAMano(p, {})).toBe(p);
  });
});

describe('v1.164: en la obra armada', () => {
  const base = listarPiezas(generarEstructura(P, ABERTURAS_INICIALES, CATALOGO_INICIAL));
  const columna = base.find((p) => p.tipo === 'columna' && p.grupos.length === 1); // una columna de una sola pared
  const lado = columna.grupos[0];
  const otra = ['A', 'B', 'C', 'D'].find((l) => l !== lado);
  it('sumada a otra pared: queda en las dos (también para elegir por pared)', () => {
    const params = { ...P, paredesAMano: cambiarParedesAMano({}, [columna.id], otra, 'sumar') };
    const piezas = listarPiezas(generarEstructura(params, ABERTURAS_INICIALES, CATALOGO_INICIAL));
    const ahora = piezas.find((p) => p.id === columna.id);
    expect(ahora.grupos).toEqual(expect.arrayContaining([lado, otra]));
    const planos = planosDeParedes(piezas);
    expect(paredesDePieza(ahora, planos)).toEqual(expect.arrayContaining([lado, otra]));
    expect(piezasDelGrupo(piezas, otra, planos).map((p) => p.id)).toContain(columna.id);
  });
  it('sacada de su pared: ya no se elige con esa pared aunque esté en su plano', () => {
    const params = { ...P, paredesAMano: cambiarParedesAMano({}, [columna.id], lado, 'sacar') };
    const piezas = listarPiezas(generarEstructura(params, ABERTURAS_INICIALES, CATALOGO_INICIAL));
    expect(piezasDelGrupo(piezas, lado, planosDeParedes(piezas)).map((p) => p.id)).not.toContain(columna.id);
  });
});
