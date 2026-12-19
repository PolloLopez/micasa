// ==========================================================
// ESCALERA
// ----------------------------------------------------------
// Escalera recta, en L, en U o de 3/4 de vuelta que llega al BORDE
// LIBRE del entrepiso.
// Estructura: zanca central por tramo, apoyos de escalón (ángulos o
// recorte de caño), columnas bajo la zanca y bajo el descanso, y
// escalones de madera.
//
// Cómo se ubica:
//   - `bajaHacia`: pared hacia la que baja el primer tramo (mirando
//     desde arriba). La de enfrente del entrepiso => baja perpendicular
//     al borde; una de los costados => baja paralela al borde.
//   - `posicion`: dónde está el escalón de arriba, medido sobre el borde
//     del entrepiso desde su extremo inicial.
//   - Con descansos (L = 1, U = 2, 3/4 de vuelta = 3): `descansos`
//     dice en qué contrahuella (contando desde abajo) va cada descanso,
//     y `giroHacia` la pared hacia la que baja el segundo tramo. Los
//     giros siguientes siguen en el MISMO sentido (como un caracol),
//     cada uno de 90° y con un descanso plano de ancho x ancho.
//
// Escalones: con la altura total y la contrahuella objetivo se elige la
// cantidad de contrahuellas (n) para que TODAS sean iguales. Hay n - 1
// pisadas: la última "pisada" es el piso del entrepiso.
//
// v1.151: la altura de cada pisada es la de ARRIBA de la madera (el piso
// terminado del escalón). Toda la estructura (apoyos, zancas, marco del
// descanso) va el espesor de la madera más abajo. Antes la madera se
// apoyaba encima y el primer escalón quedaba 5 cm más alto que los demás.
// ==========================================================

import { ALTURA_PISO_2, ALTO_PISO_TERMINADO } from './constantes.js';
import { pieza, haciaAdentro, cruz } from './segmentos.js';

// Espesor desde el eje de la estructura del entrepiso hasta el piso terminado.
export const ESPESOR_PISO_2 = 0.08;
const BAJO_ZANCA = 0.1; // la zanca va 10 cm debajo de la línea de los escalones
const BAJO_APOYO = 0.03; // los apoyos van justo debajo de la madera
const BAJO_DESCANSO = 0.06; // marco del descanso, debajo de la madera
const TOLERANCIA = 0.01;
const SOLAPE_MINIMO = 0.015; // v1.152: lo mínimo que la zanca tiene que tocar la viga de cierre (en alto) para soldarla directo

// Rangos de la regla de comodidad (2 contrahuellas + 1 huella): v1.184.1, de un solo lugar (motor/comodidad.js).
import { BLONDEL, ALZADA_MAXIMA, PISADA_MINIMA, esComoda } from './comodidad.js';
export { BLONDEL };

/** Escalera de ejemplo (la que trae el loft). */
export const ESCALERA_INICIAL = {
  activa: true,
  forma: 'recta', // 'recta' | 'L' | 'U' | '3/4'
  bajaHacia: 'A',
  posicion: 0.6,
  ancho: 0.8,
  huella: 0.27,
  contrahuellaObjetivo: 0.18,
  alturaTotal: 0, // 0 = automática (piso 2 + espesor del piso)
  descansos: [6], // contrahuella (desde abajo) donde va cada descanso; se usan tantos como pida la forma
  giroHacia: 'B',
  tipoApoyo: 'angulos', // 'angulos' | 'cano'
  apoyosPorEscalon: 2,
  largoApoyo: 0.76,
  apoyosIntermedios: 1, // parantes (columnas) bajo la zanca, por tramo
  riostras: false, // cruz de San Andrés entre parantes consecutivos de cada tramo
  columnasDescanso: 1, // 1 central, 2 o 4
  largueros: 1, // v1.157: 1 zanca al centro o 2 largueros a los costados
  peldanos: 'encima', // v1.160: 'encima' de los largueros o 'entre' ellos (con 2 largueros); v1.168: 'soportes' (ver abajo)
  voladoPeldano: 0, // v1.158: cuánto pasa la madera más allá de cada larguero (con 2 largueros)
  grosorPisoAbajo: 0, // v1.157: grosor del piso sobre la estructura, a mano (0 = el de la placa elegida)
  grosorPisoArriba: 0,
  pisoFlotante: 0, // v1.183.1 (Leandro: "agregar 8 mm de piso flotante a futuro"): va encima, en los dos pisos
  espesorPeldano: 0.05, // v1.151: alto (espesor) de la madera del peldaño; 2" = 5 cm
  // v1.169 (Leandro: "si es necesario los primeros se deben doblar", con la foto de una escalera compensada; "lo debo
  // decidir en el plano"): los primeros escalones en abanico, girando 90° hacia una pared de costado (solo recta).
  compensada: { activa: false, escalones: 3, giroHacia: null, angosto: 0.12 },
};

/**
 * v1.151 (Leandro: "necesito sacar el largo total de los largueros teniendo en cuenta que no sé el alto de la madera
 * del peldaño"): los espesores de tablón más comunes, para la tabla "largo de los largueros según la madera".
 */
export const ESPESORES_PELDANO = [
  [0.025, '1"'], [0.038, '1 1/2"'], [0.05, '2"'], [0.063, '2 1/2"'], [0.075, '3"'],
];

/** Cantidad de descansos de cada forma. */
export const DESCANSOS_POR_FORMA = { recta: 0, L: 1, U: 2, '3/4': 3 };

/** Altura de paso libre mínima bajo un tramo que pasa por arriba (2 m). */
export const PASO_LIBRE = 2;

/**
 * Descansos repartidos parejo para una forma (ej. 13 contrahuellas en U => [4, 9]).
 * Cada tramo queda con al menos 2 contrahuellas.
 */
export function repartirDescansos(cantidadDescansos, contrahuellas) {
  const tramos = cantidadDescansos + 1;
  return Array.from({ length: cantidadDescansos }, (_, i) =>
    Math.min(contrahuellas - 2 * (cantidadDescansos - i), Math.max(2 * (i + 1), Math.round((contrahuellas * (i + 1)) / tramos))));
}

/**
 * Altura que tiene que salvar la escalera (v1.28: con la altura del piso 2 elegida).
 * v1.154 (Leandro: "no puedo seleccionar que los escalones midan todos lo mismo, no es funcional si son distintos"):
 * va de PISO TERMINADO a PISO TERMINADO. Los dos pisos tienen el mismo espesor sobre su estructura, así que la altura
 * es la del piso 2. Antes arrancaba en el eje de la estructura de abajo: el primer escalón quedaba ~9 cm más bajo.
 */
export function alturaEscalera(escalera, alturaPiso2 = ALTURA_PISO_2) {
  return escalera.alturaTotal > 0 ? escalera.alturaTotal : (alturaPiso2 ?? ALTURA_PISO_2);
}

/**
 * Cantidad y medida de los escalones.
 * @returns {{ contrahuellas, contrahuella, huella, pisadas, alturaTotal, blondel }}
 */
export function calcularEscalones(escalera, alturaPiso2 = ALTURA_PISO_2) {
  const alturaTotal = alturaEscalera(escalera, alturaPiso2);
  const contrahuellas = Math.max(2, Math.round(alturaTotal / escalera.contrahuellaObjetivo));
  const contrahuella = alturaTotal / contrahuellas;
  return {
    contrahuellas,
    contrahuella,
    huella: escalera.huella,
    pisadas: contrahuellas - 1,
    alturaTotal,
    blondel: 2 * contrahuella + escalera.huella,
  };
}

// ---------------- Vectores en planta (x, z) ----------------

const sumar = (p, d, k) => [p[0] + d[0] * k, p[1] + d[1] * k];
const lateral = (f) => [-f[1], f[0]]; // perpendicular en planta
/** Dirección (en planta) hacia una pared: su normal hacia afuera. */
const dirHacia = (lados, lado) => {
  const adentro = haciaAdentro(lados[lado]);
  return [-adentro[0], -adentro[1]];
};
const esParalela = (a, b) => Math.abs(a[0] * b[1] - a[1] * b[0]) < 1e-9;

/** Borde libre del entrepiso: punto de inicio, dirección y largo. */
export function bordeEntrepiso(entrepiso) {
  return {
    inicio: sumar(entrepiso.origen, entrepiso.v, entrepiso.largoV),
    u: entrepiso.u,
    v: entrepiso.v, // del entrepiso hacia el ambiente
    largo: entrepiso.largoU,
  };
}

/** ¿Baja perpendicular al borde (hacia la pared de enfrente)? */
export function bajaPerpendicular(lados, entrepiso, bajaHacia) {
  return esParalela(dirHacia(lados, bajaHacia), entrepiso.v);
}

// ---------------- Generador ----------------

/**
 * Arma la escalera. Precondición: params validados y entrepiso existente.
 * @returns {{ piezas, escalones, descansos, resumen }}
 */
export function generarEscalera(params, lados, entrepiso, medidas = null) {
  const esc = params.escalera;
  // v1.155: con el catálogo se sabe dónde está cada piso TERMINADO (borde, tirantes apoyados, placa); si no, la
  // aproximación de siempre (9 cm sobre la estructura en los dos).
  const pisoAbajo = medidas?.pisos?.abajo ?? params.elevacion + ALTO_PISO_TERMINADO;
  const alturaAutomatica = medidas?.pisos ? Number((medidas.pisos.arriba - medidas.pisos.abajo).toFixed(4)) : (params.alturaPiso2 ?? ALTURA_PISO_2);
  const datos = calcularEscalones(esc, alturaAutomatica);
  const e = esc.espesorPeldano ?? ESCALERA_INICIAL.espesorPeldano; // v1.151: la madera del peldaño
  const eZanca = esc.largueros === 2 && esc.peldanos === 'entre' ? e / 2 : e; // v1.160: cuánto baja la zanca por la madera
  const { contrahuellas: n, contrahuella: C, huella: h } = datos;
  const y0 = pisoAbajo; // v1.154: arranca sobre el piso terminado de abajo
  const borde = bordeEntrepiso(entrepiso);
  const f1 = dirHacia(lados, esc.bajaHacia);
  const perpendicular = esParalela(f1, borde.v);

  // v1.152 (Leandro: "falta la unión entre la zanca de la escalera y la viga de cierre del entrepiso"): las medidas de
  // la viga de cierre y de la zanca (del catálogo; si no, caños de 8 cm).
  const viga = { ancho: medidas?.viga?.ancho ?? 0.08, alto: medidas?.viga?.alto ?? 0.08 };
  const altoZanca = medidas?.zanca ?? 0.08;
  const anchoZanca = medidas?.anchoZanca ?? altoZanca; // v1.160: lo que ocupa de costado (un 80x40 parado: 4 cm)
  // v1.160: peldaños encima de los largueros (como siempre) o entre ellos (con 2 largueros).
  // v1.168 (Leandro: "los soportes de los peldaños los soldaré sobre el larguero con la profundidad de la pisada; el
  // peldaño apoya sobre todo el lateral"; con fotos de una escalera de 2 largueros de caño y tablones): con 'soportes',
  // cada peldaño apoya en DOS soportes horizontales a lo largo (de la profundidad de la pisada), uno soldado contra la
  // cara de adentro de cada larguero, cruzándolo por el medio. Los largueros van a los costados (como 'entre').
  const soportes = esc.largueros === 2 && esc.peldanos === 'soportes';
  const entre = esc.largueros === 2 && (esc.peldanos === 'entre' || soportes);
  const bajoZanca = entre ? 0 : BAJO_ZANCA;
  const uniones = [];

  // Punto de arriba de la línea central (donde está la última contrahuella).
  // v1.152: bajando perpendicular al borde, la última contrahuella va al ras de la cara de AFUERA de la viga de cierre
  // (antes, en su eje: la zanca se metía 4 cm adentro de la viga). Ahí termina la zanca, con un corte a plomo.
  const arriba = perpendicular
    ? sumar(sumar(borde.inicio, borde.u, esc.posicion), f1, viga.ancho / 2)
    : sumar(sumar(borde.inicio, borde.u, esc.posicion), borde.v, esc.ancho / 2);

  const piezas = [];
  const escalones = [];
  const huellasEnPlanta = []; // rectángulos ocupados (para ver si entra)
  const p3 = (p, y) => [p[0], y, p[1]];
  const grupos = ['escalera'];

  // v1.160: entre los largueros, cada apoyo va de un larguero al otro (el ancho libre).
  const largoApoyo = entre ? esc.ancho : esc.largoApoyo;
  // v1.168: el soporte (ángulo o caño) y dónde apoya el pie del larguero.
  const altoApoyo = medidas?.apoyo?.alto ?? 0.038;
  const anchoApoyo = medidas?.apoyo?.ancho ?? altoApoyo;
  const yEstructuraAbajo = medidas?.pisos?.estructuraAbajo ?? y0 - 0.02;
  const medioColumna = medidas?.medioColumna ?? 0.04;
  let larguero = null; // v1.168: las medidas para cortar y ubicar el larguero (con soportes)
  // v1.169: escalera compensada (solo recta, girando hacia una pared de costado de la bajada).
  const pedida = esc.compensada?.activa && esc.forma === 'recta' ? esc.compensada : null;
  const gCompensada = pedida && LADOS_ESC.includes(pedida.giroHacia) ? dirHacia(lados, pedida.giroHacia) : null;
  const compensada = gCompensada && Math.abs(gCompensada[0] * f1[0] + gCompensada[1] * f1[1]) < 1e-6
    && pedida.escalones >= 2 && pedida.escalones <= datos.contrahuellas - 2
    ? { ...pedida, g: gCompensada, angosto: Math.max(0.05, pedida.angosto ?? 0.12) } : null;
  let infoCompensada = null;
  /** Un tramo: pisadas `desde`..`hasta` (alturas), bajando desde `tope` en dirección `f`. */
  const tramo = (numero, tope, f, desde, hasta) => {
    const w = lateral(f);
    const ultima = hasta; // contrahuella que llega a `tope`
    for (let j = desde; j <= hasta - 1; j++) {
      const distanciaCentro = (ultima - j - 0.5) * h;
      const centro = sumar(tope, f, distanciaCentro);
      const yPisada = y0 + j * C;
      escalones.push({ id: `esc-escalon:${j}`, centro: p3(centro, yPisada), direccion: f, ancho: esc.ancho, huella: h });
      huellasEnPlanta.push({ centro, f, largo: h, ancho: esc.ancho, y: yPisada });
      // v1.168: con soportes, uno a lo largo contra la cara de adentro de cada larguero, de la nariz al fondo de la pisada.
      if (soportes) {
        const adentro = esc.ancho / 2 - anchoApoyo / 2; // el eje del soporte, pegado a la cara de adentro del larguero
        [[-adentro, 0], [adentro, 1]].forEach(([lado, k]) => {
          const y = yPisada - e - altoApoyo / 2; // su cara de arriba, justo debajo de la madera
          piezas.push(pieza(`esc-apoyo:${j}:${k}`, 'apoyo-escalon', grupos,
            p3(sumar(sumar(tope, f, (ultima - j) * h), w, lado), y), p3(sumar(sumar(tope, f, (ultima - j - 1) * h), w, lado), y)));
        });
        continue;
      }
      // Apoyos del escalón: atraviesan el ancho.
      const posiciones = esc.apoyosPorEscalon === 1 ? [0] : esc.apoyosPorEscalon === 2 ? [-h / 4, h / 4] : [-h / 3, 0, h / 3];
      posiciones.forEach((desplazamiento, k) => {
        const c = sumar(centro, f, desplazamiento);
        const y = yPisada - e - BAJO_APOYO; // debajo de la madera
        piezas.push(pieza(`esc-apoyo:${j}:${k}`, 'apoyo-escalon', grupos,
          p3(sumar(c, w, -largoApoyo / 2), y), p3(sumar(c, w, largoApoyo / 2), y)));
      });
    }
    // Zanca central: del pie del tramo a la contrahuella de arriba. v1.151: el espesor de la madera más abajo.
    // El primer tramo apoya en el piso: al bajar su línea, el pie se corre hacia adentro (la zanca queda más corta).
    // Los de arriba apoyan en un descanso, que baja lo mismo: bajan enteros (mismo largo).
    // v1.160: con los peldaños ENTRE los largueros, el larguero va a la altura de la madera (su eje por el medio de
    // ella): ni los 10 cm de abajo ni la madera entera, solo media.
    let corrida = (hasta - desde) * h;
    const yTopeSinMadera = y0 + hasta * C - bajoZanca;
    const yPieSinMadera = y0 + (desde - 1) * C;
    const enElPiso = desde === 1;
    if (enElPiso) corrida -= corrida * eZanca / (yTopeSinMadera - yPieSinMadera);
    let yPie = enElPiso ? y0 : yPieSinMadera - eZanca;
    let yTope = yTopeSinMadera - eZanca;
    // v1.168: con soportes, el eje del larguero pasa por el medio de cada soporte (lo cruza por el medio): sube una alzada
    // por pisada, y arriba de todo (en la cara de la viga) queda media alzada más abajo que el medio del último soporte.
    // Abajo apoya sobre la ESTRUCTURA del piso (el borde o los tirantes, sin la placa): ahí se corta horizontal.
    if (soportes) {
      yTope = y0 + (hasta - 0.5) * C - e - altoApoyo / 2;
      if (enElPiso) {
        yPie = yEstructuraAbajo;
        corrida = ((yTope - yPie) * h) / C;
      } else yPie = yTope - (C / h) * corrida;
      if (enElPiso) larguero = medidasDelLarguero({ corrida, yTope, yPie, C, h, altoZanca, tope, f, lados, medioColumna });
      // v1.169: con compensada, el larguero recto termina donde empiezan los compensados (ahí apoya en su estructura).
      else if (compensada && desde === compensada.escalones + 1) {
        larguero = { ...medidasDelLarguero({ corrida, yTope, yPie, C, h, altoZanca, tope, f, lados, medioColumna }), hastaCompensados: true, pared: null, distanciaPared: null };
      }
    }
    const pie = sumar(tope, f, corrida);
    // v1.157 (Leandro: "poniendo el largo total del larguero se mueve uno solo"): 1 zanca al centro o 2 largueros a
    // los costados (lo que tiene su escalera). Con 2, los dos se arman juntos: cualquier cambio los mueve a los dos.
    // v1.158 (Leandro, con una foto: "esta forma quiero que tengan los escalones"): la madera puede volar más allá de los
    // largueros (voladoPeldano, de cada lado): los largueros van más adentro y el escalón apoya encima.
    // v1.160 (Leandro: "quiero los largueros al lateral de la escalera y los peldaños internos a los largueros"): con los
    // peldaños entre los largueros, los largueros van por afuera del ancho de la escalera (el ancho es el libre entre ellos).
    const separacion = entre ? esc.ancho / 2 + anchoZanca / 2
      : esc.largueros === 2 ? Math.max(0.05, esc.ancho / 2 - (esc.voladoPeldano ?? 0) - altoZanca / 2) : 0;
    const costados = esc.largueros === 2 ? [[-separacion, ''], [separacion, ':2']] : [[0, '']];
    costados.forEach(([corrimiento, sufijo]) => {
      const al = (punto) => sumar(punto, w, corrimiento);
      piezas.push(pieza(`esc-zanca:${numero}${sufijo}`, 'zanca', grupos, p3(al(pie), yPie), p3(al(tope), yTope)));
      // Parantes bajo la zanca, repartidos parejo.
      const parantes = [];
      for (let i = 1; i <= esc.apoyosIntermedios; i++) {
        const t = i / (esc.apoyosIntermedios + 1);
        const punto = al(sumar(pie, f, -corrida * t));
        const y = yPie + (yTope - yPie) * t;
        if (y - y0 > 0.05) {
          piezas.push(pieza(`esc-col-zanca:${numero}:${i}${sufijo}`, 'columna-escalera', grupos, p3(punto, y0), p3(punto, y)));
          parantes.push({ i, abajo: p3(punto, y0 + 0.05), arriba: p3(punto, y - 0.05) });
        }
      }
      // Riostras en cruz entre parantes consecutivos (en el plano de la zanca).
      if (esc.riostras) {
        for (let k = 0; k + 1 < parantes.length; k++) {
          const [a, b] = [parantes[k], parantes[k + 1]];
          piezas.push(...cruz(`esc-riostra:${numero}:${a.i}${sufijo}`, 'riostra', grupos, a.abajo, a.arriba, b.abajo, b.arriba));
        }
      }
    });
    // v1.152: la unión de la zanca de arriba con la viga de cierre (bajando perpendicular al borde): la zanca termina
    // contra la cara de la viga, con corte a plomo, y ahí se suelda. Si su caño casi no la toca en alto (menos de 1,5 cm
    // de soldadura: SOLAPE_MINIMO), se avisa: hace falta un taco o una chapa (no se agrega solo: la zanca se suele correr a mano).
    if (perpendicular && tope === arriba) {
      const subida = yTope - yPie;
      const coseno = corrida / Math.hypot(corrida, subida);
      const medioZanca = altoZanca / 2 / coseno; // medio alto de la zanca, medido a plomo
      const solape = Math.min(yTope + medioZanca, entrepiso.y + viga.alto / 2) - Math.max(yTope - medioZanca, entrepiso.y - viga.alto / 2);
      costados.forEach(([corrimiento]) => uniones.push({ punto: p3(sumar(tope, w, corrimiento), yTope), texto: 'zanca con la viga de cierre', solape: Number(solape.toFixed(3)) }));
    }
    return { pie, corrida };
  };

  /** Descanso nº d: marco perimetral, columnas y piso de madera. */
  const armarDescanso = (d, centro, f, yDescanso) => {
    const w = lateral(f);
    const esquina = (a, b) => sumar(sumar(centro, f, a * esc.ancho / 2), w, b * esc.ancho / 2);
    const esquinas = [esquina(-1, -1), esquina(1, -1), esquina(1, 1), esquina(-1, 1)];
    const yMarco = yDescanso - e - BAJO_DESCANSO; // v1.151: debajo de la madera
    esquinas.forEach((e, i) => {
      piezas.push(pieza(`esc-marco-descanso:${d}:${i}`, 'marco-descanso', grupos, p3(e, yMarco), p3(esquinas[(i + 1) % 4], yMarco)));
    });
    // 1 = al centro; 2 = del lado de afuera (el más alejado del tramo de arriba); 4 = esquinas.
    const columnas = esc.columnasDescanso === 1 ? [centro]
      : esc.columnasDescanso === 2 ? [esquina(1, -1), esquina(1, 1)] : esquinas;
    columnas.forEach((p, i) => piezas.push(pieza(`esc-col-descanso:${d}:${i}`, 'columna-escalera', grupos, p3(p, y0), p3(p, yMarco))));
    huellasEnPlanta.push({ centro, f, largo: esc.ancho, ancho: esc.ancho, y: yDescanso });
    return { numero: d, centro: p3(centro, yDescanso), direccion: f, lado: esc.ancho, superficie: esc.ancho * esc.ancho };
  };

  // Tramos de arriba hacia abajo: tope = descanso más alto, luego los demás.
  const k = DESCANSOS_POR_FORMA[esc.forma];
  const marcas = esc.descansos.slice(0, k); // contrahuellas (desde abajo) de cada descanso, en orden creciente
  const descansos = [];
  if (k > 0) {
    // Sentido del giro: el primero lo define `giroHacia`; los demás giran igual (caracol).
    const f2 = dirHacia(lados, esc.giroHacia);
    const sentido = Math.abs(f2[0] - lateral(f1)[0]) < 1e-9 && Math.abs(f2[1] - lateral(f1)[1]) < 1e-9 ? 1 : -1;
    const girar = (f) => [sentido * lateral(f)[0], sentido * lateral(f)[1]];

    let tope = arriba;
    let f = f1;
    let hasta = n;
    for (let d = k; d >= 1; d--) {
      const m = marcas[d - 1];
      // Tramo d + 1: pisadas m+1 .. hasta-1, baja desde `tope` en dirección f.
      const { pie } = tramo(d + 1, tope, f, m + 1, hasta);
      // Descanso d: cuadrado del ancho de la escalera, a la altura m·C, a continuación del tramo.
      const centro = sumar(pie, f, esc.ancho / 2);
      const yDescanso = y0 + m * C;
      descansos.unshift(armarDescanso(d, centro, f, yDescanso));
      // Gira 90° y el tramo de abajo arranca en el borde del descanso.
      f = girar(f);
      tope = sumar(centro, f, esc.ancho / 2);
      hasta = m;
    }
    tramo(1, tope, f, 1, hasta);
  } else if (compensada) {
    // v1.169: el tramo recto llega hasta el primer compensado; abajo, los compensados en abanico.
    tramo(1, arriba, f1, compensada.escalones + 1, n);
    infoCompensada = escalonesCompensados({ tope: arriba, f: f1, g: compensada.g, n, N: compensada.escalones, h, C, y0,
      ancho: esc.ancho, angosto: compensada.angosto, lados, giro: compensada.giroHacia, medioColumna })
      ?? null;
    if (infoCompensada) escalones.push(...infoCompensada.escalones);
  } else {
    tramo(1, arriba, f1, 1, n);
  }

  return {
    piezas,
    escalones,
    descansos,
    huecoEntrepiso: huecoEnElEntrepiso(huellasEnPlanta, entrepiso), // v1.76
    uniones, // v1.152: dónde se suelda la escalera a la viga de cierre (para "🔥 Soldaduras")
    // v1.160: el ancho de afuera a afuera (con los peldaños entre los largueros, suma los dos largueros).
    resumen: { ...datos, perpendicular, espesorPeldano: e, pisoAbajo, alturaAutomatica, larguero, altoApoyo, /* v1.168 */
      compensada: infoCompensada ? { ...infoCompensada, escalones: undefined } : null, /* v1.169 */
      entra: cuantoSeSale(huellasEnPlanta, infoCompensada?.escalones ?? [], params, medioColumna), /* v1.170 */ anchoTotal: entre ? esc.ancho + 2 * anchoZanca : esc.ancho, avisos: [...avisosEscalera(params, datos, huellasEnPlanta, entrepiso),
      ...[...new Set(uniones.filter((u) => u.solape < SOLAPE_MINIMO).map((u) => `La zanca toca la viga de cierre solo ${Math.max(0, u.solape * 100).toFixed(1).replace('.', ',')} cm `
        + 'de alto: soldale un taco del mismo caño o una chapa entre las dos'))]] }, // v1.160: una vez aunque sean 2 largueros
  };
}

const LADOS_ESC = ['A', 'B', 'C', 'D'];

/**
 * v1.169 (Leandro: "si es necesario los primeros se deben doblar", con la foto de una escalera compensada; "lo debo
 * decidir en el plano"): los N primeros escalones en abanico, girando 90° hacia la pared `giro` (de costado).
 *
 * Cómo se reparten (compensación "por los bordes", la de los herreros):
 *   - del lado de ADENTRO del giro (el de la pared hacia la que dobla) cada escalón tiene `angosto` de ancho, marcado
 *     a lo largo del borde de adentro antes y después de la esquina;
 *   - del lado de AFUERA se reparte parejo todo el borde de afuera (que da la vuelta a la esquina de afuera);
 *   - cada línea de escalón une la marca de adentro con la de afuera.
 * Así, en la línea por donde se camina (el medio) la pisada queda cerca de la del tramo recto.
 * @param tope   punto de arriba de la escalera (en planta, en el eje), f la bajada, g la dirección del giro
 * @returns { escalones: [{ id, centro, direccion, ancho, huella, poligono }], pisadaEnElMedio, afuera, angosto,
 *   pared (hacia la que dobla), distanciaPared (m del primer escalón a esa pared) } o null
 */
export function escalonesCompensados({ tope, f, g, n, N, h, C, y0, ancho, angosto, lados, giro, medioColumna = 0.04 }) {
  const d0 = (n - 1 - N) * h; // de la viga al borde del primer compensado (el de más arriba)
  const P0 = sumar(sumar(tope, f, d0), g, ancho / 2); // borde de adentro (del lado del giro)
  const Q0 = sumar(P0, g, -ancho); // borde de afuera
  const mitad = (N / 2) * angosto;
  const K = sumar(P0, f, mitad); // esquina de adentro
  const Kf = sumar(Q0, f, mitad + ancho); // esquina de afuera
  const largoAfuera = 2 * (mitad + ancho);
  const adentro = (i) => { const t = i * angosto; return t <= mitad ? sumar(P0, f, t) : sumar(K, g, t - mitad); };
  const afuera = (i) => { const t = (i * largoAfuera) / N; return t <= mitad + ancho ? sumar(Q0, f, t) : sumar(Kf, g, t - mitad - ancho); };
  const escalones = [];
  for (let j = 1; j <= N; j++) {
    const i = N - j; // la línea de atrás del escalón j (la de adelante es i + 1)
    const poligono = [adentro(i)];
    if (i * angosto < mitad && (i + 1) * angosto > mitad) poligono.push(K);
    poligono.push(adentro(i + 1), afuera(i + 1));
    const ta = (i * largoAfuera) / N;
    const tb = ((i + 1) * largoAfuera) / N;
    if (ta < mitad + ancho && tb > mitad + ancho) poligono.push(Kf);
    poligono.push(afuera(i));
    const cx = poligono.reduce((a, p) => a + p[0], 0) / poligono.length;
    const cz = poligono.reduce((a, p) => a + p[1], 0) / poligono.length;
    // Hacia dónde baja este escalón: del medio de su línea de atrás al de su línea de adelante.
    const atras = [(adentro(i)[0] + afuera(i)[0]) / 2, (adentro(i)[1] + afuera(i)[1]) / 2];
    const adelante = [(adentro(i + 1)[0] + afuera(i + 1)[0]) / 2, (adentro(i + 1)[1] + afuera(i + 1)[1]) / 2];
    const largo = Math.hypot(adelante[0] - atras[0], adelante[1] - atras[1]) || h;
    escalones.push({ id: `esc-escalon:${j}`, centro: [cx, y0 + j * C, cz], direccion: [(adelante[0] - atras[0]) / largo, (adelante[1] - atras[1]) / largo],
      ancho, huella: largo, poligono, compensado: true });
  }
  // La pared hacia la que dobla: distancia del borde del primer escalón (P_N–Q_N) a su cara de adentro.
  const l = lados[giro];
  const borde = [adentro(N), afuera(N)];
  const distancias = borde.map((p) => Math.abs((p[0] - l.p1[0]) * l.direccion[1] - (p[1] - l.p1[1]) * l.direccion[0]) - medioColumna);
  const r = (v) => Number(v.toFixed(3));
  return { escalones, pisadaEnElMedio: r((angosto + largoAfuera / N) / 2), afuera: r(largoAfuera / N), angosto: r(angosto),
    pared: giro, distanciaPared: r(Math.min(...distancias)), cantidad: N };
}

/**
 * v1.168 (Leandro: "yo debo ingresar el espesor de la madera, la altura de alzada y la pisada; el sistema calcula el
 * largo del larguero (desde la estructura del piso) y dónde inicia el larguero", "desde una pared"): las medidas de
 * obra del larguero con soportes. Arriba termina con corte a plomo contra la cara de la viga de cierre; abajo se corta
 * horizontal y apoya sobre la estructura del piso. Como es inclinado, la cara de arriba es más larga que la de abajo.
 * @returns { angulo (°), largoEje, largoArriba (punta larga), largoAbajo, corrida (m en planta, por el eje), puntaEnPlanta
 *   (m en planta de la viga a donde la cara de arriba toca el piso), pared (lado al que va), distanciaPared (m de la
 *   punta a la cara de adentro de esa pared: negativo = no entra) }
 */
export function medidasDelLarguero({ corrida, yTope, yPie, C, h, altoZanca, tope, f, lados, medioColumna = 0.04 }) {
  const coseno = h / Math.hypot(h, C);
  const medioAPlomo = altoZanca / 2 / coseno; // medio alto del caño, medido en vertical
  const porMetro = h / C; // m en planta por cada m que baja
  const puntaArriba = corrida + medioAPlomo * porMetro; // la cara de arriba toca el piso más lejos
  const puntaAbajo = Math.max(0, corrida - medioAPlomo * porMetro);
  // La pared hacia la que baja: la de normal (hacia afuera) en la dirección f.
  const pared = Object.keys(lados).find((l) => { const d = dirHacia(lados, l); return Math.abs(d[0] - f[0]) < 1e-6 && Math.abs(d[1] - f[1]) < 1e-6; }) ?? null;
  let distanciaPared = null;
  if (pared) {
    const punta = sumar(tope, f, puntaArriba);
    const l = lados[pared];
    // Distancia del punto a la línea de la pared (su eje), menos media columna: hasta la cara de adentro.
    const dist = Math.abs((punta[0] - l.p1[0]) * l.direccion[1] - (punta[1] - l.p1[1]) * l.direccion[0]);
    const delLadoDeAdentro = ((punta[0] - l.p1[0]) * f[0] + (punta[1] - l.p1[1]) * f[1]) < 0;
    distanciaPared = (delLadoDeAdentro ? dist : -dist) - medioColumna;
  }
  const r = (v) => Number(v.toFixed(3));
  return { angulo: Number((Math.atan2(C, h) * 180 / Math.PI).toFixed(1)), largoEje: r(Math.hypot(corrida, yTope - yPie)),
    largoArriba: r(puntaArriba / coseno), largoAbajo: r(puntaAbajo / coseno), corrida: r(corrida), puntaEnPlanta: r(puntaArriba),
    pared, distanciaPared: distanciaPared === null ? null : r(distanciaPared) };
}

/**
 * v1.76: el hueco que hay que dejar en el piso 2 cuando la escalera sube por adentro del entrepiso (pendiente:
 * "el OSB del entrepiso no descuenta el hueco de la escalera"). Son las pisadas y descansos que quedan debajo del
 * entrepiso sin el paso libre de 2 m: por ahí pasa la cabeza, así que ese pedazo de piso no va.
 * @returns {{ m2: number, cajas: {x1,x2,z1,z2}[] }}  m² del hueco (lo que se descuenta) y sus rectángulos en planta
 */
export function huecoEnElEntrepiso(rectangulos, entrepiso) {
  const esquinas = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([a, b]) => sumar(sumar(entrepiso.origen, entrepiso.u, a * entrepiso.largoU), entrepiso.v, b * entrepiso.largoV));
  const piso2 = { x1: Math.min(...esquinas.map((p) => p[0])), x2: Math.max(...esquinas.map((p) => p[0])),
    z1: Math.min(...esquinas.map((p) => p[1])), z2: Math.max(...esquinas.map((p) => p[1])) };
  const cajas = rectangulos.filter((r) => entrepiso.y - r.y < PASO_LIBRE - 1e-9).map((r) => {
    const c = cajaEnPlanta(r);
    return { x1: Math.max(c.x1, piso2.x1), x2: Math.min(c.x2, piso2.x2), z1: Math.max(c.z1, piso2.z1), z2: Math.min(c.z2, piso2.z2) };
  }).filter((c) => c.x2 - c.x1 > TOLERANCIA && c.z2 - c.z1 > TOLERANCIA);
  // Los tramos no se pisan entre sí en planta (si pasa, ya avisa el paso libre): se suman.
  const m2 = cajas.reduce((a, c) => a + (c.x2 - c.x1) * (c.z2 - c.z1), 0);
  return { m2: Math.round(m2 * 10000) / 10000, cajas };
}

// ---------------- Avisos (no bloquean: informan) ----------------

/** Esquinas de un rectángulo en planta (centro, dirección f, largo sobre f, ancho). */
function esquinasRect({ centro, f, largo, ancho }) {
  const w = lateral(f);
  return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => sumar(sumar(centro, f, a * largo / 2), w, b * ancho / 2));
}

/**
 * v1.170 (Leandro: "si no entra, la misma app me avisa que no entra y pregunta cuántos dobleces le quiero dar"):
 * cuánto se pasa la escalera (escalones, descansos y compensados) de la cara de adentro de las paredes, y de cuál.
 * @returns { entra, falta (m, 0 si entra), pared ('A'…'D' o null) }
 */
export function cuantoSeSale(rectangulos, compensados, params, medioColumna = 0.04) {
  const x = params.largo / 2 - medioColumna;
  const z = params.ancho / 2 - medioColumna;
  const puntos = [...rectangulos.flatMap(esquinasRect), ...compensados.flatMap((s) => s.poligono ?? [])];
  let falta = 0;
  let pared = null;
  puntos.forEach(([px, pz]) => {
    // A: z+ · B: x+ · C: z− · D: x−
    [[pz - z, 'A'], [px - x, 'B'], [-pz - z, 'C'], [-px - x, 'D']].forEach(([se, lado]) => { if (se > falta) { falta = se; pared = lado; } });
  });
  // Hasta 2 cm se toma como que entra (el revestimiento, una medida redondeada): si no, todo "se pasa 1 cm".
  const MARGEN = 0.02;
  return { entra: falta <= MARGEN, falta: Number(falta.toFixed(3)), pared: falta > MARGEN ? pared : null };
}

/** Caja en planta (x, z) de un rectángulo. Los tramos siempre van paralelos a las paredes. */
function cajaEnPlanta(rect) {
  const esquinas = esquinasRect(rect);
  const xs = esquinas.map((p) => p[0]);
  const zs = esquinas.map((p) => p[1]);
  return { x1: Math.min(...xs), x2: Math.max(...xs), z1: Math.min(...zs), z2: Math.max(...zs) };
}

/**
 * Menor altura libre entre una pisada (o descanso) y otra que le pasa por
 * arriba en planta. null si ninguna se superpone.
 */
export function pasoLibreMinimo(rectangulos) {
  const cajas = rectangulos.map((r) => ({ ...cajaEnPlanta(r), y: r.y }));
  const seSuperponen = (a, b) =>
    a.x1 < b.x2 - TOLERANCIA && b.x1 < a.x2 - TOLERANCIA && a.z1 < b.z2 - TOLERANCIA && b.z1 < a.z2 - TOLERANCIA;
  let menor = null;
  cajas.forEach((a, i) => cajas.forEach((b, j) => {
    if (i === j || b.y <= a.y || !seSuperponen(a, b)) return;
    const paso = b.y - a.y;
    if (menor === null || paso < menor) menor = paso;
  }));
  return menor;
}

function avisosEscalera(params, datos, rectangulos, entrepiso) {
  const avisos = [];
  const { blondel, contrahuella, huella } = datos;
  if (blondel < BLONDEL.min - 1e-9 || blondel > BLONDEL.max + 1e-9) {
    avisos.push(`Regla de comodidad: 2 contrahuellas + huella = ${(blondel * 100).toFixed(1)} cm (lo cómodo es entre 60 y 65 cm).`);
  }
  // v1.184.1 (auditoría, punto 4): los mismos límites que la regla de comodidad (motor/comodidad.js), no otros.
  if (contrahuella > ALZADA_MAXIMA + 1e-9) avisos.push(`Contrahuella alta: ${(contrahuella * 100).toFixed(1)} cm (más de ${ALZADA_MAXIMA * 100} cm cansa).`);
  if (huella < PISADA_MINIMA - 1e-9) avisos.push(`Huella corta: ${(huella * 100).toFixed(0)} cm (menos de ${PISADA_MINIMA * 100} cm no entra bien el pie).`);

  const x = params.largo / 2;
  const z = params.ancho / 2;
  const puntos = rectangulos.flatMap(esquinasRect);
  if (puntos.some(([px, pz]) => Math.abs(px) > x + TOLERANCIA || Math.abs(pz) > z + TOLERANCIA)) {
    avisos.push('La escalera se sale de la planta: corré la posición, cambiá hacia dónde baja o usá forma en L.');
  }
  // Paso libre bajo el entrepiso: una pisada o descanso que queda debajo del entrepiso
  // (pasa en U o 3/4 de vuelta) necesita 2 m hasta la estructura del piso 2.
  const { origen, u, v, largoU, largoV } = entrepiso;
  const adentroDelEntrepiso = ([px, pz]) => {
    const dx = px - origen[0];
    const dz = pz - origen[1];
    const a = dx * u[0] + dz * u[1];
    const b = dx * v[0] + dz * v[1];
    return a > TOLERANCIA && a < largoU - TOLERANCIA && b > TOLERANCIA && b < largoV - TOLERANCIA;
  };
  const debajo = rectangulos.filter((r) => esquinasRect(r).some(adentroDelEntrepiso));
  if (debajo.length > 0) {
    const paso = entrepiso.y - Math.max(...debajo.map((r) => r.y));
    if (paso < PASO_LIBRE - 1e-9) {
      avisos.push(`Paso libre bajo el entrepiso de ${Math.max(paso, 0).toFixed(2)} m (lo mínimo es ${PASO_LIBRE.toFixed(2)} m): `
        + 'cambiá hacia dónde baja, dónde van los descansos o usá otra forma.');
    }
  }
  // Paso libre entre tramos: en U o 3/4 un tramo de abajo puede pasar por debajo de uno de arriba.
  const menorPaso = pasoLibreMinimo(rectangulos);
  if (menorPaso !== null && menorPaso < PASO_LIBRE - 1e-9) {
    avisos.push(`Paso libre de ${menorPaso.toFixed(2)} m: un tramo pasa por debajo de otro (lo mínimo es ${PASO_LIBRE.toFixed(2)} m). Cambiá dónde van los descansos o el ancho.`);
  }
  return avisos;
}

/**
 * v1.151: el largo de cada larguero (zanca) según el espesor de la madera del peldaño, para decidir sin saberlo.
 * Un larguero que arranca en el piso se acorta al bajar (su pie se corre hacia adentro): cada cm de madera le saca
 * 1 / seno(pendiente) cm. Uno que apoya en un descanso baja entero: no cambia.
 * @param zancas las piezas de zanca de la obra (las de la app y las agregadas a mano), ya armadas con `espesorActual`
 * @param y0 el piso de la obra (donde arranca la escalera)
 * @returns [{ espesor, nombre, largos: [m por zanca], total, angulo (° contra el piso) }]
 */
export function largoDeLargueros(zancas, espesorActual, y0, espesores = ESPESORES_PELDANO, factor = 1) {
  const datos = zancas.map((z) => {
    // Si se cargó la medida real (la que se midió en la obra), la tabla igual muestra la del CÁLCULO (largoPlano).
    const L = z.medidaReal && z.largoPlano > 0 ? z.largoPlano : Math.hypot(...z.hasta.map((v, i) => v - z.desde[i]));
    const dy = Math.abs(z.hasta[1] - z.desde[1]);
    const enElPiso = Math.min(z.desde[1], z.hasta[1]) <= y0 + 0.03;
    return { L, seno: dy / L, enElPiso, angulo: Math.round((Math.asin(dy / L) * 180) / Math.PI) };
  });
  // Un larguero agregado a mano (el segundo de un tramo, por ejemplo) no se mueve con la madera: si va paralelo a uno
  // de la app y casi del mismo largo, es "otro igual" y lleva su mismo largo.
  const esDeLaApp = (z) => !String(z.id).startsWith('agr:');
  const direccion = (z) => { const d = z.hasta.map((v, i) => v - z.desde[i]); const L = Math.hypot(...d); return d.map((v) => v / L); };
  datos.forEach((d, i) => {
    const z = zancas[i];
    if (esDeLaApp(z)) return;
    const u = direccion(z);
    const j = zancas.findIndex((o, k) => k !== i && esDeLaApp(o) && Math.abs(direccion(o).reduce((a, v, n) => a + v * u[n], 0)) > 0.99
      && Math.abs(datos[k].L - d.L) < 0.3);
    if (j >= 0) Object.assign(d, datos[j], { igualA: j });
  });
  const r3 = (v) => Math.round(v * 1000) / 1000;
  return espesores.map(([espesor, nombre]) => {
    // factor: cuánto baja el larguero por cm de madera (1; con los peldaños entre los largueros, 1/2).
    const largos = datos.map((d) => r3(d.enElPiso && d.seno > 0 ? d.L + (factor * (espesorActual - espesor)) / d.seno : d.L));
    return { espesor, nombre, largos, igualA: datos.map((d) => d.igualA ?? null), total: r3(largos.reduce((a, v) => a + v, 0)), angulo: datos[0]?.angulo ?? 0 };
  });
}

/**
 * v1.152 (Leandro: "quiero saber, ingresando la base de la escalera con la distancia al exterior del borde de piso,
 * que me dé el largo de los largueros y cómo cambia la medida de pisada y alzada").
 *
 * La BASE es lo que ocupa la escalera en el piso: del arranque (la primera contrahuella) hasta la cara de afuera del
 * borde del piso 2, donde llega la última. Con n contrahuellas hay n - 1 pisadas en esa base, así que:
 *   alzada  = altura total / n        pisada = base / (n - 1)
 * Se muestran las cantidades de contrahuellas cercanas a la objetivo, cada una con su pisada, la regla de comodidad
 * (2 alzadas + 1 pisada, entre 60 y 65 cm) y el largo de un larguero (zanca) con esa madera.
 * @returns [{ contrahuellas, alzada, pisada, blondel, comoda, larguero, angulo, recomendada }]
 */
export function escaleraPorBase(base, alturaTotal, contrahuellaObjetivo = 0.18, espesorPeldano = 0.05, entre = false) {
  const bajo = entre ? 0 : BAJO_ZANCA; // v1.160: peldaños entre los largueros
  const eZ = entre ? espesorPeldano / 2 : espesorPeldano;
  if (!(base > 0) || !(alturaTotal > 0)) return [];
  const centro = Math.max(2, Math.round(alturaTotal / contrahuellaObjetivo));
  const opciones = [];
  for (let n = Math.max(2, centro - 2); n <= centro + 2; n++) {
    const alzada = alturaTotal / n;
    const pisada = base / (n - 1);
    const blondel = 2 * alzada + pisada;
    // El larguero, igual que en generarEscalera: termina 10 cm debajo de la línea de las pisadas y baja la madera.
    const subidaSinMadera = n * alzada - bajo;
    const corrida = base * (1 - eZ / subidaSinMadera);
    const subida = subidaSinMadera - eZ;
    const larguero = Math.hypot(corrida, subida);
    opciones.push({
      contrahuellas: n, alzada, pisada, blondel, larguero,
      comoda: esComoda(alzada, pisada), // v1.184.1: la misma regla en todos lados
      angulo: Math.round((Math.atan2(subida, corrida) * 180) / Math.PI),
    });
  }
  // La recomendada: la cómoda más cerca de 63 cm (el medio de la regla); si ninguna es cómoda, la más cerca igual.
  const mejor = [...opciones].sort((a, b) => (b.comoda - a.comoda) || Math.abs(a.blondel - 0.63) - Math.abs(b.blondel - 0.63))[0];
  return opciones.map((o) => ({ ...o, recomendada: o === mejor }));
}

/**
 * v1.157 (Leandro: "poniendo el largo total del larguero…"): la BASE que da un larguero de ese largo, para una altura
 * (de piso terminado a piso terminado) y una madera. Es la cuenta de generarEscalera al revés: el larguero sube la
 * altura menos 10 cm (va debajo de los escalones) menos la madera, y su corrida es el resto (Pitágoras).
 * @returns m de base, o null si el larguero es más corto que lo que tiene que subir
 */
export function baseParaLarguero(largo, alturaTotal, espesorPeldano = 0.05, entre = false) {
  const eZ = entre ? espesorPeldano / 2 : espesorPeldano; // v1.160: peldaños entre los largueros
  const subidaSinMadera = alturaTotal - (entre ? 0 : BAJO_ZANCA);
  const subida = subidaSinMadera - eZ;
  if (!(largo > subida) || !(subidaSinMadera > eZ)) return null;
  const corrida = Math.sqrt(largo * largo - subida * subida);
  return corrida / (1 - eZ / subidaSinMadera);
}
