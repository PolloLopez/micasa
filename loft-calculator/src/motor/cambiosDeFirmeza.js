/**
 * v1.136 (Leandro: "siempre debe ir actualizando la rigidez de la estructura, y alertar cuando cambia de nivel").
 * Compara la firmeza de antes y la de ahora (de cada dirección del viento) y devuelve un texto por cada una que pasó
 * a otro nivel (🔴 floja / 🟡 aceptable / 🟢 firme). La firmeza ya se recalcula sola con cada cambio; esto dice cuándo
 * algo la hizo cambiar de color.
 */
const ICONO = { firme: '🟢', aceptable: '🟡', floja: '🔴' };
const ORDEN = { floja: 0, aceptable: 1, firme: 2 };
const DIRECCION = { frente: 'viento contra el frente', costado: 'viento contra un costado' };

/**
 * @param antes, ahora  rigidezDeLaObra(…) (o null)
 * @param titulo        'Terminada' u 'Hoy'
 * @returns [{ texto, mejora: boolean }]
 */
export function cambiosDeNivel(antes, ahora, titulo = 'Terminada') {
  if (!antes?.direcciones || !ahora?.direcciones) return [];
  return ahora.direcciones.map((d) => {
    const a = antes.direcciones.find((x) => x.clave === d.clave);
    if (!a || a.estado === d.estado) return null;
    const mejora = ORDEN[d.estado] > ORDEN[a.estado];
    return { mejora, texto: `${mejora ? '⬆' : '⬇'} Firmeza ${titulo.toLowerCase()} (${DIRECCION[d.clave] ?? d.clave}): de ${ICONO[a.estado]} ${a.estado} `
      + `a ${ICONO[d.estado]} ${d.estado} (${a.firmeza} % → ${d.firmeza} %)` };
  }).filter(Boolean);
}
