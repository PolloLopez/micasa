// Tests v1.135: al volver a pedir N columnas en una pared, las sacadas a mano vuelven. Correr con: npm test
import { describe, it, expect } from 'vitest';
import { devolverColumnasDeLaPared, ladoDeColumnas, columnasSacadasPorPared } from './columnasDeVuelta.js';
import { generarEstructura, listarPiezas } from './estructura.js';
import { PARAMS_INICIALES as P, ABERTURAS_INICIALES } from './parametrosIniciales.js';
import { CATALOGO_INICIAL } from './presupuesto.js';

const columnasDe = (params, lado) => listarPiezas(generarEstructura(params, ABERTURAS_INICIALES, CATALOGO_INICIAL))
  .filter((p) => p.id.startsWith('col:') && p.grupos.includes(lado)).map((p) => p.id.split('~')[0]);

describe('v1.135: columnas que vuelven', () => {
  it('reconoce la ruta de columnas de una pared', () => {
    expect(ladoDeColumnas('paredes.A.separacionVerticales')).toBe('A');
    expect(ladoDeColumnas('paredes.A.separacionMontantes')).toBe(null);
  });
  it('saco una columna del Frente y vuelvo a pedir las columnas: vuelve (y las de otra pared siguen sacadas)', () => {
    const delFrente = columnasDe(P, 'A');
    const deB = columnasDe(P, 'B').find((id) => !delFrente.includes(id));
    const sacada = delFrente.find((id) => !columnasDe(P, 'B').includes(id) && !columnasDe(P, 'D').includes(id)) ?? delFrente[1];
    const conSacadas = { ...P, piezasEliminadas: [sacada, deB] };
    expect(columnasDe(conSacadas, 'A')).not.toContain(sacada);
    // "Quiero estas columnas" (la misma separación, como volver a tipear la cantidad).
    const r = devolverColumnasDeLaPared(conSacadas, 'paredes.A.separacionVerticales', ABERTURAS_INICIALES, CATALOGO_INICIAL);
    expect(r.piezasEliminadas).toEqual([deB]);
    expect(columnasDe(r, 'A')).toContain(sacada);
    // Y el aviso de la pared las cuenta: "1 columna de esta pared está sacada a mano".
    expect(columnasSacadasPorPared(conSacadas, ABERTURAS_INICIALES, CATALOGO_INICIAL).A).toEqual([sacada]);
  });
  it('otro cambio no toca las eliminadas', () => {
    const conSacadas = { ...P, piezasEliminadas: ['col:algo'] };
    expect(devolverColumnasDeLaPared(conSacadas, 'paredes.A.separacionMontantes', ABERTURAS_INICIALES, CATALOGO_INICIAL)).toBe(conSacadas);
  });
});
