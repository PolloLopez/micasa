// v1.212/v1.213: perfiles C de costado (cara lisa arriba), el plano de la mini app y las diagonales por el lado largo.
import { describe, it, expect } from 'vitest';
import { vaDeCostado, medidaAlto, medidaVista, puedeIrDeCostado } from './uniones.js';
import { revisarEdicion, EDICION_VACIA, esEdicionVacia } from './edicionPiezas.js';
import { dibujoDePieza, cambiosDeLaHoja } from './hojaDeMedidas.js';

const CAT = [{ id: 'correa', perfilId: 'p4' }, { id: 'correaTecho', perfilId: 'p4' }, { id: 'p4', categoria: 'hierro', tipo: 'c', a: 80, b: 40 }];
const faja = { tipo: 'horizontal', insumo: 'correa', desde: [0, 2, 0], hasta: [3, 2, 0] };
const correa = { tipo: 'correa-techo', insumo: 'correaTecho', desde: [0, 5, 0], hasta: [3, 5, 0] };

describe('perfil C de costado', () => {
  it('las fajas van de costado (4 cm); lo demás parado (8 cm), salvo que se elija', () => {
    expect(medidaAlto(faja, CAT)).toBe(0.04);
    expect(medidaAlto(correa, CAT)).toBe(0.08);
    expect(medidaAlto({ ...correa, deCostado: true }, CAT)).toBe(0.04);
    expect(medidaAlto({ ...faja, deCostado: false }, CAT)).toBe(0.08);
  });
  it('solo se elige en un C acostado; la edición lo acepta', () => {
    expect(puedeIrDeCostado(correa, CAT)).toBe(true);
    expect(vaDeCostado({ tipo: 'horizontal', desde: [0, 0, 0], hasta: [0, 3, 0] }, CAT[2])).toBe(false);
    expect(revisarEdicion({ ...EDICION_VACIA, deCostado: true })).toBe(null);
    expect(revisarEdicion({ ...EDICION_VACIA, deCostado: 'si' })).toBeTruthy();
    expect(esEdicionVacia({ ...EDICION_VACIA, deCostado: true })).toBe(false);
  });
});

describe('mini app: plano y lado largo', () => {
  it('en una pared, la pieza va desde la esquina izquierda y a su altura; en el techo, en planta', () => {
    const col = { desde: [-3.7, 0.5, 2.2], hasta: [-3.7, 2.5, 2.2] };
    expect(dibujoDePieza(col, 'A', { base: 0.41 })).toEqual([0, 0.09, 0, 2.09]);
    expect(dibujoDePieza({ desde: [0, 5, 2.2], hasta: [0, 5.4, -2.2] }, 'techo')).toEqual([3.7, 0, 3.7, 4.4]);
  });
  it('la diagonal medida por el lado largo se guarda al eje', () => {
    const datos = { chapa: [], piezas: [{ id: 'jab', largo: 1.093, ladoLargo: 1.18, sobra: 0.087 }] };
    const r = cambiosDeLaHoja({ formato: 'micasa-medidas', medidas: { jab: { ladoLargo: 120 } } }, new Map([['jab', {}]]), datos);
    expect(r.avance.jab.medidaReal).toBe(1.113);
  });
});

describe('v1.215: el cajón de dos C se compra con el C de la lista', () => {
  it('busca el C de las mismas medidas (el labio, el más parecido)', async () => {
    const { cDelCajon } = await import('./perfiles.js');
    const lista = [
      { id: 'p4', categoria: 'hierro', tipo: 'c', a: 80, b: 40, c: 15, espesor: 1.6 },
      { id: 'p5', categoria: 'hierro', tipo: 'c', a: 80, b: 50, c: 0, espesor: 2 },
      { id: 'p16', categoria: 'hierro', tipo: 'cajon', a: 80, b: 40, c: 16, espesor: 1.6 },
    ];
    expect(cDelCajon(lista[2], lista).id).toBe('p4');
    expect(cDelCajon({ ...lista[2], espesor: 2 }, lista)).toBe(null);
    expect(cDelCajon(lista[0], lista)).toBe(null);
  });
});

describe('v1.219: un C parado (sostén vertical) también se elige', () => {
  const sosten = { tipo: 'sosten', insumo: 'correa', desde: [0, 2.8, 0], hasta: [0, 3.9, 0] };
  it('parado (de fábrica): 4 cm a lo ancho de la pared y 8 de fondo; de costado: 8 a lo ancho y 4 de fondo', () => {
    expect(puedeIrDeCostado(sosten, CAT)).toBe(true);
    expect([medidaVista(sosten, CAT), medidaAlto(sosten, CAT)]).toEqual([0.04, 0.08]);
    expect([medidaVista({ ...sosten, deCostado: true }, CAT), medidaAlto({ ...sosten, deCostado: true }, CAT)]).toEqual([0.08, 0.04]);
  });
});


describe('v1.220: correas del techo desde la pared alta', () => {
  it('cada distancia cuenta desde donde quedó la anterior y corre la correa sobre las vigas', async () => {
    const { cambiosDeLaHoja } = await import('./hojaDeMedidas.js');
    // Caída hacia el Frente (A): la pared alta es Vecino (C), su cara de afuera en z = -2,24. Correas de 4 cm de ancho.
    const correas = { alta: 'C', eje: 2, signo: 1, caraAlta: -2.24, pendiente: 0, lista: [
      { id: 'c1', s: 0.02, medio: 0.02, orden: 1, dist: 0 },
      { id: 'c2', s: 1.02, medio: 0.02, orden: 2, dist: 1 },
      { id: 'c3', s: 2.02, medio: 0.02, orden: 3, dist: 1 },
    ] };
    const piezas = new Map(['c1', 'c2', 'c3'].map((id) => [id, { id }]));
    // La 2ª está a 1,10 de la 1ª: se corre 10 cm, y la 3ª (sin medir) la sigue a 1 m.
    const r = cambiosDeLaHoja({ formato: 'micasa-medidas', medidas: { c2: { dist: 110 } } }, piezas, { chapa: [], piezas: [], correas });
    expect(r.movidas.map((x) => [x.pieza.id, x.mover[2]])).toEqual([['c2', 0.1], ['c3', 0.1]]);
    expect(r.resumen.correas).toBe(1);
  });
});
