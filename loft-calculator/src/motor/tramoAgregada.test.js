// v1.192 (Leandro: "no puedo quitar el pedazo que queda atravesando la ventana #6"): un tramo de una agregada se saca solo.
import { describe, it, expect } from 'vitest';
import { generarEstructura, listarPiezas } from './estructura.js';
import { PARAMS_INICIALES as P } from './parametrosIniciales.js';

// Una faja agregada en la pared B (x = 3,7) cruzada por dos verticales agregadas: queda en 3 tramos.
const faja = { id: 'agr:1', tipo: 'horizontal', grupos: ['B'], desde: [3.7, 2, 2], hasta: [3.7, 2, -2], insumo: 'correa' };
const vertical = (n, z) => ({ id: `agr:${n}`, tipo: 'sosten', grupos: ['B'], desde: [3.7, 1, z], hasta: [3.7, 3, z], insumo: 'montante' });
const base = { ...P, piezasAgregadas: [faja, vertical(2, 0.8), vertical(3, -0.8)],
  crucesElegidos: { 'agr:1|agr:2': { forma: 'corta', entera: 'agr:2' }, 'agr:1|agr:3': { forma: 'corta', entera: 'agr:3' } } };
const tramos = (params) => listarPiezas(generarEstructura(params, [])).filter((p) => p.id.startsWith('agr:1~')).map((p) => p.id).sort();

describe('sacar un tramo de una pieza agregada', () => {
  it('la faja queda en 3 tramos y se puede sacar solo el del medio', () => {
    expect(tramos(base)).toEqual(['agr:1~1', 'agr:1~2', 'agr:1~3']);
    expect(tramos({ ...base, piezasEliminadas: ['agr:1~2'] })).toEqual(['agr:1~1', 'agr:1~3']);
  });

  it('lo editado en un tramo (acortarlo) se aplica', () => {
    const largo = (params) => listarPiezas(generarEstructura(params, [])).find((p) => p.id === 'agr:1~1').largo;
    const antes = largo(base);
    const despues = largo({ ...base, piezasEditadas: { 'agr:1~1': { recorteInicio: 0.3, recorteFin: 0, moverX: 0, moverY: 0, moverZ: 0, perfil: null, perfilLista: null } } });
    expect(despues).toBeCloseTo(antes - 0.3, 3);
  });
});
