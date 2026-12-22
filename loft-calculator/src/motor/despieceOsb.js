// ==========================================================
// DESPIECE DEL OSB DEL PISO (v1.105)
// ----------------------------------------------------------
// Pedido de Leandro (29/11): "faltan las placas de OSB del piso, para armar
// el esquema de cómo se instalan y pedirlas cortadas a la maderera".
//
// Cómo se coloca el OSB en un piso de tirantes (regla de carpintería):
//   - el lado LARGO (2,44) cruza los tirantes (así la placa apoya en varios);
//   - cada punta corta (1,22) cae SOBRE un tirante (si no, queda en el aire):
//     la placa se corta para terminar en el eje del último tirante que alcanza;
//   - las filas van TRABADAS: una fila sí y otra no arranca con media placa
//     (cortada al tirante más cercano a 1,22 m), así las juntas no se alinean;
//   - la última fila (la que sobra a lo ancho) se corta a lo largo;
//   - el hueco de la escalera se recorta (las placas que caen enteras adentro
//     no se piden).
// Coordenadas: "a" a lo largo del reparto de los tirantes (cruzándolos) y "b"
// a lo largo de los tirantes, desde la esquina del rectángulo del piso.
// Con eso sale: el esquema (cada placa con su número), la lista de cortes
// (largo × ancho, cuántas) y cuántas placas enteras hay que comprar.
// ==========================================================

import { PLACA_OSB } from './constantes.js';
import { optimizarCortes } from './optimizadorCortes.js';
import { listarPiezas } from './estructura.js'; // v1.202

const EPS = 1e-6;
const SIERRA = 0; // el corte de la sierra (3 mm) no se cuenta: dos medias placas salen de una (quedan 1,5 mm cortas, no importa)
const MINIMO = 0.15; // m: un pedazo más chico que esto no se deja (se corre la junta al tirante anterior)
const redondo = (n) => Math.round(n * 1000) / 1000;

/** Las direcciones del piso como las arma el entramado: los tirantes cruzan el lado corto. */
export function ejesDelPiso(rect) {
  const cruzanV = rect.largoV <= rect.largoU;
  return {
    largoA: cruzanV ? rect.largoU : rect.largoV, dirA: cruzanV ? rect.u : rect.v,
    largoB: cruzanV ? rect.largoV : rect.largoU, dirB: cruzanV ? rect.v : rect.u,
  };
}

/** De (a, b) del piso a [x, z] del mundo, y al revés. */
export function conversor(rect) {
  const { dirA, dirB } = ejesDelPiso(rect);
  return {
    aMundo: (a, b) => [rect.origen[0] + dirA[0] * a + dirB[0] * b, rect.origen[1] + dirA[1] * a + dirB[1] * b],
    aPiso: (x, z) => [(x - rect.origen[0]) * dirA[0] + (z - rect.origen[1]) * dirA[1], (x - rect.origen[0]) * dirB[0] + (z - rect.origen[1]) * dirB[1]],
  };
}

/** Las juntas de una fila: dónde termina cada placa (siempre sobre un apoyo, salvo que no haya ninguno a menos de 2,44). */
function juntasDeFila(largoA, apoyos, trabada, largoPlaca) {
  const juntas = [];
  let desde = 0;
  let primera = true;
  let sinApoyo = 0;
  while (largoA - desde > EPS) {
    if (largoA - desde <= largoPlaca + EPS) { juntas.push(largoA); break; }
    const alcance = desde + (primera && trabada ? largoPlaca / 2 : largoPlaca);
    // El último apoyo que alcanza, que no deje un pedazo ridículo atrás ni adelante.
    const candidatos = apoyos.filter((x) => x > desde + MINIMO && x <= alcance + EPS && largoA - x > MINIMO);
    let hasta = candidatos.length ? Math.max(...candidatos) : null;
    if (hasta === null && primera && trabada) {
      // Con la media placa no alcanza ningún apoyo: el primero que haya pasando la mitad (sin pasar la placa entera).
      const siguiente = apoyos.filter((x) => x > desde + MINIMO && x <= desde + largoPlaca + EPS && largoA - x > MINIMO);
      hasta = siguiente.length ? Math.min(...siguiente) : null;
    }
    if (hasta === null) { hasta = Math.min(largoA, desde + largoPlaca); sinApoyo += 1; }
    juntas.push(hasta);
    desde = hasta;
    primera = false;
  }
  return { juntas, sinApoyo };
}

/**
 * El despiece de un piso.
 * @param rect      el rectángulo del piso (origen, u, v, largoU, largoV)
 * @param tirantes  las piezas de los tirantes de ese piso (para saber dónde están)
 * @param huecos    rectángulos del mundo que no llevan OSB ({ x1, x2, z1, z2 }, ej. la escalera)
 * @param placa     { largo, ancho } (OSB de 2,44 × 1,22)
 * @returns {{ filas, placas: { n, a0, a1, b0, b1, largo, ancho, entera, recorte }[], cortes: { largo, ancho, cantidad }[],
 *   compradas, enteras, sinApoyo, m2, apoyos }}
 */
export function despieceOsb(rect, tirantes = [], huecos = [], placa = PLACA_OSB) {
  const { largoA, largoB, dirA } = ejesDelPiso(rect);
  const { aPiso } = conversor(rect);
  // Dónde hay apoyo a lo largo de "a": los bordes y cada tirante.
  const posTirantes = tirantes.map((p) => (p.desde[0] - rect.origen[0]) * dirA[0] + (p.desde[2] - rect.origen[1]) * dirA[1]);
  const apoyos = [...new Set([0, ...posTirantes, largoA].map(redondo))].filter((x) => x >= -EPS && x <= largoA + EPS).sort((p, q) => p - q);
  const cajas = huecos.map((h) => {
    const esquinas = [aPiso(h.x1, h.z1), aPiso(h.x2, h.z2)];
    return { a0: Math.min(esquinas[0][0], esquinas[1][0]), a1: Math.max(esquinas[0][0], esquinas[1][0]),
      b0: Math.min(esquinas[0][1], esquinas[1][1]), b1: Math.max(esquinas[0][1], esquinas[1][1]) };
  });
  const placas = [];
  let sinApoyo = 0;
  const filas = Math.ceil(largoB / placa.ancho - EPS);
  for (let f = 0; f < filas; f++) {
    const b0 = f * placa.ancho;
    const b1 = Math.min(largoB, b0 + placa.ancho);
    const fila = juntasDeFila(largoA, apoyos, f % 2 === 1, placa.largo);
    sinApoyo += fila.sinApoyo;
    let a0 = 0;
    fila.juntas.forEach((a1) => {
      const largo = redondo(a1 - a0);
      const ancho = redondo(b1 - b0);
      // ¿El hueco de la escalera la toca? Entera adentro: no se pide. En parte: se recorta en obra.
      const toca = cajas.filter((c) => c.a0 < a1 - EPS && c.a1 > a0 + EPS && c.b0 < b1 - EPS && c.b1 > b0 + EPS);
      const adentro = toca.some((c) => c.a0 <= a0 + EPS && c.a1 >= a1 - EPS && c.b0 <= b0 + EPS && c.b1 >= b1 - EPS);
      if (!adentro) {
        placas.push({ n: placas.length + 1, fila: f + 1, a0: redondo(a0), a1: redondo(a1), b0: redondo(b0), b1: redondo(b1), largo, ancho,
          entera: Math.abs(largo - placa.largo) < 0.005 && Math.abs(ancho - placa.ancho) < 0.005, recorte: toca.length > 0 });
      }
      a0 = a1;
    });
  }
  // Los cortes iguales juntos (largo × ancho).
  const porMedida = new Map();
  placas.forEach((p) => {
    const k = `${p.largo}x${p.ancho}`;
    porMedida.set(k, { largo: p.largo, ancho: p.ancho, cantidad: (porMedida.get(k)?.cantidad ?? 0) + 1, entera: p.entera });
  });
  const cortes = [...porMedida.values()].sort((p, q) => q.ancho - p.ancho || q.largo - p.largo);
  // Cuántas placas comprar: los pedazos de ancho completo salen a lo largo de cada placa (como barras de 2,44); los
  // angostos (la última fila) van de a varios por placa (la placa se corta a lo largo en tiras).
  let compradas = 0;
  const porAncho = new Map();
  placas.forEach((p) => porAncho.set(p.ancho, [...(porAncho.get(p.ancho) ?? []), p.largo]));
  porAncho.forEach((largos, ancho) => {
    const tirasPorPlaca = Math.max(1, Math.floor((placa.ancho + SIERRA) / (ancho + SIERRA)));
    const barras = optimizarCortes(largos.map((l) => ({ largo: l })), placa.largo, { merma: SIERRA, retazoUtil: 0.2 }).totalBarras;
    compradas += Math.ceil(barras / tirasPorPlaca);
  });
  // v1.202: la luz más grande entre dos apoyos (m): si pasa de 0,8 m, falta algún tirante dibujado (o el piso no aguanta).
  const luzMaxima = redondo(Math.max(0, ...apoyos.slice(1).map((x, i) => x - apoyos[i])));
  return {
    filas, placas, cortes, compradas, enteras: placas.filter((p) => p.entera).length, sinApoyo, apoyos, largoA, largoB, luzMaxima,
    m2: redondo(placas.reduce((a, p) => a + p.largo * p.ancho, 0)),
  };
}

/** El pedido para la maderera, en texto (WhatsApp o mail). */
export function textoPedidoOsb(despieces, nombreProyecto = '', espesor = 'OSB 18 mm') {
  const lineas = [`Pedido de OSB${nombreProyecto ? ` — ${nombreProyecto}` : ''}`, `${espesor}, placas de ${PLACA_OSB.largo.toFixed(2).replace('.', ',')} × ${PLACA_OSB.ancho.toFixed(2).replace('.', ',')} m`];
  despieces.forEach(({ nombre, d }) => {
    lineas.push('', `${nombre}: ${d.compradas} placas (${d.enteras} enteras + cortes):`);
    d.cortes.filter((c) => !c.entera).forEach((c) => lineas.push(`  - ${c.cantidad} × ${c.largo.toFixed(2).replace('.', ',')} × ${c.ancho.toFixed(2).replace('.', ',')} m`));
  });
  const total = despieces.reduce((a, x) => a + x.d.compradas, 0);
  lineas.push('', `Total: ${total} placas. Medidas en metros (largo × ancho). Gracias.`);
  return lineas.join('\n');
}

/**
 * Los despieces de los pisos de la obra que llevan OSB: planta baja y entrepiso (sin el hueco de la escalera).
 * @returns {{ clave, nombre, rect, d }[]}
 */
export function despiecesDeLaObra(e) {
  const lista = [];
  // v1.202 (auditoría 22/12, punto 5: "las placas del entrepiso se calculan con los tirantes de la app, que sacaste"):
  // los tirantes REALES de cada piso: los de la app que quedan (sin los eliminados) y los agregados a mano, que corren
  // como los de la app (a lo largo de "b"). Antes solo los de la app, aunque los hubieras sacado.
  const piezas = listarPiezas(e);
  const tirantesReales = (tipo, rect, deLaApp) => {
    if (!rect) return deLaApp;
    const { dirA } = ejesDelPiso(rect);
    const quedan = piezas.filter((p) => p.tipo === tipo && p.desde && p.hasta).filter((p) => {
      const d = [p.hasta[0] - p.desde[0], p.hasta[2] - p.desde[2]];
      const largo = Math.hypot(...d);
      return largo > 0.3 && Math.abs(d[0] * dirA[0] + d[1] * dirA[1]) < 0.2 * largo; // corre a lo largo de "b"
    });
    return quedan.length ? quedan : deLaApp;
  };
  // v1.127: las placas fenólicas son del mismo tamaño (1,22 x 2,44): mismo despiece, con su material y su espesor.
  const conPlacas = (c) => ['osb', 'fenolico'].includes(c ?? 'osb');
  const extra = (nivel) => ({ material: e.cubiertas?.[nivel] ?? 'osb', espesor: e.espesores?.[nivel] ?? 18 });
  if (e?.plantaPiso && conPlacas(e.cubiertas?.piso)) {
    lista.push({ clave: 'piso', nombre: 'Piso (planta baja)', rect: e.plantaPiso, d: despieceOsb(e.plantaPiso, tirantesReales('piso', e.plantaPiso, e.piso?.tirantes ?? [])), ...extra('piso') });
  }
  if (e?.entrepiso && conPlacas(e.cubiertas?.piso2)) {
    lista.push({ clave: 'piso2', nombre: 'Entrepiso', rect: e.entrepiso,
      d: despieceOsb(e.entrepiso, tirantesReales('piso2', e.entrepiso, e.piso2?.tirantes ?? []), e.escalera?.huecoEntrepiso?.cajas ?? []), ...extra('piso2') });
  }
  return lista;
}
