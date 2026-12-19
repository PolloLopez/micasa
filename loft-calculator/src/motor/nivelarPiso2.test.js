// v1.183.6 / v1.183.7: nivelar el piso 2 (hierro a hierro) y la planta baja al ras de los bordes.
import { describe, it, expect } from 'vitest';
import { generarEstructura, listarPiezas } from './estructura.js';
import { CATALOGO_INICIAL } from './presupuesto.js';
import { PARAMS_INICIALES as P, ABERTURAS_INICIALES } from './parametrosIniciales.js';
import { medidaAlto } from './uniones.js';
import { nivelarPiso2, nivelarPlantaBaja, alturaHierroAHierro } from './nivelarPiso2.js';

const aplicar = (p, cambios) => cambios.reduce((q, [k, v]) => ({ ...q, [k]: v }), p);
const arribaDe = (x) => (x.desde[1] + x.hasta[1]) / 2 + medidaAlto(x, CATALOGO_INICIAL) / 2;
const piezas = (p) => listarPiezas(generarEstructura(p, ABERTURAS_INICIALES, CATALOGO_INICIAL));

describe('nivelar los pisos', () => {
  it('piso 2: queda a la medida hierro a hierro, al ras, aunque un transversal estuviera corrido a mano', () => {
    const transv = piezas(P).find((x) => x.tipo === 'transv-piso2');
    if (!transv) return; // el ejemplo sin transversales en el piso 2
    const p = { ...P, piezasEditadas: { [String(transv.id).split('~')[0]]: { recorteInicio: 0, recorteFin: 0, moverX: 0, moverY: 0.06, moverZ: 0, perfil: null, perfilLista: null } } };
    const r = nivelarPiso2(p, ABERTURAS_INICIALES, CATALOGO_INICIAL, 2.385);
    const q = aplicar(p, r.cambios);
    const ps = piezas(q);
    expect(alturaHierroAHierro(ps, CATALOGO_INICIAL, q)).toBeCloseTo(2.385, 4);
    ps.filter((x) => ['marco-piso2', 'transv-piso2'].includes(x.tipo) || (x.tipo === 'piso2' && !x.madera))
      .forEach((x) => expect(arribaDe(x)).toBeCloseTo(r.arriba, 4));
  });
  it('planta baja: un tirante corrido 2 cm abajo vuelve al ras; la altura (elevación) no cambia', () => {
    const tirante = piezas(P).find((x) => x.tipo === 'piso' && !x.madera);
    const id = String(tirante.id).split('~')[0];
    const p = { ...P, piezasEditadas: { [id]: { recorteInicio: 0, recorteFin: 0, moverX: 0, moverY: -0.02, moverZ: 0, perfil: null, perfilLista: null } } };
    const r = nivelarPlantaBaja(p, ABERTURAS_INICIALES, CATALOGO_INICIAL);
    const q = aplicar(p, r.cambios);
    expect(q.elevacion).toBe(P.elevacion);
    expect(r.movidas.some((x) => x.id === id && Math.abs(x.subir - 0.02) < 1e-6)).toBe(true);
    piezas(q).filter((x) => ['marco-piso', 'piso', 'transv-piso'].includes(x.tipo) && !x.madera)
      .forEach((x) => expect(arribaDe(x)).toBeCloseTo(r.arriba, 4));
  });
});

import { pisosTerminados, alturaDelPiso, conPisos } from './pisos.js';
import { ubicarMueble } from './interiores.js';

describe('v1.184: un solo piso terminado', () => {
  it('se arma desde el borde (cara de arriba + tirantes apoyados + placa + flotante), no desde la tierra', () => {
    const p = { ...P, escalera: { ...P.escalera, pisoFlotante: 0.008 } };
    const pt = pisosTerminados(p, CATALOGO_INICIAL);
    expect(pt.referencia).toBeCloseTo(p.elevacion + medidaAlto({ tipo: 'marco-piso' }, CATALOGO_INICIAL) / 2, 6);
    expect(pt.piso.terminado).toBeGreaterThan(pt.piso.borde);
    expect(alturaDelPiso(conPisos(p, CATALOGO_INICIAL), 'piso')).toBeCloseTo(pt.piso.terminado, 6);
  });
  it('la escalera, los muebles y los tabiques apoyan en el mismo piso', () => {
    const p = conPisos(P, CATALOGO_INICIAL);
    const e = generarEstructura(P, ABERTURAS_INICIALES, CATALOGO_INICIAL);
    expect(e.escalera.resumen.pisoAbajo).toBeCloseTo(p.pisosTerminados.piso.terminado, 6);
    const tabiques = listarPiezas(e).filter((x) => x.tipo === 'tabique');
    if (tabiques.length) expect(Math.min(...tabiques.map((x) => Math.min(x.desde[1], x.hasta[1])))).toBeCloseTo(p.pisosTerminados.piso.terminado, 4);
    const m = (P.muebles ?? []).find((x) => (x.nivel ?? 'piso') === 'piso' && !(x.elevacion > 0));
    if (m) expect(ubicarMueble(p, m).y).toBeCloseTo(p.pisosTerminados.piso.terminado, 6);
  });
});

import { subidaDeLosBordes } from './pisos.js';

describe('v1.184.1: auditoría 4 y 5', () => {
  it('5: si los bordes del piso 2 se corrieron a mano, el piso (y la escalera) apoyan en ellos', () => {
    const sin = pisosTerminados(P, CATALOGO_INICIAL);
    const ed = { recorteInicio: 0, recorteFin: 0, moverX: 0, moverY: 0.04, moverZ: 0, perfil: null, perfilLista: null };
    const p = { ...P, piezasEditadas: { 'marco-piso2:0': ed, 'marco-piso2:1': ed } };
    expect(subidaDeLosBordes(p, 'piso2')).toBeCloseTo(0.04);
    const con = pisosTerminados(p, CATALOGO_INICIAL);
    if (sin.piso2) expect(con.piso2.terminado - sin.piso2.terminado).toBeCloseTo(0.04, 6);
    expect(con.piso.terminado).toBeCloseTo(sin.piso.terminado, 6);
    const e = generarEstructura(p, ABERTURAS_INICIALES, CATALOGO_INICIAL);
    if (sin.piso2) expect(e.escalera.resumen.pisoAbajo + e.escalera.resumen.alturaTotal).toBeCloseTo(con.piso2.terminado, 4);
  });
  it('4: una pisada de 23 cm cómoda no tiene aviso de "huella corta"', () => {
    const alto = generarEstructura(P, ABERTURAS_INICIALES, CATALOGO_INICIAL).escalera.resumen.alturaTotal;
    const n = 13;
    const e = generarEstructura({ ...P, escalera: { ...P.escalera, huella: 0.23, contrahuellaObjetivo: alto / n } }, ABERTURAS_INICIALES, CATALOGO_INICIAL);
    expect(e.escalera.resumen.avisos.some((a) => /Huella corta/.test(a))).toBe(false);
    const corta = generarEstructura({ ...P, escalera: { ...P.escalera, huella: 0.21 } }, ABERTURAS_INICIALES, CATALOGO_INICIAL);
    expect(corta.escalera.resumen.avisos.some((a) => /Huella corta/.test(a))).toBe(true);
  });
});
