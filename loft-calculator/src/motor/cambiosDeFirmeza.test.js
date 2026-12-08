// Tests v1.136: aviso cuando la firmeza cambia de nivel. Correr con: npm test
import { describe, it, expect } from 'vitest';
import { cambiosDeNivel } from './cambiosDeFirmeza.js';

const r = (frente, costado) => ({ direcciones: [{ clave: 'frente', ...frente }, { clave: 'costado', ...costado }] });

describe('v1.136: cambiosDeNivel', () => {
  it('avisa solo la dirección que cambió de color, diciendo si mejoró', () => {
    const antes = r({ estado: 'floja', firmeza: 90 }, { estado: 'firme', firmeza: 180 });
    const ahora = r({ estado: 'aceptable', firmeza: 120 }, { estado: 'firme', firmeza: 185 });
    expect(cambiosDeNivel(antes, ahora)).toEqual([{ mejora: true,
      texto: '⬆ Firmeza terminada (viento contra el frente): de 🔴 floja a 🟡 aceptable (90 % → 120 %)' }]);
    expect(cambiosDeNivel(ahora, antes, 'Hoy')[0]).toMatchObject({ mejora: false });
  });
  it('sin cambio de nivel (aunque cambie el %), o sin datos: nada', () => {
    expect(cambiosDeNivel(r({ estado: 'floja', firmeza: 30 }, { estado: 'firme', firmeza: 150 }), r({ estado: 'floja', firmeza: 34 }, { estado: 'firme', firmeza: 160 }))).toEqual([]);
    expect(cambiosDeNivel(null, r({ estado: 'floja' }, { estado: 'firme' }))).toEqual([]);
  });
});
