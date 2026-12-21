// v1.186.3 (Leandro: "tengo que agregar 3 vigas de techo hechas con dos perfiles C 80x40x1.6 enfrentados, que quedan a
// 1,38 m de las otras").
import { describe, it, expect } from 'vitest';
import { vigasExtra, proponerVigas, MEDIO_C_ENFRENTADO } from './vigasExtra.js';
import { generarEstructura, listarPiezas } from './estructura.js';
import { PARAMS_INICIALES as P, ABERTURAS_INICIALES } from './parametrosIniciales.js';
import { CATALOGO_INICIAL, calcularPresupuesto } from './presupuesto.js';

describe('vigas extra del techo', () => {
  it('proponer cada 1,38 desde la viga de 4,42 en un lado de 7,40: 1,66 · 3,04 · 5,80 (sin pisar los bordes)', () => {
    expect(proponerVigas(4.42, 1.38, 7.4)).toEqual([1.66, 3.04, 5.8]);
  });
  it('solo las que caen sobre el lado, ordenadas y sin repetir', () => {
    expect(vigasExtra({ en: [5.8, 1.66, 1.66, 9, -1] }, 7.4).map((v) => v.d)).toEqual([1.66, 5.8]);
  });
  it('dobles: dos piezas por viga, pegadas a medio ala del eje, con el perfil elegido (y se compran como dos barras)', () => {
    const perfil = CATALOGO_INICIAL.find((c) => c.categoria === 'hierro' && c.tipo === 'c')?.id ?? CATALOGO_INICIAL.find((c) => c.categoria === 'hierro').id;
    const base = { ...P, vigasTechoExtra: { en: [1.66], doble: false, perfil: '' } };
    const doble = { ...P, vigasTechoExtra: { en: [1.66], doble: true, perfil } };
    const simples = listarPiezas(generarEstructura(base, ABERTURAS_INICIALES, CATALOGO_INICIAL)).filter((p) => String(p.id).startsWith('viga-extra'));
    const dobles = listarPiezas(generarEstructura(doble, ABERTURAS_INICIALES, CATALOGO_INICIAL)).filter((p) => String(p.id).startsWith('viga-extra'));
    expect(simples).toHaveLength(1);
    expect(dobles).toHaveLength(2);
    const sep = Math.hypot(dobles[0].desde[0] - dobles[1].desde[0], dobles[0].desde[2] - dobles[1].desde[2]);
    expect(sep).toBeCloseTo(2 * MEDIO_C_ENFRENTADO, 4);
    expect(dobles.every((p) => p.perfilPared === perfil && p.dobleC)).toBe(true);
    const largoDe = (e) => calcularPresupuesto(e, CATALOGO_INICIAL).items.reduce((a, i) => a + (i.largosPiezas ?? []).reduce((x, l) => x + l, 0), 0);
    const sin = largoDe(generarEstructura(P, ABERTURAS_INICIALES, CATALOGO_INICIAL));
    const con = largoDe(generarEstructura(doble, ABERTURAS_INICIALES, CATALOGO_INICIAL));
    expect(con - sin).toBeGreaterThan(2 * simples[0].largo * 0.9); // dos barras más
  });
});
