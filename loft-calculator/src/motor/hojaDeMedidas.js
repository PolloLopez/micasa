// ==========================================================
// VERIFICAR MEDIDAS EN OBRA (v1.210 la hoja; v1.211 la mini app)
// ----------------------------------------------------------
// Pedidos de Leandro (25/12): "decime cómo puedo llevarme todas las medidas que
// me faltan y cargarlas de forma sencilla"; "no es específico cuáles: decímelas
// enumeradas, ej. 1.5b pared Frente planta baja lado Patio, así con todos los
// perfiles; si lo completo desde el teléfono y vas por orden de paneles y
// alturas sería más fácil"; "sería una app de verificación de medidas sobre la
// estructura ya implementada".
//
// Todos los perfiles de la obra, numerados y en el orden en que se recorre:
//   pared por pared (Frente, Patio, Vecino, Calle), planta baja y planta alta,
//   de abajo hacia arriba y de izquierda a derecha (mirando la pared desde
//   afuera); después los pisos y el techo (con la cara de arriba de cada punta).
// Cada renglón dice qué pieza es (código de corte, tipo, largo) y dónde está
// (pared, planta, a cuánto de qué esquina, a qué altura).
// La mini app (un archivo .html) se abre en el celular, guarda lo que se
// escribe en el mismo teléfono y al final genera el archivo de medidas
// (micasa-medidas) que la app carga de una vez (cambiosDeLaHoja).
// ==========================================================

import { zonaDePieza } from './armado.js';
import { NOMBRE_TIPO_PIEZA } from './estructura.js';
import { medidaVista, medidaAlto } from './uniones.js';

const PAREDES = ['A', 'B', 'C', 'D'];
const ORDEN_ZONAS = ['A', 'B', 'C', 'D', 'piso', 'entrepiso', 'piso2', 'techo'];
const DEL_TECHO = ['viga-techo', 'correa-techo', 'borde-techo'];
const DIAGONALES = ['jabalcon', 'diagonal', 'riostra'];
/** Mirando cada pared desde afuera: qué pared queda a la izquierda y cuál a la derecha. */
const ESQUINAS = { A: ['D', 'B'], B: ['A', 'C'], C: ['B', 'D'], D: ['C', 'A'] };

export const esDelTecho = (p) => DEL_TECHO.includes(p.tipo) || (p.tipo === 'solera' && Math.abs(p.hasta[1] - p.desde[1]) > 0.05);
const esVertical = (p) => Math.hypot(p.hasta[0] - p.desde[0], p.hasta[2] - p.desde[2]) < 0.03;
const esDiagonal = (p) => DIAGONALES.includes(p.tipo) || (!esVertical(p) && Math.abs(p.hasta[1] - p.desde[1]) > 0.1 && !esDelTecho(p));

/** La cara de abajo del borde de piso (de donde se mide todo, como la chapa). */
export function caraAbajoDelBorde(piezas = [], catalogo = []) {
  const bordes = piezas.filter((p) => p.tipo === 'marco-piso');
  return bordes.length ? Math.min(...bordes.map((p) => Math.min(p.desde[1], p.hasta[1]) - medidaVista(p, catalogo) / 2)) : 0;
}

/**
 * Hacia qué pared mira una punta ('A' | 'B' | 'C' | 'D'): según hacia dónde va la pieza. Una que va a lo largo (en x)
 * tiene una punta del lado de Patio (B) y otra del de Calle (D); una que va a lo ancho (en z), Frente (A) y Vecino (C).
 */
export function ladoDePunta(p, punta) {
  const otra = punta === 'desde' ? p.hasta : p.desde;
  const q = p[punta];
  const aLoLargo = Math.abs(p.hasta[0] - p.desde[0]) >= Math.abs(p.hasta[2] - p.desde[2]);
  return aLoLargo ? (q[0] >= otra[0] ? 'B' : 'D') : (q[2] >= otra[2] ? 'A' : 'C');
}

/** En una pared, cuántos metros desde su esquina izquierda (mirándola desde afuera) está un punto. */
export function aLoLargoDePared(lado, q, largo = 7.4, ancho = 4.4) {
  return { A: q[0] + largo / 2, B: ancho / 2 - q[2], C: largo / 2 - q[0], D: q[2] + ancho / 2 }[lado];
}
const largoDePared = (lado, largo, ancho) => (lado === 'A' || lado === 'C' ? largo : ancho);

const m = (v) => v.toFixed(2).replace('.', ',');

/**
 * Dónde está una pieza, en palabras de obra, y su lugar en el recorrido.
 * @returns {{ zona, planta: 'baja' | 'alta' | 'las dos' | null, donde: string, orden: number[] }}
 */
export function dondeEsta(p, { base = 0, entrepisoY = null, largo = 7.4, ancho = 4.4, nombre = (z) => z, catalogo = [] } = {}) {
  const zona = esDelTecho(p) ? 'techo' : zonaDePieza(p);
  const y0 = Math.min(p.desde[1], p.hasta[1]);
  const y1 = Math.max(p.desde[1], p.hasta[1]);
  const planta = entrepisoY === null ? null : y1 <= entrepisoY + 0.1 ? 'baja' : y0 >= entrepisoY - 0.1 ? 'alta' : 'las dos';
  const h = (y) => m(y - base);
  if (PAREDES.includes(zona)) {
    const L = largoDePared(zona, largo, ancho);
    const [izq, der] = ESQUINAS[zona];
    const pos = (q) => aLoLargoDePared(zona, q, largo, ancho);
    // Desde la esquina más cerca (Leandro: "ej. 1.5b pared Frente planta baja lado Patio").
    const lugar = (x) => (x < 0.12 ? `en la esquina de ${nombre(izq)}` : x > L - 0.12 ? `en la esquina de ${nombre(der)}`
      : x <= L / 2 ? `a ${m(x)} m de la esquina de ${nombre(izq)}` : `a ${m(L - x)} m de la esquina de ${nombre(der)}`);
    if (esVertical(p)) {
      return { zona, planta, donde: `${lugar(pos(p.desde))} · de ${h(y0)} a ${h(y1)} m de alto`, orden: [y0, pos(p.desde)] };
    }
    const [a, b] = [pos(p.desde), pos(p.hasta)].sort((u, v) => u - v);
    if (esDiagonal(p)) {
      const [abajo, arriba] = p.desde[1] <= p.hasta[1] ? [p.desde, p.hasta] : [p.hasta, p.desde];
      return { zona, planta, donde: `pie ${lugar(pos(abajo))}, a ${h(abajo[1])} m de alto → cabeza ${lugar(pos(arriba))}, a ${h(arriba[1])} m`, orden: [y0, a] };
    }
    const media = medidaVista(p, catalogo) / 2;
    const hasta = (x) => (x < 0.12 ? `la esquina de ${nombre(izq)}` : x > L - 0.12 ? `la esquina de ${nombre(der)}`
      : x <= L / 2 ? `${m(x)} m de la esquina de ${nombre(izq)}` : `${m(L - x)} m de la esquina de ${nombre(der)}`);
    const tramo = a < 0.12 && b > L - 0.12 ? 'de esquina a esquina' : `desde ${hasta(a)} hasta ${hasta(b)}`;
    return { zona, planta, donde: `cara de arriba a ${h(p.desde[1] + media)} m de alto · ${tramo}`, orden: [p.desde[1] - media, a] };
  }
  if (zona === 'techo') {
    const desdeCalle = (q) => q[0] + largo / 2;
    const desdeFrente = (q) => ancho / 2 - q[2];
    const aLoLargo = Math.abs(p.hasta[0] - p.desde[0]) >= Math.abs(p.hasta[2] - p.desde[2]);
    // v1.220: lo que sale afuera de la pared (el alero) se dice así, no con una distancia negativa.
    const aDe = (v, de) => (v < -0.005 ? `en el alero, ${m(-v)} m afuera de${de === 'Calle' ? '' : 'l'} ${de}` : `a ${m(v)} m de${de === 'Calle' ? '' : 'l'} ${de}`);
    return { zona, planta: null, donde: aLoLargo ? `${aDe(desdeFrente(p.desde), 'Frente')} (va de Calle a Patio)` : `${aDe(desdeCalle(p.desde), 'Calle')} (va de Frente a Vecino)`,
      orden: [DEL_TECHO.indexOf(p.tipo) + (p.tipo === 'solera' ? -1 : 0), aLoLargo ? desdeFrente(p.desde) : desdeCalle(p.desde)] };
  }
  // Pisos y lo demás: dónde está en planta (sin "planta baja / alta": el nombre ya lo dice).
  if (esVertical(p)) {
    return { zona, planta: null, donde: `columna a ${m(p.desde[0] + largo / 2)} m de Calle y ${m(ancho / 2 - p.desde[2])} m del Frente · de ${h(y0)} a ${h(y1)} m de alto`,
      orden: [y0, p.desde[0]] };
  }
  const aLoLargo = Math.abs(p.hasta[0] - p.desde[0]) >= Math.abs(p.hasta[2] - p.desde[2]);
  const desdeCalle = Math.min(p.desde[0], p.hasta[0]) + largo / 2;
  const desdeFrente = ancho / 2 - Math.max(p.desde[2], p.hasta[2]);
  return { zona, planta: null, donde: aLoLargo ? `va de Calle a Patio, a ${m(desdeFrente)} m del Frente` : `va de Frente a Vecino, a ${m(desdeCalle)} m de Calle`,
    orden: [y0, aLoLargo ? 1 : 0, aLoLargo ? desdeFrente : desdeCalle] };
}

/**
 * v1.212 (Leandro: "al tocar 1.7b, que me muestre ese plano y el perfil resaltado"): la pieza como una línea en el
 * plano de su zona, en metros. En una pared: [desde la esquina izquierda, altura desde abajo del borde] de cada punta
 * (mirándola desde afuera). En el techo y los pisos, en planta: [desde Calle, desde el Frente].
 */
export function dibujoDePieza(p, zona, { base = 0, largo = 7.4, ancho = 4.4 } = {}) {
  const r = (v) => Number(v.toFixed(3));
  const punto = PAREDES.includes(zona)
    ? (q) => [aLoLargoDePared(zona, q, largo, ancho), q[1] - base]
    : (q) => [q[0] + largo / 2, ancho / 2 - q[2]];
  return [...punto(p.desde), ...punto(p.hasta)].map(r);
}

/**
 * Todo lo que hay que verificar, numerado y en el orden del recorrido.
 * @param piezas   listarPiezas(estructura)
 * @param avance   params.avancePiezas
 * @param params   (largo, ancho, paredes.X.altoChapa)
 * @param paredes  estructura.paredes (cuáles son inclinadas)
 * @param opciones { entrepisoY, nombre, codigo: (id) => '1.5b' }
 * @returns {{ chapa: { n, lado, puntas, actual }[], piezas: { n, id, zona, planta, tipo, largo, codigo, donde, verificada,
 *            medidaReal, puntas?: { punta, lado, actual }[] }[] }}
 */
export function medidasQueFaltan(piezas = [], avance = {}, params = {}, paredes = [], catalogo = [], opciones = {}) {
  const { entrepisoY = null, nombre = (z) => z, codigo = () => '' } = opciones;
  const largo = params.largo ?? 7.4;
  const ancho = params.ancho ?? 4.4;
  let n = 0;
  const chapa = PAREDES.map((lado) => {
    const w = paredes.find((x) => x.lado === lado);
    const alt = w?.alturasEstructura ?? w?.alturas;
    const a = params.paredes?.[lado]?.altoChapa;
    n += 1;
    return { n, lado, puntas: alt && Math.abs(alt[0] - alt[1]) > 0.005 ? 2 : 1, actual: Array.isArray(a) ? a : a > 0 ? [a, a] : null };
  });
  const base = caraAbajoDelBorde(piezas, catalogo);
  const ctx = { base, entrepisoY, largo, ancho, nombre, catalogo };
  const ctxDistancias = contextoDeDistancias(piezas, params, catalogo, { largo, ancho, nombre });
  const plantaN = { baja: 0, 'las dos': 1, alta: 2 };
  const lista = piezas
    .filter((p) => p.desde && !['mesada', 'tabique', 'escalera'].some((g) => p.grupos?.includes(g)) && !/^esc/.test(p.tipo) && p.tipo !== 'zanca')
    .map((p) => {
      const d = dondeEsta(p, ctx);
      const fila = { id: p.id, tipo: p.tipo, largo: Number((p.largoPlano ?? p.largo).toFixed(3)), codigo: codigo(p.id), ...d,
        verificada: Boolean(avance[p.id]?.verificada), medidaReal: avance[p.id]?.medidaReal ?? null };
      fila.dib = dibujoDePieza(p, d.zona, { base, largo, ancho });
      fila.medio = medidaVista(p, catalogo) / 2; // v1.220: para las distancias cara a cara
      // v1.220: la cara de abajo (una vertical, su punta de abajo; una acostada, la cara de abajo del perfil).
      fila.abajoAbs = esVertical(p) ? Math.min(p.desde[1], p.hasta[1]) : Math.min(p.desde[1], p.hasta[1]) - medidaAlto(p, catalogo) / 2;
      // v1.212 (Leandro: "las diagonales siempre las voy a medir desde el lado más largo"): con cortes en ángulo, el
      // largo que se mide es el del lado largo; `sobra` es cuánto más que el eje (para pasar lo medido al eje).
      if (p.ladoLargo && p.ladoLargo > fila.largo + 0.002) {
        fila.ladoLargo = Number(p.ladoLargo.toFixed(3));
        fila.sobra = Number((p.ladoLargo - (p.largoPlano ?? p.largo)).toFixed(4));
      }
      if (d.zona === 'techo') {
        const mitad = medidaVista(p, catalogo) / 2;
        fila.puntas = ['desde', 'hasta'].map((punta) => ({ punta, lado: ladoDePunta(p, punta), actual: Number((p[punta][1] + mitad - base).toFixed(3)) }));
      }
      return fila;
    })
    .map((fila) => conDistancias(fila, ctxDistancias))
    .sort((a, b) => {
      const lugarZona = (z) => (ORDEN_ZONAS.includes(z) ? ORDEN_ZONAS.indexOf(z) : ORDEN_ZONAS.length); // las demás, al final
      const z = lugarZona(a.zona) - lugarZona(b.zona);
      if (z) return z;
      const pl = (plantaN[a.planta] ?? 0) - (plantaN[b.planta] ?? 0);
      if (pl) return pl;
      if (a.correa && b.correa) return a.correa.orden - b.correa.orden; // v1.220: desde la pared alta
      for (let i = 0; i < Math.max(a.orden.length, b.orden.length); i += 1) {
        const dif = (a.orden[i] ?? 0) - (b.orden[i] ?? 0);
        if (Math.abs(dif) > 0.02) return dif;
      }
      return 0;
    })
    .map((x) => { n += 1; return { ...x, n }; });
  return { chapa, piezas: lista, techo: lista.filter((x) => x.zona === 'techo'), correas: ctxDistancias.correas };
}

const esColumna = (p) => /^columna/.test(p.tipo) && p.tipo !== 'columna-escalera';

/**
 * v1.220 (Leandro: "con las distancias también a las columnas y bordes de piso"; "las correas de techo, a la pared más
 * alta (ahí empieza la primera) y luego las distancias de las otras; la última está en la parte más baja de las vigas"):
 * lo que hace falta para decir cada distancia como se mide en la obra.
 */
function contextoDeDistancias(piezas, params, catalogo, { largo, ancho }) {
  // Columnas de cada pared: dónde están a lo largo de la pared (desde la esquina izquierda) y su medio ancho.
  const columnas = {};
  PAREDES.forEach((lado) => {
    columnas[lado] = piezas.filter((p) => p.desde && esColumna(p) && esVertical(p) && zonaDePieza(p) === lado)
      .map((p) => ({ x: aLoLargoDePared(lado, p.desde, largo, ancho), medio: medidaVista(p, catalogo) / 2, id: p.id }));
  });
  // La cara de arriba del borde de piso (planta baja).
  const arribaDe = (tipo) => {
    const bordes = piezas.filter((p) => p.tipo === tipo && p.desde);
    return bordes.length ? Math.max(...bordes.map((p) => Math.max(p.desde[1], p.hasta[1]) + medidaAlto(p, catalogo) / 2)) : null;
  };
  const arribaDelBorde = arribaDe('marco-piso');
  const arribaDelBorde2 = arribaDe('marco-piso2');
  // Correas del techo, desde la pared más alta (la contraria a la caída) hacia la más baja.
  const caida = params.caidaTecho ?? 'A';
  const alta = { A: 'C', C: 'A', B: 'D', D: 'B' }[caida];
  const eje = caida === 'A' || caida === 'C' ? 2 : 0;
  const signo = caida === 'A' || caida === 'B' ? 1 : -1; // hacia dónde baja
  const colsAltas = piezas.filter((p) => p.desde && esColumna(p) && esVertical(p) && zonaDePieza(p) === alta);
  const caraAlta = colsAltas.length
    ? (signo > 0 ? Math.min(...colsAltas.map((p) => p.desde[eje] - medidaVista(p, catalogo) / 2)) : Math.max(...colsAltas.map((p) => p.desde[eje] + medidaVista(p, catalogo) / 2)))
    : -signo * (eje === 2 ? ancho : largo) / 2;
  const pendiente = (params.pendienteTecho ?? 0) / 100;
  const deCorrea = (p) => ({ id: p.id, s: signo * ((p.desde[eje] + p.hasta[eje]) / 2 - caraAlta), medio: medidaVista(p, catalogo) / 2 });
  const atraviesan = (p) => p.desde && Math.abs(p.hasta[eje] - p.desde[eje]) < 0.05;
  const propias = piezas.filter((p) => p.tipo === 'correa-techo' && atraviesan(p)).map(deCorrea);
  const primera = Math.min(...propias.map((c) => c.s));
  // Los bordes de techo que van sobre las vigas (el del Frente y el de la punta del alero) también cuentan; el de la pared
  // alta, no (va debajo de la primera correa).
  const bordes = piezas.filter((p) => p.tipo === 'borde-techo' && atraviesan(p)).map(deCorrea).filter((c) => c.s > primera + 0.2);
  const lista = [...propias, ...bordes].sort((a, b) => a.s - b.s);
  // Distancia de cada una, medida sobre la viga (en la pendiente): la 1ª desde la cara de afuera de la pared alta a su
  // borde del lado de esa pared; las otras, del mismo borde de la anterior al de esta (eje a eje).
  const enPendiente = Math.sqrt(1 + pendiente * pendiente);
  const correas = lista.map((c, i) => ({ ...c, orden: i + 1, dist: Number(((i === 0 ? c.s - c.medio : c.s - lista[i - 1].s) * enPendiente).toFixed(3)) }));
  return { columnas, arribaDelBorde, arribaDelBorde2, correas: { alta, eje, signo, caraAlta, pendiente, lista: correas }, catalogo };
}

function conDistancias(fila, ctx) {
  const m2 = (v) => v.toFixed(2).replace('.', ',');
  // Correas del techo: su número desde la pared alta y la distancia a medir.
  const correa = ctx.correas.lista.find((c) => c.id === fila.id);
  if (correa) {
    return { ...fila, correa: { orden: correa.orden, dist: correa.dist, desde: correa.orden === 1 ? 'pared' : 'anterior' } };
  }
  if (!PAREDES.includes(fila.zona) || !fila.dib) return fila;
  const extra = [];
  const [x1, , x2] = fila.dib;
  const cols = ctx.columnas[fila.zona] ?? [];
  // Una vertical: cara a cara hasta la columna de cada lado.
  if (Math.abs(x1 - x2) < 0.03 && !/^columna/.test(fila.tipo)) {
    const medio = (fila.medio ?? 0.02);
    const izq = cols.filter((c) => c.x < x1 - 0.03).sort((a, b) => b.x - a.x)[0];
    const der = cols.filter((c) => c.x > x1 + 0.03).sort((a, b) => a.x - b.x)[0];
    if (izq) extra.push(`${m2(x1 - izq.x - izq.medio - medio)} m libres a la columna de la izquierda`);
    if (der) extra.push(`${m2(der.x - x1 - der.medio - medio)} m a la de la derecha`);
  }
  // Planta alta: desde el borde del piso 2; lo demás, desde el borde de piso de abajo.
  const alta = fila.planta === 'alta' && ctx.arribaDelBorde2 !== null;
  const borde = alta ? ctx.arribaDelBorde2 : ctx.arribaDelBorde;
  if (borde !== null && fila.abajoAbs !== undefined && fila.abajoAbs > borde + 0.02 && !/^columna/.test(fila.tipo)) {
    extra.push(`${m2(fila.abajoAbs - borde)} m sobre el borde de piso${alta ? ' 2' : ''}`);
  }
  return extra.length ? { ...fila, donde: `${fila.donde} · ${extra.join(' · ')}` } : fila;
}

const escapar = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/**
 * La mini app de verificación (un .html que se abre en el celular). Lo escrito se guarda en el teléfono mientras se usa;
 * "Guardar el archivo de medidas" baja micasa-medidas.json (o lo comparte) para cargarlo en la app.
 */
export function hojaHTML({ chapa, piezas, correas: datosCorreas = { alta: 'C' } }, { titulo = 'Verificar medidas', nombreZona = (z) => z, fecha = '', proyecto = '' } = {}) {
  const tipo = (t) => NOMBRE_TIPO_PIEZA[t] ?? t;
  const titulos = new Map();
  piezas.forEach((p) => {
    const clave = `${p.zona}|${p.planta ?? ''}`;
    if (!titulos.has(clave)) titulos.set(clave, p.id);
  });
  const filaPieza = (p) => {
    const encabezado = titulos.get(`${p.zona}|${p.planta ?? ''}`) === p.id
      ? `<h2>${escapar(nombreZona(p.zona))}${p.planta && p.zona !== 'techo' ? (p.planta === 'las dos' ? ' · de piso a techo' : ` · planta ${p.planta}`) : ''}</h2>` : '';
    const alturas = (p.puntas ?? []).map((q) => `<label>Cara de arriba, lado ${escapar(nombreZona(q.lado))} <small>(app ${q.actual.toFixed(2).replace('.', ',')})</small>
<input inputmode="decimal" data-id="${escapar(p.id)}" data-campo="alto-${q.punta}" placeholder="${q.actual.toFixed(2).replace('.', ',')}"></label>`).join('');
    return `${encabezado}<div class="fila${p.verificada ? ' ya' : ''}" data-fila="${escapar(p.id)}">
<div class="cab"><button type="button" class="ver" data-ver="${escapar(p.id)}" aria-label="Ver en el plano">📐</button> <b>${p.n}</b> <span class="cod">${escapar(p.codigo || '—')}</span> ${escapar(tipo(p.tipo))}${p.correa ? ` ${p.correa.orden}ª desde ${escapar(nombreZona(datosCorreas.alta))}` : ''} · <b>${(p.ladoLargo ?? p.largo).toFixed(2).replace('.', ',')} m</b>${p.ladoLargo ? ' <small>(lado largo)</small>' : ''}${p.verificada ? ' <span class="ok">✓ ya medida</span>' : ''}</div>
<div class="donde">${escapar(p.donde)}</div>
<div class="campos">${p.correa ? `<label>${p.correa.desde === 'pared' ? `Desde la pared ${escapar(nombreZona(datosCorreas.alta))} <small>(cara de afuera al borde de la correa)</small>` : 'Desde la correa anterior <small>(borde a borde, del mismo lado)</small>'} <small>(app ${p.correa.dist.toFixed(2).replace('.', ',')})</small>
<input inputmode="decimal" data-id="${escapar(p.id)}" data-campo="dist" placeholder="${p.correa.dist.toFixed(2).replace('.', ',')}"></label>` : ''}<label>${p.ladoLargo ? 'Lado más largo' : 'Largo medido'} <input inputmode="decimal" data-id="${escapar(p.id)}" data-campo="${p.ladoLargo ? 'ladoLargo' : 'largo'}" placeholder="${(p.ladoLargo ?? p.largo).toFixed(2).replace('.', ',')}"></label>
<button type="button" class="igual" data-igual="${escapar(p.id)}">✓ igual</button>${alturas}</div></div>`;
  };
  const filaChapa = (c) => `<div class="fila" data-fila="chapa:${c.lado}"><div class="cab"><b>${c.n}</b> Chapa de ${escapar(nombreZona(c.lado))}</div>
<div class="donde">De abajo del borde de piso a arriba de la última pieza del techo${c.puntas === 2 ? ' · en cada punta, mirando la pared desde afuera' : ''}</div>
<div class="campos">${(c.puntas === 2 ? ['izquierda', 'derecha'] : ['medida']).map((k, i) => `<label>${k}${c.actual ? ` <small>(cargada ${c.actual[i].toFixed(2).replace('.', ',')})</small>` : ''}
<input inputmode="decimal" data-id="chapa:${c.lado}" data-campo="chapa-${i}" placeholder="${c.actual ? c.actual[i].toFixed(2).replace('.', ',') : ''}"></label>`).join('')}</div></div>`;
  const clave = `micasa-medidas:${proyecto}:${fecha}`;
  return `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapar(titulo)}</title>
<meta name="claude:search" content="App de celular para verificar en la obra las medidas de una estructura de hierro, perfil por perfil, numerados por pared y altura. Se escribe el largo medido o se marca igual, se ve cada perfil resaltado en el plano de su pared y se baja un archivo de medidas para cargar en la calculadora.">
<style>
body{font-family:system-ui,sans-serif;margin:0;color:#111;background:#f8fafc}header{position:sticky;top:0;background:#0f172a;color:#fff;padding:10px 12px;z-index:2}
header h1{font-size:17px;margin:0}header p{margin:2px 0 0;font-size:12px;opacity:.85}.barra{display:flex;gap:8px;margin-top:6px;flex-wrap:wrap}
.barra button{font-size:14px;padding:8px 10px;border-radius:8px;border:0;background:#38bdf8;color:#0f172a;font-weight:600}
main{padding:8px 10px 80px}h2{font-size:15px;margin:16px 0 6px;color:#0f172a;border-bottom:2px solid #38bdf8}
.fila{background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:8px;margin:6px 0}.fila.ya{opacity:.6}.fila.hecha{border-color:#16a34a;background:#f0fdf4}
.cab{font-size:14px}.cod{background:#e0f2fe;border-radius:4px;padding:0 5px;font-weight:600}.donde{font-size:12.5px;color:#475569;margin:3px 0 6px}
.campos{display:flex;flex-wrap:wrap;gap:6px;align-items:flex-end}label{font-size:12px;color:#334155;display:flex;flex-direction:column}
input{font-size:17px;width:7.5em;padding:6px;border:1px solid #94a3b8;border-radius:6px}button.igual{font-size:14px;padding:8px 10px;border-radius:6px;border:1px solid #16a34a;background:#fff;color:#16a34a}
.ok{color:#16a34a;font-size:12px}small{color:#64748b}
button.ver{font-size:16px;padding:2px 6px;border-radius:6px;border:1px solid #38bdf8;background:#f0f9ff;float:right}
#plano{position:fixed;inset:0;background:rgba(15,23,42,.6);display:none;z-index:5;align-items:center;justify-content:center}
#plano.abierto{display:flex}#plano .caja{background:#fff;border-radius:12px;width:96vw;max-height:92vh;padding:8px;box-sizing:border-box}
#plano .tit{display:flex;justify-content:space-between;align-items:center;font-size:14px;gap:6px}#plano .tit button{font-size:18px;border:0;background:#e2e8f0;border-radius:8px;padding:4px 12px}
#plano svg{width:100%;height:auto;max-height:78vh;display:block}
</style></head><body>
<header><h1>${escapar(titulo)}</h1><p>${escapar(proyecto)} · ${escapar(fecha)} · <span id="cuenta"></span></p>
<p id="nube" style="margin:2px 0 0;font-size:12px"></p>
<div class="barra"><button type="button" id="guardar">📤 Guardar el archivo de medidas</button><button type="button" id="solo">Solo las que faltan</button></div></header>
<main>
<p style="font-size:13px;color:#334155"><b>Todas las alturas se miden desde abajo del borde de piso</b> (como la chapa). Recorré pared por pared, de abajo hacia arriba y de izquierda a derecha (mirando la pared desde afuera).
Medí de punta a punta. Si da lo mismo que la app, tocá <b>✓ igual</b>. Lo que escribís queda guardado en este teléfono aunque cierres.
Al terminar, <b>📤 Guardar el archivo de medidas</b> y cargalo en la app: Obra → Armado → Medidas → 📥 Cargar el archivo.</p>
<div id="plano" role="dialog" aria-modal="true"><div class="caja"><div class="tit"><span id="planoTitulo"></span><button type="button" id="planoCerrar" aria-label="Cerrar">✕</button></div>
<svg id="planoSvg" xmlns="http://www.w3.org/2000/svg"></svg><small id="planoPie"></small></div></div>
<h2>Chapa de cada pared</h2>
${chapa.map(filaChapa).join('\n')}
${piezas.map(filaPieza).join('\n')}
</main>
<script>
(function () {
  // v1.212: el plano de cada zona (para 📐): { id: [zona, x1, y1, x2, y2, código, nombre de la zona] }.
  var DIB = ${JSON.stringify(Object.fromEntries(piezas.filter((p) => p.dib).map((p) => [p.id, [p.zona, ...p.dib, p.codigo || String(p.n), nombreZona(p.zona)]])))};
  var ESQ = ${JSON.stringify(Object.fromEntries(PAREDES.map((l) => [l, ESQUINAS[l].map((x) => nombreZona(x))])))};
  var NS = 'http://www.w3.org/2000/svg';
  function el(n, a, t) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (t) e.textContent = t; return e; }
  function verPlano(id) {
    var d = DIB[id]; if (!d) return;
    var zona = d[0], pared = ESQ[zona] != null;
    var de = Object.keys(DIB).filter(function (k) { return DIB[k][0] === zona; });
    var xs = [], ys = []; de.forEach(function (k) { xs.push(DIB[k][1], DIB[k][3]); ys.push(DIB[k][2], DIB[k][4]); });
    var x0 = Math.min.apply(null, xs) - 0.3, x1 = Math.max.apply(null, xs) + 0.3, y0 = Math.min.apply(null, ys) - 0.3, y1 = Math.max.apply(null, ys) + 0.3;
    var svg = document.getElementById('planoSvg'); while (svg.firstChild) svg.removeChild(svg.firstChild);
    svg.setAttribute('viewBox', x0 + ' ' + (-y1) + ' ' + (x1 - x0) + ' ' + (y1 - y0));
    // y para arriba: en la pared la altura; en planta, el Frente abajo.
    function Y(v) { return -v; }
    svg.appendChild(el('rect', { x: x0, y: -y1, width: x1 - x0, height: y1 - y0, fill: '#f8fafc' }));
    de.forEach(function (k) { if (k === id) return; var q = DIB[k];
      svg.appendChild(el('line', { x1: q[1], y1: Y(q[2]), x2: q[3], y2: Y(q[4]), stroke: '#94a3b8', 'stroke-width': 0.05, 'stroke-linecap': 'square' })); });
    svg.appendChild(el('line', { x1: d[1], y1: Y(d[2]), x2: d[3], y2: Y(d[4]), stroke: '#dc2626', 'stroke-width': 0.12, 'stroke-linecap': 'square' }));
    var fs = (x1 - x0) / 22;
    svg.appendChild(el('text', { x: (d[1] + d[3]) / 2, y: Y((d[2] + d[4]) / 2) - 0.12, 'font-size': fs, 'text-anchor': 'middle', fill: '#dc2626', 'font-weight': 'bold', stroke: '#fff', 'stroke-width': fs / 8, 'paint-order': 'stroke' }, d[5]));
    var izq = pared ? ESQ[zona][0] : 'Calle', der = pared ? ESQ[zona][1] : 'Patio';
    svg.appendChild(el('text', { x: x0 + 0.05, y: -y0 - 0.08, 'font-size': fs * 0.8, fill: '#334155' }, '← ' + izq));
    svg.appendChild(el('text', { x: x1 - 0.05, y: -y0 - 0.08, 'font-size': fs * 0.8, fill: '#334155', 'text-anchor': 'end' }, der + ' →'));
    document.getElementById('planoTitulo').textContent = d[5] + ' · ' + d[6] + (pared ? ' (mirando la pared desde afuera)' : ' (en planta, el Frente abajo)');
    document.getElementById('planoPie').textContent = 'En rojo, el perfil. Tocá ✕ o afuera para cerrar.';
    document.getElementById('plano').classList.add('abierto');
  }
  function cerrarPlano() { document.getElementById('plano').classList.remove('abierto'); }
  document.querySelectorAll('button[data-ver]').forEach(function (b) { b.addEventListener('click', function () { verPlano(b.getAttribute('data-ver')); }); });
  document.getElementById('planoCerrar').addEventListener('click', cerrarPlano);
  document.getElementById('plano').addEventListener('click', function (e) { if (e.target === this) cerrarPlano(); });
  var CLAVE = ${JSON.stringify(clave)};
  var datos = {};
  try { datos = JSON.parse(localStorage.getItem(CLAVE) || '{}'); } catch (e) { datos = {}; }
  // v1.214 (Leandro: "prefiero que sea web"): publicada como página de claude.ai, cada medida se guarda también en su
  // base (db): queda aunque se cierre el navegador o se cambie de teléfono, y se puede abrir en la compu.
  var nube = null;
  var claveNube = function (id) { return encodeURIComponent(id).replace(/[^A-Za-z0-9_-]/g, '_'); };
  function aNube(id) {
    if (!nube) return;
    var doc = nube.doc('medidas/' + claveNube(id));
    var d = datos[id];
    (d ? doc.set(Object.assign({ id: id }, d)) : doc.delete()).catch(function () { estadoNube('⚠ No se pudo guardar en la web: queda en este teléfono'); });
  }
  function estadoNube(t) { var e = document.getElementById('nube'); if (e) e.textContent = t; }
  function guardarLocal(id) { try { localStorage.setItem(CLAVE, JSON.stringify(datos)); } catch (e) {} if (id) aNube(id); contar(); }
  function ponerEnCampos() {
    document.querySelectorAll('input[data-id]').forEach(function (inp) {
      var d = datos[inp.getAttribute('data-id')]; var c = inp.getAttribute('data-campo');
      inp.value = d && d[c] != null ? String(d[c]).replace('.', ',') : '';
    });
    contar();
  }
  if (window.claude && typeof window.claude.use === 'function') {
    estadoNube('Conectando…');
    window.claude.use('db').then(function (db) {
      if (!db) { estadoNube('Se guarda en este teléfono'); return; }
      nube = db;
      return db.collection('medidas').get().then(function (snap) {
        snap.docs.forEach(function (s) { var d = Object.assign({}, s.data()); var id = d.id; delete d.id; if (id) datos[id] = d; });
        // Lo que estaba solo en este teléfono, también a la web.
        Object.keys(datos).forEach(function (id) { if (!snap.docs.some(function (s) { return s.data().id === id; })) aNube(id); });
        try { localStorage.setItem(CLAVE, JSON.stringify(datos)); } catch (e) {}
        ponerEnCampos(); estadoNube('✓ Se guarda en la web');
      });
    }).catch(function () { estadoNube('Se guarda en este teléfono'); });
  }
  function contar() {
    var filas = document.querySelectorAll('.fila'); var hechas = 0;
    filas.forEach(function (f) { var id = f.getAttribute('data-fila'); var d = datos[id];
      var tiene = d && Object.keys(d).length > 0; f.classList.toggle('hecha', !!tiene); if (tiene) hechas++; });
    document.getElementById('cuenta').textContent = hechas + ' de ' + filas.length + ' medidas';
  }
  document.querySelectorAll('input[data-id]').forEach(function (inp) {
    var id = inp.getAttribute('data-id'); var campo = inp.getAttribute('data-campo');
    if (datos[id] && datos[id][campo] != null) inp.value = String(datos[id][campo]).replace('.', ',');
    inp.addEventListener('change', function () {
      var v = parseFloat(inp.value.replace(',', '.'));
      // v1.212: se puede escribir en metros (4,75), centímetros (475) o milímetros (4750): se guarda en metros.
      if (isFinite(v) && v >= 1000) v = v / 1000; else if (isFinite(v) && v >= 10) v = v / 100;
      if (isFinite(v) && v > 0) { v = Math.round(v * 1000) / 1000; inp.value = String(v).replace('.', ','); }
      datos[id] = datos[id] || {};
      if (isFinite(v) && v > 0) datos[id][campo] = v; else delete datos[id][campo];
      if (!Object.keys(datos[id]).length) delete datos[id];
      guardarLocal(id);
    });
  });
  document.querySelectorAll('button[data-igual]').forEach(function (b) {
    b.addEventListener('click', function () { var id = b.getAttribute('data-igual'); datos[id] = datos[id] || {}; datos[id].igual = true; guardarLocal(id); });
  });
  var solo = false;
  document.getElementById('solo').addEventListener('click', function () {
    solo = !solo; this.textContent = solo ? 'Ver todas' : 'Solo las que faltan';
    document.querySelectorAll('.fila').forEach(function (f) { f.style.display = solo && (f.classList.contains('ya') || f.classList.contains('hecha')) ? 'none' : ''; });
  });
  document.getElementById('guardar').addEventListener('click', function () {
    var archivo = JSON.stringify({ formato: 'micasa-medidas', version: 1, proyecto: ${JSON.stringify(proyecto)}, fecha: ${JSON.stringify(fecha)}, medidas: datos }, null, 1);
    var nombre = 'micasa-medidas-' + new Date().toISOString().slice(0, 10) + '.json';
    var blob = new Blob([archivo], { type: 'application/json' });
    // En la página web de claude.ai, la bajada la da su capacidad "downloads" (si no, se copia el texto).
    if (window.claude && typeof window.claude.use === 'function') {
      window.claude.use('downloads').then(function (dl) {
        if (dl) return dl.save({ filename: nombre, data: archivo });
        return navigator.clipboard.writeText(archivo).then(function () { estadoNube('📋 Copiado: pegalo en un archivo .json'); });
      }).catch(function () { estadoNube('No se pudo bajar el archivo'); });
      return;
    }
    try {
      var f = new File([blob], nombre, { type: 'application/json' });
      if (navigator.canShare && navigator.canShare({ files: [f] })) { navigator.share({ files: [f], title: 'Medidas de la obra' }); return; }
    } catch (e) {}
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nombre; document.body.appendChild(a); a.click(); a.remove();
  });
  contar();
})();
</script>
</body></html>`;
}

/**
 * Lo que trae el archivo de medidas, listo para aplicar en la app (de una vez).
 * @param archivo   el JSON de la mini app ({ formato: 'micasa-medidas', medidas: { id: { largo, igual, 'alto-desde', 'alto-hasta', 'chapa-0' } } })
 * @param piezasPorId Map id → pieza (las de ahora)
 * @param datos      medidasQueFaltan(...) (para saber la altura de cada punta según la app)
 * @returns {{ error?, avance: { [id]: { medidaReal?, verificada } }, chapa: { [lado]: number | [a, b] }, puntas: { pieza, subirInicio, subirFin }[],
 *            resumen: { largos, iguales, alturas, chapas, noEstan } }}
 */
/**
 * v1.212 (Leandro guardó la chapa como "475"): una medida escrita en centímetros (10 o más) o en milímetros (1000 o
 * más) se pasa a metros. Ninguna pieza de la obra mide 10 m, así que no hay confusión.
 */
export function aMetros(v) {
  const n = typeof v === 'string' ? Number(v.replace(',', '.')) : v;
  if (!Number.isFinite(n) || n <= 0) return null;
  const m = n >= 1000 ? n / 1000 : n >= 10 ? n / 100 : n;
  return Number(m.toFixed(4));
}

export function cambiosDeLaHoja(archivo, piezasPorId, datos) {
  if (!archivo || archivo.formato !== 'micasa-medidas' || typeof archivo.medidas !== 'object') return { error: 'No es un archivo de medidas de la obra' };
  const avance = {};
  const chapa = {};
  const puntas = [];
  const resumen = { largos: 0, iguales: 0, alturas: 0, chapas: 0, correas: 0, noEstan: 0 };
  const porId = new Map(datos.piezas.map((p) => [p.id, p]));
  const valido = (v) => Number.isFinite(v) && v > 0.02 && v < 10;
  Object.entries(archivo.medidas).forEach(([id, d0]) => {
    if (!d0 || typeof d0 !== 'object') return;
    // Cada medida, en metros (aunque se haya escrito en cm o mm).
    const d = Object.fromEntries(Object.entries(d0).map(([k, v]) => [k, k === 'igual' ? v : aMetros(v)]));
    if (id.startsWith('chapa:')) {
      const lado = id.slice(6);
      const c = datos.chapa.find((x) => x.lado === lado);
      if (!c) return;
      const v = [d['chapa-0'], d['chapa-1']].map((x) => (valido(x) ? x : null));
      if (c.puntas === 2 && (v[0] || v[1])) { chapa[lado] = [v[0] ?? c.actual?.[0] ?? v[1], v[1] ?? c.actual?.[1] ?? v[0]]; resumen.chapas += 1; }
      else if (v[0]) { chapa[lado] = v[0]; resumen.chapas += 1; }
      return;
    }
    const pieza = piezasPorId.get(id);
    const fila = porId.get(id);
    if (!pieza || !fila) { resumen.noEstan += 1; return; }
    // v1.212: una diagonal se mide por el lado largo: se pasa al eje restándole lo que sobra.
    const medido = valido(d.ladoLargo) && fila.ladoLargo ? d.ladoLargo - fila.sobra : d.largo;
    if (valido(medido) && Math.abs(medido - fila.largo) >= 0.0005) { avance[id] = { medidaReal: Number(medido.toFixed(3)), verificada: true }; resumen.largos += 1; }
    else if (d.igual || valido(medido)) { avance[id] = { verificada: true }; resumen.iguales += 1; }
    const subir = { desde: 0, hasta: 0 };
    (fila.puntas ?? []).forEach((q) => {
      const v = d[`alto-${q.punta}`];
      if (valido(v)) { subir[q.punta] = Number((v - q.actual).toFixed(4)); resumen.alturas += 1; }
    });
    if (subir.desde || subir.hasta) puntas.push({ pieza, subirInicio: subir.desde, subirFin: subir.hasta });
  });
  // v1.220: las correas del techo, una tras otra desde la pared alta (cada medida cuenta desde donde quedó la anterior).
  const movidas = [];
  const c = datos.correas;
  if (c?.lista?.length) {
    const enPendiente = Math.sqrt(1 + (c.pendiente ?? 0) ** 2);
    let anterior = null;
    let medidas = 0;
    c.lista.forEach((x, i) => {
      const medida = aMetros(archivo.medidas[x.id]?.dist);
      if (valido(medida)) medidas += 1;
      const dist = (valido(medida) ? medida : x.dist) / enPendiente;
      const s = i === 0 ? dist + x.medio : anterior + dist;
      const delta = s - x.s;
      const pieza = piezasPorId.get(x.id);
      if (pieza && Math.abs(delta) > 0.002) {
        const mover = [0, 0, 0];
        mover[c.eje] = Number((c.signo * delta).toFixed(4));
        mover[1] = Number((-(c.pendiente ?? 0) * delta).toFixed(4)); // sobre las vigas: baja hacia la pared baja
        movidas.push({ pieza, mover });
      }
      anterior = s;
    });
    resumen.correas = medidas;
  }
  return { avance, chapa, puntas, movidas, resumen };
}
