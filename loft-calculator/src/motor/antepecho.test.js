import { describe, it, expect } from 'vitest';
import { corrimientoAntepecho, aberturasParaLaObra, aberturaCruda } from './antepecho.js';

describe('v1.163: desde dónde se mide el antepecho', () => {
  it('desde la cara de abajo baja medio perfil; desde la de arriba sube; el eje no cambia', () => {
    expect(corrimientoAntepecho('abajo', 0.08)).toBeCloseTo(-0.04);
    expect(corrimientoAntepecho('arriba', 0.08)).toBeCloseTo(0.04);
    expect(corrimientoAntepecho('eje', 0.08)).toBe(0);
    expect(corrimientoAntepecho(undefined, 0.08)).toBe(0);
  });

  it('traduce las ventanas, no las puertas, y guarda la original', () => {
    const ventana = { id: 2, tipo: 'ventana', alturaAntepecho: 1.16, alto: 0.98 };
    const puerta = { id: 1, tipo: 'puerta', alturaAntepecho: 0, alto: 2.2 };
    const [p, v] = aberturasParaLaObra([puerta, ventana], 'abajo', 0.08);
    expect(p).toBe(puerta);
    expect(v.alturaAntepecho).toBeCloseTo(1.12);
    expect(v.antepechoMedido).toBe(1.16);
    expect(aberturaCruda(v)).toBe(ventana);
    expect(aberturaCruda(ventana)).toBe(ventana);
  });

  it('con el eje (proyectos viejos) devuelve la misma lista', () => {
    const lista = [{ id: 2, tipo: 'ventana', alturaAntepecho: 1.1 }];
    expect(aberturasParaLaObra(lista, 'eje', 0.08)).toBe(lista);
  });
});
