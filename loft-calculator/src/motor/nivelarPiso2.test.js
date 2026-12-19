// v1.183.6 / v1.183.7: nivelar el piso 2 (hierro a hierro) y la planta baja al ras de los bordes.
import { describe, it, expect } from 'vitest';
import { generarEstructura, listarPiezas } from './estructura.js';
import { CATALOGO_INICIAL } from './presupuesto.js';
import { PARAMS_INICIALES as P, ABERTURAS_INICIALES } from './parametrosIniciales.js';
import { medidaAlto } from './uniones.js';
import { nivelarPiso2, nivelarPlantaBaja, alturaHierroAHierro } from './nivelarPiso2.js';

const aplicar = (p, cambios) => cambios.reduce((q, [k, v]) => ({ ...q, [k]: v }), p);
const arribaDe = (x) => (x.desde[1] + x.hasta[1]) / 2 + medidaAlto(x, CATALOGO_INICIAL) / 2;
const piezas = (p) => listarPiezas(generarEstructura(p, ABERTURAS_INICIALES, CATALOGO_INICIAL));

describe('nivelar los pisos', () => {
  it('piso 2: queda a la medida hierro a hierro, al ras, aunque un transversal estuviera corrido a mano', () => {
    const transv = piezas(P).find((x) => x.tipo === 'transv-piso2');
    if (!transv) return; // el ejemplo sin transversales en el piso 2
    const p = { ...P, piezasEditadas: { [String(transv.id).split('~')[0]]: { recorteInicio: 0, recorteFin: 0, moverX: 0, moverY: 0.06, moverZ: 0, perfil: null, perfilLista: null } } };
    const r = nivelarPiso2(p, ABERTURAS_INICIALES, CATALOGO_INICIAL, 2.385);
    const q = aplicar(p, r.cambios);
    const ps = piezas(q);
    expect(alturaHierroAHierro(ps, CATALOGO_INICIAL, q)).toBeCloseTo(2.385, 4);
    ps.filter((x) => ['marco-piso2', 'transv-piso2'].includes(x.tipo) || (x.tipo === 'piso2' && !x.madera))
      .forEach((x) => expect(arribaDe(x)).toBeCloseTo(r.arriba, 4));
  });
  it('planta baja: un tirante corrido 2 cm abajo vuelve al ras; la altura (elevación) no cambia', () => {
    const tirante = piezas(P).find((x) => x.tipo === 'piso' && !x.madera);
    const id = String(tirante.id).split('~')[0];
    const p = { ...P, piezasEditadas: { [id]: { recorteInicio: 0, recorteFin: 0, moverX: 0, moverY: -0.02, moverZ: 0, perfil: null, perfilLista: null } } };
    const r = nivelarPlantaBaja(p, ABERTURAS_INICIALES, CATALOGO_INICIAL);
    const q = aplicar(p, r.cambios);
    expect(q.elevacion).toBe(P.elevacion);
    expect(r.movidas.some((x) => x.id === id && Math.abs(x.subir - 0.02) < 1e-6)).toBe(true);
    piezas(q).filter((x) => ['marco-piso', 'piso', 'transv-piso'].includes(x.tipo) && !x.madera)
      .forEach((x) => expect(arribaDe(x)).toBeCloseTo(r.arriba, 4));
  });
});
