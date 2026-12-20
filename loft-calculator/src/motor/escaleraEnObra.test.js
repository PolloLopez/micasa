// v1.186 (Leandro: "quiero poner cómo está realmente la zanca, la alzada y la pisada, y que la app calcule los
// escalones"; "el 2do peldaño, si la alzada es 17 y la madera 4,5, debería tener 12,5 cm. ¿Cierto?").
import { describe, it, expect } from 'vitest';
import { anguloDeLaZanca, escaleraEnObra } from './escaleraEnObra.js';

describe('escalera como está en obra', () => {
  it('el ángulo: la cara de abajo apoya en la arista de la viga', () => {
    const t = anguloDeLaZanca(3.32, 2.385, 0.08);
    expect(3.32 * Math.tan(t) - 0.08 / Math.cos(t)).toBeCloseTo(2.385, 6);
  });
  it('con 17 cm justos y madera de 4,5: el primer ángulo a 12,5 cm del piso terminado (15,3 desde el hierro)', () => {
    const r = escaleraEnObra({ corrida: 3.32, subida: 2.385, alto: 0.08, pisoAbajo: 0.028, alturaTotal: 2.38, alzadaObjetivo: 0.17, espesorPeldano: 0.045 });
    expect(r.alzadas).toBe(14);
    expect(r.alzada).toBeCloseTo(0.17, 4);
    expect(r.peldanos).toHaveLength(13); // el 14º escalón es el piso de arriba
    expect(r.peldanos[0].anguloDesdePiso).toBeCloseTo(0.125, 4);
    expect(r.peldanos[0].anguloDesdeHierro).toBeCloseTo(0.153, 4);
    expect(r.peldanos[1].anguloDesdePiso).toBeCloseTo(0.295, 4); // cada uno, una alzada más
  });
  it('la pisada sale del ángulo (la línea de los escalones va paralela a la zanca)', () => {
    const r = escaleraEnObra({ corrida: 3.32, subida: 2.385, alto: 0.08, pisoAbajo: 0.028, alturaTotal: 2.385, alzadaObjetivo: 0.17, espesorPeldano: 0.045 });
    const t = (r.angulo * Math.PI) / 180;
    expect(r.pisada).toBeCloseTo(r.alzada / Math.tan(t), 2);
    // Las medidas sobre la zanca crecen de a alzada / seno.
    expect(r.peldanos[1].sobreLaZanca - r.peldanos[0].sobreLaZanca).toBeCloseTo(r.alzada / Math.sin(t), 3);
    // Opciones con un escalón más o menos, cada una con su pisada y si es cómoda.
    expect(r.opciones.map((o) => o.alzadas)).toEqual([12, 13, 15, 16]);
  });
  it('el largo: cuánto le falta a la zanca real para llegar a la viga', () => {
    const r = escaleraEnObra({ corrida: 3.32, subida: 2.385, alto: 0.08, pisoAbajo: 0.028, alturaTotal: 2.385, largoReal: 3.734 });
    expect(r.largo.falta).toBeGreaterThan(0.3);
    expect(r.largo.hastaElFondo).toBeGreaterThan(r.largo.hastaLaViga);
  });
  it('sin llegar a la viga, avisa', () => {
    expect(escaleraEnObra({ corrida: 0.2, subida: 2.4, alto: 0.08, alturaTotal: 2.4 }).error).toBeTruthy();
  });
});
