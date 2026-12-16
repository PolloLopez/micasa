// v1.175: múltiplo de largo del proveedor, retazos bien contados y sugerencia de montar al revés.
import { describe, it, expect } from 'vitest';
import { largoACobrar, cuentaRevestimiento, REVESTIMIENTO_POR_DEFECTO } from './revestimientos.js';
import { cortesDeTiras, retazosEntreParedes } from './cortesPaneles.js';

const panel = { ...REVESTIMIENTO_POR_DEFECTO, id: 'p', nombre: 'Panel', anchoUtil: 1, largoMaximo: 12, costadoMinimo: 0 };

describe('largoACobrar (v1.175)', () => {
  it('redondea hacia arriba al múltiplo del proveedor', () => {
    expect(largoACobrar(4.57, { multiploLargo: 0.5 })).toBe(5);
    expect(largoACobrar(4.5, { multiploLargo: 0.5 })).toBe(4.5); // justo: no sube
    expect(largoACobrar(4.51, { multiploLargo: 0.5 })).toBe(5);
    expect(largoACobrar(0.98, { multiploLargo: 0.5 })).toBe(1);
  });
  it('sin múltiplo (0) deja el largo como está', () => {
    expect(largoACobrar(4.57, { multiploLargo: 0 })).toBe(4.57);
    expect(largoACobrar(4.57, {})).toBe(4.57);
  });
});

describe('pedidos de cada tira con el múltiplo', () => {
  const pano = { largo: 2, h1: 4.57, h2: 4.57, huecos: [], donde: 'lado A', sentido: 'izqDer' };
  it('cada pedazo se pide redondeado y lo de más cuenta como desperdicio', () => {
    const sin = cortesDeTiras(pano, panel);
    const con = cortesDeTiras(pano, { ...panel, multiploLargo: 0.5 });
    expect(sin.tiras[0].pedidos).toEqual([4.57]);
    expect(con.tiras[0].pedidos).toEqual([5]);
    expect(con.desperdicio).toBeCloseTo(sin.desperdicio + 2 * 0.43, 5);
  });
  it('la cuenta del pedido (m²) también va redondeada', () => {
    const r = cuentaRevestimiento({ ...panel, multiploLargo: 0.5 }, [{ ...pano, neto: 9.14 }]);
    expect(r.piezas).toEqual([5, 5]);
    expect(r.cantidad).toBe(10);
  });
  it('con retazos entre paredes, la tira que sale del retazo se descuenta igual (los largos coinciden)', () => {
    const tipo = { ...panel, multiploLargo: 0.5 };
    const a = { largo: 2.4, h1: 2.3, h2: 2.3, huecos: [], donde: 'lado A', sentido: 'izqDer', neto: 5.52 };
    const c = { largo: 2.4, h1: 2.3, h2: 2.3, huecos: [], donde: 'lado C', sentido: 'izqDer', neto: 5.52 };
    expect(retazosEntreParedes([a, c], tipo).reusos).toHaveLength(1);
    const r = cuentaRevestimiento(tipo, [a, c]);
    expect(r.piezas).toHaveLength(5); // 3 + 3 tiras, una sale del retazo de la otra
    expect(r.piezas.every((l) => l === 2.5)).toBe(true);
  });
});

describe('mejorSentidoDelPano (v1.175)', async () => {
  const { mejorSentidoDelPano } = await import('./planos.js');
  // 2,40 m de ancho: dos tiras enteras y una angosta de 0,40. Una puerta de 0,40 justo en la punta derecha.
  const puerta = { desde: 2.0, hasta: 2.4, abajo: 0, arriba: 2.0 };
  const pano = { largo: 2.4, h1: 2.5, h2: 2.5, huecos: [puerta], donde: 'lado A', sentido: 'derIzq' };
  const tipo = { ...panel, costadoMinimo: 0.3, tiraAngosta: 'derecha', multiploLargo: 0.5, angostaDeRecortes: 0 };
  it('si la angosta cae sobre la puerta conviene así; al revés no conviene y no se sugiere', () => {
    const a = mejorSentidoDelPano({ ...pano, sentido: 'izqDer' }, tipo);
    const b = mejorSentidoDelPano({ ...pano, sentido: 'derIzq' }, tipo);
    // Uno de los dos sentidos se sugiere y el otro no (nunca los dos).
    expect([a, b].filter(Boolean)).toHaveLength(1);
    const s = a ?? b;
    expect(s.ahorroM2).toBeGreaterThan(0.1);
  });
  it('con la angosta repartida no sugiere nada', () => {
    expect(mejorSentidoDelPano(pano, { ...tipo, tiraAngosta: 'repartida' })).toBeNull();
  });
});
