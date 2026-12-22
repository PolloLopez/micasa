// ==========================================================
// ESCALERA COMO ESTÁ EN OBRA (v1.186)
// ----------------------------------------------------------
// Pedido de Leandro (20/12): "no me parece práctico el motor de cálculo de la
// escalera. Quiero poner cómo está realmente la zanca, la alzada y la pisada,
// y que la app calcule los escalones". Elegido: el pie y arriba fijos (el pie
// contra el tope; arriba, apoyada en la viga de cierre), manda la alzada, y la
// app da para cada ángulo (soporte del escalón) su altura desde el piso y su
// medida sobre la zanca, para marcar con el metro e imprimir.
//
// Al revés que motor/escalera.js (que arma la zanca a partir de los escalones),
// acá la zanca es un dato: su ángulo sale de dónde está, y la pisada sale del
// ángulo (con la zanca fija no se pueden elegir alzada y pisada las dos).
//
// Cómo se mide (todo en metros, de perfil):
//   - Origen: la punta de la cara de arriba de la zanca, en el hierro del piso de
//     planta baja, contra el tope (es lo que toca el tope).
//   - corrida: en planta, del tope a la cara de la viga de cierre que mira a la escalera.
//   - subida:  del hierro de planta baja a la cara de arriba de la viga (hierro a hierro).
//   - La cara de ABAJO de la zanca apoya en la arista de arriba de la viga.
//   - pisoAbajo: lo que sube el piso sobre el hierro (fenólico + piso flotante).
//   - alturaTotal: de piso terminado a piso terminado (lo que sube la escalera).
// ==========================================================

import { esComoda } from './comodidad.js';
import { medidaAlto, medidaVista } from './uniones.js';
import { PIE_SE_BUSCA_HASTA, MARGEN_COMODIDAD, PIE_RECOMENDADO_HASTA } from './reglasDeObra.js'; // v1.203

const r4 = (v) => Number(v.toFixed(4));

/**
 * El ángulo de la zanca (rad): su cara de arriba nace en el origen y su cara de abajo apoya en la arista de la viga
 * (corrida, subida). Con alto h, la cara de abajo está h / cos(θ) más abajo (en vertical):
 *   subida = corrida · tan θ − h / cos θ
 * Se resuelve por bisección (la función crece con θ).
 */
export function anguloDeLaZanca(corrida, subida, alto) {
  if (!(corrida > 0) || !(subida > 0)) return null;
  const f = (t) => corrida * Math.tan(t) - alto / Math.cos(t) - subida;
  let a = 0.05;
  let b = 1.45; // ~3° a ~83°
  if (f(a) > 0 || f(b) < 0) return null;
  for (let i = 0; i < 80; i++) {
    const m = (a + b) / 2;
    if (f(m) > 0) b = m; else a = m;
  }
  return (a + b) / 2;
}

/**
 * La escalera con la zanca puesta.
 * @param d { corrida, subida, alto (de la zanca), pisoAbajo, alturaTotal, alzadaObjetivo, espesorPeldano,
 *            largoReal (de la cara de arriba, punta a punta; opcional), anchoViga (opcional) }
 * @returns { angulo (°), alzadas, alzada, pisada, blondel, comoda, peldanos: [...], opciones: [...], largo } | { error }
 */
export function escaleraEnObra(d) {
  const { corrida, subida, alto = 0.08, pisoAbajo = 0, alturaTotal, alzadaObjetivo = 0.17, espesorPeldano = 0.045, largoReal = 0, anchoViga = 0.08 } = d;
  const t = anguloDeLaZanca(corrida, subida, alto);
  if (t === null) return { error: 'Con esas medidas la zanca no llega a la viga: revisá la corrida y la subida' };
  if (!(alturaTotal > 0.5)) return { error: 'Falta la altura de piso terminado a piso terminado' };
  const tan = Math.tan(t);
  const sen = Math.sin(t);
  const conAlzadas = (n) => {
    const alzada = alturaTotal / n;
    const pisada = alzada / tan; // la línea de los escalones va paralela a la zanca
    return { alzadas: n, alzada: r4(alzada), pisada: r4(pisada), blondel: r4(2 * alzada + pisada), comoda: esComoda(alzada, pisada) };
  };
  const n = Math.max(2, Math.round(alturaTotal / alzadaObjetivo));
  const elegida = conAlzadas(n);
  // Peldaños: el último escalón es el piso de arriba (no lleva madera ni ángulos).
  const peldanos = [];
  for (let k = 1; k < n; k++) {
    const caraDeArriba = k * elegida.alzada; // la madera, desde el piso terminado
    const angulo = caraDeArriba - espesorPeldano; // la cara de arriba del ángulo (donde apoya la madera)
    const desdeElHierro = angulo + pisoAbajo; // lo que se mide hoy (sin fenólico ni piso flotante)
    peldanos.push({
      numero: k,
      caraDeArriba: r4(caraDeArriba),
      anguloDesdePiso: r4(angulo),
      anguloDesdeHierro: r4(desdeElHierro),
      // Donde la cara de arriba del ángulo corta la cara de arriba de la zanca: medido sobre la zanca desde su punta
      // de abajo (la que toca el tope) y, en planta, desde el tope.
      sobreLaZanca: r4(desdeElHierro / sen),
      desdeElTope: r4(desdeElHierro / tan),
    });
  }
  // El largo de la cara de arriba: hasta la cara de la viga y hasta el fondo de la viga.
  const hastaLaViga = corrida / Math.cos(t);
  const hastaElFondo = (corrida + anchoViga) / Math.cos(t);
  const largo = { hastaLaViga: r4(hastaLaViga), hastaElFondo: r4(hastaElFondo),
    falta: largoReal > 0 ? r4(hastaLaViga - largoReal) : null };
  const opciones = [n - 2, n - 1, n + 1, n + 2].filter((m) => m >= 2).map(conAlzadas);
  return { angulo: Number(((t * 180) / Math.PI).toFixed(1)), ...elegida, peldanos, opciones, largo };
}

/**
 * Lo que sale de la obra dibujada para empezar (después se cargan las medidas reales):
 *   corrida = en planta, de la cara del tope que mira a la escalera a la cara de la viga de cierre que mira a la escalera;
 *   subida  = del hierro de planta baja a la cara de arriba de la viga; alto de la zanca; ancho de la viga.
 * Sin tope, se cuenta desde el pie de la zanca dibujada.
 * @param piezas   las de la obra
 * @param direccion [fx, fz] hacia dónde baja la escalera (arranqueEnPlanta)
 * @param hierro   la cara de arriba del borde de planta baja (pisosTerminados.piso.borde)
 * @returns { corrida, subida, alto, anchoViga } | null
 */
export function baseDeLaObra(piezas, direccion, hierro, catalogo = []) {
  if (!direccion) return null;
  const f = [direccion[0], 0, direccion[1]];
  const s = (p) => p[0] * f[0] + p[2] * f[2]; // a lo largo de la bajada (crece hacia el pie)
  const zancas = piezas.filter((p) => p.tipo === 'zanca' && p.desde && p.hasta);
  if (!zancas.length) return null;
  const z = zancas[0];
  const [pie, arriba] = z.desde[1] <= z.hasta[1] ? [z.desde, z.hasta] : [z.hasta, z.desde];
  // La viga de cierre que está arriba de la zanca (la más cercana a su punta de arriba, en planta).
  const vigas = piezas.filter((p) => p.tipo === 'viga-cierre' && p.desde && p.hasta);
  const viga = vigas.sort((a, b) => Math.abs(s(a.desde) - s(arriba)) - Math.abs(s(b.desde) - s(arriba)))[0];
  const tope = piezas.find((p) => p.tipo === 'tope-escalera' && p.desde && p.hasta);
  const altoZanca = medidaAlto(z, catalogo);
  const largoZ = Math.hypot(...arriba.map((v, i) => v - pie[i]));
  const seno = Math.max(0.05, (arriba[1] - pie[1]) / largoZ);
  const sPie = tope ? Math.min(s(tope.desde), s(tope.hasta)) - medidaVista(tope, catalogo) / 2 : s(pie) + altoZanca / 2 / seno;
  if (!viga) return null;
  const sViga = s(viga.desde) + medidaVista(viga, catalogo) / 2;
  const yViga = (viga.desde[1] + viga.hasta[1]) / 2 + medidaAlto(viga, catalogo) / 2;
  return { corrida: r4(sPie - sViga), subida: r4(yViga - hierro), alto: altoZanca, anchoViga: medidaVista(viga, catalogo), conTope: Boolean(tope) };
}

/**
 * v1.196 (Leandro: "la UX de la escalera la sigo notando tediosa"; "no quiero escalones altos incómodos, la mayoría de
 * escalones, todos iguales"): en vez de leer cuentas y probar, las escaleras CÓMODAS que se pueden hacer con esta zanca,
 * cada una con lo que hay que hacer en obra: nada, o correr el pie (y cuánto mide la zanca así).
 * Para cada cantidad de escalones se busca el pie más cerca de donde está con 2 alzadas + pisada entre 60,5 y 64,5 cm
 * (medio cm adentro de la regla, para no quedar justo en el borde) y, si no hay, entre 60 y 65.
 * @param d   lo mismo que escaleraEnObra
 * @param rangoPie hasta cuánto se puede correr el pie (m, para cada lado)
 * @returns {{ alzadas, alzada, pisada, blondel, angulo, corrida, mover, largo, falta, recomendada }[]}  de más escalones a menos
 */
export function escalerasComodasEnObra(d, rangoPie = PIE_SE_BUSCA_HASTA) {
  const { corrida, alturaTotal } = d;
  if (!(alturaTotal > 0.5) || !(corrida > 0)) return [];
  const conPie = (c, n) => {
    const r = escaleraEnObra({ ...d, corrida: c, alzadaObjetivo: alturaTotal / n });
    return r.error ? null : r;
  };
  const centro = Math.round(alturaTotal / 0.18);
  const opciones = [];
  for (let n = centro - 3; n <= centro + 3; n++) {
    if (n < 2 || alturaTotal / n > 0.2) continue; // alzadas de más de 20 cm: nunca
    let elegida = null;
    for (const margen of [MARGEN_COMODIDAD, 0]) {
      for (let paso = 0; paso <= rangoPie + 1e-9 && !elegida; paso += 0.005) {
        for (const signo of paso === 0 ? [1] : [1, -1]) {
          const c = corrida + signo * paso;
          const r = conPie(c, n);
          // Donde está hoy alcanza con que sea cómoda (no se mueve el pie por medio cm de margen).
          if (r && r.comoda && paso === 0) { elegida = { r, c }; break; }
          if (r && r.comoda && r.blondel >= 0.6 + margen - 1e-6 && r.blondel <= 0.65 - margen + 1e-6) { elegida = { r, c }; break; }
        }
      }
      if (elegida) break;
    }
    if (!elegida) continue;
    const { r, c } = elegida;
    opciones.push({ alzadas: n, alzada: r.alzada, pisada: r.pisada, blondel: r.blondel, angulo: r.angulo, corrida: r4(c),
      mover: r4(c - corrida), largo: r.largo.hastaLaViga, falta: r.largo.falta });
  }
  // La recomendada: la de MÁS escalones (más bajos) que pide correr el pie 25 cm o menos; si ninguna, la que menos lo mueve.
  const cerca = opciones.filter((o) => Math.abs(o.mover) <= PIE_RECOMENDADO_HASTA);
  const recomendada = cerca.length ? cerca.reduce((a, o) => (o.alzadas > a.alzadas ? o : a))
    : opciones.reduce((a, o) => (a === null || Math.abs(o.mover) < Math.abs(a.mover) ? o : a), null);
  return opciones.sort((a, b) => b.alzadas - a.alzadas).map((o) => ({ ...o, recomendada: o === recomendada }));
}
