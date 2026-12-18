// Tests v1.107: firmeza hoy / terminada / con paneles y sugerencias para mejorar. Correr con: npm test
import { describe, it, expect } from 'vitest';
import { sugerenciasDeFirmeza } from './sugerenciasFirmeza.js';
import { rigidezDeLaObra } from './rigidez.js';
import { generarEstructura, listarPiezas, columnasDePared } from './estructura.js';
import { CATALOGO_INICIAL } from './presupuesto.js';
import { resolverCatalogo } from './perfiles.js';
import { PARAMS_INICIALES as P, ABERTURAS_INICIALES } from './parametrosIniciales.js';

const cat = resolverCatalogo(CATALOGO_INICIAL);
const rig = (params, opciones) => { const e = generarEstructura(params, ABERTURAS_INICIALES, CATALOGO_INICIAL); return rigidezDeLaObra(e, listarPiezas(e), cat, 1, opciones); };

describe('v1.107: firmeza en % y escenarios', () => {
  it('firmeza: % de lo que hace falta para el límite (100 % = justo en alto/300)', () => {
    const r = rig(P);
    r.paredes.forEach((p) => {
      const kNecesaria = p.fuerza / p.limite;
      expect(p.firmeza).toBe(Math.round((100 * p.k) / kNecesaria));
    });
    expect(r.peor).toBeDefined();
  });
  it('hoy (solo lo puesto) es menos firme que terminada, y con paneles más', () => {
    const e = generarEstructura(P, ABERTURAS_INICIALES, CATALOGO_INICIAL);
    const piezas = listarPiezas(e);
    const mitad = Object.fromEntries(piezas.filter((_, i) => i % 2 === 0).map((p) => [p.id, { instalada: true }]));
    const hoy = rigidezDeLaObra(e, piezas, cat, 1, { avance: mitad });
    const terminada = rigidezDeLaObra(e, piezas, cat, 1);
    const conPaneles = rigidezDeLaObra(e, piezas, cat, 1, { panelesPorMetro: 300 });
    expect(hoy.direcciones[0].k).toBeLessThan(terminada.direcciones[0].k);
    expect(conPaneles.direcciones[0].k).toBeGreaterThan(terminada.direcciones[0].k);
    const b = conPaneles.paredes.find((p) => p.lado === 'B');
    expect(b.kPaneles).toBeCloseTo(300 * e.paredes.find((p) => p.lado === 'B').largo * 1, 3); // sin aberturas ni interior
  });
});

describe('v1.107: sugerencias (Leandro: "mostrar las sugerencias para mejorar")', () => {
  it('a cada pared floja le propone refuerzos que la mejoran, el mejor primero, con los cambios para aplicar', () => {
    const r = rig(P);
    const s = sugerenciasDeFirmeza(P, r, (p) => rig(p), (lado) => columnasDePared(P, lado).length);
    expect(s.length).toBeGreaterThan(0);
    s.forEach((x) => {
      expect(x.opciones.length).toBeGreaterThan(0);
      expect(x.opciones[0].firmeza).toBeGreaterThan(x.firmeza);
      expect(x.opciones[0].cambios[0][0]).toMatch(new RegExp(`^paredes\\.${x.lado}\\.`));
    });
    // las diagonales largas dejan firme un costado
    const b = s.find((x) => x.lado === 'B');
    expect(b.opciones.find((o) => o.clave === 'largas')?.estado).toBe('firme');
  });
  it('v1.123: propone diagonales cortas en todas las columnas, sin las que pasan por ventanas, y las cortas van antes que las largas', () => {
    const r = rig(P);
    const s = sugerenciasDeFirmeza(P, r, (p) => rig(p), (lado) => columnasDePared(P, lado).length);
    s.forEach((x) => {
      const cortas = x.opciones.find((o) => o.clave === 'cortas');
      if (cortas) {
        // aplicadas, ninguna pasa por una abertura
        const conCortas = rig({ ...P, paredes: { ...P.paredes, [x.lado]: { ...P.paredes[x.lado], jabalcones: cortas.cambios[0][1] } } });
        expect(conCortas.paredes.find((p) => p.lado === x.lado).cortadas).toHaveLength(0);
      }
      // a igual estado, ninguna larga antes que una corta
      x.opciones.forEach((o, i) => { if (i > 0 && o.corta && o.estado === x.opciones[i - 1].estado) expect(x.opciones[i - 1].corta).toBe(true); });
    });
  });
  it('v1.181: con "solo cortos" no aparecen diagonales largas, cruces ni diagonales por planta; sí jabalcones', () => {
    const r = rig(P);
    const s = sugerenciasDeFirmeza(P, r, (p) => rig(p), (lado) => columnasDePared(P, lado).length, () => [], null, [], { soloCortas: true });
    expect(s.length).toBeGreaterThan(0);
    s.forEach((x) => x.opciones.forEach((o) => {
      expect(o.corta).toBe(true);
      expect(['largas', 'cruces', 'crucesTodos', 'porPlanta']).not.toContain(o.clave);
    }));
    expect(s.some((x) => x.opciones.some((o) => /jabalcon/i.test(o.texto)))).toBe(true);
  });
  it('v1.181: en una pared con columnas en el medio, propone jabalcones en todas (las del medio, a los dos lados)', () => {
    const r = rig(P);
    const s = sugerenciasDeFirmeza(P, r, (p) => rig(p), (lado) => columnasDePared(P, lado).length, () => [], null, [], { soloCortas: true });
    const conMedio = s.find((x) => columnasDePared(P, x.lado).length > 2 && x.opciones.some((o) => o.clave === 'jabalconesTodas'));
    if (conMedio) {
      const o = conMedio.opciones.find((x) => x.clave === 'jabalconesTodas');
      const lista = o.cambios[0][1];
      expect(lista.some((j) => j.columna > 0 && j.hacia === 'p1') && lista.some((j) => j.columna > 0 && j.hacia === 'p2')).toBe(true);
      expect(lista.every((j) => j.donde !== 'larga')).toBe(true);
    }
  });
  it('sin paredes flojas, nada que sugerir', () => {
    expect(sugerenciasDeFirmeza(P, null, () => null, () => 2)).toEqual([]);
  });
});

describe('v1.139: no se sugiere lo que choca con una ventana', () => {
  // Una pared floja y una "obra con el cambio" de mentira: cada opción da firme, pero las largas quedan pegadas a una ventana.
  const rigidez = { paredes: ['A', 'B', 'C', 'D'].map((lado) => ({ lado, estado: lado === 'A' ? 'floja' : 'firme', firmeza: 50, pegadas: [], cortadas: [] })) };
  const rigidezCon = (params) => {
    const largas = (params.paredes.A.jabalcones ?? []).some((j) => j.donde === 'larga');
    const cruces = params.paredes.A.riostras === 'todos';
    return { paredes: [{ lado: 'A', estado: 'firme', firmeza: 300, desplazamiento: 1,
      pegadas: largas ? ['jab:A:0:larga:p2'] : [], cortadas: cruces ? [{ id: 'riostra:A:1' }] : [] }] };
  };
  const claves = sugerenciasDeFirmeza(P, rigidez, rigidezCon, () => 3)[0].opciones.map((o) => o.clave);
  it('las diagonales largas pegadas a una ventana y los cruces que cortan una, afuera; el resto sí', () => {
    expect(claves).not.toContain('largas');
    expect(claves).not.toContain('crucesTodos');
    expect(claves).toContain('jabalcones');
  });
});

describe('v1.141: cuando no hay refuerzo, dice qué planta es la floja', () => {
  it('la de menos rigidez, y si es la de arriba', () => {
    const rigidez = { paredes: ['A', 'B', 'C', 'D'].map((lado) => ({ lado, estado: lado === 'D' ? 'floja' : 'firme', firmeza: 46,
      plantas: [{ desde: 0.41, hasta: 2.75, k: 1464 }, { desde: 2.75, hasta: 5.29, k: 290 }] })) };
    const r = sugerenciasDeFirmeza(P, rigidez, () => null, () => 3)[0];
    expect(r).toMatchObject({ lado: 'D', opciones: [], plantaFloja: { desde: 2.75, hasta: 5.29, arriba: true } });
  });
});

describe('v1.165: cada sugerencia dice qué agrega y dónde', () => {
  it('con las piezas de hoy, las opciones traen la lista de piezas nuevas de esa pared; y la planta, vano por vano', () => {
    const e = generarEstructura(P, ABERTURAS_INICIALES, CATALOGO_INICIAL);
    const r = rigidezDeLaObra(e, listarPiezas(e), cat, 1);
    const rigCon = (p) => { const ev = generarEstructura(p, ABERTURAS_INICIALES, CATALOGO_INICIAL); return { ...rigidezDeLaObra(ev, listarPiezas(ev), cat, 1), piezasVariante: listarPiezas(ev) }; };
    const s = sugerenciasDeFirmeza(P, r, rigCon, (lado) => columnasDePared(P, lado).length, () => [], listarPiezas(e), e.paredes);
    const conPiezas = s.flatMap((x) => x.opciones).filter((o) => o.agrega.length);
    expect(conPiezas.length).toBeGreaterThan(0);
    expect(conPiezas[0].agrega[0]).toMatch(/de la esquina izquierda · de .* m de alto$/);
    expect(s.every((x) => Array.isArray(x.vanos) && Array.isArray(x.queChocan))).toBe(true);
  });
});

describe('v1.181.2: un jabalcón que pasa por una puerta no traba ni se sugiere', () => {
  it('rigidez: el jabalcón que cruza el vano va a "cortadas" y no suma', async () => {
    const { huecoQueCruza } = await import('./rigidez.js');
    const e = generarEstructura(P, ABERTURAS_INICIALES, CATALOGO_INICIAL);
    const pared = e.paredes.find((w) => (w.huecosEstructura ?? w.huecos ?? []).some((h) => h.abajo < 0.1)); // la de la puerta
    const h = (pared.huecosEstructura ?? pared.huecos).find((x) => x.abajo < 0.1);
    const [a, b] = pared.esquinasEstructura ?? pared.esquinas;
    const en = (s, y) => [a[0] + (b[0] - a[0]) * s / pared.largo, y, a[2] + (b[2] - a[2]) * s / pared.largo];
    const medio = (h.desde + h.hasta) / 2;
    const jab = { id: 'agr:1', tipo: 'jabalcon', grupos: [pared.lado], desde: en(medio - 0.25, P.elevacion + 0.9), hasta: en(medio + 0.25, P.elevacion + 0.05), insumo: 'jabalcon' };
    expect(huecoQueCruza(jab, pared)).toBeTruthy();
    const con = rig({ ...P, piezasAgregadas: [jab] });
    expect(con.paredes.find((x) => x.lado === pared.lado).cortadas.some((c) => c.id === 'agr:1')).toBe(true);
  });
});
