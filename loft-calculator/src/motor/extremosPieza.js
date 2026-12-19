// v1.184.3 (auditoría 19/12, punto 16): antes en EditorPieza.jsx; ahora en el motor (lo usan el editor y el 3D).
import { nombreDePared } from './geometria.js';

/**
 * Nombre de cada extremo de la pieza según hacia dónde apunta:
 * vertical => abajo / arriba; si no, la pared hacia la que mira cada punta.
 */
export function nombresExtremos(original, obra) {
  const d = original.hasta.map((v, i) => v - original.desde[i]);
  const eje = [0, 1, 2].reduce((mayor, i) => (Math.abs(d[i]) > Math.abs(d[mayor]) ? i : mayor), 0);
  const positivo = { 0: `hacia ${nombreDePared('B', obra)} (B)`, 1: 'arriba', 2: `hacia ${nombreDePared('A', obra)} (A)` }[eje];
  const negativo = { 0: `hacia ${nombreDePared('D', obra)} (D)`, 1: 'abajo', 2: `hacia ${nombreDePared('C', obra)} (C)` }[eje];
  // `desde` está del lado negativo si d[eje] > 0.
  return d[eje] > 0 ? { inicio: negativo, fin: positivo } : { inicio: positivo, fin: negativo };
}
