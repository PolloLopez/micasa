// ==========================================================
// EL REVESTIMIENTO DE LAS PAREDES CUBRE TODA LA ESTRUCTURA (v1.120)
// ----------------------------------------------------------
// Pedido de Leandro (4/12): "los paneles van atornillados al exterior de los
// perfiles. Los cubren por completo para abajo y para arriba, haciéndole la
// mueca de donde sale el soporte para el alero en el frente, como así también
// donde van las ventanas".
//
// Hasta la v1.119 el panel de cada pared iba del eje del borde de piso
// (elevación) a la altura de la pared (el eje de la solera): la mitad de abajo
// del borde de piso y la de arriba de la solera (y lo que sube hasta el techo)
// quedaban a la vista. Ahora, con la estructura ya armada, cada pared:
//   - baja hasta la cara de ABAJO de su pieza más baja (el borde de piso);
//   - sube hasta la cara de ARRIBA de su pieza más alta, contando las del techo
//     que pasan por la pared (vigas, correas, bordes): queda tapado hasta el
//     panel del techo;
//   - tiene una "mueca" (un hueco chico, con 5 mm de luz) donde una pieza
//     atraviesa el panel y sigue afuera: las vigas o los soportes del alero.
// Las ventanas y puertas ya eran huecos. La pared guarda sus alturas de
// estructura en `alturasEstructura` (las usa la rigidez).
// ==========================================================

import { medidaVista, medidaAlto } from './uniones.js';
import { MEDIA_SECCION_PARED } from './asomanDelRevestimiento.js';

const LUZ_MUECA = 0.005; // m: de cada lado de la pieza que atraviesa
const CERCA = 0.12; // m: una pieza a menos de esto del plano de la pared es "de la pared"

const horizontal = (p) => Math.abs(p.hasta[1] - p.desde[1]) < 0.02;

/**
 * @param e        la estructura (paredes, techo) ya con las piezas finales
 * @param piezas   listarPiezas(e)
 * @param opciones v1.121: { [lado]: { baja, sube } } si el revestimiento de esa pared baja hasta tapar el borde de piso y
 *                 sube hasta tapar el techo (de fábrica, las dos; ej. una pared con zócalo: baja = false)
 * @returns la estructura con las paredes agrandadas (esquinas, alturas, huecos, superficies) y sus muecas
 */
export function revestirParedes(e, piezas, catalogo = [], opciones = {}) {
  if (!catalogo.length || !e.paredes?.length) return e;
  const yDelTecho = alturaDelPanelDelTecho(e.techo?.esquinas);
  const paredes = e.paredes.map((pared) => {
    if (!pared.esquinas || pared.esquinas.length < 4 || !(pared.largo > 0)) return pared;
    const [a, b] = pared.esquinas;
    const y0 = a[1];
    const [h1, h2] = pared.alturas;
    const dir = [(b[0] - a[0]) / pared.largo, (b[2] - a[2]) / pared.largo];
    const centro = [(a[0] + b[0]) / 2, (a[2] + b[2]) / 2];
    const n = Math.hypot(...centro) || 1;
    const afuera = [centro[0] / n, centro[1] / n];
    const enPared = (q) => {
      const r = [q[0] - a[0], q[2] - a[2]];
      return { x: r[0] * dir[0] + r[1] * dir[1], d: r[0] * afuera[0] + r[1] * afuera[1] };
    };
    const altoEn = (x) => h1 + ((h2 - h1) * x) / pared.largo; // la altura de la pared (estructura) en x

    // 1) Abajo y arriba: las caras de las piezas que están EN la pared (y las del techo que pasan por ella).
    let bajar = 0;
    let subir = 0;
    // v1.200 (auditoría 22/12, punto 6: "la chapa de pared no explica su largo"): qué pieza la hace bajar y cuál subir.
    let porQueBaja = null;
    let porQueSube = null;
    const muecas = [];
    const muecasInterior = []; // v1.121: donde una pieza atraviesa el revestimiento de ADENTRO (y sigue hacia adentro)
    const { baja = true, sube = true, altoChapa = null } = opciones[pared.lado] ?? {};
    piezas.forEach((p) => {
      if (!p.desde || !p.hasta) return;
      const A = enPared(p.desde);
      const B = enPared(p.hasta);
      const dentro = (x) => x > -0.01 && x < pared.largo + 0.01;
      // a) la pieza vive en el plano de la pared (sus dos puntas cerca del plano)
      if (Math.abs(A.d) < CERCA && Math.abs(B.d) < CERCA) {
        // Lo que de la pieza cae a lo largo de la pared (un borde de piso que llega a la cara de afuera de la columna de la
        // esquina es más largo que la pared: cuenta igual, recortado a la pared).
        const x0 = Math.max(Math.min(A.x, B.x), 0);
        const x1 = Math.min(Math.max(A.x, B.x), pared.largo);
        if (x1 < x0 - 0.01) return;
        const media = horizontal(p) ? medidaVista(p, catalogo) / 2 : 0;
        const yEn = (x) => (Math.abs(B.x - A.x) < 1e-6 ? null : p.desde[1] + ((p.hasta[1] - p.desde[1]) * (x - A.x)) / (B.x - A.x));
        const puntos = Math.abs(B.x - A.x) < 1e-6 ? [[A.x, p.desde[1]], [A.x, p.hasta[1]]] : [[x0, yEn(x0)], [x1, yEn(x1)]];
        puntos.forEach(([x, y]) => {
          const b = y0 - (y - media);
          if (b > bajar + 1e-6) { bajar = b; porQueBaja = { id: p.id, tipo: p.tipo }; }
          const s = y + media - (y0 + altoEn(Math.min(Math.max(x, 0), pared.largo)));
          if (s > subir + 1e-6) { subir = s; porQueSube = { id: p.id, tipo: p.tipo }; }
        });
        return;
      }
      // v1.121: el revestimiento interior (a 6 cm del eje, hacia adentro): mueca donde una pieza lo atraviesa y sigue hacia
      // adentro (una viga del techo, el borde del entrepiso), dentro de la altura de la pared y arriba del piso.
      if (pared.panelInterior && (A.d + MEDIA_SECCION_PARED) * (B.d + MEDIA_SECCION_PARED) < 0) {
        const ti = (-MEDIA_SECCION_PARED - A.d) / (B.d - A.d);
        const qi = p.desde.map((v, i) => v + (p.hasta[i] - v) * ti);
        const xi = A.x + (B.x - A.x) * ti;
        const yi = qi[1] - y0;
        if (dentro(xi) && yi > 0.1 && yi < altoEn(Math.min(Math.max(xi, 0), pared.largo)) + 0.01 && Math.min(A.d, B.d) < -MEDIA_SECCION_PARED - 0.02) {
          const ma = medidaAlto(p, catalogo) / 2 + LUZ_MUECA;
          const mv = medidaVista(p, catalogo) / 2 + LUZ_MUECA;
          muecasInterior.push({ desde: Math.max(0, xi - mv), hasta: Math.min(pared.largo, xi + mv), abajo: yi - ma, arriba: yi + ma, mueca: true, pieza: p.id });
        }
      }
      // b) la pieza atraviesa el plano del panel (de adentro hacia afuera): sube el panel hasta taparla y le hace la mueca
      // si sigue afuera (el alero).
      const plano = MEDIA_SECCION_PARED;
      if ((A.d - plano) * (B.d - plano) >= 0) return; // no cruza el plano del panel
      const t = (plano - A.d) / (B.d - A.d);
      const q = p.desde.map((v, i) => v + (p.hasta[i] - v) * t);
      const x = A.x + (B.x - A.x) * t;
      if (!dentro(x)) return;
      const yRel = q[1] - y0;
      const techoDeLaPared = altoEn(Math.min(Math.max(x, 0), pared.largo));
      if (yRel < -0.3 || yRel > techoDeLaPared + 0.6) return; // lejos de la pared en altura
      const mitadAlto = medidaAlto(p, catalogo) / 2;
      const mitadAncho = medidaVista(p, catalogo) / 2;
      // Solo las que llegan hasta el panel: las del techo sobre la pared (suben el panel) y las que salen (mueca).
      const s = q[1] + mitadAlto - (y0 + techoDeLaPared);
      if (s > subir + 1e-6) { subir = s; porQueSube = { id: p.id, tipo: p.tipo }; }
      const saleAfuera = Math.max(A.d, B.d) > plano + 0.02;
      if (saleAfuera) {
        muecas.push({ desde: x - mitadAncho - LUZ_MUECA, hasta: x + mitadAncho + LUZ_MUECA, abajo: yRel - mitadAlto - LUZ_MUECA,
          arriba: yRel + mitadAlto + LUZ_MUECA, mueca: true, pieza: p.id });
      }
    });
    bajar = baja ? Number(Math.max(0, bajar).toFixed(4)) : 0;
    subir = sube ? Number(Math.max(0, subir).toFixed(4)) : 0;
    // v1.186.1 (Leandro, con una foto: "las chapas de las paredes deberían subir hasta la chapa de techo"): en cada punta,
    // hasta el panel del techo (en las paredes de los costados sigue la pendiente). Antes subía parejo hasta la cara de
    // arriba de la pieza más alta de la pared, y entre la solera y la chapa del techo quedaban las vigas a la vista.
    const hastaElTecho = (q, h) => {
      if (!sube || !yDelTecho) return h + subir;
      const yT = yDelTecho(q[0], q[2]);
      return yT === null ? h + subir : Math.max(h + subir, Number((yT - y0).toFixed(4)));
    };
    const [arriba1, arriba2] = [hastaElTecho(a, h1), hastaElTecho(b, h2)];
    // Solo las muecas que caen en el panel (si no sube hasta el techo, las vigas de arriba no lo tocan).
    const enElPanel = muecas.filter((m) => m.arriba > -bajar && m.abajo < Math.max(h1, h2) + subir);
    muecas.length = 0;
    muecas.push(...enElPanel);
    const alTecho = arriba1 > h1 + subir + 1e-4 || arriba2 > h2 + subir + 1e-4;
    // v1.204: lo que cubre la chapa medido en obra ([izquierda, derecha] o un número para las dos puntas).
    const medido = Array.isArray(altoChapa) ? altoChapa : altoChapa > 0 ? [altoChapa, altoChapa] : null;
    if (bajar === 0 && subir === 0 && !alTecho && !medido && muecas.length === 0 && muecasInterior.length === 0) return pared;

    // 2) La pared revestida: las alturas, las esquinas y los huecos (medidos desde la base nueva).
    // v1.204 (Leandro: "tengo el dato certero: adelante necesito cubrir 4,75 m, desde arriba de la correa de techo hasta
    // abajo del borde de piso"): si se cargó lo que cubre la chapa, manda eso (desde donde baja); si no, lo de las piezas.
    const nuevas = medido && medido.every((v) => v > 0) ? medido : [arriba1 + bajar, arriba2 + bajar];
    const base = y0 - bajar;
    const correr = (h) => ({ ...h, abajo: h.abajo + bajar, arriba: h.arriba + bajar });
    const recortar = (h) => ({ ...h, desde: Math.max(0, h.desde), hasta: Math.min(pared.largo, h.hasta), abajo: Math.max(0, h.abajo) });
    const huecos = (pared.huecos ?? []).map(correr).map(recortar);
    // Las muecas van aparte de los huecos: se dibujan recortadas en el panel, pero NO parten las tiras ni descuentan
    // material (en la obra se le hace el corte a la chapa).
    const conMueca = muecas.map(correr).map(recortar);
    const bruta = (pared.largo * (nuevas[0] + nuevas[1])) / 2;
    const agujeros = pared.superficieAberturas ?? 0;
    const [p1, p2] = [pared.esquinas[0], pared.esquinas[1]];
    return {
      ...pared,
      alturasEstructura: pared.alturas, // la altura de la estructura (rigidez)
      esquinasEstructura: pared.esquinas, // v1.121: el revestimiento interior va de piso a techo de la estructura
      huecosEstructura: pared.huecos ?? [],
      muecasInterior, // v1.121: en coordenadas de la estructura (como huecosEstructura)
      alturas: nuevas,
      huecos,
      muecas: conMueca, // v1.120: donde sale una pieza (el alero): { desde, hasta, abajo, arriba, mueca, pieza }
      revestido: { bajar, subir, alTecho, muecas: muecas.length, muecasInterior: muecasInterior.length,
        // v1.200: el desglose del alto de la chapa en cada punta (m): la estructura (eje a eje), lo que baja, lo que sube
        // por una pieza y lo que sube hasta la chapa del techo; y qué piezas lo deciden.
        desglose: [[h1, arriba1, nuevas[0]], [h2, arriba2, nuevas[1]]].map(([h, arriba, total]) => ({
          estructura: Number(h.toFixed(4)), baja: bajar, subePieza: subir, subeTecho: Number(Math.max(0, arriba - h - subir).toFixed(4)),
          total: Number(total.toFixed(4)),
          ...(medido ? { medido: true, segunPiezas: Number((arriba + bajar).toFixed(4)) } : {}), // v1.204
        })),
        porQueBaja: bajar > 0 ? porQueBaja : null, porQueSube: subir > 0 ? porQueSube : null },
      superficieBruta: bruta,
      superficieAberturas: agujeros,
      superficieNeta: Math.max(0, bruta - agujeros),
      esquinas: [
        [p1[0], base, p1[2]],
        [p2[0], base, p2[2]],
        [p2[0], base + nuevas[1], p2[2]],
        [p1[0], base + nuevas[0], p1[2]],
      ],
    };
  });
  return { ...e, paredes };
}

/**
 * v1.186.1: la altura (y) del panel del techo en un punto de la planta (x, z), con el plano de sus 4 esquinas; null si el
 * punto queda fuera del techo (con aleros) o no hay techo.
 */
export function alturaDelPanelDelTecho(esquinas) {
  if (!Array.isArray(esquinas) || esquinas.length < 3) return null;
  const [p0, p1, p2] = esquinas;
  const u = p1.map((v, i) => v - p0[i]);
  const w = p2.map((v, i) => v - p0[i]);
  const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
  if (Math.abs(n[1]) < 1e-9) return null; // un plano vertical no es un techo
  const xs = esquinas.map((q) => q[0]);
  const zs = esquinas.map((q) => q[2]);
  const MARGEN = 0.2; // m: el panel de la pared está un poco afuera del eje
  return (x, z) => {
    if (x < Math.min(...xs) - MARGEN || x > Math.max(...xs) + MARGEN || z < Math.min(...zs) - MARGEN || z > Math.max(...zs) + MARGEN) return null;
    return p0[1] - (n[0] * (x - p0[0]) + n[2] * (z - p0[2])) / n[1];
  };
}
