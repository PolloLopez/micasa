// Tests v1.136: el contramarco de una ventana, como piezas agregadas a mano. Correr con: npm test
import { describe, it, expect } from 'vitest';
import { contramarcoAMano } from './contramarcoAMano.js';
import { generarEstructura, listarPiezas } from './estructura.js';
import { PARAMS_INICIALES as P } from './parametrosIniciales.js';
import { CATALOGO_INICIAL } from './presupuesto.js';
import { validarParametros } from './validacion.js';
import { medidaAlto } from './uniones.js';

const ventana = { id: 77, tipo: 'ventana', lado: 'A', ladoReferencia: 'izquierda', offsetHorizontal: 1, alturaAntepecho: 1.2, ancho: 1, alto: 0.8 };

describe('v1.136: contramarco a mano', () => {
  const piezas = contramarcoAMano(ventana, P, CATALOGO_INICIAL, [{ id: 'agr:4' }]);
  const m = medidaAlto({ tipo: 'jamba', insumo: 'marcoAbertura' }, CATALOGO_INICIAL) / 2;
  it('dintel, antepecho y dos jambas, con ids nuevos', () => {
    expect(piezas.map((p) => p.tipo)).toEqual(['dintel', 'alfeizar', 'jamba', 'jamba']);
    expect(piezas.map((p) => p.id)).toEqual(['agr:5', 'agr:6', 'agr:7', 'agr:8']);
    expect(piezas.every((p) => p.insumo === 'marcoAbertura' && p.grupos[0] === 'A')).toBe(true);
  });
  it('las jambas son del alto del vano (no de piso a solera) y el dintel cubre el ancho más las jambas', () => {
    const jamba = piezas.find((p) => p.tipo === 'jamba');
    expect(Math.abs(jamba.hasta[1] - jamba.desde[1])).toBeCloseTo(0.8, 3);
    const dintel = piezas[0];
    expect(Math.hypot(dintel.hasta[0] - dintel.desde[0], dintel.hasta[2] - dintel.desde[2])).toBeCloseTo(1 + 4 * m, 3);
    expect(dintel.desde[1]).toBeCloseTo((P.elevacion ?? 0) + 2 + m, 3);
  });
  it('donde ya hay una columna pegada al vano, de ese lado no va jamba', () => {
    const [x, z] = [piezas[3].desde[0], piezas[3].desde[2]]; // donde iría la jamba derecha
    const columna = { id: 'col', tipo: 'columna', desde: [x + 0.03, 0.4, z], hasta: [x + 0.03, 3, z] };
    expect(contramarcoAMano(ventana, P, CATALOGO_INICIAL, [], [columna]).filter((p) => p.tipo === 'jamba')).toHaveLength(1);
  });
  it('una puerta (del piso) no lleva antepecho', () => {
    expect(contramarcoAMano({ ...ventana, tipo: 'puerta', alturaAntepecho: 0, alto: 2 }, P, CATALOGO_INICIAL).map((p) => p.tipo)).toEqual(['dintel', 'jamba', 'jamba']);
  });
  it('se guardan como agregadas válidas y aparecen en la obra', () => {
    const params = { ...P, piezasAgregadas: piezas };
    expect(validarParametros(params).piezasAgregadas).toBeUndefined();
    const ids = listarPiezas(generarEstructura(params, [ventana], CATALOGO_INICIAL)).map((p) => p.id.split('~')[0]);
    expect(piezas.every((p) => ids.includes(p.id))).toBe(true);
  });
});
