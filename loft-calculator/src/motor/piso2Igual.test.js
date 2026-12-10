// Tests v1.165: "el piso 2 será igual que el de abajo". Correr con: npm test
import { describe, it, expect } from 'vitest';
import { piso2IgualAlDeAbajo } from './piso2Igual.js';
import { INSUMO } from './constantes.js';

// Como el proyecto de Leandro del 08-12: abajo hierro cada 0,6 m; arriba madera cada 0,2 m, apoyados, a eje.
const params = {
  tirantesPiso: 'hierro', tirantesPiso2: 'madera', separacionPiso: 0.6, separacionPiso2: 0.2,
  separacionTransversalesPiso: 1.2, separacionTransversalesPiso2: 0.75, cubiertaPiso: 'osb', cubiertaPiso2: 'osb',
  espesorFenolicoPiso: 18, espesorFenolicoPiso2: 18,
  uniones: { enteras: { tirantesTransversales: 'transversales', tirantesTransversales2: 'apoyados', bordesTirantes: 'bordes', bordesTirantes2: 'bordes' },
    ras: { piso: 'ras', piso2: 'eje', techo: 'eje' } },
};
const catalogo = [
  { id: INSUMO.PISO, perfilId: 'perfil-4', perfil: 'Perfil C 80x40x1.6' },
  { id: INSUMO.PISO_2, perfilId: 'perfil-9', perfil: 'Perfil C 100x45x2.0' },
  { id: INSUMO.TRANSVERSAL_PISO, perfilId: 'perfil-4', perfil: 'Perfil C 80x40x1.6' },
  { id: INSUMO.TRANSVERSAL_PISO_2, perfilId: 'perfil-4', perfil: 'Perfil C 80x40x1.6' },
];

describe('v1.165: piso 2 igual que la planta baja', () => {
  it('copia tirantes, separaciones, cómo se arma y el perfil (solo lo que es distinto)', () => {
    const r = piso2IgualAlDeAbajo(params, catalogo);
    expect(Object.fromEntries(r.params)).toEqual({
      tirantesPiso2: 'hierro', separacionPiso2: 0.6, separacionTransversalesPiso2: 1.2,
      'uniones.enteras.tirantesTransversales2': 'transversales',
      'uniones.ras': { piso: 'ras', piso2: 'ras', techo: 'eje' },
    });
    expect(r.perfiles).toEqual([[INSUMO.PISO_2, { perfilId: 'perfil-4', perfil: 'Perfil C 80x40x1.6' }]]);
    expect(r.distintos).toBe(6);
  });
  it('si ya son iguales, no hay nada que cambiar', () => {
    const igual = { ...params, tirantesPiso2: 'hierro', separacionPiso2: 0.6, separacionTransversalesPiso2: 1.2,
      uniones: { enteras: { ...params.uniones.enteras, tirantesTransversales2: 'transversales' }, ras: { piso: 'ras', piso2: 'ras' } } };
    const cat = catalogo.map((i) => (i.id === INSUMO.PISO_2 ? { ...i, perfilId: 'perfil-4', perfil: 'Perfil C 80x40x1.6' } : i));
    expect(piso2IgualAlDeAbajo(igual, cat).distintos).toBe(0);
  });
});
