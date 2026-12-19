// ==========================================================
// CONSTANTES DEL SISTEMA CONSTRUCTIVO (loft steel frame)
// ----------------------------------------------------------
// Todos los "números mágicos" viven acá, con nombre y unidad.
// Si cambia un supuesto de obra, se cambia en un solo lugar.
// Todas las medidas están en METROS salvo que se indique.
// ==========================================================

// Altura del piso del entrepiso (piso 2) medida desde el piso del loft.
export const ALTURA_PISO_2 = 2.3; // altura del piso 2 por defecto (v1.28: se puede cambiar, params.alturaPiso2)
// v1.154: el piso terminado (con la placa) queda 9 cm arriba del eje de la estructura del piso, en los dos pisos.
// Lo usan los muebles, los tabiques y la escalera (que va de piso terminado a piso terminado).
export const ALTO_PISO_TERMINADO = 0.09;

// Espesor que se pierde en cada corte con disco (kerf = ancho del disco).
export const MERMA_POR_CORTE = 0.003;

// Placa OSB comercial: 2,44 m x 1,22 m.
export const PLACA_OSB = { largo: 2.44, ancho: 1.22 };

// Desperdicio estimado al cortar placas OSB (recortes en bordes y huecos).
export const DESPERDICIO_PLACAS = 0.1; // 10 % (de fábrica; v1.79: se cambia en Estructura → Piso, params.desperdicioPlacas)

// Los 4 lados de la planta, en orden recorriendo el perímetro.
// El nombre (frente, fondo, laterales) depende de cuál se elija como frente.
export const LADOS = ['A', 'B', 'C', 'D'];

// IDs fijos del catálogo: el cálculo sabe qué insumo usar para cada pieza.
export const INSUMO = {
  COLUMNA: 'columna',
  COLUMNA_ESQUINA: 'columnaEsquina', // v1.22: las de esquina son de dos paredes: perfil propio
  COLUMNA_ENTREPISO: 'columnaEntrepiso', // v1.28: las que sostienen el entrepiso (fuera de las paredes)
  MONTANTE: 'montante', // vertical liviano entre columnas (v1.17)
  MARCO_ABERTURA: 'marcoAbertura', // dintel, jambas y alféizar de puertas y ventanas (v1.14.1)
  MARCO: 'marco', // v1.28: solo las soleras (arriba de las paredes); antes también el marco de piso
  BORDE_PISO: 'bordePiso', // v1.28: marco de piso de planta baja y entrepiso
  PISO: 'piso',
  PISO_2: 'piso2',
  VIGA_CIERRE: 'vigaCierre', // borde libre del entrepiso (v1.14)
  TRANSVERSAL_PISO: 'transversalPiso',
  TRANSVERSAL_PISO_2: 'transversalPiso2',
  CORREA: 'correa',
  VIGA_TECHO: 'vigaTecho',
  CORREA_TECHO: 'correaTecho',
  BORDE_TECHO: 'bordeTecho', // v1.28: marco perimetral del techo (vigas de las puntas + correas de los bordes)
  OSB: 'osb',
  PILOTIN: 'pilotin',
  HORMIGON_ZAPATA: 'hormigonZapata', // v1.35: hormigón de las zapatas (m³)
  EXCAVACION: 'excavacion', // v1.35: excavación de los pozos de las zapatas (m³)
  ESTRUCTURA_MESADA: 'estructuraMesada', // v1.38: perfiles de las mesadas (barras con cortes)
  TAPA_MESADA: 'tapaMesada', // v1.38: tapa de las mesadas (m²)
  ESTANTE_MESADA: 'estanteMesada', // v1.38: estantes bajo mesada (m²)
  BACHA_SIMPLE: 'bachaSimple', // v1.40: bachas de cocina en la mesada (u)
  BACHA_DOBLE: 'bachaDoble',
  ESTRUCTURA_TABIQUE: 'estructuraTabique', // v1.41: perfiles de los tabiques
  PUERTA_PLACA: 'puertaPlaca', // v1.41: puertas de abrir de los tabiques (u)
  PUERTA_GRANERO: 'puertaGranero', // v1.41: puertas corredizas tipo granero, con riel (u)
  TIRANTE_MADERA: 'tiranteMadera', // v1.42.1: tirantes de madera de planta baja (m)
  TIRANTE_MADERA_2: 'tiranteMadera2', // v1.42.1: tirantes de madera del entrepiso (m)
  MACHIMBRE: 'machimbre', // v1.42.1: machimbre clavado sobre los tirantes (m²)
  FENOLICO_PISO: 'fenolicoPiso', // v1.127: placas fenólicas del piso (planta baja)
  FENOLICO_PISO_2: 'fenolicoPiso2', // v1.127: y del entrepiso (cada uno con su espesor y su precio)
  BORDE_PISO_2: 'bordePiso2', // v1.43.1: borde del entrepiso con su propio perfil (antes compartía el de planta baja)
  ZANCA: 'zanca',
  APOYO_ESCALON: 'apoyoEscalon',
  COLUMNA_ESCALERA: 'columnaEscalera',
  ESCALON: 'escalon',
  PISO_DESCANSO: 'pisoDescanso',
  RIOSTRA: 'riostra', // escalera y grada
  JABALCON: 'jabalcon', // v1.102.1: diagonales cortas de una columna al piso o a la viga (riostra de esquina)
  // Grada
  GRADA_ZANCA: 'gradaZanca',
  GRADA_PARANTE: 'gradaParante',
  GRADA_APOYO: 'gradaApoyo',
  GRADA_VIGA: 'gradaViga',
  GRADA_ASIENTO: 'gradaAsiento',
  GRADA_PIE: 'gradaPie',
  GRADA_TABLON: 'gradaTablon', // asiento y pie del mismo tablón, o tablón único
  GRADA_UNION: 'gradaUnion', // caño bajo que une los parantes
  GRADA_RESPALDO: 'gradaRespaldo', // tabla de respaldo sobre la contrahuella
  GRADA_BULON: 'gradaBulon', // bulones para unir módulos
  GRADA_TORNILLO: 'gradaTornillo', // tornillos de tablones (filas atornillables)
  // Montaje industrial
  MONTAJE_PATA: 'montajePata',
  MONTAJE_MARCO: 'montajeMarco',
  MONTAJE_CHAPA_TANQUE: 'montajeChapaTanque',
  MONTAJE_CHAPA_MESA: 'montajeChapaMesa',
  MONTAJE_MADERA: 'montajeMadera',
  MONTAJE_SOLDADURA: 'montajeSoldadura',
  // v1.56: obra civil (pilotines hormigonados, tapial, pilar de luz, cámara y pozo; ver obraCivil.js)
  CEMENTO: 'cemento',
  ARENA: 'arena',
  PIEDRA: 'piedra',
  HIERRO_8: 'hierro8',
  HIERRO_6: 'hierro6',
  HIERRO_42: 'hierro42',
  LADRILLO_HUECO: 'ladrilloHueco',
  LADRILLO_COMUN: 'ladrilloComun',
  EXCAVACION_OBRA: 'excavacionObra',
  KIT_PILAR: 'kitPilar',
  // v1.80: el tapial (ladrillo a elegir y encofrado fenólico) y el portón corredizo de hierro
  LADRILLO_HUECO_8: 'ladrilloHueco8',
  LADRILLO_HUECO_18: 'ladrilloHueco18',
  BLOQUE_HORMIGON: 'bloqueHormigon',
  FENOLICO: 'fenolico',
  TIRANTE_ENCOFRADO: 'tiranteEncofrado',
  PORTON_BASTIDOR: 'portonBastidor',
  PORTON_CHAPA: 'portonChapa',
  PORTON_MALLA: 'portonMalla',
  PORTON_RIEL: 'portonRiel',
  PORTON_KIT: 'portonKit',
  // v1.86: uniones de los cruces que no van soldadas a tope
  CUBREJUNTA: 'cubrejunta',
  CHAPA_UNION: 'chapaUnion',
  // v1.76: Durlock de los tabiques (ver durlock.js): soleras PGU aparte de los montantes, tornillos, cinta y masilla.
  SOLERA_TABIQUE: 'soleraTabique',
  TORNILLO_T1: 'tornilloT1',
  TORNILLO_T2: 'tornilloT2',
  CINTA_JUNTAS: 'cintaJuntas',
  MASILLA_JUNTAS: 'masillaJuntas',
};

// Límites de los componentes de un montaje (ver motor/montaje.js).
export const LIMITES_COMPONENTE = {
  x: { min: -50, max: 50 },
  z: { min: -50, max: 50 },
};
export const LIMITES_MESA = {
  largo: { min: 0.3, max: 20 },
  ancho: { min: 0.3, max: 5 },
  alto: { min: 0.2, max: 5 },
  separacionPatas: { min: 0.5, max: 20, opcional: true }, // 0 = solo esquinas
  alturaMarcoInferior: { min: 0.05, max: 2 },
  separacionTravesanos: { min: 0.2, max: 5, opcional: true }, // 0 = sin
};
export const LIMITES_TANQUE = {
  diametro: { min: 0.2, max: 6 },
  largo: { min: 0.2, max: 20 },
  espesorChapa: { min: 0.5, max: 25 },
  alturaSoporte: { min: 0, max: 10 },
  apoyos: { min: 2, max: 8, entero: true },
};

// Límites de la grada (ver motor/grada.js).
export const LIMITES_GRADA = {
  filas: { min: 1, max: 30, entero: true },
  largoFila: { min: 1, max: 60 },
  huella: { min: 0.5, max: 1.2 },
  contrahuella: { min: 0.2, max: 0.6 },
  separacionPorticos: { min: 0.8, max: 4 },
  parantesCadaFilas: { min: 0, max: 30, entero: true },
  vigasPorFila: { min: 0, max: 3, entero: true },
  anchoAsiento: { min: 0.15, max: 0.6 },
  anchoPie: { min: 0.15, max: 0.6 },
  anchoTablon: { min: 0.1, max: 0.6 },
  tablonesPorFila: { min: 1, max: 6, entero: true },
  alturaUnion: { min: 0.05, max: 1 },
  anchoRespaldo: { min: 0.08, max: 0.6 },
  modulos: { min: 1, max: 20, entero: true },
};

// Límites de validación (ver motor/validacion.js).
// Evitan valores que cuelguen el visor (separación 0 => bucle infinito)
// o que no tengan sentido constructivo.
// `opcional: true` => el 0 se acepta y significa "no lleva".
export const LIMITES = {
  largo: { min: 2, max: 30 },
  ancho: { min: 2, max: 30 },
  altura: { min: 2.4, max: 8 },
  elevacion: { min: 0, max: 2 },
  separacionPiso: { min: 0.2, max: 2 },
  anchoEntrepiso: { min: 0, max: 30 },
  alturaPiso2: { min: 1.8, max: 7.5 }, // v1.28: desde el piso de planta baja
  largoEntrepiso: { min: 1, max: 30, opcional: true }, // 0 = todo el lado
  distanciaEntrepiso: { min: 0, max: 30 },
  separacionColumnasEntrepiso: { min: 0.5, max: 30, opcional: true }, // 0 = solo en las puntas
  separacionPiso2: { min: 0.2, max: 2 },
  separacionTransversalesPiso: { min: 0.3, max: 6, opcional: true },
  separacionTransversalesPiso2: { min: 0.3, max: 6, opcional: true },
  excedenteBarras: { min: 0, max: 5 }, // % que las barras traen de más sobre su largo nominal
  pendienteTecho: { min: 0, max: 60 }, // en %
  separacionVigasTecho: { min: 0.3, max: 3 },
  separacionCorreasTecho: { min: 0.2, max: 2 },
  filasPilotines: { min: 2, max: 20, entero: true },
  pilotinesPorFila: { min: 2, max: 20, entero: true },
};

// Límites de la configuración de cada pared (panel).
export const LIMITES_PARED = {
  separacionVerticales: { min: 0.3, max: 10 },
  separacionHorizontales: { min: 0.2, max: 2 },
  separacionMontantes: { min: 0.2, max: 5, opcional: true }, // v1.17: 0 = sin montantes
};

// Límites de la escalera (ver motor/escalera.js).
export const LIMITES_ESCALERA = {
  posicion: { min: 0, max: 30 },
  ancho: { min: 0.6, max: 1.5 },
  huella: { min: 0.2, max: 0.4 },
  contrahuellaObjetivo: { min: 0.12, max: 0.22 },
  alturaTotal: { min: 1, max: 6, opcional: true }, // 0 = automática
  apoyosPorEscalon: { min: 1, max: 3, entero: true },
  largoApoyo: { min: 0.1, max: 1.5 },
  apoyosIntermedios: { min: 0, max: 12, entero: true },
  espesorPeldano: { min: 0.015, max: 0.1 }, // v1.151: la madera del peldaño, de 1,5 a 10 cm
  largueros: { min: 1, max: 2, entero: true }, // v1.157: 1 zanca central o 2 largueros a los costados
  grosorPisoAbajo: { min: 0.005, max: 0.2, opcional: true }, // v1.157: a mano (0 = el de la placa)
  voladoPeldano: { min: 0, max: 0.2 }, // v1.158: la madera más allá de cada larguero
  grosorPisoArriba: { min: 0.005, max: 0.2, opcional: true },
  pisoFlotante: { min: 0.002, max: 0.03, opcional: true }, // v1.183.1: piso flotante a futuro, en los dos pisos
};

/**
 * v1.22: perfiles que puede cambiar cada pared (campo en params.paredes.<lado>)
 * y el renglón del catálogo que reemplaza cada uno.
 */
export const PERFILES_DE_PARED = {
  perfilColumnas: INSUMO.COLUMNA,
  perfilHorizontales: INSUMO.CORREA,
  perfilMontantes: INSUMO.MONTANTE,
  perfilMarcos: INSUMO.MARCO,
};
export const CAMPOS_PERFIL_PARED = Object.keys(PERFILES_DE_PARED);

/** v1.68: datos de corte del herrero (si faltan, los de fábrica: proyectos y pruebas de antes). */
export const LIMITES_CORTE = {
  mermaCorte: { min: 0, max: 10 }, // mm que se lleva el disco en cada corte
  retazoMinimo: { min: 0, max: 3 }, // m desde los que un sobrante es retazo (se guarda)
};
