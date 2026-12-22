// ==========================================================
// VALORES POR DEFECTO DEL LOFT DE REFERENCIA
// Los usan la app (estado inicial / "Restablecer") y los tests.
// ==========================================================

import { GRADA_INICIAL } from './grada.js';
import { MONTAJE_INICIAL } from './montaje.js';
import { ESCALERA_INICIAL } from './escalera.js';
import { TERRENO_INICIAL } from './terreno.js';
import { OBRA_CIVIL_INICIAL } from './obraCivil.js';
import { EQUIPOS_INICIALES } from './equipos.js';
import { UNIONES_INICIALES } from './uniones.js';
import { EJES_INICIALES, PILOTIN_INICIAL } from './ejes.js';
import { SOL_INICIAL } from './sol.js';
import { CIERRE_INICIAL } from './cierre.js';

/** Configuración de una pared (panel). */
export const PARED_INICIAL = {
  separacionVerticales: 2.5, // columnas a lo largo de la pared (eje X)
  separacionHorizontales: 0.8, // horizontales (fajas) en altura (eje Y)
  separacionMontantes: 0, // v1.17: montantes (verticales livianos) entre columnas; 0 = sin
  riostras: 'no', // v1.17: riostras en cruz: 'no' | 'extremos' | 'todos'
  jabalcones: [], // v1.103: [{ columna, donde: 'abajo' | 'arriba', hacia: 'p1' | 'p2' }] (ver jabalcones.js)
  panel: 'panelMuros', // revestimiento exterior: id del tipo (ver TIPOS_PANEL_INICIALES en presupuesto.js)
  panelInterior: '', // revestimiento interior (v1.15): id del tipo, '' = sin
  tramosPanel: [], // v1.96: [{ desde, hasta, panel }] otro panel en una parte de la pared (ver tramosPanel.js)
  sentidoPanel: 'izqDer', // v1.99: de qué lado se empieza a montar el revestimiento ('izqDer' | 'derIzq'), vista desde afuera
  etiqueta: '', // texto del cartel en el 3D; '' = nombre automático (Frente, Lateral…)
  mostrarEtiqueta: true,
  // v1.22: perfiles propios de esta pared (id de la lista de perfiles); '' = el general de Materiales.
  perfilColumnas: '',
  perfilHorizontales: '',
  perfilMontantes: '',
  perfilMarcos: '', // marco de piso y solera de esta pared
};

export const PARAMS_INICIALES = {
  // Planta y altura
  largo: 7.5, // lados A y C (eje X)
  ancho: 4.5, // lados B y D (eje Z)
  altura: 4.5, // altura del lado bajo del techo
  elevacion: 0.5, // piso sobre el terreno
  viento: 1, // v1.103: presión de viento (kN/m²) para estimar cuánto se mueve la estructura (ver rigidez.js)
  jabalcon: { alto: 0.91, horizontal: 0.77, largaHorizontal: 0 }, // v1.103: medidas de los jabalcones (m): sube por la columna / se aleja de ella
  ladoFrente: 'A',

  // Paredes: una configuración por lado
  paredes: {
    A: { ...PARED_INICIAL },
    B: { ...PARED_INICIAL },
    C: { ...PARED_INICIAL },
    D: { ...PARED_INICIAL },
  },

  // Pisos
  separacionPiso: 0.4,
  ladoEntrepiso: 'D', // lateral izquierdo si el frente es A
  anchoEntrepiso: 3, // profundidad del entrepiso (desde la pared donde se apoya)
  largoEntrepiso: 0, // 0 = ocupa todo el lado; si no, entrepiso parcial (v1.14)
  referenciaEntrepiso: 'izquierda', // desde qué esquina se mide la distancia (como las aberturas)
  distanciaEntrepiso: 0, // distancia de esa esquina al comienzo del entrepiso
  separacionColumnasEntrepiso: 2.5, // columnas del borde libre cada X m (0 = solo en las puntas)
  separacionPiso2: 0.4,
  separacionTransversalesPiso: 1.5, // 0 = sin transversales (la define el herrero)
  separacionTransversalesPiso2: 1.5,
  // v1.42.1: tirantes de hierro o de madera (con las transversales de perfil C abajo) y cubierta de OSB o machimbre.
  tirantesPiso: 'hierro', tirantesPiso2: 'hierro', cubiertaPiso: 'osb', cubiertaPiso2: 'osb',
  desperdicioPlacas: 10, // v1.79: % de recortes que se suma a las placas OSB y al machimbre de los pisos

  // Techo a una agua
  caidaTecho: 'C', // cae hacia el fondo si el frente es A
  pendienteTecho: 10, // %
  separacionVigasTecho: 1,
  separacionCorreasTecho: 0.8,
  panelTecho: 'panelTecho',
  tramosPanelTecho: [], // v1.96: [{ desde, hasta, panel }] otro panel en una parte del techo
  sentidoPanelTecho: 'izqDer', // v1.99
  // v1.35.1: alero de cada lado (m, 0 = sin) y si vigas y correas llegan al borde del alero o terminan en la estructura.
  alero: { A: 0, B: 0, C: 0, D: 0 },
  aleroVigas: 'alero', // 'alero' | 'estructura'
  aleroCorreas: 'alero',

  // Compras
  excedenteBarras: 1, // % que las barras traen de más (vienen entre 1 % y 2 % más largas)
  mermaCorte: 3, // v1.68: mm que se lleva el disco en cada corte (antes fijo)
  retazoMinimo: 0.3, // v1.68: m: un sobrante desde este largo es un retazo que se guarda (antes fijo)
  empalmesSobreApoyo: true, // v1.68: la unión de una pieza empalmada cae sobre un apoyo (si no, donde rinda más)
  compartirCortes: true, // v1.19.1: renglones del mismo perfil cortan de las mismas barras
  proveedorElegido: '', // v1.25: id del proveedor con el que se calcula ('' = el primero); 'mas-barato' = cada material al menor precio
  formaPago: 'efectivo', // v1.25: 'efectivo' | 'tarjeta'
  techoConBorde: true,
  correasTechoDesde: 'bajo', // v1.185: desde qué pared se cuenta la separación de las correas ('bajo' | 'alto')
  correasTechoA: [], // v1.180: correas del medio a mano (m sobre la viga desde la pared baja); [] = parejas
  vigasTechoExtra: { en: [], doble: false, perfil: '' }, // v1.186.3: vigas extra a mano (m desde la punta 1 del lado bajo)
  techoApilado: false, // v1.197: borde abajo, vigas encima, correas encima de las vigas (cada uno con el alto de su perfil)
  correasSobreMarco: false, // v1.118: true = las correas (también las de las puntas) van apoyadas ARRIBA del marco
  alturaPiso2: 2.3, // v1.28: altura del piso 2 desde el piso de planta baja (antes fija)
  filaColumnasEntrepiso: false, // v1.28: fila de columnas con viga en el medio del entrepiso
  columnasEntrepisoHastaPiso2: false, // v1.28: las columnas del entrepiso terminan en el piso 2 (si no, suben al techo) // v1.28: marco perimetral del techo (vigas de las puntas + correas de los bordes)
  cantidades: {}, // v1.27: separaciones cargadas por CANTIDAD { 'paredes.A.separacionVerticales': 4 } (sin clave = por medida)

  // Fundación
  // v1.35: zapata bajo cada pilotín. profundidad = del nivel del terreno al fondo de la zapata.
  zapata: { activa: false, lado: 0.6, alto: 0.3, profundidad: 0.8 },
  // v1.36: forma y medida del pilotín (diámetro o lado) y ejes (modulación, vigas sobre columnas, pilotines bajo columnas).
  pilotin: { ...PILOTIN_INICIAL },
  ejes: { ...EJES_INICIALES },
  filasPilotines: 4,
  pilotinesPorFila: 3,

  // Piezas que el usuario eliminó a mano (IDs de motor/estructura.js)
  tipoProyecto: 'construccion', // 'construccion' | 'grada' | 'montaje'
  grada: { ...GRADA_INICIAL }, // solo se usa si tipoProyecto = 'grada'
  montaje: structuredClone(MONTAJE_INICIAL), // solo se usa si tipoProyecto = 'montaje'
  piezasEliminadas: [],
  piezasDescartadas: [], // v1.185
  piezasAgregadas: [], // v1.16: [{ id: 'agr:1', tipo, grupos, desde, hasta, insumo }] (duplicadas a mano)
  puntasAgregadas: {}, // v1.109: { 'agr:3': { desde: 'cara' } } dónde llega cada punta de una agregada (ver puntasAgregadas.js)
  sostenes: {}, // v1.117: { idFaja: { cantidad } | { cada } } verticales de sostén debajo de las fajas
  planoCongelado: null, // v1.109: { fecha, claves } lo hecho a mano hasta esa fecha, congelado (ver limpiarProyecto.js)
  piezasEditadas: {}, // { idPieza: { recorteInicio, recorteFin, moverX, moverY, moverZ, perfil } }
  avancePiezas: {}, // v1.83: { idPieza: { instalada, verificada, medidaReal } } (ver motor/armado.js)
  piezasEnteras: [], // v1.86: las que pasan de largo en sus cruces (elegidas a mano)
  unionesPieza: {}, // v1.86: { idPieza: 'cubrejunta' | 'chapa' } cómo se une donde se corta
  crucesElegidos: {}, // v1.88: { 'idA|idB': { forma, entera | abajo + mueve, union } } lo elegido en cada cruce
  empalmesPieza: {}, // v1.86: { idPieza: { en: [m], hecho } } dónde va (o fue) el empalme

  // Escalera al borde del entrepiso (ver motor/escalera.js)
  escalera: { ...ESCALERA_INICIAL },

  // v1.32: el lote y lo que hay en él (ver motor/terreno.js). activo: false = sin terreno.
  terreno: structuredClone(TERRENO_INICIAL),
  // v1.37: dónde está la obra para calcular el sol (latitud, longitud, huso horario). De fábrica: Mercedes.
  sol: { ...SOL_INICIAL },

  // v1.33: cómo se unen las piezas que se cruzan (ver motor/uniones.js). 'red' = se descuenta el perfil entero.
  uniones: structuredClone(UNIONES_INICIALES),

  // v1.38: interiores (ver motor/interiores.js). Mesadas con estructura y revestimiento; muebles para dimensionar.
  mesadas: [],
  muebles: [],
  equipos: structuredClone(EQUIPOS_INICIALES), // v1.58: aires, salamandra y solar (ver motor/equipos.js)
  instalaciones: { puntos: [], tramos: [], precios: {} }, // v1.57: eléctrica, agua, desagües y gas (ver motor/instalaciones.js)
  obraCivil: structuredClone(OBRA_CIVIL_INICIAL), // v1.56: hormigón, tapial, pilar de luz y pozo (ver motor/obraCivil.js)
  finanzas: { compromisos: [], acreedores: [] }, // v1.54: terreno en cuotas, créditos y acreedores (ver motor/finanzas.js)
  seguimiento: { rubros: [] }, // v1.47: pagos, contratos y avance de la obra (ver motor/seguimiento.js)
  cierre: CIERRE_INICIAL, // v1.46: ver motor/cierre.js (v1.53: con la mano de obra por segmento)
  personas: [], // v1.45: gente para recorrer la casa en el 3D (ver motor/personas.js)
  tabiques: [], // v1.41: divisiones de Durlock (ver motor/tabiques.js)
};

export const ABERTURAS_INICIALES = [
  { id: 1, tipo: 'puerta', lado: 'A', ladoReferencia: 'izquierda', offsetHorizontal: 1, alturaAntepecho: 0, ancho: 0.9, alto: 2.05 },
  { id: 2, tipo: 'ventana', lado: 'A', ladoReferencia: 'derecha', offsetHorizontal: 1.2, alturaAntepecho: 1.1, ancho: 1.5, alto: 0.6 },
];
