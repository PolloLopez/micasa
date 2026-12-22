// ==========================================================
// VALIDACIÓN DE PARÁMETROS Y ABERTURAS
// ----------------------------------------------------------
// Devuelve un objeto { campo: 'mensaje de error' }.
// Si el objeto está vacío, los datos son válidos.
// El cálculo y el visor 3D SOLO trabajan con datos válidos:
// así una separación en 0 no puede colgar el navegador.
// Los campos de cada pared usan la clave "paredes.A.separacionVerticales".
// ==========================================================

import { normalizarAvanceObra } from './avanceObra.js'; // v1.146
import { normalizarJabalconesColumna } from './jabalconesColumna.js'; // v1.135
import { LIMITES_JABALCON } from './jabalcones.js';
import {
  LIMITES, LIMITES_CORTE, LIMITES_PARED, LIMITES_ESCALERA, LIMITES_GRADA, LIMITES_COMPONENTE, LIMITES_MESA, LIMITES_TANQUE, LADOS, ALTURA_PISO_2, CAMPOS_PERFIL_PARED } from './constantes.js';
import { calcularEscalones, DESCANSOS_POR_FORMA } from './escalera.js';
import { revisarEdicion, PERFILES_ASIGNABLES } from './edicionPiezas.js';
import { revisarAgregadas } from './piezasAgregadas.js';
import { validarTerreno } from './terreno.js';
import { validarUniones } from './uniones.js';
import { validarEjes, validarPilotin } from './ejes.js';
import { validarMesada, validarMueble } from './interiores.js';
import { validarPersona } from './personas.js';
import { validarCierre } from './cierre.js';
import { validarSeguimiento } from './seguimiento.js';
import { validarFinanzas } from './finanzas.js';
import { validarObraCivil } from './obraCivil.js';
import { validarDurlock } from './durlock.js';
import { validarInstalaciones } from './instalaciones.js';
import { validarEquipos } from './equipos.js';
import { validarTabique } from './tabiques.js';
import { validarSol } from './sol.js';
import { CAMPOS_CON_CANTIDAD, MAXIMO_CANTIDAD } from './cantidades.js';

/** Largo máximo del texto de la etiqueta de una pared en el 3D. */
export const LARGO_MAXIMO_ETIQUETA = 30;
import { geometriaLados, alturaEn, puntoSobreLado, largoLado, tramoEntrepiso } from './geometria.js';

/** Revisa un número contra su { min, max, entero, opcional }. */
function revisarNumero(valor, { min, max, entero, opcional }) {
  if (typeof valor !== 'number' || !Number.isFinite(valor)) return 'Ingresá un número';
  if (opcional && valor === 0) return null;
  if (entero && !Number.isInteger(valor)) return 'Debe ser un número entero';
  if (valor < min) return `Mínimo ${min}`; // los opcionales se apagan con su casilla (v1.19)
  if (valor > max) return `Máximo ${max}`;
  return null;
}

const esIdValido = (id) => typeof id === 'string' && id.length > 0;

/**
 * Verifica que los tipos de panel elegidos (paredes y techo) existan
 * en el catálogo. Devuelve el problema o null.
 */
export function validarPanelesUsados(params, catalogo) {
  const existe = (id) => catalogo.some((p) => p.categoria === 'panel' && p.id === id);
  const ladoSinPanel = LADOS.find((lado) => !existe(params.paredes[lado].panel));
  if (ladoSinPanel) return `La pared del lado ${ladoSinPanel} usa un tipo de panel que no existe`;
  const ladoSinInterior = LADOS.find((lado) => params.paredes[lado].panelInterior && !existe(params.paredes[lado].panelInterior));
  if (ladoSinInterior) return `El revestimiento interior del lado ${ladoSinInterior} no existe`;
  if (!existe(params.panelTecho)) return 'El techo usa un tipo de panel que no existe';
  // v1.96: los tramos con otro panel.
  const ladoConTramoMalo = LADOS.find((lado) => (params.paredes[lado].tramosPanel ?? []).some((t) => !existe(t.panel)));
  if (ladoConTramoMalo) return `Un tramo de la pared del lado ${ladoConTramoMalo} usa un tipo de panel que no existe`;
  if ((params.tramosPanelTecho ?? []).some((t) => !existe(t.panel))) return 'Un tramo del techo usa un tipo de panel que no existe';
  return null;
}

/**
 * v1.27: las separaciones cargadas por cantidad. Enteros entre el mínimo de cada
 * campo y MAXIMO_CANTIDAD (una faja o un tirante en 0 colgaría el cálculo).
 * @returns {[campo, error][]}  el error queda en el campo de la medida (ahí se muestra)
 */
export function revisarCantidades(cantidades) {
  if (cantidades === undefined) return [];
  if (!cantidades || typeof cantidades !== 'object' || Array.isArray(cantidades)) return [['cantidades', 'Cantidades inválidas']];
  return Object.entries(cantidades).flatMap(([ruta, n]) => {
    const campo = CAMPOS_CON_CANTIDAD[ruta];
    if (!campo) return [['cantidades', `Campo desconocido: ${ruta}`.slice(0, 80)]];
    if (!Number.isInteger(n)) return [[ruta, 'La cantidad debe ser un número entero']];
    if (n < campo.minimo) return [[ruta, `Mínimo ${campo.minimo}`]];
    if (n > MAXIMO_CANTIDAD) return [[ruta, `Máximo ${MAXIMO_CANTIDAD}`]];
    return [];
  });
}

export function validarParametros(params) {
  const errores = {};
  const anotar = (campo, error) => {
    if (error && !errores[campo]) errores[campo] = error;
  };

  Object.entries(LIMITES).forEach(([campo, limites]) => anotar(campo, revisarNumero(params[campo], limites)));
  // v1.103: el viento de la rigidez (kN/m²) y las medidas de los jabalcones (opcionales: sin ellos, los de fábrica).
  if (params.viento !== undefined) anotar('viento', revisarNumero(params.viento, { min: 0.2, max: 3 }));
  if (params.jabalcon !== undefined) Object.entries(LIMITES_JABALCON).forEach(([campo, limites]) => params.jabalcon?.[campo] !== undefined && anotar(`jabalcon.${campo}`, revisarNumero(params.jabalcon[campo], limites)));
  // v1.68: disco y retazo mínimo (opcionales: sin ellos, los de fábrica).
  Object.entries(LIMITES_CORTE).forEach(([campo, limites]) => params[campo] !== undefined && anotar(campo, revisarNumero(params[campo], limites)));
  // v1.25: proveedor ('' = el primero) y forma de pago. Proyectos sin estos datos los completa migrarParams.
  if (params.formaPago !== undefined && !['efectivo', 'tarjeta'].includes(params.formaPago)) anotar('formaPago', 'Elegí efectivo o tarjeta');
  if (params.proveedorElegido !== undefined && (typeof params.proveedorElegido !== 'string' || params.proveedorElegido.length > 40)) {
    anotar('proveedorElegido', 'Proveedor inválido');
  }
  revisarCantidades(params.cantidades).forEach(([campo, error]) => anotar(campo, error));
  // v1.32: el terreno (solo si el proyecto lo trae; los viejos lo completa migrarParams).
  if (params.terreno !== undefined) Object.entries(validarTerreno(params.terreno)).forEach(([campo, error]) => anotar(campo, error));
  if (params.uniones !== undefined) Object.entries(validarUniones(params.uniones)).forEach(([campo, error]) => anotar(campo, error));
  // v1.35.1: aleros.
  if (params.alero !== undefined) {
    LADOS.forEach((l) => {
      const v = params.alero?.[l];
      if (!Number.isFinite(v) || v < 0 || v > 3) anotar(`alero.${l}`, 'Entre 0 y 3 m');
    });
    ['aleroVigas', 'aleroCorreas'].forEach((c) => {
      if (params[c] !== undefined && !['alero', 'estructura'].includes(params[c])) anotar(c, 'Elegí alero o estructura');
    });
  }
  // v1.36: pilotín y ejes.
  if (params.pilotin !== undefined) Object.entries(validarPilotin(params.pilotin)).forEach(([c, e]) => anotar(c, e));
  if (params.ejes !== undefined) Object.entries(validarEjes(params.ejes)).forEach(([c, e]) => anotar(c, e));
  if (params.sol !== undefined) Object.entries(validarSol(params.sol)).forEach(([c, e]) => anotar(c, e)); // v1.37
  // v1.38: mesadas y muebles (un error por cada uno, con su id: 'mesadas.3', 'muebles.7').
  if (params.mesadas !== undefined) {
    if (!Array.isArray(params.mesadas)) anotar('mesadas', 'Lista inválida');
    else params.mesadas.forEach((m) => anotar(`mesadas.${m?.id}`, validarMesada(m ?? {}, params)));
  }
  // v1.42.1: tirantes de madera y machimbre.
  ['tirantesPiso', 'tirantesPiso2'].forEach((c) => { if (params[c] !== undefined && !['hierro', 'madera'].includes(params[c])) anotar(c, 'Elegí hierro o madera'); });
  ['cubiertaPiso', 'cubiertaPiso2'].forEach((c) => { if (params[c] !== undefined && !['osb', 'machimbre', 'fenolico'].includes(params[c])) anotar(c, 'Elegí OSB, fenólico o machimbre'); });
  if (params.jabalconesRemedidos !== undefined && typeof params.jabalconesRemedidos !== 'boolean') anotar('jabalconesRemedidos', 'Valor inválido'); // v1.132
  // v1.130: jabalcones sobre la faja (lista de ids).
  // v1.146: el avance de aberturas, muebles y demás: un objeto que, normalizado, queda igual.
  if (params.avanceObra !== undefined && (!params.avanceObra || typeof params.avanceObra !== 'object' || Array.isArray(params.avanceObra)
    || Object.keys(normalizarAvanceObra(params.avanceObra)).length !== Object.keys(params.avanceObra).length)) anotar('avanceObra', 'Avance inválido');
  // v1.135: jabalcones en columnas: una lista que, normalizada, queda igual (nada inválido adentro).
  if (params.jabalconesColumna !== undefined && !(Array.isArray(params.jabalconesColumna)
    && normalizarJabalconesColumna(params.jabalconesColumna).length === params.jabalconesColumna.length)) anotar('jabalconesColumna', 'Lista inválida');
  if (params.jabalconesSobreFaja !== undefined && !(Array.isArray(params.jabalconesSobreFaja) && params.jabalconesSobreFaja.length <= 500
    && params.jabalconesSobreFaja.every((x) => typeof x === 'string' && x.length <= 80))) anotar('jabalconesSobreFaja', 'Lista inválida');
  // v1.127: el espesor del fenólico (mm).
  ['espesorFenolicoPiso', 'espesorFenolicoPiso2'].forEach((c) => { if (params[c] !== undefined && !(Number.isFinite(params[c]) && params[c] >= 4 && params[c] <= 40)) anotar(c, 'El fenólico va de 4 a 40 mm'); });
  // v1.79: % de recortes de las placas del piso (0 a 50).
  if (params.desperdicioPlacas !== undefined && !(Number.isFinite(params.desperdicioPlacas) && params.desperdicioPlacas >= 0 && params.desperdicioPlacas <= 50)) anotar('desperdicioPlacas', 'Entre 0 y 50 %');
  if (params.tabiques !== undefined) { // v1.41
    if (!Array.isArray(params.tabiques)) anotar('tabiques', 'Lista inválida');
    else params.tabiques.forEach((t) => anotar(`tabiques.${t?.id}`, validarTabique(t ?? {}, params)));
  }
  if (params.muebles !== undefined) {
    if (!Array.isArray(params.muebles)) anotar('muebles', 'Lista inválida');
    else params.muebles.forEach((m) => anotar(`muebles.${m?.id}`, validarMueble(m ?? {}, params)));
  }
  if (params.cierre !== undefined) Object.entries(validarCierre(params.cierre)).forEach(([c, e]) => anotar(c, e)); // v1.46
  if (params.seguimiento !== undefined) Object.entries(validarSeguimiento(params.seguimiento)).forEach(([c, e]) => anotar(c, e)); // v1.47
  if (params.equipos !== undefined) Object.entries(validarEquipos(params.equipos)).forEach(([c, e]) => anotar(c, e)); // v1.58
  if (params.instalaciones !== undefined) Object.entries(validarInstalaciones(params.instalaciones)).forEach(([c, e]) => anotar(c, e)); // v1.57
  if (params.obraCivil !== undefined) Object.entries(validarObraCivil(params.obraCivil)).forEach(([c, e]) => anotar(c, e)); // v1.56
  if (params.finanzas !== undefined) Object.entries(validarFinanzas(params.finanzas)).forEach(([c, e]) => anotar(c, e)); // v1.54
  if (params.durlock !== undefined) Object.entries(validarDurlock(params.durlock)).forEach(([c, e]) => anotar(c, e)); // v1.76
  if (params.personas !== undefined) { // v1.45
    if (!Array.isArray(params.personas)) anotar('personas', 'Lista inválida');
    else params.personas.forEach((x) => anotar(`personas.${x?.id}`, validarPersona(x ?? {}, params)));
  }
  // v1.35: zapatas.
  if (params.zapata !== undefined) {
    const z = params.zapata;
    if (typeof z?.activa !== 'boolean') anotar('zapata.activa', 'Valor inválido');
    const entre = (campo, min, max) => {
      if (!Number.isFinite(z?.[campo]) || z[campo] < min || z[campo] > max) anotar(`zapata.${campo}`, `Entre ${min} y ${max} m`);
    };
    entre('lado', 0.2, 3);
    entre('alto', 0.1, 1.5);
    entre('profundidad', 0.2, 5);
    if (Number.isFinite(z?.alto) && Number.isFinite(z?.profundidad) && z.profundidad < z.alto) {
      anotar('zapata.profundidad', 'Tiene que ser al menos el alto de la zapata');
    }
  }
  if (params.techoConBorde !== undefined && typeof params.techoConBorde !== 'boolean') anotar('techoConBorde', 'Valor inválido');
  if (params.correasTechoA !== undefined && !(Array.isArray(params.correasTechoA) && params.correasTechoA.every((d) => Number.isFinite(d) && d > 0 && d < 30))) anotar('correasTechoA', 'Distancias inválidas'); // v1.180
  if (params.correasSobreMarco !== undefined && typeof params.correasSobreMarco !== 'boolean') anotar('correasSobreMarco', 'Valor inválido'); // v1.118
  if (params.techoApilado !== undefined && typeof params.techoApilado !== 'boolean') anotar('techoApilado', 'Valor inválido'); // v1.197
  // v1.198: hasta dónde llega la medida; v1.204: una para cada lado ({ bajo, alto }) y también hasta la correa.
  { const ok = (v) => ['apoyo', 'viga', 'correa'].includes(v); const h = params.techoMedidaHasta;
    if (h !== undefined && !(ok(h) || (h && typeof h === 'object' && Object.entries(h).every(([k, v]) => ['bajo', 'alto'].includes(k) && ok(v))))) anotar('techoMedidaHasta', 'Elegí hasta dónde llega la medida'); }

  // Lados elegidos (frente, entrepiso, caída del techo).
  ['ladoFrente', 'ladoEntrepiso', 'caidaTecho'].forEach((campo) => {
    if (!LADOS.includes(params[campo])) anotar(campo, 'Elegí un lado');
  });

  // Configuración de cada pared.
  LADOS.forEach((lado) => {
    const pared = params.paredes?.[lado];
    Object.entries(LIMITES_PARED).forEach(([campo, limites]) =>
      anotar(`paredes.${lado}.${campo}`, revisarNumero(pared?.[campo], limites))
    );
    if (!esIdValido(pared?.panel)) anotar(`paredes.${lado}.panel`, 'Elegí un tipo de panel');
    if (typeof pared?.panelInterior !== 'string') anotar(`paredes.${lado}.panelInterior`, 'Valor inválido');
    // v1.121: hasta dónde llega el revestimiento exterior (opcionales, de fábrica: tapa todo).
    ['revestimientoBaja', 'revestimientoSube'].forEach((c) => { if (pared?.[c] !== undefined && typeof pared[c] !== 'boolean') anotar(`paredes.${lado}.${c}`, 'Valor inválido'); });
    // v1.204: lo que cubre la chapa medido en obra (null = lo dicen las piezas; un número o [izquierda, derecha]).
    { const a = pared?.altoChapa; const ok = (v) => Number.isFinite(v) && v >= 0.5 && v <= 15;
      if (a != null && !(ok(a) || (Array.isArray(a) && a.length === 2 && a.every(ok)))) anotar(`paredes.${lado}.altoChapa`, 'Entre 0,5 y 15 m'); }
    if (typeof pared?.etiqueta !== 'string' || pared.etiqueta.length > LARGO_MAXIMO_ETIQUETA) {
      anotar(`paredes.${lado}.etiqueta`, `La etiqueta puede tener hasta ${LARGO_MAXIMO_ETIQUETA} letras`);
    }
    if (typeof pared?.mostrarEtiqueta !== 'boolean') anotar(`paredes.${lado}.mostrarEtiqueta`, 'Valor inválido');
    if (!['no', 'extremos', 'todos'].includes(pared?.riostras)) anotar(`paredes.${lado}.riostras`, 'Elegí sin, en las puntas o en todos');
    // v1.103: jabalcones (los inválidos se descartan al cargar; acá, que sea una lista).
    if (pared?.jabalcones !== undefined && !Array.isArray(pared.jabalcones)) anotar(`paredes.${lado}.jabalcones`, 'Jabalcones inválidos');
    // v1.124: jabalcones en las uniones de 80×80 y diagonales por planta (opcionales).
    if (pared?.jabalconesUniones !== undefined && typeof pared.jabalconesUniones !== 'boolean') anotar(`paredes.${lado}.jabalconesUniones`, 'Valor inválido');
    if (pared?.diagonalesPorPlanta !== undefined && !['no', 'extremos', 'todos'].includes(pared.diagonalesPorPlanta)) anotar(`paredes.${lado}.diagonalesPorPlanta`, 'Elegí sin, en las puntas o en todos');
    // v1.22: id de un perfil de la lista ('' = el general). Si el perfil ya no existe, se usa el general.
    CAMPOS_PERFIL_PARED.forEach((campo) => {
      if (typeof pared?.[campo] !== 'string' || pared[campo].length > 40) anotar(`paredes.${lado}.${campo}`, 'Perfil inválido');
    });
  });
  if (!esIdValido(params.panelTecho)) anotar('panelTecho', 'Elegí un tipo de panel');
  if (!Array.isArray(params.piezasEliminadas) || !params.piezasEliminadas.every(esIdValido) || params.piezasEliminadas.length > 5000) {
    anotar('piezasEliminadas', 'Lista de piezas eliminadas inválida');
  }
  const ediciones = params.piezasEditadas;
  if (!ediciones || typeof ediciones !== 'object' || Array.isArray(ediciones) || Object.keys(ediciones).length > 5000) {
    anotar('piezasEditadas', 'Lista de piezas editadas inválida');
  } else {
    const problema = Object.values(ediciones).map(revisarEdicion).find(Boolean);
    if (problema) anotar('piezasEditadas', problema);
  }

  // v1.16: piezas duplicadas a mano.
  anotar('piezasAgregadas', revisarAgregadas(params.piezasAgregadas, PERFILES_ASIGNABLES));

  validarEscalera(params, anotar);
  validarGrada(params, anotar);
  validarMontaje(params, anotar);

  if (Object.keys(errores).length > 0) return errores;

  // Reglas que relacionan varios campos.
  const profundidadDisponible =
    params.ladoEntrepiso === 'A' || params.ladoEntrepiso === 'C' ? params.ancho : params.largo;
  if (params.anchoEntrepiso > profundidadDisponible) {
    anotar('anchoEntrepiso', `No puede superar ${profundidadDisponible.toFixed(2)} m`);
  }
  validarEntrepisoParcial(params, anotar);
  // v1.28: la altura del piso 2 se elige (antes fija en 2.30 m); el piso 2 tiene que quedar 50 cm abajo del techo.
  const alturaPiso2 = params.alturaPiso2 ?? ALTURA_PISO_2;
  if (params.anchoEntrepiso > 0 && params.altura < alturaPiso2 + 0.5) {
    anotar('altura', `Con entrepiso a ${alturaPiso2.toFixed(2)} m, la altura mínima es ${(alturaPiso2 + 0.5).toFixed(2)} m`);
    anotar('alturaPiso2', `Máximo ${(params.altura - 0.5).toFixed(2)} m (50 cm abajo del lado bajo del techo)`);
  }
  ['filaColumnasEntrepiso', 'columnasEntrepisoHastaPiso2'].forEach((campo) => {
    if (params[campo] !== undefined && typeof params[campo] !== 'boolean') anotar(campo, 'Valor inválido');
  });

  return errores;
}

/** Lado opuesto y lados vecinos (sin importar geometria.js para no cruzar dependencias). */
const opuesto = (lado) => LADOS[(LADOS.indexOf(lado) + 2) % 4];

/**
 * Escalera: rangos, opciones y reglas entre campos. Los avisos de
 * comodidad o de si entra en la planta NO son errores (ver escalera.js).
 */
/** Tipos de proyecto: una construcción (loft, galpón...) o una grada suelta. */
export const TIPOS_PROYECTO = ['construccion', 'grada', 'montaje'];

/** Grada (solo se usa si tipoProyecto = 'grada', pero siempre tiene que ser válida). */
function validarGrada(params, anotar) {
  if (!TIPOS_PROYECTO.includes(params.tipoProyecto)) anotar('tipoProyecto', 'Tipo de proyecto inválido');
  const grada = params.grada;
  if (!grada || typeof grada !== 'object') {
    anotar('grada', 'Faltan los datos de la grada');
    return;
  }
  Object.entries(LIMITES_GRADA).forEach(([campo, limites]) => anotar(`grada.${campo}`, revisarNumero(grada[campo], limites)));
  if (!['no', 'extremos', 'todos'].includes(grada.riostras)) anotar('grada.riostras', 'Elegí dónde van las riostras');
  if (!['separados', 'mismoMaterial', 'unico'].includes(grada.tipoTablones)) anotar('grada.tipoTablones', 'Elegí el tipo de tablones');
  ['unionParantes', 'respaldo', 'filasAtornillables'].forEach((campo) => {
    if (typeof grada[campo] !== 'boolean') anotar(`grada.${campo}`, 'Valor inválido');
  });
  // La unión de parantes va por debajo de la primera fila (si no, choca con el apoyo).
  if (grada.unionParantes && grada.alturaUnion > grada.contrahuella - 0.1 + 1e-9) {
    anotar('grada.alturaUnion', `La unión tiene que ir por debajo de la primera fila (hasta ${((grada.contrahuella - 0.1) * 100).toFixed(0)} cm)`);
  }
  if (grada.respaldo && grada.anchoRespaldo > grada.contrahuella + 1e-9) {
    anotar('grada.anchoRespaldo', `El respaldo no puede ser más alto que la contrahuella (${(grada.contrahuella * 100).toFixed(0)} cm)`);
  }
  // Cada módulo tiene que tener por lo menos 1 m (si no, no se puede armar).
  if (grada.largoFila / grada.modulos < 1 - 1e-9) {
    anotar('grada.modulos', `Con ${grada.largoFila.toFixed(2)} m entran hasta ${Math.floor(grada.largoFila)} módulos (mínimo 1 m cada uno)`);
  }
  if (grada.tipoTablones === 'unico') {
    // Los N tablones tienen que entrar en la profundidad de la fila.
    if (grada.tablonesPorFila * grada.anchoTablon > grada.huella + 1e-9) {
      const total = (grada.tablonesPorFila * grada.anchoTablon * 100).toFixed(0);
      anotar('grada.anchoTablon', `${grada.tablonesPorFila} tablones de ${(grada.anchoTablon * 100).toFixed(0)} cm (${total} cm) no entran en la fila de ${(grada.huella * 100).toFixed(0)} cm`);
      anotar('grada.tablonesPorFila', `No entran en la fila de ${(grada.huella * 100).toFixed(0)} cm`);
      anotar('grada.huella', 'La fila es más angosta que los tablones');
    }
  } else if (grada.anchoAsiento + grada.anchoPie > grada.huella + 1e-9) {
    anotar('grada.anchoAsiento', `Asiento + pie (${((grada.anchoAsiento + grada.anchoPie) * 100).toFixed(0)} cm) no entran en la fila de ${(grada.huella * 100).toFixed(0)} cm`);
    anotar('grada.anchoPie', `Asiento + pie no entran en la fila de ${(grada.huella * 100).toFixed(0)} cm`);
    anotar('grada.huella', 'La fila es más angosta que asiento + pie');
  }
}

/** Largo máximo del nombre de un componente de montaje. */
export const LARGO_MAXIMO_NOMBRE_COMPONENTE = 40;

/**
 * Montaje: lista de componentes (mesas, tanques). Cada error se anota en
 * "montaje.componentes.<i>.<campo>" para que salga en su campo.
 */
function validarMontaje(params, anotar) {
  const montaje = params.montaje;
  if (!montaje || typeof montaje !== 'object' || !Array.isArray(montaje.componentes) || montaje.componentes.length > 30) {
    anotar('montaje', 'Lista de componentes inválida (hasta 30)');
    return;
  }
  const ids = new Set();
  montaje.componentes.forEach((c, i) => {
    const ruta = `montaje.componentes.${i}`;
    if (!c || typeof c !== 'object') return anotar(ruta, 'Componente inválido');
    if (typeof c.id !== 'string' || !c.id || ids.has(c.id)) anotar(`${ruta}.id`, 'Id de componente repetido o vacío');
    ids.add(c.id);
    if (typeof c.nombre !== 'string' || c.nombre.length > LARGO_MAXIMO_NOMBRE_COMPONENTE) {
      anotar(`${ruta}.nombre`, `El nombre puede tener hasta ${LARGO_MAXIMO_NOMBRE_COMPONENTE} letras`);
    }
    if (![0, 90].includes(c.rotacion)) anotar(`${ruta}.rotacion`, 'Elegí 0° o 90°');
    const limites = { mesa: LIMITES_MESA, tanque: LIMITES_TANQUE }[c.tipo];
    if (!limites) return anotar(`${ruta}.tipo`, 'Tipo de componente desconocido');
    Object.entries({ ...LIMITES_COMPONENTE, ...limites }).forEach(([campo, l]) => anotar(`${ruta}.${campo}`, revisarNumero(c[campo], l)));
    if (c.tipo === 'mesa') {
      if (typeof c.marcoInferior !== 'boolean') anotar(`${ruta}.marcoInferior`, 'Valor inválido');
      if (!['no', 'cabeceras', 'todas'].includes(c.riostras)) anotar(`${ruta}.riostras`, 'Elegí dónde van las riostras');
      if (!['ninguna', 'chapa', 'madera'].includes(c.tapa)) anotar(`${ruta}.tapa`, 'Elegí la tapa');
      if (c.marcoInferior && c.alturaMarcoInferior >= c.alto - 0.05) anotar(`${ruta}.alturaMarcoInferior`, 'El marco inferior tiene que quedar debajo del superior');
    } else {
      if (!['vertical', 'horizontal'].includes(c.orientacion)) anotar(`${ruta}.orientacion`, 'Elegí vertical u horizontal');
      if (!['ninguna', 'una', 'dos'].includes(c.tapas)) anotar(`${ruta}.tapas`, 'Elegí cuántas tapas');
      if (c.orientacion === 'horizontal' && c.apoyos > 4) anotar(`${ruta}.apoyos`, 'Un tanque horizontal lleva de 2 a 4 cunas');
    }
  });
}

/**
 * Entrepiso parcial (v1.14): que el tramo elegido entre en el lado donde se apoya.
 * Con largoEntrepiso = 0 ocupa todo el lado y no hay nada que revisar.
 */
function validarEntrepisoParcial(params, anotar) {
  if (!['izquierda', 'derecha'].includes(params.referenciaEntrepiso)) {
    anotar('referenciaEntrepiso', 'Elegí izquierda o derecha');
    return;
  }
  if (!(params.largoEntrepiso > 0)) return;
  const largoDelLado = largoLado(params.ladoEntrepiso, params);
  if (params.largoEntrepiso > largoDelLado + 1e-9) {
    anotar('largoEntrepiso', `No puede superar el largo de la pared (${largoDelLado.toFixed(2)} m)`);
    return;
  }
  const sobra = largoDelLado - params.largoEntrepiso;
  if (params.distanciaEntrepiso > sobra + 1e-9) {
    anotar('distanciaEntrepiso', `Con ese largo, la distancia a la esquina va de 0 a ${sobra.toFixed(2)} m`);
  }
}

function validarEscalera(params, anotar) {
  const esc = params.escalera;
  if (!esc || typeof esc !== 'object') {
    anotar('escalera', 'Faltan los datos de la escalera');
    return;
  }
  if (typeof esc.activa !== 'boolean') anotar('escalera.activa', 'Valor inválido');
  if (typeof esc.riostras !== 'boolean') anotar('escalera.riostras', 'Valor inválido');
  if (!(esc.forma in DESCANSOS_POR_FORMA)) anotar('escalera.forma', 'Elegí recta, en L, en U o 3/4 de vuelta');
  if (!Array.isArray(esc.descansos) || !esc.descansos.every(Number.isInteger)) anotar('escalera.descansos', 'Lista de descansos inválida');
  if (!['angulos', 'cano'].includes(esc.tipoApoyo)) anotar('escalera.tipoApoyo', 'Elegí ángulos o caño');
  if (esc.peldanos !== undefined && !['encima', 'entre', 'soportes'].includes(esc.peldanos)) anotar('escalera.peldanos', 'Elegí encima, entre los largueros o sobre soportes'); // v1.160; v1.168
  if (![1, 2, 4].includes(esc.columnasDescanso)) anotar('escalera.columnasDescanso', 'Elegí 1, 2 o 4');
  // v1.169: escalera compensada (los primeros escalones doblados).
  if (esc.compensada?.activa) {
    const c = esc.compensada;
    if (!Number.isInteger(c.escalones) || c.escalones < 2 || c.escalones > 8) anotar('escalera.compensada.escalones', 'De 2 a 8 escalones');
    if (!(c.angosto >= 0.05 && c.angosto <= 0.4)) anotar('escalera.compensada.angosto', 'Entre 5 y 40 cm');
    if (c.giroHacia !== null && c.giroHacia !== undefined && !LADOS.includes(c.giroHacia)) anotar('escalera.compensada.giroHacia', 'Elegí una pared');
  }
  Object.entries(LIMITES_ESCALERA).forEach(([campo, limites]) =>
    anotar(`escalera.${campo}`, revisarNumero(esc[campo], limites)));
  ['bajaHacia', 'giroHacia'].forEach((campo) => {
    if (!LADOS.includes(esc[campo])) anotar(`escalera.${campo}`, 'Elegí una pared');
  });
  if (!esc.activa) return;

  // Reglas que solo importan si la escalera está puesta.
  if (!(params.anchoEntrepiso > 0)) {
    anotar('escalera.activa', 'La escalera necesita un entrepiso: destildá "Lleva escalera" o tildá "Lleva entrepiso"');
    return;
  }
  if (esc.bajaHacia === params.ladoEntrepiso) {
    anotar('escalera.bajaHacia', 'No puede bajar hacia la pared donde se apoya el entrepiso');
  }
  // El borde libre mide lo que mide el entrepiso (todo el lado o el tramo del entrepiso parcial).
  const largoBorde = tramoEntrepiso(params).largo;
  const perpendicular = esc.bajaHacia === opuesto(params.ladoEntrepiso);
  const minimo = perpendicular ? esc.ancho / 2 : 0;
  if (esc.posicion < minimo - 1e-9 || esc.posicion > largoBorde - minimo + 1e-9) {
    // v1.103 (Leandro: "cuando modifico el ancho me dice 'Sobre el borde del entrepiso va de 0.38 a 4.03 m', explicalo mejor").
    const m = (n) => n.toFixed(2).replace('.', ',');
    anotar('escalera.posicion', `La escalera quedaría fuera del entrepiso: está a ${m(esc.posicion)} m sobre su borde, y con estas medidas `
      + `tiene que ir entre ${m(minimo)} y ${m(largoBorde - minimo)} m. Corréla primero en Estructura → Escalera → "Posición"`);
  }
  const cantidad = DESCANSOS_POR_FORMA[esc.forma] ?? 0;
  if (cantidad > 0) {
    validarDescansos(esc, cantidad, anotar, params.alturaPiso2);
    const giraPerpendicular = esc.giroHacia !== esc.bajaHacia && esc.giroHacia !== opuesto(esc.bajaHacia);
    if (!giraPerpendicular) anotar('escalera.giroHacia', 'El segundo tramo tiene que girar 90° (elegí una pared de costado)');
  }
}

/**
 * Descansos: uno por giro, en orden de abajo hacia arriba, y cada tramo
 * (incluido el de abajo y el de arriba) con al menos 2 contrahuellas.
 * El error se anota en 'escalera.descansos.<i>' (el campo de ese descanso).
 */
function validarDescansos(esc, cantidad, anotar, alturaPiso2) {
  if (!Array.isArray(esc.descansos) || esc.descansos.length < cantidad) {
    anotar('escalera.descansos', `Faltan descansos: esta forma lleva ${cantidad}`);
    return;
  }
  const { contrahuellas } = calcularEscalones(esc, alturaPiso2);
  if (contrahuellas < 2 * (cantidad + 1)) {
    anotar('escalera.forma', `Con ${contrahuellas} contrahuellas no alcanza para ${cantidad + 1} tramos de 2 o más`);
    return;
  }
  // Cada descanso se controla contra sus vecinos (el de abajo y el de arriba),
  // así el mensaje sale en el campo que se está cambiando.
  for (let i = 0; i < cantidad; i++) {
    const m = esc.descansos[i];
    const abajo = i === 0 ? 0 : esc.descansos[i - 1];
    const arriba = i === cantidad - 1 ? contrahuellas : esc.descansos[i + 1];
    const minimo = abajo + 2;
    const maximo = arriba - 2;
    if (!Number.isInteger(m) || m < minimo || m > maximo) {
      anotar(`escalera.descansos.${i}`, minimo > maximo
        ? `El descanso ${i + 1} no entra: dejá al menos 2 contrahuellas entre descansos`
        : `El descanso ${i + 1} va entre la contrahuella ${minimo} y la ${maximo}`);
    }
  }
}

/**
 * Altura libre de la pared sobre el tramo [desde, hasta] (en metros
 * medidos desde la esquina izquierda). Si la pared tiene pendiente,
 * se toma la parte más baja del tramo.
 */
function alturaLibreEnTramo(lado, desde, hasta, params) {
  const geo = geometriaLados(params)[lado];
  return Math.min(
    alturaEn(...puntoSobreLado(geo, desde), params),
    alturaEn(...puntoSobreLado(geo, hasta), params)
  );
}

/** Distancia (desde la esquina izquierda) donde arranca la abertura. */
export function inicioAbertura(abertura, params) {
  const largo = largoLado(abertura.lado, params);
  return abertura.ladoReferencia === 'izquierda'
    ? abertura.offsetHorizontal
    : largo - abertura.offsetHorizontal - abertura.ancho;
}

/**
 * v1.49: mueve una abertura lo que se la arrastró en el 3D: `du` a lo largo de su pared (hacia la derecha mirándola
 * desde afuera) y `dv` hacia arriba (el antepecho; las puertas no suben). Conserva desde qué esquina se mide y no
 * la deja salir de la pared. Devuelve la abertura cambiada (puede no ser válida si no entra de alto: ver validarAbertura).
 */
export function moverAbertura(abertura, params, du, dv = 0) {
  const largo = largoLado(abertura.lado, params);
  const redondear = (n) => Math.round(n * 100) / 100;
  const inicio = Math.min(Math.max(inicioAbertura(abertura, params) + du, 0), Math.max(0, largo - abertura.ancho));
  const offsetHorizontal = redondear(abertura.ladoReferencia === 'izquierda' ? inicio : largo - inicio - abertura.ancho);
  const alturaAntepecho = abertura.tipo === 'puerta' ? abertura.alturaAntepecho : redondear(Math.max(0, abertura.alturaAntepecho + dv));
  return { ...abertura, offsetHorizontal, alturaAntepecho };
}

/**
 * Verifica que la abertura entre en su pared.
 * Devuelve un texto con el problema, o null si está bien.
 */
export function validarAbertura(abertura, params) {
  const { ancho, alto, offsetHorizontal, alturaAntepecho, lado } = abertura;
  if (!LADOS.includes(lado)) return 'Elegí una pared';
  // v1.17: etiqueta propia (opcional; si falta se muestra solo el número).
  // v1.33: perfil propio del marco ('' o sin dato = el general "Marcos de aberturas").
  if (abertura.perfilMarco !== undefined && (typeof abertura.perfilMarco !== 'string' || abertura.perfilMarco.length > 40)) return 'Perfil del marco inválido';
  // v1.34: qué queda entero en su marco ('jambas' de fábrica, o 'dintel' = dintel y alféizar enteros).
  if (abertura.marcoEntero !== undefined && !['jambas', 'dintel'].includes(abertura.marcoEntero)) return 'Elegí jambas o dintel';
  if (abertura.etiqueta !== undefined && (typeof abertura.etiqueta !== 'string' || abertura.etiqueta.length > LARGO_MAXIMO_ETIQUETA)) {
    return `La etiqueta puede tener hasta ${LARGO_MAXIMO_ETIQUETA} letras`;
  }
  if (abertura.travesanos !== undefined && typeof abertura.travesanos !== 'boolean') return 'Travesaños: valor inválido';
  if (abertura.futura !== undefined && typeof abertura.futura !== 'boolean') return 'A futuro: valor inválido'; // v1.59
  if (!(ancho > 0) || !(alto > 0)) return 'Ancho y alto deben ser mayores a 0';
  if (offsetHorizontal < 0 || alturaAntepecho < 0) return 'Las distancias no pueden ser negativas';

  const largo = largoLado(lado, params);
  if (offsetHorizontal + ancho > largo + 1e-9) {
    return `No entra en la pared (${largo.toFixed(2)} m): distancia + ancho = ${(offsetHorizontal + ancho).toFixed(2)} m`;
  }
  const inicio = inicioAbertura(abertura, params);
  const alturaLibre = alturaLibreEnTramo(lado, inicio, inicio + ancho, params);
  if (alturaAntepecho + alto > alturaLibre + 1e-9) {
    return `Supera la altura de la pared en ese tramo (${alturaLibre.toFixed(2)} m)`;
  }
  return null;
}

/**
 * Copia de una abertura (v1.15, "Duplicar"): misma medida, al lado de la
 * original si entra en la pared y no pisa otra abertura; si no, del otro
 * lado; si tampoco, en el mismo lugar (para moverla a mano).
 * @param aberturas todas las aberturas (para no superponer)
 * @param id        id de la copia
 */
export function copiarAbertura(abertura, aberturas, params, id) {
  const SEPARACION = 0.3; // 30 cm entre la original y la copia
  const pisaOtra = (nueva) => pisaOtraAbertura(nueva, aberturas, params);
  const paso = abertura.ancho + SEPARACION;
  const candidatas = [abertura.offsetHorizontal + paso, abertura.offsetHorizontal - paso]
    .filter((offset) => offset >= 0)
    .map((offset) => ({ ...abertura, id, offsetHorizontal: Number(offset.toFixed(4)) }));
  return candidatas.find((c) => !validarAbertura(c, params) && !pisaOtra(c)) ?? { ...abertura, id };
}

/** true si `nueva` se superpone (a lo largo de la pared) con otra abertura de la misma pared. */
export function pisaOtraAbertura(nueva, aberturas, params) {
  const a = inicioAbertura(nueva, params);
  return aberturas.some((op) => {
    if (op.id === nueva.id || op.lado !== nueva.lado) return false;
    const b = inicioAbertura(op, params);
    return a < b + op.ancho - 1e-9 && b < a + nueva.ancho - 1e-9;
  });
}

/** Medidas de arranque de una puerta y de una ventana nuevas. */
const ABERTURA_NUEVA = {
  puerta: { ancho: 0.9, alto: 2.05, alturaAntepecho: 0 },
  ventana: { ancho: 1, alto: 1, alturaAntepecho: 1 },
};

/**
 * Puerta o ventana nueva en una pared (v1.17: "+ Puerta" / "+ Ventana" dentro de cada pared).
 * Se busca el primer lugar libre desde la esquina izquierda (cada 10 cm, dejando 30 cm de la esquina).
 * @returns {{ abertura } | { error }}
 */
export function aberturaNueva(tipo, lado, aberturas, params, id) {
  const base = {
    id, tipo, lado, ladoReferencia: 'izquierda', offsetHorizontal: 0.3, etiqueta: '', mostrarEtiqueta: true,
    ...ABERTURA_NUEVA[tipo],
  };
  const largo = largoLado(lado, params);
  for (let offset = 0.3; offset + base.ancho <= largo + 1e-9; offset += 0.1) {
    const prueba = { ...base, offsetHorizontal: Number(offset.toFixed(2)) };
    if (!validarAbertura(prueba, params) && !pisaOtraAbertura(prueba, aberturas, params)) return { abertura: prueba };
  }
  return { error: `No hay lugar libre para una ${tipo} de ${base.ancho.toFixed(2)} m en esta pared` };
}
