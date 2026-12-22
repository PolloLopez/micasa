// ==========================================================
// MIGRACIÓN DE DATOS ENTRE VERSIONES
// ----------------------------------------------------------
// Los datos guardados (navegador o archivo .json) pueden venir de
// una versión anterior. Estas funciones los llevan a la forma actual
// SIN perder lo que el usuario cargó. Después igual se validan.
//
// v1.2 -> v1.3:
//   - separacionTransversales (una para todo) pasa a una por piso.
//   - cada pared y el techo eligen un tipo de panel.
//   - nuevo: excedenteBarras (% de largo extra de las barras).
//   - catálogo: el renglón "transversal" se divide en piso y piso 2;
//     los paneles pasan a ser "tipos de panel" con color.
// v1.4 -> v1.5:
//   - nuevo: piezasEliminadas (IDs de piezas quitadas a mano).
// v1.6 -> v1.7:
//   - nuevo: escalera (se agrega desactivada).
// v1.7 -> v1.8:
//   - escalera.escalonesHastaDescanso (un número) pasa a escalera.descansos (lista).
//   - nuevo: piezasEditadas (recortes, movimientos y perfil de piezas sueltas).
//   - cada pared: etiqueta del 3D (texto propio) y si se muestra.
// v1.8 -> v1.9:
//   - nuevo: tipoProyecto ('construccion' | 'grada') y datos de la grada.
//   - escalera.riostras (cruces entre parantes), desactivada.
// v1.11 -> v1.12:
//   - tipos de panel: colorInterior (cara de adentro); los viejos toman el gris claro de fábrica.
// v1.10 -> v1.11:
//   - nuevo: montaje industrial (componentes); los proyectos viejos traen el de ejemplo, sin usarlo.
// v1.16 -> v1.17:
//   - cada pared: separacionMontantes (0 = sin) y riostras ('no' | 'extremos' | 'todos').
//   - las aberturas pueden traer etiqueta y mostrarEtiqueta (si faltan: sin texto, se muestra el número).
// v1.15 -> v1.16:
//   - nuevo: piezasAgregadas (piezas duplicadas a mano, ver motor/piezasAgregadas.js).
// v1.14 -> v1.15:
//   - tipos de panel = revestimientos: venta (a medida / estándar), ancho útil, largo máximo, solape,
//     medida de placa, espesor y ubicación. Los viejos pasan a "a medida", 1 m de ancho útil.
//   - cada pared: panelInterior ('' = sin revestimiento interior).
// v1.13 -> v1.14:
//   - entrepiso parcial: largoEntrepiso (0 = todo el lado, como antes), referencia y distancia.
//   - separacionColumnasEntrepiso: los proyectos viejos toman la de las verticales de la pared
//     donde se apoya el entrepiso, que era la regla de antes => mismas columnas.
// ==========================================================

import { normalizarAvanceObra } from './avanceObra.js'; // v1.146
import { normalizarJabalconesColumna } from './jabalconesColumna.js'; // v1.135
import { normalizarTramosPanel } from './tramosPanel.js';
import { normalizarCrucesElegidos } from './crucesElegidos.js';
import { normalizarSostenes } from './sostenes.js';
import { normalizarPuntasAgregadas } from './puntasAgregadas.js';
import { normalizarPlanoCongelado } from './limpiarProyecto.js';
import { LADOS, INSUMO, CAMPOS_PERFIL_PARED, ALTURA_PISO_2 } from './constantes.js';
import { PARAMS_INICIALES } from './parametrosIniciales.js';
import { CATALOGO_FIJO, TIPOS_PANEL_INICIALES, ACCESORIOS_INICIALES, LIMITES_ACCESORIO } from './presupuesto.js';
import { ESCALERA_INICIAL } from './escalera.js';
import { completarTerreno } from './terreno.js';
import { completarUniones } from './uniones.js';
import { completarEjes, completarPilotin } from './ejes.js';
import { completarMesada, completarMueble } from './interiores.js';
import { completarPersona } from './personas.js';
import { completarCierre } from './cierre.js';
import { completarSeguimiento } from './seguimiento.js';
import { completarFinanzas } from './finanzas.js';
import { completarObraCivil } from './obraCivil.js';
import { completarInstalaciones } from './instalaciones.js';
import { completarEquipos } from './equipos.js';
import { completarTabique } from './tabiques.js';
import { completarSol } from './sol.js';
import { GRADA_INICIAL } from './grada.js';
import { MONTAJE_INICIAL } from './montaje.js';
import { REVESTIMIENTO_POR_DEFECTO, TIRA_ANGOSTA, LIMITES_REVESTIMIENTO, VENTAS, UBICACIONES, COBROS, RECORTES } from './revestimientos.js';
import { TIPOS_PERFIL, LIMITES_PERFIL, MATERIALES_PERFIL, revisarPerfil, armarListaDePerfiles } from './perfiles.js';
import { compradasValidas } from './loComprado.js'; // v1.193
import { conProveedores, FORMAS_DE_PAGO } from './proveedores.js';
import { completarConsumible } from './consumibles.js';
import { normalizarJabalcones, medidasJabalcon } from './jabalcones.js';
import { normalizarAvance, normalizarEnteras, normalizarUnionesPieza, normalizarEmpalmes } from './armado.js';

const esObjeto = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
const esColor = (c) => typeof c === 'string' && /^#[0-9a-fA-F]{6}$/.test(c);
const esPrecio = (n) => Number.isFinite(n) && n >= 0;

/** Completa/renombra parámetros de versiones anteriores. */
export function migrarParams(params) {
  if (!esObjeto(params)) return params;
  const nuevos = { ...params };

  if ('separacionTransversales' in nuevos) {
    nuevos.separacionTransversalesPiso ??= nuevos.separacionTransversales;
    nuevos.separacionTransversalesPiso2 ??= nuevos.separacionTransversales;
    delete nuevos.separacionTransversales;
  }
  nuevos.excedenteBarras ??= PARAMS_INICIALES.excedenteBarras;
  nuevos.mermaCorte ??= PARAMS_INICIALES.mermaCorte; // v1.68
  nuevos.retazoMinimo ??= PARAMS_INICIALES.retazoMinimo; // v1.68
  nuevos.empalmesSobreApoyo ??= true; // v1.68
  nuevos.compartirCortes = nuevos.compartirCortes !== false; // v1.19.1: por defecto sí (solo un false explícito lo apaga)
  // v1.25: con qué proveedor y forma de pago se calcula ('' = el primero de la lista).
  nuevos.proveedorElegido = typeof nuevos.proveedorElegido === 'string' ? nuevos.proveedorElegido : '';
  nuevos.formaPago = FORMAS_DE_PAGO.includes(nuevos.formaPago) ? nuevos.formaPago : 'efectivo';
  // v1.27: separaciones por cantidad (los proyectos viejos, todo por medida).
  nuevos.cantidades = esObjeto(nuevos.cantidades) ? nuevos.cantidades : {};
  nuevos.panelTecho ??= PARAMS_INICIALES.panelTecho;
  nuevos.tramosPanelTecho = normalizarTramosPanel(nuevos.tramosPanelTecho); // v1.96
  nuevos.sentidoPanelTecho = nuevos.sentidoPanelTecho === 'derIzq' ? 'derIzq' : 'izqDer'; // v1.99
  // v1.28: marco perimetral del techo. Los proyectos de antes no lo tenían (no se agregan piezas solas).
  nuevos.techoConBorde = nuevos.techoConBorde === true;
  nuevos.correasSobreMarco = nuevos.correasSobreMarco === true; // v1.118
  nuevos.techoApilado = nuevos.techoApilado === true; // v1.197
  // v1.180: correas del medio a mano (distancias sobre la viga desde la pared baja); [] = parejas.
  // v1.186.3: vigas extra del techo.
  {
    const v = nuevos.vigasTechoExtra;
    nuevos.vigasTechoExtra = {
      en: Array.isArray(v?.en) ? v.en.filter((d) => Number.isFinite(d) && d > 0 && d < 30).slice(0, 30) : [],
      doble: v?.doble === true,
      perfil: typeof v?.perfil === 'string' ? v.perfil : '',
    };
  }
  nuevos.correasTechoDesde = nuevos.correasTechoDesde === 'alto' ? 'alto' : 'bajo'; // v1.185
  nuevos.correasTechoA = Array.isArray(nuevos.correasTechoA)
    ? nuevos.correasTechoA.filter((d) => Number.isFinite(d) && d > 0 && d < 30).slice(0, 40) : [];
  // v1.28: altura del piso 2 (antes fija) y columnas del entrepiso.
  nuevos.alturaPiso2 = Number.isFinite(nuevos.alturaPiso2) ? nuevos.alturaPiso2 : ALTURA_PISO_2;
  nuevos.filaColumnasEntrepiso = nuevos.filaColumnasEntrepiso === true;
  nuevos.columnasEntrepisoHastaPiso2 = nuevos.columnasEntrepisoHastaPiso2 === true;
  nuevos.piezasEliminadas ??= []; // v1.5
  nuevos.piezasDescartadas ??= []; // v1.185: sacadas del techo eliminadas para siempre (no se listan en el aviso)
  // v1.7: los proyectos viejos se abren SIN escalera (no se agrega nada que no tenían).
  nuevos.escalera = esObjeto(nuevos.escalera) ? { ...ESCALERA_INICIAL, activa: false, ...nuevos.escalera } : { ...ESCALERA_INICIAL, activa: false };
  // v1.8: el descanso único de la L pasa a una lista de descansos.
  const escaleraGuardada = esObjeto(params.escalera) ? params.escalera : {};
  const { escalonesHastaDescanso, ...escaleraSinCampoViejo } = nuevos.escalera;
  nuevos.escalera = {
    ...escaleraSinCampoViejo,
    descansos: Array.isArray(escaleraGuardada.descansos) ? [...escaleraGuardada.descansos]
      : Number.isInteger(escalonesHastaDescanso) ? [escalonesHastaDescanso]
        : [...ESCALERA_INICIAL.descansos],
  };
  nuevos.terreno = completarTerreno(nuevos.terreno); // v1.32: los proyectos de antes, sin terreno
  // v1.35: zapatas (los proyectos de antes, sin zapata).
  nuevos.zapata = esObjeto(nuevos.zapata) ? { ...PARAMS_INICIALES.zapata, ...nuevos.zapata } : { ...PARAMS_INICIALES.zapata };
  // v1.35.1: aleros (los proyectos de antes, sin alero).
  nuevos.alero = Object.fromEntries(LADOS.map((l) => [l, Number.isFinite(nuevos.alero?.[l]) ? nuevos.alero[l] : 0]));
  nuevos.aleroVigas = nuevos.aleroVigas === 'estructura' ? 'estructura' : 'alero';
  nuevos.aleroCorreas = nuevos.aleroCorreas === 'estructura' ? 'estructura' : 'alero';
  nuevos.uniones = completarUniones(nuevos.uniones);
  nuevos.pilotin = completarPilotin(nuevos.pilotin); // v1.36: redondo de 30 cm (como se dibujaba)
  nuevos.ejes = completarEjes(nuevos.ejes); // v1.36: sin modulación
  // v1.38: mesadas y muebles (los proyectos de antes, sin ninguno).
  // v1.38 / v1.40: mesadas completas (huecos, bachas) y las L/U de la v1.40.0 pasadas a la ubicación libre (v1.40.1).
  nuevos.mesadas = Array.isArray(nuevos.mesadas) ? nuevos.mesadas.map((m) => completarMesada(m, nuevos)) : [];
  // v1.42.1: pisos de antes: tirantes de hierro y OSB.
  ['tirantesPiso', 'tirantesPiso2'].forEach((c) => { nuevos[c] = nuevos[c] === 'madera' ? 'madera' : 'hierro'; });
  nuevos.jabalconesRemedidos = nuevos.jabalconesRemedidos === true; // v1.132: ya se pasaron al formato nuevo para volver a medir
  // v1.130: los jabalcones que arrancan sobre la faja que cruzan (ids).
  // v1.135: jabalcones en cualquier columna (los proyectos de antes: ninguno).
  nuevos.jabalconesColumna = normalizarJabalconesColumna(nuevos.jabalconesColumna);
  nuevos.jabalconesSobreFaja = Array.isArray(nuevos.jabalconesSobreFaja)
    ? [...new Set(nuevos.jabalconesSobreFaja.filter((x) => typeof x === 'string' && x.length <= 80))].slice(0, 500) : [];
  ['cubiertaPiso', 'cubiertaPiso2'].forEach((c) => { nuevos[c] = ['machimbre', 'fenolico'].includes(nuevos[c]) ? nuevos[c] : 'osb'; }); // v1.127: + fenólico
  ['espesorFenolicoPiso', 'espesorFenolicoPiso2'].forEach((c) => { nuevos[c] = Number.isFinite(nuevos[c]) && nuevos[c] >= 4 && nuevos[c] <= 40 ? nuevos[c] : 18; });
  // v1.79: los proyectos de antes, con el 10 % de recortes de siempre.
  if (!(Number.isFinite(nuevos.desperdicioPlacas) && nuevos.desperdicioPlacas >= 0 && nuevos.desperdicioPlacas <= 50)) nuevos.desperdicioPlacas = 10;
  nuevos.tabiques = Array.isArray(nuevos.tabiques) ? nuevos.tabiques.map(completarTabique) : []; // v1.41
  nuevos.muebles = Array.isArray(nuevos.muebles) ? nuevos.muebles.map(completarMueble) : []; // v1.38.1: con cartel
  nuevos.personas = Array.isArray(nuevos.personas) ? nuevos.personas.map(completarPersona) : []; // v1.45
  nuevos.seguimiento = completarSeguimiento(nuevos.seguimiento); // v1.47: pagos, contratos y avance
  nuevos.finanzas = completarFinanzas(nuevos.finanzas); // v1.54: terreno, créditos y acreedores
  nuevos.obraCivil = completarObraCivil(nuevos.obraCivil); // v1.56: hormigón, tapial, pilar y pozo
  nuevos.instalaciones = completarInstalaciones(nuevos.instalaciones); // v1.57: eléctrica, agua, desagües y gas
  nuevos.equipos = completarEquipos(nuevos.equipos); // v1.58: aires, salamandra y solar
  nuevos.cierre = completarCierre(nuevos.cierre); // v1.46: mano de obra, imprevistos, ganancia e IVA (de fábrica en 0)
  nuevos.sol = completarSol(nuevos.sol); // v1.37: Mercedes // v1.33: con descuentos en los cruces (lo correcto)
  nuevos.piezasEditadas ??= {}; // v1.8
  nuevos.avanceObra = normalizarAvanceObra(nuevos.avanceObra); // v1.146: aberturas, muebles, sanitarios… puestos
  nuevos.avancePiezas = normalizarAvance(nuevos.avancePiezas); // v1.83: qué fierros ya están puestos (armado en obra)
  // v1.86: piezas enteras en sus cruces, cómo se une cada una y los empalmes elegidos a mano.
  nuevos.piezasEnteras = normalizarEnteras(nuevos.piezasEnteras);
  nuevos.unionesPieza = normalizarUnionesPieza(nuevos.unionesPieza);
  nuevos.crucesElegidos = normalizarCrucesElegidos(nuevos.crucesElegidos); // v1.88
  nuevos.empalmesPieza = normalizarEmpalmes(nuevos.empalmesPieza);
  nuevos.piezasAgregadas ??= []; // v1.16: piezas duplicadas a mano
  nuevos.puntasAgregadas = normalizarPuntasAgregadas(nuevos.puntasAgregadas); // v1.109
  nuevos.sostenes = normalizarSostenes(nuevos.sostenes); // v1.117
  nuevos.planoCongelado = normalizarPlanoCongelado(nuevos.planoCongelado); // v1.109
  nuevos.escalera.riostras ??= false; // v1.9
  nuevos.viento ??= 1; // v1.103: kN/m² (orientativo)
  nuevos.jabalcon = medidasJabalcon(nuevos.jabalcon); // v1.103: las medidas de los jabalcones (las de Leandro de fábrica)
  nuevos.tipoProyecto ??= 'construccion'; // v1.9: todo lo anterior es una construcción
  nuevos.grada = esObjeto(nuevos.grada) ? { ...GRADA_INICIAL, ...nuevos.grada } : { ...GRADA_INICIAL };
  nuevos.montaje = esObjeto(nuevos.montaje) ? nuevos.montaje : structuredClone(MONTAJE_INICIAL); // v1.11
  // v1.14: entrepiso parcial. Sin estos datos el entrepiso sigue ocupando todo el lado.
  nuevos.largoEntrepiso ??= 0;
  nuevos.referenciaEntrepiso ??= 'izquierda';
  nuevos.distanciaEntrepiso ??= 0;
  nuevos.separacionColumnasEntrepiso ??=
    nuevos.paredes?.[nuevos.ladoEntrepiso]?.separacionVerticales ?? PARAMS_INICIALES.separacionColumnasEntrepiso;

  if (esObjeto(nuevos.paredes)) {
    nuevos.paredes = Object.fromEntries(
      LADOS.map((lado) => {
        const pared = nuevos.paredes[lado];
        return [lado, esObjeto(pared) ? {
          ...pared,
          panel: pared.panel ?? PARAMS_INICIALES.paredes[lado].panel,
          panelInterior: typeof pared.panelInterior === 'string' ? pared.panelInterior : '', // v1.15: '' = sin revestimiento interior
          tramosPanel: normalizarTramosPanel(pared.tramosPanel), // v1.96: otro panel en una parte de la pared
          sentidoPanel: pared.sentidoPanel === 'derIzq' ? 'derIzq' : 'izqDer', // v1.99: de qué lado se monta
          separacionMontantes: pared.separacionMontantes ?? 0, // v1.17: sin montantes (como antes)
          riostras: pared.riostras ?? 'no', // v1.17: sin riostras en cruz (como antes)
          jabalcones: normalizarJabalcones(pared.jabalcones), // v1.103: ninguno (como antes)
          jabalconesUniones: pared.jabalconesUniones === true, // v1.124: sin jabalcones en las uniones de 80×80 (como antes)
          diagonalesPorPlanta: ['extremos', 'todos'].includes(pared.diagonalesPorPlanta) ? pared.diagonalesPorPlanta : 'no', // v1.124
          etiqueta: pared.etiqueta ?? '', // v1.8: '' = nombre automático (Frente, Lateral…)
          mostrarEtiqueta: pared.mostrarEtiqueta ?? true,
          // v1.22: perfiles por pared; '' = el general (como antes).
          ...Object.fromEntries(CAMPOS_PERFIL_PARED.map((c) => [c, typeof pared[c] === 'string' ? pared[c] : ''])),
        } : pared];
      })
    );
  }
  return nuevos;
}

/** Datos de venta/ubicación de un tipo de revestimiento: los válidos se guardan, el resto de fábrica. */
/** v1.82: { 'lado A|3': { pared: 'lado A', n: 2 } } (de qué tira sale cada pedazo); lo raro no se guarda. */
function tirasManualesValidas(m) {
  if (!m || typeof m !== 'object' || Array.isArray(m)) return {};
  return Object.fromEntries(Object.entries(m).slice(0, 500)
    .filter(([id, v]) => id.length <= 80 && v && typeof v.pared === 'string' && v.pared.length <= 60 && Number.isInteger(v.n) && v.n >= 1 && v.n <= 999)
    .map(([id, v]) => [id, { pared: v.pared, n: v.n }]));
}

function datosDeRevestimiento(p) {
  const d = REVESTIMIENTO_POR_DEFECTO;
  const numero = (campo) => {
    const { min, max } = LIMITES_REVESTIMIENTO[campo];
    return Number.isFinite(p[campo]) && p[campo] >= min && p[campo] <= max ? p[campo] : d[campo];
  };
  const largoMaximo = numero('largoMaximo');
  const solape = numero('solape');
  return {
    venta: VENTAS.includes(p.venta) ? p.venta : d.venta,
    anchoUtil: numero('anchoUtil'),
    largoMaximo,
    solape: solape < largoMaximo ? solape : 0, // un solape igual al largo no avanzaría nunca
    anchoPlaca: numero('anchoPlaca'),
    largoPlaca: numero('largoPlaca'),
    espesor: numero('espesor'),
    ubicacion: UBICACIONES.includes(p.ubicacion) ? p.ubicacion : d.ubicacion,
    aprovecharRetazos: p.aprovecharRetazos !== false, // v1.63: las tiras angostas salen de los retazos de otra pared
    ladoSolape: p.ladoSolape === 'derecha' ? 'derecha' : 'izquierda', // v1.67: el lado de cada tira que monta sobre la de al lado
    costadoMinimo: numero('costadoMinimo'), // v1.68
    descontarAberturas: p.descontarAberturas !== false, // v1.71
    tiraAngosta: TIRA_ANGOSTA.includes(p.tiraAngosta) ? p.tiraAngosta : d.tiraAngosta, // v1.68
    anchoTotal: numero('anchoTotal'), // v1.68 (0 = no se sabe)
    cobro: COBROS.includes(p.cobro) ? p.cobro : d.cobro, // v1.81: por m² (los de antes) o por tira entera
    largoTira: numero('largoTira'), // v1.81
    tirasManuales: tirasManualesValidas(p.tirasManuales), // v1.82: de qué tira sale cada pedazo (elegido a mano)
    recortes: RECORTES.includes(p.recortes) ? p.recortes : d.recortes, // v1.82.1
    interior: typeof p.interior === 'string' && p.interior.length <= 60 && p.interior !== p.id ? p.interior : '', // v1.102
    manoDeObraM2: numero('manoDeObraM2'), // v1.102
    angostaDeRecortes: numero('angostaDeRecortes'), // v1.173: más angosto que esto, de recortes
    multiploLargo: numero('multiploLargo'), // v1.175: el proveedor cobra múltiplos de este largo
    // v1.193: las tiras que ya se compraron y lo que se pagó por ellas.
    ...(compradasValidas(p.compradas).length ? { compradas: compradasValidas(p.compradas) } : {}),
    ...(Number.isFinite(p.pagado) && p.pagado > 0 && p.pagado < 1e12 ? { pagado: p.pagado } : {}),
    ...(Number.isInteger(p.compraAnotada) && p.compraAnotada > 0 ? { compraAnotada: p.compraAnotada } : {}), // v1.201
  };
}

/**
 * Devuelve un catálogo completo y ordenado a partir de uno guardado:
 *   - insumos fijos en su orden, con el perfil/largo/precio guardados
 *     (si son válidos) o los de fábrica;
 *   - tipos de panel guardados (válidos); si no hay ninguno, los iniciales.
 * Acepta catálogos de v1.2 (renglón "transversal" único).
 */
export function normalizarCatalogo(catalogo) {
  const guardado = Array.isArray(catalogo) ? catalogo.filter(esObjeto) : [];
  const delGuardado = (id) => {
    const item = guardado.find((p) => p.id === id);
    // v1.2 tenía un solo renglón de transversales: sirve para los dos pisos.
    if (!item && (id === INSUMO.TRANSVERSAL_PISO || id === INSUMO.TRANSVERSAL_PISO_2)) {
      return guardado.find((p) => p.id === 'transversal');
    }
    return item;
  };

  const fijos = CATALOGO_FIJO.map((base) => {
    const item = delGuardado(base.id);
    if (!item) return base;
    return {
      ...base,
      // v1.21: el perfil de la lista que usa (si no hay, se arma desde el texto de abajo).
      ...(typeof item.perfilId === 'string' || item.perfilId === null ? { perfilId: item.perfilId } : {}),
      perfil: typeof item.perfil === 'string' ? item.perfil : base.perfil,
      precio: esPrecio(item.precio) ? item.precio : base.precio,
      largoBarra: base.largoBarra === null ? null
        : Number.isFinite(item.largoBarra) && item.largoBarra >= 1 && item.largoBarra <= 12 ? item.largoBarra : base.largoBarra,
    };
  });

  const ids = new Set();
  const paneles = guardado
    // v1.2: los paneles eran 'panelMuros' y 'panelTecho' sin categoría.
    .filter((p) => p.categoria === 'panel' || p.id === 'panelMuros' || p.id === 'panelTecho')
    .filter((p) => typeof p.id === 'string' && p.id && !ids.has(p.id) && ids.add(p.id))
    .map((p) => {
      const base = TIPOS_PANEL_INICIALES.find((t) => t.id === p.id) ?? TIPOS_PANEL_INICIALES[0];
      return {
        id: p.id,
        categoria: 'panel',
        nombre: typeof p.nombre === 'string' && p.nombre.trim() ? p.nombre : base.nombre,
        perfil: typeof p.perfil === 'string' ? p.perfil : base.perfil,
        unidad: 'm²',
        largoBarra: null,
        precio: esPrecio(p.precio) ? p.precio : base.precio,
        color: esColor(p.color) ? p.color : base.color,
        // v1.12: color de la cara interior (antes un solo color).
        colorInterior: esColor(p.colorInterior) ? p.colorInterior : base.colorInterior,
        // v1.15: cómo se vende y dónde va. Los viejos pasan a "a medida" de 1 m de ancho útil.
        ...datosDeRevestimiento(p),
        ...formaDePrecio(p), // v1.178: por m² o total presupuestado
      };
    });

  // v1.21: lista de perfiles. Los guardados válidos se conservan; los usos sin perfil
  // de la lista (proyectos viejos) arman la suya desde el texto que tenían.
  const perfilesGuardados = guardado.filter((p) => p.categoria === 'hierro').map(normalizarPerfil).filter(Boolean)
    .filter((p, i, lista) => lista.findIndex((q) => q.id === p.id) === i);
  // Renglones nuevos que nacen copiando a otro (para que el proyecto viejo dé lo mismo):
  //   v1.22 columnas de esquina ← Columnas; v1.28 bordes de piso ← Marcos y soleras, bordes de techo ← Vigas de techo.
  // Si el catálogo es de antes, ese renglón NO arma la lista (no es un dato del herrero: si votara, el
  // precio del original contaría doble) y después copia el perfil del original.
  const nuevos = Object.entries(RENGLONES_QUE_COPIAN).filter(([id]) => !guardado.some((p) => p.id === id));
  const esNuevo = (id) => nuevos.some(([n]) => n === id);
  const paraLista = fijos.filter((i) => i.categoria === 'perfil' && !esNuevo(i.id));
  const { usos, perfiles } = armarListaDePerfiles(paraLista, perfilesGuardados);
  const conPerfil = fijos.map((i) => {
    if (esNuevo(i.id)) {
      // v1.43.1: si el renglón del que copia también es nuevo, se sigue la cadena (borde piso 2 → borde de piso → soleras).
      let fuente = RENGLONES_QUE_COPIAN[i.id];
      while (esNuevo(fuente) && RENGLONES_QUE_COPIAN[fuente]) fuente = RENGLONES_QUE_COPIAN[fuente];
      const original = usos.find((u) => u.id === fuente);
      return { ...i, perfil: original?.perfil ?? i.perfil, precio: original?.precio ?? i.precio, largoBarra: original?.largoBarra ?? i.largoBarra, perfilId: original?.perfilId ?? null };
    }
    return usos.find((u) => u.id === i.id) ?? i;
  });

  // v1.25: proveedores y precios por proveedor (los catálogos viejos pasan su precio a "Mi proveedor").
  // v1.29: accesorios (los proyectos de antes arrancan con los de fábrica, en cantidad 0 y sin precio).
  const accesoriosGuardados = guardado.filter((p) => p.categoria === 'accesorio').map(normalizarAccesorio).filter(Boolean)
    .filter((p, i, lista) => lista.findIndex((q) => q.id === p.id) === i);
  const hayAccesorios = guardado.some((p) => p.categoria === 'accesorio');
  // v1.48: los de antes (sin `modo`) reciben el antióxido nuevo y los de fábrica en 0 pasan a estimados.
  const sinModo = hayAccesorios && !guardado.some((p) => p.categoria === 'accesorio' && p.modo);
  const conAntioxido = sinModo && !accesoriosGuardados.some((a) => a.id === 'acc-antioxido')
    ? [...accesoriosGuardados, ACCESORIOS_INICIALES.find((a) => a.id === 'acc-antioxido')] : accesoriosGuardados;
  const accesorios = (hayAccesorios ? conAntioxido : ACCESORIOS_INICIALES).map(completarConsumible);
  return conProveedores([...conPerfil, ...(paneles.length > 0 ? paneles : TIPOS_PANEL_INICIALES), ...perfiles, ...accesorios], guardado);
}

/** Renglón nuevo → renglón del que copia su perfil al abrir un proyecto viejo. */
const RENGLONES_QUE_COPIAN = {
  [INSUMO.COLUMNA_ESQUINA]: INSUMO.COLUMNA, // v1.22
  [INSUMO.BORDE_PISO]: INSUMO.MARCO, // v1.28: antes el borde de piso iba con las soleras
  [INSUMO.BORDE_PISO_2]: INSUMO.BORDE_PISO, // v1.43.1: antes el borde del piso 2 iba con el de planta baja
  [INSUMO.BORDE_TECHO]: INSUMO.VIGA_TECHO, // v1.28
  [INSUMO.COLUMNA_ENTREPISO]: INSUMO.COLUMNA, // v1.28: antes iban con las columnas
  [INSUMO.ESTRUCTURA_MESADA]: INSUMO.MONTAJE_MARCO, // v1.38: el mismo caño 40x40 de fábrica
  [INSUMO.JABALCON]: INSUMO.COLUMNA, // v1.103: los jabalcones, del mismo caño que las columnas
};

/**
 * v1.178 (Leandro: "ingresar el valor de la chapa y del poliuretano proyectado: por metro, o el total presupuestado"):
 * cómo se paga un revestimiento o un accesorio. 'unidad' = el precio de cada proveedor por m² (o por unidad);
 * 'total' = un monto fijo presupuestado (ej. lo que cobra el aplicador por todo el trabajo).
 */
export const FORMAS_DE_PRECIO = ['unidad', 'total'];
const MAXIMO_TOTAL = 1e12;
function formaDePrecio(p) {
  return {
    precioComo: FORMAS_DE_PRECIO.includes(p.precioComo) ? p.precioComo : 'unidad',
    totalPresupuestado: Number.isFinite(p.totalPresupuestado) && p.totalPresupuestado >= 0 && p.totalPresupuestado <= MAXIMO_TOTAL ? p.totalPresupuestado : 0,
  };
}

/** Un accesorio guardado (v1.29): se conserva si tiene id; los textos se recortan y la cantidad se valida. */
function normalizarAccesorio(p) {
  if (typeof p.id !== 'string' || !p.id) return null;
  const { min, max } = LIMITES_ACCESORIO.cantidad;
  const texto = (v, largo, porDefecto) => (typeof v === 'string' ? v.slice(0, largo) : porDefecto);
  return {
    id: p.id,
    categoria: 'accesorio',
    nombre: texto(p.nombre, 60, 'Accesorio') || 'Accesorio',
    perfil: texto(p.perfil, 120, ''),
    unidad: texto(p.unidad, 15, 'u') || 'u',
    cantidad: Number.isFinite(p.cantidad) && p.cantidad >= min && p.cantidad <= max ? p.cantidad : 0,
    largoBarra: null,
    precio: esPrecio(p.precio) ? p.precio : 0,
    precios: p.precios ?? {},
    // v1.48: a mano o estimado (base y coeficiente, ver consumibles.js).
    ...(['manual', 'estimado'].includes(p.modo) ? { modo: p.modo } : {}),
    base: typeof p.base === 'string' ? p.base : '',
    coeficiente: Number.isFinite(p.coeficiente) && p.coeficiente >= 0 && p.coeficiente <= 1000 ? p.coeficiente : 0,
    // v1.79: de qué parte de la obra es (ej. 'oc:tapial'): lo agregado desde Obra → Partes ('' = de toda la obra).
    parte: typeof p.parte === 'string' ? p.parte.slice(0, 60) : '',
    ...formaDePrecio(p), // v1.178
  };
}

/** Un perfil de la lista guardado: se conserva si es válido; si no, se descarta (null). */
function normalizarPerfil(p) {
  if (typeof p.id !== 'string' || !p.id || !TIPOS_PERFIL[p.tipo]) return null;
  const num = (v) => (Number.isFinite(v) ? v : 0);
  const perfil = {
    id: p.id,
    categoria: 'hierro',
    tipo: p.tipo,
    a: num(p.a), b: num(p.b), c: num(p.c), espesor: num(p.espesor),
    texto: typeof p.texto === 'string' ? p.texto.slice(0, 120) : '',
    kgm: Number.isFinite(p.kgm) && p.kgm >= LIMITES_PERFIL.kgm.min && p.kgm <= LIMITES_PERFIL.kgm.max ? p.kgm : 0,
    largoBarra: Number.isFinite(p.largoBarra) && p.largoBarra >= LIMITES_PERFIL.largoBarra.min && p.largoBarra <= LIMITES_PERFIL.largoBarra.max ? p.largoBarra : 6,
    precio: esPrecio(p.precio) ? p.precio : 0,
    ...(p.revisarPrecio === true ? { revisarPrecio: true } : {}),
    // v1.188: de qué material es (hierro si no dice).
    ...(MATERIALES_PERFIL[p.material] && p.material !== 'hierro' ? { material: p.material } : {}),
  };
  return revisarPerfil(perfil) ? null : perfil;
}
