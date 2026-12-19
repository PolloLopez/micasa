// v1.184.3 (auditoría 19/12, punto 16): el hook de las sub-pestañas, fuera de SubPestanas.jsx (que exporta solo
// componentes, así el recargado en vivo de Vite anda bien).
import { useEstadoGuardado } from './useEstadoGuardado.js';

/**
 * La sub-pestaña activa de un grupo, recordada en este navegador.
 * @param grupo     'estructura', 'paredes'… (para recordarla)
 * @param opciones  [{ clave, nombre, tarjetas?: string[] }]  tarjetas = ids de las tarjetas que tiene (para el 3D)
 */
export function useSubPestana(grupo, opciones) {
  const valida = (v) => opciones.some((o) => o.clave === v);
  const [activa, setActiva] = useEstadoGuardado(`subPestana.${grupo}`, opciones[0]?.clave, valida);
  return [valida(activa) ? activa : opciones[0]?.clave, setActiva];
}

/** La sub-pestaña que tiene una tarjeta (lo elegido en el 3D, ver contextoFoco.js), o null. */
export const subDeTarjeta = (opciones, tarjeta) => opciones.find((o) => o.tarjetas?.includes(tarjeta))?.clave ?? null;
