/**
 * v1.156 (Leandro: "las aberturas también debo medirlas desde el exterior del perfil que seleccione, para calcular bien
 * los paños").
 *
 * En la obra una ventana no se ubica "desde la esquina de la pared": se mide desde la CARA de un perfil que ya está
 * puesto (una columna, una jamba, el borde de piso, una faja) hasta el borde de la ventana. Acá:
 *   - perfilesDeReferencia: los perfiles de esa pared que quedan a los costados (verticales) y abajo / arriba
 *     (horizontales) de la abertura, con dónde están;
 *   - medidaDesde: cuánto mide hoy de ese perfil a la abertura;
 *   - corrimientoParaMedida: cuánto correr la abertura (du por la pared, dv para arriba) para que mida lo que se escribió.
 * La cara de un perfil: 'cara' = la que mira a la abertura (donde se apoya el metro), 'eje', o 'atras' (la otra cara).
 */
import { esHorizontal } from './segmentos.js'; // v1.184.3
import { geometriaLados } from './geometria.js';
import { medidaVista } from './uniones.js';
import { inicioAbertura } from './validacion.js';

const NO_SIRVEN = new Set(['mesada', 'tabique']); // muebles y tabiques: no son la estructura de la pared
const VERTICAL = 0.02; // m: una pieza es vertical si sus puntas difieren menos que esto en planta
const r4 = (v) => Math.round(v * 10000) / 10000 + 0;

/** El vano de la abertura sobre su pared: desde / hasta (m desde p1 de la pared) y abajo / arriba (desde la elevación). */
export function vanoDeAbertura(abertura, params) {
  const inicio = inicioAbertura(abertura, params);
  return { inicio, fin: inicio + abertura.ancho, abajo: abertura.alturaAntepecho, arriba: abertura.alturaAntepecho + abertura.alto };
}

/**
 * Los perfiles de la pared de la abertura que sirven para medirla.
 * @returns [{ pieza, sentido: 'izquierda' | 'derecha' | 'abajo' | 'arriba', posicion (m: s sobre la pared o altura), medio (m) }]
 *          ordenados del más cercano a la abertura al más lejano, por sentido
 */
export function perfilesDeReferencia(abertura, piezas, params, catalogo = []) {
  const lado = geometriaLados(params)[abertura.lado];
  if (!lado) return [];
  const v = vanoDeAbertura(abertura, params);
  const sobre = (p) => (p[0] - lado.p1[0]) * lado.direccion[0] + (p[2] - lado.p1[1]) * lado.direccion[1];
  const afuera = (p) => Math.abs((p[0] - lado.p1[0]) * lado.direccion[1] - (p[2] - lado.p1[1]) * lado.direccion[0]);
  const y0 = params.elevacion ?? 0;
  const lista = [];
  piezas.forEach((p) => {
    if (!p?.desde || !p?.hasta || NO_SIRVEN.has(p.tipo)) return;
    if (afuera(p.desde) > 0.15 || afuera(p.hasta) > 0.15) return; // no está en el plano de esa pared
    const medio = medidaVista(p, catalogo) / 2;
    const sA = sobre(p.desde);
    const sB = sobre(p.hasta);
    const esVertical = Math.abs(sA - sB) < VERTICAL && Math.abs(p.desde[1] - p.hasta[1]) > 0.1;
    const horizontal = esHorizontal(p) && Math.abs(sA - sB) > 0.1; // v1.184.3: la regla de segmentos.js
    if (esVertical) {
      // Tiene que pasar a la altura de la abertura (si no, no sirve para medirla de costado).
      const abajo = Math.min(p.desde[1], p.hasta[1]) - y0;
      const arriba = Math.max(p.desde[1], p.hasta[1]) - y0;
      if (arriba < v.abajo || abajo > v.arriba) return;
      const s = (sA + sB) / 2;
      if (s + medio <= v.inicio + 0.005) lista.push({ pieza: p, sentido: 'izquierda', posicion: r4(s), medio });
      else if (s - medio >= v.fin - 0.005) lista.push({ pieza: p, sentido: 'derecha', posicion: r4(s), medio });
    } else if (horizontal) {
      // Tiene que pasar por debajo o por arriba de la abertura (que la cruce a lo ancho).
      if (Math.max(sA, sB) < v.inicio || Math.min(sA, sB) > v.fin) return;
      const y = (p.desde[1] + p.hasta[1]) / 2 - y0;
      if (y + medio <= v.abajo + 0.005) lista.push({ pieza: p, sentido: 'abajo', posicion: r4(y), medio });
      else if (y - medio >= v.arriba - 0.005) lista.push({ pieza: p, sentido: 'arriba', posicion: r4(y), medio });
    }
  });
  const distanciaAlVano = (x) => ({ izquierda: v.inicio - x.posicion, derecha: x.posicion - v.fin, abajo: v.abajo - x.posicion, arriba: x.posicion - v.arriba })[x.sentido];
  return lista.sort((a, b) => a.sentido.localeCompare(b.sentido) || distanciaAlVano(a) - distanciaAlVano(b));
}

/** Dónde está la cara elegida del perfil, contando hacia la abertura (+ = más cerca de ella). */
const corrimientoDeCara = (cara, medio) => (cara === 'eje' ? 0 : cara === 'atras' ? -medio : medio);

/** Cuánto mide hoy del perfil (su cara elegida) al borde de la abertura que le queda enfrente. */
export function medidaDesde(abertura, params, ref, cara = 'cara') {
  const v = vanoDeAbertura(abertura, params);
  const c = corrimientoDeCara(cara, ref.medio);
  if (ref.sentido === 'izquierda') return r4(v.inicio - (ref.posicion + c));
  if (ref.sentido === 'derecha') return r4((ref.posicion - c) - v.fin);
  if (ref.sentido === 'abajo') return r4(v.abajo - (ref.posicion + c));
  return r4((ref.posicion - c) - v.arriba);
}

/**
 * Cuánto correr la abertura para que, del perfil a ella, mida `distancia`.
 * @returns { du, dv } (du a lo largo de la pared, dv para arriba): para moverAbertura
 */
export function corrimientoParaMedida(abertura, params, ref, cara, distancia) {
  const diferencia = distancia - medidaDesde(abertura, params, ref, cara);
  if (ref.sentido === 'izquierda') return { du: r4(diferencia), dv: 0 };
  if (ref.sentido === 'derecha') return { du: r4(-diferencia), dv: 0 };
  if (ref.sentido === 'abajo') return { du: 0, dv: r4(diferencia) };
  return { du: 0, dv: r4(-diferencia) };
}

/**
 * v1.191 (Leandro: "al apoyarla, mueve: Travesaño de abertura · 4,30 m · … · editada"): las piezas de la abertura que
 * ACOMODASTE a mano (corridas, recortadas o con medida real) no se corren con ella: manda lo que ajustaste en obra.
 * Se compensa solo lo que la abertura les cambia de verdad:
 *   - dintel, antepecho y travesaños: el alto (suben o bajan con el vano);
 *   - jambas: a lo largo de la pared (van de piso a solera, no cambian de alto).
 * (Un cambio de perfil solo no cuenta como "acomodada": esa pieza sigue a la abertura.)
 * @param antes, despues  la abertura antes y después de moverla
 * @returns {{ piezasEditadas, quedan: string[] }}  las ediciones con la compensación y qué piezas quedaron quietas
 */
export function piezasQueQuedanQuietas(antes, despues, params, piezasEditadas = {}, avancePiezas = {}) {
  const lado = geometriaLados(params)[antes.lado];
  if (!lado || antes.lado !== despues.lado) return { piezasEditadas, quedan: [] };
  const du = inicioAbertura(despues, params) - inicioAbertura(antes, params);
  const dv = (despues.alturaAntepecho ?? 0) - (antes.alturaAntepecho ?? 0);
  const prefijo = `ref:${antes.id}:`;
  const acomodada = (id, e) => [e.moverX, e.moverY, e.moverZ, e.recorteInicio, e.recorteFin].some((v) => Math.abs(v ?? 0) > 1e-6)
    || avancePiezas[id]?.medidaReal > 0;
  const nuevas = { ...piezasEditadas };
  const quedan = [];
  Object.entries(piezasEditadas).forEach(([id, e]) => {
    if (!id.startsWith(prefijo) || !acomodada(id, e)) return;
    const esJamba = /:jamba-/.test(id);
    if (esJamba && Math.abs(du) > 1e-6) {
      nuevas[id] = { ...e, moverX: r4((e.moverX ?? 0) - du * lado.direccion[0]), moverZ: r4((e.moverZ ?? 0) - du * lado.direccion[1]) };
      quedan.push(id);
    } else if (!esJamba && Math.abs(dv) > 1e-6) {
      nuevas[id] = { ...e, moverY: r4((e.moverY ?? 0) - dv) };
      quedan.push(id);
    }
  });
  return { piezasEditadas: nuevas, quedan };
}
