// ==========================================================
// GENERADOR DE ESTRUCTURA
// ----------------------------------------------------------
// Fuente ÚNICA de verdad: a partir de los parámetros arma todas las
// piezas con su largo y su posición en el espacio.
//   - El presupuesto usa los LARGOS.
//   - El visor 3D usa las POSICIONES.
// Como los dos leen la misma lista, lo que se ve es lo que se cotiza.
//
// Cada pieza es un "segmento" con:
//   id      identificador estable (sale del tipo y la posición, en cm).
//           Sirve para eliminar piezas a mano (params.piezasEliminadas)
//           y para editarlas (params.piezasEditadas, ver edicionPiezas.js).
//   tipo    'columna', 'solera', 'horizontal', 'dintel', ...
//   grupos  a qué panel pertenece: 'A'..'D' (paredes), 'techo', 'piso',
//           'piso2' o 'interior'. Ocultar un panel oculta sus piezas.
//   desde, hasta, largo
// Coordenadas y nombres de lados: ver motor/geometria.js.
// ==========================================================

import { conParedesAMano } from './paredesAMano.js'; // v1.164
import { planosDeParedes, conParedDondeEsta } from './gruposDeObra.js'; // v1.169
import { materialesDeDurlock, completarDurlock } from './durlock.js';
import { cuentasDeObraCivil, completarObraCivil } from './obraCivil.js';
import { ALTURA_PISO_2, LADOS } from './constantes.js';
import {
  geometriaLados, alturaEn, alturasPared, puntoSobreLado, luzTecho, ladoOpuesto, tramoEntrepiso,
} from './geometria.js';
import { inicioAbertura } from './validacion.js';
import { CAMPOS_CON_CANTIDAD, cantidadDe, separacionDe } from './cantidades.js';
import { cm, pieza, haciaAdentro, cruz } from './segmentos.js';
import { generarEscalera } from './escalera.js';
import { generarGrada } from './grada.js';
import { generarMontaje } from './montaje.js';
import { aplicarEdicion } from './edicionPiezas.js';
import { piezasDeAgregadas, INSUMO_DE_TIPO } from './piezasAgregadas.js';
import { correasAlPlano } from './correasSobreVigas.js'; // v1.180
import { piezasDeJabalcones } from './jabalcones.js';
import { generarMesadas } from './interiores.js';
import { generarTabiques } from './tabiques.js';
import { pisoTerminado, estructuraDePiso, conPisos } from './pisos.js'; // v1.184
import { puntaQueSeMueve, conLaMedida } from './medidaReal.js'; // v1.184.2
import { aplicarUniones, completarUniones, medidaAlto, medidaVista } from './uniones.js';
import { aplicarPuntasAgregadas } from './puntasAgregadas.js';
import { tornillosDeChapa } from './tornillosDeChapa.js'; // v1.186.2
import { vigasExtra, MEDIO_C_ENFRENTADO } from './vigasExtra.js'; // v1.186.3
import { completarPaneles } from './panelesAtornillados.js';
import { cortesDeAgregadas, partirSiHace } from './crucesAgregadas.js';
import { generarSostenes } from './sostenes.js';
import { apoyarPanelDelTecho } from './asomanDelRevestimiento.js';
import { revestirParedes } from './revestimientoParedes.js';
import { refuerzosAutomaticos, jabalconesSobreFajas } from './refuerzosPorPlanta.js'; // v1.124; v1.130
import { generarJabalconesColumna } from './jabalconesColumna.js'; // v1.135
import { medidasJabalcon } from './jabalcones.js'; // v1.135
import { seSuperponen, esDiagonalOJabalcon } from './jabalconesRepetidos.js'; // v1.135
import { completarEjes, marcasDelModulo, lineasCada, subdividir, unirPilotines } from './ejes.js';

const EPSILON = 0.01; // 1 cm: margen para no duplicar piezas en bordes
const LARGO_MINIMO = 0.05; // piezas más cortas que 5 cm no se fabrican
const MARGEN_JAMBA = 0.1; // jamba a menos de 10 cm de una columna => la columna hace de jamba
const MARGEN_VANO = MARGEN_JAMBA; // columna más adentro del vano que eso => se corta (si no, hace de jamba)

/** Nombre legible de cada tipo de pieza (para la UI). */
export const NOMBRE_TIPO_PIEZA = {
  columna: 'Columna',
  'marco-piso': 'Borde de piso', // v1.28: antes "Marco de piso" (mismo renglón que Bordes de piso)
  solera: 'Solera superior',
  'marco-piso2': 'Borde de piso 2',
  'viga-cierre': 'Viga de cierre del entrepiso',
  'viga-apoyo': 'Viga de apoyo del entrepiso', // v1.28: sobre la fila de columnas del medio
  'columna-entrepiso': 'Columna del entrepiso', // v1.28
  piso: 'Estructura de piso',
  piso2: 'Estructura de piso 2',
  'transv-piso': 'Transversal de piso',
  'transv-piso2': 'Transversal de piso 2',
  horizontal: 'Horizontal (faja)',
  'viga-techo': 'Viga de techo',
  'correa-techo': 'Correa de techo',
  'borde-techo': 'Borde de techo',
  dintel: 'Dintel',
  jamba: 'Jamba',
  alfeizar: 'Travesaño de antepecho',
  travesano: 'Travesaño de abertura', // v1.28: de la abertura a la columna, arriba y abajo
  montante: 'Montante',
  sosten: 'Sostén vertical', // v1.117: debajo de una faja
  'montante-dintel': 'Montante de dintel',
  'montante-antepecho': 'Montante de antepecho',
  zanca: 'Zanca de escalera',
  'marco-descanso': 'Marco del descanso',
  'apoyo-escalon': 'Apoyo de escalón',
  'tope-escalera': 'Tope de escalera (ángulo)', // v1.183
  'columna-escalera': 'Parante de escalera',
  riostra: 'Riostra',
  jabalcon: 'Jabalcón', // v1.103
  diagonal: 'Diagonal', // v1.105: de lo alto de una columna al piso
  'grada-zanca': 'Zanca de grada',
  'grada-apoyo': 'Apoyo de fila',
  'grada-parante': 'Parante de grada',
  'grada-viga': 'Viga longitudinal',
  'mont-pata': 'Pata',
  'mont-marco': 'Marco',
  'mont-travesano': 'Travesaño',
};

// ---------------- Utilidades ----------------

/** Distancia de un punto (x, z) a lo largo de una pared, desde su esquina izquierda. */
function distanciaSobreLado(geo, x, z) {
  return (x - geo.p1[0]) * geo.direccion[0] + (z - geo.p1[1]) * geo.direccion[1];
}

/** true si el punto (x, z) está sobre la línea de esa pared (entre sus esquinas). */
function estaSobreLado(geo, x, z) {
  const d = distanciaSobreLado(geo, x, z);
  const [px, pz] = puntoSobreLado(geo, d);
  return Math.hypot(px - x, pz - z) < 1e-6 && d > -1e-6 && d < geo.largo + 1e-6;
}

/** Posiciones repartidas parejo de 0 a `largo`, con separación máxima `separacion`. */
function repartir(largo, separacion) {
  const tramos = Math.max(1, Math.ceil(largo / separacion - EPSILON));
  return Array.from({ length: tramos + 1 }, (_, i) => (largo * i) / tramos);
}

// Por medida o por cantidad (v1.27): ver cantidades.js.

/** Posiciones interiores cada `separacion` (sin los extremos 0 y `largo`). */
function interiores(largo, separacion) {
  const posiciones = [];
  for (let i = 1; i * separacion < largo - EPSILON; i++) posiciones.push(i * separacion);
  return posiciones;
}

/** Tramo [inicio, fin] (sobre la pared) y alturas del vano de una abertura. */
function vano(abertura, params) {
  const inicio = inicioAbertura(abertura, params);
  return {
    inicio,
    fin: inicio + abertura.ancho,
    abajo: abertura.alturaAntepecho,
    arriba: abertura.alturaAntepecho + abertura.alto,
  };
}

// ---------------- Fundación ----------------

function generarPilotines({ largo, ancho, filasPilotines, pilotinesPorFila }) {
  const pilotines = [];
  for (let i = 0; i < filasPilotines; i++) {
    for (let j = 0; j < pilotinesPorFila; j++) {
      pilotines.push({
        x: -largo / 2 + (largo / (filasPilotines - 1)) * i,
        z: -ancho / 2 + (ancho / (pilotinesPorFila - 1)) * j,
      });
    }
  }
  return pilotines;
}

/**
 * v1.36: pilotines según los ejes: en los cruces del módulo, o la grilla de siempre más uno bajo cada columna.
 */
function pilotinesDeLaObra(params, posiciones) {
  const ejes = completarEjes(params.ejes);
  if (ejes.modulo > 0 && ejes.pilotinesModulo !== 'grilla') {
    const paso = ejes.pilotinesModulo === 'cada2' ? 2 : 1;
    const xs = lineasCada(params.largo, ejes.modulo, paso);
    const zs = lineasCada(params.ancho, ejes.modulo, paso);
    return xs.flatMap((x) => zs.map((z) => ({ x: x - params.largo / 2, z: z - params.ancho / 2 })));
  }
  const grilla = generarPilotines(params);
  return ejes.pilotinesBajoColumnas ? unirPilotines(grilla, posiciones) : grilla;
}

// ---------------- Columnas ----------------

/**
 * Posiciones de columnas: las de cada pared según su separación, más las
 * del borde libre del entrepiso. Una esquina compartida es UNA columna.
 * Cada posición sabe sobre qué paredes está (lados).
 */
/**
 * v1.36: dónde caen las líneas del módulo sobre un tramo que arranca en `origen` ([x, z]) y avanza en
 * `direccion` (un eje: ±x o ±z). Distancias desde el origen, con las puntas 0 y `largo` incluidas.
 */
function marcasEnTramo(params, origen, direccion, largo) {
  const { modulo } = completarEjes(params.ejes);
  const eje = Math.abs(direccion[0]) > 0.5 ? 0 : 1;
  const total = eje === 0 ? params.largo : params.ancho;
  const marcas = marcasDelModulo(origen[eje], Math.sign(direccion[eje]), largo, -total / 2, total, modulo);
  return [...new Set([0, ...marcas, largo].map((d) => Number(d.toFixed(4))))].sort((a, b) => a - b);
}

function posicionesDeColumnas(params, lados) {
  const porPosicion = new Map();
  const agregar = (x, z) => {
    const clave = `${cm(x)},${cm(z)}`;
    if (porPosicion.has(clave)) return;
    const sobre = LADOS.filter((l) => estaSobreLado(lados[l], x, z));
    porPosicion.set(clave, { x, z, clave, lados: sobre });
  };

  LADOS.forEach((lado) => {
    const geo = lados[lado];
    // v1.36: con modulación, las columnas van en las líneas de la grilla (alineadas con la pared de enfrente).
    const conModulo = completarEjes(params.ejes).modulo > 0;
    const posiciones = conModulo
      ? marcasEnTramo(params, geo.p1, geo.direccion, geo.largo)
      : repartir(geo.largo, separacionDe(params, `paredes.${lado}.separacionVerticales`, geo.largo));
    posiciones.forEach((d) => agregar(...puntoSobreLado(geo, d)));
  });

  // Borde libre del entrepiso: columnas en las puntas de cada borde libre y,
  // si se pide, intermedias cada `separacionColumnasEntrepiso` (0 = solo puntas).
  // Si un borde libre termina contra una pared, la columna de esa punta queda
  // sobre la pared (ahí apoya la viga de cierre).
  const rect = rectanguloEntrepiso(params, lados);
  if (rect) {
    bordesEntrepiso(rect, lados).filter((b) => b.libre).forEach(({ a, b }) => {
      const largo = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const separacion = separacionDe(params, 'separacionColumnasEntrepiso', largo); // v1.27: o por cantidad, en cada borde
      const puntos = separacion > 0 ? repartir(largo, separacion) : [0, largo];
      puntos.forEach((d) => agregar(a[0] + ((b[0] - a[0]) * d) / largo, a[1] + ((b[1] - a[1]) * d) / largo));
    });
    // v1.28: fila de columnas en el medio del entrepiso (a media profundidad, paralela a la pared donde
    // apoya), con la misma separación. Sirve aunque el entrepiso no tenga borde libre.
    const fila = filaDelMedio(rect);
    if (params.filaColumnasEntrepiso === true) {
      const separacion = separacionDe(params, 'separacionColumnasEntrepiso', fila.largo);
      const puntos = separacion > 0 ? repartir(fila.largo, separacion) : [0, fila.largo];
      puntos.forEach((d) => agregar(...fila.punto(d)));
    }
  }
  return [...porPosicion.values()];
}

/**
 * Columnas como piezas verticales. Si una columna cae DENTRO del vano de
 * una abertura, se corta: queda el tramo de abajo (hasta el antepecho) y
 * el de arriba (desde el dintel). Las jambas y el dintel toman su lugar.
 */
function generarColumnas(params, lados, posiciones, aberturas) {
  const y0 = params.elevacion;
  const columnas = [];
  posiciones.forEach(({ x, z, clave, lados: sobre }) => {
    // v1.28: las que no están en una pared son del entrepiso: renglón propio y, si se pide, solo hasta el piso 2.
    const delEntrepiso = sobre.length === 0;
    const hastaPiso2 = delEntrepiso && params.columnasEntrepisoHastaPiso2 === true && params.anchoEntrepiso > 0;
    const alto = hastaPiso2 ? (params.alturaPiso2 ?? ALTURA_PISO_2) : alturaEn(x, z, params);
    const grupos = sobre.length > 0 ? sobre : ['interior'];
    const tipo = delEntrepiso ? 'columna-entrepiso' : 'columna';
    const base = { x, z };
    const vanoQueLaCorta = aberturas
      .filter((op) => sobre.includes(op.lado))
      .map((op) => ({ op, v: vano(op, params), d: distanciaSobreLado(lados[op.lado], x, z) }))
      .find(({ v, d }) => d > v.inicio + MARGEN_VANO && d < v.fin - MARGEN_VANO);

    if (!vanoQueLaCorta) {
      columnas.push({ ...pieza(`col:${clave}`, tipo, grupos, [x, y0, z], [x, y0 + alto, z]), ...base });
      return;
    }
    const { v } = vanoQueLaCorta;
    if (v.abajo > LARGO_MINIMO) {
      columnas.push({ ...pieza(`col:${clave}:abajo`, 'columna', grupos, [x, y0, z], [x, y0 + v.abajo, z]), ...base });
    }
    if (alto - v.arriba > LARGO_MINIMO) {
      columnas.push({ ...pieza(`col:${clave}:arriba`, 'columna', grupos, [x, y0 + v.arriba, z], [x, y0 + alto, z]), ...base });
    }
  });
  return columnas;
}

// ---------------- Refuerzos de aberturas ----------------

/**
 * Refuerzos del vano de cada abertura (van con el perfil de columnas):
 *   - dintel arriba y alféizar abajo (si no arranca del piso);
 *   - jambas a cada lado, de piso a solera (v1.17), SALVO que ya haya
 *     una columna ahí (a menos de 10 cm): la columna hace de jamba.
 */
function generarRefuerzos(params, lados, posiciones, aberturas) {
  const y0 = params.elevacion;
  const piezas = [];
  aberturas.forEach((op) => {
    const geo = lados[op.lado];
    const v = vano(op, params);
    const punto = (d, h) => {
      const [x, z] = puntoSobreLado(geo, d);
      return [x, y0 + h, z];
    };
    const hayColumnaEn = (d) => posiciones.some(
      (c) => c.lados.includes(op.lado) && Math.abs(distanciaSobreLado(geo, c.x, c.z) - d) < MARGEN_JAMBA
    );
    const grupos = [op.lado];
    // v1.33: perfil propio del marco de esta abertura ('' = el general "Marcos de aberturas").
    const propio = op.perfilMarco
      ? { perfilPared: op.perfilMarco, ladoPared: `abertura ${op.etiqueta?.trim() || `#${op.id}`}` } : {};
    const marco = (...args) => ({ ...pieza(...args), ...propio });
    // v1.33: dintel y alféizar van de jamba a jamba (o hasta la columna que hace de jamba).
    const [bordeIzq, bordeDer] = bordesDelMarco(v, columnasDeLado(op.lado, lados, posiciones));
    piezas.push(marco(`ref:${op.id}:dintel`, 'dintel', grupos, punto(bordeIzq, v.arriba), punto(bordeDer, v.arriba)));
    if (v.abajo > 0) {
      piezas.push(marco(`ref:${op.id}:alfeizar`, 'alfeizar', grupos, punto(bordeIzq, v.abajo), punto(bordeDer, v.abajo)));
    }
    // Jambas de piso a solera (v1.17): como una columna liviana a cada lado del vano.
    const altoPared = (d) => alturaEn(...puntoSobreLado(geo, d), params);
    if (!hayColumnaEn(v.inicio)) {
      piezas.push(marco(`ref:${op.id}:jamba-izq`, 'jamba', grupos, punto(v.inicio, 0), punto(v.inicio, altoPared(v.inicio))));
    }
    if (!hayColumnaEn(v.fin)) {
      piezas.push(marco(`ref:${op.id}:jamba-der`, 'jamba', grupos, punto(v.fin, 0), punto(v.fin, altoPared(v.fin))));
    }
    // v1.28: travesaños a la altura del dintel y del antepecho, de la abertura hasta la columna de
    // cada lado (pedido de Leandro: una pieza horizontal arriba y abajo de la ventana).
    if (op.travesanos === true) {
      const columnas = columnasDeLado(op.lado, lados, posiciones);
      const izquierda = Math.max(0, ...columnas.filter((c) => c <= v.inicio + EPSILON));
      const derecha = Math.min(geo.largo, ...columnas.filter((c) => c >= v.fin - EPSILON));
      const alturas = [['arriba', v.arriba], ...(v.abajo > 0 ? [['abajo', v.abajo]] : [])];
      alturas.forEach(([cual, h]) => {
        if (bordeIzq - izquierda > LARGO_MINIMO) {
          piezas.push(marco(`ref:${op.id}:trav-${cual}-izq`, 'travesano', grupos, punto(izquierda, h), punto(bordeIzq, h)));
        }
        if (derecha - bordeDer > LARGO_MINIMO) {
          piezas.push(marco(`ref:${op.id}:trav-${cual}-der`, 'travesano', grupos, punto(bordeDer, h), punto(derecha, h)));
        }
      });
    }
  });
  return piezas;
}

// ---------------- Montantes y riostras de pared (v1.17) ----------------

/** Distancias (sobre la pared, desde su esquina izquierda) de las columnas de un lado, ordenadas. */
function columnasDeLado(lado, lados, posiciones) {
  return posiciones
    .filter((c) => c.lados.includes(lado))
    .map((c) => distanciaSobreLado(lados[lado], c.x, c.z))
    .sort((a, b) => a - b);
}

/**
 * Montantes: verticales livianos entre columnas, cada `separacionMontantes`
 * de cada pared (0 = sin). Arrancan de cada columna. Si un montante cae
 * dentro de un vano se parte en "montante de antepecho" (abajo de la
 * ventana) y "montante de dintel" (arriba del vano, hasta la solera).
 * Cerca de una columna o de una jamba (10 cm) no se pone.
 */
function generarMontantes(params, lados, posiciones, aberturas) {
  const y0 = params.elevacion;
  const piezas = [];
  LADOS.forEach((lado) => {
    const separacion = params.paredes[lado].separacionMontantes ?? 0;
    const porVano = cantidadDe(params, `paredes.${lado}.separacionMontantes`); // v1.27: n montantes en cada vano
    if (porVano === 0 || (porVano === null && !(separacion > 0))) return;
    const geo = lados[lado];
    const vanos = aberturas.filter((op) => op.lado === lado).map((op) => vano(op, params));
    const columnas = columnasDeLado(lado, lados, posiciones);
    const ocupado = (d) => columnas.some((c) => Math.abs(c - d) < MARGEN_JAMBA)
      || vanos.some((v) => Math.abs(v.inicio - d) < MARGEN_JAMBA || Math.abs(v.fin - d) < MARGEN_JAMBA);
    for (let i = 0; i < columnas.length - 1; i++) {
      const paso = porVano ? (columnas[i + 1] - columnas[i]) / (porVano + 1) : separacion;
      for (let d = columnas[i] + paso; d < columnas[i + 1] - EPSILON; d += paso) {
        if (ocupado(d)) continue;
        const [x, z] = puntoSobreLado(geo, d);
        const alto = alturaEn(x, z, params);
        const id = `mont:${lado}:${cm(d)}`;
        const enVano = vanos.find((v) => d > v.inicio && d < v.fin);
        if (!enVano) {
          piezas.push(pieza(id, 'montante', [lado], [x, y0, z], [x, y0 + alto, z]));
          continue;
        }
        if (enVano.abajo > LARGO_MINIMO) {
          piezas.push(pieza(`${id}:abajo`, 'montante-antepecho', [lado], [x, y0, z], [x, y0 + enVano.abajo, z]));
        }
        if (alto - enVano.arriba > LARGO_MINIMO) {
          piezas.push(pieza(`${id}:arriba`, 'montante-dintel', [lado], [x, y0 + enVano.arriba, z], [x, y0 + alto, z]));
        }
      }
    }
  });
  return piezas;
}

/**
 * Riostras en cruz (cruz de San Andrés) en las paredes: entre dos columnas
 * seguidas, de piso a solera. `riostras` de cada pared: 'no', 'extremos'
 * (el primer y el último vano entre columnas) o 'todos'. Un vano entre
 * columnas que tiene una abertura no lleva cruz (la taparía).
 */
function generarRiostrasPared(params, lados, posiciones, aberturas) {
  const y0 = params.elevacion;
  const piezas = [];
  LADOS.forEach((lado) => {
    const modo = params.paredes[lado].riostras ?? 'no';
    if (modo === 'no') return;
    const geo = lados[lado];
    const columnas = columnasDeLado(lado, lados, posiciones);
    const vanos = aberturas.filter((op) => op.lado === lado).map((op) => vano(op, params));
    const tramos = columnas.slice(0, -1).map((d0, i) => [d0, columnas[i + 1]]);
    const elegidos = modo === 'todos' ? tramos : [...new Set([tramos[0], tramos[tramos.length - 1]])];
    elegidos.filter(Boolean).forEach(([d0, d1]) => {
      if (vanos.some((v) => v.inicio < d1 && v.fin > d0)) return;
      const [xa, za] = puntoSobreLado(geo, d0);
      const [xb, zb] = puntoSobreLado(geo, d1);
      piezas.push(...cruz(`rio:${lado}:${cm(d0)}`, 'riostra', [lado],
        [xa, y0, za], [xa, y0 + alturaEn(xa, za, params), za],
        [xb, y0, zb], [xb, y0 + alturaEn(xb, zb, params), zb]));
    });
  });
  return piezas;
}

// ---------------- Marcos (vigas perimetrales) ----------------

function generarMarcos(params, lados, rectEntrepiso) {
  const { elevacion } = params;
  const marcos = [];

  LADOS.forEach((lado) => {
    const { p1, p2 } = lados[lado];
    // Marco del piso (a nivel del piso del loft): es parte del piso.
    marcos.push(pieza(`marco-piso:${lado}`, 'marco-piso', ['piso'], [p1[0], elevacion, p1[1]], [p2[0], elevacion, p2[1]]));
    // Solera superior de la pared: sigue la pendiente del techo.
    const [h1, h2] = alturasPared(lados[lado], params);
    marcos.push(pieza(`solera:${lado}`, 'solera', [lado], [p1[0], elevacion + h1, p1[1]], [p2[0], elevacion + h2, p2[1]]));
  });

  if (rectEntrepiso) {
    const { y } = rectEntrepiso;
    // Los bordes contra una pared son marco; los bordes libres son viga de cierre
    // (renglón propio en el presupuesto: el perfil lo elige el herrero).
    // El id es el mismo en los dos casos para no romper piezas eliminadas/editadas.
    bordesEntrepiso(rectEntrepiso, lados).forEach(({ i, a, b, libre }) => {
      marcos.push(pieza(`marco-piso2:${i}`, libre ? 'viga-cierre' : 'marco-piso2', ['piso2'], [a[0], y, a[1]], [b[0], y, b[1]]));
    });
    // v1.28: viga sobre la fila de columnas del medio, justo abajo de la estructura del piso 2.
    if (params.filaColumnasEntrepiso === true) {
      const fila = filaDelMedio(rectEntrepiso);
      const [x1, z1] = fila.punto(0);
      const [x2, z2] = fila.punto(fila.largo);
      marcos.push(pieza('viga-apoyo:piso2', 'viga-apoyo', ['piso2'], [x1, y - ALTO_VIGA_APOYO, z1], [x2, y - ALTO_VIGA_APOYO, z2]));
    }
  }
  return marcos;
}

// ---------------- Pisos ----------------

/**
 * Rectángulo de la planta descripto por una esquina `origen`, dos
 * direcciones perpendiculares `u` y `v` y sus largos.
 */
function rectanguloPlanta({ largo, ancho }) {
  return { origen: [-largo / 2, -ancho / 2], u: [1, 0], largoU: largo, v: [0, 1], largoV: ancho };
}

/**
 * Rectángulo del entrepiso, o null si no hay entrepiso.
 * Se apoya en `ladoEntrepiso`, a lo largo del tramo que da tramoEntrepiso()
 * (todo el lado o una parte), y entra `anchoEntrepiso` hacia adentro.
 */
function rectanguloEntrepiso(params, lados) {
  if (!(params.anchoEntrepiso > 0)) return null;
  const geo = lados[params.ladoEntrepiso];
  const v = haciaAdentro(geo);
  const a = params.anchoEntrepiso;
  const { inicio, largo } = tramoEntrepiso(params);
  const origen = puntoSobreLado(geo, inicio);
  const fin = puntoSobreLado(geo, inicio + largo);
  const esquinas = [
    origen,
    fin,
    [fin[0] + v[0] * a, fin[1] + v[1] * a],
    [origen[0] + v[0] * a, origen[1] + v[1] * a],
  ];
  return {
    origen, u: geo.direccion, largoU: largo, v, largoV: a,
    esquinas, y: params.elevacion + (params.alturaPiso2 ?? ALTURA_PISO_2), // v1.28: altura elegible
  };
}

/** Línea del medio del entrepiso (a media profundidad, a lo largo de la pared donde apoya). */
function filaDelMedio(rect) {
  const medio = rect.largoV / 2;
  const punto = (d) => [rect.origen[0] + rect.u[0] * d + rect.v[0] * medio, rect.origen[1] + rect.u[1] * d + rect.v[1] * medio];
  return { largo: rect.largoU, punto };
}
const ALTO_VIGA_APOYO = 0.12; // la viga de apoyo va abajo de los tirantes del piso 2

/**
 * Los 4 bordes del entrepiso. `libre` = no está apoyado sobre una pared
 * (sus dos puntas no caen sobre la misma pared). El borde 0 es siempre el
 * que se apoya en `ladoEntrepiso`; el 2 es el de enfrente (donde llega la escalera).
 */
function bordesEntrepiso(rect, lados) {
  return rect.esquinas.map((a, i) => {
    const b = rect.esquinas[(i + 1) % 4];
    const sobrePared = LADOS.some((l) => estaSobreLado(lados[l], ...a) && estaSobreLado(lados[l], ...b));
    return { i, a, b, libre: !sobrePared };
  });
}

/**
 * Entramado de un piso: tirantes que cruzan la LUZ MÁS CORTA del
 * rectángulo (los extremos ya tienen viga de marco) y, si se pide,
 * filas de transversales entre tirantes para que no arqueen.
 * `nivel` es 'piso' o 'piso2' (tipo, grupo e id de las piezas).
 */
function entramadoPiso(rect, separacionCargada, transversalesCargada, y, nivel, params = {}) {
  const cruzanV = rect.largoV <= rect.largoU;
  const luz = cruzanV ? rect.largoV : rect.largoU; // largo de cada tirante
  const largoReparto = cruzanV ? rect.largoU : rect.largoV; // dónde se reparten
  const dirReparto = cruzanV ? rect.u : rect.v;
  const dirLuz = cruzanV ? rect.v : rect.u;
  // v1.27: las separaciones pueden venir por cantidad (repartidas en el largo de esta planta).
  const sufijo = nivel === 'piso2' ? '2' : '';
  const separacion = params.cantidades ? separacionDe(params, `separacionPiso${sufijo}`, largoReparto) : separacionCargada;
  const separacionTransversales = params.cantidades
    ? separacionDe(params, `separacionTransversalesPiso${sufijo}`, luz) : transversalesCargada;

  const punto = (a, b) => [
    rect.origen[0] + dirReparto[0] * a + dirLuz[0] * b,
    y,
    rect.origen[1] + dirReparto[1] * a + dirLuz[1] * b,
  ];

  // v1.36: con modulación, un tirante en cada línea de la grilla y, entre dos, parejos a no más de la separación.
  const conModulo = completarEjes(params.ejes).modulo > 0;
  const posicionesTirantes = conModulo
    ? subdividir(marcasEnTramo(params, rect.origen, dirReparto, largoReparto), separacion)
      .filter((a) => a > EPSILON && a < largoReparto - EPSILON)
    : interiores(largoReparto, separacion);
  const tirantes = posicionesTirantes.map((a) =>
    pieza(`${nivel}:${cm(a)}`, nivel, [nivel], punto(a, 0), punto(a, luz))
  );

  const transversales = [];
  // v1.35: con transversales enteros (o tirantes apoyados encima) cada fila es UNA pieza de borde a borde.
  // v1.60: cada piso con su forma (antes el piso 2 miraba la de planta baja).
  const enteras = completarUniones(params.uniones).enteras;
  const corridos = (nivel === 'piso2' ? enteras.tirantesTransversales2 : enteras.tirantesTransversales) !== 'tirantes';
  if (separacionTransversales > 0 && corridos) {
    interiores(luz, separacionTransversales).forEach((b) => {
      transversales.push(pieza(`transv-${nivel}:fila:${cm(b)}`, `transv-${nivel}`, [nivel], punto(0, b), punto(largoReparto, b)));
    });
  } else if (separacionTransversales > 0) {
    const apoyos = [0, ...posicionesTirantes, largoReparto];
    interiores(luz, separacionTransversales).forEach((b) => {
      for (let i = 0; i < apoyos.length - 1; i++) {
        transversales.push(pieza(`transv-${nivel}:${cm(apoyos[i])},${cm(b)}`, `transv-${nivel}`, [nivel],
          punto(apoyos[i], b), punto(apoyos[i + 1], b)));
      }
    });
  }
  return { tirantes, transversales };
}

// ---------------- Paredes: horizontales ----------------

/**
 * Horizontales de cada pared cada `separacionHorizontales`.
 * Si la pared es inclinada arriba (paralela a la pendiente), las
 * horizontales altas solo cubren el tramo donde la pared llega.
 */
/**
 * v1.33: dónde termina el marco de una abertura a cada lado: en la jamba (borde del vano) o, si hay una
 * columna a menos de 10 cm que hace de jamba, en esa columna. Lo que cruza el vano se corta ahí.
 */
function bordesDelMarco(v, columnas) {
  const cerca = (d) => columnas.find((c) => Math.abs(c - d) < MARGEN_JAMBA) ?? d;
  return [cerca(v.inicio), cerca(v.fin)];
}

function generarCorreasPared(params, lados, posiciones = [], aberturas = []) {
  const correas = [];
  LADOS.forEach((lado) => {
    const geo = lados[lado];
    const [h1, h2] = alturasPared(geo, params);
    // v1.27: por cantidad, las n fajas se reparten parejo en el alto MAYOR de la pared
    // (en una pared inclinada, las de arriba son más cortas: llegan hasta la solera).
    const separacion = separacionDe(params, `paredes.${lado}.separacionHorizontales`, Math.max(h1, h2));
    for (let k = 1; k * separacion < Math.max(h1, h2) - EPSILON; k++) {
      const h = k * separacion;
      let a = 0;
      let b = geo.largo;
      if (Math.abs(h2 - h1) > 1e-9) {
        const cruce = ((h - h1) / (h2 - h1)) * geo.largo; // donde la solera pasa por h
        if (h2 > h1) a = Math.max(0, cruce);
        else b = Math.min(geo.largo, cruce);
      } else if (h >= h1 - EPSILON) {
        continue;
      }
      if (b - a < LARGO_MINIMO) continue;
      // v1.33: la faja no cruza las aberturas: se corta en el marco de cada vano que está a su altura.
      const columnas = columnasDeLado(lado, lados, posiciones);
      const huecos = aberturas.filter((op) => op.lado === lado).map((op) => vano(op, params))
        .filter((v) => h > v.abajo + EPSILON && h < v.arriba - EPSILON)
        .map((v) => bordesDelMarco(v, columnas))
        .sort((p, q) => p[0] - q[0]);
      const tramos = [];
      let desde = a;
      huecos.forEach(([i, f]) => {
        if (i > desde) tramos.push([desde, Math.min(i, b)]);
        desde = Math.max(desde, f);
      });
      if (desde < b) tramos.push([desde, b]);
      const y = params.elevacion + h;
      tramos.filter(([i, f]) => f - i >= LARGO_MINIMO).forEach(([i, f], n, todos) => {
        const [x1, z1] = puntoSobreLado(geo, i);
        const [x2, z2] = puntoSobreLado(geo, f);
        // Sin aberturas a esa altura, el id de siempre (las ediciones a mano viejas la siguen encontrando).
        const id = todos.length === 1 ? `horiz:${lado}:${k}` : `horiz:${lado}:${k}:${n + 1}`;
        correas.push(pieza(id, 'horizontal', [lado], [x1, y, z1], [x2, y, z2]));
      });
    }
  });
  return correas;
}

// ---------------- Techo a una agua ----------------

/**
 * Vigas de techo: van del lado bajo al lado alto siguiendo la pendiente.
 * Correas de techo: perpendiculares a las vigas, paralelas al lado bajo;
 * su separación se mide sobre la pendiente.
 */
/**
 * v1.35.1: alero de cada lado (params.alero = { A, B, C, D }, 0 = sin). Devuelve cuánto sale el techo hacia
 * cada borde del faldón: s (del lado bajo al alto) y d (a lo largo del lado bajo).
 */
export function alerosDelTecho(params) {
  const al = params.alero ?? {};
  const i = LADOS.indexOf(params.caidaTecho);
  const de = (lado) => (Number.isFinite(al[lado]) ? al[lado] : 0);
  return {
    bajo: de(params.caidaTecho), // antes del lado bajo (s < 0)
    alto: de(LADOS[(i + 2) % 4]), // después del lado alto (s > luz)
    inicio: de(LADOS[(i + 3) % 4]), // antes de la punta 1 del lado bajo (d < 0)
    fin: de(LADOS[(i + 1) % 4]), // después de la punta 2 (d > largo)
  };
}


/**
 * v1.197: las piezas del techo como las arma la app (vigas, correas y bordes), sin uniones ni ediciones: para saber
 * cuánto se corre cada una al cambiar la altura, la pendiente o el apilado (motor/techoApilado.js).
 */
export function piezasCrudasDelTecho(params, catalogo = null) {
  const t = generarTecho(catalogo ? conPisos(params, catalogo) : params, geometriaLados(params), catalogo);
  return [...t.vigas, ...t.correas, ...t.bordes];
}

function generarTecho(params, lados, catalogo = null) {
  const bajo = lados[params.caidaTecho];
  const [ax, az] = haciaAdentro(bajo); // de la pared baja hacia la alta
  const luz = luzTecho(params);
  const pendiente = params.pendienteTecho / 100;
  const factorPendiente = Math.sqrt(1 + pendiente * pendiente);
  const y0 = params.elevacion + params.altura;

  const puntoTecho = (d, s, extra = 0) => {
    const [x, z] = puntoSobreLado(bajo, d);
    return [x + ax * s, y0 + s * pendiente + extra, z + az * s];
  };

  // v1.35.1: aleros. Las vigas llegan al borde del alero de los lados bajo/alto si se eligió "alero"; las correas,
  // al de los costados. El panel cubre todo el techo con sus aleros.
  const alero = alerosDelTecho(params);
  const vigasAlAlero = params.aleroVigas !== 'estructura';
  const correasAlAlero = params.aleroCorreas !== 'estructura';
  const sMin = vigasAlAlero ? -alero.bajo : 0;
  const sMax = luz + (vigasAlAlero ? alero.alto : 0);
  const dMin = correasAlAlero ? -alero.inicio : 0;
  const dMax = bajo.largo + (correasAlAlero ? alero.fin : 0);

  // v1.197 (Leandro: "el borde de techo, las vigas van apoyadas y soldadas sobre el borde, y las correas apoyadas sobre
  // las vigas; necesito calcular realmente las chapas"): TECHO APILADO. Con correas apoyadas, la altura de la obra (el eje
  // de las soleras, que sigue la pendiente) es el apoyo: los bordes del techo van ahí (en el lado alto hacen de solera),
  // las vigas encima (apoyadas en la solera o en el borde), las correas encima de las vigas y la chapa encima de las
  // correas, cada una con el alto de SU perfil. Sin apilar, como antes (vigas en el eje, correas 10 cm más arriba).
  const apilado = completarUniones(params.uniones).enteras.vigasCorreas === 'apoyadas' && params.techoApilado === true;
  const altoDe = (tipo) => (catalogo ? medidaAlto({ tipo }, catalogo) : 0.08);
  const EXTRA_VIGA = apilado ? altoDe('solera') / 2 + altoDe('viga-techo') / 2 : 0;
  // v1.36: vigas sobre las columnas (o sobre las líneas del módulo) y, entre dos, parejas a no más de la separación.
  const ejes = completarEjes(params.ejes);
  const sepVigas = separacionDe(params, 'separacionVigasTecho', bajo.largo);
  const marcasVigas = ejes.modulo > 0 ? marcasEnTramo(params, bajo.p1, bajo.direccion, bajo.largo)
    : ejes.vigasSobreColumnas ? columnasDeLado(params.caidaTecho, lados, posicionesDeColumnas(params, lados)) : null;
  const posicionesVigas = marcasVigas
    ? subdividir([0, ...marcasVigas, bajo.largo], sepVigas).filter((d) => d > EPSILON && d < bajo.largo - EPSILON)
    : interiores(bajo.largo, sepVigas);
  const vigas = posicionesVigas.map((d) =>
    pieza(`viga-techo:${cm(d)}`, 'viga-techo', ['techo'], puntoTecho(d, sMin, EXTRA_VIGA), puntoTecho(d, sMax, EXTRA_VIGA))
  );
  // v1.186.3 (Leandro: "tengo que agregar 3 vigas de techo hechas con dos perfiles C 80x40 enfrentados, a 1,38 m de las
  // otras"): vigas EXTRA a mano (metros sobre el lado bajo desde su punta 1, como las de la app), además de las de la
  // separación. Con `doble`, cada una son dos perfiles C enfrentados (un cajón): dos piezas pegadas, cada una a media
  // medida del eje, que se cortan y se compran como dos barras.
  vigas.push(...vigasExtra(params.vigasTechoExtra, bajo.largo).flatMap(({ d, doble, perfil }) => {
    const id = `viga-extra:${cm(d)}`;
    const conPerfil = (p) => (perfil ? { ...p, perfilPared: perfil, ladoPared: 'editada a mano' } : p);
    if (!doble) return [conPerfil(pieza(id, 'viga-techo', ['techo'], puntoTecho(d, sMin, EXTRA_VIGA), puntoTecho(d, sMax, EXTRA_VIGA)))];
    const media = MEDIO_C_ENFRENTADO; // cada C a medio ancho (2 cm de un C de 40 mm de ala) del eje de la viga
    return [-1, 1].map((lado, i) => ({ ...conPerfil(pieza(`${id}:${i ? 'b' : 'a'}`, 'viga-techo', ['techo'],
      puntoTecho(d + lado * media, sMin, EXTRA_VIGA), puntoTecho(d + lado * media, sMax, EXTRA_VIGA))), dobleC: true }));
  }));

  // Por cantidad (v1.27): las correas se reparten parejo a lo largo del faldón (luz horizontal).
  const pasoHorizontal = cantidadDe(params, 'separacionCorreasTecho') !== null
    ? separacionDe(params, 'separacionCorreasTecho', luz)
    : params.separacionCorreasTecho / factorPendiente;
  // v1.35.1: con vigas en el alero, también hay correas en el alero (mismo paso, hasta el borde).
  const enAlero = (desde, hasta) => {
    const lista = [];
    for (let s = desde + pasoHorizontal; s < hasta - EPSILON; s += pasoHorizontal) lista.push(s);
    return lista;
  };
  // v1.180 (Leandro: "distribuirlas parejas por cantidad o ingresando distancia"): las del medio, a mano si hay lista.
  const delMedio = correasDelMedio(params).map((d) => d / factorPendiente);
  const posiciones = [
    ...(sMin < -EPSILON ? [sMin, ...enAlero(sMin, 0).filter((s) => s < -EPSILON)] : []),
    0, ...delMedio, luz,
    ...(sMax > luz + EPSILON ? [...enAlero(luz, sMax), sMax] : []),
  ];
  // Las correas apoyan arriba de las vigas; v1.60: en el mismo plano, a la altura de las vigas (las uniones las
  // cortan o cortan a las vigas, y las ponen al ras).
  const formaTecho = completarUniones(params.uniones).enteras.vigasCorreas;
  // v1.197: apilado, las correas a media viga + media correa arriba de las vigas y el panel en su cara de arriba.
  const ALTO_VIGA = apilado ? EXTRA_VIGA + altoDe('viga-techo') / 2 + altoDe('correa-techo') / 2 : formaTecho === 'apoyadas' ? 0.1 : 0;
  const ALTO_PANEL0 = apilado ? ALTO_VIGA + altoDe('correa-techo') / 2 : formaTecho === 'apoyadas' ? 0.13 : 0.09; // el panel, arriba de todo
  const ALTO_BORDE = apilado ? 0 : ALTO_VIGA; // v1.197: apilado, el borde va abajo (en el apoyo), las vigas encima
  // v1.118: con las correas encima del marco, van una medida de perfil más arriba (y el panel también).
  const ALTO_SOBRE_MARCO = ALTO_VIGA + 0.08;
  const ALTO_PANEL = params.techoConBorde === true && params.correasSobreMarco === true ? ALTO_PANEL0 + 0.08 : ALTO_PANEL0;
  const todasLasCorreas = posiciones.map((s) =>
    pieza(`correa-techo:${cm(s)}`, 'correa-techo', ['techo'], puntoTecho(dMin, s, ALTO_VIGA), puntoTecho(dMax, s, ALTO_VIGA))
  );

  // v1.28: marco perimetral (opcional; los proyectos de antes no lo tienen). Las correas de los dos
  // bordes pasan a ser "borde de techo" (mismo id: las ediciones guardadas siguen valiendo) y se
  // suman las vigas de las dos puntas. Así el borde y el interior pueden ir con perfiles distintos.
  // v1.35.1: con aleros, el marco va por el borde de afuera de lo que llega al alero.
  const conBorde = params.techoConBorde === true;
  const esBorde = (i) => conBorde && (i === 0 || i === todasLasCorreas.length - 1);
  // v1.118 (Leandro: "no veo los 5 C que debería ver sobre los bordes de techo"): con "correas encima del marco", TODAS
  // las correas (también las de las puntas) van apoyadas arriba del borde y de las vigas; el borde queda abajo, aparte.
  const encimaDelMarco = conBorde && params.correasSobreMarco === true;
  const correas = encimaDelMarco
    ? todasLasCorreas.map((p, i) => ({
      ...pieza(esBorde(i) ? `${p.id}:arriba` : p.id, 'correa-techo', ['techo'],
        puntoTecho(dMin, posiciones[i], ALTO_SOBRE_MARCO), puntoTecho(dMax, posiciones[i], ALTO_SOBRE_MARCO)),
      sobreMarco: true,
    }))
    : todasLasCorreas.filter((_, i) => !esBorde(i));
  const bordes = conBorde ? [
    ...todasLasCorreas.map((p, i) => [p, i]).filter(([, i]) => esBorde(i)).map(([p, i]) => (apilado
      ? { ...pieza(p.id, 'borde-techo', ['techo'], puntoTecho(dMin, posiciones[i], ALTO_BORDE), puntoTecho(dMax, posiciones[i], ALTO_BORDE)) }
      : { ...p, tipo: 'borde-techo' })),
    // Las de las puntas van a la altura de las correas (arriba de las soleras de las paredes de los
    // costados, que siguen la pendiente): así el marco queda en un plano y no repite la solera.
    ...[dMin, dMax].map((d) => pieza(`borde-techo:${cm(d)}`, 'borde-techo', ['techo'], puntoTecho(d, sMin, ALTO_BORDE), puntoTecho(d, sMax, ALTO_BORDE))),
  ] : [];

  // El panel cubre el techo con TODOS sus aleros (aunque vigas o correas terminen en la estructura).
  const pMin = -alero.bajo;
  const pMax = luz + alero.alto;
  const qMin = -alero.inicio;
  const qMax = bajo.largo + alero.fin;
  const esquinas = [
    puntoTecho(qMin, pMin, ALTO_PANEL),
    puntoTecho(qMax, pMin, ALTO_PANEL),
    puntoTecho(qMax, pMax, ALTO_PANEL),
    puntoTecho(qMin, pMax, ALTO_PANEL),
  ];
  const largoTecho = qMax - qMin;
  const faldon = (pMax - pMin) * factorPendiente;

  // v1.180.1 (Leandro: "lo que siempre debe respetar es la medida ingresada en estructura"): el plano de las correas
  // que sale de Estructura (altura, pendiente, caída): una correa agregada a mano se acomoda a este, no a lo que cruza.
  const [ox, oz] = puntoSobreLado(bajo, 0);
  const planoCorreas = { origen: [ox, oz], direccion: [ax, az], y0, pendiente, alto: ALTO_VIGA };
  return {
    vigas,
    correas,
    planoCorreas,
    bordes,
    esquinas,
    panel: params.panelTecho,
    tramosPanel: params.tramosPanelTecho ?? [], // v1.96: otro panel en una parte del techo
    sentidoPanel: params.sentidoPanelTecho ?? 'izqDer', // v1.99
    largo: largoTecho, // a lo largo del lado bajo (con aleros)
    largoFaldon: faldon, // del borde bajo al alto, sobre la pendiente (con aleros)
    superficie: largoTecho * faldon,
    ladoAlto: ladoOpuesto(params.caidaTecho),
    alero, // v1.35.1
    apilado, // v1.197
  };
}

// ---------------- Aberturas (posición para el 3D) ----------------

/** Centro y rotación de una abertura para dibujarla en su pared. */
export function posicionAbertura(abertura, params) {
  const geo = geometriaLados(params)[abertura.lado];
  const centro = inicioAbertura(abertura, params) + abertura.ancho / 2;
  const [x, z] = puntoSobreLado(geo, centro);
  return {
    x,
    y: params.elevacion + abertura.alturaAntepecho + abertura.alto / 2,
    z,
    rotacionY: Math.atan2(-geo.direccion[1], geo.direccion[0]),
  };
}

// ---------------- Superficies y paneles ----------------

function generarParedes(params, lados, aberturas) {
  return LADOS.map((lado) => {
    const geo = lados[lado];
    const [h1, h2] = alturasPared(geo, params);
    const bruta = (geo.largo * (h1 + h2)) / 2; // trapecio
    // v1.59: las aberturas "a futuro" tienen su marco pero la pared va revestida entera (se cortan el día de mañana).
    const huecos = aberturas
      .filter((op) => op.lado === lado && !op.futura)
      .reduce((acc, op) => acc + op.ancho * op.alto, 0);
    const y = params.elevacion;
    return {
      lado,
      // v1.24: huecos de las aberturas en coordenadas de la pared: desde/hasta = distancia desde la
      // punta 1 (p1) a lo largo de la pared; abajo/arriba = altura desde el piso. Para descontar
      // tiras y placas y para recortar el panel en el 3D.
      huecos: aberturas.filter((op) => op.lado === lado && !op.futura).map((op) => {
        const v = vano(op, params);
        return { desde: v.inicio, hasta: v.fin, abajo: v.abajo, arriba: v.arriba };
      }),
      // v1.121: las aberturas "a futuro" (el revestimiento va entero, pero la estructura ya las espera): para saber si una
      // diagonal va a quedar cortada cuando se pongan las ventanas (rigidez.js).
      huecosFuturos: aberturas.filter((op) => op.lado === lado && op.futura).map((op) => {
        const v = vano(op, params);
        return { desde: v.inicio, hasta: v.fin, abajo: v.abajo, arriba: v.arriba, futura: true };
      }),
      panel: params.paredes[lado].panel, // revestimiento exterior
      tramosPanel: params.paredes[lado].tramosPanel ?? [], // v1.96: otro panel en una parte (ver tramosPanel.js)
      sentidoPanel: params.paredes[lado].sentidoPanel ?? 'izqDer', // v1.99: de qué lado se empieza a montar el revestimiento
      panelInterior: params.paredes[lado].panelInterior || null, // revestimiento interior (v1.15), null = sin
      largo: geo.largo,
      alturas: [h1, h2], // alto en cada punta (para contar tiras y placas)
      superficieBruta: bruta,
      superficieAberturas: huecos,
      superficieNeta: Math.max(0, bruta - huecos),
      esquinas: [
        [geo.p1[0], y, geo.p1[1]],
        [geo.p2[0], y, geo.p2[1]],
        [geo.p2[0], y + h2, geo.p2[1]],
        [geo.p1[0], y + h1, geo.p1[1]],
      ],
    };
  });
}

// ---------------- Listado y eliminación ----------------

/** Todas las piezas lineales de la estructura en una sola lista. */
export function listarPiezas(e) {
  return [
    ...e.columnas, ...e.refuerzosAberturas, ...(e.montantes ?? []), ...(e.riostrasParedes ?? []), ...(e.jabalcones ?? []), ...e.marcos, // v1.103: + jabalcones
    ...e.piso.tirantes, ...e.piso.transversales,
    ...e.piso2.tirantes, ...e.piso2.transversales,
    ...e.correas, ...e.techo.vigas, ...e.techo.correas, ...(e.techo.bordes ?? []),
    ...(e.escalera?.piezas ?? []),
    ...(e.grada?.piezas ?? []),
    ...(e.montaje?.piezas ?? []),
    ...(e.agregadas ?? []), // v1.16: duplicadas a mano
    ...(e.sostenes ?? []), // v1.117: verticales de sostén debajo de las fajas
    ...(e.mesadas ?? []).flatMap((m) => m.piezas), // v1.38: estructura de las mesadas
    ...(e.tabiques ?? []).flatMap((t) => t.piezas), // v1.41: estructura de los tabiques
  ];
}

/**
 * Aplica `cambiar` a cada pieza lineal de la estructura: devuelve la
 * pieza (igual o editada), null para sacarla o (v1.111) una lista de tramos.
 */
function transformarPiezas(e, cambiar) {
  const t = (lista) => lista.flatMap((p) => {
    const r = cambiar(p);
    if (!r) return [];
    return Array.isArray(r) ? r : [r];
  });
  return {
    ...e,
    columnas: t(e.columnas),
    refuerzosAberturas: t(e.refuerzosAberturas),
    montantes: t(e.montantes ?? []),
    riostrasParedes: t(e.riostrasParedes ?? []),
    jabalcones: t(e.jabalcones ?? []), // v1.103
    marcos: t(e.marcos),
    piso: { tirantes: t(e.piso.tirantes), transversales: t(e.piso.transversales) },
    piso2: { tirantes: t(e.piso2.tirantes), transversales: t(e.piso2.transversales) },
    correas: t(e.correas),
    techo: { ...e.techo, vigas: t(e.techo.vigas), correas: t(e.techo.correas), bordes: t(e.techo.bordes ?? []) },
    escalera: e.escalera ? { ...e.escalera, piezas: t(e.escalera.piezas) } : null,
    grada: e.grada ? { ...e.grada, piezas: t(e.grada.piezas) } : null,
    montaje: e.montaje ? { ...e.montaje, piezas: t(e.montaje.piezas) } : null,
    agregadas: t(e.agregadas ?? []),
    sostenes: t(e.sostenes ?? []), // v1.117
    mesadas: (e.mesadas ?? []).map((m) => ({ ...m, piezas: t(m.piezas) })), // v1.38
    tabiques: (e.tabiques ?? []).map((x) => ({ ...x, piezas: t(x.piezas) })), // v1.41
  };
}

/**
 * Cambios hechos a mano: saca las piezas eliminadas y aplica las ediciones.
 * Informa qué piezas (originales) se encontraron, para listarlas en la UI.
 */
/**
 * v1.181.1 (Leandro: al cambiar desde dónde se mide el antepecho "se agregaron varias", jabalcones en Vecino): una faja
 * que una abertura parte en dos se llama como la faja más ":1", ":2" (horiz:C:3 → horiz:C:3:1 y horiz:C:3:2). Si la faja
 * entera estaba sacada y la ventana se corre hasta cortarla, sus pedazos tienen nombre nuevo y volvían. Ahora un pedazo
 * también está sacado si lo está la pieza de la que sale (quitando los ":número" del final).
 */
export function ancestrosNumericos(id) {
  const lista = [];
  let x = String(id).split('~')[0];
  while (/:\d+$/.test(x)) { x = x.replace(/:\d+$/, ''); lista.push(x); }
  return lista;
}
const estaEliminada = (id, idsEliminados) => idsEliminados.has(id) || ancestrosNumericos(id).some((a) => idsEliminados.has(a));

function aplicarCambiosManuales(e, idsEliminados, ediciones) {
  const todas = listarPiezas(e);
  const resultado = transformarPiezas(e, (p) => {
    if (estaEliminada(p.id, idsEliminados)) return null;
    return ediciones[p.id] ? aplicarEdicion(p, ediciones[p.id]) : p;
  });
  return {
    ...resultado,
    eliminadasEncontradas: todas.filter((p) => idsEliminados.has(p.id)),
    editadasEncontradas: todas.filter((p) => ediciones[p.id] && !idsEliminados.has(p.id)),
  };
}

// ---------------- Grada y montaje (proyectos propios) ----------------

/**
 * Proyecto de grada o de montaje: no hay paredes, pisos ni techo.
 * Se devuelve la misma forma que una construcción (listas vacías) más la
 * parte propia (`grada` o `montaje`), para que el 3D, el presupuesto y la
 * edición de piezas funcionen igual.
 */
function generarEstructuraSuelta(params, propia) {
  const vacia = {
    pilotines: [], columnas: [], refuerzosAberturas: [], montantes: [], riostrasParedes: [], jabalcones: [], marcos: [],
    piso: { tirantes: [], transversales: [] }, piso2: { tirantes: [], transversales: [] },
    correas: [], techo: { vigas: [], correas: [], bordes: [], esquinas: [], superficie: 0 },
    escalera: null, paredes: [], entrepiso: null,
    superficies: { piso: 0, piso2: 0, murosNetos: 0, aberturas: 0, techo: 0 },
    grada: null,
    montaje: null,
    agregadas: piezasDeAgregadas(params.piezasAgregadas),
    ...propia,
  };
  return aplicarCambiosManuales(vacia, new Set(params.piezasEliminadas ?? []), params.piezasEditadas ?? {});
}

// ---------------- Punto de entrada ----------------

/**
 * Arma toda la estructura.
 * Precondición: params y aberturas ya validados.
 */
/**
 * @param catalogo (v1.33) para las uniones: con él, las piezas que se cruzan se cortan contra la que queda
 *                 entera (ver uniones.js). Sin él (tests viejos, grada, montaje), eje a eje como antes.
 */
// v1.184: pisoTerminado y estructuraDePiso viven en motor/pisos.js (un solo lugar para el piso terminado).
export { pisoTerminado, estructuraDePiso } from './pisos.js';

/** v1.170: el gemelo de un larguero de la escalera ("esc-zanca:1" ↔ "esc-zanca:1:2"), o null. */
export function gemeloDeLarguero(id) {
  const m = /^esc-zanca:(\d+)(:2)?$/.exec(String(id));
  if (!m) return null;
  return m[2] ? `esc-zanca:${m[1]}` : `esc-zanca:${m[1]}:2`;
}
/** v1.170: las ediciones de un larguero, copiadas a su gemelo si el gemelo no tiene las suyas. */
export function conLarguerosGemelos(editadas = {}) {
  const copia = { ...editadas };
  Object.entries(editadas).forEach(([id, ed]) => { const g = gemeloDeLarguero(id); if (g && !editadas[g]) copia[g] = ed; });
  return copia;
}
/** v1.170: la medida real de un larguero, también para su gemelo (si no tiene la suya). Solo la medida, no lo demás. */
function medidasRealesGemelas(avance = {}) {
  const copia = { ...avance };
  Object.entries(avance).forEach(([id, v]) => {
    const g = gemeloDeLarguero(id);
    if (g && v?.medidaReal && !avance[g]?.medidaReal) copia[g] = { ...(avance[g] ?? {}), medidaReal: v.medidaReal };
  });
  return copia;
}


export function generarEstructura(paramsEntrada, aberturas, catalogo = null) {
  if (paramsEntrada.tipoProyecto === 'grada') return generarEstructuraSuelta(paramsEntrada, { grada: generarGrada(paramsEntrada.grada) });
  if (paramsEntrada.tipoProyecto === 'montaje') return generarEstructuraSuelta(paramsEntrada, { montaje: generarMontaje(paramsEntrada.montaje) });
  // v1.184: los pisos terminados de un solo lugar (motor/pisos.js), para todo lo que apoya en el piso (tabiques, mesadas…).
  const params = catalogo ? conPisos(paramsEntrada, catalogo) : paramsEntrada;
  const lados = geometriaLados(params);
  const planta = rectanguloPlanta(params);
  const entrepiso = rectanguloEntrepiso(params, lados);
  // v1.102 (revestimiento por capas): si la pared no tiene interior elegido, lleva el que va con su revestimiento
  // exterior (ej. la chapa trapezoidal "va con" el fenólico por dentro). Así, al cambiar de revestimiento (o en
  // Comparar), el interior cambia con él.
  const interiorDe = (idPanel) => catalogo?.find((i) => i.categoria === 'panel' && i.id === idPanel)?.interior || null;
  const paredes = generarParedes(params, lados, aberturas).map((p) => (p.panelInterior ? p : { ...p, panelInterior: interiorDe(p.panel) }));
  const techo = generarTecho(params, lados, catalogo);
  const posiciones = posicionesDeColumnas(params, lados);

  const completa = {
    pilotines: pilotinesDeLaObra(params, posiciones), // v1.36: con módulo o bajo las columnas
    zapata: params.zapata?.activa ? { ...params.zapata } : null, // v1.35: una por pilotín
    pilotin: { ...(params.pilotin ?? {}) }, // v1.36: forma y medida
    columnas: generarColumnas(params, lados, posiciones, aberturas),
    refuerzosAberturas: generarRefuerzos(params, lados, posiciones, aberturas),
    montantes: generarMontantes(params, lados, posiciones, aberturas), // v1.17
    riostrasParedes: generarRiostrasPared(params, lados, posiciones, aberturas), // v1.17
    // v1.103: jabalcones en las columnas elegidas de cada pared (abajo y/o arriba).
    jabalcones: piezasDeJabalcones(params, LADOS, {
      columnasDe: (lado) => columnasDeLado(lado, lados, posiciones),
      puntoEn: (lado, d) => puntoSobreLado(lados[lado], d),
      altoEn: (lado, d) => { const [x, z] = puntoSobreLado(lados[lado], d); return alturaEn(x, z, params); },
      largoDe: (lado) => lados[lado].largo,
      // v1.126: de cara a cara (con el catálogo se saben las medidas de la columna, el borde de piso y la solera).
      mitades: catalogo ? { columna: medidaAlto({ tipo: 'columna' }, catalogo) / 2, abajo: medidaAlto({ tipo: 'marco-piso' }, catalogo) / 2,
        arriba: medidaAlto({ tipo: 'solera' }, catalogo) / 2, ancho: medidaAlto({ tipo: 'jabalcon' }, catalogo) } : null,
    }),
    marcos: generarMarcos(params, lados, entrepiso),
    piso: entramadoPiso(planta, params.separacionPiso, params.separacionTransversalesPiso, params.elevacion, 'piso', params),
    plantaPiso: planta, // v1.105: el rectángulo del piso (para el despiece del OSB)
    piso2: entrepiso
      ? entramadoPiso(entrepiso, params.separacionPiso2, params.separacionTransversalesPiso2, entrepiso.y, 'piso2', params)
      : { tirantes: [], transversales: [] },
    correas: generarCorreasPared(params, lados, posiciones, aberturas), // v1.33: cortadas en las aberturas
    techo,
    escalera: params.escalera?.activa && entrepiso ? generarEscalera(params, lados, entrepiso, catalogo ? {
      viga: { ancho: medidaVista({ tipo: 'viga-cierre' }, catalogo), alto: medidaAlto({ tipo: 'viga-cierre' }, catalogo) },
      zanca: medidaAlto({ tipo: 'zanca' }, catalogo), anchoZanca: medidaVista({ tipo: 'zanca' }, catalogo), // v1.160
      apoyo: { alto: medidaAlto({ tipo: 'apoyo-escalon' }, catalogo), ancho: medidaVista({ tipo: 'apoyo-escalon' }, catalogo) }, // v1.168
      medioColumna: medidaVista({ tipo: 'columna' }, catalogo) / 2, // v1.168: para medir desde la cara de adentro de una pared
      // v1.183.1: el piso flotante a futuro va encima de los dos pisos (la escalera se arma para el piso ya terminado).
      // v1.184: los mismos pisos terminados que usan los muebles y los tabiques (motor/pisos.js), con el flotante.
      pisos: { abajo: params.pisosTerminados.piso.terminado,
        estructuraAbajo: estructuraDePiso(params, catalogo, 'piso'), // v1.168: donde apoya el larguero (v1.184.1: con los bordes corridos)
        arriba: params.pisosTerminados.piso2?.terminado ?? pisoTerminado(params, catalogo, 'piso2', entrepiso.y, params.escalera.grosorPisoArriba ?? 0) + (params.escalera.pisoFlotante ?? 0) },
    } : null) : null,
    paredes,
    entrepiso,
    agregadas: piezasDeAgregadas(params.piezasAgregadas), // v1.16: duplicadas a mano
    mesadas: generarMesadas(params), // v1.38: estructura, revestimiento, tapa y estantes
    tabiques: generarTabiques(params), // v1.41: divisiones de Durlock con puerta
    durlock: null, // v1.76: se completa abajo (tornillos, cinta y masilla de los tabiques)
    obraCivil: null, // v1.56: se completa abajo (necesita los pilotines)
    cubiertas: { piso: params.cubiertaPiso ?? 'osb', piso2: params.cubiertaPiso2 ?? 'osb' }, // v1.42.1: OSB o machimbre; v1.127: o fenólico
    espesores: { piso: params.espesorFenolicoPiso ?? 18, piso2: params.espesorFenolicoPiso2 ?? 18 }, // v1.127: mm del fenólico
    desperdicioPlacas: params.desperdicioPlacas ?? 10, // v1.79: % de recortes de OSB y machimbre (editable)
    superficies: {
      piso: planta.largoU * planta.largoV,
      piso2: entrepiso ? entrepiso.largoU * entrepiso.largoV : 0,
      murosNetos: paredes.reduce((acc, p) => acc + p.superficieNeta, 0),
      aberturas: paredes.reduce((acc, p) => acc + p.superficieAberturas, 0),
      techo: techo.superficie,
    },
  };
  // v1.56: cemento, arena, piedra, hierro y ladrillos de pilotines, tapial, pilar de luz, cámara y pozo.
  const civil = cuentasDeObraCivil(params, completa);
  completa.durlock = materialesDeDurlock(completa.tabiques, completarDurlock(params.durlock)); // v1.76
  completa.obraCivil = { ...civil, hormigonEnObra: completarObraCivil(params.obraCivil).hormigonEnObra };
  // v1.33: primero los perfiles de cada pared (las uniones necesitan la medida de cada pieza), después las
  // uniones y al final lo hecho a mano (las ediciones apuntan a los tramos ya cortados).
  // v1.34.1: lo hecho a mano sobre piezas enteras (ej. borrar una columna) va ANTES de las uniones, así la
  // solera que cruzaba esa columna vuelve a quedar entera. Lo hecho sobre un tramo ya cortado ("…~2") va después.
  const esTramo = (id) => id.includes('~');
  const eliminadas = params.piezasEliminadas ?? [];
  // v1.170 (Leandro: "cuando selecciono mover la escalera, solo acorta un larguero"): con 2 largueros, lo hecho a mano
  // en uno (correrlo, recortarlo, su medida real) vale también para su gemelo, salvo que el gemelo tenga lo suyo.
  const editadas = conLarguerosGemelos(params.piezasEditadas ?? {});
  const soloDe = (filtro) => [new Set(eliminadas.filter(filtro)),
    Object.fromEntries(Object.entries(editadas).filter(([id]) => filtro(id)))];
  const antes = aplicarCambiosManuales(marcarPerfilesDePared(completa, params), ...soloDe((id) => !esTramo(id)));
  const conUniones = aplicarUniones(antes, params, catalogo, aberturas);
  const conCambios = aplicarCambiosManuales(conUniones, ...soloDe(esTramo));
  conCambios.eliminadasEncontradas = [...antes.eliminadasEncontradas, ...conCambios.eliminadasEncontradas];
  conCambios.editadasEncontradas = [...antes.editadasEncontradas, ...conCambios.editadasEncontradas];
  // v1.109: las puntas de las piezas agregadas a mano (hasta la cara de adentro, el eje o la cara de afuera de la que cruzan).
  if (Object.keys(params.puntasAgregadas ?? {}).length && conCambios.agregadas?.length) {
    const conPuntas = new Map(aplicarPuntasAgregadas(listarPiezas(conCambios), params.puntasAgregadas, catalogo ?? [], completarUniones(params.uniones).luz)
      .filter((p) => p.agregada).map((p) => [p.id, p]));
    conCambios.agregadas = conCambios.agregadas.map((p) => conPuntas.get(p.id) ?? p);
  }
  // v1.111 (Leandro: "me dice que no cruza y realmente cruza"): los cruces de las agregadas con lo que las atraviesa
  // (cortada y soldada contra la otra, o entera y la otra cortada; sin elegir, se cruzan sin cortar como antes).
  let conAgregadas = conCambios;
  if (conCambios.agregadas?.length) {
    const configUniones = completarUniones(params.uniones);
    const { cortes, anotar } = cortesDeAgregadas(listarPiezas(conCambios), params.crucesElegidos ?? {}, catalogo ?? [],
      configUniones.luz, configUniones.cuidarEstructurales);
    conAgregadas = cortes.size ? transformarPiezas(conCambios, partirSiHace(cortes)) : { ...conCambios };
    ['uniones', 'eliminadasEncontradas', 'editadasEncontradas'].forEach((k) => { conAgregadas[k] = conCambios[k]; });
    conAgregadas.crucesDePiezas = anotar(conCambios.crucesDePiezas);
    // v1.192: los tramos de las agregadas recién existen acá (las cortan sus cruces): un tramo sacado a mano ("agr:59~2",
    // el pedazo que atravesaba una ventana) se saca ahora.
    // También lo editado en esos tramos (recortarlo, correrlo, su perfil): antes se perdía. Solo los tramos que NO
    // existían antes de estos cortes (los otros ya se editaron arriba).
    const yaEstaban = new Set(listarPiezas(conCambios).map((p) => p.id));
    const esTramoNuevo = (id) => id.startsWith('agr:') && esTramo(id) && !yaEstaban.has(id);
    const tramosSacados = new Set(eliminadas.filter(esTramoNuevo));
    const tramosEditados = Object.fromEntries(Object.entries(editadas).filter(([id]) => esTramoNuevo(id)));
    if (tramosSacados.size || Object.keys(tramosEditados).length) {
      const sinTramos = aplicarCambiosManuales(conAgregadas, tramosSacados, tramosEditados);
      conAgregadas = { ...sinTramos, uniones: conAgregadas.uniones, crucesDePiezas: conAgregadas.crucesDePiezas,
        eliminadasEncontradas: [...(conAgregadas.eliminadasEncontradas ?? []), ...sinTramos.eliminadasEncontradas],
        editadasEncontradas: [...(conAgregadas.editadasEncontradas ?? []), ...sinTramos.editadasEncontradas] };
    }
  }
  // v1.117 (Leandro: "en los horizontales debo agregar verticales de sostén… debajo de las fajas, y cortes entre las
  // mismas"): con la estructura ya unida (así miden cara a cara contra la faja y la de abajo).
  if (Object.keys(params.sostenes ?? {}).length) {
    // v1.207 (Leandro: "me agregás los sostenes desde planta baja cuando están en el panel de la planta alta"): la de
    // abajo se busca con las medidas reales ya puestas (una faja verificada con su medida real, ej. 4,31 m, recién llega
    // a todo su largo con ella; sin esto el sostén no la veía y bajaba hasta la faja de planta baja). Y no cruza el
    // entrepiso (ver sostenes.js).
    const conMedidas = aplicarMedidasReales(conAgregadas, medidasRealesGemelas(params.avancePiezas));
    // Dónde va cada sostén sale de la faja como antes (así lo movido a mano no se corre); solo la de abajo usa las medidas.
    const { piezas: generados, omitidos } = generarSostenes(listarPiezas(conAgregadas), params.sostenes, catalogo ?? [],
      completarUniones(params.uniones).luz, conAgregadas.entrepiso?.y, listarPiezas(conMedidas));
    // v1.164 (Leandro: "al mover un sostén vertical no lo guarda como lo moví"): los sostenes se arman DESPUÉS de lo hecho
    // a mano, así que su edición (moverlo, recortarlo, el perfil) y si se sacó se les aplica acá (antes se perdía).
    const sacados = generados.filter((p) => eliminadas.includes(p.id));
    const sostenes = generados.filter((p) => !eliminadas.includes(p.id))
      .map((p) => (editadas[p.id] ? { ...aplicarEdicion(p, editadas[p.id]), editada: true } : p));
    conAgregadas = { ...conAgregadas, sostenes, sostenesOmitidos: omitidos,
      eliminadasEncontradas: [...(conAgregadas.eliminadasEncontradas ?? []), ...sacados],
      editadasEncontradas: [...(conAgregadas.editadasEncontradas ?? []), ...generados.filter((p) => editadas[p.id] && !eliminadas.includes(p.id))] };
  }
  // v1.83: la medida real (medida en obra) va al final de todo, sobre la pieza ya unida: si se hiciera antes, las
  // uniones la volverían a estirar hasta la solera o el piso.
  const final = marcarPerfilesDePared(agregadasEnSuPiso(aplicarEmpalmesElegidos(aplicarMedidasReales(conAgregadas, medidasRealesGemelas(params.avancePiezas)), params.empalmesPieza)), params);
  // v1.180 (Leandro: "las correas del techo debería poder apoyarlas sobre las vigas"): con correas apoyadas, las
  // correas AGREGADAS a mano quedan a la altura de las de la app. v1.180.1 (Leandro: "lo que siempre debe respetar es la
  // medida ingresada en estructura"): esa altura sale de Estructura (no de lo que cruzan); las de la app no se tocan.
  if (completarUniones(params.uniones).enteras.vigasCorreas === 'apoyadas' && final.techo?.planoCorreas) {
    const mover = correasAlPlano(listarPiezas(final), final.techo.planoCorreas);
    if (mover.size) {
      Object.assign(final, transformarPiezas(final, (p) => {
        const y = mover.get(p.id);
        return y === undefined ? p : { ...p, desde: [p.desde[0], y, p.desde[2]], hasta: [p.hasta[0], y, p.hasta[2]], apoyadaEnVigas: true };
      }));
    }
  }
  // v1.124 (Leandro: "más diagonales cortas… jabalcones cortos en todas las uniones de 80×80"): con las piezas reales de
  // cada pared (después de todo lo hecho a mano), los jabalcones en sus uniones y las diagonales por planta que pidió.
  const pideRefuerzos = LADOS.some((l) => params.paredes?.[l]?.jabalconesUniones || ['extremos', 'todos'].includes(params.paredes?.[l]?.diagonalesPorPlanta));
  if (catalogo && pideRefuerzos) {
    const sacadas = new Set(params.piezasEliminadas ?? []);
    // v1.130 (Leandro: "al cambiar el tipo de perfil no lo cambia"): se generan después de lo hecho a mano, así que sus
    // ediciones (perfil, moverlas, recortarlas) se les aplican acá.
    const ediciones = params.piezasEditadas ?? {};
    const extra = refuerzosAutomaticos(final, listarPiezas(final), catalogo, params).filter((p) => !sacadas.has(p.id))
      .map((p) => (ediciones[p.id] ? { ...aplicarEdicion(p, ediciones[p.id]), editada: true } : p));
    if (extra.length) final.jabalcones = [...(final.jabalcones ?? []), ...extra];
  }
  // v1.135 (Leandro: "tengo que poder agregar jabalcones en cualquier columna… las paredes del baño"): los jabalcones
  // elegidos en una columna cualquiera (de afuera o de adentro). Con lo hecho a mano aplicado, y nunca encima de otro.
  if (catalogo && (params.jabalconesColumna ?? []).length) {
    const sacadas = new Set(params.piezasEliminadas ?? []);
    const ediciones = params.piezasEditadas ?? {};
    const todas = listarPiezas(final);
    const yaHay = todas.filter(esDiagonalOJabalcon);
    const r = generarJabalconesColumna(params.jabalconesColumna, todas, catalogo, medidasJabalcon(params.jabalcon), final.paredes ?? []);
    const extra = r.piezas.filter((p) => !sacadas.has(p.id) && !yaHay.some((j) => seSuperponen(j, p)))
      .map((p) => (ediciones[p.id] ? { ...aplicarEdicion(p, ediciones[p.id]), editada: true } : p));
    if (extra.length) final.jabalcones = [...(final.jabalcones ?? []), ...extra];
    final.jabalconesColumnaOmitidos = r.omitidos;
  }
  // v1.130: los jabalcones que cruzan una faja: se anota cuál y, los que Leandro eligió, arrancan sobre ella.
  if (catalogo && (final.jabalcones ?? []).length) final.jabalcones = jabalconesSobreFajas(final, listarPiezas(final), catalogo, params.jabalconesSobreFaja ?? []);
  // v1.119 (Leandro: "veo perfiles que se ven arriba del revestimiento"): el panel del techo apoya en lo más alto de
  // la estructura del techo (antes iba a una altura fija y algunos perfiles lo atravesaban en el 3D).
  if (catalogo) Object.assign(final, apoyarPanelDelTecho(final, catalogo));
  // v1.120 (Leandro: "los paneles van atornillados al exterior de los perfiles, los cubren por completo para abajo y para
  // arriba, haciéndole la mueca de donde sale el soporte para el alero"): cada pared se reviste de la cara de abajo de
  // su pieza más baja a la de arriba de la más alta (con el techo), con una mueca donde algo sale al alero.
  // v1.121: cada pared elige si baja y si sube (ej. con zócalo, no baja).
  const opcionesRevestimiento = Object.fromEntries(LADOS.map((l) => [l, {
    baja: params.paredes?.[l]?.revestimientoBaja !== false, sube: params.paredes?.[l]?.revestimientoSube !== false,
    altoChapa: params.paredes?.[l]?.altoChapa ?? null }])); // v1.204: lo que cubre la chapa, medido en obra
  if (catalogo && params.revestirTodo !== false) Object.assign(final, revestirParedes(final, listarPiezas(final), catalogo, opcionesRevestimiento));
  // v1.186.2 (Leandro: "¿los tornillos los está calculando poniendo una fila por perfil?"): una fila por cada perfil
  // acostado que la chapa cruza, y la distancia entre apoyos (motor/tornillosDeChapa.js).
  final.tornillosChapa = tornillosDeChapa(final, listarPiezas(final), completarPaneles(params.panelesAtornillados).tornillosPorMetro);
  // v1.164 (Leandro: "seleccionar varias piezas y dejarlas como 'Pared Frente'"): las paredes corregidas a mano, al final
  // de todo (así valen también para los jabalcones automáticos y los tramos).
  // v1.169: antes, la que está en el plano de otra pared (anotada mal) pasa a ser de esa pared.
  const planos = planosDeParedes(listarPiezas(final));
  Object.assign(final, transformarPiezas(final, (p) => conParedDondeEsta(p, planos)));
  const conParedes = Object.keys(params.paredesAMano ?? {}).length
    ? { ...final, ...transformarPiezas(final, (p) => conParedesAMano(p, params.paredesAMano)) } : final;
  if (conParedes !== final) Object.assign(final, conParedes);
  final.unionesPieza = params.unionesPieza ?? {}; // v1.86: cómo se une cada pieza donde se corta (para el presupuesto)
  final.crucesElegidos = params.crucesElegidos ?? {}; // v1.88: y lo elegido en cada cruce (la unión de ese cruce manda)
  return final;
}

/**
 * v1.86 (Leandro: "dónde están empalmados los hierros"): a cada pieza larga con el empalme elegido a mano (o ya hecho
 * en obra) se le anota dónde (`empalmeFijo`: m desde su punta `desde`); el optimizador de cortes lo respeta.
 */
function aplicarEmpalmesElegidos(e, empalmes = {}) {
  const lista = Object.entries(empalmes ?? {}).filter(([, v]) => v?.en?.length);
  if (lista.length === 0) return e;
  const porId = new Map(lista);
  return transformarPiezas(e, (p) => (porId.has(p.id) ? { ...p, empalmeFijo: porId.get(p.id).en, empalmeHecho: Boolean(porId.get(p.id).hecho) } : p));
}

/**
 * v1.83: las piezas que se midieron en obra quedan de esa medida (v1.184.2: se corre la punta libre; la soldada queda
 * donde está). Guardan `largoPlano` (la del cálculo) para mostrar la diferencia.
 */
function aplicarMedidasReales(e, avance = {}) {
  const conMedida = Object.entries(avance ?? {}).filter(([, v]) => v?.medidaReal > 0);
  if (conMedida.length === 0) return e;
  const medidas = new Map(conMedida.map(([id, v]) => [id, v.medidaReal]));
  const todas = listarPiezas(e); // v1.184.2: para saber cuál punta está soldada
  return transformarPiezas(e, (p) => {
    const medida = medidas.get(p.id);
    if (!medida || !(p.largo > 0) || Math.abs(medida - p.largo) < 1e-6) return p;
    // v1.132: un jabalcón de cara a cara se achica o se agranda hacia su esquina (sigue tocando las dos caras).
    if (p.tipo === 'jabalcon' && p.puntas) {
      const { editada: _e, original: _o, ...conMedida } = aplicarEdicion(p, { recorteFin: p.largo - medida }); // eslint-disable-line no-unused-vars
      return { ...conMedida, largoPlano: p.largo, medidaReal: true, ...(p.editada ? { editada: true, original: p.original } : {}) };
    }
    // v1.157 (Leandro: "poniendo el largo del larguero se despega del borde de piso del segundo piso"): una zanca queda
    // soldada arriba (a la viga de cierre): con la medida real se corre su PIE, no su punta de arriba.
    // v1.184.3: solo para medidas reales viejas (desde v1.183.4 la medida real de la zanca cambia la pisada y no se guarda);
    // la tarjeta de la zanca ofrece "Llevar el pie hasta esa medida".
    if (p.tipo === 'zanca') {
      const [alta, baja] = p.hasta[1] >= p.desde[1] ? [p.hasta, p.desde] : [p.desde, p.hasta];
      const pie = alta.map((v, i) => v + ((baja[i] - v) / p.largo) * medida);
      const [d, h] = p.hasta[1] >= p.desde[1] ? [pie, alta] : [alta, pie];
      return { ...p, ...pieza(p.id, p.tipo, p.grupos, d, h), largoPlano: p.largo, medidaReal: true };
    }
    // v1.184.2 (auditoría, punto 6): se corre la punta libre (la soldada queda donde está).
    const punta = puntaQueSeMueve(p, todas);
    const { desde, hasta } = conLaMedida(p, medida, punta);
    return { ...p, ...pieza(p.id, p.tipo, p.grupos, desde, hasta), largoPlano: p.largo, medidaReal: true, puntaMedida: punta };
  });
}

/**
 * v1.22: cada pieza de una pared sabe qué perfil le eligió esa pared.
 *   - columna de dos paredes (esquina)  -> `esquina: true` (va al renglón "Columnas de esquina");
 *   - columna, horizontal, montante, solera y marco de piso de UNA pared con perfil propio
 *     -> `perfilPared: <id del perfil>` (el presupuesto la cotiza con ese perfil).
 * Se marca DESPUÉS de las ediciones a mano (que rearman la pieza); las editadas conservan id y grupos.
 */
const CAMPO_DE_TIPO = {
  columna: 'perfilColumnas',
  horizontal: 'perfilHorizontales',
  montante: 'perfilMontantes', sosten: 'perfilMontantes', 'montante-dintel': 'perfilMontantes', 'montante-antepecho': 'perfilMontantes',
  solera: 'perfilMarcos', 'marco-piso': 'perfilMarcos',
};
/**
 * v1.177 (Leandro: "los pisos los veo unificados y en el segundo piso no pude poner: Transversal de piso · 0,55 m ·
 * Perfil C"): una pieza de piso agregada a mano (copiada de la planta baja) que quedó a la altura del entrepiso es del
 * piso 2: "Transversal de piso 2", en el grupo Piso 2 y en su renglón. Sigue de hierro (no toma la madera del piso 2).
 */
const DEL_PISO_2 = { piso: 'piso2', 'transv-piso': 'transv-piso2', 'marco-piso': 'marco-piso2' };
export const MARGEN_PISO_2 = 0.4; // m por debajo del entrepiso que todavía cuentan como "del piso 2"
export function agregadasEnSuPiso(e) {
  const y = e.entrepiso?.y;
  if (!(y > 0)) return e;
  return { ...e, ...transformarPiezas(e, (p) => {
    const nuevo = DEL_PISO_2[p.tipo];
    if (!p.agregada || !nuevo || !p.grupos?.includes('piso')) return p;
    if ((p.desde[1] + p.hasta[1]) / 2 < y - MARGEN_PISO_2) return p;
    // El renglón: el del tipo nuevo si tenía el de siempre (un tirante de hierro sigue en el de hierro).
    const insumo = p.insumo === INSUMO_DE_TIPO[p.tipo] && nuevo !== 'piso2' ? INSUMO_DE_TIPO[nuevo] : p.insumo;
    return { ...p, tipo: nuevo, grupos: p.grupos.map((g) => (g === 'piso' ? 'piso2' : g)), insumo, deOtroPiso: true };
  }) };
}

function marcarPerfilesDePared(e, params) {
  const mesadas = new Map((params.mesadas ?? []).map((m) => [String(m.id), m]));
  return transformarPiezas(e, (p) => {
    // v1.38: la pieza de una mesada lleva el perfil de su mesada (también después de editarla a mano).
    // v1.42.1: tirantes de madera (van al presupuesto por metro y se dibujan de madera).
    // v1.177 (Leandro: "al figurar que es de madera (no es así) me lo quita"): no es de madera la que tiene un perfil
    // elegido a mano, la que se pasó a otro renglón (no el de tirantes) ni la agregada que vino del otro piso.
    const esTirante = (p.tipo === 'piso' && params.tirantesPiso === 'madera') || (p.tipo === 'piso2' && params.tirantesPiso2 === 'madera');
    const deHierroAMano = p.ladoPared === 'editada a mano' || p.deOtroPiso
      || (p.insumo && ![INSUMO_DE_TIPO.piso, INSUMO_DE_TIPO.piso2].includes(p.insumo));
    if (esTirante && !deHierroAMano) return { ...p, madera: true };
    if (p.madera) p = { ...p, madera: false }; // la marcó una pasada anterior (antes de su edición)
    if (p.tipo === 'tabique') { // v1.41: el perfil elegido para ese tabique
      const t = (params.tabiques ?? []).find((x) => String(x.id) === p.id.split(':')[1]);
      const nivel = t?.nivel ?? 'piso';
      return t?.perfil ? { ...p, perfilPared: t.perfil, ladoPared: t.nombre, tabique: t.id, nivel } : { ...p, tabique: t?.id, nivel };
    }
    if (p.tipo === 'mesada') {
      const m = mesadas.get(p.id.split(':')[1]);
      const nivel = m?.nivel ?? 'piso'; // v1.44: para ocultar lo del piso 2 en las vistas por partes
      return m?.perfil ? { ...p, perfilPared: m.perfil, ladoPared: m.nombre, mesada: m.id, nivel } : { ...p, mesada: m?.id, nivel };
    }
    const campo = CAMPO_DE_TIPO[p.tipo];
    if (!campo) return p;
    // v1.87 (Leandro: "tampoco actualiza el color de mi pieza editada"): el perfil elegido a mano en la pieza manda;
    // antes el de su pared lo pisaba (y la pieza seguía con el perfil y el color de antes).
    if (p.ladoPared === 'editada a mano') return p;
    // El marco de piso está en el grupo 'piso'; su pared sale del id (marco-piso:A).
    const ladosDeLaPieza = p.tipo === 'marco-piso' ? [p.id.split(':')[1]] : p.grupos.filter((g) => LADOS.includes(g));
    if (p.tipo === 'columna' && ladosDeLaPieza.length >= 2) return { ...p, esquina: true };
    if (ladosDeLaPieza.length !== 1) return p;
    const perfil = params.paredes?.[ladosDeLaPieza[0]]?.[campo];
    return perfil ? { ...p, perfilPared: perfil, ladoPared: ladosDeLaPieza[0] } : p;
  });
}

// ---------------- Medida <-> cantidad, para la pantalla (v1.27) ----------------

/**
 * Lo que da un campo de separación con los datos actuales: cuántas piezas y cada cuánto.
 * Sirve para mostrar "= 4 columnas" al cargar por medida y "cada 2,50 m" al cargar por cantidad.
 * @returns {{ cantidad: number|null, separacion: number|null, porVano?: boolean }}
 *   null cuando depende de cada tramo (montantes, columnas del borde libre).
 */
export function infoSeparacion(params, ruta) {
  const campo = CAMPOS_CON_CANTIDAD[ruta];
  if (!campo || campo.modo === 'porVano' || ruta === 'separacionColumnasEntrepiso') {
    // Montantes (por vano) y columnas del borde libre (un largo por borde): no hay un único largo.
    return { cantidad: cantidadDe(params, ruta), separacion: null, porVano: campo?.modo === 'porVano' };
  }
  const largo = largoDeCampo(params, geometriaLados(params), ruta);
  if (!(largo > 0)) return { cantidad: null, separacion: null };
  if (ruta === 'separacionCorreasTecho') return infoCorreasTecho(params, largo);
  const separacion = separacionDe(params, ruta, largo);
  if (!(separacion > 0)) return { cantidad: 0, separacion: 0 };
  if (campo.modo === 'conExtremos') {
    // Columnas: repartir() las deja parejas, así que la separación real puede ser menor que la cargada.
    const cantidad = repartir(largo, separacion).length;
    return { cantidad, separacion: largo / (cantidad - 1) };
  }
  return { cantidad: interiores(largo, separacion).length, separacion };
}

/**
 * v1.180: dónde van las correas del medio (sin las de los bordes), medido SOBRE LA VIGA desde el eje de la pared baja.
 * Si hay lista a mano (params.correasTechoA), esa (ordenada, solo las que caen entre las dos paredes); si no, parejas
 * por separación o por cantidad, como siempre.
 */
export function correasDelMedio(params) {
  const luz = luzTecho(params);
  const pendiente = params.pendienteTecho / 100;
  const factor = Math.sqrt(1 + pendiente * pendiente);
  const aMano = Array.isArray(params.correasTechoA) ? params.correasTechoA.filter((d) => Number.isFinite(d)) : [];
  if (aMano.length) return [...new Set(aMano.map((d) => Number(d.toFixed(3))))].sort((a, b) => a - b).filter((d) => d > EPSILON && d < luz * factor - EPSILON);
  const paso = cantidadDe(params, 'separacionCorreasTecho') !== null ? separacionDe(params, 'separacionCorreasTecho', luz) : params.separacionCorreasTecho / factor;
  if (!(paso > 0)) return [];
  // v1.185 (Leandro: "que las correas empiecen desde la parte más alta hasta la más baja"): con 'alto', la separación
  // se cuenta desde la pared alta (lo que sobra queda abajo, junto a la pared baja).
  const desdeArriba = params.correasTechoDesde === 'alto';
  return interiores(luz, paso).map((s) => (desdeArriba ? luz - s : s)).sort((a, b) => a - b).map((s) => Number((s * factor).toFixed(3)));
}

/** Correas del techo: la medida va sobre la pendiente, el reparto sobre la luz horizontal. */
function infoCorreasTecho(params, luz) {
  const pendiente = params.pendienteTecho / 100;
  const factor = Math.sqrt(1 + pendiente * pendiente);
  const porCantidad = cantidadDe(params, 'separacionCorreasTecho') !== null;
  const paso = porCantidad ? separacionDe(params, 'separacionCorreasTecho', luz) : params.separacionCorreasTecho / factor;
  if (!(paso > 0)) return { cantidad: null, separacion: null };
  return { cantidad: interiores(luz, paso).length + 2, separacion: paso * factor };
}

/** Largo en el que se reparte cada campo (el mismo que usa el motor). */
function largoDeCampo(params, lados, ruta) {
  const [, lado, nombre] = ruta.split('.');
  if (nombre === 'separacionVerticales') return lados[lado].largo;
  if (nombre === 'separacionHorizontales') return Math.max(...alturasPared(lados[lado], params));
  if (ruta === 'separacionVigasTecho') return lados[params.caidaTecho].largo;
  if (ruta === 'separacionCorreasTecho') return luzTecho(params);
  const rect = ruta.endsWith('2') ? rectanguloEntrepiso(params, lados) : rectanguloPlanta(params);
  if (!rect) return 0;
  const cruzanV = rect.largoV <= rect.largoU;
  const reparto = cruzanV ? rect.largoU : rect.largoV;
  const luz = cruzanV ? rect.largoV : rect.largoU;
  return ruta.startsWith('separacionTransversales') ? luz : reparto;
}

/**
 * v1.103: dónde están las columnas de una pared (m desde la punta 1), para elegir en cuáles van jabalcones.
 */
export function columnasDePared(params, lado) {
  const lados = geometriaLados(params);
  return columnasDeLado(lado, lados, posicionesDeColumnas(params, lados));
}
