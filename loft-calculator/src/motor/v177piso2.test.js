// v1.177: una transversal de piso agregada a la altura del entrepiso es del piso 2 (y de hierro).
import { describe, it, expect } from 'vitest';
import { generarEstructura, listarPiezas } from './estructura.js';
import { PARAMS_INICIALES as P, ABERTURAS_INICIALES } from './parametrosIniciales.js';
import { CATALOGO_INICIAL } from './presupuesto.js';

const yEntrepiso = P.elevacion + (P.alturaPiso2 ?? 2.4);
const armar = (cambios) => listarPiezas(generarEstructura({ ...P, ...cambios }, ABERTURAS_INICIALES, CATALOGO_INICIAL));
const transversal = (id, y) => ({ id, tipo: 'transv-piso', grupos: ['piso'], desde: [0.5, y, -0.8], hasta: [1.05, y, -0.8], insumo: 'transversalPiso' });

describe('agregadas del piso en su piso (v1.177)', () => {
  it('a la altura del entrepiso pasa a "Transversal de piso 2", grupo piso2 y su renglón', () => {
    const p = armar({ piezasAgregadas: [transversal('agr:1', yEntrepiso)] }).find((x) => x.id === 'agr:1');
    expect(p.tipo).toBe('transv-piso2');
    expect(p.grupos).toEqual(['piso2']);
    expect(p.insumo).toBe('transversalPiso2');
    expect(p.madera).toBeFalsy();
  });
  it('en la planta baja no cambia', () => {
    const p = armar({ piezasAgregadas: [transversal('agr:1', P.elevacion)] }).find((x) => x.id === 'agr:1');
    expect(p.tipo).toBe('transv-piso');
    expect(p.grupos).toEqual(['piso']);
  });
  it('subida con "mover" (editada) también pasa al piso 2', () => {
    const p = armar({ piezasAgregadas: [transversal('agr:1', P.elevacion)],
      piezasEditadas: { 'agr:1': { recorteInicio: 0, recorteFin: 0, moverX: 0, moverY: yEntrepiso - P.elevacion, moverZ: 0, perfil: null, perfilLista: null } } })
      .find((x) => x.id === 'agr:1');
    expect(p.tipo).toBe('transv-piso2');
  });
  it('con tirantes de madera en el piso 2: un tirante agregado con perfil de hierro a mano no es de madera', () => {
    const tirante = { id: 'agr:2', tipo: 'piso2', grupos: ['piso2'], desde: [0.5, yEntrepiso, -1], hasta: [0.5, yEntrepiso, 1], insumo: 'piso2' };
    const sinPerfil = armar({ tirantesPiso2: 'madera', piezasAgregadas: [tirante] }).find((x) => x.id === 'agr:2');
    expect(sinPerfil.madera).toBe(true); // el de siempre sigue de madera
    const conPerfil = armar({ tirantesPiso2: 'madera', piezasAgregadas: [tirante],
      piezasEditadas: { 'agr:2': { recorteInicio: 0, recorteFin: 0, moverX: 0, moverY: 0, moverZ: 0, perfil: null, perfilLista: 'perfil-4' } } })
      .find((x) => x.id === 'agr:2');
    expect(conPerfil.madera).toBeFalsy();
  });
});
