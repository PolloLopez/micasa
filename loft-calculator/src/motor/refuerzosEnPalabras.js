/**
 * v1.165 (Leandro: "en las sugerencias de por qué no es firme, no veo claro qué debería agregar, ni vertical, ni
 * horizontal ni jabalcón (diagonales cortas)").
 *
 * Cada sugerencia de firmeza arma la obra con el refuerzo puesto. Acá se compara esa obra con la de hoy para decir,
 * pieza por pieza, QUÉ se agrega y DÓNDE, con medidas de obra:
 *   "Jabalcón de 0,62 m · de 3,05 a 3,49 m de la esquina izquierda · de 2,20 a 2,64 m de alto"
 * y, cuando una opción no se puede usar, contra qué choca ("pasa por la abertura de 1,20 a 2,40 m").
 * Las medidas sobre la pared son desde la esquina izquierda MIRANDO LA PARED DESDE AFUERA (igual que las aberturas);
 * las alturas, desde el eje del borde de piso (la elevación), igual que el vano de las aberturas.
 */
import { geometriaLados } from './geometria.js';

/** Las piezas que traban una pared (las que suman firmeza en su plano). */
export const TRABAS = new Set(['jabalcon', 'diagonal', 'riostra']);
const NOMBRE = { jabalcon: 'Jabalcón (diagonal corta)', diagonal: 'Diagonal', riostra: 'Cruz (riostra)' };
const m = (v) => (Math.round(v * 100) / 100).toFixed(2).replace('.', ',');
const ordenados = (a, b) => (a <= b ? [a, b] : [b, a]);

/**
 * El "metro" de la pared: desde dónde y hacia dónde se mide. Con la pared de la estructura (estructura.paredes[…]),
 * el mismo que usan sus huecos (así "de 1,03 a 4,03 m" de una ventana y de una diagonal se pueden comparar); si no,
 * la esquina de la planta y la elevación.
 */
export function marcoDePared(lado, params, pared = null) {
  const [a, b] = pared?.esquinasEstructura ?? pared?.esquinas ?? [];
  if (a && b && pared.largo > 0) return { origen: [a[0], a[1], a[2]], dir: [(b[0] - a[0]) / pared.largo, (b[2] - a[2]) / pared.largo], largo: pared.largo };
  const geo = geometriaLados(params)[lado];
  if (!geo) return null;
  return { origen: [geo.p1[0], params.elevacion ?? 0, geo.p1[1]], dir: geo.direccion, largo: geo.largo };
}

/** Dónde queda una pieza sobre su pared: { s1, s2 } (m desde la esquina izquierda) y { y1, y2 } (m de alto). */
export function lugarEnLaPared(p, lado, params, pared = null) {
  const mp = marcoDePared(lado, params, pared);
  if (!mp || !p?.desde || !p?.hasta) return null;
  const sobre = (q) => (q[0] - mp.origen[0]) * mp.dir[0] + (q[2] - mp.origen[2]) * mp.dir[1];
  const [s1, s2] = ordenados(sobre(p.desde), sobre(p.hasta));
  const [y1, y2] = ordenados(p.desde[1] - mp.origen[1], p.hasta[1] - mp.origen[1]);
  return { s1, s2, y1, y2 };
}

/** "Jabalcón (diagonal corta) de 0,62 m · de 3,05 a 3,49 m de la esquina izquierda · de 2,20 a 2,64 m de alto". */
export function describirTraba(p, lado, params, pared = null) {
  const l = lugarEnLaPared(p, lado, params, pared);
  const nombre = NOMBRE[p.tipo] ?? p.tipo;
  if (!l) return `${nombre} de ${m(p.largo ?? 0)} m`;
  return `${nombre} de ${m(p.largo ?? 0)} m · de ${m(l.s1)} a ${m(l.s2)} m de la esquina izquierda · de ${m(l.y1)} a ${m(l.y2)} m de alto`;
}

/** Las trabas de esa pared que están en `despues` y no en `antes` (lo que agrega una sugerencia). */
export function trabasNuevas(antes = [], despues = [], lado) {
  const ya = new Set(antes.map((p) => p.id));
  return despues.filter((p) => TRABAS.has(p.tipo) && p.grupos?.includes(lado) && !ya.has(p.id));
}

/**
 * En palabras: qué agrega la sugerencia y, si no se puede usar, contra qué choca.
 * @param antes  piezas de la obra de hoy
 * @param despues piezas de la obra con la sugerencia puesta
 * @param rHoy   la firmeza de esa pared hoy (rigidez.paredes[…]); rCon: con la sugerencia
 * @returns { agrega: [texto], choques: [texto] }
 */
export function refuerzoEnPalabras(antes, despues, lado, params, rHoy = {}, rCon = {}, pared = null) {
  const nuevas = trabasNuevas(antes, despues, lado);
  const porId = new Map(despues.map((p) => [p.id, p]));
  const cortadasAntes = new Set((rHoy.cortadas ?? []).map((c) => c.id));
  const pegadasAntes = new Set(rHoy.pegadas ?? []);
  const choques = [
    ...(rCon.cortadas ?? []).filter((c) => !cortadasAntes.has(c.id)).map((c) => {
      const p = porId.get(c.id);
      const h = c.hueco ?? {};
      return `${p ? describirTraba(p, lado, params, pared) : c.id}: pasa por la abertura de ${m(h.desde ?? 0)} a ${m(h.hasta ?? 0)} m (el marco la cortaría)`;
    }),
    ...(rCon.pegadas ?? []).filter((id) => !pegadasAntes.has(id)).map((id) => {
      const p = porId.get(id);
      return `${p ? describirTraba(p, lado, params, pared) : id}: pasa pegada a una ventana o puerta (chocaría con el marco)`;
    }),
  ];
  return { agrega: nuevas.map((p) => describirTraba(p, lado, params, pared)), choques };
}

const HORIZONTALES = new Set(['horizontal', 'solera', 'marco-piso', 'marco-piso2', 'viga-cierre']);
const ANCHO_MINIMO = 0.3; // m: un vano más angosto que esto no lleva diagonal

/**
 * v1.165: la planta floja de una pared, vano por vano (entre columnas): qué tiene y si entra una diagonal.
 * Así se ve DÓNDE se puede agregar (o qué ventana o faja molesta), no solo "agregá diagonales".
 * @param planta { desde, hasta } alturas de 3D (m) de la planta floja (rigidez → plantaFloja)
 * @returns [{ desde, hasta (m desde la esquina izquierda), estado: 'libre' | 'abertura' | 'trabado' | 'angosto', texto }]
 */
export function vanosDeLaPlanta(piezas = [], pared, lado, params, planta, { soloCortas = false } = {}) {
  const mp = marcoDePared(lado, params, pared);
  if (!mp || !planta) return [];
  const ya = planta.desde - mp.origen[1];
  const yb = planta.hasta - mp.origen[1];
  const deLaPared = piezas.filter((p) => p.grupos?.includes(lado) && p.desde && p.hasta);
  const lugar = (p) => lugarEnLaPared(p, lado, params, pared);
  // Las columnas que cruzan la planta, por dónde están (las que quedan a menos de 5 cm, una sola).
  const puntos = [0, mp.largo];
  deLaPared.filter((p) => /^columna/.test(p.tipo)).forEach((p) => {
    const l = lugar(p);
    if (l && l.s2 - l.s1 < 0.05 && l.y1 < yb - 0.1 && l.y2 > ya + 0.1) puntos.push((l.s1 + l.s2) / 2);
  });
  const columnas = [...puntos].sort((a, b) => a - b).filter((v, i, l) => i === 0 || v - l[i - 1] > 0.05);
  const huecos = [...(pared?.huecosEstructura ?? pared?.huecos ?? []), ...(pared?.huecosFuturos ?? [])];
  // Las verticales que no son columnas pero van de abajo a arriba de la planta (jambas largas, montantes, sostenes).
  const verticalesAltas = deLaPared.filter((p) => !/^columna/.test(p.tipo) && !TRABAS.has(p.tipo)).map(lugar)
    .filter((l) => l && l.s2 - l.s1 < 0.05 && l.y1 <= ya + 0.15 && l.y2 >= yb - 0.15).map((l) => (l.s1 + l.s2) / 2);
  const vanos = [];
  for (let i = 0; i < columnas.length - 1; i += 1) {
    const [s1, s2] = [columnas[i], columnas[i + 1]];
    const enElVano = (l) => l && (l.s1 + l.s2) / 2 > s1 + 0.02 && (l.s1 + l.s2) / 2 < s2 - 0.02 && (l.y1 + l.y2) / 2 > ya && (l.y1 + l.y2) / 2 < yb;
    const ventanas = huecos.filter((h) => h.desde < s2 - 0.02 && h.hasta > s1 + 0.02 && h.abajo < yb - 0.02 && h.arriba > ya + 0.02);
    const trabas = deLaPared.filter((p) => TRABAS.has(p.tipo) && enElVano(lugar(p)));
    const fajas = deLaPared.filter((p) => HORIZONTALES.has(p.tipo)).map(lugar)
      .filter((l) => l && l.y2 - l.y1 < 0.05 && l.s1 < s1 + 0.1 && l.s2 > s2 - 0.1 && l.y1 > ya + 0.15 && l.y1 < yb - 0.15).map((l) => l.y1);
    const de = `De ${m(s1)} a ${m(s2)} m`;
    let estado = 'libre';
    let texto;
    if (s2 - s1 < ANCHO_MINIMO) { estado = 'angosto'; texto = `${de}: muy angosto para una diagonal (${m(s2 - s1)} m)`; }
    else if (ventanas.length) {
      estado = 'abertura';
      const ordenadas = [...ventanas].sort((a, b) => a.desde - b.desde);
      // Los lugares libres al costado de las aberturas (de columna a abertura, o entre dos aberturas).
      const libres = [];
      let desdeLibre = s1;
      ordenadas.forEach((h) => { if (h.desde - desdeLibre >= ANCHO_MINIMO) libres.push([desdeLibre, h.desde]); desdeLibre = Math.max(desdeLibre, h.hasta); });
      if (s2 - desdeLibre >= ANCHO_MINIMO) libres.push([desdeLibre, s2]);
      // Arriba de la abertura más alta: lo que queda hasta el techo de la planta.
      const arriba = yb - Math.max(...ordenadas.map((h) => h.arriba));
      const sugerir = [
        ...libres.map(([a, b]) => {
          // Contra una columna alcanza una vertical (del lado de la abertura); entre dos aberturas, una a cada lado.
          // Si ya hay una vertical de alto completo ahí (una jamba larga, un montante), no hace falta ponerla.
          const faltan = (a === s1 ? [b] : b === s2 ? [a] : [a, b]).filter((x) => !verticalesAltas.some((v) => Math.abs(v - x) < 0.1));
          return faltan.length
            ? `de ${m(a)} a ${m(b)} m está libre: con ${faltan.length === 1 ? 'una vertical' : 'dos verticales'} en ${faltan.map(m).join(' y ')} m (al lado de la abertura, de abajo a arriba de la planta) queda un vano donde ${soloCortas ? 'entran jabalcones cortos' : 'entra una diagonal'}`
            : `de ${m(a)} a ${m(b)} m está libre y ya tiene sus verticales: ${soloCortas ? 'entran jabalcones cortos en sus esquinas' : 'entra una diagonal'}`;
        }),
        ...(arriba >= ANCHO_MINIMO ? [`arriba de la abertura quedan ${m(arriba)} m de alto: entran jabalcones cortos ahí`] : []),
      ];
      texto = `${de}: ⛔ ${ordenadas.map((h) => `abertura de ${m(h.desde)} a ${m(h.hasta)} m (de ${m(h.abajo)} a ${m(h.arriba)} m de alto)`).join(' y ')}`
        + (columnas.length === 2 ? ' y la pared no tiene columnas en el medio' : '')
        + `. ${sugerir.length ? `Qué se puede: ${sugerir.join('; ')}.` : 'No queda lugar libre para una diagonal: habría que correr o achicar la abertura.'}`;
    } else if (trabas.length) {
      estado = 'trabado';
      texto = `${de}: ✓ ya tiene ${trabas.length} ${trabas.length === 1 ? 'diagonal o jabalcón' : 'diagonales o jabalcones'}`;
    } else {
      // v1.181: con "solo cortos", en vez de una diagonal, jabalcones en las esquinas del vano (y en cada faja).
      texto = soloCortas
        ? `${de}: ✅ libre: entran jabalcones cortos en sus 4 esquinas (columna con borde de piso y con solera${fajas.length ? `, y arriba y abajo de ${fajas.length === 1 ? 'la faja' : 'las fajas'} a ${fajas.map(m).join(' y ')} m` : ''})`
        : `${de}: ✅ libre: entra una diagonal${fajas.length ? ` (con ${fajas.length === 1 ? 'la faja' : 'las fajas'} a ${fajas.map(m).join(' y ')} m de alto, una diagonal en cada tramo entre fajas)` : ' de punta a punta del vano'}`;
    }
    vanos.push({ desde: s1, hasta: s2, estado, texto });
  }
  return vanos;
}
