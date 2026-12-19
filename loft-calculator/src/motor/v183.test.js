// v1.183: tope de escalera ubicado desde el borde de piso (cara de adentro / afuera), obra civil "ya hecha".
import { describe, it, expect } from 'vitest';
import { paralelasCercanas, medidaDesdePerfil, corrimientoDesdePerfil, apoyoDebajo, alturaSobreElPiso, hastaPorDefecto, pieDeZancaDesdePerfil } from './ubicarDesdePerfil.js';
import { cuentasDeObraCivil } from './obraCivil.js';
import { INSUMO_DE_TIPO } from './piezasAgregadas.js';
import { NOMBRE_TIPO_PIEZA } from './estructura.js';

// Catálogo mínimo: borde de piso en caño 80×80 y el ángulo (apoyo de escalón) de 40 mm.
const catalogo = [
  { id: 'p80', categoria: 'hierro', tipo: 'cuadrado', a: 80 },
  { id: 'ang40', categoria: 'hierro', tipo: 'angulo', a: 40, b: 40 },
  { id: 'bordePiso', perfilId: 'p80' },
  { id: 'apoyoEscalon', perfilId: 'ang40' },
];
// Borde de piso a lo largo de x en z = 0; el tope paralelo, 0,5 m adentro (z = 0,5), a la misma altura.
const borde = { id: 'marco:A', tipo: 'marco-piso', desde: [0, 0.5, 0], hasta: [4, 0.5, 0] };
const tope = { id: 'agr:9', tipo: 'tope-escalera', insumo: 'apoyoEscalon', desde: [1, 0.5, 0.5], hasta: [2, 0.5, 0.5] };

describe('ubicar desde un perfil paralelo', () => {
  it('encuentra el borde de piso y da las medidas desde adentro, afuera y eje', () => {
    const [ref] = paralelasCercanas(tope, [borde, tope], catalogo);
    expect(ref.otra.id).toBe('marco:A');
    expect(ref.distancia).toBeCloseTo(0.48); // del eje del borde a la cara cercana del ángulo
    // Eje a eje 0,50; a la cara cercana del ángulo (−0,02) = 0,48; desde la cara de adentro del caño (−0,04) = 0,44.
    expect(medidaDesdePerfil(ref, 'eje')).toBeCloseTo(0.48);
    expect(medidaDesdePerfil(ref, 'adentro')).toBeCloseTo(0.44);
    expect(medidaDesdePerfil(ref, 'afuera')).toBeCloseTo(0.52);
  });

  it('escribir 0,60 desde la cara de afuera corre la pieza 8 cm alejándola del borde', () => {
    const [ref] = paralelasCercanas(tope, [borde, tope], catalogo);
    const [dx, dy, dz] = corrimientoDesdePerfil(ref, 'afuera', 0.6);
    expect(dx).toBeCloseTo(0);
    expect(dy).toBeCloseTo(0);
    expect(dz).toBeCloseTo(0.08);
  });

  it('v1.183.1: un tope que llega de punta al borde se mide hasta su punta (en planta)', () => {
    // Borde de Calle a lo largo de z en x = 0; el tope va en x de 0,30 a 1,05 (de punta al borde).
    const calle = { id: 'marco-piso:D', tipo: 'marco-piso', desde: [0, 0.45, -2], hasta: [0, 0.45, 2] };
    const dePunta = { id: 'agr:10', tipo: 'tope-escalera', insumo: 'apoyoEscalon', desde: [1.05, 0.5, 0.3], hasta: [0.3, 0.5, 0.3] };
    const [ref] = paralelasCercanas(dePunta, [calle, dePunta], catalogo);
    expect(ref.otra.id).toBe('marco-piso:D');
    expect(ref.paralela).toBe(false);
    expect(medidaDesdePerfil(ref, 'adentro')).toBeCloseTo(0.26); // 0,30 − 0,04 (medio caño)
    expect(medidaDesdePerfil(ref, 'afuera')).toBeCloseTo(0.34);
    // 0,20 desde la cara de adentro: se acerca 6 cm (en x, hacia el borde).
    expect(corrimientoDesdePerfil(ref, 'adentro', 0.2)[0]).toBeCloseTo(-0.06);
  });

  it('no toma un perfil que no queda enfrente (a lo largo)', () => {
    const lejos = { id: 'marco:X', tipo: 'marco-piso', desde: [6, 0.5, 0], hasta: [9, 0.5, 0] };
    expect(paralelasCercanas(tope, [lejos, tope], catalogo)).toEqual([]);
  });

  it('v1.183.1: apoyarla encima del piso (sube hasta la cara de arriba de lo que tiene debajo)', () => {
    // El tope duplicado de una pieza del piso queda a su misma altura (0,45): tiene que subir 4 cm + 1,9 cm.
    const piso = { id: 'piso:2', tipo: 'marco-piso', desde: [1.5, 0.45, -2], hasta: [1.5, 0.45, 2] };
    const alMedio = { ...tope, desde: [1, 0.45, 0.5], hasta: [2, 0.45, 0.5] };
    const a = apoyoDebajo(alMedio, [piso, alMedio], catalogo);
    expect(a.otra.id).toBe('piso:2');
    expect(a.delta).toBeCloseTo(0.04 + 0.02); // cara de arriba del caño (0,49) − cara de abajo del ángulo (0,43)
    // Una pieza de arriba (techo) no la sostiene.
    const techo = { id: 'v:1', tipo: 'marco-piso', desde: [1.5, 3, -2], hasta: [1.5, 3, 2] };
    expect(apoyoDebajo(alMedio, [techo, alMedio], catalogo)).toBeNull();
  });

  it('el tope de escalera es un tipo con su nombre y va al renglón de apoyos de escalón', () => {
    expect(NOMBRE_TIPO_PIEZA['tope-escalera']).toMatch(/Tope de escalera/);
    expect(INSUMO_DE_TIPO['tope-escalera']).toBe('apoyoEscalon');
  });
});

describe('v1.183.1: zanca, columna y altura sobre el piso', () => {
  const calle = { id: 'marco-piso:D', tipo: 'marco-piso', desde: [0, 0.45, -2], hasta: [0, 0.45, 2] };
  const cierre = { id: 'viga-cierre:1', tipo: 'marco-piso', desde: [0, 2.9, -2], hasta: [0, 2.9, 2] };
  it('una zanca (inclinada) se mide desde el borde de piso y desde la viga de cierre de arriba', () => {
    const zanca = { id: 'esc-zanca:1', tipo: 'marco-piso', desde: [0.5, 0.49, 1], hasta: [0.5, 2.9, -1.5] };
    const refs = paralelasCercanas(zanca, [calle, cierre, zanca], catalogo);
    expect(refs.map((r) => r.otra.id).sort()).toEqual(['marco-piso:D', 'viga-cierre:1']);
    const r = refs.find((x) => x.otra.id === 'marco-piso:D');
    expect(medidaDesdePerfil(r, 'adentro')).toBeCloseTo(0.5 - 0.04 - 0.04);
  });
  it('una columna (vertical) se mide en planta hasta su cara, y su altura desde la cara de arriba del borde', () => {
    const col = { id: 'col:1', tipo: 'marco-piso', desde: [1, 0.6, 0], hasta: [1, 2.9, 0] };
    const [r] = paralelasCercanas(col, [calle, col], catalogo);
    expect(medidaDesdePerfil(r, 'afuera')).toBeCloseTo(1 - 0.04 + 0.04);
    expect(alturaSobreElPiso(col, catalogo, 0.49)).toBeCloseTo(0.11);
    // Horizontal: desde su cara de abajo (ángulo de 4 cm a 0,51 → cara de abajo 0,49 → 0).
    expect(alturaSobreElPiso({ ...tope, desde: [1, 0.51, 0.5], hasta: [2, 0.51, 0.5] }, catalogo, 0.49)).toBeCloseTo(0);
  });
});

describe('v1.183.1: el ángulo soldado ENCIMA del borde de piso (foto de Leandro)', () => {
  // Casa de 4 × 4: borde de Calle en x = 0 y el de Patio´ en x = 4 (el adentro de la casa es hacia x positivo).
  const calle = { id: 'marco-piso:D', tipo: 'marco-piso', desde: [0, 0.45, 0], hasta: [0, 0.45, 4] };
  const patio = { id: 'marco-piso:B', tipo: 'marco-piso', desde: [4, 0.45, 0], hasta: [4, 0.45, 4] };
  // El ángulo (4 cm) encima del borde, con su cara hacia adentro a 1 cm de la cara interior del caño (x = 0,03).
  const angulo = { id: 'agr:11', tipo: 'tope-escalera', insumo: 'apoyoEscalon', desde: [0.01, 0.51, 1], hasta: [0.01, 0.51, 1.75] };
  it('se mide desde la cara interior y la exterior del borde, aunque esté encima', () => {
    const ref = paralelasCercanas(angulo, [calle, patio, angulo], catalogo).find((r) => r.otra.id === 'marco-piso:D');
    expect(ref.deLaCasa).toBe(true);
    // Hasta su cara hacia adentro (x = 0,03): desde la interior (x = 0,04) −0,01; desde la exterior (x = −0,04) 0,07.
    expect(medidaDesdePerfil(ref, 'adentro', 'lejos')).toBeCloseTo(-0.01);
    expect(medidaDesdePerfil(ref, 'afuera', 'lejos')).toBeCloseTo(0.07);
    // Hasta su cara hacia afuera (x = −0,01): 0,03 desde la exterior.
    expect(medidaDesdePerfil(ref, 'afuera', 'cerca')).toBeCloseTo(0.03);
    // Al ras de la cara interior: se corre 1 cm hacia adentro.
    expect(corrimientoDesdePerfil(ref, 'adentro', 0, 'lejos')[0]).toBeCloseTo(0.01);
  });
  it('la apoya encima del borde (sube hasta la cara de arriba del caño)', () => {
    const abajo = { ...angulo, desde: [0.01, 0.45, 1], hasta: [0.01, 0.45, 1.75] };
    expect(apoyoDebajo(abajo, [calle, patio, abajo], catalogo).delta).toBeCloseTo(0.06);
  });
  it('la zanca soldada a la viga se mide por defecto hasta su otra punta', () => {
    const viga = { id: 'viga-cierre:1', tipo: 'viga-cierre', desde: [3, 2.9, 0], hasta: [3, 2.9, 4] };
    const zanca = { id: 'esc-zanca:1', tipo: 'zanca', insumo: 'bordePiso', desde: [0.5, 0.49, 2], hasta: [2.96, 2.9, 2] };
    const ref = paralelasCercanas(zanca, [calle, patio, viga, zanca], catalogo).find((r) => r.otra.id === 'viga-cierre:1');
    expect(hastaPorDefecto(ref)).toBe('lejos');
    // La viga de cierre no es del perímetro: sus caras se nombran respecto de la zanca.
    expect(ref.deLaCasa).toBe(false);
    expect(Math.abs(medidaDesdePerfil(ref, 'adentro', 'lejos'))).toBeGreaterThan(2);
  });
});

describe('v1.183.4: el pie de la zanca desde el borde (arriba no se mueve: cambia la pisada)', () => {
  // Casa de x = 0 (Calle) a x = 4 (Patio´); la zanca baja hacia Calle: pie en x = 1 (piso), arriba en x = 3,5.
  const calle = { id: 'marco-piso:D', tipo: 'marco-piso', desde: [0, 0.45, 0], hasta: [0, 0.45, 4] };
  const patio = { id: 'marco-piso:B', tipo: 'marco-piso', desde: [4, 0.45, 0], hasta: [4, 0.45, 4] };
  const zanca = { id: 'esc-zanca:1', tipo: 'zanca', insumo: 'bordePiso', desde: [1, 0.49, 2], hasta: [3.5, 2.9, 2] };
  const pie = { direccion: [-1, 0], contrahuellas: 14, huella: 0.24 };
  it('mide hasta el pie desde la cara interior y la exterior', () => {
    const ref = paralelasCercanas(zanca, [calle, patio, zanca], catalogo).find((r) => r.otra.id === 'marco-piso:D');
    expect(pieDeZancaDesdePerfil(ref, 'adentro', zanca, pie).medida).toBeCloseTo(0.96);
    expect(pieDeZancaDesdePerfil(ref, 'afuera', zanca, pie).medida).toBeCloseTo(1.04);
  });
  it('acercar el pie 13 cm a Calle alarga cada pisada 1 cm (13 pisadas)', () => {
    const ref = paralelasCercanas(zanca, [calle, patio, zanca], catalogo).find((r) => r.otra.id === 'marco-piso:D');
    expect(pieDeZancaDesdePerfil(ref, 'adentro', zanca, pie, 0.83).pisada).toBeCloseTo(0.25, 4);
    // Desde Patio´ (atrás), alejarlo 13 cm también alarga.
    const refB = paralelasCercanas(zanca, [calle, patio, zanca], catalogo).find((r) => r.otra.id === 'marco-piso:B');
    const hoy = pieDeZancaDesdePerfil(refB, 'adentro', zanca, pie).medida;
    expect(pieDeZancaDesdePerfil(refB, 'adentro', zanca, pie, hoy + 0.13).pisada).toBeCloseTo(0.25, 4);
  });
});

describe('obra civil ya hecha', () => {
  const params = (hecho) => ({
    terreno: { activo: true, frente: 10, fondo: 30, elementos: [
      { id: 1, tipo: 'pozo', diametro: 1.2, hecho },
      { id: 3, tipo: 'camara', ancho: 0.6, largo: 0.6 },
    ] },
  });
  it('el pozo hecho sigue en las partes, pero no suma ladrillos', () => {
    const sinHacer = cuentasDeObraCivil(params(false));
    const hecho = cuentasDeObraCivil(params(true));
    expect(hecho.partes.map((p) => p.clave)).toEqual(sinHacer.partes.map((p) => p.clave));
    expect(hecho.partes.find((p) => p.clave === 'pozo:1').hecho).toBe(true);
    const camara = hecho.partes.find((p) => p.clave === 'camara:3');
    expect(hecho.total.ladrilloComun).toBeCloseTo(camara.ladrilloComun);
    expect(sinHacer.total.ladrilloComun).toBeGreaterThan(hecho.total.ladrilloComun);
  });
});

import { topeContraElPie } from './ubicarDesdePerfil.js';

describe('v1.184.3: tope contra el pie de la escalera', () => {
  it('lo corre sobre la bajada hasta el pie (donde la cara de arriba del larguero toca el piso)', () => {
    // Zanca de 45° bajando hacia x negativo: pie en x = 0 (y 0,5), arriba en x = 2 (y 2,5). Caño de 80 mm.
    const z = { id: 'esc-zanca:1', tipo: 'zanca', insumo: 'bordePiso', desde: [0, 0.5, 0], hasta: [2, 2.5, 0] };
    // Tope (ángulo de 40 mm) de costado a la bajada, 30 cm más allá del pie.
    const tope = { id: 'agr:9', tipo: 'tope-escalera', insumo: 'apoyoEscalon', desde: [-0.3, 0.5, -0.5], hasta: [-0.3, 0.5, 0.5] };
    const r = topeContraElPie(tope, [z, tope], catalogo);
    // El pie llega a x = −0,04 / sen45 = −0,0566; la cara del tope que mira a la escalera, a −0,3 + 0,02 = −0,28.
    expect(r.distancia).toBeCloseTo(-(0.28 - 0.04 / Math.SQRT1_2), 3);
    expect(r.mover[0]).toBeCloseTo(0.28 - 0.04 / Math.SQRT1_2, 3); // se corre hacia la escalera (x positivo)
    expect(r.mover[2]).toBeCloseTo(0, 6);
  });
});
