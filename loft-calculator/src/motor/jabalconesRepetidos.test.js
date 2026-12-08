// Tests v1.135: jabalcones / diagonales repetidos (uno encima del otro). Correr con: npm test
import { describe, it, expect } from 'vitest';
import { seSuperponen, jabalconesRepetidos, idsQueSobran } from './jabalconesRepetidos.js';
import { generarEstructura, listarPiezas } from './estructura.js';
import { PARAMS_INICIALES as P, ABERTURAS_INICIALES } from './parametrosIniciales.js';
import { CATALOGO_INICIAL } from './presupuesto.js';

// Un jabalcón de 45° en una pared (plano z = 0): de la columna (0; 1,4) al piso (0,77; 0,49).
const jab = (id, extra = {}) => ({ id, tipo: 'jabalcon', grupos: ['A'], desde: [0, 1.4, 0], hasta: [0.77, 0.49, 0], ...extra });
const corrido = (p, d) => ({ ...p, desde: p.desde.map((v, i) => v + d[i]), hasta: p.hasta.map((v, i) => v + d[i]) });

describe('v1.135: seSuperponen', () => {
  it('dos iguales o casi iguales (corridos 3 cm, o uno recortado) se superponen', () => {
    expect(seSuperponen(jab('a'), jab('b'))).toBe(true);
    expect(seSuperponen(jab('a'), corrido(jab('b'), [0.03, 0, 0]))).toBe(true);
    expect(seSuperponen(jab('a'), jab('b', { hasta: [0.6, 0.69, 0] }))).toBe(true); // recortado en la punta
  });
  it('en cruz (X), en V, paralelos separados o uno a continuación del otro: no', () => {
    expect(seSuperponen(jab('a'), jab('b', { desde: [0, 0.49, 0], hasta: [0.77, 1.4, 0] }))).toBe(false); // X
    expect(seSuperponen(jab('a'), jab('b', { desde: [0, 1.4, 0], hasta: [-0.77, 0.49, 0] }))).toBe(false); // V
    expect(seSuperponen(jab('a'), corrido(jab('b'), [0.2, 0, 0]))).toBe(false); // a 20 cm
    expect(seSuperponen(jab('a'), corrido(jab('b'), [0, 0, 0.2]))).toBe(false); // en otra pared, paralela
    expect(seSuperponen(jab('a'), corrido(jab('b'), [0.77, -0.91, 0]))).toBe(false); // a continuación
  });
});

describe('v1.135: jabalconesRepetidos', () => {
  it('se queda con el que está puesto en obra; si no, con el que no es automático', () => {
    const manual = jab('jab:A:0:abajo:p2');
    const auto = jab('jabu:A:0:45:arriba:p2', { automatica: true });
    expect(jabalconesRepetidos([auto, manual])).toEqual([{ queda: manual, sobra: auto }]);
    const avance = { 'jabu:A:0:45:arriba:p2': { instalada: true } };
    expect(jabalconesRepetidos([auto, manual], avance)).toEqual([{ queda: auto, sobra: manual }]);
  });
  it('tres en el mismo lugar: se sacan dos; los tramos de una misma pieza (id~1, id~2) no cuentan', () => {
    const r = jabalconesRepetidos([jab('a'), jab('agr:1', { automatica: false }), jab('agr:2')]);
    expect(idsQueSobran(r).sort()).toEqual(['agr:1', 'agr:2']);
    expect(jabalconesRepetidos([jab('d~1'), jab('d~2')])).toEqual([]);
  });
  it('no mira columnas ni horizontales', () => {
    expect(jabalconesRepetidos([{ ...jab('a'), tipo: 'columna' }, { ...jab('b'), tipo: 'columna' }])).toEqual([]);
  });
});

describe('v1.135: los jabalcones automáticos no se ponen encima de uno que ya está', () => {
  // v1.139: sin aberturas (con la holgura del contramarco, en el ejemplo los de esa pared pasaban por la puerta y la ventana).
  const SIN_ABERTURAS = [];
  it('un jabalcón puesto a mano (más corto, no con las puntas justas) evita el automático de esa unión', () => {
    // En el plano del Frente: dos columnas de 80×80 y una viga de 80×80 a 2,6 m (uniones donde van jabalcones).
    const zA = generarEstructura(P, SIN_ABERTURAS, CATALOGO_INICIAL).paredes.find((w) => w.lado === 'A').esquinas[0][2];
    const columnaEn = (id, x) => ({ id, tipo: 'columna', grupos: ['A'], insumo: 'columna', desde: [x, 0.45, zA], hasta: [x, 3.2, zA] });
    const conUniones = { ...P, paredes: Object.fromEntries(Object.entries(P.paredes).map(([l, w]) => [l, { ...w, jabalconesUniones: true }])),
      piezasAgregadas: [columnaEn('agr:10', -1.5), columnaEn('agr:11', 1.5),
        { id: 'agr:12', tipo: 'solera', grupos: ['A'], insumo: 'columna', desde: [-1.5, 2.6, zA], hasta: [1.5, 2.6, zA] }] };
    const antes = listarPiezas(generarEstructura(conUniones, SIN_ABERTURAS, CATALOGO_INICIAL));
    expect(jabalconesRepetidos(antes)).toEqual([]);
    // Leandro pone a mano un jabalcón donde va uno automático, pero 10 cm más corto (como queda al recortarlo).
    const auto = antes.find((p) => p.id.startsWith('jabu:'));
    expect(auto).toBeTruthy();
    const t = 0.1 / auto.largo;
    const hasta = auto.hasta.map((v, i) => v - (auto.hasta[i] - auto.desde[i]) * t);
    const aMano = { id: 'agr:1', tipo: 'jabalcon', grupos: auto.grupos, desde: auto.desde, hasta, insumo: auto.insumo };
    const despues = listarPiezas(generarEstructura({ ...conUniones, piezasAgregadas: [...conUniones.piezasAgregadas, { ...aMano, id: 'agr:1' }] }, SIN_ABERTURAS, CATALOGO_INICIAL));
    expect(jabalconesRepetidos(despues)).toEqual([]);
    expect(despues.some((p) => p.id === auto.id)).toBe(false); // el automático no se puso
    expect(despues.some((p) => p.id.startsWith('agr:1'))).toBe(true); // el de Leandro quedó
  });
});
