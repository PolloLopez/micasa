import { alturaDelPanelDelTecho } from './revestimientoParedes.js';
// Tests v1.120: el revestimiento cubre toda la estructura (Leandro: "los cubren por completo para abajo y para arriba,
// haciéndole la mueca de donde sale el soporte para el alero"). Correr con: npm test
import { describe, it, expect } from 'vitest';
import { generarEstructura, listarPiezas } from './estructura.js';
import { PARAMS_INICIALES as P, ABERTURAS_INICIALES } from './parametrosIniciales.js';
import { CATALOGO_INICIAL } from './presupuesto.js';
import { asomanDelRevestimiento } from './asomanDelRevestimiento.js';
import { medidaVista } from './uniones.js';

const armar = (extra = {}) => generarEstructura({ ...P, ...extra }, ABERTURAS_INICIALES, CATALOGO_INICIAL);

describe('v1.120: el revestimiento de las paredes cubre toda la estructura', () => {
  it('baja hasta la cara de abajo del borde de piso y sube hasta tapar el techo', () => {
    const e = armar();
    const frente = e.paredes.find((p) => p.lado === 'A');
    const borde = listarPiezas(e).find((p) => p.id.split('~')[0] === 'marco-piso:A');
    expect(frente.revestido.bajar).toBeCloseTo(medidaVista(borde, CATALOGO_INICIAL) / 2, 3);
    expect(frente.revestido.subir).toBeGreaterThan(0);
    expect(frente.esquinas[0][1]).toBeCloseTo(P.elevacion - frente.revestido.bajar, 4);
    // v1.186.1: sube por lo menos hasta tapar sus piezas, y hasta el panel del techo.
    expect(frente.alturas[0]).toBeGreaterThanOrEqual(frente.alturasEstructura[0] + frente.revestido.bajar + frente.revestido.subir - 1e-4);
    const yT = alturaDelPanelDelTecho(e.techo.esquinas);
    expect(frente.esquinas[3][1]).toBeCloseTo(Math.max(yT(frente.esquinas[3][0], frente.esquinas[3][2]), frente.esquinas[3][1]), 3);
  });
  it('v1.186.1: las paredes de los costados suben hasta la chapa del techo siguiendo la pendiente', () => {
    const e = armar();
    const yT = alturaDelPanelDelTecho(e.techo.esquinas);
    e.paredes.forEach((p) => {
      [[3, 0], [2, 1]].forEach(([arriba]) => {
        const q = p.esquinas[arriba];
        expect(q[1]).toBeGreaterThanOrEqual(yT(q[0], q[2]) - 1e-3); // no queda luz entre la pared y el techo
      });
    });
  });
  it('las ventanas siguen en su lugar (medidas desde la base nueva)', () => {
    const e = armar();
    const conVentana = e.paredes.find((p) => p.huecos.length > 0);
    const sin = generarEstructura({ ...P, revestirTodo: false }, ABERTURAS_INICIALES, CATALOGO_INICIAL).paredes.find((p) => p.lado === conVentana.lado);
    expect(conVentana.huecos[0].abajo).toBeCloseTo(sin.huecos[0].abajo + conVentana.revestido.bajar, 4);
    expect(conVentana.superficieBruta).toBeGreaterThan(sin.superficieBruta);
  });
  it('con alero en el frente: una mueca por cada viga que sale, y no cuentan como "asoman"', () => {
    const e = armar({ alero: { A: 0.5, B: 0, C: 0, D: 0 } });
    const frente = e.paredes.find((p) => p.lado === 'A');
    const vigas = e.techo.vigas.length;
    expect(frente.muecas.length).toBeGreaterThanOrEqual(vigas);
    frente.muecas.forEach((m) => { expect(m.hasta).toBeGreaterThan(m.desde); expect(m.arriba).toBeGreaterThan(m.abajo); });
    expect(asomanDelRevestimiento(e, listarPiezas(e), CATALOGO_INICIAL)).toEqual([]);
  });
  it('la rigidez usa la altura de la estructura (no la del revestimiento)', () => {
    const e = armar();
    e.paredes.forEach((p) => expect(p.alturasEstructura[0]).toBeLessThan(p.alturas[0]));
  });
  it('"revestirTodo: false" deja todo como antes', () => {
    const e = armar({ revestirTodo: false });
    e.paredes.forEach((p) => { expect(p.revestido).toBeUndefined(); expect(p.esquinas[0][1]).toBeCloseTo(P.elevacion, 6); });
  });
});
