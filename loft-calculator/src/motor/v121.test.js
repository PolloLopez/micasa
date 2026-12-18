// Tests v1.121: revestimiento por pared, muecas de adentro, "va apoyada sobre", colocar entre perfiles y diagonales
// cortadas por las ventanas. Correr con: npm test
import { describe, it, expect } from 'vitest';
import { generarEstructura, listarPiezas } from './estructura.js';
import { PARAMS_INICIALES as P, ABERTURAS_INICIALES } from './parametrosIniciales.js';
import { CATALOGO_INICIAL } from './presupuesto.js';
import { asomanDelRevestimiento, colocarEntrePerfiles } from './asomanDelRevestimiento.js';
import { apoyosPosibles } from './comoTermina.js';
import { acostada } from './vecinosDePieza.js';
import { rigidezDeLaObra, huecoQueCruza } from './rigidez.js';
import { EDICION_VACIA } from './edicionPiezas.js';
import { validarParametros } from './validacion.js';

const armar = (params) => generarEstructura(params, ABERTURAS_INICIALES, CATALOGO_INICIAL);
const conPared = (lado, cambios) => ({ ...P, paredes: { ...P.paredes, [lado]: { ...P.paredes[lado], ...cambios } } });

describe('v1.121: revestimiento de cada pared', () => {
  it('una pared con zócalo no baja; otra no sube', () => {
    const e = armar(conPared('A', { revestimientoBaja: false }));
    expect(e.paredes.find((p) => p.lado === 'A').revestido?.bajar ?? 0).toBe(0);
    expect(e.paredes.find((p) => p.lado === 'C').revestido.bajar).toBeGreaterThan(0);
    const e2 = armar(conPared('C', { revestimientoSube: false }));
    expect(e2.paredes.find((p) => p.lado === 'C').revestido?.subir ?? 0).toBe(0);
    expect(validarParametros(conPared('A', { revestimientoBaja: 'no' }))['paredes.A.revestimientoBaja']).toBeTruthy();
  });
  it('el revestimiento interior: de la estructura, con muecas donde lo atraviesan las vigas del techo', () => {
    const e = armar({ ...conPared('A', { panelInterior: 'panelMuros' }), alero: { A: 0.5, B: 0, C: 0, D: 0 } });
    const a = e.paredes.find((p) => p.lado === 'A');
    expect(a.esquinasEstructura[0][1]).toBeCloseTo(P.elevacion, 6);
    expect(a.muecasInterior.length).toBeGreaterThan(0);
    a.muecasInterior.forEach((m) => expect(m.abajo).toBeGreaterThan(0.1));
  });
});

describe('v1.121: va apoyada sobre', () => {
  it('una correa de techo (en el mismo plano) cruza las vigas: se puede apoyar sobre ellas', () => {
    const P2 = { ...P, uniones: { ...P.uniones, enteras: { ...P.uniones.enteras, vigasCorreas: 'vigas' } } }; // mismo plano
    const e = armar(P2);
    const piezas = listarPiezas(e);
    const correa = piezas.find((p) => p.tipo === 'correa-techo');
    const apoyos = apoyosPosibles(correa, e.crucesDePiezas, piezas, {}, acostada);
    const vigas = apoyos.find((g) => g.tipo === 'viga-techo');
    expect(vigas?.cruces.length ?? 0).toBeGreaterThan(0);
    expect(vigas.apoyada).toBe(0);
    const elegidos = Object.fromEntries(vigas.cruces.map((c) => [c.clave, { forma: 'debajo', abajo: c.otra.id.split('~')[0], mueve: correa.id.split('~')[0] }]));
    const e2 = armar({ ...P2, crucesElegidos: elegidos });
    const p2 = listarPiezas(e2);
    const c2 = p2.find((p) => p.id.split('~')[0] === correa.id.split('~')[0]);
    const g2 = apoyosPosibles(c2, e2.crucesDePiezas, p2, elegidos, acostada).find((g) => g.tipo === 'viga-techo');
    expect(g2.apoyada).toBe(g2.cruces.length);
  });
});

describe('v1.121: colocar entre perfiles', () => {
  it('una agregada que asoma del techo se baja y deja de asomar', () => {
    const e0 = armar(P);
    const c = e0.techo.correas[2];
    // v1.180: con correas apoyadas, la agregada queda apoyada en las vigas: tiene que ser una correa (un perfil más
    // alto, apoyado, asomaría igual; eso lo avisa, bien).
    const insumo = CATALOGO_INICIAL.find((i) => i.id === 'correaTecho') ? 'correaTecho' : CATALOGO_INICIAL.find((i) => i.categoria === 'perfil').id;
    const sube = (q) => q.map((v, i) => (i === 1 ? v + 0.1 : v));
    const params = { ...P, piezasAgregadas: [{ id: 'agr:1', tipo: 'correa-techo', grupos: ['techo'], desde: sube(c.desde), hasta: sube(c.hasta), insumo }] };
    const e = armar(params);
    const avisos = asomanDelRevestimiento(e, listarPiezas(e), CATALOGO_INICIAL);
    expect(avisos).toHaveLength(1);
    const r = colocarEntrePerfiles(avisos, params.piezasEditadas, params.piezasAgregadas, EDICION_VACIA);
    const e2 = armar({ ...params, piezasAgregadas: r.piezasAgregadas });
    expect(asomanDelRevestimiento(e2, listarPiezas(e2), CATALOGO_INICIAL)).toEqual([]);
  });
  it('una pieza de la app que asoma de costado se corre con una edición (y no asoma más)', () => {
    const e0 = armar(P);
    const faja = listarPiezas(e0).find((p) => p.id === 'horiz:A:2:1');
    const params = { ...P, piezasEditadas: { 'horiz:A:2:1': { ...EDICION_VACIA, moverZ: 0.1 } } }; // pared A: hacia afuera es +z
    const e = armar(params);
    const avisos = asomanDelRevestimiento(e, listarPiezas(e), CATALOGO_INICIAL).filter((a) => a.pieza.id.startsWith('horiz:A:2:1'));
    expect(avisos.length).toBeGreaterThan(0);
    const r = colocarEntrePerfiles(avisos, params.piezasEditadas, [], EDICION_VACIA);
    const e2 = armar({ ...params, piezasEditadas: r.piezasEditadas });
    expect(asomanDelRevestimiento(e2, listarPiezas(e2), CATALOGO_INICIAL).filter((a) => a.pieza.id.startsWith('horiz:A:2:1'))).toEqual([]);
    expect(faja).toBeTruthy();
  });
});

describe('v1.121: diagonales cortadas por ventanas', () => {
  it('una diagonal larga que pasa por la puerta del frente no cuenta (y se avisa)', () => {
    const params = conPared('A', { jabalcones: [{ columna: 0, donde: 'larga', hacia: 'p2' }] });
    const e = armar(params);
    const piezas = listarPiezas(e);
    const r = rigidezDeLaObra(e, piezas, CATALOGO_INICIAL, 1);
    const a = r.paredes.find((p) => p.lado === 'A');
    expect(a.cortadas).toHaveLength(1);
    expect(a.riostras).toBe(0);
    const diag = piezas.find((p) => p.tipo === 'diagonal');
    expect(huecoQueCruza(diag, e.paredes.find((p) => p.lado === 'A'))).toBeTruthy();
  });
  it('una ventana a futuro también corta (en "terminada"), pero no en "hoy"', () => {
    const futuras = ABERTURAS_INICIALES.map((op) => ({ ...op, futura: true }));
    const params = conPared('A', { jabalcones: [{ columna: 0, donde: 'larga', hacia: 'p2' }] });
    const e = generarEstructura(params, futuras, CATALOGO_INICIAL);
    const piezas = listarPiezas(e);
    expect(rigidezDeLaObra(e, piezas, CATALOGO_INICIAL, 1).paredes.find((p) => p.lado === 'A').cortadas.length).toBe(1);
    const avance = Object.fromEntries(piezas.map((p) => [p.id, { instalada: true }]));
    expect(rigidezDeLaObra(e, piezas, CATALOGO_INICIAL, 1, { avance }).paredes.find((p) => p.lado === 'A').cortadas.length).toBe(0);
  });
});

describe('v1.149: una agregada partida en tramos se corre una sola vez', () => {
  it('agr:9~1 y agr:9~2 con el mismo corrimiento: agr:9 se mueve 1 cm, no 2', () => {
    const g = { id: 'agr:9', insumo: 'solera', desde: [0, 0.45, 2.19], hasta: [3, 0.45, 2.19] };
    const tramo = (n) => ({ pieza: { id: `agr:9~${n}`, agregada: true }, mover: [0, 0, 0.01] });
    const r = colocarEntrePerfiles([tramo(1), tramo(2)], {}, [g], {});
    expect(r.piezasAgregadas[0].desde[2]).toBe(2.2);
  });
});
