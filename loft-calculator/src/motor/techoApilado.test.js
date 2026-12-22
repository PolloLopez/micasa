import { describe, it, expect } from 'vitest';
import { generarEstructura, listarPiezas, piezasCrudasDelTecho } from './estructura.js';
import { PARAMS_INICIALES, ABERTURAS_INICIALES } from './parametrosIniciales.js';
import { CATALOGO_INICIAL } from './presupuesto.js';
import { edicionesQueQuedanQuietas, alturaDesdeMedidaDeObra, medidaDeObraDesdeAltura } from './techoApilado.js';
import { validarParametros } from './validacion.js';
import { medidaAlto } from './uniones.js';

const P = { ...PARAMS_INICIALES, techoConBorde: true, uniones: { ...PARAMS_INICIALES.uniones, enteras: { ...PARAMS_INICIALES.uniones?.enteras, vigasCorreas: 'apoyadas' } } };
const medio = (p) => (p.desde[1] + p.hasta[1]) / 2;

describe('techo apilado (v1.197)', () => {
  const ap = { ...P, techoApilado: true };
  const crudas = piezasCrudasDelTecho(ap, CATALOGO_INICIAL);
  const de = (tipo) => crudas.filter((p) => p.tipo === tipo);
  const eje = ap.elevacion + ap.altura; // el eje de la solera del lado bajo
  it('borde en el apoyo, vigas encima, correas encima de las vigas y la chapa arriba (cada uno con el alto de su perfil)', () => {
    const h = (tipo) => medidaAlto({ tipo }, CATALOGO_INICIAL);
    const sinApilar = piezasCrudasDelTecho(P, CATALOGO_INICIAL);
    const mismo = (id) => [sinApilar.find((p) => p.id === id), crudas.find((p) => p.id === id)];
    // El borde del lado bajo: en el eje de la solera (antes 10 cm más arriba, con las correas).
    const [b0, b1] = mismo(de('borde-techo').find((p) => p.id.startsWith('correa-techo:'))?.id);
    expect(medio(b1)).toBeCloseTo(medio(b0) - 0.1, 4);
    // Una viga: media solera + media viga arriba del eje.
    const [v0, v1] = mismo(de('viga-techo')[0].id);
    expect(medio(v1) - medio(v0)).toBeCloseTo(h('solera') / 2 + h('viga-techo') / 2, 4);
    // Una correa: encima de la viga (media viga + media correa más).
    const [c0, c1] = mismo(de('correa-techo')[0].id);
    expect(medio(c1) - medio(c0)).toBeCloseTo(h('solera') / 2 + h('viga-techo') + h('correa-techo') / 2 - 0.1, 4);
    // La chapa en la cara de arriba de las correas.
    const e = generarEstructura(ap, ABERTURAS_INICIALES, CATALOGO_INICIAL);
    // (sin aleros, la esquina del lado bajo está sobre el eje de la solera)
    expect(P.alero.A + P.alero.B + P.alero.C + P.alero.D).toBe(0);
    expect(e.techo.esquinas[0][1] - eje).toBeCloseTo(h('solera') / 2 + h('viga-techo') + h('correa-techo'), 4);
    expect(e.techo.apilado).toBe(true);
    expect(eje).toBeGreaterThan(0);
  });
  it('sin apilar no cambia nada', () => {
    const a = listarPiezas(generarEstructura(P, ABERTURAS_INICIALES, CATALOGO_INICIAL)).map((p) => p.desde.join());
    const b = listarPiezas(generarEstructura({ ...P, techoApilado: false }, ABERTURAS_INICIALES, CATALOGO_INICIAL)).map((p) => p.desde.join());
    expect(b).toEqual(a);
  });
  it('lo editado a mano queda donde está al apilar o al cambiar la altura', () => {
    const id = piezasCrudasDelTecho(P, CATALOGO_INICIAL).find((p) => p.tipo === 'correa-techo').id;
    const conEdicion = { ...P, piezasEditadas: { [id]: { recorteInicio: 0, recorteFin: 0, moverX: 0, moverY: -0.17, moverZ: 0, perfil: null } } };
    const y = (pp) => medio(listarPiezas(generarEstructura(pp, ABERTURAS_INICIALES, CATALOGO_INICIAL)).find((p) => p.id === id || p.id.startsWith(`${id}~`)));
    const antes = y(conEdicion);
    for (const despues of [{ ...conEdicion, techoApilado: true }, { ...conEdicion, techoApilado: true, altura: conEdicion.altura - 0.16 }]) {
      const { piezasEditadas, corregidas } = edicionesQueQuedanQuietas(conEdicion, despues, CATALOGO_INICIAL);
      expect(corregidas).toEqual([id]);
      expect(y({ ...despues, piezasEditadas })).toBeCloseTo(antes, 3);
    }
  });
  it('v1.204: con soloEstas, solo esas quedan quietas (las otras siguen a Estructura)', () => {
    const id = piezasCrudasDelTecho(P, CATALOGO_INICIAL).find((p) => p.tipo === 'correa-techo').id;
    const conEdicion = { ...P, piezasEditadas: { [id]: { recorteInicio: 0, recorteFin: 0, moverX: 0, moverY: -0.17, moverZ: 0, perfil: null } } };
    const despues = { ...conEdicion, techoApilado: true };
    expect(edicionesQueQuedanQuietas(conEdicion, despues, CATALOGO_INICIAL, new Set()).corregidas).toEqual([]);
    expect(edicionesQueQuedanQuietas(conEdicion, despues, CATALOGO_INICIAL, new Set([id])).corregidas).toEqual([id]);
    // Hasta la correa: además de la viga, se descuenta la correa.
    const h = (t) => medidaAlto({ tipo: t }, CATALOGO_INICIAL);
    expect(alturaDesdeMedidaDeObra(4.75, CATALOGO_INICIAL, 'solera', 'correa') - alturaDesdeMedidaDeObra(4.75, CATALOGO_INICIAL, 'solera', 'apoyo'))
      .toBeCloseTo(-(h('viga-techo') + h('correa-techo')), 4);
  });
  it('las medidas de obra (cara de abajo del borde de piso → cara de arriba del apoyo) a eje a eje', () => {
    // Menos medio borde de piso y medio apoyo (con perfiles de 8 cm, como en la obra de Leandro: 4,60 → 4,52).
    const medios = (apoyo) => medidaAlto({ tipo: 'marco-piso' }, CATALOGO_INICIAL) / 2 + medidaAlto({ tipo: apoyo }, CATALOGO_INICIAL) / 2;
    expect(alturaDesdeMedidaDeObra(4.6, CATALOGO_INICIAL, 'solera')).toBeCloseTo(4.6 - medios('solera'), 4);
    expect(alturaDesdeMedidaDeObra(4.97, CATALOGO_INICIAL, 'borde-techo')).toBeCloseTo(4.97 - medios('borde-techo'), 4);
    expect(medidaDeObraDesdeAltura(alturaDesdeMedidaDeObra(4.6, CATALOGO_INICIAL), CATALOGO_INICIAL)).toBeCloseTo(4.6, 4);
    expect(validarParametros({ ...P, techoApilado: 'si' }, ABERTURAS_INICIALES)).toHaveProperty('techoApilado');
    // v1.198: la medida hasta la cara de arriba de la viga descuenta también la viga.
    const viga = medidaAlto({ tipo: 'viga-techo' }, CATALOGO_INICIAL);
    expect(alturaDesdeMedidaDeObra(4.97, CATALOGO_INICIAL, 'borde-techo', 'viga')).toBeCloseTo(4.97 - medios('borde-techo') - viga, 4);
    expect(medidaDeObraDesdeAltura(alturaDesdeMedidaDeObra(4.97, CATALOGO_INICIAL, 'borde-techo', 'viga'), CATALOGO_INICIAL, 'borde-techo', 'viga')).toBeCloseTo(4.97, 4);
    expect(validarParametros({ ...P, techoMedidaHasta: 'x' }, ABERTURAS_INICIALES)).toHaveProperty('techoMedidaHasta');
  });
});

describe('lo que cubre la chapa, medido (v1.204)', () => {
  it('manda la medida y el desglose dice lo que darían las piezas', () => {
    const conMedida = (alto) => ({ ...P, paredes: { ...P.paredes, A: { ...P.paredes.A, altoChapa: alto } } });
    const pared = (pp) => generarEstructura(pp, ABERTURAS_INICIALES, CATALOGO_INICIAL).paredes.find((w) => w.lado === 'A');
    const sin = pared(P);
    const con = pared(conMedida(4.75));
    expect(con.alturas).toEqual([4.75, 4.75]);
    expect(con.revestido.desglose[0]).toMatchObject({ medido: true, total: 4.75, segunPiezas: sin.revestido.desglose[0].total });
    expect(pared(conMedida([4.7, 4.8])).alturas).toEqual([4.7, 4.8]);
    expect(validarParametros(conMedida(0.2), ABERTURAS_INICIALES)).toHaveProperty('paredes.A.altoChapa');
    expect(validarParametros(conMedida(4.75), ABERTURAS_INICIALES)).not.toHaveProperty('paredes.A.altoChapa');
  });
});
