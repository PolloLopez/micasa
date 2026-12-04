// Tests v1.122: altura (antepecho) que se escribe y "mover adentro de la estructura". Correr con: npm test
import { describe, it, expect } from 'vitest';
import { generarEstructura, listarPiezas } from './estructura.js';
import { PARAMS_INICIALES as P, ABERTURAS_INICIALES } from './parametrosIniciales.js';
import { CATALOGO_INICIAL } from './presupuesto.js';
import { fueraDeSuPared } from './vecinosDePieza.js';
import { colocarEntrePerfiles } from './asomanDelRevestimiento.js';
import { EDICION_VACIA } from './edicionPiezas.js';

const armar = (params) => generarEstructura(params, ABERTURAS_INICIALES, CATALOGO_INICIAL);

describe('v1.122', () => {
  it('una faja en su pared no está corrida; corrida 8 cm hacia afuera, sí (y "mover" la vuelve)', () => {
    const e = armar(P);
    expect(fueraDeSuPared(listarPiezas(e).find((p) => p.id === 'horiz:A:2:1'), e.paredes)).toBeNull();
    const params = { ...P, piezasEditadas: { 'horiz:A:2:1': { ...EDICION_VACIA, moverZ: 0.08 } } };
    const e2 = armar(params);
    const faja = listarPiezas(e2).find((p) => p.id === 'horiz:A:2:1');
    const c = fueraDeSuPared(faja, e2.paredes);
    expect(c.lado).toBe('A');
    expect(c.d).toBeCloseTo(0.08, 3);
    const r = colocarEntrePerfiles([{ pieza: faja, mover: c.mover }], params.piezasEditadas, [], EDICION_VACIA);
    const e3 = armar({ ...params, piezasEditadas: r.piezasEditadas });
    expect(fueraDeSuPared(listarPiezas(e3).find((p) => p.id === 'horiz:A:2:1'), e3.paredes)).toBeNull();
  });
  it('subir una agregada a una altura: se mueve en su lugar guardado', () => {
    const insumo = CATALOGO_INICIAL.find((i) => i.categoria === 'perfil').id;
    const ag = { id: 'agr:1', tipo: 'horizontal', grupos: ['A'], desde: [-3, 1, 2.25], hasta: [-2, 1, 2.25], insumo };
    const r = colocarEntrePerfiles([{ pieza: { ...ag, agregada: true }, mover: [0, 0.2, 0] }], {}, [ag], EDICION_VACIA);
    expect(r.piezasAgregadas[0].desde[1]).toBeCloseTo(1.2, 6);
    expect(r.piezasAgregadas[0].hasta[1]).toBeCloseTo(1.2, 6);
  });
});
