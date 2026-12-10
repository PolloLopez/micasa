// Tests de la escalera. Correr con: npm test
import { despiecesDeLaObra } from './despieceOsb.js';
import { describe, it, expect } from 'vitest';
import { calcularEscalones, alturaEscalera, repartirDescansos, ESCALERA_INICIAL, largoDeLargueros, ESPESORES_PELDANO, escaleraPorBase, baseParaLarguero } from './escalera.js';
import { generarEstructura, listarPiezas, pisoTerminado } from './estructura.js';
import { medidaAlto } from './uniones.js';
import { validarParametros } from './validacion.js';
import { calcularPresupuesto, CATALOGO_INICIAL } from './presupuesto.js';
import { migrarParams } from './migracion.js';
import { INSUMO } from './constantes.js';
import { PARAMS_INICIALES as P, ABERTURAS_INICIALES } from './parametrosIniciales.js';

const conEscalera = (cambios) => ({ ...P, escalera: { ...P.escalera, ...cambios } });
const enL = conEscalera({ forma: 'L', descansos: [6], giroHacia: 'B' });
// Caracol de 3/4 de vuelta que entra en el loft: arranca perpendicular al borde (hacia B) y gira hacia A.
const tresCuartos = conEscalera({ forma: '3/4', descansos: [3, 5, 8], bajaHacia: 'B', posicion: 2, giroHacia: 'A' });

describe('cálculo de escalones', () => {
  it('altura automática = la del piso 2 (de piso terminado a piso terminado)', () => {
    expect(alturaEscalera(ESCALERA_INICIAL)).toBeCloseTo(2.3); // v1.154: de piso terminado a piso terminado = la del piso 2
    expect(alturaEscalera({ ...ESCALERA_INICIAL, alturaTotal: 2.7 })).toBe(2.7);
  });

  it('todas las contrahuellas iguales: 2,30 m / objetivo 18 cm => 13 de 17,7 cm', () => {
    const r = calcularEscalones(ESCALERA_INICIAL);
    expect(r.contrahuellas).toBe(13);
    expect(r.contrahuella).toBeCloseTo(2.3 / 13);
    expect(r.pisadas).toBe(12);
    expect(r.blondel).toBeCloseTo(2 * (2.3 / 13) + 0.27); // 62,4 cm: cómodo
  });
});

describe('escalera recta paralela al borde (ejemplo del loft)', () => {
  const e = generarEstructura(P, ABERTURAS_INICIALES);
  const esc = e.escalera;

  it('12 pisadas, cada una a su altura', () => {
    expect(esc.escalones).toHaveLength(12);
    esc.escalones.forEach((s, i) => expect(s.centro[1]).toBeCloseTo(0.59 + (i + 1) * (2.3 / 13)));
  });

  it('va pegada al borde del entrepiso y arranca en la posición elegida', () => {
    // Entrepiso en D (x de -3,75 a -0,75): eje de la escalera a medio ancho del borde.
    esc.escalones.forEach((s) => expect(s.centro[0]).toBeCloseTo(-0.75 + 0.4));
    const zanca = esc.piezas.find((p) => p.id === 'esc-zanca:1');
    expect(zanca.hasta[2]).toBeCloseTo(-2.25 + 0.6); // arriba, sobre el borde
    // abajo, hacia A. v1.151: con la madera de 5 cm la línea baja y el pie se corre hacia adentro.
    const subida = 13 * (2.3 / 13) - 0.1; // del piso a donde termina arriba, sin la madera
    expect(zanca.desde[2]).toBeCloseTo(-2.25 + 0.6 + 12 * 0.27 * (1 - 0.05 / subida));
    expect(zanca.desde[1]).toBeCloseTo(0.59); // apoya en el piso terminado (v1.154)
    expect(zanca.hasta[1]).toBeCloseTo(0.59 + subida - 0.05); // arriba, el espesor de la madera más abajo
  });

  it('apoyos: 2 ángulos por escalón; 1 columna intermedia bajo la zanca', () => {
    expect(esc.piezas.filter((p) => p.tipo === 'apoyo-escalon')).toHaveLength(24);
    esc.piezas.filter((p) => p.tipo === 'apoyo-escalon').forEach((p) => expect(p.largo).toBeCloseTo(0.76));
    expect(esc.piezas.filter((p) => p.tipo === 'columna-escalera')).toHaveLength(1);
  });

  it('recorte de caño central: 1 apoyo por escalón', () => {
    const cano = generarEstructura(conEscalera({ tipoApoyo: 'cano', apoyosPorEscalon: 1, largoApoyo: 0.3 }), []);
    expect(cano.escalera.piezas.filter((p) => p.tipo === 'apoyo-escalon')).toHaveLength(12);
  });

  it('sin avisos: es cómoda y entra en la planta', () => {
    expect(esc.resumen.avisos).toEqual([]);
    expect(esc.resumen.perpendicular).toBe(false);
  });

  it('las piezas tienen grupo "escalera" y se pueden eliminar', () => {
    listarPiezas(e).filter((p) => p.id.startsWith('esc-')).forEach((p) => expect(p.grupos).toEqual(['escalera']));
    const sinZanca = generarEstructura({ ...P, piezasEliminadas: ['esc-zanca:1'] }, []);
    expect(sinZanca.escalera.piezas.find((p) => p.id === 'esc-zanca:1')).toBeUndefined();
  });
});

describe('escalera en L', () => {
  const e = generarEstructura(enL, []);
  const esc = e.escalera;

  it('pisadas: 6 arriba (7..12) + 5 abajo (1..5) = 11; el descanso hace de pisada 6', () => {
    expect(esc.escalones).toHaveLength(11);
    expect(esc.descansos).toHaveLength(1);
    expect(esc.descansos[0].centro[1]).toBeCloseTo(0.59 + 6 * (2.3 / 13));
    expect(esc.descansos[0].superficie).toBeCloseTo(0.64);
  });

  it('dos zancas, marco del descanso y una columna central', () => {
    expect(esc.piezas.filter((p) => p.tipo === 'zanca')).toHaveLength(2);
    expect(esc.piezas.filter((p) => p.tipo === 'marco-descanso')).toHaveLength(4);
    expect(esc.piezas.filter((p) => p.id.startsWith('esc-col-descanso'))).toHaveLength(1);
  });

  it('el segundo tramo baja hacia la pared elegida (B = x positivo)', () => {
    const zancaAbajo = esc.piezas.find((p) => p.id === 'esc-zanca:1');
    expect(zancaAbajo.desde[0]).toBeGreaterThan(zancaAbajo.hasta[0]);
  });

  it('4 columnas en el descanso si se piden', () => {
    const r = generarEstructura({ ...enL, escalera: { ...enL.escalera, columnasDescanso: 4 } }, []);
    expect(r.escalera.piezas.filter((p) => p.id.startsWith('esc-col-descanso'))).toHaveLength(4);
  });
});

describe('escalera en U y de 3/4 de vuelta (varios descansos)', () => {
  it('reparte los descansos parejo, con tramos de 2 o más contrahuellas', () => {
    expect(repartirDescansos(1, 13)).toEqual([7]);
    expect(repartirDescansos(2, 13)).toEqual([4, 9]);
    expect(repartirDescansos(3, 13)).toEqual([3, 7, 10]);
    expect(repartirDescansos(3, 8)).toEqual([2, 4, 6]); // justo: 4 tramos de 2
  });

  it('en U: 2 descansos, 3 zancas, cada giro de 90° en el mismo sentido', () => {
    const u = generarEstructura(conEscalera({ forma: 'U', descansos: [4, 9], bajaHacia: 'B', posicion: 2, giroHacia: 'A' }), []).escalera;
    expect(u.descansos).toHaveLength(2);
    expect(u.escalones).toHaveLength(12 - 2); // dos pisadas son descansos
    expect(u.piezas.filter((p) => p.tipo === 'zanca')).toHaveLength(3);
    // El tramo de arriba baja hacia B (x+) y el de abajo vuelve hacia D (x-): media vuelta.
    const arriba = u.piezas.find((p) => p.id === 'esc-zanca:3');
    const abajo = u.piezas.find((p) => p.id === 'esc-zanca:1');
    expect(arriba.desde[0]).toBeGreaterThan(arriba.hasta[0]);
    expect(abajo.desde[0]).toBeLessThan(abajo.hasta[0]);
    expect(u.resumen.avisos).toEqual([]);
  });

  it('3/4 de vuelta: 3 descansos a su altura, 4 tramos, entra sin avisos', () => {
    const e = generarEstructura(tresCuartos, []).escalera;
    expect(validarParametros(tresCuartos)).toEqual({});
    expect(e.descansos.map((d) => d.numero)).toEqual([1, 2, 3]);
    e.descansos.forEach((d, i) => expect(d.centro[1]).toBeCloseTo(0.59 + [3, 5, 8][i] * (2.3 / 13)));
    expect(e.piezas.filter((p) => p.tipo === 'zanca')).toHaveLength(4);
    expect(e.piezas.filter((p) => p.tipo === 'marco-descanso')).toHaveLength(12);
    expect(e.escalones).toHaveLength(12 - 3);
    expect(e.resumen.avisos).toEqual([]);
  });

  it('las 4 direcciones de los tramos dan la vuelta (B, A, D, C)', () => {
    const e = generarEstructura(tresCuartos, []).escalera;
    const direccion = (n) => {
      const z = e.piezas.find((p) => p.id === `esc-zanca:${n}`); // de pie (abajo) a tope (arriba): baja al revés
      return [Math.sign(Math.round((z.desde[0] - z.hasta[0]) * 100)), Math.sign(Math.round((z.desde[2] - z.hasta[2]) * 100))];
    };
    expect([4, 3, 2, 1].map(direccion)).toEqual([[1, 0], [0, 1], [-1, 0], [0, -1]]);
  });

  it('avisa el paso libre si un tramo pasa por debajo de otro', () => {
    const bajo = generarEstructura(conEscalera({ forma: '3/4', descansos: [3, 5, 7], bajaHacia: 'B', posicion: 2, giroHacia: 'A' }), []);
    expect(bajo.escalera.resumen.avisos.join(' ')).toMatch(/Paso libre de 1\.42 m/);
  });

  it('avisa el paso libre bajo el entrepiso', () => {
    const r = generarEstructura(conEscalera({ forma: '3/4', descansos: [2, 5, 8], bajaHacia: 'B', posicion: 2, giroHacia: 'A' }), []);
    expect(r.escalera.resumen.avisos.join(' ')).toMatch(/Paso libre bajo el entrepiso de 1\.86 m/);
  });

  it('errores: descansos fuera de orden, faltantes o sin lugar para los tramos', () => {
    const conDescansos = (forma, descansos) => validarParametros(conEscalera({ forma, descansos, bajaHacia: 'B', posicion: 2, giroHacia: 'A' }));
    expect(conDescansos('U', [9, 4])).toHaveProperty(['escalera.descansos.1']);
    // El mensaje sale en el descanso que quedó fuera de lugar, con el rango que le dejan sus vecinos.
    expect(conDescansos('3/4', [3, 9, 8])['escalera.descansos.1']).toBe('El descanso 2 va entre la contrahuella 5 y la 6');
    expect(conDescansos('3/4', [3, 7])).toHaveProperty('escalera.descansos');
    expect(conDescansos('3/4', [3, 5, 12])).toHaveProperty(['escalera.descansos.2']);
    const corta = conEscalera({ forma: '3/4', descansos: [2, 4, 6], alturaTotal: 1, bajaHacia: 'B', posicion: 2, giroHacia: 'A' });
    expect(validarParametros(corta)).toHaveProperty('escalera.forma'); // 6 contrahuellas no dan para 4 tramos
  });

  it('presupuesto: suma el piso de los 3 descansos', () => {
    const items = calcularPresupuesto(generarEstructura(tresCuartos, []), CATALOGO_INICIAL).items;
    expect(items.find((i) => i.id === INSUMO.PISO_DESCANSO).cantidad).toBeCloseTo(3 * 0.64);
  });
});

describe('avisos y validación', () => {
  it('avisa si la escalera se sale de la planta', () => {
    const larga = generarEstructura(conEscalera({ posicion: 3 }), []);
    expect(larga.escalera.resumen.avisos.join(' ')).toMatch(/se sale de la planta/);
  });

  it('avisa si no es cómoda', () => {
    const empinada = generarEstructura(conEscalera({ huella: 0.22, contrahuellaObjetivo: 0.21 }), []);
    expect(empinada.escalera.resumen.avisos.join(' ')).toMatch(/Regla de comodidad|Huella corta|Contrahuella alta/);
  });

  it('perpendicular al borde: baja hacia la pared de enfrente', () => {
    const r = generarEstructura(conEscalera({ bajaHacia: 'B', posicion: 2 }), []);
    expect(r.escalera.resumen.perpendicular).toBe(true);
    expect(r.escalera.resumen.avisos).toEqual([]);
  });

  it('errores: sin entrepiso, hacia la pared del entrepiso, posición fuera del borde', () => {
    expect(validarParametros({ ...P, anchoEntrepiso: 0 })).toHaveProperty('escalera.activa');
    expect(validarParametros(conEscalera({ bajaHacia: 'D' }))).toHaveProperty('escalera.bajaHacia');
    expect(validarParametros(conEscalera({ posicion: 9 }))).toHaveProperty('escalera.posicion');
  });

  it('errores en L: descanso fuera de rango y giro que no es de 90°', () => {
    expect(validarParametros({ ...enL, escalera: { ...enL.escalera, descansos: [12] } })).toHaveProperty(['escalera.descansos.0']);
    expect(validarParametros({ ...enL, escalera: { ...enL.escalera, giroHacia: 'C' } })).toHaveProperty('escalera.giroHacia');
  });

  it('desactivada no valida reglas de ubicación ni se dibuja', () => {
    const off = conEscalera({ activa: false, bajaHacia: 'D' });
    expect(validarParametros(off)).toEqual({});
    expect(generarEstructura(off, []).escalera).toBeNull();
  });
});

describe('presupuesto de la escalera', () => {
  const e = generarEstructura(enL, []);
  const items = calcularPresupuesto(e, CATALOGO_INICIAL, { excedenteBarras: 1 }).items;
  const item = (id) => items.find((i) => i.id === id);

  it('escalones por unidad y piso del descanso en m²', () => {
    expect(item(INSUMO.ESCALON).cantidad).toBe(11);
    expect(item(INSUMO.PISO_DESCANSO).cantidad).toBeCloseTo(0.64);
  });

  it('zanca + marco del descanso, apoyos y columnas pasan por el optimizador', () => {
    expect(item(INSUMO.ZANCA).cortes.barras.flatMap((b) => b.piezas)).toHaveLength(2 + 4);
    expect(item(INSUMO.APOYO_ESCALON).cortes.barras.flatMap((b) => b.piezas)).toHaveLength(22);
    expect(item(INSUMO.COLUMNA_ESCALERA).cantidad).toBeGreaterThan(0);
  });

  it('sin escalera: los renglones quedan en 0', () => {
    const sin = calcularPresupuesto(generarEstructura(conEscalera({ activa: false }), []), CATALOGO_INICIAL).items;
    [INSUMO.ZANCA, INSUMO.APOYO_ESCALON, INSUMO.COLUMNA_ESCALERA, INSUMO.ESCALON, INSUMO.PISO_DESCANSO]
      .forEach((id) => expect(sin.find((i) => i.id === id).cantidad).toBe(0));
  });
});

describe('migración', () => {
  it('una L guardada con la v1.7 (escalonesHastaDescanso) pasa a la lista de descansos', () => {
    const { descansos, ...escaleraV17 } = enL.escalera; // eslint-disable-line no-unused-vars
    const m = migrarParams({ ...P, escalera: { ...escaleraV17, escalonesHastaDescanso: 5 } });
    expect(m.escalera.descansos).toEqual([5]);
    expect(m.escalera).not.toHaveProperty('escalonesHastaDescanso');
    expect(validarParametros(m)).toEqual({});
  });

  it('un proyecto de antes de la v1.7 se abre sin escalera', () => {
    const { escalera, ...viejo } = P; // eslint-disable-line no-unused-vars
    const m = migrarParams(viejo);
    expect(m.escalera.activa).toBe(false);
    expect(validarParametros(m)).toEqual({});
  });
});

describe('v1.76: hueco de la escalera en el piso 2', () => {
  const osb = (params) => calcularPresupuesto(generarEstructura(params, []), CATALOGO_INICIAL, { proveedor: 'prov-1' }).items.find((i) => i.id === INSUMO.OSB);
  it('la escalera de siempre (baja hacia afuera del entrepiso) no deja hueco', () => {
    expect(generarEstructura(P, []).escalera?.huecoEntrepiso?.m2 ?? 0).toBe(0);
  });
  it('si sube por debajo del entrepiso, el hueco sale del OSB del piso 2', () => {
    const params = conEscalera({ forma: '3/4', descansos: [2, 5, 8], bajaHacia: 'B', posicion: 2, giroHacia: 'A' });
    const e = generarEstructura(params, []);
    const hueco = e.escalera.huecoEntrepiso.m2;
    expect(hueco).toBeGreaterThan(0);
    expect(hueco).toBeLessThan(e.superficies.piso2);
    const r = osb(params);
    expect(r.detalle).toMatch(/sin el hueco de la escalera/);
    // v1.105: sale del despiece; las placas del entrepiso que toca el hueco van marcadas para recortar en obra.
    const [, entrepiso] = despiecesDeLaObra(e);
    expect(entrepiso.d.placas.some((p) => p.recorte)).toBe(true);
    expect(r.cantidad).toBe(despiecesDeLaObra(e).reduce((a, x) => a + x.d.compradas, 0));
  });
});


describe('v1.151: el espesor de la madera del peldaño', () => {
  const conMadera = (espesorPeldano) => generarEstructura({ ...P, escalera: { ...P.escalera, espesorPeldano } }, ABERTURAS_INICIALES).escalera;
  it('las pisadas (arriba de la madera) no cambian: todas las contrahuellas iguales, sea cual sea la madera', () => {
    const fina = conMadera(0.025);
    const gruesa = conMadera(0.075);
    fina.escalones.forEach((s, i) => expect(gruesa.escalones[i].centro[1]).toBeCloseTo(s.centro[1]));
  });
  it('los apoyos van debajo de la madera: 5 cm más de madera, 5 cm más abajo', () => {
    const apoyo = (esc) => esc.piezas.find((p) => p.id === 'esc-apoyo:1:0').desde[1];
    expect(apoyo(conMadera(0.025)) - apoyo(conMadera(0.075))).toBeCloseTo(0.05);
    expect(apoyo(conMadera(0.05))).toBeCloseTo(0.59 + 2.3 / 13 - 0.05 - 0.03);
  });
  it('el larguero que apoya en el piso se acorta 1 / seno(pendiente) por cada cm de madera', () => {
    const zanca = (esc) => esc.piezas.find((p) => p.id === 'esc-zanca:1');
    const z1 = zanca(conMadera(0.025));
    const z2 = zanca(conMadera(0.075));
    const seno = (z1.hasta[1] - z1.desde[1]) / z1.largo;
    expect(z1.largo - z2.largo).toBeCloseTo(0.05 / seno, 3);
  });
  it('la tabla por espesor coincide con armarla con esa madera', () => {
    const z = conMadera(0.05).piezas.filter((p) => p.tipo === 'zanca');
    const tabla = largoDeLargueros(z, 0.05, 0.59); // v1.154: desde el piso terminado
    expect(tabla.map((t) => t.nombre)).toEqual(ESPESORES_PELDANO.map(([, n]) => n));
    const de3 = tabla.find((t) => t.nombre === '3"');
    expect(de3.largos[0]).toBeCloseTo(conMadera(0.075).piezas.find((p) => p.tipo === 'zanca').largo, 2); // al mm (la tabla redondea)
    expect(de3.angulo).toBeGreaterThan(25);
    // Un larguero que apoya en un descanso (arriba del piso) no cambia de largo.
    const enDescanso = { desde: [0, 1.5, 0], hasta: [2, 2.7, 0] };
    expect(largoDeLargueros([enDescanso], 0.05, 0.5)[0].largos[0]).toBeCloseTo(largoDeLargueros([enDescanso], 0.05, 0.5)[4].largos[0]);
  });
});

describe('v1.151: larguero con medida real', () => {
  it('la tabla usa el largo del cálculo (largoPlano), no el medido', () => {
    const z = { desde: [0, 0.5, 0], hasta: [3.24, 2.78, 0], largo: 3.96, largoPlano: 3.9, medidaReal: true };
    const t = largoDeLargueros([z], 0.05, 0.5, [[0.05, '2"']]);
    expect(t[0].largos[0]).toBeCloseTo(3.9);
  });
});

describe('v1.151: el segundo larguero agregado a mano', () => {
  it('paralelo y casi del mismo largo que el de la app: lleva su mismo largo con cada madera', () => {
    const app = { id: 'esc-zanca:1', desde: [0, 0.5, 0], hasta: [3.24, 2.78, 0] };
    const agr = { id: 'agr:13', desde: [0.06, 0.51, 0.43], hasta: [3.23, 2.74, 0.43] };
    const t = largoDeLargueros([app, agr], 0.05, 0.5);
    t.forEach((fila) => expect(fila.largos[1]).toBeCloseTo(fila.largos[0]));
    expect(t[0].igualA).toEqual([null, 0]);
  });
});

describe('v1.152: escalera por la base (del arranque a la cara de afuera del borde del piso 2)', () => {
  it('con 3,24 m de base y 2,38 m de altura: 13 alzadas de 18,3 cm y 12 pisadas de 27 cm (la de su obra)', () => {
    const op = escaleraPorBase(3.24, 2.38, 0.18, 0.05);
    const de13 = op.find((o) => o.contrahuellas === 13);
    expect(de13.alzada).toBeCloseTo(0.1831, 4);
    expect(de13.pisada).toBeCloseTo(0.27, 4);
    expect(de13.comoda).toBe(true);
    expect(de13.recomendada).toBe(true);
    // El larguero coincide con el que arma la escalera (3,24 m de corrida, sin la madera: 3,96 m; con 2": 3,875 m).
    expect(de13.larguero).toBeCloseTo(Math.hypot(3.24 * (1 - 0.05 / 2.28), 2.23), 4);
  });
  it('con menos base, la pisada se achica: más empinada y ya no es cómoda', () => {
    const de13 = escaleraPorBase(2.6, 2.38).find((o) => o.contrahuellas === 13);
    expect(de13.pisada).toBeCloseTo(2.6 / 12, 4);
    expect(de13.comoda).toBe(false);
    expect(de13.angulo).toBeGreaterThan(40);
  });
  it('sin base o sin altura no hay opciones', () => {
    expect(escaleraPorBase(0, 2.38)).toEqual([]);
  });
});

describe('v1.152: la unión de la zanca con la viga de cierre (bajando perpendicular al borde)', () => {
  const conEsc = (cambios) => ({ ...P, escalera: { ...P.escalera, activa: true, bajaHacia: 'B', posicion: 2, ...cambios } });
  const r = generarEstructura(conEsc({}), [], CATALOGO_INICIAL);
  const piezas = listarPiezas(r);
  const zanca = piezas.find((p) => p.id === 'esc-zanca:1');
  const viga = piezas.find((p) => p.tipo === 'viga-cierre');
  it('la zanca termina contra la cara de afuera de la viga (no se mete adentro) y se anota la soldadura', () => {
    const arriba = zanca.desde[1] > zanca.hasta[1] ? zanca.desde : zanca.hasta;
    const ejeViga = viga.desde[0]; // la viga de cierre va a lo largo de z (entrepiso en D)
    expect(Math.abs(arriba[0] - ejeViga)).toBeGreaterThan(0.02); // a media viga del eje (su ancho, del catálogo)
    expect(r.escalera.uniones.map((u) => u.texto)).toContain('zanca con la viga de cierre');
  });
  it('si la zanca casi no toca la viga en alto, se avisa (taco o chapa)', () => {
    const u = r.escalera.uniones[0];
    expect(typeof u.solape).toBe('number');
    const aviso = r.escalera.resumen.avisos.some((a) => /toca la viga de cierre/.test(a));
    expect(aviso).toBe(u.solape < 0.015);
  });
});

describe('v1.155: el piso terminado de cada nivel (borde, tirantes apoyados y placa)', () => {
  it('hierro al ras + OSB: medio borde + 18 mm; con fenólico de 18 lo mismo; con tirantes de madera apoyados, más alto', () => {
    const medio = medidaAlto({ tipo: 'marco-piso2' }, CATALOGO_INICIAL) / 2;
    const base = { ...P, tirantesPiso2: 'hierro', cubiertaPiso2: 'osb' };
    expect(pisoTerminado(base, CATALOGO_INICIAL, 'piso2', 2.75)).toBeCloseTo(2.75 + medio + 0.018, 4);
    expect(pisoTerminado({ ...base, cubiertaPiso2: 'fenolico', espesorFenolicoPiso2: 18 }, CATALOGO_INICIAL, 'piso2', 2.75)).toBeCloseTo(2.75 + medio + 0.018, 4);
    expect(pisoTerminado({ ...base, tirantesPiso2: 'madera' }, CATALOGO_INICIAL, 'piso2', 2.75)).toBeCloseTo(2.75 + medio + 0.127 + 0.018, 4);
  });
  it('la escalera usa esos pisos: altura de piso terminado a piso terminado', () => {
    const params = { ...P, tirantesPiso2: 'hierro', cubiertaPiso2: 'fenolico', espesorFenolicoPiso2: 18 };
    const r = generarEstructura(params, ABERTURAS_INICIALES, CATALOGO_INICIAL).escalera.resumen;
    const abajo = pisoTerminado(params, CATALOGO_INICIAL, 'piso', params.elevacion);
    expect(r.pisoAbajo).toBeCloseTo(abajo, 4);
    expect(r.alturaTotal).toBeCloseTo(r.alturaAutomatica, 6);
    expect(r.alturaAutomatica).toBeGreaterThan(2.2);
  });
});

describe('v1.157: largueros, medida real del larguero y grosor de piso a mano', () => {
  it('base por el largo del larguero: la cuenta al revés de escaleraPorBase', () => {
    const op = escaleraPorBase(3.1, 2.41, 0.18, 0.05).find((o) => o.contrahuellas === 13);
    expect(baseParaLarguero(op.larguero, 2.41, 0.05)).toBeCloseTo(3.1, 6);
    expect(baseParaLarguero(1, 2.41, 0.05)).toBe(null); // más corto que lo que sube
  });
  it('con 2 largueros: dos zancas paralelas a los costados, mismo largo; con 1, una', () => {
    const dos = generarEstructura({ ...P, escalera: { ...P.escalera, largueros: 2 } }, ABERTURAS_INICIALES).escalera.piezas.filter((p) => p.tipo === 'zanca');
    expect(dos.map((z) => z.id)).toEqual(['esc-zanca:1', 'esc-zanca:1:2']);
    expect(dos[0].largo).toBeCloseTo(dos[1].largo, 6);
    const separadas = Math.hypot(dos[0].desde[0] - dos[1].desde[0], dos[0].desde[2] - dos[1].desde[2]);
    expect(separadas).toBeCloseTo(P.escalera.ancho - 0.08, 6); // a los costados (caño de 8 cm sin catálogo)
    expect(generarEstructura(P, ABERTURAS_INICIALES).escalera.piezas.filter((p) => p.tipo === 'zanca')).toHaveLength(1);
  });
  it('la medida real de la zanca corre el pie: la punta de arriba (contra la viga) no se mueve', () => {
    const sin = listarPiezas(generarEstructura(P, ABERTURAS_INICIALES)).find((p) => p.id === 'esc-zanca:1');
    const con = listarPiezas(generarEstructura({ ...P, avancePiezas: { 'esc-zanca:1': { verificada: true, medidaReal: sin.largo + 0.1 } } }, ABERTURAS_INICIALES))
      .find((p) => p.id === 'esc-zanca:1');
    const arriba = (z) => (z.hasta[1] >= z.desde[1] ? z.hasta : z.desde);
    arriba(con).forEach((v, i) => expect(v).toBeCloseTo(arriba(sin)[i], 6));
    expect(con.largo).toBeCloseTo(sin.largo + 0.1, 6);
  });
  it('el grosor del piso a mano manda sobre la placa', () => {
    const conGrosor = { ...P, escalera: { ...P.escalera, grosorPisoArriba: 0.05 } };
    const medio = medidaAlto({ tipo: 'marco-piso2' }, CATALOGO_INICIAL) / 2;
    expect(pisoTerminado(conGrosor, CATALOGO_INICIAL, 'piso2', 2.75, 0.05)).toBeCloseTo(2.75 + medio + 0.05, 6);
    const r = generarEstructura(conGrosor, ABERTURAS_INICIALES, CATALOGO_INICIAL).escalera.resumen;
    const r0 = generarEstructura(P, ABERTURAS_INICIALES, CATALOGO_INICIAL).escalera.resumen;
    expect(r.alturaAutomatica - r0.alturaAutomatica).toBeGreaterThan(0);
  });
});

describe('v1.158: la madera que vuela más allá de los largueros', () => {
  it('con 2 largueros y 5 cm de volado, los largueros van 5 cm más adentro de cada lado', () => {
    const z = (volado) => generarEstructura({ ...P, escalera: { ...P.escalera, largueros: 2, voladoPeldano: volado } }, ABERTURAS_INICIALES)
      .escalera.piezas.filter((p) => p.tipo === 'zanca');
    const sep = (lista) => Math.hypot(lista[0].desde[0] - lista[1].desde[0], lista[0].desde[2] - lista[1].desde[2]);
    expect(sep(z(0)) - sep(z(0.05))).toBeCloseTo(0.1, 6);
  });
});

describe('v1.160: los peldaños entre los largueros', () => {
  const conEntre = (cambios = {}) => generarEstructura({ ...P, escalera: { ...P.escalera, largueros: 2, peldanos: 'entre', ...cambios } }, ABERTURAS_INICIALES).escalera;
  const esc = conEntre();
  const zancas = esc.piezas.filter((p) => p.tipo === 'zanca');
  it('los largueros van por afuera del ancho (el ancho es el libre entre ellos) y cada apoyo va de uno al otro', () => {
    const sep = Math.hypot(zancas[0].desde[0] - zancas[1].desde[0], zancas[0].desde[2] - zancas[1].desde[2]);
    expect(sep).toBeCloseTo(P.escalera.ancho + 0.08, 6); // sin catálogo: caño de 8 cm de costado
    esc.piezas.filter((p) => p.tipo === 'apoyo-escalon').forEach((a) => expect(a.largo).toBeCloseTo(P.escalera.ancho, 6));
  });
  it('el larguero va a la altura de la madera: más arriba que con los peldaños encima', () => {
    const encima = generarEstructura({ ...P, escalera: { ...P.escalera, largueros: 2, peldanos: 'encima' } }, ABERTURAS_INICIALES).escalera
      .piezas.find((p) => p.id === 'esc-zanca:1');
    const arriba = (z) => Math.max(z.desde[1], z.hasta[1]);
    expect(arriba(zancas[0]) - arriba(encima)).toBeCloseTo(0.1 + 0.025, 6); // los 10 cm de abajo y media madera de 5 cm
  });
  it('la calculadora coincide con lo armado (base ↔ larguero)', () => {
    const r = esc.resumen;
    const base = (r.contrahuellas - 1) * P.escalera.huella;
    const op = escaleraPorBase(base, r.alturaTotal, P.escalera.contrahuellaObjetivo, 0.05, true).find((o) => o.contrahuellas === r.contrahuellas);
    expect(op.larguero).toBeCloseTo(zancas[0].largo, 3);
    expect(baseParaLarguero(op.larguero, r.alturaTotal, 0.05, true)).toBeCloseTo(base, 6);
  });
});
