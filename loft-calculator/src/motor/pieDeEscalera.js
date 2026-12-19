/**
 * v1.183.1 (Leandro: "también debería poder agarrar la base de la escalera y moverla mientras me dice la distancia al
 * borde de piso que elegí, y tiene que recalcular la posición de los apoyos de escalón teniendo en cuenta la pisada y
 * alzada que ingresé").
 *
 * El PIE (arranque) de una escalera recta está en: arriba + (contrahuellas − 1) × pisada, en la dirección en que baja.
 * La alzada la manda la altura (no se toca); lo único que mueve el pie es la PISADA. Así que correr el pie X cm es
 * cambiar la pisada en X / (contrahuellas − 1). Los apoyos de escalón los vuelve a armar la escalera con esa pisada.
 */

const punto = (a, b) => a[0] * b[0] + a[1] * b[1];

/**
 * El arranque en planta [x, z] (la primera contrahuella) y hacia dónde baja la escalera [fx, fz], o null.
 * @param escalera  lo que arma generarEscalera (escalones con centro [x, y, z], direccion y huella)
 */
export function arranqueEnPlanta(escalera) {
  const primero = (escalera?.escalones ?? []).find((e) => e.id === 'esc-escalon:1');
  if (!primero?.direccion) return null;
  const f = primero.direccion;
  const h = primero.huella;
  return { punto: [primero.centro[0] + (f[0] * h) / 2, primero.centro[2] + (f[1] * h) / 2], direccion: f };
}

/**
 * Las paredes que tiene enfrente o detrás el pie (las perpendiculares a la bajada) y la distancia del arranque a la
 * cara interior y a la exterior de su borde de piso.
 * @param lados       geometriaLados(params): cada pared con p1 y direccion (la línea es el eje del borde de piso)
 * @param medioBorde  medio ancho del borde de piso (m)
 * @returns [{ lado, interior, exterior, alejarse: [x, z] (dirección en planta que aleja el pie de esa pared) }]
 */
export function distanciasDelPie(arranque, lados, medioBorde) {
  if (!arranque) return [];
  const f = arranque.direccion;
  return Object.entries(lados).filter(([, l]) => Math.abs(punto(l.direccion, f)) < 0.01).map(([lado, l]) => {
    let n = [-l.direccion[1], l.direccion[0]];
    const s0 = punto([arranque.punto[0] - l.p1[0], arranque.punto[1] - l.p1[1]], n);
    if (s0 < 0) n = [-n[0], -n[1]];
    const s = Math.abs(s0); // del eje del borde al arranque
    return { lado, interior: s - medioBorde, exterior: s + medioBorde, alejarse: n };
  }).sort((a, b) => a.interior - b.interior);
}

/**
 * La pisada que deja el pie a `distancia` de esa cara (lo que pide), con la cantidad de contrahuellas de ahora.
 * @param pared   una de distanciasDelPie
 * @param cara    'interior' | 'exterior'
 * @returns la pisada nueva (m), o null si no se puede (escalera de un solo escalón)
 */
export function pisadaParaElPie(pared, cara, distancia, direccion, huellaActual, contrahuellas) {
  if (!(contrahuellas > 1)) return null;
  const correr = distancia - pared[cara]; // > 0: alejar el pie de esa pared
  const aLoLargo = correr * punto(pared.alejarse, direccion); // cuánto se alarga (+) o acorta (−) la escalera
  return Number((huellaActual + aLoLargo / (contrahuellas - 1)).toFixed(4));
}

/**
 * v1.184.1 (auditoría 19/12, punto 3: "el mismo larguero de 3,734 m daba dos escaleras distintas"): el largo de un
 * larguero se mide SIEMPRE de punta a punta, por la cara más larga (lo que se mide en la barra con el metro). Con
 * soportes la escalera lo sabe (resumen.larguero.largoArriba); si no, el largo de la pieza.
 */
export const largoDelLarguero = (resumen, zanca = null) => resumen?.larguero?.largoArriba ?? zanca?.largo ?? null;
