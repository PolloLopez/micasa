// ==========================================================
// App: estado de la calculadora y armado de la pantalla.
// ----------------------------------------------------------
// Flujo de datos (de arriba hacia abajo):
//   parámetros + aberturas  -> generarEstructura()   (motor/estructura.js)
//   estructura + catálogo   -> calcularPresupuesto() (motor/presupuesto.js)
//   estructura              -> <LoftCanvas> (3D)
// Invariante: params y aberturas guardados en el estado SIEMPRE son
// válidos. Un valor inválido se muestra en el campo pero no se guarda.
// ==========================================================

import { perfilIgualEnLaLista, idDePerfilNuevo } from './motor/perfilesElegidas.js'; // v1.189
import { piezasQueQuedanQuietas } from './motor/medirAbertura.js'; // v1.191
import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import TramosPanel from './componentes/TramosPanel.jsx'; // v1.96
import LoftCanvas from './LoftCanvas.jsx';
import { ContextoFoco, focoDe } from './componentes/contextoFoco.js';
import { moverMueble, encerrarEnLaPlanta, alturaDeApoyo, seApoya, girarMueble } from './motor/interiores.js';
import CampoNumero from './componentes/CampoNumero.jsx';
import CampoOpcional from './componentes/CampoOpcional.jsx';
import CampoSeparacion from './componentes/CampoSeparacion.jsx';
import { BotonResaltar, ZonaResaltable } from './componentes/Resaltar.jsx';
import { ContextoResaltado } from './componentes/contextoResaltado.js';
import { contarResaltadas, mismoCriterio } from './motor/resaltado.js';
import Ayuda from './componentes/Ayuda.jsx';
import { useDialogo, hayDialogoAbierto } from './componentes/useDialogo.js';
import SelectorLado from './componentes/SelectorLado.jsx';
import CampoSelect from './componentes/CampoSelect.jsx';
import AberturasDePared from './componentes/AberturasDePared.jsx';
import TarjetaMateriales from './componentes/TarjetaMateriales.jsx';
import BarraPestanas from './componentes/BarraPestanas.jsx';
import PanelEscalera from './componentes/PanelEscalera.jsx';
import { conPisos } from './motor/pisos.js'; // v1.184
import EscaleraEnObra from './componentes/EscaleraEnObra.jsx'; // v1.186
import TornillosDeChapa from './componentes/TornillosDeChapa.jsx'; // v1.186.2
import VigasExtraDelTecho from './componentes/VigasExtraDelTecho.jsx'; // v1.186.3
import { baseDeLaObra } from './motor/escaleraEnObra.js';
import { nivelarPiso2, nivelarPlantaBaja, alturaHierroAHierro } from './motor/nivelarPiso2.js'; // v1.184.2: al ras = nivelar
import { largoDelLarguero, arranqueEnPlanta } from './motor/pieDeEscalera.js'; // v1.184.1; v1.186 arranque
import NivelarPiso2, { NivelarPlantaBaja } from './componentes/NivelarPiso2.jsx'; // v1.183.6; v1.183.7: planta baja
import PanelTerreno from './componentes/PanelTerreno.jsx';
import TarjetaUniones from './componentes/TarjetaUniones.jsx';
import { BarraSubPestanas, PanelSub } from './componentes/SubPestanas.jsx';
import { useSubPestana, subDeTarjeta } from './hooks/useSubPestana.js'; // v1.184.3
import PanelMesadas from './componentes/PanelMesadas.jsx';
import PanelMuebles from './componentes/PanelMuebles.jsx';
import PanelTabiques from './componentes/PanelTabiques.jsx';
import PanelPersonas from './componentes/PanelPersonas.jsx';
import { FORMAS_TECHO, completarUniones, medidaVista, medidaAlto } from './motor/uniones.js';
import { PILOTINES_CON_MODULO } from './motor/ejes.js';
import { implantacion as calcularImplantacion } from './motor/terreno.js';
import { moduloActivo } from './modulos.js';
import PanelGrada from './componentes/PanelGrada.jsx';
import PanelMontaje from './componentes/PanelMontaje.jsx';
import TablaPresupuesto from './componentes/TablaPresupuesto.jsx';
import { useEstadoGuardado } from './hooks/useEstadoGuardado.js';
import { validarParametros, validarAbertura, copiarAbertura, moverAbertura, LARGO_MAXIMO_ETIQUETA } from './motor/validacion.js';
import { esEdicionVacia, piezaEditadaEnLaEstructura, EDICION_VACIA } from './motor/edicionPiezas.js';
import { duplicarPieza, PREFIJO_AGREGADA, idNuevaAgregada, insumoDePieza, INSUMO_DE_TIPO } from './motor/piezasAgregadas.js';
import { generarEstructura, listarPiezas, infoSeparacion, NOMBRE_TIPO_PIEZA, columnasDePared, correasDelMedio, gemeloDeLarguero } from './motor/estructura.js';
import { largoLado, luzTecho, ladoOpuesto } from './motor/geometria.js';
import MedidasQueNoCierran from './componentes/MedidasQueNoCierran.jsx'; // v1.200
import { medidasQueNoCierran } from './motor/medidasQueNoCierran.js'; // v1.200
import { edicionesQueQuedanQuietas, alturaDesdeMedidaDeObra, medidaDeObraDesdeAltura, MEDIDA_HASTA, medidaHastaDe } from './motor/techoApilado.js'; // v1.197
import { CAMPOS_CON_CANTIDAD, MAXIMO_CANTIDAD, cantidadDe } from './motor/cantidades.js';
import { calcularPresupuesto, CATALOGO_INICIAL, tiposDePanel, panosPorRevestimiento, conPanelesExistentes } from './motor/presupuesto.js';
import { resolverCatalogo, PERFIL_NUEVO, perfilesDeLista, nombrePerfil } from './motor/perfiles.js';
import { proveedoresDe, aplicarProveedor, faltanPrecios, MAS_BARATO, planDeCompra, precioEn, masBaratoEn, totalDeLaObra, listaDeMateriales, kilosDeMateriales, conPrecioCambiado } from './motor/proveedores.js';
import { cerrarPresupuesto } from './motor/cierre.js';
import { useSinCambiosSalvo } from './hooks/useSinCambiosSalvo.js';
import { partesDelPresupuesto, resumenSeguimiento, informeDeSeguimiento, hoy, conAvanceDelArmado, partesDelTrabajo } from './motor/seguimiento.js';
import PanelSeguimiento from './componentes/PanelSeguimiento.jsx';
import PanelCompras from './componentes/PanelCompras.jsx';
import { resumenDeCompras, compraNueva, renglonNuevo } from './motor/compras.js'; // v1.201: compraNueva y renglonNuevo para anotar lo pagado de un revestimiento
import { filasDeLaLista, informeDeCompras } from './motor/listaCompras.js';
import { usoDePerfiles } from './motor/usoDePerfiles.js';
import { congelarPlano, volverALaDeLaApp, cuentaAMano, esCongelado, CAMPOS_A_MANO, sinPiezasDeAberturasBorradas } from './motor/limpiarProyecto.js';
import { rigidezDeLaObra } from './motor/rigidez.js';
import { completarPaneles } from './motor/panelesAtornillados.js'; // v1.167
import { sugerenciasDeFirmeza } from './motor/sugerenciasFirmeza.js';
import { medidasJabalcon } from './motor/jabalcones.js';
import JabalconesDePared from './componentes/JabalconesDePared.jsx';
import PanelCargasPiso from './componentes/PanelCargasPiso.jsx'; // v1.125
import { cargasDelPiso } from './motor/cargasDelPiso.js'; // v1.125
import PanelRigidez from './componentes/PanelRigidez.jsx';
import IndicadorObra from './componentes/IndicadorObra.jsx';
import { jabalconesRepetidos, idsQueSobran } from './motor/jabalconesRepetidos.js'; // v1.135
import { claveJabalconColumna, jabalconesLibresDePared } from './motor/jabalconesColumna.js'; // v1.135; v1.142
import { contramarcoAMano } from './motor/contramarcoAMano.js'; // v1.136
import { conJabalconesFijos, fijarJabalcones, piezaEntrePuntos } from './motor/fijarJabalcones.js'; // v1.144
import { piezasEnLaPared } from './motor/refuerzosPorPlanta.js'; // v1.144
import { nivelarArriba } from './motor/alinear.js'; // v1.148 nivelar arriba
import { alinearTodo, planosDeParedes, grupoParaListar, GRUPOS_FIJOS, PAREDES } from './motor/gruposDeObra.js'; // v1.149: elegir por pared/piso/techo y alinear
import { lasQueTocan } from './motor/lasQueTocan.js'; // v1.210
import { puntasSueltas, opcionesParaPegar, sigueSuelta, tramoDeUnion, sinRefuerzosSueltos, noLleganPorPoco } from './motor/puntasSueltas.js'; // v1.150 · v1.158 tramo de unión
import { elementosDeObra, marcarEnObra } from './motor/avanceObra.js'; // v1.146
import AvanceDeObra from './componentes/AvanceDeObra.jsx'; // v1.146
import { cambiosDeNivel } from './motor/cambiosDeFirmeza.js'; // v1.136
import { devolverColumnasDeLaPared, columnasSacadasPorPared } from './motor/columnasDeVuelta.js'; // v1.135
import { asomanDelRevestimiento, colocarEntrePerfiles } from './motor/asomanDelRevestimiento.js'; // v1.119; v1.121
import { sistemaChapaLanaFenolico, sistemaChapaPoliuretano, capaNueva, chapaSola, CHAPAS_SOLAS } from './motor/sistemaPorCapas.js';
import { baseDeRevestimiento } from './motor/consumibles.js';
import { partesAFuturo, cambiosParteAFuturo, asignacionesConFuturo, subtotalAFuturo, materialesSinPrecio, resumenDelTotal, montoDeObraCivilAFuturo } from './motor/totalDeLaObra.js';
import { A_FUTURO, usaPlanDeCompra } from './motor/proveedores.js';
import ListaDeCompras from './componentes/ListaDeCompras.jsx';
import { PARTES_FIJAS, partesDeLaObra, descuentoPorTerminadas, itemsDeExtras, parteDeItem } from './motor/partesObra.js';
import PanelPartesObra from './componentes/PanelPartesObra.jsx';
import PanelFinanzas from './componentes/PanelFinanzas.jsx';
import PanelObraCivil from './componentes/PanelObraCivil.jsx';
import PanelInstalaciones from './componentes/PanelInstalaciones.jsx';
import { materialesDeInstalaciones } from './motor/instalaciones.js';
import { materialesDeEquipos } from './motor/equipos.js';
import { sugerenciasDeAberturas } from './motor/cortesPaneles.js';
import PanelEquipos from './componentes/PanelEquipos.jsx';
import ComparativaRevestimientos from './componentes/ComparativaRevestimientos.jsx';
import SelectorPerfil from './componentes/SelectorPerfil.jsx';
import CorreasDelTecho from './componentes/CorreasDelTecho.jsx'; // v1.180
import { voladizosDelTecho, piezaQueCoincide, correaDelAlero, LUZ_MAXIMA } from './motor/voladizoTecho.js'; // v1.182
import { correasQueNoTocanElPanel } from './motor/correasSobreVigas.js'; // v1.182.1
import Planos from './componentes/Planos.jsx';
import { ElegirTiraContexto, CambiarSentidoContexto } from './componentes/contextosPlanos.js'; // v1.184.3
import { todasLasVistas } from './motor/planos.js';
import { libroDeObra } from './proyecto/exportarExcel.js';
import { resumenDeObra } from './proyecto/resumenObra.js';
import { OPCIONES_IMPRESION_INICIALES, opcionesImpresionValidas, completarOpcionesImpresion } from './proyecto/opcionesImpresion.js';
import DialogoImprimir from './componentes/DialogoImprimir.jsx';
import HojasImpresion from './componentes/HojasImpresion.jsx';
import MedidasQueFaltan from './componentes/MedidasQueFaltan.jsx'; // v1.210
import { medidasQueFaltan, cambiosDeLaHoja } from './motor/hojaDeMedidas.js'; // v1.210; v1.211 el archivo de la mini app
import { flushSync } from 'react-dom';
import { migrarParams, normalizarCatalogo } from './motor/migracion.js';
import { PARAMS_INICIALES, ABERTURAS_INICIALES } from './motor/parametrosIniciales.js';
import { LADOS, INSUMO } from './motor/constantes.js';
import { comodaParaLargo, cambiosDeComoda } from './motor/comodidad.js'; // v1.183.5: la regla de comodidad manda
import { nombreLado, alturasPared, geometriaLados, alturaMaxima, nombreDePared, pendienteParaAltos, gradosDePendiente, puntaInicialDelTecho } from './motor/geometria.js';
import { COLORES_INICIALES, coloresValidos, completarColores } from './capas.js';
import { crearArchivoProyecto, leerArchivoProyecto, nombreDeArchivo } from './proyecto/archivoProyecto.js';
import { crearLinkProyecto, leerLinkProyecto, tieneProyectoEnLink } from './proyecto/linkProyecto.js';
import { nubeDisponible, crearEnNube, leerDeNube, guardarEnNube, guardarEncimaEnNube, leerHashNube, linksNube } from './proyecto/nube.js';
import DialogoCompartir from './componentes/DialogoCompartir.jsx';
import { sinLaPlata, conLaPlataDe } from './proyecto/sinPlata.js';
import {
  proyectoVacio, proyectoEjemplo, gradaNueva, gradaEjemplo, montajeNuevo, montajeEjemplo,
} from './proyecto/proyectosBase.js';
import {
  crearEntrada, guardarEntrada, borrarEntrada, duplicarEntrada, renombrarEntrada, abrirEntrada,
  hayCambiosSinGuardar, esBibliotecaValida, crearRespaldo, importarRespaldo, nuevoId,
} from './proyecto/biblioteca.js';
import MisProyectos from './componentes/MisProyectos.jsx';
import { useHistorial } from './hooks/useHistorial.js'; // v1.203
import { cambiosDelHistorial } from './proyecto/queCambio.js'; // v1.203
import { reubicarAvance, tieneMarca, sinHuerfanas, motivosDeHuerfanas, volverAMedir } from './motor/reubicarAvance.js'; // v1.114
import { describirPieza, detallesDePieza } from './descripcionPiezas.js';
import { aberturasParaLaObra, aberturaCruda, REFERENCIAS_ANTEPECHO } from './motor/antepecho.js'; // v1.163
import { cambiarParedesAMano } from './motor/paredesAMano.js'; // v1.164
import { piso2IgualAlDeAbajo } from './motor/piso2Igual.js'; // v1.165
import ArmadoPiso from './componentes/ArmadoPiso.jsx';
import { codigosDeCorte, textoDeCodigo } from './motor/hojaDeCorte.js';
import { ahorroPorAberturas, SENTIDOS } from './motor/revestimientos.js'; // v1.99: SENTIDOS
import FilaPiezaCambiada from './componentes/FilaPiezaCambiada.jsx';
import { cambiarCrucesElegidos } from './motor/crucesElegidos.js'; // v1.88
import { abreviarPerfil, perfilDePieza } from './motor/coloresPerfil.js';
import './App.css';

// v1.62: ancho del panel de datos (px): de fábrica, el mínimo para que se lea y el máximo (dejando lugar al 3D).
const ANCHO_PANEL_INICIAL = 520;
const ANCHO_PANEL_MINIMO = 340;
const ANCHO_PANEL_MAXIMO = 1600;
const limitarAnchoPanel = (px) => Math.round(Math.max(ANCHO_PANEL_MINIMO, Math.min(px, ANCHO_PANEL_MAXIMO, window.innerWidth - 320))); // al menos 320 px de 3D

// Versión de la app (la inyecta Vite desde package.json; ver vite.config.js).
// eslint-disable-next-line no-undef
const VERSION_APP = typeof __VERSION_APP__ === 'string' ? __VERSION_APP__ : '';
import Tarjeta from './componentes/Tarjeta.jsx';
import NotaPlegable from './componentes/NotaPlegable.jsx';
import PanelArmado from './componentes/PanelArmado.jsx';
import { marcarPiezas, errorDeMedidaReal, porcentajeDeHierros, resumenDeArmado } from './motor/armado.js'; // v1.83: armado en obra

// --- Validadores para descartar datos viejos de localStorage ---
const paramsGuardadosValidos = (p) =>
  p && typeof p === 'object' && Object.keys(validarParametros(p)).length === 0;
import PerfilesDeLasPartes from './componentes/PerfilesDeLasPartes.jsx'; // v1.83
// El catálogo se normaliza al leerlo (normalizarCatalogo), así que siempre queda completo.
/** v1.22: perfiles que se pueden cambiar en cada pared: [campo, etiqueta, renglón general]. */
const PERFILES_PARED_UI = [
  ['perfilColumnas', 'Columnas', INSUMO.COLUMNA],
  ['perfilHorizontales', 'Horizontales (fajas)', INSUMO.CORREA],
  ['perfilMontantes', 'Montantes', INSUMO.MONTANTE],
  ['perfilMarcos', 'Solera y borde de piso', INSUMO.MARCO],
];
import Buscador from './componentes/Buscador.jsx'; // v1.84
import { filtrarPor } from './motor/buscar.js';

const catalogoGuardadoValido = (c) => Array.isArray(c) && c.some((p) => p.categoria === 'panel');
const aberturasGuardadasValidas = (a) => Array.isArray(a) && a.every((op) => LADOS.includes(op.lado));

/** Opacidad de fábrica del 3D: paneles y OSB se ven a través; los hierros, sólidos. */
const OPACIDADES_INICIALES = { paneles: 0.35, osb: 0.45, hierros: 1, juntas: 1, terreno: 0.9 }; // juntas: v1.24; terreno: v1.34.3
const opacidadesValidas = (o) => o && typeof o === 'object'
  && Object.keys(OPACIDADES_INICIALES).every((k) => Number.isFinite(o[k]) && o[k] >= 0.05 && o[k] <= 1);

/** v1.127: con qué se cubre cada piso. */
const CUBIERTAS_PISO = [['osb', 'Placas OSB'], ['fenolico', 'Placas fenólicas'], ['machimbre', 'Machimbre clavado']];

/** Copia `obj` cambiando el valor en una ruta tipo "paredes.A.separacionVerticales". */
function conValor(obj, ruta, valor) {
  const [clave, ...resto] = ruta.split('.');
  const nuevo = resto.length ? conValor(obj[clave], resto.join('.'), valor) : valor;
  if (Array.isArray(obj)) {
    // Listas (ej. "escalera.descansos.1"): se copia la lista, no se convierte en objeto.
    const copia = [...obj];
    copia[Number(clave)] = nuevo;
    return copia;
  }
  return { ...obj, [clave]: nuevo };
}

/** Total cortito para la pestaña: "$ 7,8 M", "$ 950 mil". */
/** Total completo para la pestaña (v1.28.1: antes "$ 9,4 M", ahora "$ 9.483.620"). */
function pesosCompletos(n) {
  return n.toLocaleString('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 });
}

/** v1.62: plata en pocas letras para las pestañas ("$ 16,4 M", "$ 850 mil"); el número entero va en el cartelito. */
function pesosCortos(n) {
  const coma = (x) => x.toLocaleString('es-AR', { maximumFractionDigits: 1 });
  if (Math.abs(n) >= 1e6) return `$ ${coma(n / 1e6)} M`;
  if (Math.abs(n) >= 1e3) return `$ ${Math.round(n / 1e3).toLocaleString('es-AR')} mil`;
  return `$ ${Math.round(n)}`;
}

export default function App() {
  const [unidad, setUnidad] = useState('m');
  const [paramsGuardados, setParams] = useEstadoGuardado('params', PARAMS_INICIALES, paramsGuardadosValidos, migrarParams);
  // v1.203 (auditoría 22/12, punto 9): desde qué cara del borde de piso medís (la misma en Medidas para la obra y en Techo).
  const [caraDeMedir, setCaraDeMedir] = useEstadoGuardado('medidas.caraDelBorde', 'arriba', (x) => ['arriba', 'eje', 'abajo'].includes(x));
  const [aberturas, setAberturas] = useEstadoGuardado('aberturas', ABERTURAS_INICIALES, aberturasGuardadasValidas);
  const [catalogo, setCatalogo] = useEstadoGuardado('catalogo', CATALOGO_INICIAL, catalogoGuardadoValido, normalizarCatalogo);
  const params = useMemo(() => conPanelesExistentes(paramsGuardados, catalogo), [paramsGuardados, catalogo]);
  // v1.47: los mismos params sin el seguimiento: cargar un pago no recalcula la estructura, el presupuesto ni el 3D.
  const paramsObraSinPisos = useSinCambiosSalvo(params, ['seguimiento', 'finanzas']);
  // v1.184: con los pisos terminados de un solo lugar (motor/pisos.js), para el 3D, los muebles, las personas y el
  // recorrido (calculados, no se graban). Lo que se guarda sigue siendo `params`.
  const paramsObra = useMemo(() => conPisos(paramsObraSinPisos, catalogo), [paramsObraSinPisos, catalogo]);
  const [colores, setColores] = useEstadoGuardado('colores', COLORES_INICIALES, coloresValidos, completarColores);
  // Opacidad del 3D (por navegador, como ver u ocultar el 3D): paneles, OSB y hierros.
  // Las guardadas antes de v1.24 no tienen "juntas": se completan con las de fábrica (no se pierden las demás).
  const [opacidades, setOpacidades] = useEstadoGuardado('opacidades', OPACIDADES_INICIALES, opacidadesValidas,
    (o) => ({ ...OPACIDADES_INICIALES, ...o }));
  // v1.28: imprimir y exportar. capturaRef = función de LoftCanvas que saca las fotos del 3D.
  const capturaRef = useRef(null);
  const [opcionesImpresion, setOpcionesImpresion] = useEstadoGuardado('impresion', OPCIONES_IMPRESION_INICIALES, opcionesImpresionValidas, completarOpcionesImpresion);
  const [dialogoImprimir, setDialogoImprimir] = useState(false);
  // v1.174 (Leandro: "quiero verlo para chequear antes de enviar / exportar"): las hojas en pantalla antes de imprimir.
  const [viendoHojas, setViendoHojas] = useState(false);
  const [capturas, setCapturas] = useState(null); // fotos del 3D para las hojas del PDF
  const [medidasFijas, setMedidasFijas] = useState([]); // las de LoftCanvas, en texto (para el PDF y el Excel)
  const [nombreProyecto, setNombreProyecto] = useEstadoGuardado('nombre', 'Loft', (n) => typeof n === 'string');
  const [aviso, setAviso] = useState(null); // { tipo: 'ok' | 'error', texto }
  // "Mis proyectos": lista guardada en el navegador y cuál está abierto (null = sin guardar).
  const [biblioteca, setBiblioteca] = useEstadoGuardado('biblioteca', [], esBibliotecaValida, undefined, () =>
    setAviso({ tipo: 'error', texto: 'No se pudo guardar en Mis proyectos: el navegador no tiene lugar. Descargá el proyecto como archivo (.json).' }));
  const [idProyectoActual, setIdProyectoActual] = useEstadoGuardado('proyectoActual', null, (v) => v === null || typeof v === 'string');
  // v1.30: link en la nube del proyecto en pantalla: { id, clave (null = solo ver), rev } o null.
  const [nube, setNube] = useEstadoGuardado('nube', null, (v) => v === null
    || (typeof v === 'object' && typeof v.id === 'string' && (v.clave === null || typeof v.clave === 'string') && Number.isInteger(v.rev)));
  const [dialogoCompartir, setDialogoCompartir] = useState(false);
  // v1.128: con o sin internet (en la obra no hay): todo se guarda igual en esta compu; el link ☁ espera a que vuelva.
  const [enLinea, setEnLinea] = useState(() => (typeof navigator === 'undefined' ? true : navigator.onLine !== false));
  useEffect(() => {
    const cambio = () => setEnLinea(navigator.onLine !== false);
    window.addEventListener('online', cambio);
    window.addEventListener('offline', cambio);
    return () => { window.removeEventListener('online', cambio); window.removeEventListener('offline', cambio); };
  }, []);
  // Ver u ocultar el 3D: oculto, el panel de datos usa todo el ancho (cómodo para cargar en el celular).
  const [ver3D, setVer3D] = useEstadoGuardado('ver3D', true, (v) => typeof v === 'boolean');
  const [mostrarProyectos, setMostrarProyectos] = useState(false);
  const [menuAbierto, setMenuAbierto] = useState(false); // menú "⋯" del encabezado en el celular
  const { dialogo, confirmar, pedirTexto, mostrarTexto } = useDialogo(); // ventanas propias (v1.19)
  // Ayuda (v1.19): se abre sola la primera vez (salvo que se entre con un link compartido, que ya pregunta algo).
  const [bienvenidaVista, setBienvenidaVista] = useEstadoGuardado('bienvenidaVista', false, (v) => typeof v === 'boolean');
  const [ayudaAbierta, setAyudaAbierta] = useState(() => !bienvenidaVista && !tieneProyectoEnLink(window.location.hash)
    && !leerHashNube(window.location.hash)); // v1.30.2: con link de la nube tampoco (si no, la confirmación queda encima)
  const cerrarAyuda = () => { setAyudaAbierta(false); setBienvenidaVista(true); };

  // --- Deshacer / rehacer (v1.18) ---
  // v1.203 (auditoría 22/12, punto 12): el historial de deshacer/rehacer vive en su hook (hooks/useHistorial.js).
  const { historial, fotoActual, deshacerCambio, rehacerCambio, empezarDeCero } = useHistorial(paramsGuardados, aberturas, catalogo,
    { setParams, setAberturas, setCatalogo });
  const [verCambios, setVerCambios] = useState(false); // v1.203: la lista de qué cambió
  // Ctrl+Z / Ctrl+Y (o Ctrl+Shift+Z). Dentro de un campo de texto se deja el deshacer propio del campo.
  const deshacerRef = useRef(deshacerCambio);
  const rehacerRef = useRef(rehacerCambio);
  deshacerRef.current = deshacerCambio;
  rehacerRef.current = rehacerCambio;
  useEffect(() => {
    const alTeclear = (ev) => {
      if (hayDialogoAbierto() || ev.target.closest?.('input, textarea, select, [contenteditable="true"]')) return;
      if (ev.key === '?') { ev.preventDefault(); setAyudaAbierta(true); return; } // v1.19: ayuda y atajos
      if (!(ev.ctrlKey || ev.metaKey)) return;
      const tecla = ev.key.toLowerCase();
      if (tecla === 'z' && !ev.shiftKey) { ev.preventDefault(); deshacerRef.current(); }
      else if (tecla === 'y' || (tecla === 'z' && ev.shiftKey)) { ev.preventDefault(); rehacerRef.current(); }
    };
    window.addEventListener('keydown', alTeclear);
    return () => window.removeEventListener('keydown', alTeclear);
  }, []);

  // --- Cálculos (solo se rehacen si cambian sus datos) ---
  // Por seguridad se ignoran aberturas que no entren (ej. datos viejos guardados).
  const aberturasValidas = useMemo(
    // v1.74.1: con paramsObra (sin seguimiento ni finanzas): antes, cada letra en la pestaña Obra (una nota, un pago)
    // hacía una lista nueva y se recalculaba toda la obra (estructura, presupuesto, comparación, planos y 3D).
    () => aberturas.filter((op) => validarAbertura(op, paramsObra) === null),
    [aberturas, paramsObra]
  );
  // v1.163 (Leandro: "las ventanas están medidas desde la cara inferior del borde de piso"): se guarda lo que él midió;
  // para armar la obra se cuenta desde el eje del borde (ver motor/antepecho.js). Las puertas no cambian.
  const aberturasObra = useMemo(() => aberturasParaLaObra(aberturasValidas, params.referenciaAntepecho ?? 'eje',
    medidaAlto({ tipo: 'marco-piso' }, catalogo)), [aberturasValidas, params.referenciaAntepecho, catalogo]);
  // v1.33: con el catálogo, las piezas que se cruzan se cortan contra la que queda entera (uniones).
  const estructura = useMemo(() => generarEstructura(paramsObra, aberturasObra, catalogo), [paramsObra, aberturasObra, catalogo]);
  const piezasDeLaEstructura = useMemo(() => listarPiezas(estructura), [estructura]); // v1.60: para las piezas editadas
  // v1.151: los largueros de la escalera (los de la app y los agregados a mano), para su largo según la madera.
  const zancasDeLaEscalera = useMemo(() => piezasDeLaEstructura.filter((p) => p.tipo === 'zanca'), [piezasDeLaEstructura]);
  // v1.158: todos los hierros de la escalera (los de la app y los agregados a mano), para avisar si alguno quedó quieto.
  const piezasDeLaEscalera = useMemo(() => piezasDeLaEstructura.filter((p) => p.grupos?.includes('escalera') || p.tipo === 'zanca'), [piezasDeLaEstructura]);
  // v1.106: el % de la estructura de hierro puesta (metros), para el indicador del rincón.
  const avanceDeLaEstructura = useMemo(() => {
    const r = resumenDeArmado(piezasDeLaEstructura, params.avancePiezas ?? {});
    return { porcentaje: porcentajeDeHierros(piezasDeLaEstructura, params.avancePiezas ?? {}), instaladas: r.instaladas, total: r.total };
  }, [piezasDeLaEstructura, params.avancePiezas]);
  // v1.119: los perfiles que atraviesan el revestimiento (techo o paredes): se avisan en el rincón.
  // v1.135: jabalcones / diagonales uno encima del otro (caños de más).
  const repetidos = useMemo(() => jabalconesRepetidos(piezasDeLaEstructura, params.avancePiezas ?? {}), [piezasDeLaEstructura, params.avancePiezas]);
  const asomanRevestimiento = useMemo(() => asomanDelRevestimiento(estructura, piezasDeLaEstructura, catalogo), [estructura, piezasDeLaEstructura, catalogo]);
  // v1.114: las marcas de avance cuya pieza ya no existe (y no se encontró dónde quedó).
  const marcasHuerfanas = useMemo(() => {
    const ids = new Set(piezasDeLaEstructura.map((p) => p.id));
    return Object.keys(params.avancePiezas ?? {}).filter((id) => !ids.has(id));
  }, [piezasDeLaEstructura, params.avancePiezas]);
  // v1.200 (auditoría 22/12, punto 1): lo dibujado que no coincide con lo verificado o con Estructura.
  const noCierran = useMemo(() => medidasQueNoCierran(piezasDeLaEstructura, params), [piezasDeLaEstructura, params]);
  // v1.208 (Leandro: "tener siempre a la vista si me salgo de las medidas, o me queda sin soldar algo"): las puntas sin
  // soldar también en el indicador de arriba (antes solo en la barra del 3D), con las que no llegan por poco.
  const sinSoldar = useMemo(() => {
    if (params.tipoProyecto !== 'construccion') return [];
    const apoyadas = (params.uniones?.enteras?.vigasCorreas ?? 'apoyadas') === 'apoyadas' ? ['correa-techo'] : [];
    const deVerdad = puntasSueltas(piezasDeLaEstructura, catalogo, { apoyadas });
    const ya = new Set(deVerdad.map((x) => `${x.pieza.id}:${x.extremo}`));
    return [...deVerdad, ...noLleganPorPoco(piezasDeLaEstructura, catalogo).filter((x) => !ya.has(`${x.pieza.id}:${x.extremo}`))];
  }, [params.tipoProyecto, params.uniones, piezasDeLaEstructura, catalogo]);
  // v1.212: para las pruebas (como window.__elegirPieza3D): la lista de sin soldar con lo que le falta a cada una.
  useEffect(() => {
    window.__faltaPoner = () => piezasDeLaEstructura.filter((p) => !p.madera && !(params.avancePiezas ?? {})[p.id]?.instalada).map((p) => ({ id: p.id, tipo: p.tipo, largo: p.largo, grupos: p.grupos }));
    window.__noCierran = () => noCierran.map((x) => ({ id: x.id, tipo: x.tipo, pieza: x.pieza.tipo, dy: x.dy, distancia: x.distancia }));
    window.__sinSoldar = () => sinSoldar.map((x) => ({ id: x.pieza.id, tipo: x.pieza.tipo, extremo: x.extremo, falta: x.falta, con: x.arreglo?.con?.id ?? x.con?.id }));
  }, [sinSoldar, noCierran, piezasDeLaEstructura, params.avancePiezas]);
  // v1.129: por qué quedó cada una (eliminada, repetida, vieja o perdida), para explicarlo en Armado.
  const motivosHuerfanas = useMemo(() => motivosDeHuerfanas(params.avancePiezas ?? {}, marcasHuerfanas, piezasDeLaEstructura, params.piezasEliminadas ?? []),
    [params.avancePiezas, marcasHuerfanas, piezasDeLaEstructura, params.piezasEliminadas]);
  // v1.63: para cada abertura, cuánto correrla para que caiga en las juntas de los paneles (y cuánto se ahorra).
  const sugerenciasPaneles = useMemo(() => sugerenciasDeAberturas(estructura, aberturasObra, catalogo), [estructura, aberturasObra, catalogo]);
  const esGrada = params.tipoProyecto === 'grada'; // proyecto de grada: otra pantalla de datos
  const esMontaje = params.tipoProyecto === 'montaje'; // montaje industrial: mesas, tanques...
  const esConstruccion = !esGrada && !esMontaje;
  // v1.125: lo pesado sobre los pisos (heladera, copero, lavarropas, cama) y qué refuerzo necesita.
  const cargasPiso = useMemo(() => (esConstruccion ? cargasDelPiso(params, estructura, resolverCatalogo(catalogo)) : null),
    [esConstruccion, params, estructura, catalogo]);
  // v1.25: con qué proveedor y forma de pago se calcula ('' o uno que ya no existe = el primero).
  const proveedores = useMemo(() => proveedoresDe(catalogo), [catalogo]);
  const proveedorElegido = params.proveedorElegido === MAS_BARATO || proveedores.some((p) => p.id === params.proveedorElegido)
    ? params.proveedorElegido : proveedores[0]?.id;
  const formaPago = params.formaPago ?? 'efectivo';
  // v1.68: + el disco (mm por corte) y desde qué largo un sobrante es retazo.
  const opcionesPresupuesto = { excedenteBarras: params.excedenteBarras, compartir: params.compartirCortes, mermaCorte: params.mermaCorte, retazoMinimo: params.retazoMinimo, empalmesSobreApoyo: params.empalmesSobreApoyo };
  const { items: itemsEstructura, total: totalEstructura, gruposCortes } = useMemo(
    () => calcularPresupuesto(estructura, catalogo, { ...opcionesPresupuesto, proveedor: proveedorElegido, pago: formaPago }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [estructura, catalogo, params.excedenteBarras, params.compartirCortes, params.mermaCorte, params.retazoMinimo, params.empalmesSobreApoyo, proveedorElegido, formaPago]
  );
  // v1.68: el código de corte de cada pieza (grupo.barra + letra: "2.3b"), para la hoja de corte, el 3D y los planos.
  const codigosCorte = useMemo(() => codigosDeCorte(gruposCortes), [gruposCortes]);
  // v1.86: dónde está empalmada cada pieza larga (id → { largo, tramos, sobreApoyo, elegido, noEntra }), para el 3D.
  const empalmesDePiezas = useMemo(() => new Map(gruposCortes.flatMap((g) => g.cortes?.empalmes ?? []).filter((x) => x.id).map((x) => [x.id, x])), [gruposCortes]);
  // v1.57: instalaciones (eléctrica, agua, desagües, gas): un renglón por sistema en el presupuesto, con el total de su
  // lista de materiales (los precios se cargan en la pestaña Instalaciones, no por proveedor).
  // v1.58: + los equipos (aires, salamandra, solar) como un "sistema" más (su renglón y su lista).
  const instalaciones = useMemo(() => {
    if (!esConstruccion) return [];
    const equipos = materialesDeEquipos(paramsObra, estructura);
    return [...materialesDeInstalaciones(paramsObra, estructura), ...(equipos.puntos > 0 ? [equipos] : [])];
  }, [esConstruccion, paramsObra, estructura]);
  // v1.70: los extras de cada parte de la obra (ej. manguera y tanza para los pilotines): suman al presupuesto.
  const itemsExtras = useMemo(() => itemsDeExtras(params.seguimiento?.extras ?? [], PARTES_FIJAS), [params.seguimiento?.extras]);
  const totalExtras = itemsExtras.reduce((a, x) => a + x.subtotal, 0);
  const totalInstalaciones = instalaciones.reduce((a, s) => a + s.total, 0) + totalExtras; // (+ extras: van aparte de los proveedores)
  const items = useMemo(() => [...itemsEstructura, ...(totalExtras > 0 ? [{
    id: 'extras', categoria: 'instalacion', nombre: 'Extras de las partes de la obra', perfil: 'Ver Obra → Partes de la obra',
    unidad: 'global', largoBarra: null, cantidad: 1, precio: totalExtras, subtotal: totalExtras, cortes: null,
    detalle: itemsExtras.map((x) => `${x.nombre} (${x.perfil.replace('para ', '')})`).join(', '),
  }] : []), ...instalaciones.map((s) => ({
    id: `inst:${s.sistema}`, categoria: 'instalacion', nombre: s.sistema === 'equipos' ? 'Equipos (aires, salamandra, solar)' : `Instalación ${s.nombre.toLowerCase()}`, perfil: 'Materiales (ver Instalaciones)',
    unidad: 'global', largoBarra: null, cantidad: 1, precio: s.total, subtotal: s.total, cortes: null,
    detalle: s.sistema === 'equipos' ? `${s.puntos} equipo(s): aires, salamandra, solar`
      : `${s.puntos} puntos, ${s.tramos.length} tramos (${s.tramos.reduce((a, t) => a + t.largo, 0).toFixed(1).replace('.', ',')} m)`,
  }))], [itemsEstructura, instalaciones, itemsExtras, totalExtras]);
  // v1.100: las partes de la obra "a futuro" (Obra → Partes, la Lista de compras o Fundación): sus materiales no
  // entran al total ni a lo que falta. Se pasan a la lista de compras como renglones "a futuro".
  const claveFuturas = [...partesAFuturo(params)].sort().join('|');
  const futuras = useMemo(() => new Set(claveFuturas ? claveFuturas.split('|') : []), [claveFuturas]);
  const itemsOtros = useMemo(() => [...itemsExtras, ...instalaciones.map((s) => ({ id: `inst:${s.sistema}`, subtotal: s.total }))], [itemsExtras, instalaciones]);
  const aFuturoOtros = subtotalAFuturo(itemsOtros, estructura, futuras); // extras e instalaciones (no van por proveedor)
  const total = totalEstructura + totalInstalaciones - subtotalAFuturo(itemsEstructura, estructura, futuras) - aFuturoOtros;
  // v1.25: el total con cada proveedor (y con lo más barato de cada material), en efectivo y con tarjeta.
  // v1.74.1: son ~20 presupuestos (lo que más tarda al cambiar una medida): se calculan "diferidos"
  // (useDeferredValue): primero se ve el cambio en pantalla y la comparación se pone al día enseguida, sin trabar.
  const estructuraParaComparar = useDeferredValue(estructura);
  const comparacion = useMemo(() => [...proveedores.map((p) => ({ id: p.id, nombre: p.nombre })),
    { id: MAS_BARATO, nombre: 'Lo más barato de cada material' }].map(({ id, nombre }) => ({
    id,
    nombre,
    ...Object.fromEntries(['efectivo', 'tarjeta'].map((pago) => {
      const r = calcularPresupuesto(estructuraParaComparar, catalogo, { ...opcionesPresupuesto, proveedor: id, pago });
      return [pago, { total: r.total, faltan: faltanPrecios(r.items) }];
    })),
  // v1.74.1: + disco, retazo y empalmes (antes faltaban: la comparación no cambiaba al tocarlos y el presupuesto sí).
  // eslint-disable-next-line react-hooks/exhaustive-deps
  })), [estructuraParaComparar, catalogo, proveedores, params.excedenteBarras, params.compartirCortes, params.mermaCorte, params.retazoMinimo, params.empalmesSobreApoyo]);
  // v1.29: plan de compra (a quién comprarle cada material, contando el flete), con las cantidades de este presupuesto.
  // v1.72: con lo que se eligió a mano en la lista de compras ("Se lo compro a…" o a nadie).
  // v1.100: + los renglones de las partes a futuro.
  const asignaciones = useMemo(() => asignacionesConFuturo(params.seguimiento?.asignaciones ?? {}, [...itemsEstructura, ...itemsOtros], estructura, futuras),
    [params.seguimiento?.asignaciones, itemsEstructura, itemsOtros, estructura, futuras]);
  const planCompra = useMemo(() => planDeCompra(itemsEstructura, resolverCatalogo(catalogo), formaPago, asignaciones),
    [itemsEstructura, catalogo, formaPago, asignaciones]);
  // v1.30.2: el total de la obra (pestaña y TOTAL) es el del plan de compra cuando hay varios proveedores:
  // el de un solo proveedor deja afuera lo que ese no vende (ej. los paneles de otro).
  const totalObra = usaPlanDeCompra(planCompra, proveedores.length) // v1.57: + instalaciones; v1.100: sin lo de a futuro
    ? totalDeLaObra(totalEstructura, planCompra, proveedores.length) + totalInstalaciones - aFuturoOtros : total;
  // v1.31.0: todos los materiales de la obra, sin proveedor (sub-pestaña Materiales del presupuesto).
  // v1.57: con el detalle de las instalaciones (cada caño, curva y caja), para pedir.
  // v1.100: sin lo de las partes a futuro (no falta comprarlo todavía).
  const listaMateriales = useMemo(() => listaDeMateriales([...itemsEstructura, ...instalaciones.flatMap((s) => s.materiales.map((m, k) => ({
    id: `inst:${s.sistema}:${k}`, categoria: 'instalacion', nombre: m.nombre, perfil: s.nombre, unidad: m.unidad, cantidad: m.cantidad,
    precio: m.precio, subtotal: m.total, largoBarra: null, detalle: `Instalación ${s.nombre.toLowerCase()}`,
  }))), ...itemsExtras].filter((i) => !futuras.has(parteDeItem(i, estructura))), resolverCatalogo(catalogo)), [itemsEstructura, instalaciones, itemsExtras, catalogo, futuras, estructura]);
  // v1.70: las partes de la obra (con las instalaciones y los extras) y lo que ya no falta de las terminadas.
  const itemsConInstalaciones = useMemo(() => [...itemsEstructura, ...itemsExtras, ...instalaciones.map((s) => ({
    id: `inst:${s.sistema}`, categoria: 'instalacion', nombre: s.sistema === 'equipos' ? 'Equipos (aires, salamandra, solar)' : `Instalación ${s.nombre.toLowerCase()}`,
    unidad: 'global', cantidad: 1, subtotal: s.total }))], [itemsEstructura, itemsExtras, instalaciones]);
  const partesObra = useMemo(() => partesDeLaObra(itemsConInstalaciones, estructura, params.seguimiento ?? {}, params.obraCivil),
    [itemsConInstalaciones, estructura, params.seguimiento, params.obraCivil]);
  const terminado = useMemo(() => {
    const d = descuentoPorTerminadas(itemsConInstalaciones, estructura, params.seguimiento ?? {}, params.obraCivil);
    // Una instalación terminada: todos sus materiales (cada caño y caja) ya no faltan.
    instalaciones.filter((s) => (params.seguimiento?.terminadas ?? []).includes(`inst:${s.sistema}`))
      .forEach((s) => s.materiales.forEach((m, k) => d.set(`inst:${s.sistema}:${k}`, m.cantidad)));
    return d;
  }, [itemsConInstalaciones, estructura, params.seguimiento, params.obraCivil, instalaciones]);
  // v1.69: lo que ya se compró (Obra → Compras hechas): gastado, lo que falta y cada material con lo comprado.
  // El precio de cada material: el del plan de compra (donde conviene) si hay varios proveedores; si no, el del elegido.
  const listaConPrecioReal = useMemo(() => {
    if (!(proveedores.length > 1 && planCompra?.compras?.length > 0)) return listaMateriales;
    const precio = new Map(planCompra.compras.flatMap((c) => c.materiales.map((m) => [m.clave, m.precio])));
    return listaMateriales.map((m) => (precio.has(m.clave) ? { ...m, precio: precio.get(m.clave), subtotal: m.cantidad * precio.get(m.clave) } : m));
  }, [listaMateriales, planCompra, proveedores.length]);
  // v1.72: la lista de compras (cada renglón con su proveedor, su parte y lo retirado / pagado).
  const filasCompra = useMemo(() => filasDeLaLista({
    items: itemsEstructura, plan: planCompra, catalogo: resolverCatalogo(catalogo), proveedores, asignaciones, pago: formaPago, estructura,
    compras: params.seguimiento?.compras ?? [], terminadas: params.seguimiento?.terminadas ?? [], partes: partesObra,
    otros: [...instalaciones.flatMap((s) => s.materiales.map((m, k) => ({ id: `inst:${s.sistema}:${k}`, nombre: m.nombre, perfil: s.nombre,
      unidad: m.unidad, cantidad: m.cantidad, precio: m.precio }))), ...itemsExtras],
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [itemsEstructura, planCompra, catalogo, proveedores, params.seguimiento, formaPago, estructura, partesObra, instalaciones, itemsExtras]);
  // v1.74.1: el catálogo resuelto una vez (antes se resolvía entero por cada renglón × proveedor, ~330 veces por dibujo).
  const materialPorId = useMemo(() => new Map(resolverCatalogo(catalogo).map((m) => [m.id, m])), [catalogo]);
  const precioEnProveedor = (fila, idProveedor) => {
    const material = materialPorId.get(fila.clave);
    const p = proveedores.find((x) => x.id === idProveedor);
    return material && p ? precioEn(material, p, formaPago) : null;
  };
  // `cambiar` se define más abajo: se pasa envuelto (se llama recién al tocar un botón).
  const listaDeCompras = (
    <ListaDeCompras filas={filasCompra} proveedores={proveedores} compras={params.seguimiento?.compras ?? []} asignaciones={params.seguimiento?.asignaciones ?? {}}
      futuras={futuras} onParteAFuturo={(clave, si, ids) => cambiarParteAFuturo(clave, si, ids)}
      precioEnProveedor={precioEnProveedor} cambiar={(ruta) => cambiar(ruta)} onNuevoProveedor={(nombre) => agregarProveedor(nombre)} />
  );
  const resumenCompras = useMemo(() => resumenDeCompras(listaConPrecioReal, params.seguimiento?.compras ?? [], totalObra, terminado),
    [listaConPrecioReal, params.seguimiento?.compras, totalObra, terminado]);
  // v1.46: cierre: de los materiales al precio de la obra (mano de obra, imprevistos, ganancia e IVA).
  const medidasCierre = {
    m2: (estructura.superficies?.piso ?? 0) + (estructura.superficies?.piso2 ?? 0), // m² cubiertos
    kg: kilosDeMateriales(listaMateriales),
    // v1.53: para la mano de obra por segmento.
    m2Revestimiento: (estructura.superficies?.murosNetos ?? 0) + (estructura.superficies?.techo ?? 0),
    mTabiques: (params.tabiques ?? []).reduce((a, t) => a + t.largo, 0),
    pilotines: estructura.pilotines?.length ?? 0,
  };
  const cierre = cerrarPresupuesto(totalObra, params.cierre, medidasCierre);
  // v1.47: lo que dice el presupuesto de cada parte (un rubro por proveedor y la mano de obra), para el seguimiento.
  const conPlanDeCompra = proveedores.length > 1 && planCompra?.compras?.length > 0;
  const partesSeguimiento = partesDelPresupuesto({
    compras: conPlanDeCompra ? planCompra.compras : [], materiales: totalObra - totalInstalaciones + totalExtras, cierre, instalaciones, // v1.70: los extras, con los materiales
    nombreProveedor: proveedores.find((p) => p.id === proveedorElegido)?.nombre ?? '',
  });
  const resumenObra = resumenSeguimiento(params.seguimiento, partesSeguimiento);
  // v1.100 (auditoría: "la pestaña muestra el total de toda la obra y se lee como lo que falta"): el total dicho
  // entero: obra completa, ya pagado, lo que falta, lo que no tiene precio y lo que queda a futuro.
  const sinPrecio = materialesSinPrecio(usaPlanDeCompra(planCompra, proveedores.length) ? planCompra.sinVendedor ?? []
    : items.filter((i) => i.cantidad > 0 && i.sinPrecio && !i.sinPrecioCargado && !futuras.has(parteDeItem(i, estructura))));
  const precioUnitario = (clave) => listaConPrecioReal.find((m) => m.clave === clave)?.precio ?? null;
  const tapialAFuturo = montoDeObraCivilAFuturo(estructura.obraCivil?.aFuturo?.materiales, precioUnitario);
  const resumenTotal = resumenDelTotal({
    precioObra: cierre.total, materiales: totalObra, pagado: resumenObra.pagado, compras: resumenCompras, sinPrecio: sinPrecio.length,
    aFuturo: {
      materiales: filasCompra.filter((f) => f.proveedor === A_FUTURO).reduce((a, f) => a + f.subtotal, 0) + tapialAFuturo.monto,
      manoDeObra: (cierre.aFuturo ?? []).reduce((a, r) => a + r.monto, 0),
    },
  });
  // Qué queda a futuro (para el resumen): las partes (con nombre) y la mano de obra por segmento.
  const nombresAFuturo = [...[...futuras].map((c) => partesObra.find((p) => p.clave === c)?.nombre ?? PARTES_FIJAS.find((p) => p.clave === c)?.nombre ?? c),
    ...(cierre.aFuturo ?? []).map((r) => r.concepto)];
  // Una parte a futuro (o de vuelta): el mismo cambio desde los tres lugares donde se toca.
  // Al volverla a comprar se borran también las marcas "a futuro" sueltas de sus renglones (las de la v1.93).
  const cambiarParteAFuturo = (clave, si, idsDeLaParte = []) => {
    const guardadas = params.seguimiento?.asignaciones ?? {};
    const sueltas = si ? [] : idsDeLaParte.filter((id) => guardadas[id] === A_FUTURO);
    const sinSueltas = Object.fromEntries(Object.entries(guardadas).filter(([id]) => !sueltas.includes(id)));
    cambiarVarios([...cambiosParteAFuturo(params, clave, si), ...(sueltas.length ? [['seguimiento.asignaciones', sinSueltas]] : [])]);
  };
  // Catálogo con los precios elegidos (para los desplegables de perfiles y el 3D).
  const catalogoConPrecios = useMemo(() => aplicarProveedor(catalogo, proveedorElegido, formaPago), [catalogo, proveedorElegido, formaPago]);
  const paneles = useMemo(() => tiposDePanel(catalogo), [catalogo]);
  // v1.71: por revestimiento, cuánto se ahorra pidiéndolo cortado en las aberturas (contra tiras enteras).
  const ahorrosAberturas = useMemo(() => {
    if (!esConstruccion) return {};
    const panos = panosPorRevestimiento(estructura);
    return Object.fromEntries(paneles.map((t) => [t.id, ahorroPorAberturas(t, panos[t.id] ?? [])]));
  }, [esConstruccion, estructura, paneles]);
  // v1.21: cada uso con el nombre, la barra y el precio de su perfil (para el 3D y el editor de piezas).
  const catalogoResuelto = useMemo(() => resolverCatalogo(catalogoConPrecios), [catalogoConPrecios]);
  // v1.186: la escalera como está en obra: lo que sale de la obra dibujada para empezar (tope → viga de cierre).
  const baseEnObra = useMemo(() => (estructura.escalera && paramsObra.pisosTerminados?.piso
    ? baseDeLaObra(piezasDeLaEstructura, arranqueEnPlanta(estructura.escalera)?.direccion, paramsObra.pisosTerminados.piso.borde, catalogoResuelto)
    : null), [estructura.escalera, paramsObra.pisosTerminados, piezasDeLaEstructura, catalogoResuelto]);
  // v1.103: qué tan firme queda cada pared con viento fuerte (columnas, cruces y jabalcones; orientativo).
  // v1.161: los jabalcones y diagonales con una punta suelta no traban: no cuentan para la firmeza (y se avisa cuáles).
  // v1.184.2 (auditoría 19/12, punto 11: "la firmeza no se recalcula al cambiar vigas y correas"): `piezasQueTraban`
  // depende de cómo van las vigas y las correas; ahora está en las dependencias. Y se calcula UNA vez por obra (punto 15):
  // antes cada uno de los 4 cálculos de firmeza la volvía a armar.
  const vigasCorreasObra = params.uniones?.enteras?.vigasCorreas ?? 'apoyadas';
  const piezasQueTraban = useCallback((e) => sinRefuerzosSueltos(listarPiezas(e), catalogoResuelto,
    { apoyadas: vigasCorreasObra === 'apoyadas' ? ['correa-techo'] : [] }), [catalogoResuelto, vigasCorreasObra]);
  const trabanDeLaObra = useMemo(() => (esConstruccion ? piezasQueTraban(estructura) : null), [esConstruccion, estructura, piezasQueTraban]);
  const refuerzosSueltos = trabanDeLaObra?.sueltos ?? [];
  const rigidez = useMemo(() => (trabanDeLaObra ? rigidezDeLaObra(estructura, trabanDeLaObra.piezas, catalogoResuelto, params.viento ?? 1) : null),
    [trabanDeLaObra, estructura, catalogoResuelto, params.viento]);
  // v1.107 (Leandro: "tener en cuenta lo que falta instalar, qué firmeza quedaría con paneles y demás perfiles"):
  // hoy (solo lo puesto en obra) y terminada con los paneles atornillados (aproximado).
  const rigidezHoy = useMemo(() => (trabanDeLaObra ? rigidezDeLaObra(estructura, trabanDeLaObra.piezas, catalogoResuelto, params.viento ?? 1, { avance: params.avancePiezas ?? {} }) : null),
    [trabanDeLaObra, estructura, catalogoResuelto, params.viento, params.avancePiezas]);
  const rigidezPaneles = useMemo(() => (trabanDeLaObra ? rigidezDeLaObra(estructura, trabanDeLaObra.piezas, catalogoResuelto, params.viento ?? 1, { paneles: completarPaneles(params.panelesAtornillados) }) : null), // v1.167: contando los tornillos
    [trabanDeLaObra, estructura, catalogoResuelto, params.viento, params.panelesAtornillados]);
  // Solo para las pruebas (Playwright): la firmeza y los refuerzos que traban.
  useEffect(() => {
    window.__rigidez = () => ({ huecos: estructura.paredes?.map((w) => ({ lado: w.lado, esquinas: w.esquinas, huecos: w.huecos, muecas: w.muecas })), terminada: rigidez, hoy: rigidezHoy, traban: trabanDeLaObra?.piezas.filter((p) => ['jabalcon','diagonal','riostra'].includes(p.tipo)).map((p) => ({ id: p.id, grupos: p.grupos, desde: p.desde, hasta: p.hasta })), sueltos: trabanDeLaObra?.sueltos ?? [], todas: trabanDeLaObra?.piezas.map((p) => ({ id: p.id, tipo: p.tipo, grupos: p.grupos, desde: p.desde, hasta: p.hasta })) });
  }, [rigidez, rigidezHoy, trabanDeLaObra, estructura]);
  // v1.136 (Leandro: "siempre debe ir actualizando la rigidez… y alertar cuando cambia de nivel"): la firmeza se recalcula
  // sola con cada cambio (los useMemo de arriba); acá, si "terminada" u "hoy" pasa a otro color, se avisa unos segundos.
  const [avisoFirmeza, setAvisoFirmeza] = useState(null);
  const firmezaAntes = useRef({ proyecto: null, terminada: null, hoy: null });
  useEffect(() => {
    const antes = firmezaAntes.current;
    const mismoProyecto = antes.proyecto === nombreProyecto; // al abrir otro proyecto no se avisa
    const cambios = mismoProyecto ? [...cambiosDeNivel(antes.terminada, rigidez, 'Terminada'), ...cambiosDeNivel(antes.hoy, rigidezHoy, 'Hoy')] : [];
    firmezaAntes.current = { proyecto: nombreProyecto, terminada: rigidez, hoy: rigidezHoy };
    if (!cambios.length) return undefined;
    setAvisoFirmeza({ cambios, empeora: cambios.some((c) => !c.mejora) });
    const reloj = setTimeout(() => setAvisoFirmeza(null), 9000);
    return () => clearTimeout(reloj);
  }, [rigidez, rigidezHoy, nombreProyecto]);
  // Las sugerencias: se calculan al abrir el panel (regeneran la obra con cada refuerzo).
  // v1.181: (opciones) → { soloCortas } (Leandro: "quiero evitar diagonales largas").
  const calcularSugerencias = useCallback((opcionesSugerencias = {}) => sugerenciasDeFirmeza(paramsObra, rigidez, (variante) => {
    const e = generarEstructura(variante, aberturasObra, catalogo);
    const r = rigidezDeLaObra(e, piezasQueTraban(e).piezas, catalogoResuelto, params.viento ?? 1);
    // v1.165: con las piezas de esa obra, para decir qué agrega cada sugerencia y dónde.
    return r ? { ...r, piezasVariante: listarPiezas(e) } : r;
  }, (lado) => columnasDePared(paramsObra, lado).length, (lado) => {
    // v1.142 (Leandro: "o que sugiera jabalcones"): los jabalcones que entran en las columnas de esa pared sin chocar.
    const pared = (estructura.paredes ?? []).find((w) => w.lado === lado);
    if (!pared) return [];
    const ya = paramsObra.jabalconesColumna ?? [];
    const libres = jabalconesLibresDePared(pared, piezasDeLaEstructura, catalogo, medidasJabalcon(paramsObra.jabalcon), ya);
    const todos = [...ya, ...libres];
    const conJabalcones = libres.length ? [{ clave: 'jabalconesColumnas', corta: true, texto: `Agregar jabalcones en las columnas donde entran sin chocar (${libres.length})`,
      params: { ...paramsObra, jabalconesColumna: todos }, cambios: [['jabalconesColumna', todos]] }] : [];
    // v1.159 (Leandro: "podrían ser más sencillos de interpretar y dar sugerencias de mejora"): probar también un caño más
    // grueso en las columnas de esa pared (los 2 más grandes de la lista de perfiles, si son más grandes que el de hoy).
    const actual = catalogo.find((i) => i.id === paramsObra.paredes?.[lado]?.perfilColumnas);
    const seccion = (i) => (i.a || 0) * (i.b || i.a || 0);
    const canos = catalogo.filter((i) => i.categoria === 'hierro' && ['cuadrado', 'rectangular'].includes(i.tipo) && i.id !== actual?.id
      && seccion(i) > (actual ? seccion(actual) : 80 * 80)).sort((x, y) => seccion(y) - seccion(x)).slice(0, 2);
    const conCano = canos.map((i) => ({ clave: `columnas:${i.id}`, corta: true, texto: `Columnas de ${nombrePerfil(i).replace('Caño estructural ', 'caño ')} en esta pared`,
      params: conValor(paramsObra, `paredes.${lado}.perfilColumnas`, i.id), cambios: [[`paredes.${lado}.perfilColumnas`, i.id]] }));
    return [...conJabalcones, ...conCano];
  }, piezasDeLaEstructura, estructura.paredes ?? [], opcionesSugerencias), [paramsObra, rigidez, aberturasObra, catalogo, catalogoResuelto, params.viento, estructura, piezasDeLaEstructura, piezasQueTraban]);
  // v1.182: dónde apoya el panel del techo y cuánto vuela (con lo sacado y corrido a mano).
  const voladizos = useMemo(() => voladizosDelTecho(estructura.techo, piezasDeLaEstructura), [estructura, piezasDeLaEstructura]);
  // v1.26: cada pared y planta en 2D (pestaña Planos, PDF y Excel).
  // v1.91: con "tiras enteras" (Imprimir, o Planos para el proveedor), las tiras sin los cortes de las aberturas.
  const sinCortesAberturas = opcionesImpresion.panelesSinCortesAberturas === true;
  const vistas = useMemo(() => todasLasVistas(estructura, paramsObra, catalogoResuelto, aberturasObra, { sinCortesAberturas }),
    [estructura, paramsObra, catalogoResuelto, aberturasObra, sinCortesAberturas]);

  // --- Pestañas del panel (v1.18) ---
  // La elegida se recuerda por navegador. En el celular hay una más, "3D" (vistaMovil):
  // ahí se ve solo el modelo; en las demás, solo los datos (el 3D tapaba toda la pantalla).
  const [pestanaGuardada, setPestanaGuardada] = useEstadoGuardado('pestana', 'estructura', (v) => typeof v === 'string');
  const [vistaMovil, setVistaMovil] = useState('datos');
  const [tiraElegida, setTiraElegida] = useState(null); // v1.103: la tira tocada en el 3D (para marcarla en Planos)
  // v1.174 (Leandro: "al editar, que me marque sobre el 3D en qué panel estoy editando"): la tira tocada en Planos.
  const [tiraPedida, setTiraPedida] = useState(null);
  // v1.62: el ancho del panel de datos en la compu (el 3D usa el resto). Se arrastra el borde entre los dos.
  const [anchoPanel, setAnchoPanel] = useEstadoGuardado('anchoPanel', ANCHO_PANEL_INICIAL,
    (v) => Number.isFinite(v) && v >= ANCHO_PANEL_MINIMO && v <= ANCHO_PANEL_MAXIMO);
  const [arrastrandoDivisor, setArrastrandoDivisor] = useState(false);
  const empezarArrastreDivisor = (ev) => { ev.currentTarget.setPointerCapture(ev.pointerId); setArrastrandoDivisor(true); };
  const arrastrarDivisor = (ev) => { if (arrastrandoDivisor) setAnchoPanel(limitarAnchoPanel(window.innerWidth - ev.clientX - 3)); };
  const soltarDivisor = () => setArrastrandoDivisor(false);
  const pestanas = [
    { clave: '3d', nombre: '3D', soloMovil: true },
    { clave: 'estructura', nombre: esGrada ? 'Grada' : esMontaje ? 'Montaje' : 'Estructura', corto: esGrada ? 'Grada' : esMontaje ? 'Montaje' : 'Estructura' },
    ...(esConstruccion ? [{ clave: 'paredes', nombre: 'Paredes y aberturas', corto: 'Paredes' }] : []),
    { clave: 'materiales', nombre: 'Materiales' },
    // v1.100: con algo pagado, el cartelito dice lo que FALTA (antes, el precio de toda la obra, que se leía como lo que falta).
    { clave: 'presupuesto', nombre: 'Presupuesto', corto: 'Presup.',
      detalle: resumenTotal.conAvance ? `falta ${pesosCortos(resumenTotal.falta)}` : pesosCortos(resumenTotal.obra),
      detalleCompleto: [`obra ${pesosCompletos(resumenTotal.obra)}`, resumenTotal.conAvance && `pagado ${pesosCompletos(resumenTotal.pagado)}`,
        resumenTotal.conAvance && `falta ${pesosCompletos(resumenTotal.falta)}`, resumenTotal.sinPrecio > 0 && `${resumenTotal.sinPrecio} materiales sin precio (no suman)`]
        .filter(Boolean).join(' · ') },
    ...(esConstruccion ? [{ clave: 'instalaciones', nombre: 'Instalaciones', corto: 'Instalac.' }] : []), // v1.57
    { clave: 'planos', nombre: 'Planos' }, // v1.26: paredes y plantas acotadas, para imprimir y exportar
    // v1.47: pagos, contratos y avance de la obra.
    { clave: 'obra', nombre: 'Obra', corto: 'Obra', detalle: resumenObra.rubros > 0 ? `✓ ${pesosCortos(resumenObra.pagado)}` : undefined, // lo pagado (el cartelito lo dice entero)
      detalleCompleto: resumenObra.rubros > 0 ? `pagado ${pesosCompletos(resumenObra.pagado)}` : undefined },
  ];
  // Si la guardada no existe en este tipo de proyecto (ej. "Paredes" en una grada), se usa la primera.
  const pestanaActiva = pestanas.some((p) => p.clave === pestanaGuardada && !p.soloMovil) ? pestanaGuardada : 'estructura';
  const elegirPestana = (clave) => {
    if (clave === '3d') {
      setVistaMovil('3d');
      return;
    }
    setVistaMovil('datos');
    setPestanaGuardada(clave);
    setFoco(null); // v1.78: al cambiar de pestaña a mano se suelta lo abierto desde el aviso "sin precio" (o el 3D)
  };
  // v1.42.1: lo elegido en el 3D abre su tarjeta (y su ficha) en la pestaña donde se edita; soltarlo la vuelve a cerrar.
  const [foco, setFoco] = useState(null);
  const elegirDesde3D = (elegido) => {
    const nuevo = focoDe(elegido);
    setFoco(nuevo);
    if (nuevo && vistaMovil !== '3d' && pestanas.some((p) => p.clave === nuevo.pestana)) setPestanaGuardada(nuevo.pestana);
    // v1.73: y la sub-pestaña donde está su tarjeta (en el mismo render, así la tarjeta ya se ve al traerla a la vista).
    const sub = nuevo && subPestanas[nuevo.pestana];
    const destino = sub && subDeTarjeta(sub.opciones, nuevo.tarjeta);
    if (destino) sub.elegir(destino);
  };
  // v1.78: desde el aviso "sin precio" del Presupuesto, a la ficha del material en Materiales (abierta y a la vista).
  // Usa el mismo foco que el 3D: la ficha con esa clave se abre sola (FichaPlegable, ListaPerfiles).
  const irAPrecio = (item) => {
    const [sub, clave] = item.perfilId ? ['perfiles', `perfil:${item.perfilId}`]
      : item.categoria === 'panel' ? ['revestimientos', `revestimiento:${item.id}`]
        : item.categoria === 'accesorio' ? ['otros', `accesorio:${item.id}`] : ['otros', `material:${item.id}`];
    setVistaMovil('datos');
    setPestanaGuardada('materiales');
    setSubMateriales(sub);
    setFoco({ pestana: 'materiales', tarjeta: null, item: clave }); // tarjeta null: no se marca la tarjeta entera, solo la ficha
  };
  // v1.79: desde el Presupuesto, a la lista de compras (que vive solo en Obra).
  const irALista = () => {
    setVistaMovil('datos');
    setPestanaGuardada('obra');
    setSubObra('lista');
    setFoco(null);
    window.scrollTo?.({ top: 0 });
  };
  // v1.100: desde el resumen del Presupuesto, a Obra → Partes (donde se ponen las partes a futuro).
  const irAPartes = () => {
    setVistaMovil('datos');
    setPestanaGuardada('obra');
    setSubObra('partes');
    setFoco(null);
    window.scrollTo?.({ top: 0 });
  };
  // v1.115: a Estructura → Piezas a mano (lo hecho a mano, desde Mis proyectos y desde Uniones).
  const irAPiezasAMano = () => {
    setVistaMovil('datos');
    setPestanaGuardada('estructura');
    setSubEstructura('piezas');
    setFoco(null);
    window.scrollTo?.({ top: 0 });
  };
  // La pared elegida (sus hierros o una abertura) se trae a la vista.
  useEffect(() => {
    if (!foco?.item?.startsWith('pared:')) return;
    document.getElementById(`pared-${foco.item.slice(6)}`)?.parentElement?.scrollIntoView?.({ block: 'start', behavior: 'smooth' });
  }, [foco]);
  // v1.44: mover y girar muebles desde el 3D (arrastrando, con las flechas o con los botones).
  // v1.49: desde el 3D el mueble no puede quedar afuera de la planta (se frena en la pared) y, si se apoya solo
  // (cafetera, horno de aire…), sube o baja a la mesada o el mueble que tenga abajo.
  const acomodarMueble = (m) => {
    const adentro = encerrarEnLaPlanta(params, m);
    return seApoya(adentro) ? { ...adentro, elevacion: alturaDeApoyo(params, adentro) } : adentro;
  };
  const moverMuebleDesde3D = (id, dx, dz) => {
    const i = params.muebles.findIndex((m) => m.id === id);
    if (i >= 0) cambiar(`muebles.${i}`)(acomodarMueble(moverMueble(params, params.muebles[i], dx, dz)));
  };
  const girarMuebleDesde3D = (id, sentido) => {
    const i = params.muebles.findIndex((m) => m.id === id);
    if (i >= 0) cambiar(`muebles.${i}`)(acomodarMueble(girarMueble(params.muebles[i], sentido)));
  };
  const lados = useMemo(() => geometriaLados(params), [params]);
  // v1.32: la casa en su terreno (distancias, avisos) y el pedido para que el 3D muestre todo el lote.
  // Módulo Terreno (se puede apagar por instalación, ver modulos.js): apagado, no se muestra nada (los datos quedan).
  const moduloTerreno = moduloActivo('terreno');
  const moduloMuebles = moduloActivo('muebles'); // v1.38

  // --- Sub-pestañas (v1.73): cada pestaña larga partida en pocas partes (una a la vez) ---
  // tarjetas = ids de las tarjetas de cada parte: lo elegido en el 3D abre la suya (contextoFoco.js).
  // v1.109: dónde llega cada punta de una pieza agregada ('eje' = como estaba: se borra).
  const cambiarPuntaAgregada = (id, punta, modo) => {
    const actuales = params.puntasAgregadas ?? {};
    const { [punta]: _x, ...resto } = actuales[id] ?? {}; // eslint-disable-line no-unused-vars
    const deEsta = modo === 'eje' ? resto : { ...resto, [punta]: modo };
    const { [id]: _y, ...otras } = actuales; // eslint-disable-line no-unused-vars
    return cambiar('puntasAgregadas')(Object.keys(deEsta).length ? { ...otras, [id]: deEsta } : otras);
  };
  // v1.109 (Leandro: "guardar el plano como lo tengo, así limpio lo que se eliminó y editó a mano… para tener trazabilidad"):
  // primero una copia con fecha (archivo + Mis proyectos), después congelar o volver a la de la app.
  const guardarCopiaDelPlano = () => {
    const fecha = hoy();
    const nombre = `${nombreProyecto || 'Proyecto'} — plano del ${fecha.split('-').reverse().join('-')}`;
    descargarJson(crearArchivoProyecto({ ...proyectoActual, nombre }), nombreDeArchivo(`${nombreProyecto || 'Proyecto'} plano`)); // el archivo ya lleva la fecha
    setBiblioteca((prev) => guardarEntrada(prev, crearEntrada({ ...proyectoActual, nombre }, { nombre })));
    return nombre;
  };
  const limpiarLoHechoAMano = async (forma) => {
    const ok = await confirmar({
      titulo: forma === 'congelar' ? 'Congelar el plano como está' : 'Volver a la estructura de la app',
      mensaje: forma === 'congelar'
        ? 'La obra queda igual. Lo hecho a mano hasta hoy pasa a ser "el plano de hoy" y deja de aparecer en la lista (se puede ver). Antes se guarda una copia con fecha (archivo y Mis proyectos).'
        : 'Se borra todo lo hecho a mano (agregadas, eliminadas, editadas, cruces, empalmes y puntas) y la estructura vuelve a la que calcula la app. El avance de lo puesto en obra se queda. Antes se guarda una copia con fecha (archivo y Mis proyectos).',
      aceptar: forma === 'congelar' ? 'Guardar copia y congelar' : 'Guardar copia y volver', cancelar: 'Cancelar',
    });
    if (!ok) return;
    const copia = guardarCopiaDelPlano();
    const nuevos = forma === 'congelar' ? congelarPlano(params, hoy()) : volverALaDeLaApp(params);
    const cambios = forma === 'congelar' ? [['planoCongelado', nuevos.planoCongelado]] : [...Object.keys(CAMPOS_A_MANO).map((c) => [c, nuevos[c]]), ['planoCongelado', null]];
    const error = cambiarVarios(cambios);
    setAviso(error ? { tipo: 'error', texto: error } : { tipo: 'ok', texto: `Copia guardada: "${copia}" (archivo y Mis proyectos). ${forma === 'congelar' ? 'Plano congelado.' : 'Volvió a la estructura de la app.'}` });
  };
  const [verCongeladas, setVerCongeladas] = useState(false);
  const cantidadPiezasAMano = params.piezasAgregadas.length + params.piezasEliminadas.length + Object.keys(params.piezasEditadas).length
    + (params.piezasEnteras?.length ?? 0) + Object.keys(params.unionesPieza ?? {}).length + Object.keys(params.empalmesPieza ?? {}).length
    + Object.keys(params.crucesElegidos ?? {}).length // v1.86; v1.88: + los cruces elegidos uno por uno
    + Object.keys(params.puntasAgregadas ?? {}).length + Object.keys(params.sostenes ?? {}).length; // v1.109, v1.117
  const opcionesEstructura = [
    { clave: 'planta', icono: '📐', nombre: 'Planta', tarjetas: ['planta'] },
    { clave: 'pisos', icono: '🟫', nombre: 'Pisos y entrepiso', tarjetas: ['pisos'] },
    { clave: 'escalera', icono: '🪜', nombre: 'Escalera', tarjetas: ['escalera'] },
    { clave: 'techo', icono: '🏠', nombre: 'Techo', tarjetas: ['techo'] },
    { clave: 'fundacion', icono: '🧱', nombre: 'Fundación, obra civil y terreno', tarjetas: ['fundacion', 'obraCivil', 'terreno'] },
    { clave: 'piezas', icono: '✂️', nombre: 'Piezas a mano', marca: cantidadPiezasAMano || null, tarjetas: ['eliminadas'] },
  ];
  const opcionesParedes = [
    { clave: 'paredes', icono: '🧱', nombre: 'Paredes y aberturas', tarjetas: ['paredes'] },
    { clave: 'mesadas', icono: '🍳', nombre: 'Mesadas', marca: params.mesadas?.length || null, tarjetas: ['mesadas'] },
    { clave: 'tabiques', icono: '🚪', nombre: 'Tabiques', marca: params.tabiques?.length || null, tarjetas: ['tabiques'] },
    ...(moduloMuebles ? [{ clave: 'muebles', icono: '🛋️', nombre: 'Muebles', marca: params.muebles?.length || null, tarjetas: ['muebles'] }] : []),
    { clave: 'personas', icono: '🧍', nombre: 'Personas', tarjetas: ['personas'] },
  ];
  const opcionesMateriales = [
    { clave: 'proveedores', icono: '🏪', nombre: 'Proveedores' },
    { clave: 'perfiles', icono: '📏', nombre: 'Perfiles y cortes' },
    { clave: 'otros', icono: '📦', nombre: 'Otros materiales' },
    ...(esConstruccion ? [
      { clave: 'revestimientos', icono: '🪟', nombre: 'Revestimientos' },
      { clave: 'uniones', icono: '🔩', nombre: 'Uniones', tarjetas: ['uniones'] },
    ] : []),
  ];
  const opcionesInstalaciones = [
    { clave: 'instalaciones', icono: '🔌', nombre: 'Instalaciones' },
    { clave: 'equipos', icono: '❄️', nombre: 'Equipos' },
  ];
  const opcionesObra = [
    { clave: 'lista', icono: '🛒', nombre: 'Lista de compras', ayuda: 'Tildar lo retirado y lo pagado' },
    { clave: 'compras', icono: '🧾', nombre: 'Compras hechas', marca: params.seguimiento?.compras?.length || null },
    { clave: 'partes', icono: '✅', nombre: 'Partes y extras', ayuda: 'Partes terminadas y lo que agregaste a cada una' },
    { clave: 'armado', icono: '🔩', nombre: 'Armado (hierro)', ayuda: 'Qué fierros de la estructura de hierro ya están puestos y con qué medida' }, // v1.83; v1.104: dice que es el hierro
    { clave: 'seguimiento', icono: '👷', nombre: 'Avance y contratistas' },
    { clave: 'finanzas', icono: '💰', nombre: 'Finanzas' },
  ];
  const [subEstructura, setSubEstructura] = useSubPestana('estructura', opcionesEstructura);
  const [subParedes, setSubParedes] = useSubPestana('paredes', opcionesParedes);
  const [subMateriales, setSubMateriales] = useSubPestana('materiales', opcionesMateriales);
  const [subInstalaciones, setSubInstalaciones] = useSubPestana('instalaciones', opcionesInstalaciones);
  const [subObra, setSubObra] = useSubPestana('obra', opcionesObra);
  const subPestanas = {
    estructura: { opciones: opcionesEstructura, elegir: setSubEstructura },
    paredes: { opciones: opcionesParedes, elegir: setSubParedes },
  };
  // La grada y el montaje tienen poco: sin sub-pestañas en Estructura (null = se ve todo).
  const subEstructuraVista = esConstruccion ? subEstructura : null;
  const implantacion = useMemo(() => (moduloTerreno ? calcularImplantacion(params) : null), [params, moduloTerreno]);
  const [pedidoVerTerreno, setPedidoVerTerreno] = useState(0);
  const verTerreno = () => {
    setPedidoVerTerreno((n) => n + 1);
    if (window.matchMedia?.('(max-width: 1000px)').matches) setVistaMovil('3d'); // en el celular, ir al 3D
  };

  // --- Resaltar en el 3D (v1.27) ---
  // Con el mouse encima (o el foco adentro) de un perfil, un renglón o una parte, el 3D pinta sus piezas.
  // El 👁 lo deja fijo (en el celular además pasa a la vista 3D). Manda el del mouse; si no hay, el fijo.
  const [resaltadoMouse, setResaltadoMouse] = useState(null);
  const [resaltadoFijo, setResaltadoFijo] = useState(null);
  const [piezaPedida, setPiezaPedida] = useState(null);
  // v1.129 (Leandro: "me da la opción Aplicar, no Ver cómo quedaría puesta"): un refuerzo mirado ANTES de aplicarlo.
  // { texto, cambios, piezas: las piezas nuevas que sumaría (se dibujan como fantasma) }
  const [vistaPrevia, setVistaPrevia] = useState(null); // v1.123: { id, vez } la pieza que el 3D tiene que elegir y centrar
  const resaltado = resaltadoMouse ?? resaltadoFijo;
  const contextoResaltado = useMemo(() => ({
    fijo: resaltadoFijo,
    alPasar: (criterio) => setResaltadoMouse((prev) => (mismoCriterio(prev, criterio) ? prev : criterio)),
    alternarFijo: (criterio) => {
      const soltar = mismoCriterio(resaltadoFijo, criterio);
      setResaltadoFijo(soltar ? null : criterio);
      if (!soltar && window.matchMedia?.('(max-width: 1000px)').matches) setVistaMovil('3d');
    },
  }), [resaltadoFijo]);
  const cantidadResaltadas = useMemo(
    // v1.64: una pieza eliminada se dibuja como fantasma: también cuenta.
    () => (resaltado ? contarResaltadas(resaltado.tipo === 'pieza' ? [...listarPiezas(estructura), ...(estructura.eliminadasEncontradas ?? [])]
      : listarPiezas(estructura), resaltado, catalogoResuelto) : 0),
    [resaltado, estructura, catalogoResuelto]);
  const cartelResaltado = resaltado
    ? `${resaltado.nombre}: ${cantidadResaltadas === 0 ? 'no hay piezas' : `${cantidadResaltadas} pieza${cantidadResaltadas === 1 ? '' : 's'}`}${resaltado === resaltadoFijo ? ' (fijado)' : ''}`
    : null;
  // Esc suelta el resaltado fijo (salvo escribiendo en un campo: ahí Esc deshace lo escrito).
  useEffect(() => {
    if (!resaltadoFijo) return undefined;
    const alTeclear = (e) => {
      if (e.key !== 'Escape' || hayDialogoAbierto() || e.target.closest?.('input, select, textarea')) return;
      setResaltadoFijo(null);
    };
    window.addEventListener('keydown', alTeclear);
    return () => window.removeEventListener('keydown', alTeclear);
  }, [resaltadoFijo]);

  // --- Handlers (manejadores de eventos) ---

  /**
   * Prueba un cambio en `ruta`. Si deja datos inválidos devuelve el
   * mensaje de error (y no guarda); si está bien, guarda y devuelve null.
   */
  const cambiar = (ruta) => (valor) => aplicarSiValido(conValor(params, ruta, valor), ruta);
  // v1.175: "montala al revés" desde los planos de paneles (cada pared tiene su sentido; el techo, el suyo).
  const cambiarSentidoPanel = (lado, sentido) => cambiar(lado === 'techo' ? 'sentidoPanelTecho' : `paredes.${lado}.sentidoPanel`)(sentido);
  // v1.175: desde la vista previa de las hojas, ir a la tira en Planos (y marcarla en el 3D).
  const irATiraDesdeHojas = (lado, x, h) => {
    setViendoHojas(false);
    elegirPestana('planos');
    setTiraPedida({ lado, cara: 'exterior', x, h, cuando: Date.now() });
    // Después de que se dibuje la pestaña: abrir el dibujo y los paneles de esa pared, y bajar hasta ella.
    setTimeout(() => {
      const seccion = document.getElementById(`plano-${lado}`);
      seccion?.querySelectorAll('.titulo-parte[aria-expanded="false"]').forEach((b) => {
        if (/^\W*(Dibujo|Paneles|Plano de cada panel)/.test(b.textContent)) b.click();
      });
      (seccion ?? document.getElementById('planos'))?.scrollIntoView({ block: 'start' });
    }, 80);
  };
  /** v1.54: varios cambios juntos (ej. quitar un acreedor toca las finanzas y los pagos de la obra). [[ruta, valor], …] */
  const cambiarVarios = (cambios) => aplicarSiValido(cambios.reduce((p, [ruta, valor]) => conValor(p, ruta, valor), params), cambios[0][0]);
  /**
   * v1.43.1: tirantes de hierro o madera de un piso ('' = planta baja, '2' = piso 2). Pasando a madera, ese piso arma
   * los tirantes apoyados sobre los transversales de perfil C (lo normal con madera); el otro piso no cambia.
   */
  const cambiarTirantes = (piso, material) => {
    let nuevos = conValor(params, `tirantesPiso${piso}`, material);
    if (material === 'madera') nuevos = conValor(nuevos, `uniones.enteras.tirantesTransversales${piso}`, 'apoyados');
    return aplicarSiValido(nuevos, `tirantesPiso${piso}`);
  };

  /** v1.60: la altura de un nivel (al ras o eje con eje); los proyectos de antes no tienen `ras`: se completa. */
  const cambiarRas = (nivel) => (valor) => cambiar('uniones.ras')({ ...completarUniones(params.uniones).ras, [nivel]: valor });

  /** Valida unos parámetros nuevos y, si están bien, los deja. Devuelve el error (para el campo `ruta`) o null. */
  // v1.205: las medidas que corren las piezas (y cambian el nombre de los jabalcones que arma la app).
  const MEDIDAS_QUE_CORREN = /^(altura|pendienteTecho|largo|ancho|elevacion|caidaTecho|techoApilado|alturaPiso2|cantidades|paredes\.[A-D]\.separacion)/;
  const aplicarSiValido = (nuevosPedidos, ruta) => {
    // v1.205 (Leandro: "cambié medidas y aparecieron diagonales que no existían"): una medida que corre los jabalcones
    // de la app (se llaman por su lugar) primero los fija como están; si no, los sacados o editados vuelven como nuevos.
    const fijados = MEDIDAS_QUE_CORREN.test(String(ruta)) ? conJabalconesFijos(nuevosPedidos, params, piezasDeLaEstructura) : { params: nuevosPedidos, cuantos: 0 };
    const nuevos = fijados.params;
    const errores = validarParametros(nuevos);
    // v1.103 (Leandro: "explicalo mejor"): si lo que no entra es OTRO dato (ej. al achicar el ancho, la escalera), se dice que
    // es por eso; antes salía el mensaje de la escalera en el campo del ancho, sin más.
    if (Object.keys(errores).length > 0) return errores[ruta] || `Con ese valor, otra cosa deja de entrar. ${Object.values(errores)[0]}.`;

    const aberturaQueNoEntra = aberturas.find((op) => validarAbertura(op, nuevos) !== null);
    if (aberturaQueNoEntra) {
      return `Una ${aberturaQueNoEntra.tipo} (${nombreDePared(aberturaQueNoEntra.lado, nuevos)}) dejaría de entrar. Movela o quitala primero.`;
    }
    // v1.135: al pedir otra vez N columnas en una pared, las que se habían sacado a mano vuelven.
    setParams(conAvanceAlDia(devolverColumnasDeLaPared(nuevos, ruta, aberturasObra, catalogo), ruta));
    if (fijados.cuantos) setAviso({ tipo: 'ok', texto: `📌 Antes de cambiar la medida se fijaron ${fijados.cuantos} jabalcones como estaban (así no reaparecen los que sacaste). Ctrl+Z lo deshace todo.` });
    return null;
  };
  /**
   * v1.114 (el 🔴 de la revisión del flujo): si el cambio hace que piezas cambien de id (una unión que las parte en
   * tramos, una medida que las corre), las marcas de avance pasan a la pieza nueva en el MISMO cambio (así Ctrl+Z
   * deshace las dos cosas juntas). Ver motor/reubicarAvance.js.
   */
  const conAvanceAlDia = (nuevos, ruta) => {
    const avance = nuevos.avancePiezas ?? {};
    if (Object.keys(avance).length === 0 || /^(seguimiento|finanzas)/.test(String(ruta))) return nuevos;
    const soloAvance = ruta === 'avancePiezas';
    const piezas = soloAvance ? piezasDeLaEstructura
      : listarPiezas(generarEstructura(nuevos, aberturas.filter((op) => validarAbertura(op, nuevos) === null), catalogo));
    const r = reubicarAvance(avance, piezas, nuevos.piezasEliminadas ?? []);
    return r.cambio ? { ...nuevos, avancePiezas: r.avance } : nuevos;
  };

  // --- Separaciones por medida o por cantidad (v1.27) ---
  const cantidades = params.cantidades ?? {};
  const sinCantidad = (ruta) => Object.fromEntries(Object.entries(cantidades).filter(([k]) => k !== ruta));
  /** Cantidad nueva para un campo (ya validado entero en CampoSeparacion). */
  const cambiarCantidad = (ruta) => (n) => aplicarSiValido({ ...params, cantidades: { ...cantidades, [ruta]: n } }, ruta);

  /**
   * Pasa un campo de medida a cantidad (o al revés) llevando el valor, así la estructura no salta:
   * "cada 2.50 m" en 7.50 m → "4 columnas"; y al volver, la separación pareja que daban.
   * 'sin' = destildar un opcional: por medida y en 0.
   */
  const cambiarModo = (ruta, modo) => {
    const info = infoSeparacion(params, ruta);
    const { minimo } = CAMPOS_CON_CANTIDAD[ruta];
    if (modo === 'sin') return aplicarSiValido(conValor({ ...params, cantidades: sinCantidad(ruta) }, ruta, 0), ruta);
    if (modo === 'cantidad') {
      const estimada = info.porVano ? montantesPorVanoEstimados(ruta) : info.cantidad ?? 3;
      const n = Math.min(MAXIMO_CANTIDAD, Math.max(minimo, 1, estimada));
      return aplicarSiValido({ ...params, cantidades: { ...cantidades, [ruta]: n } }, ruta);
    }
    // A medida: la separación que daba la cantidad, redondeada al cm (si no vale, queda la medida de antes).
    const sinEsta = { ...params, cantidades: sinCantidad(ruta) };
    const separacion = info.porVano ? separacionMontantesEstimada(ruta) : info.separacion;
    if (separacion > 0) {
      const conMedida = conValor(sinEsta, ruta, Math.round(separacion * 100) / 100);
      if (Object.keys(validarParametros(conMedida)).length === 0) return aplicarSiValido(conMedida, ruta);
    }
    return aplicarSiValido(sinEsta, ruta);
  };
  /** Montantes: con la separación de columnas de su pared se estima cuántos entran por vano (y al revés). */
  const separacionColumnas = (ruta) => infoSeparacion(params, ruta.replace('separacionMontantes', 'separacionVerticales')).separacion;
  const montantesPorVanoEstimados = (ruta) => {
    const medidaMontantes = ruta.split('.').reduce((o, k) => o[k], params);
    return medidaMontantes > 0 ? Math.round(separacionColumnas(ruta) / medidaMontantes) - 1 : 1;
  };
  const separacionMontantesEstimada = (ruta) => separacionColumnas(ruta) / ((cantidades[ruta] ?? 0) + 1);

  // v1.165: el piso 2 igual que la planta baja, de un toque (motor/piso2Igual.js).
  const piso2Igual = useMemo(() => piso2IgualAlDeAbajo(params, catalogo), [params, catalogo]);
  const igualarPiso2 = () => {
    const error = piso2Igual.params.length ? cambiarVarios(piso2Igual.params) : null;
    if (error) { setAviso({ tipo: 'error', texto: `No se pudo: ${error}` }); return; }
    piso2Igual.perfiles.forEach(([id, cambios]) => actualizarInsumo(id, cambios));
    setAviso({ tipo: 'ok', texto: `🪵 El piso 2 quedó igual que la planta baja (${piso2Igual.distintos} cambios). Revisá en el 3D y en Materiales.` });
  };
  const cambiarInsumo = (id, campo, valor) =>
    setCatalogo((prev) => prev.map((p) => (p.id === id ? { ...p, [campo]: valor } : p)));
  /** Varios campos juntos (ej. el tipo de un perfil y sus medidas). */
  /**
   * v1.201 (auditoría 22/12, punto 3): lo pagado de un revestimiento ("Lo que ya compraste") se anota como una compra en
   * Obra → Compras hechas (un ticket con el monto), así cuenta en "pagado" de la obra; el revestimiento guarda cuál es.
   */
  const anotarCompraDeRevestimiento = (tipo, proveedor) => {
    const compras = params.seguimiento?.compras ?? [];
    const base = compraNueva(compras);
    const detalle = (tipo.compradas ?? []).map((c) => `${c.cantidad} × ${String(c.largo).replace('.', ',')} m`).join(' + ');
    const compra = { ...base, proveedor, nota: `Desde Materiales → ${tipo.nombre}`,
      renglones: [{ ...renglonNuevo([]), nombre: `${tipo.nombre}${detalle ? `: ${detalle}` : ''}`.slice(0, 80), monto: Math.round(tipo.pagado), para: 'Revestimiento' }] };
    const error = cambiar('seguimiento.compras')([compra, ...compras]);
    if (!error) actualizarInsumo(tipo.id, { compraAnotada: compra.id });
    return error;
  };
  const actualizarInsumo = (id, cambios) =>
    setCatalogo((prev) => prev.map((p) => (p.id === id ? { ...p, ...cambios } : p)));

  // --- Lista de perfiles (v1.21) ---
  /** "+ Agregar perfil": uno nuevo al final de la lista (caño 50x50x2.0, sin precio). */
  const agregarPerfil = () => setCatalogo((prev) => [...prev, { ...PERFIL_NUEVO, id: idDePerfilNuevo(prev), precios: {} }]); // sin precios hasta que se carguen
  /** Quitar un perfil: solo si ningún renglón lo usa (la pantalla ya deshabilita el botón). */
  const quitarPerfil = (id) => setCatalogo((prev) =>
    (prev.some((p) => p.categoria === 'perfil' && p.perfilId === id) ? prev : prev.filter((p) => p.id !== id)));

  // --- Proveedores y precios (v1.25) ---
  /** Precio de un material en un proveedor: campo 'efectivo' o 'tarjeta'; null = sin precio. */
  const cambiarPrecio = (idMaterial, idProveedor, campo, valor) => setCatalogo((prev) => prev.map((p) => {
    // v1.74: el proveedor anota la fecha de sus precios (para avisar cuando tienen más de un mes).
    if (p.id === idProveedor && p.categoria === 'proveedor') return { ...p, preciosAl: hoy() };
    if (p.id !== idMaterial) return p;
    // v1.77: campo 'porKg' (hierros): por barra y por kilo se excluyen (conPrecioCambiado).
    return { ...p, precios: { ...p.precios, [idProveedor]: conPrecioCambiado(p.precios?.[idProveedor], campo, valor) } };
  }));
  /** v1.72: con nombre (desde el precio de un material: "+ Proveedor nuevo…"); devuelve su id. */
  const agregarProveedor = (nombre = '') => {
    const usados = new Set(catalogo.map((p) => p.id));
    let n = 1;
    while (usados.has(`prov-${n}`)) n++;
    const id = `prov-${n}`;
    setCatalogo((prev) => {
      const cuantos = prev.filter((p) => p.categoria === 'proveedor').length;
      return [...prev, { id, categoria: 'proveedor', nombre: (typeof nombre === 'string' && nombre.trim()) || `Proveedor ${cuantos + 1}`, recargoTarjeta: 0, nota: '' }];
    });
    return id;
  };
  /** Quitar un proveedor (queda al menos uno): también se borran sus precios. */
  const quitarProveedor = (id) => setCatalogo((prev) => {
    if (prev.filter((p) => p.categoria === 'proveedor').length <= 1) return prev;
    // v1.70: tiene que quedar al menos uno sin descartar.
    if (!prev.some((p) => p.categoria === 'proveedor' && p.id !== id && !p.descartado)) return prev;
    return prev.filter((p) => p.id !== id).map((p) => {
      if (!p.precios?.[id]) return p;
      const { [id]: _quitado, ...resto } = p.precios; // eslint-disable-line no-unused-vars
      return { ...p, precios: resto };
    });
  });

  // --- Tipos de panel ---
  const agregarTipoPanel = () => {
    const base = paneles[paneles.length - 1];
    const nuevo = { ...base, id: `panel-${Date.now()}`, nombre: `Revestimiento ${paneles.length + 1}`, perfil: '', color: '#a3a3a3' };
    setCatalogo((prev) => [...prev, nuevo]);
  };
  // v1.96 (Leandro: "chapa-foil en cocina y baño y chapa-chapa en el resto"): duplicar un panel (con sus medidas y
  // precios) para hacer el otro modelo; sin los pedazos elegidos a mano (son de las tiras del original).
  const duplicarTipoPanel = (id) => {
    const base = paneles.find((p) => p.id === id);
    if (!base) return;
    const { tirasManuales: _t, ...resto } = base; // eslint-disable-line no-unused-vars
    setCatalogo((prev) => [...prev, { ...resto, id: `panel-${Date.now()}`, nombre: `${base.nombre} (copia)` }]);
  };
  /** Dónde se usa un tipo de panel (para no borrar uno en uso). */
  const usosDePanel = (id) => [
    ...LADOS.filter((l) => params.paredes[l].panel === id).map((l) => nombreDePared(l, params)),
    ...LADOS.filter((l) => params.paredes[l].panelInterior === id).map((l) => `${nombreDePared(l, params)} (interior)`),
    ...(params.panelTecho === id ? ['Techo'] : []),
    // v1.96: los tramos con otro panel.
    ...LADOS.filter((l) => (params.paredes[l].tramosPanel ?? []).some((t) => t.panel === id)).map((l) => `${nombreDePared(l, params)} (un tramo)`),
    ...((params.tramosPanelTecho ?? []).some((t) => t.panel === id) ? ['Techo (un tramo)'] : []),
    // v1.102: el interior que va con otro revestimiento.
    ...paneles.filter((p) => p.interior === id).map((p) => `por dentro de "${p.nombre}"`),
    // v1.194: las mesadas y los tabiques también los usan (antes el Durlok de la mesada y los tabiques decía "sin uso").
    ...(params.mesadas ?? []).filter((m) => m.revestimiento === id).map((m) => `mesada "${m.nombre}"`),
    ...(params.tabiques ?? []).filter((t) => t.revestimientoA === id || t.revestimientoB === id).map((t) => `tabique "${t.nombre}"`),
  ];
  /**
   * v1.194 (Leandro: "quiero poder ingresar que ahora es todo ch-ch con celulosa proyectada, veo duplicados"): un
   * revestimiento en todas las paredes (exterior) y el techo, sin tramos con otro panel.
   */
  const usarEnTodaLaObra = (id) => cambiarVarios([
    ...LADOS.flatMap((l) => [[`paredes.${l}.panel`, id], [`paredes.${l}.tramosPanel`, []]]),
    ['panelTecho', id], ['tramosPanelTecho', []],
  ]);
  /** v1.194: saca los revestimientos que no usa nada; sus capas (ej. la celulosa) pasan a `id`. */
  const quitarOtrosSinUso = (id, ids) => setCatalogo((prev) => prev
    .filter((p) => !ids.includes(p.id))
    .map((p) => (ids.some((x) => p.base === baseDeRevestimiento(x)) ? { ...p, base: baseDeRevestimiento(id) } : p))
    .map((p) => (p.categoria === 'panel' && ids.includes(p.interior) ? { ...p, interior: '' } : p)));
  // v1.102: con el revestimiento se van sus capas (lana, listones… estimados con sus m²) y deja de ser interior de otro.
  const quitarTipoPanel = (id) => setCatalogo((prev) => prev.filter((p) => p.id !== id && p.base !== baseDeRevestimiento(id))
    .map((p) => (p.categoria === 'panel' && p.interior === id ? { ...p, interior: '' } : p)));
  // v1.102 (Leandro: chapa trapezoidal + lana de vidrio + maderas y tacos + fenólico): el sistema armado de fábrica,
  // y una capa más para un revestimiento.
  const agregarSistemaPorCapas = () => setCatalogo((prev) => [...prev, ...sistemaChapaLanaFenolico(prev)]);
  const agregarChapaPoliuretano = () => setCatalogo((prev) => [...prev, ...sistemaChapaPoliuretano(prev)]); // v1.178
  const agregarCapa = (idRevestimiento) => setCatalogo((prev) => {
    const usados = new Set(prev.map((p) => p.id));
    let n = 1;
    while (usados.has(`acc-${n}`)) n++;
    return [...prev, capaNueva(`acc-${n}`, idRevestimiento)];
  });
  // --- Accesorios (v1.29): tornillería, electrodos, selladores… y los que agregue el herrero ---
  const agregarAccesorio = () => setCatalogo((prev) => {
    const usados = new Set(prev.map((p) => p.id));
    let n = 1;
    while (usados.has(`acc-${n}`)) n++;
    return [...prev, { id: `acc-${n}`, categoria: 'accesorio', nombre: 'Accesorio nuevo', perfil: '', unidad: 'u', cantidad: 0, largoBarra: null, precio: 0, precios: {}, modo: 'manual', base: '', coeficiente: 0 }];
  });
  const quitarAccesorio = (id) => setCatalogo((prev) => prev.filter((p) => p.id !== id));
  /** v1.79: un material para una parte de la obra (ej. el tapial), con precio por proveedor como cualquier material. */
  const agregarMaterialAParte = (parte) => setCatalogo((prev) => {
    const usados = new Set(prev.map((p) => p.id));
    let n = 1;
    while (usados.has(`acc-${n}`)) n++;
    return [...prev, { id: `acc-${n}`, categoria: 'accesorio', nombre: 'Material nuevo', perfil: '', unidad: 'u', cantidad: 1, largoBarra: null, precio: 0, precios: {}, modo: 'manual', base: '', coeficiente: 0, parte }];
  });

  const agregarAbertura = (abertura) => setAberturas((prev) => [...prev, abertura]);
  const actualizarAbertura = (abertura) => {
    const cruda = aberturaCruda(abertura); // v1.163: nunca se guarda la traducida al eje
    return setAberturas((prev) => prev.map((op) => (op.id === cruda.id ? cruda : op)));
  };
  // v1.136: al borrar una ventana o puerta, también se olvida lo hecho a mano sobre su contramarco.
  const quitarAbertura = (id) => {
    const quedan = aberturas.filter((op) => op.id !== id);
    setAberturas(quedan);
    const r = sinPiezasDeAberturasBorradas(params, quedan);
    if (r.cuantas) cambiarVarios([['piezasEliminadas', r.params.piezasEliminadas], ['piezasEditadas', r.params.piezasEditadas]]);
  };
  /** v1.49: mover una abertura desde el 3D (du por la pared, dv el antepecho). Devuelve el problema si no entra. */
  const moverAberturaDesde3D = (id, du, dv) => {
    const op = aberturas.find((x) => x.id === id);
    if (!op) return null;
    const nueva = moverAbertura(op, params, du, dv);
    const error = validarAbertura(nueva, params);
    if (error) return `No se movió: ${error}`;
    actualizarAbertura(nueva);
    // v1.191: las piezas de la abertura que acomodaste a mano quedan donde las pusiste.
    const quietas = piezasQueQuedanQuietas(op, nueva, params, params.piezasEditadas, params.avancePiezas);
    if (quietas.quedan.length) cambiar('piezasEditadas')(quietas.piezasEditadas);
    return null;
  };

  // --- Piezas eliminadas a mano (se guardan en params.piezasEliminadas) ---
  // Una pieza agregada a mano (agr:…) se saca de su lista; las del motor van a "eliminadas".
  // v1.192 (Leandro: "no puedo quitar el pedazo que queda atravesando la ventana"): un TRAMO de una agregada ("agr:59~2")
  // se saca solo (va a eliminadas, como los de la app); { entera: true } saca la agregada con todos sus tramos.
  const eliminarPieza = (id, { entera = false } = {}) => (id.startsWith('sost:') ? quitarUnSosten(id) : id.startsWith(PREFIJO_AGREGADA) && (entera || !id.includes('~'))
    ? cambiar('piezasAgregadas')(params.piezasAgregadas.filter((p) => p.id !== id.split('~')[0])) // v1.111: la agregada entera
    : cambiar('piezasEliminadas')([...new Set([...params.piezasEliminadas, id])])); // v1.152: sin repetirla
  /**
   * v1.135: saca de una vez los jabalcones / diagonales de más (los que están encima de otro). Las agregadas a mano
   * se borran de su lista; las de la app van a "eliminadas" (se ven y se deshacen en Piezas a mano o con Ctrl+Z).
   */
  const sacarRepetidos = (lista) => {
    const ids = idsQueSobran(lista);
    const agregadas = new Set(ids.filter((id) => id.startsWith(PREFIJO_AGREGADA)));
    return cambiarVarios([
      ['piezasAgregadas', params.piezasAgregadas.filter((p) => !agregadas.has(p.id))],
      ['piezasEliminadas', [...new Set([...params.piezasEliminadas, ...ids.filter((id) => !agregadas.has(id))])]],
    ]);
  };
  /** v1.118: el mismo perfil (de la lista) a varias piezas elegidas; null = el de su tipo. Se guarda como edición de cada una. */
  /**
   * v1.189 (Leandro: "Pasar todas las piezas a: … y un ingreso de tipo de pieza"): un perfil que no está en la lista se
   * agrega (sin precios) y pasa a las elegidas. Si ya hay uno igual, se usa ese (no se repite).
   */
  const perfilNuevoDeVarias = (ids, perfil) => perfilDeVarias(ids, perfilDeLaLista(perfil));
  /** v1.191: el id de un perfil en la lista: el igual que ya está o uno nuevo que se agrega (sin precios). */
  const perfilDeLaLista = (perfil) => {
    const { id: _id, ...medidas } = perfil; // eslint-disable-line no-unused-vars
    const igual = perfilIgualEnLaLista(catalogo, medidas);
    const id = igual?.id ?? idDePerfilNuevo(catalogo);
    if (!igual) setCatalogo((prev) => [...prev, { ...PERFIL_NUEVO, ...medidas, id, categoria: 'hierro', precios: {} }]);
    return id;
  };
  /** El catálogo con el perfil nuevo ya adentro (para las cuentas de ESTE momento: el estado se actualiza después). */
  const catalogoConPerfil = (id, nuevo) => (nuevo && !catalogo.some((i) => i.id === id)
    ? [...catalogo, { ...PERFIL_NUEVO, ...nuevo, id, categoria: 'hierro' }] : catalogo);
  const perfilDeVarias = (ids, perfilId) => {
    const nuevo = { ...params.piezasEditadas };
    ids.forEach((id) => {
      const conPerfil = { ...(nuevo[id] ?? EDICION_VACIA), perfil: null, perfilLista: perfilId };
      if (esEdicionVacia(conPerfil)) delete nuevo[id]; else nuevo[id] = conPerfil;
    });
    return cambiar('piezasEditadas')(nuevo);
  };
  /**
   * v1.122: correr una pieza [dx, dy, dz] (m): una agregada, en su lugar guardado; una de la app, con su edición (se suma).
   * Lo usan "Altura (antepecho)" y "Mover adentro de la estructura" del panel de la pieza.
   */
  /** v1.198: correr varias piezas de una vez ([{ pieza, mover: [dx, dy, dz] }]), en un solo cambio (un solo deshacer). */
  const moverVarias = (lista) => {
    const r = colocarEntrePerfiles(lista, params.piezasEditadas, params.piezasAgregadas, EDICION_VACIA);
    return cambiarVarios([['piezasEditadas', r.piezasEditadas], ['piezasAgregadas', r.piezasAgregadas]]);
  };
  const moverPieza = (pieza, mover) => {
    const r = colocarEntrePerfiles([{ pieza, mover }], params.piezasEditadas, params.piezasAgregadas, EDICION_VACIA);
    // v1.210: las que llegan a esta la siguen.
    const siguen = conLasQueTocan(pieza, mover, r.piezasEditadas, r.piezasAgregadas);
    if (siguen.cuantas) {
      setAviso({ tipo: 'ok', texto: `↔ ${siguen.cuantas === 1 ? '1 pieza que llega a esta la siguió' : `${siguen.cuantas} piezas que llegan a esta la siguieron`}. Ctrl+Z lo vuelve.` });
      return cambiarVarios([['piezasEditadas', siguen.editadas], ['piezasAgregadas', siguen.agregadas], ['avancePiezas', siguen.avance]]);
    }
    return cambiarVarios([['piezasEditadas', r.piezasEditadas], ['piezasAgregadas', r.piezasAgregadas]]);
  };
  /**
   * v1.208 (Leandro: "en vigas de techo las medidas son 510 y 475: no me deja ingresar esas medidas"): sube o baja UNA
   * punta de la pieza (la otra queda): cambia la inclinación. Agregada: su punta guardada; de la app: subirInicio/subirFin.
   */
  const alzarPunta = (pieza, punta, dy) => alzarPuntas([{ pieza, [punta === 'desde' ? 'subirInicio' : 'subirFin']: dy }]);
  /**
   * v1.209: varias a la vez y en un solo paso (un Ctrl+Z): [{ pieza, subirInicio?, subirFin? }] (lo que sube cada punta).
   * Antes de esto, dos llamadas seguidas a alzarPunta pisaban la primera (la segunda partía de los datos viejos).
   */
  const alzarPuntas = (lista) => {
    const r = conPuntasAlzadas(lista, params.piezasEditadas, params.piezasAgregadas);
    return cambiarVarios([['piezasEditadas', r.editadas], ['piezasAgregadas', r.agregadas]]);
  };
  /** v1.211: lo de alzarPuntas, sin guardar (para juntarlo con otros cambios en un solo paso). */
  const conPuntasAlzadas = (lista, editadasBase, agregadasBase) => {
    const r4 = (v) => Number(v.toFixed(4));
    let agregadas = agregadasBase;
    const editadas = { ...editadasBase };
    lista.forEach(({ pieza, subirInicio = 0, subirFin = 0 }) => {
      if (![subirInicio, subirFin].every(Number.isFinite) || (Math.abs(subirInicio) < 0.0005 && Math.abs(subirFin) < 0.0005)) return;
      const base = String(pieza.id).split('~')[0];
      const agregada = pieza.agregada && agregadas.find((g) => g.id === base);
      if (agregada) {
        // Cada punta guardada con la punta de la pieza que está en su lugar (las puntas se pueden haber cortado contra otra).
        const lejos = (q, punta) => Math.hypot(q[0] - pieza[punta][0], q[2] - pieza[punta][2]);
        const desdeEsDesde = lejos(agregada.desde, 'desde') <= lejos(agregada.hasta, 'desde');
        const [dDesde, dHasta] = desdeEsDesde ? [subirInicio, subirFin] : [subirFin, subirInicio];
        agregadas = agregadas.map((g) => (g.id !== base ? g : {
          ...g, desde: g.desde.map((v, i) => (i === 1 ? r4(v + dDesde) : v)), hasta: g.hasta.map((v, i) => (i === 1 ? r4(v + dHasta) : v)) }));
        return;
      }
      const e = { ...EDICION_VACIA, ...(editadas[pieza.id] ?? {}) };
      editadas[pieza.id] = { ...e, subirInicio: r4(e.subirInicio + subirInicio), subirFin: r4(e.subirFin + subirFin) };
    });
    return { editadas, agregadas };
  };
  /**
   * v1.211 (Leandro: "sería una app de verificación de medidas sobre la estructura ya implementada"): el archivo que
   * guarda la mini app del celular, aplicado de una vez (un solo Ctrl+Z): medidas reales y ✓, la chapa y las alturas
   * del techo por punta.
   */
  const cargarArchivoDeMedidas = (archivo, datosHoja) => {
    const r = cambiosDeLaHoja(archivo, new Map(piezasDeLaEstructura.map((p) => [p.id, p])), datosHoja);
    if (r.error) return { error: r.error };
    const avance = { ...(params.avancePiezas ?? {}) };
    Object.entries(r.avance).forEach(([id, cambio]) => {
      const { medidaReal: _m, ...resto } = avance[id] ?? {}; // eslint-disable-line no-unused-vars
      avance[id] = { ...resto, ...cambio };
    });
    const alzadas = conPuntasAlzadas(r.puntas, params.piezasEditadas, params.piezasAgregadas);
    // v1.220: las correas del techo corridas a lo medido (desde la pared alta), en el mismo cambio.
    const editadas = { ...alzadas.editadas };
    (r.movidas ?? []).forEach(({ pieza, mover }) => {
      const ed = { ...EDICION_VACIA, ...(editadas[pieza.id] ?? {}) };
      editadas[pieza.id] = { ...ed, moverX: Number((ed.moverX + mover[0]).toFixed(4)), moverY: Number((ed.moverY + mover[1]).toFixed(4)), moverZ: Number((ed.moverZ + mover[2]).toFixed(4)) };
    });
    const error = cambiarVarios([['avancePiezas', avance], ['piezasEditadas', editadas], ['piezasAgregadas', alzadas.agregadas],
      ...Object.entries(r.chapa).map(([lado, v]) => [`paredes.${lado}.altoChapa`, v])]);
    return error ? { error } : { resumen: r.resumen };
  };
  /** v1.209 (Leandro: "cuando selecciono varias piezas no me permite eliminarlas"): todas de una vez (un Ctrl+Z). */
  const eliminarVarias = (ids) => {
    const unicos = [...new Set(ids)];
    const agregadasFuera = new Set(unicos.filter((id) => id.startsWith(PREFIJO_AGREGADA) && !id.includes('~')));
    // Los sostenes se generan: uno menos en su faja por cada uno elegido.
    const sostenes = { ...(params.sostenes ?? {}) };
    unicos.filter((id) => id.startsWith('sost:')).forEach((id) => {
      const faja = id.slice('sost:'.length).replace(/:\d+$/, '');
      const actual = sostenes[faja];
      if (!actual) return;
      const ahora = actual.cantidad ?? (estructura.sostenes ?? []).filter((p) => p.sostenDe === faja).length;
      if (ahora > 1) sostenes[faja] = { cantidad: ahora - 1 }; else delete sostenes[faja];
    });
    const deLaApp = unicos.filter((id) => !id.startsWith('sost:') && !agregadasFuera.has(id));
    return cambiarVarios([
      ['piezasAgregadas', params.piezasAgregadas.filter((p) => !agregadasFuera.has(p.id))],
      ['piezasEliminadas', [...new Set([...params.piezasEliminadas, ...deLaApp])]],
      ['sostenes', sostenes],
    ]);
  };
  /**
   * v1.212 (Leandro: "¿puedo seleccionar varios perfiles C y poner Va de costado? Siempre la cara lisa va para arriba"):
   * de costado (true: cara lisa arriba, 4 cm de alto) o parados (false: 8 cm) las elegidas. Un solo Ctrl+Z.
   */
  const deCostadoVarias = (ids, valor) => {
    const editadas = { ...(params.piezasEditadas ?? {}) };
    ids.forEach((id) => { editadas[id] = { ...EDICION_VACIA, ...(editadas[id] ?? {}), deCostado: valor }; });
    return cambiarVarios([['piezasEditadas', editadas]]);
  };
  /** v1.117: los sostenes de una faja ({ cantidad } | { cada } | null = sin). */
  const cambiarSostenes = (faja, valor) => {
    const { [faja]: _x, ...resto } = params.sostenes ?? {}; // eslint-disable-line no-unused-vars
    return cambiar('sostenes')(valor ? { ...resto, [faja]: valor } : resto);
  };
  /** v1.117: "Eliminar" un sostén vertical = uno menos en su faja (se generan, no se borran de a uno). */
  const quitarUnSosten = (id) => {
    const faja = id.slice('sost:'.length).replace(/:\d+$/, '');
    const actual = params.sostenes?.[faja];
    if (!actual) return null;
    const ahora = actual.cantidad ?? (estructura.sostenes ?? []).filter((p) => p.sostenDe === faja).length;
    const { [faja]: _x, ...resto } = params.sostenes; // eslint-disable-line no-unused-vars
    return cambiar('sostenes')(ahora > 1 ? { ...resto, [faja]: { cantidad: ahora - 1 } } : resto);
  };
  /** Duplicar / pegar una pieza (v1.16). Devuelve el id de la copia (o null si no se pudo). */
  const duplicarPiezaElegida = (pieza) => {
    const copia = duplicarPieza(pieza, params.piezasAgregadas);
    return cambiar('piezasAgregadas')([...params.piezasAgregadas, copia]) ? null : copia.id;
  };
  /** Pegar / duplicar una abertura (v1.16): al lado si entra. Devuelve la copia (o null). */
  const pegarAbertura = (abertura) => {
    const copia = copiarAbertura(aberturaCruda(abertura), aberturasValidas, params, Date.now());
    if (validarAbertura(copia, params)) return null;
    agregarAbertura(copia);
    return copia;
  };
  const restaurarPieza = (id) => cambiar('piezasEliminadas')(params.piezasEliminadas.filter((x) => x !== id));
  const restaurarTodas = () => cambiar('piezasEliminadas')([]);
  /** v1.152 (Leandro: "me faltan horizontales donde saqué tramos"): volver a poner varios tramos sacados de una vez. */
  const restaurarPiezas = (ids) => cambiar('piezasEliminadas')(params.piezasEliminadas.filter((x) => !ids.includes(x)));
  /** Guarda la edición de una pieza (recorte, movimiento, perfil). Sin cambios => se borra. */
  /** v1.184.2 (auditoría, punto 9): "al ras" de un piso = nivelarlo (también lo corrido a mano y lo agregado). */
  const ponerAlRas = (nivel) => {
    const r = nivel === 'piso2'
      ? nivelarPiso2(paramsObra, aberturasObra, catalogo, alturaHierroAHierro(piezasDeLaEstructura, catalogo, paramsObra) ?? 0)
      : nivelarPlantaBaja(paramsObra, aberturasObra, catalogo);
    if (r.error) return cambiar('uniones.ras')({ ...completarUniones(params.uniones).ras, [nivel]: 'ras' });
    return cambiarVarios(r.cambios);
  };
  /**
   * v1.185.2 (Leandro: "moviéndola es estirar o acortar; mover sería mover la pieza entera como está" y "no me deja que
   * llegue hasta el próximo perfil"): en una AGREGADA con "hasta la cara" en sus puntas, al armar la obra cada punta se
   * vuelve a enganchar a la cara de lo que cruza: moverla la estiraba y una punta no pasaba de la primera pieza.
   * Si la movés, se sueltan las dos; si cambiás el largo de una punta, esa. La pieza tal como se ve hoy pasa a la
   * edición (así no salta al soltarlas) y queda donde la dejás.
   * @returns {{ edicion, puntas } | null} null si no hay nada que soltar
   */
  const soltarPuntasElegidas = (id, edicionPedida, forzar = false) => {
    const elegidas = params.puntasAgregadas?.[id];
    if (!elegidas) return null;
    const previa = { ...EDICION_VACIA, ...(params.piezasEditadas[id] ?? {}) };
    const pedida = { ...EDICION_VACIA, ...edicionPedida };
    const mueve = forzar || ['moverX', 'moverY', 'moverZ'].some((k) => Math.abs(pedida[k] - previa[k]) > 1e-9);
    const soltar = new Set([...(mueve ? ['desde', 'hasta'] : []), ...(pedida.recorteInicio !== previa.recorteInicio ? ['desde'] : []),
      ...(pedida.recorteFin !== previa.recorteFin ? ['hasta'] : [])]);
    if (!soltar.size) return null;
    const quedan = Object.fromEntries(Object.entries(elegidas).filter(([k]) => !soltar.has(k)));
    const { [id]: _p, ...otras } = params.puntasAgregadas; // eslint-disable-line no-unused-vars
    const puntas = Object.keys(quedan).length ? { ...otras, [id]: quedan } : otras;
    let edicion = pedida;
    const hoyPieza = piezasDeLaEstructura.find((p) => p.id === id);
    const original = (params.piezasAgregadas ?? []).find((a) => a.id === id);
    if (hoyPieza && original) {
      const d = original.hasta.map((v, i) => v - original.desde[i]);
      const L = Math.hypot(...d);
      const u = d.map((v) => v / L);
      const sobre = (q) => q.reduce((a, v, i) => a + (v - original.desde[i]) * u[i], 0); // a lo largo, desde el "desde" original
      const sinMover = (q) => q.map((v, i) => v - previa[['moverX', 'moverY', 'moverZ'][i]]);
      // Lo que la pieza se ve hoy (enganchada) en recortes; si además se pidió un recorte nuevo, se suma lo que cambió.
      const ini = sobre(sinMover(hoyPieza.desde)) + (pedida.recorteInicio - previa.recorteInicio);
      const fin = L - sobre(sinMover(hoyPieza.hasta)) + (pedida.recorteFin - previa.recorteFin);
      if (soltar.has('desde')) edicion = { ...edicion, recorteInicio: Number(ini.toFixed(4)) };
      if (soltar.has('hasta')) edicion = { ...edicion, recorteFin: Number(fin.toFixed(4)) };
    }
    return { edicion, puntas };
  };
  const editarPieza = (id, edicionPedida) => {
    const { [id]: _anterior, ...resto } = params.piezasEditadas; // eslint-disable-line no-unused-vars
    let edicion = edicionPedida;
    // v1.185.2 (Leandro: "moviéndola es estirar o acortar; mover sería mover la pieza entera como está" y "no me deja que
    // llegue hasta el próximo perfil"): en una AGREGADA con "hasta la cara" en sus puntas, al armar la obra cada punta se
    // vuelve a enganchar a la cara de lo que cruza, así que moverla la estiraba y una punta no pasaba de la primera
    // pieza. Si la movés, se sueltan las dos; si cambiás el largo de una punta, esa. La pieza queda donde la dejás.
    const soltadas = soltarPuntasElegidas(id, edicionPedida);
    // v1.210: si se movió, las que llegan con una punta a esta la siguen (también acá: el tirante del entrepiso de Leandro
    // es una agregada con "hasta la cara" en sus puntas).
    const antesMov = { ...EDICION_VACIA, ...(params.piezasEditadas[id] ?? {}) };
    const conLasQueSiguen = (editadas, otros = []) => {
      const d = ['moverX', 'moverY', 'moverZ'].map((c) => ((editadas[id] ?? EDICION_VACIA)[c] ?? 0) - antesMov[c]);
      const movida = piezasDeLaEstructura.find((p) => p.id === id);
      const siguen = movida ? conLasQueTocan(movida, d, editadas) : null;
      if (!siguen?.cuantas) return cambiarVarios([['piezasEditadas', editadas], ...otros]);
      setAviso({ tipo: 'ok', texto: `↔ ${siguen.cuantas === 1 ? '1 pieza que llega a esta la siguió (se alargó o se acortó)' : `${siguen.cuantas} piezas que llegan a esta la siguieron (se alargaron o acortaron)`}. Ctrl+Z lo vuelve.` });
      return cambiarVarios([['piezasEditadas', siguen.editadas], ['piezasAgregadas', siguen.agregadas], ['avancePiezas', siguen.avance], ...otros]);
    };
    if (soltadas) {
      const ediciones = esEdicionVacia(soltadas.edicion) ? resto : { ...resto, [id]: soltadas.edicion };
      return conLasQueSiguen(ediciones, [['puntasAgregadas', soltadas.puntas]]);
    }
    // v1.184.2 (auditoría 19/12, punto 6: "la medida real gana siempre: en una pieza con medida real, Hasta la cara y los
    // recortes parecen no hacer nada"): el último cambio manda. Si se cambia el largo de una pieza que tenía medida
    // real, esa medida pasa a la edición (como recorte de la punta que había corrido) y se saca: así el cambio nuevo se
    // ve, y la pieza no salta.
    const medida = params.avancePiezas?.[id]?.medidaReal;
    const antes = { ...EDICION_VACIA, ...(params.piezasEditadas[id] ?? {}) };
    const cambiaElLargo = medida && (edicion.recorteInicio !== antes.recorteInicio || edicion.recorteFin !== antes.recorteFin);
    const pieza = cambiaElLargo ? piezasDeLaEstructura.find((p) => p.id === id) : null;
    if (pieza?.medidaReal && pieza.tipo !== 'zanca' && pieza.largoPlano > 0) {
      const mas = pieza.largo - pieza.largoPlano; // lo que la medida real la alargaba (+) o acortaba (−)
      const campo = pieza.puntaMedida === 'desde' ? 'recorteInicio' : 'recorteFin';
      edicion = { ...edicion, [campo]: Number((edicion[campo] - mas).toFixed(4)) };
      const { medidaReal: _m, ...sinMedida } = params.avancePiezas[id]; // eslint-disable-line no-unused-vars
      const avance = { ...params.avancePiezas, [id]: sinMedida };
      return cambiarVarios([['piezasEditadas', esEdicionVacia(edicion) ? resto : { ...resto, [id]: edicion }], ['avancePiezas', avance]]);
    }
    // v1.210 (Leandro: "le doy la verdadera distancia al tirante y no se acomodan las transversales").
    return conLasQueSiguen(esEdicionVacia(edicion) ? resto : { ...resto, [id]: edicion });
  };
  /**
   * v1.210: las que llegan con una punta a `pieza` (antes de moverla `d`) corren esa punta lo mismo: se alargan o se
   * acortan. Agregadas: su punta guardada; de la app: el recorte de esa punta. Si tenían medida real, se corrige igual.
   * @returns { editadas, agregadas, avance, cuantas }
   */
  const conLasQueTocan = (pieza, d, editadasBase = params.piezasEditadas, agregadasBase = params.piezasAgregadas) => {
    const lista = lasQueTocan(pieza, d, piezasDeLaEstructura, catalogo);
    const r4 = (v) => Number(v.toFixed(4));
    const editadas = { ...editadasBase };
    let agregadas = agregadasBase;
    const avance = { ...(params.avancePiezas ?? {}) };
    lista.forEach(({ pieza: q, extremo, corre }) => {
      const base = String(q.id).split('~')[0];
      const u = q.hasta.map((v, i) => v - q.desde[i]);
      const L = Math.hypot(...u) || 1;
      const agregada = q.agregada && agregadas.find((g) => g.id === base);
      if (agregada) {
        const lejos = (s) => Math.hypot(s[0] - q[extremo][0], s[2] - q[extremo][2]);
        const cual = lejos(agregada.desde) <= lejos(agregada.hasta) ? 'desde' : 'hasta';
        agregadas = agregadas.map((g) => (g.id !== base ? g : { ...g, [cual]: g[cual].map((v, i) => r4(v + (u[i] / L) * corre)) }));
      } else {
        const e = { ...EDICION_VACIA, ...(editadas[q.id] ?? {}) };
        editadas[q.id] = extremo === 'desde' ? { ...e, recorteInicio: r4(e.recorteInicio + corre) } : { ...e, recorteFin: r4(e.recorteFin - corre) };
      }
      const medida = avance[q.id]?.medidaReal;
      if (medida) avance[q.id] = { ...avance[q.id], medidaReal: r4(medida + (extremo === 'desde' ? -corre : corre)) };
    });
    return { editadas, agregadas, avance, cuantas: lista.length };
  };
  const deshacerEdiciones = () => cambiar('piezasEditadas')({});
  // v1.84: las filas de "Piezas agregadas, eliminadas y editadas" (con su texto) y el buscador de esa lista.
  const [buscarPiezas, setBuscarPiezas] = useState('');
  // v1.135: por pared, las columnas sacadas a mano (las eliminadas que volverían al pedir otra vez sus columnas).
  const columnasSacadas = useMemo(() => columnasSacadasPorPared(paramsObra, aberturasObra, catalogo), [paramsObra, aberturasObra, catalogo]);
  // v1.144: los jabalcones que arma la app (se corren al cambiar medidas) y "Fijarlos como están".
  const jabalconesDeLaApp = useMemo(() => new Set(piezasDeLaEstructura.filter((p) => ['jabalcon', 'diagonal'].includes(p.tipo)
    && /^(jab|jabu|jabc|diagp):/.test(p.id)).map((p) => p.id.split('~')[0])).size, [piezasDeLaEstructura]);
  /** v1.146: aberturas, muebles, sanitarios, mesadas y tabiques puestos (params.avanceObra). */
  const elementosObra = useMemo(() => elementosDeObra(params, aberturas), [params, aberturas]);
  const marcarObra = (claves, instalada, fecha) => cambiar('avanceObra')(marcarEnObra(params.avanceObra ?? {}, claves, instalada, fecha));
  // v1.148: "↔ Alinear a…" y "Altura de todas" (v1.145) pasaron a "⎯ Nivelar arriba" (nivelarPiezas).
  /**
   * v1.148: los cambios para mover piezas ([{ pieza, mover }]) y, si hay ids para marcar, dejarlas puestas ese día y con
   * la medida verificada (y el % de los trabajos al día). Se aplican juntos con cambiarVarios: Ctrl+Z los vuelve juntos.
   */
  const cambiosDeMoverYMarcar = (mover, idsMarcar = [], dia = hoy()) => {
    const cambios = [];
    if (mover.length) {
      const e = colocarEntrePerfiles(mover, params.piezasEditadas, params.piezasAgregadas, EDICION_VACIA);
      cambios.push(['piezasEditadas', e.piezasEditadas], ['piezasAgregadas', e.piezasAgregadas]);
    }
    if (idsMarcar.length) {
      const avance = marcarPiezas(marcarPiezas(params.avancePiezas ?? {}, idsMarcar, 'instalada', dia), idsMarcar, 'verificada', true);
      cambios.push(['avancePiezas', avance]);
      const rubros = params.seguimiento?.rubros ?? [];
      const alDia = conAvanceDelArmado(rubros, (t) => porcentajeDeHierros(piezasDeLaEstructura, avance, partesDelTrabajo(t)));
      if (alDia !== rubros) cambios.push(['seguimiento.rubros', alDia]);
    }
    return cambios;
  };
  /**
   * v1.149 (Leandro: "seleccionar varias piezas para agrupar por 'pared Frente' y poder alinearlas todas"):
   * plomo (cada pieza en el plano de su pared) y nivel por filas (las del mismo tipo casi a la misma altura, a nivel).
   */
  const alinearElegidas = (ids, { plomo = true, filas = true } = {}, { marcar = false, dia = hoy() } = {}) => {
    const piezas = ids.map((id) => piezasDeLaEstructura.find((p) => p.id === id)).filter(Boolean);
    const r = alinearTodo(piezas, catalogo, planosDeParedes(piezasDeLaEstructura), { plomo, filas });
    const cambios = cambiosDeMoverYMarcar(r.mover, marcar ? piezas.map((p) => p.id) : [], dia);
    if (!cambios.length) { setAviso({ tipo: 'ok', texto: `✓ Las ${piezas.length} ya estaban alineadas.` }); return null; }
    const error = cambiarVarios(cambios);
    if (error) { setAviso({ tipo: 'error', texto: `No se pudo alinear: ${error}` }); return error; }
    const cm = (m) => (m * 100).toFixed(1).replace('.', ',');
    const partes = [];
    if (plomo) partes.push(r.plomo.piezas ? `${r.plomo.piezas} al plomo (la que más ${cm(r.plomo.maximo)} cm)` : 'el plomo ya estaba');
    if (filas) partes.push(r.nivel.piezas ? `${r.nivel.piezas} a nivel en ${r.nivel.conDesnivel} fila${r.nivel.conDesnivel === 1 ? '' : 's'} (la que más ${cm(r.nivel.maximo)} cm)` : 'las filas ya estaban a nivel');
    setAviso({ tipo: 'ok', texto: `✓ ${piezas.length} alineadas: ${partes.join(' · ')}${marcar ? ` · marcadas puestas el ${dia.split('-').reverse().join('/')} y con medida ✓` : ''}.` });
    return null;
  };
  /**
   * v1.148 (Leandro: "seleccionar varias y poder alinear la parte superior para registrar que están puestas a nivel"):
   * la cara de arriba de todas las horizontales a la misma altura (la más alta, la más baja o la de una pieza guía) y,
   * si `marcar`, quedan puestas ese día y con la medida verificada. Todo en un solo cambio: Ctrl+Z lo vuelve junto.
   */
  const nivelarPiezas = (ids, referencia, { marcar = false, dia = hoy() } = {}) => {
    const piezas = ids.map((id) => piezasDeLaEstructura.find((p) => p.id === id)).filter(Boolean);
    const r = nivelarArriba(piezas, catalogo, referencia);
    if (r.altura === null) { setAviso({ tipo: 'error', texto: 'Para nivelar elegí piezas horizontales (transversales, fajas, vigas…).' }); return 'Sin horizontales'; }
    const idsH = r.horizontales.map((p) => p.id);
    const cambios = cambiosDeMoverYMarcar(r.mover, marcar ? idsH : [], dia);
    if (!cambios.length) { setAviso({ tipo: 'ok', texto: `⎯ Las ${idsH.length} ya estaban a nivel.` }); return null; }
    const error = cambiarVarios(cambios);
    if (error) { setAviso({ tipo: 'error', texto: `No se pudo nivelar: ${error}` }); return error; }
    // La altura se cuenta desde su piso (el 2 si son del entrepiso), como en "Medidas para la obra".
    const base = r.horizontales[0].nivel === 'piso2' && estructura.entrepiso ? estructura.entrepiso.y : (params.elevacion ?? 0);
    const corrida = r.mover.reduce((a, x) => Math.max(a, Math.abs(x.mover[1])), 0);
    setAviso({ tipo: 'ok', texto: `⎯ ${idsH.length} a nivel: cara de arriba a ${(r.altura - base).toFixed(3).replace('.', ',')} m de su piso`
      + `${r.mover.length ? ` (se ${r.mover.length === 1 ? 'movió 1' : `movieron ${r.mover.length}`}, la que más ${(corrida * 100).toFixed(1).replace('.', ',')} cm)` : ''}`
      + `${marcar ? ` · marcadas puestas el ${dia.split('-').reverse().join('/')} y con medida ✓` : ''}`
      + `${r.salteadas.length ? ` · ${r.salteadas.length} no son horizontales y no se tocaron` : ''}.` });
    return null;
  };
  /**
   * v1.150 (Leandro: "¿qué hay de perfiles que no los veo soldados a otros?"): pegar una punta suelta. Se prueba cada
   * opción armando la obra de nuevo y se usa la primera que la deja soldada; si ninguna, se avisa qué hacer a mano.
   */
  /**
   * v1.212: prueba las formas de pegar una punta sobre `base` (los params de ahora o los que van quedando al pegar
   * varias) y devuelve la primera que la deja soldada: { cambios, params, texto }, o null.
   */
  const comoPegar = (suelta, params) => {
    const actual = { ...EDICION_VACIA, ...(params.piezasEditadas?.[suelta.pieza.id] ?? {}) };
    const apoyadas = (params.uniones?.enteras?.vigasCorreas ?? 'apoyadas') === 'apoyadas' ? ['correa-techo'] : [];
    const nombre = (NOMBRE_TIPO_PIEZA[suelta.pieza.tipo] ?? suelta.pieza.tipo).toLowerCase();
    // Las opciones: 1) subirlo o alargarlo (opcionesParaPegar); 2) si la pieza quedó cortada en tramos y sacaste el de
    // al lado (ej. "horiz:A:1:1~2"), volver a poner ese tramo: así la punta vuelve a llegar.
    const base = String(suelta.pieza.id).split('~')[0];
    const eliminadas = params.piezasEliminadas ?? [];
    // v1.185.2 (Leandro: "no la pude pegar sola… moviéndola es estirar o acortar"): una AGREGADA con "hasta la cara"
    // elegido en sus puntas se vuelve a enganchar sola a la cara de lo que cruza al armar la obra, y deshace el pegado.
    // Se prueba también sin esa elección (la pieza queda donde la deja "Pegar").
    const elegidas = params.puntasAgregadas?.[base];
    const conEdicion = (edicion) => [['piezasEditadas', { ...params.piezasEditadas, [suelta.pieza.id]: edicion }]];
    const conCambios = (cambios) => cambios.reduce((p, [ruta, valor]) => conValor(p, ruta, valor), params);
    const opciones = [
      ...opcionesParaPegar(suelta, actual, catalogoResuelto).flatMap((edicion) => [
        { cambios: conEdicion(edicion), texto: 'pegado a' },
        ...(elegidas ? (() => {
          const sueltas = soltarPuntasElegidas(base, edicion, true);
          return sueltas ? [{ cambios: [['piezasEditadas', { ...params.piezasEditadas, [base]: sueltas.edicion }], ['puntasAgregadas', sueltas.puntas]],
            texto: 'pegado (ya no se engancha sola a la cara de lo que cruza) a' }] : [];
        })() : []),
      ]),
      ...[...new Set(eliminadas.filter((id) => id.startsWith(`${base}~`) && id !== suelta.pieza.id))].map((tramo) => ({
        cambios: [['piezasEliminadas', eliminadas.filter((id) => id !== tramo)]], texto: 'unido otra vez (volvió el tramo que habías sacado) a' })),
    ];
    opciones.forEach((o) => { o.params = conCambios(o.cambios); });
    // 3) v1.158: si nada de eso alcanza (la corta una abertura o un cruce), un tramo agregado del mismo perfil hasta la otra.
    const tramo = tramoDeUnion(suelta, insumoDePieza(suelta.pieza));
    if (tramo) {
      const nueva = { id: idNuevaAgregada(params.piezasAgregadas ?? []), ...tramo };
      opciones.push({ cambios: [['piezasAgregadas', [...(params.piezasAgregadas ?? []), nueva]]], params: conValor(params, 'piezasAgregadas', [...(params.piezasAgregadas ?? []), nueva]),
        texto: `unido con un tramo nuevo de ${(Math.abs(suelta.arreglo.t) * 100).toFixed(1).replace('.', ',')} cm (pieza agregada, del mismo perfil) a` });
    }
    for (const opcion of opciones) {
      const piezas = listarPiezas(generarEstructura(opcion.params, aberturasObra, catalogo));
      const id = piezas.some((p) => p.id === suelta.pieza.id) ? suelta.pieza.id : null;
      // v1.185: una que "no llega por poco" (de costado toca otra cosa) se revisa contra la pieza que no alcanzaba.
      const sigue = suelta.casi ? sigueSuelta(noLleganPorPoco(piezas, catalogoResuelto), id, suelta.extremo)
        : sigueSuelta(puntasSueltas(piezas, catalogoResuelto, { apoyadas }), id, suelta.extremo);
      if (!id || sigue) continue;
      return { ...opcion, texto: `${nombre[0].toUpperCase()}${nombre.slice(1)} ${opcion.texto} ${(NOMBRE_TIPO_PIEZA[suelta.arreglo.con.tipo] ?? 'la pieza').toLowerCase()}` };
    }
    return null;
  };
  const pegarPuntaSuelta = (suelta) => {
    const nombre = (NOMBRE_TIPO_PIEZA[suelta.pieza.tipo] ?? suelta.pieza.tipo).toLowerCase();
    const opcion = comoPegar(suelta, params);
    if (opcion) {
      const error = cambiarVarios(opcion.cambios);
      setAviso(error ? { tipo: 'error', texto: `No se pudo pegar: ${error}` } : { tipo: 'ok', texto: `🔥 ${opcion.texto} (se deshace con Ctrl+Z).` });
      return;
    }
    // v1.185.2: con medida real, lo más común es que la medida y la pieza de enfrente no cierren: se dice cuánto falta.
    if (suelta.pieza.medidaReal) {
      const cm1 = (v) => (Math.abs(v) * 100).toFixed(1).replace('.', ',');
      setAviso({ tipo: 'error', texto: `No la pude pegar: con su medida real (${suelta.pieza.largo.toFixed(3).replace('.', ',')} m) y su otra punta donde está, `
        + `le faltan ${cm1(suelta.falta ?? suelta.arreglo.t)} cm hasta ${(NOMBRE_TIPO_PIEZA[suelta.arreglo.con.tipo] ?? 'la pieza').toLowerCase()}. En obra: o la medida real es `
        + `${(suelta.pieza.largo + Math.abs(suelta.falta ?? suelta.arreglo.t)).toFixed(3).replace('.', ',')} m, o esa pieza está ${cm1(suelta.falta ?? suelta.arreglo.t)} cm más cerca (corréla a ella), o la otra punta no apoya donde la app cree.` });
      return;
    }
    setAviso({ tipo: 'error', texto: `No la pude pegar sola: al armar la obra, la ${nombre} vuelve a quedar cortada ahí (la corta una abertura, un cruce `
      + 'o el lugar de una pieza que sacaste). A mano: arrastrá su punta, poné la pieza que falta (una jamba con "＋ Contramarco a mano", una '
      + 'columna) o, en "🔥 Soldaduras", elegí que en ese cruce pase entera.' });
  };
  /**
   * v1.212 (las fajas de C van de costado: 4 cm de alto): los sostenes que se habían recortado hasta la cara vieja
   * (8 cm) quedaron 2 cm cortos. "Pegar las que no llegan por poco" las pega todas juntas, una tras otra sobre lo que
   * va quedando, en un solo cambio (un Ctrl+Z). Las que no se pueden pegar solas se cuentan y quedan en la lista.
   */
  const pegarVariasSueltas = (lista) => {
    let actuales = params;
    const rutas = new Set();
    let pegadas = 0;
    lista.forEach((suelta) => {
      const opcion = comoPegar(suelta, actuales);
      if (!opcion) return;
      opcion.cambios.forEach(([ruta]) => rutas.add(ruta));
      actuales = opcion.params;
      pegadas += 1;
    });
    if (!pegadas) { setAviso({ tipo: 'error', texto: 'No pude pegar ninguna sola: probá una por una para ver qué le pasa a cada una.' }); return; }
    const error = cambiarVarios([...rutas].map((ruta) => [ruta, actuales[ruta]]));
    const quedan = lista.length - pegadas;
    setAviso(error ? { tipo: 'error', texto: `No se pudo pegar: ${error}` }
      : { tipo: 'ok', texto: `🔥 Pegué ${pegadas} de ${lista.length}${quedan ? ` (${quedan} no se pueden pegar solas: quedan en la lista)` : ''}. Ctrl+Z lo vuelve.` });
  };
  /**
   * v1.158 (Leandro: "me sigue moviendo solo una zanca… la otra no la mueve, ni cuando cambio la escalera" y "cuando
   * cambio el tipo de escalera no se actualiza la columna y los largueros"): que la escalera se vuelva a armar sola.
   * Saca lo que la dejaba quieta: sus hierros agregados a mano (largueros, columnas…), las ediciones de sus piezas
   * (correrlas, recortarlas) y sus medidas reales. Con `dosLargueros`, además pasa a 2 largueros. Ctrl+Z lo vuelve.
   */
  const rearmarEscalera = (dosLargueros = false) => {
    const esDeLaEscalera = (id) => id.startsWith('esc-');
    const agregadas = (params.piezasAgregadas ?? []).filter((a) => !a.grupos?.includes('escalera') && a.tipo !== 'zanca');
    const editadas = Object.fromEntries(Object.entries(params.piezasEditadas ?? {}).filter(([id]) => !esDeLaEscalera(id)));
    const avance = Object.fromEntries(Object.entries(params.avancePiezas ?? {}).map(([id, v]) => {
      if (!esDeLaEscalera(id) || !v.medidaReal) return [id, v];
      const { medidaReal: _m, ...resto } = v; // eslint-disable-line no-unused-vars
      return [id, resto];
    }));
    const sacadas = (params.piezasAgregadas ?? []).length - agregadas.length;
    const cambios = [['piezasAgregadas', agregadas], ['piezasEditadas', editadas], ['avancePiezas', avance],
      ...(dosLargueros ? [['escalera.largueros', 2]] : [])];
    const error = cambiarVarios(cambios);
    setAviso(error ? { tipo: 'error', texto: `No se pudo: ${error}` } : { tipo: 'ok', texto: `🪜 La escalera se arma sola otra vez${dosLargueros ? ', con 2 largueros parejos' : ''}`
      + `${sacadas ? ` · saqué ${sacadas} pieza${sacadas === 1 ? '' : 's'} agregada${sacadas === 1 ? '' : 's'} a mano` : ''} (Ctrl+Z lo vuelve).`
      + ' Si ya tenés el largo real del larguero, escribilo en "Calcular por la base → …o el largo del larguero".' });
  };
  /**
   * v1.164 (Leandro: "seleccionar varias piezas y dejarlas como 'Pared Frente'… algunas van a coincidir en dos o más";
   * eligió que cuente para todo y que se sumen): las paredes de las elegidas, a mano (params.paredesAMano).
   */
  const paredesDeVarias = (ids, lado, accion) => {
    const error = cambiar('paredesAMano')(cambiarParedesAMano(params.paredesAMano ?? {}, ids, lado, accion));
    const cuantas = new Set(ids.map((id) => String(id).split('~')[0])).size;
    const que = { sumar: `sumada${cuantas === 1 ? '' : 's'} a`, sacar: `sacada${cuantas === 1 ? '' : 's'} de`, app: 'como las arma la app en' }[accion];
    setAviso(error ? { tipo: 'error', texto: `No se pudo: ${error}` }
      : { tipo: 'ok', texto: `🧱 ${cuantas} pieza${cuantas === 1 ? '' : 's'} ${que} ${lado === 'techo' ? 'el techo' : nombreDePared(lado, params)}: cuenta para elegir por pared${lado === 'techo' ? ' o techo' : ''}, la firmeza y los planos (Ctrl+Z lo vuelve).`.replace(' a el ', ' al ').replace(' de el ', ' del ') });
  };
  const fijarLosJabalcones = () => {
    const r = fijarJabalcones(params, piezasDeLaEstructura);
    if (!r.cuantos) return;
    const error = aplicarSiValido(r.params, 'piezasAgregadas');
    setAviso(error ? { tipo: 'error', texto: `No se pudieron fijar: ${error}` }
      : { tipo: 'ok', texto: `📌 ${r.cuantos} jabalcones fijos: ya no cambian al tocar medidas. Los nuevos se agregan con "＋ Jabalcón (2 puntos)" en el 3D (se deshace con Ctrl+Z).` });
  };
  const deAberturasBorradas = useMemo(() => sinPiezasDeAberturasBorradas(params, aberturas), [params, aberturas]); // v1.136
  const filasPiezasAMano = useMemo(() => {
    const texto = (f) => `${f.titulo} ${f.detalles.join(' ')} ${f.renglon ?? ''} ${f.id}`;
    const agregadas = params.piezasAgregadas.map((agregada) => {
      // v1.111: si se cortó en un cruce queda en tramos ("agr:1~1", "agr:1~2"): se muestra entera, con el largo sumado.
      const tramos = piezasDeLaEstructura.filter((p) => p.id.split('~')[0] === agregada.id);
      const actual = tramos.length > 1 ? { ...tramos[0], id: agregada.id, largo: tramos.reduce((a, p) => a + p.largo, 0) }
        : tramos[0] ?? { ...agregada, largo: Math.hypot(...agregada.hasta.map((v, i) => v - agregada.desde[i])) };
      return { id: agregada.id, titulo: `${describirPieza(actual, params)} · ${catalogo.find((p) => p.id === agregada.insumo)?.nombre ?? ''}`,
        detalles: detallesDePieza(actual, perfilDePieza(actual, catalogoResuelto)) };
    });
    const editadas = Object.keys(params.piezasEditadas).map((id) => {
      const original = estructura.editadasEncontradas.find((p) => p.id === id);
      // v1.60: si las uniones la cortaron en tramos (ej. al cambiar tirantes y transversales) se suman;
      // antes se buscaba solo el id entero y, al no estar, la app se caía.
      const actual = original ? piezaEditadaEnLaEstructura(piezasDeLaEstructura, id) : null;
      // v1.88 (Leandro: "edité perfiles que ahora son de 80x80"): si le cambió el perfil, la fila dice de cuál a cuál
      // ("C 80×40 → 80×80") y los detalles muestran el perfil con el que queda, no el de antes.
      const perfilAntes = original ? perfilDePieza(original, catalogoResuelto) : '';
      const perfilAhora = actual ? perfilDePieza(actual.pieza, catalogoResuelto) : '';
      const cambioPerfil = actual && perfilAntes !== perfilAhora ? ` · ${abreviarPerfil(perfilAntes)} → ${abreviarPerfil(perfilAhora)}` : '';
      return { id, actual, renglon: actual?.insumo ? catalogo.find((p) => p.id === actual.insumo)?.nombre : '',
        titulo: original && actual ? `${describirPieza(original, params)} · ${original.largo.toFixed(2)} → ${actual.largo.toFixed(2)} m${cambioPerfil}` : 'Ya no existe en el modelo (cambió una medida)',
        detalles: original && actual ? detallesDePieza(original, perfilAhora) : [] };
    });
    // v1.163 (Leandro: "no veo cuál es la que eliminé, debería poder ver por pared las piezas eliminadas"): cada una con su grupo.
    const planos = planosDeParedes(piezasDeLaEstructura);
    const eliminadas = params.piezasEliminadas.map((id) => {
      const pieza = estructura.eliminadasEncontradas.find((p) => p.id === id);
      return { id, grupo: pieza ? grupoParaListar(pieza, planos) : (String(id).match(/^[^:]+:([ABCD])(?=[:~]|$)/)?.[1] ?? 'otras'), // si ya no existe: la pared de su nombre ("jabu:A:…")
         titulo: pieza ? describirPieza(pieza, params) : 'Ya no existe en el modelo (cambió una medida)',
        detalles: pieza ? detallesDePieza(pieza, perfilDePieza(pieza, catalogoResuelto)) : [] };
    });
    // v1.86: lo elegido en los cruces y los empalmes (enteras, cómo se une, dónde se empalma).
    const piezaDe = (id) => piezasDeLaEstructura.find((p) => p.id === id || p.id.startsWith(`${id}~`));
    const deCruce = (id, que, deshacer) => {
      const pieza = piezaDe(id);
      return { id, deshacer, titulo: `${pieza ? describirPieza(pieza, params) : 'Ya no existe en el modelo'} · ${que}`,
        detalles: pieza ? detallesDePieza(pieza, perfilDePieza(pieza, catalogoResuelto)) : [] };
    };
    const NOMBRE_UNION = { cubrejunta: 'unida con cubrejunta', chapa: 'unida con chapa' };
    const con = (campo) => (f) => ({ ...f, campo }); // v1.109: de qué lista es (para saber si está congelada)
    const cruces = [
      ...(params.piezasEnteras ?? []).map((id) => deCruce(id, 'entera en sus cruces', () => cambiarCruces('entera', id, false))).map(con('piezasEnteras')),
      ...Object.entries(params.unionesPieza ?? {}).map(([id, v]) => deCruce(id, NOMBRE_UNION[v] ?? v, () => cambiarCruces('union', id, 'soldada'))).map(con('unionesPieza')),
      ...Object.entries(params.empalmesPieza ?? {}).map(([id, v]) => deCruce(id, `empalme a ${v.en.map((x) => x.toFixed(2)).join(' y ')} m${v.hecho ? ' (ya hecho)' : ''}`,
        () => cambiarCruces('empalme', id, null))).map(con('empalmesPieza')),
      // v1.109: dónde llega cada punta de las agregadas.
      ...Object.entries(params.puntasAgregadas ?? {}).map(([id, v]) => deCruce(id, `puntas: ${Object.entries(v).map(([k, m]) => `${k === 'desde' ? 'inicio' : 'fin'} hasta la cara ${m === 'cara' ? 'de adentro' : 'de afuera'}`).join(', ')}`,
        () => { const { [id]: _x, ...resto } = params.puntasAgregadas; cambiar('puntasAgregadas')(resto); })).map(con('puntasAgregadas')), // eslint-disable-line no-unused-vars
      // v1.117: los sostenes verticales debajo de una faja.
      ...Object.entries(params.sostenes ?? {}).map(([id, v]) => deCruce(id, v.cantidad ? `${v.cantidad} sostén${v.cantidad > 1 ? 'es' : ''} vertical${v.cantidad > 1 ? 'es' : ''} debajo` : `sostenes debajo cada ${String(v.cada).replace('.', ',')} m`,
        () => { const { [id]: _x, ...resto } = params.sostenes; cambiar('sostenes')(resto); })).map(con('sostenes')), // eslint-disable-line no-unused-vars
      // v1.164: las paredes corregidas a mano.
      ...Object.entries(params.paredesAMano ?? {}).map(([id, v]) => deCruce(id, `pared a mano: ${[...(v.suma ?? []).map((l) => `+ ${nombreDePared(l, params)}`),
        ...(v.saca ?? []).map((l) => `− ${nombreDePared(l, params)}`)].join(', ')}`,
        () => { const { [id]: _x, ...resto } = params.paredesAMano; cambiar('paredesAMano')(resto); })).map(con('paredesAMano')), // eslint-disable-line no-unused-vars
      // v1.88: cada cruce elegido uno por uno ("Transversal de piso · con Tirante de piso: la transversal va debajo").
      ...Object.entries(params.crucesElegidos ?? {}).map(([clave, v]) => {
        const [a, b] = clave.split('|');
        const nombre = (id) => { const p = piezaDe(id); return p ? `${(NOMBRE_TIPO_PIEZA[p.tipo] ?? p.tipo).toLowerCase()} (${id})` : id; };
        const que = v.forma === 'corta' ? `pasa entera ${nombre(v.entera)}`
          : v.forma === 'debajo' ? `${nombre(v.abajo)} va debajo (se mueve ${v.mueve === v.abajo ? 'esa' : 'la otra'})`
            : v.forma === 'eje' ? 'las dos a la mitad (eje a eje)' : '';
        const union = v.union ? NOMBRE_UNION[v.union] : '';
        return { id: clave, deshacer: () => { const { [clave]: _x, ...resto } = params.crucesElegidos; cambiar('crucesElegidos')(resto); }, // eslint-disable-line no-unused-vars
          titulo: `Cruce de ${nombre(a)} con ${nombre(b)}: ${[que, union].filter(Boolean).join(' · ')}`, detalles: [], campo: 'crucesElegidos' };
      }),
    ];
    // v1.109: lo del plano congelado no se lista (salvo "ver lo congelado").
    const visible = (campo) => (f) => verCongeladas || !esCongelado(params, f.campo ?? campo, f.id);
    return { agregadas: filtrarPor(agregadas.filter(visible('piezasAgregadas')), buscarPiezas, texto), editadas: filtrarPor(editadas.filter(visible('piezasEditadas')), buscarPiezas, texto), eliminadas: filtrarPor(eliminadas.filter(visible('piezasEliminadas')), buscarPiezas, texto),
      cruces: filtrarPor(cruces.filter(visible('crucesElegidos')), buscarPiezas, texto) };
  }, [params, piezasDeLaEstructura, estructura, catalogo, catalogoResuelto, buscarPiezas, verCongeladas]); // eslint-disable-line react-hooks/exhaustive-deps
  // v1.86 (Leandro: "seleccionar cuáles son enteras y cuáles quedan unidas en los cruces, y dónde están empalmados"):
  //   'entera' (id base, sí/no) · 'union' (id base, 'soldada' | 'cubrejunta' | 'chapa') · 'empalme' (id, { en, hecho } o null)
  const cambiarCruces = (que, id, valor) => {
    // v1.88: 'cruce' (valor = { clave: cambio }, ver cambiarCrucesElegidos): lo elegido en cada cruce.
    if (que === 'cruce') return cambiar('crucesElegidos')(cambiarCrucesElegidos(params.crucesElegidos ?? {}, valor));
    if (que === 'entera') {
      const lista = params.piezasEnteras ?? [];
      const enteras = valor ? [...new Set([...lista, id])] : lista.filter((x) => x !== id);
      // v1.112 (Leandro: "si pongo que es entera en sus cruces me conserva las uniones"): lo elegido cruce por cruce
      // mandaba sobre "Entera". Al marcarla, se borra lo elegido en sus cruces (se conserva el tipo de soldadura).
      const deEsta = Object.keys(params.crucesElegidos ?? {}).filter((clave) => clave.split('|').includes(id));
      if (!valor || deEsta.length === 0) return cambiar('piezasEnteras')(enteras);
      const cruces = cambiarCrucesElegidos(params.crucesElegidos, Object.fromEntries(deEsta.map((clave) => [clave, {}])));
      return cambiarVarios([['piezasEnteras', enteras], ['crucesElegidos', cruces]]);
    }
    if (que === 'union') {
      const { [id]: _antes, ...resto } = params.unionesPieza ?? {}; // eslint-disable-line no-unused-vars
      return cambiar('unionesPieza')(valor && valor !== 'soldada' ? { ...resto, [id]: valor } : resto);
    }
    const { [id]: _antes, ...resto } = params.empalmesPieza ?? {}; // eslint-disable-line no-unused-vars
    return cambiar('empalmesPieza')(valor?.en?.length ? { ...resto, [id]: valor } : resto);
  };
  // v1.83: las piezas con perfil elegido a mano vuelven al de su parte (se borra solo el perfil de su edición).
  const quitarPerfilAMano = (ids) => {
    const nuevo = { ...params.piezasEditadas };
    ids.forEach((id) => {
      const clave = nuevo[id] ? id : id.split('~')[0]; // un tramo ("piso:3~1") se editó entero
      if (!nuevo[clave]) return;
      const sinPerfil = { ...nuevo[clave], perfil: null, perfilLista: null };
      if (esEdicionVacia(sinPerfil)) delete nuevo[clave]; else nuevo[clave] = sinPerfil;
    });
    cambiar('piezasEditadas')(nuevo);
  };
  // v1.83: armado en obra. Marcar fierros puestos o medidas verificadas (de a una o de a grupos)…
  // v1.93: al marcar fierros puestos, los trabajos con "el avance sale del armado" (ej. el del herrero) se ponen al día.
  const guardarAvancePiezas = (nuevo) => {
    const rubros = params.seguimiento?.rubros ?? [];
    // v1.98: cada trabajo con el % de su parte de la obra (o de todo el hierro si no tiene parte).
    const alDia = conAvanceDelArmado(rubros, (r) => porcentajeDeHierros(piezasDeLaEstructura, nuevo, partesDelTrabajo(r))); // v1.116: todas sus partes
    return alDia === rubros ? cambiar('avancePiezas')(nuevo) : cambiarVarios([['avancePiezas', nuevo], ['seguimiento.rubros', alDia]]);
  };
  const avanceDeHierros = (parte) => porcentajeDeHierros(piezasDeLaEstructura, params.avancePiezas ?? {}, parte); // v1.98: por parte
  // v1.115: "puesta" sin día elegido = hoy (el día se cambia en la pieza o en "Varias").
  const marcarAvance = (ids, campo, valor) => guardarAvancePiezas(marcarPiezas(params.avancePiezas ?? {}, ids, campo,
    campo === 'instalada' && valor === true ? hoy() : valor));
  // …y la medida real: la pieza queda de esa medida (el motor la aplica al final, ver aplicarMedidasReales) y queda
  // verificada. null = volver a la del cálculo.
  /**
   * v1.183.4 (Leandro: "Medida real: si la cambio hace lo mismo y quedan los largueros flotando"): la medida real de una
   * zanca de escalera recta NO estira la pieza (los apoyos de escalón no la seguirían): mueve el pie sobre el piso
   * cambiando la pisada, hasta que la zanca mida eso (arriba no se mueve). Busca la pisada por secantes (en inglés
   * "secant method": prueba dos pisadas y apunta con la recta entre ellas), siempre dentro de las cómodas. Saca la medida real guardada de los dos
   * largueros y la deja verificada.
   * @returns error | null
   */
  const zancaAMedida = (pieza, medida) => {
    const id = String(pieza.id).split('~')[0];
    const ids = [id, gemeloDeLarguero(id)].filter(Boolean);
    const avance = params.avancePiezas ?? {};
    const sinMedida = Object.fromEntries(Object.entries(avance).map(([k, v]) => {
      if (!ids.includes(k) || !v?.medidaReal) return [k, v];
      const { medidaReal: _m, ...resto } = v; // eslint-disable-line no-unused-vars
      return [k, resto];
    }));
    // v1.183.5 (Leandro: "nunca debo perder la regla de comodidad, es lo que manda"): busca la escalera CÓMODA con la
    // que la zanca mide eso (si hace falta, con un escalón más o menos). Si no hay, no cambia nada y dice cuánto agregar.
    const altura = estructura.escalera?.resumen?.alturaTotal;
    const n = estructura.escalera?.resumen?.contrahuellas;
    if (!(altura > 0) || !(n > 1)) return 'No encontré la escalera';
    const largoCon = (h, k) => {
      const e = generarEstructura({ ...paramsObra, avancePiezas: sinMedida, escalera: { ...paramsObra.escalera, huella: h, contrahuellaObjetivo: altura / k } }, aberturasObra, catalogo);
      // v1.184.1 (auditoría, punto 3): el mismo largo que "Tu larguero mide": de punta a punta, la cara más larga.
      return largoDelLarguero(e.escalera?.resumen, listarPiezas(e).find((p) => String(p.id).split('~')[0] === id && p.tipo === 'zanca'));
    };
    const r = comodaParaLargo(medida, altura, n, largoCon);
    const m3 = (v) => v.toFixed(3).replace('.', ',');
    const cm1 = (v) => (v * 100).toFixed(1).replace('.', ',');
    // v1.183.6: con las alzadas que eligió Leandro; si no entra cómoda, no cambia la cantidad de escalones sola.
    if (!r.mismas?.ok) {
      const c = r.mismas;
      return `Con tus ${n} alzadas de ${cm1(altura / n)} cm, una zanca de ${m3(medida)} m no da una escalera cómoda${c ? `: tiene que medir ${m3(c.largo)} m (${c.largo > medida ? `agregale ${cm1(c.largo - medida)} cm` : `cortale ${cm1(medida - c.largo)} cm`})` : ''}${r.otra ? `. Con ${r.otra.contrahuellas} alzadas de ${cm1(r.otra.alzada)} cm sí alcanza: elegilo en "🪜 Mover el pie" → Tu larguero mide` : ''}`;
    }
    const conVerificada = marcarPiezas(sinMedida, ids, 'verificada', true);
    return cambiarVarios([['escalera', { ...params.escalera, ...cambiosDeComoda(r.mismas) }], ['avancePiezas', conVerificada]]);
  };
  const ponerMedidaReal = (pieza, medida) => {
    // v1.184.3 (auditoría 19/12, punto 7): en TODAS las formas (recta, L, U, espiral) la medida real de una zanca mueve la
    // pisada (los apoyos la siguen); antes, en L/U/espiral el pie se corría a lo largo de la zanca y atravesaba el piso.
    if (pieza.tipo === 'zanca' && medida !== null && params.escalera?.activa) return zancaAMedida(pieza, medida);
    const avance = params.avancePiezas ?? {};
    const { medidaReal: _antes, ...resto } = avance[pieza.id] ?? {}; // eslint-disable-line no-unused-vars
    if (medida === null || Math.abs(medida - (pieza.largoPlano ?? -1)) < 0.0005) {
      return guardarAvancePiezas(tieneMarca(resto) ? { ...avance, [pieza.id]: resto } : marcarPiezas(avance, [pieza.id], 'verificada', false));
    }
    const error = errorDeMedidaReal(medida);
    if (error) return error;
    return guardarAvancePiezas({ ...avance, [pieza.id]: { ...resto, medidaReal: medida, verificada: true } });
  };

  const cambiarColor = (capa, color) => setColores((prev) => ({ ...prev, [capa]: color }));
  const cambiarOpacidad = (clave, valor) => setOpacidades((prev) => ({ ...prev, [clave]: valor }));

  // --- Proyecto en pantalla y "Mis proyectos" ---

  /** El proyecto que se está editando, en un solo objeto. */
  const proyectoActual = { nombre: nombreProyecto, params, aberturas, catalogo, colores };
  const entradaActual = biblioteca.find((e) => e.id === idProyectoActual);
  const cambiosSinGuardar = hayCambiosSinGuardar(proyectoActual, entradaActual);

  // Aviso del navegador al cerrar o recargar la pestaña con cambios sin guardar (v1.18.1).
  // Solo si el proyecto ya está en Mis proyectos: uno "sin guardar" igual se recuerda en el navegador.
  useEffect(() => {
    if (!(entradaActual && cambiosSinGuardar)) return undefined;
    const alCerrar = (ev) => {
      ev.preventDefault();
      ev.returnValue = ''; // algunos navegadores lo necesitan para mostrar el aviso
    };
    window.addEventListener('beforeunload', alCerrar);
    return () => window.removeEventListener('beforeunload', alCerrar);
  }, [entradaActual, cambiosSinGuardar]);

  /** Reemplaza todo el proyecto en pantalla (nuevo, ejemplo, de la lista o de un archivo). */
  const cargarProyecto = (proyecto, idEnBiblioteca = null, nubeDelProyecto = null) => {
    setNombreProyecto(proyecto.nombre);
    setNube(nubeDelProyecto); // v1.30: el link de la nube viaja con el proyecto (o no tiene)
    empezarDeCero(proyecto); // otro proyecto: el historial arranca de cero (Ctrl+Z no vuelve al anterior)
    setColores(proyecto.colores);
    setIdProyectoActual(idEnBiblioteca);
  };

  /** Antes de reemplazar el proyecto en pantalla: avisa si hay cambios sin guardar. @returns Promise<boolean> */
  const puedoReemplazar = async () =>
    !cambiosSinGuardar ||
    confirmar({
      titulo: 'Cambios sin guardar',
      mensaje: `"${nombreProyecto || 'Proyecto sin nombre'}" tiene cambios sin guardar. Si seguís, se pierden.`,
      aceptar: 'Seguir sin guardar', cancelar: 'Volver', peligro: true,
    });

  /** Guarda en Mis proyectos con un id (nuevo o el actual). Si el navegador no tiene lugar, avisa el hook. */
  const guardarEnBiblioteca = (id, nombre, nubeAGuardar = nube, textoExtra = '') => {
    const entrada = crearEntrada(proyectoActual, { id, nombre, nube: nubeAGuardar });
    setBiblioteca((prev) => guardarEntrada(prev, entrada));
    setNombreProyecto(entrada.nombre);
    setIdProyectoActual(entrada.id);
    setAviso({ tipo: 'ok', texto: `Guardado en Mis proyectos: "${entrada.nombre}"${textoExtra}` });
  };

  /** "Guardar como…": pide un nombre y crea un proyecto nuevo en la lista. */
  const guardarComo = async (nubeAGuardar = nube, textoExtra = '') => {
    const nombre = await pedirTexto({
      titulo: 'Guardar como…', mensaje: 'Se guarda en Mis proyectos de este navegador.',
      etiqueta: 'Nombre del proyecto', valorInicial: nombreProyecto || '', aceptar: 'Guardar',
    });
    if (nombre === null) return; // canceló
    if (!nombre.trim()) {
      setAviso({ tipo: 'error', texto: 'Poné un nombre para guardar el proyecto.' });
      return;
    }
    guardarEnBiblioteca(nuevoId(), nombre, nubeAGuardar, textoExtra);
  };

  /**
   * "Guardar": pisa el proyecto abierto; si nunca se guardó, funciona como "Guardar como…".
   * v1.30: si el proyecto tiene link para editar, también guarda la versión nueva en la nube.
   */
  const guardar = async () => {
    let nubeNueva = nube;
    let extra = '';
    let errorNube = null;
    if (nube?.clave && nubeDisponible()) {
      if (!navigator.onLine) {
        // v1.128: sin internet (en la obra): queda marcado y se sube solo cuando vuelva (ver el efecto de abajo).
        nubeNueva = { ...nube, pendiente: true };
        setNube(nubeNueva);
        extra = ' (sin internet: el link ☁ se actualiza solo cuando vuelva)';
      } else {
        try {
          // v1.76: si el link se creó "sin la parte de plata", cada guardado sube también sin ella.
          const rev = await guardarEnNube(nube.id, nube.clave, nube.sinPlata ? sinLaPlata(proyectoActual) : proyectoActual, nube.rev);
          nubeNueva = { ...nube, rev, pendiente: false };
          setNube(nubeNueva);
          extra = ' y en el link ☁';
        } catch (e) {
          errorNube = e.message;
          // v1.130 (Leandro, con el aviso trabado en "subiendo al link…"): solo se reintenta si fue por la conexión (fetch
          // tira TypeError). Si el link no deja (otra versión guardada antes, link de solo ver), reintentar no sirve.
          const sinConexion = e instanceof TypeError || !navigator.onLine;
          nubeNueva = { ...nube, pendiente: sinConexion };
          setNube(nubeNueva);
          if (!sinConexion) errorNube = `${e.message} Abrí el link de nuevo para traer la versión de la nube, o creá un link nuevo desde Compartir (tus cambios quedan en esta compu).`;
        }
      }
    }
    if (entradaActual) guardarEnBiblioteca(entradaActual.id, nombreProyecto, nubeNueva, extra);
    else await guardarComo(nubeNueva, extra);
    // El aviso del error va al final (si no, lo taparía el de "Guardado en Mis proyectos").
    // v1.140 (Leandro, con el cartel rojo en la obra): si fue porque OTRO dispositivo guardó antes, se puede subir esta versión
    // igual (pisa la de la nube: lo del otro dispositivo sigue en ese dispositivo).
    const otraVersion = errorNube && !nubeNueva?.pendiente && nube?.clave;
    if (errorNube) setAviso({ tipo: 'error', texto: `Se guardó en este navegador, pero NO en el link: ${errorNube}${nubeNueva?.pendiente ? ' Se vuelve a probar cuando haya internet.' : ''}`,
      accion: otraVersion ? { texto: '☁ Subir ESTA versión al link igual', hacer: subirIgualAlLink } : null });
  };
  /**
   * v1.140: sube la versión de esta compu al link aunque otro haya guardado antes: lee qué versión tiene la nube y guarda
   * la siguiente. Lo que guardó el otro dispositivo queda pisado en el link (no en ese dispositivo).
   */
  const subirIgualAlLink = async () => {
    if (!nube?.clave) return;
    try {
      const rev = await guardarEncimaEnNube(nube.id, nube.clave, nube.sinPlata ? sinLaPlata(proyectoActual) : proyectoActual);
      setNube({ ...nube, rev, pendiente: false });
      setAviso({ tipo: 'ok', texto: 'Listo: el link ☁ tiene ahora la versión de esta compu.' });
    } catch (e) {
      // Con la versión correcta y aun así rechazado: el link no es de editar (no tiene la clave buena).
      setAviso({ tipo: 'error', texto: `No se pudo: ${e.message} Si este link es solo para ver, creá uno nuevo desde Compartir.` });
    }
  };

  // v1.128: al volver internet, si quedó un guardado sin subir al link, se guarda de nuevo (en Mis proyectos y en el link).
  const guardarRef = useRef(guardar);
  guardarRef.current = guardar;
  const reintentandoRef = useRef(false); // v1.130: una sola subida a la vez (dos a la vez chocan: "otra versión guardada")
  useEffect(() => {
    if (!(enLinea && nube?.pendiente && nube?.clave) || reintentandoRef.current) return;
    reintentandoRef.current = true;
    Promise.resolve(guardarRef.current()).finally(() => { reintentandoRef.current = false; });
  }, [enLinea]); // eslint-disable-line react-hooks/exhaustive-deps -- solo cuando cambia la conexión

  // --- Links cortos en la nube (v1.30) ---
  const urlBase = () => `${window.location.origin}${window.location.pathname}`;
  /** Sube el proyecto y queda con su link de editar (si ya estaba en Mis proyectos, se guarda ahí también). */
  // v1.76: sinPlata = se sube sin pagos, compras, contratistas ni finanzas (y así en cada "Guardar").
  const crearLinksNube = async (sinPlata = true) => {
    const creado = { ...(await crearEnNube(sinPlata ? sinLaPlata(proyectoActual) : proyectoActual)), sinPlata };
    setNube(creado);
    if (entradaActual) guardarEnBiblioteca(entradaActual.id, nombreProyecto, creado, ' (con su link ☁)');
    else setAviso({ tipo: 'ok', texto: 'Links creados. Guardá el proyecto en Mis proyectos para no perder el link de editar.' });
  };
  const linksActuales = nube ? { ver: linksNube(urlBase(), nube.id, '').ver, editar: nube.clave ? linksNube(urlBase(), nube.id, nube.clave).editar : null } : null;

  const abrirDeBiblioteca = async (entrada) => {
    if (entrada.id !== idProyectoActual && !(await puedoReemplazar())) return;
    const r = abrirEntrada(entrada);
    if (!r.ok) {
      setAviso({ tipo: 'error', texto: `No se pudo abrir "${entrada.nombre}": ${r.error}` });
      return;
    }
    cargarProyecto(r.proyecto, entrada.id, entrada.nube ?? null);
    setMostrarProyectos(false);
    setAviso({ tipo: 'ok', texto: `Proyecto "${entrada.nombre}" abierto` });
  };

  const duplicarDeBiblioteca = (id) => setBiblioteca((prev) => duplicarEntrada(prev, id));
  const renombrarDeBiblioteca = (id, nombre) => {
    setBiblioteca((prev) => renombrarEntrada(prev, id, nombre));
    if (id === idProyectoActual && nombre.trim()) setNombreProyecto(nombre.trim());
  };
  const borrarDeBiblioteca = (id) => {
    setBiblioteca((prev) => borrarEntrada(prev, id));
    if (id === idProyectoActual) setIdProyectoActual(null); // lo que está en pantalla queda sin guardar
  };

  /** "Nuevo": arranca un proyecto sin datos (sin guardar todavía). */
  const nuevoProyecto = async () => {
    if (!(await puedoReemplazar())) return;
    cargarProyecto(proyectoVacio());
    setMostrarProyectos(false);
    setAviso({ tipo: 'ok', texto: 'Proyecto nuevo: cargá las medidas, los perfiles y los precios. Después "Guardar como…".' });
  };

  /** "+ Grada nueva" y "Ejemplo: grada": proyectos de tipo grada. */
  const nuevaGrada = async () => {
    if (!(await puedoReemplazar())) return;
    cargarProyecto(gradaNueva());
    setMostrarProyectos(false);
    setAviso({ tipo: 'ok', texto: 'Grada nueva: cargá las filas, los perfiles y los precios. Después "Guardar como…".' });
  };
  const cargarEjemploGrada = async () => {
    if (!(await puedoReemplazar())) return;
    cargarProyecto(gradaEjemplo());
    setMostrarProyectos(false);
    setAviso({ tipo: 'ok', texto: 'Ejemplo cargado: grada de 6 filas x 6 m.' });
  };

  /** "+ Montaje nuevo" y "Ejemplo: montaje": proyectos de montaje industrial. */
  const nuevoMontaje = async () => {
    if (!(await puedoReemplazar())) return;
    cargarProyecto(montajeNuevo());
    setMostrarProyectos(false);
    setAviso({ tipo: 'ok', texto: 'Montaje nuevo: agregá mesas y tanques, cargá sus medidas, perfiles y precios. Después "Guardar como…".' });
  };
  const cargarEjemploMontaje = async () => {
    if (!(await puedoReemplazar())) return;
    cargarProyecto(montajeEjemplo());
    setMostrarProyectos(false);
    setAviso({ tipo: 'ok', texto: 'Ejemplo cargado: mesa de trabajo + tanque de agua.' });
  };

  /** "Ejemplo": carga el loft de referencia (sin guardar). */
  const cargarEjemplo = async () => {
    if (!(await puedoReemplazar())) return;
    cargarProyecto(proyectoEjemplo());
    setMostrarProyectos(false);
    setAviso({ tipo: 'ok', texto: 'Ejemplo cargado: loft 7,50 x 4,50 con entrepiso.' });
  };

  // --- Archivos (.json) ---

  /** Descarga un objeto como archivo .json (queda en la carpeta Descargas). */
  const descargarJson = (objeto, nombreArchivo) => {
    const blob = new Blob([JSON.stringify(objeto, null, 2)], { type: 'application/json' });
    const enlace = document.createElement('a');
    enlace.href = URL.createObjectURL(blob);
    enlace.download = nombreArchivo;
    enlace.click();
    URL.revokeObjectURL(enlace.href);
  };

  const descargarProyecto = () => {
    const nombre = nombreDeArchivo(nombreProyecto);
    descargarJson(crearArchivoProyecto(proyectoActual), nombre);
    setAviso({ tipo: 'ok', texto: `Descargado como ${nombre}` });
  };

  // --- Imprimir y exportar (v1.28: se elige qué sale) ---
  const nombreProveedor = proveedorElegido === MAS_BARATO ? 'Lo más barato de cada material'
    : proveedores.find((p) => p.id === proveedorElegido)?.nombre ?? '';
  const textoPago = formaPago === 'tarjeta' ? 'con tarjeta' : 'en efectivo';
  const resumen = useMemo(() => resumenDeObra({ params, estructura, aberturas: aberturasObra, catalogo: catalogoResuelto }),
    [params, estructura, aberturasObra, catalogoResuelto]);

  /**
   * Saca las fotos del 3D y las deja en las hojas ANTES de abrir la ventana de imprimir.
   * flushSync: React actualiza la página en el momento (si no, lo haría después y el PDF saldría sin fotos).
   */
  const prepararImpresion = (opciones) => {
    const fotos = capturaRef.current?.({ conCotas: opciones.cotas, conVistasFijas: opciones.vistasFijas && esConstruccion,
      conVistasPartes: opciones.vistasPartes && esConstruccion }) ?? null; // v1.44: por partes
    flushSync(() => setCapturas(fotos));
  };
  const imprimiendoRef = useRef(false); // para no sacar las fotos dos veces (botón + "beforeprint")
  const imprimir = async () => {
    setDialogoImprimir(false);
    setViendoHojas(false);
    prepararImpresion(opcionesImpresion);
    // Esperar a que las fotos estén listas para dibujarse (si no, alguna puede salir en blanco).
    await Promise.all([...document.querySelectorAll('.hojas-impresion img')].map((img) => img.decode?.().catch(() => {})));
    imprimiendoRef.current = true;
    window.print();
    imprimiendoRef.current = false;
  };
  /** v1.174: ver las hojas en pantalla, con lo elegido (y las fotos del 3D), antes de imprimir o mandar. */
  const verHojas = () => {
    setDialogoImprimir(false);
    prepararImpresion(opcionesImpresion);
    setViendoHojas(true);
    window.scrollTo(0, 0);
  };
  useEffect(() => {
    if (!viendoHojas) return undefined;
    const alTeclear = (ev) => { if (ev.key === 'Escape') setViendoHojas(false); };
    window.addEventListener('keydown', alTeclear);
    return () => window.removeEventListener('keydown', alTeclear);
  }, [viendoHojas]);
  // Ctrl+P (sin pasar por el botón): se imprime con lo último elegido.
  useEffect(() => {
    const alImprimir = () => { if (!imprimiendoRef.current) prepararImpresion(opcionesImpresion); };
    window.addEventListener('beforeprint', alImprimir);
    return () => window.removeEventListener('beforeprint', alImprimir);
  });

  const exportarExcel = () => {
    setDialogoImprimir(false);
    const bytes = libroDeObra({
      nombre: nombreProyecto, params, vistas, items, total, gruposCortes,
      proveedor: nombreProveedor, pago: textoPago, resumen, medidas: medidasFijas,
      plan: proveedores.length > 1 ? planCompra : null, materiales: listaMateriales, aberturas: aberturasObra, cierre,
      seguimiento: informeDeSeguimiento(params.seguimiento, partesSeguimiento, params.finanzas),
      instalaciones, // v1.57
      compras: informeDeCompras(filasCompra, proveedores, params.seguimiento?.compras ?? [], opcionesImpresion.comprasSoloFalta), // v1.74
    }, opcionesImpresion);
    const blob = new Blob([bytes], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const enlace = document.createElement('a');
    enlace.href = URL.createObjectURL(blob);
    enlace.download = nombreDeArchivo(nombreProyecto).replace(/\.json$/, '.xlsx');
    enlace.click();
    URL.revokeObjectURL(enlace.href);
    setAviso({ tipo: 'ok', texto: `Descargado como ${enlace.download}` });
  };

  // --- Link para compartir ---

  /** "Compartir": copia un link que trae el proyecto adentro (medidas, aberturas, precios y colores). */
  const compartirLink = async (sinPlata = true) => {
    const base = `${window.location.origin}${window.location.pathname}`;
    const link = await crearLinkProyecto(sinPlata ? sinLaPlata(proyectoActual) : proyectoActual, base); // v1.76
    try {
      await navigator.clipboard.writeText(link);
      setAviso({ tipo: 'ok', texto: `Link copiado: pegalo en WhatsApp o en un mail. Quien lo abra ve este proyecto (con tus medidas y precios${sinPlata ? ', sin tus pagos ni finanzas' : ', también tus pagos y finanzas'}).` });
    } catch {
      // Sin permiso para el portapapeles: se muestra para copiarlo a mano.
      mostrarTexto({ titulo: 'Link para compartir', mensaje: 'No se pudo copiar solo: copialo de acá (ya está seleccionado).', etiqueta: 'Link del proyecto', valorInicial: link });
    }
  };

  // Al abrir la app con un link compartido: ofrece abrir ese proyecto (queda sin guardar).
  useEffect(() => {
    const hash = window.location.hash;
    // v1.30: link corto de la nube (#p= para ver, #e= para editar).
    const linkNube = leerHashNube(hash);
    if (linkNube && nubeDisponible()) {
      // Se saca el link de la barra de direcciones (el de editar lleva la clave).
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
      leerDeNube(linkNube.id).then(async (r) => {
        if (!r.ok) {
          setAviso({ tipo: 'error', texto: r.error });
          return;
        }
        // Si ya está en Mis proyectos (mismo link), se abre sobre esa entrada y se conserva su clave.
        const entrada = biblioteca.find((e) => e.nube?.id === linkNube.id);
        const clave = linkNube.clave ?? entrada?.nube?.clave ?? null;
        const esElAbierto = Boolean(entrada) && entrada.id === idProyectoActual;
        // v1.34.1: si lo que tenés guardado es igual o más nuevo que el link (ej. le agregaste el terreno y
        // guardaste, pero el link de ver no cambia), NO se pisa: se queda tu versión.
        if (entrada && r.rev <= (entrada.nube?.rev ?? -1)) {
          if (!esElAbierto) await abrirDeBiblioteca(entrada);
          setAviso({ tipo: 'ok', texto: `"${entrada.nombre}": se abrió tu versión guardada (el link no tiene cambios más nuevos).` });
          return;
        }
        const perdes = esElAbierto && cambiosSinGuardar ? ' Ojo: perdés los cambios que no guardaste.' : '';
        const abrir = await confirmar({
          titulo: clave ? 'Proyecto compartido para editar' : 'Proyecto compartido',
          mensaje: `¿Abrir "${r.proyecto.nombre}"${esElAbierto ? ' (la versión más nueva del link)' : ''}? Reemplaza lo que tenés en pantalla.${perdes}${clave ? ' Con "Guardar" los cambios quedan en el link.' : ''}`,
          aceptar: 'Abrir', cancelar: 'No, seguir con el mío',
        });
        if (!abrir) return;
        // v1.76: tu link subido "sin la plata": en esta compu se conserva la plata que tenés guardada (si no, se borraría).
        const sinPlata = Boolean(entrada?.nube?.sinPlata);
        const local = sinPlata ? abrirEntrada(entrada) : null;
        const proyecto = local?.ok ? conLaPlataDe(r.proyecto, local.proyecto) : r.proyecto;
        cargarProyecto(proyecto, entrada?.id ?? null, { id: linkNube.id, clave, rev: r.rev, ...(sinPlata ? { sinPlata } : {}) });
        setAviso({ tipo: 'ok', texto: clave
          ? `"${r.proyecto.nombre}" abierto del link. Los cambios se guardan en el link con "Guardar".`
          : `"${r.proyecto.nombre}" abierto (solo para ver: tus cambios no cambian el link).` });
      });
      return;
    }
    if (!tieneProyectoEnLink(hash)) return;
    const limpiarLink = () => window.history.replaceState(null, '', window.location.pathname + window.location.search);
    leerLinkProyecto(hash).then(async (r) => {
      limpiarLink(); // si se recarga la página no vuelve a preguntar
      if (!r.ok) {
        setAviso({ tipo: 'error', texto: r.error });
        return;
      }
      const abrir = await confirmar({
        titulo: 'Proyecto compartido',
        mensaje: `¿Abrir "${r.proyecto.nombre}"? Reemplaza lo que tenés en pantalla.`,
        aceptar: 'Abrir', cancelar: 'No, seguir con el mío',
      });
      if (!abrir) return;
      cargarProyecto(r.proyecto);
      setAviso({ tipo: 'ok', texto: `Proyecto compartido "${r.proyecto.nombre}" abierto. Usá "Guardar como…" para quedártelo.` });
    });
    // Solo al cargar la página.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Abre un .json: queda en pantalla como proyecto sin guardar (después "Guardar como…"). */
  const abrirArchivo = async (texto) => {
    const r = leerArchivoProyecto(texto);
    if (!r.ok) {
      setAviso({ tipo: 'error', texto: r.error });
      return;
    }
    if (!(await puedoReemplazar())) return;
    cargarProyecto(r.proyecto);
    setMostrarProyectos(false);
    setAviso({ tipo: 'ok', texto: `Archivo "${r.proyecto.nombre}" abierto. Usá "Guardar como…" para sumarlo a Mis proyectos.` });
  };

  const exportarRespaldo = () => {
    const nombre = `pollo-calculator-respaldo-${new Date().toISOString().slice(0, 10)}.json`;
    descargarJson(crearRespaldo(biblioteca), nombre);
    setAviso({ tipo: 'ok', texto: `Respaldo de ${biblioteca.length} proyectos descargado como ${nombre}` });
  };

  const importarRespaldoDeArchivo = (texto) => {
    const r = importarRespaldo(biblioteca, texto);
    if (!r.ok) {
      setAviso({ tipo: 'error', texto: r.error });
      return;
    }
    setBiblioteca(r.lista);
    const salteados = r.salteados.length ? ` (salteados por errores: ${r.salteados.join(', ')})` : '';
    setAviso({ tipo: r.salteados.length ? 'error' : 'ok', texto: `Se importaron ${r.importados} proyectos${salteados}.` });
  };

  /** Select de tipo de panel (paredes y techo). */
  // `opcional` agrega "Sin revestimiento" (para el revestimiento interior: '' = no lleva).
  // v1.185 (Leandro: "en el techo no puedo seleccionar chapa común; en todas las paredes debo poder elegir chapa
  // trapezoidal"): si todavía no está en Materiales → Revestimientos, se agrega desde el mismo selector (con precio 0
  // para cargarlo) y queda elegida. Se elige después de que el catálogo la tenga (si no, la validación no la encuentra).
  const [panelPendiente, setPanelPendiente] = useState(null);
  useEffect(() => {
    if (!panelPendiente || !catalogo.some((p) => p.id === panelPendiente.id)) return;
    cambiar(panelPendiente.ruta)(panelPendiente.id);
    setPanelPendiente(null);
  }, [catalogo, panelPendiente]); // eslint-disable-line react-hooks/exhaustive-deps
  const chapasQueFaltan = Object.keys(CHAPAS_SOLAS).filter((tipo) => !paneles.some((p) => p.nombre === CHAPAS_SOLAS[tipo].nombre));
  const selectorPanel = (ruta, etiqueta, valor, opcional = false) => (
    <div className="group" key={ruta}>
      <label htmlFor={`panel-${ruta}`}>{etiqueta}</label>
      <select id={`panel-${ruta}`} value={valor} onChange={(e) => {
        const v = e.target.value;
        if (v.startsWith('__nueva:')) {
          const nueva = chapaSola(catalogo, v.slice('__nueva:'.length));
          setCatalogo((prev) => [...prev, nueva]);
          setPanelPendiente({ ruta, id: nueva.id });
          return;
        }
        cambiar(ruta)(v);
      }}>
        {opcional && <option value="">Sin revestimiento</option>}
        {paneles.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
        {chapasQueFaltan.map((tipo) => <option key={tipo} value={`__nueva:${tipo}`}>+ Agregar {CHAPAS_SOLAS[tipo].nombre.toLowerCase()} (precio en Materiales)</option>)}
      </select>
    </div>
  );

  // Atajo para no repetir props en cada campo de medida.
  // Paredes plegables: preferencia de pantalla de cada navegador (no viaja con el proyecto).
  const [paredesAbiertas, setParedesAbiertas] = useEstadoGuardado('paredesAbiertas', { A: true, B: true, C: true, D: true },
    (v) => v !== null && typeof v === 'object' && LADOS.every((l) => typeof v[l] === 'boolean'));
  const alternarPared = (lado) => setParedesAbiertas((prev) => ({ ...prev, [lado]: !prev[lado] }));

  const medida = (ruta, etiqueta) => (
    <CampoNumero key={ruta} etiqueta={etiqueta} unidad={unidad}
      valor={ruta.split('.').reduce((o, k) => o[k], params)} onCambio={cambiar(ruta)} />
  );
  /**
   * Separación por medida o por cantidad (v1.27). `piezas` = [singular, plural] para contarlas;
   * con `casilla`, es opcional (montantes, transversales…).
   */
  const separacion = (ruta, etiqueta, etiquetaCantidad, piezas, opciones = {}) => (
    <CampoSeparacion key={ruta} etiqueta={etiqueta} etiquetaCantidad={etiquetaCantidad} piezas={piezas} unidad={unidad}
      valor={ruta.split('.').reduce((o, k) => o[k], params)} cantidad={cantidadDe(params, ruta)}
      info={infoSeparacion(params, ruta)} casilla={opciones.casilla} valorPorDefecto={opciones.valorPorDefecto}
      onCambioMedida={cambiar(ruta)} onCambioCantidad={cambiarCantidad(ruta)} onCambiarModo={(modo) => cambiarModo(ruta, modo)} />
  );
  /**
   * v1.28: perfil de un renglón elegido ahí mismo (pisos y techo: borde e interior). Es el mismo dato que
   * "Qué perfil va en cada parte" de Materiales: cambiarlo acá lo cambia allá.
   */
  // v1.83 (Leandro: "solo trabajo con dos materiales, 80 x 80 y 80 x 40"): los perfiles con botón propio en "Qué perfil
  // lleva cada parte": los que ya usa la estructura principal (columnas, pisos, techo), del más usado al menos.
  const perfilesDeTrabajo = useMemo(() => {
    const usos = [INSUMO.COLUMNA, INSUMO.BORDE_PISO, INSUMO.PISO, INSUMO.TRANSVERSAL_PISO, INSUMO.BORDE_PISO_2, INSUMO.PISO_2,
      INSUMO.TRANSVERSAL_PISO_2, INSUMO.VIGA_CIERRE, INSUMO.COLUMNA_ENTREPISO, INSUMO.VIGA_TECHO, INSUMO.CORREA_TECHO, INSUMO.BORDE_TECHO];
    const cuantas = new Map();
    usos.forEach((id) => {
      const perfilId = catalogoResuelto.find((i) => i.id === id)?.perfilId;
      if (perfilId) cuantas.set(perfilId, (cuantas.get(perfilId) ?? 0) + 1);
    });
    return [...cuantas.entries()].sort((a, b) => b[1] - a[1]).slice(0, 2).map(([id]) => id); // los dos más usados
  }, [catalogoResuelto]);
  const perfilesDeLasPartes = (filas, titulo) => (
    <PerfilesDeLasPartes titulo={titulo} filas={filas} catalogo={catalogoResuelto} perfiles={perfilesDeLista(catalogoConPrecios)}
      deTrabajo={perfilesDeTrabajo} items={itemsEstructura} piezas={piezasDeLaEstructura} onVolverAlDeLaParte={quitarPerfilAMano}
      onElegir={(idUso, idPerfil) => cambiarInsumo(idUso, 'perfilId', idPerfil)} />
  );
  const selectorPerfilDe = (idUso, etiqueta) => (
    <SelectorPerfil key={idUso} etiqueta={etiqueta} valor={catalogoResuelto.find((i) => i.id === idUso)?.perfilId ?? ''}
      perfiles={perfilesDeLista(catalogoConPrecios)} onElegir={(id) => id && cambiarInsumo(idUso, 'perfilId', id)} />
  );
  /** Casilla + medida (v1.19): reemplaza los campos "(0 = sin)". 0 guardado = destildada. */
  const opcional = (ruta, casilla, etiqueta, valorPorDefecto) => (
    <CampoOpcional key={ruta} casilla={casilla} etiqueta={etiqueta} unidad={unidad} valorPorDefecto={valorPorDefecto}
      valor={ruta.split('.').reduce((o, k) => o[k], params)} onCambio={cambiar(ruta)} />
  );

  return (
    <ContextoResaltado value={contextoResaltado}>
    <ContextoFoco value={foco}>
    <div className={`app${opcionesImpresion.formularios ? '' : ' imprimir-sin-formularios'}${viendoHojas ? ' viendo-hojas' : ''}`}>
      {/* v1.174: la barra de la vista previa de las hojas (no sale al imprimir). */}
      {viendoHojas && (
        <div className="barra-vista-hojas no-print" role="toolbar" aria-label="Vista previa de lo que se imprime">
          <strong>👁 Así sale</strong> <small>(revisalo antes de imprimir o mandar)</small>
          <span className="espacio" />
          <button type="button" className="btn-sec" onClick={() => { setViendoHojas(false); setDialogoImprimir(true); }}>Cambiar qué sale</button>
          <button type="button" className="btn-sec" onClick={exportarExcel}>Excel</button>
          <button type="button" className="btn-print" onClick={imprimir}>Imprimir / PDF</button>
          <button type="button" className="btn-cerrar" onClick={() => setViendoHojas(false)} aria-label="Cerrar la vista previa" title="Cerrar (Esc)">✕</button>
        </div>
      )}
      <header>
        <div className="titulo">
          <h1 title={`Pollo Calculator v${VERSION_APP}`}>🐤 <span className="nombre-app">Pollo Calculator</span> <small className="version" title="Versión de la app">v{VERSION_APP}</small></h1>
          <input className="nombre-proyecto" value={nombreProyecto} aria-label="Nombre del proyecto"
            onChange={(e) => setNombreProyecto(e.target.value)} placeholder="Nombre del proyecto…" />
          <span className={`estado-guardado${cambiosSinGuardar ? ' sin-guardar' : ''}`} role="status">
            {!entradaActual ? 'Sin guardar' : cambiosSinGuardar ? '● Cambios sin guardar' : '✓ Guardado'}
          </span>
            {/* v1.128: sin internet se trabaja igual (todo queda en esta compu); el link ☁ espera. */}
            {!enLinea && <span className="sin-internet" role="status" title="Todo se guarda en esta compu. El link compartido se actualiza cuando vuelva internet.">📴 Sin internet</span>}
            {enLinea && nube?.pendiente && <span className="sin-internet" role="status" title="Se sube solo al guardar con internet">☁ falta subir al link</span>}
        </div>
        <div className="header-actions no-print">
          {/* Deshacer / rehacer (v1.18): también Ctrl+Z y Ctrl+Y. */}
          <button className="btn-sec btn-historial" onClick={deshacerCambio} disabled={historial.pasado.length === 0}
            title="Deshacer (Ctrl+Z)" aria-label="Deshacer">↶</button>
          <button className="btn-sec btn-historial" onClick={rehacerCambio} disabled={historial.futuro.length === 0}
            title="Rehacer (Ctrl+Y)" aria-label="Rehacer">↷</button>
          {/* v1.203 (auditoría 22/12, punto 14): qué cambió en cada paso desde que abriste el proyecto. */}
          <button className="btn-sec btn-historial" onClick={() => setVerCambios((v) => !v)} disabled={historial.pasado.length === 0}
            aria-expanded={verCambios} title="Qué cambió desde que abriste el proyecto (lo que Ctrl+Z puede volver atrás)">🕘</button>
          {verCambios && (
            <div className="lista-cambios" role="dialog" aria-label="Qué cambió">
              <strong>Qué cambió</strong> <small>(lo más nuevo arriba; ↶ lo vuelve atrás de a un paso)</small>
              <button type="button" className="btn-mini" onClick={() => setVerCambios(false)} aria-label="Cerrar">✕</button>
              <ol>
                {cambiosDelHistorial([...historial.pasado, fotoActual]).map((p) => (
                  <li key={p.paso}>{p.cambios.map((c, k) => <div key={k}>{c.donde}{c.antes ? `: ${c.antes} → ${c.ahora}` : `: ${c.ahora}`}</div>)}</li>
                ))}
              </ol>
            </div>
          )}
          <button className="btn-print" onClick={guardar} disabled={entradaActual && !cambiosSinGuardar}>Guardar</button>
          {/* En el celular el resto va en un menú "⋯" (el encabezado ocupaba 3 renglones). */}
          <button className="btn-sec solo-movil" onClick={() => setMenuAbierto((v) => !v)} aria-expanded={menuAbierto}
            aria-controls="acciones-secundarias" aria-label="Más acciones">⋯</button>
          <div id="acciones-secundarias" className={`acciones-secundarias${menuAbierto ? ' abierto' : ''}`}
            onClick={(ev) => { if (ev.target.closest('button')) setMenuAbierto(false); }}>
          <button className="btn-sec" onClick={() => setMostrarProyectos(true)}>Mis proyectos ({biblioteca.length})</button>
          <button className="btn-sec" onClick={guardarComo}>Guardar como…</button>
          <button className="btn-sec" onClick={() => setDialogoCompartir(true)} title="Links para ver y para editar este proyecto">Compartir{nube ? ' ☁' : ''}</button>
          <button className="btn-sec" onClick={() => setVer3D((v) => !v)} aria-pressed={!ver3D}>
            {ver3D ? 'Ocultar 3D' : 'Ver 3D'}
          </button>
          <label htmlFor="unidad">Unidad</label>
          <select id="unidad" value={unidad} onChange={(e) => setUnidad(e.target.value)}>
            <option value="m">Metros</option>
            <option value="cm">Centímetros</option>
            <option value="mm">Milímetros</option>
          </select>
          <button className="btn-print" onClick={() => setDialogoImprimir(true)} title="Elegí qué sale: PDF (2-3 hojas) o Excel">Imprimir / Exportar</button>
          <button className="btn-sec btn-ayuda" onClick={() => setAyudaAbierta(true)} title="Ayuda y atajos de teclado (?)"
            aria-label="Ayuda y atajos de teclado">?<span className="solo-movil"> Ayuda y atajos</span></button>
          <small className="solo-movil version-menu">Pollo Calculator v{VERSION_APP}</small>
          </div>
        </div>
      </header>

      {mostrarProyectos && (
        <MisProyectos
          biblioteca={biblioteca} idActual={idProyectoActual} onCerrar={() => setMostrarProyectos(false)}
          onAbrir={abrirDeBiblioteca} onDuplicar={duplicarDeBiblioteca} onRenombrar={renombrarDeBiblioteca}
          onBorrar={borrarDeBiblioteca} onNuevo={nuevoProyecto} onEjemplo={cargarEjemplo}
          onNuevaGrada={nuevaGrada} onEjemploGrada={cargarEjemploGrada}
          onNuevoMontaje={nuevoMontaje} onEjemploMontaje={cargarEjemploMontaje}
          onAbrirArchivo={abrirArchivo} onDescargarArchivo={descargarProyecto}
          cambiosAMano={esConstruccion ? cuentaAMano(params).nuevas : 0} onCongelar={esConstruccion ? () => limpiarLoHechoAMano('congelar') : undefined}
          onVerCambiosAMano={esConstruccion ? irAPiezasAMano : undefined}
          onExportarRespaldo={exportarRespaldo} onImportarRespaldo={importarRespaldoDeArchivo}
          confirmar={confirmar} pedirTexto={pedirTexto}
        />
      )}

      {/* Diálogos propios (v1.19): ¿Borrar?, Guardar como…, cambios sin guardar */}
      {dialogo}
      {ayudaAbierta && <Ayuda primeraVez={!bienvenidaVista} onCerrar={cerrarAyuda} />}
      {dialogoCompartir && (
        <DialogoCompartir links={linksActuales} soloVer={Boolean(nube && !nube.clave)} disponible={nubeDisponible()} sinPlataDelLink={nube?.sinPlata ?? null}
          onCrear={crearLinksNube} onLinkLargo={compartirLink} onCerrar={() => setDialogoCompartir(false)} />
      )}
      {dialogoImprimir && (
        <DialogoImprimir opciones={opcionesImpresion} onCambiar={setOpcionesImpresion} cantidadMedidas={medidasFijas.length}
          esConstruccion={esConstruccion} onImprimir={imprimir} onExcel={exportarExcel} onCerrar={() => setDialogoImprimir(false)} onVer={verHojas} />
      )}

      {/* v1.136: la firmeza cambió de nivel (se va sola a los 9 segundos). */}
      {avisoFirmeza && (
        <div className={`aviso aviso-firmeza ${avisoFirmeza.empeora ? 'aviso-error' : 'aviso-ok'} no-print`} role="status">
          {avisoFirmeza.cambios.map((c) => <div key={c.texto}>{c.texto}</div>)}
          <button onClick={() => setAvisoFirmeza(null)} aria-label="Cerrar aviso de firmeza">✕</button>
        </div>
      )}
      {aviso && (
        <div className={`aviso aviso-${aviso.tipo} no-print`} role={aviso.tipo === 'error' ? 'alert' : 'status'}>
          {aviso.texto}
          {aviso.accion && <button type="button" className="btn-mini boton-accion-aviso" onClick={() => aviso.accion.hacer()}>{aviso.accion.texto}</button>}
          <button onClick={() => setAviso(null)} aria-label="Cerrar aviso">✕</button>
        </div>
      )}

      <main className={`layout${ver3D ? '' : ' sin-visor'} movil-${vistaMovil}`} style={{ '--ancho-panel': `${anchoPanel}px` }}>
        <div className="columna-visor">
          {/* v1.129: la vista previa de un refuerzo (sus piezas nuevas, en fantasma), con Aplicar o Salir. */}
          {vistaPrevia && (
            <div className="cartel-vista-previa no-print" role="status">
              <span>👁 Vista previa: <strong>{vistaPrevia.texto}</strong> · {vistaPrevia.piezas.length} pieza{vistaPrevia.piezas.length === 1 ? '' : 's'} nueva{vistaPrevia.piezas.length === 1 ? '' : 's'} (en rosa transparente)</span>
              <button type="button" className="btn-mini" onClick={() => { cambiarVarios(vistaPrevia.cambios); setVistaPrevia(null); }}>Aplicar</button>
              <button type="button" className="btn-mini" onClick={() => setVistaPrevia(null)}>Salir</button>
            </div>
          )}
          <LoftCanvas params={paramsObra} estructura={vistaPrevia ? { ...estructura, vistaPrevia: vistaPrevia.piezas } : estructura} codigosCorte={codigosCorte} aberturas={aberturasObra} paneles={paneles}
            colores={colores} catalogo={catalogoResuelto} unidad={unidad}
            opacidades={opacidades} onCambiarOpacidad={cambiarOpacidad} capturaRef={capturaRef} onMedidasFijas={setMedidasFijas}
            onCambiarColor={cambiarColor} onEliminarPieza={eliminarPieza} onEditarPieza={editarPieza} onElegir={elegirDesde3D}
            onMoverMueble={moverMuebleDesde3D} onGirarMueble={girarMuebleDesde3D}
            onActualizarAbertura={actualizarAbertura} onQuitarAbertura={quitarAbertura} onMoverAbertura={moverAberturaDesde3D}
            onPegarAbertura={pegarAbertura} onDuplicarPieza={duplicarPiezaElegida} onMarcarAvance={marcarAvance} onMedidaReal={ponerMedidaReal}
            empalmes={empalmesDePiezas} onCruces={cambiarCruces} onSostenes={cambiarSostenes} onAgregadas={cambiar('piezasAgregadas')} onPerfilVarias={perfilDeVarias} onPerfilNuevoVarias={perfilNuevoDeVarias} onParedesVarias={paredesDeVarias} onMoverPieza={moverPieza} onAlzarPunta={alzarPunta} onAlzarPuntas={alzarPuntas} onEliminarVarias={eliminarVarias} onDeCostado={deCostadoVarias} onMoverVarias={moverVarias} perfilesDeTrabajo={perfilesDeTrabajo}
            resaltado={resaltado} cartelResaltado={cartelResaltado} piezaPedida={piezaPedida}
            onIrArmado={() => { setVistaMovil('datos'); setPestanaGuardada('obra'); setSubObra('armado'); setFoco(null); }}
            avanceObra={params.avanceObra ?? {}} onMarcarObra={marcarObra}
            asoman={asomanRevestimiento} onColocarAsoman={(avisos) => { const r = colocarEntrePerfiles(avisos, params.piezasEditadas, params.piezasAgregadas, EDICION_VACIA);
              return cambiarVarios([['piezasEditadas', r.piezasEditadas], ['piezasAgregadas', r.piezasAgregadas]]); }}
            onNivelar={nivelarPiezas} onAlinearElegidas={alinearElegidas} onPegarPunta={pegarPuntaSuelta} onPegarVarias={pegarVariasSueltas} onFijarJabalcones={jabalconesDeLaApp > 0 ? fijarLosJabalcones : null} onRestaurarPiezas={restaurarPiezas}
            onJabalconDosPuntos={(a, b, eleccion = {}) => { // v1.144: jabalcón por dos puntos, de cara a cara y cortado en ángulo
              // v1.191: cualquier pieza (eleccion: tipo, grupos, abertura, perfil o perfilNuevo), ver componentes/PiezaNueva.jsx
              const tipo = eleccion.tipo ?? 'jabalcon';
              const perfil = eleccion.perfilNuevo ? perfilDeLaLista(eleccion.perfilNuevo) : eleccion.perfil ?? null;
              // La pared de la pieza: la elegida o, si no, la del primer toque (para dejarla en su plano). El jabalcón no:
              // va de punto a punto como siempre.
              const ladoElegido = (eleccion.grupos ?? []).find((g) => LADOS.includes(g)) ?? a.pieza?.grupos?.find((g) => LADOS.includes(g));
              const geoPared = ladoElegido && !['jabalcon', 'diagonal'].includes(tipo) && (eleccion.parte ?? 'pared') !== 'techo' ? geometriaLados(paramsObra)[ladoElegido] : null;
              const nueva = piezaEntrePuntos(a, b, params.piezasAgregadas, estructura.paredes,
                (p, w) => piezasEnLaPared([{ desde: p.desde, hasta: p.hasta }], w).length > 0, catalogoConPerfil(perfil, eleccion.perfilNuevo),
                { tipo, insumo: INSUMO_DE_TIPO[tipo] ?? 'jabalcon', grupos: eleccion.grupos ?? null, abertura: eleccion.abertura ?? null, perfil,
                  planoPared: geoPared && ['pared', 'contramarco'].includes(eleccion.parte) ? { p1: geoPared.p1, direccion: geoPared.direccion } : null });
              const nombre = (NOMBRE_TIPO_PIEZA[tipo] ?? 'pieza').toLowerCase();
              if (!nueva) { setAviso({ tipo: 'error', texto: `Esos dos puntos no dan una ${nombre} (muy cerca o en la misma línea): probá de nuevo.` }); return null; }
              // El perfil elegido, como "elegido a mano" en la pieza (así manda también sobre el perfil de su pared).
              const editadas = perfil ? { ...params.piezasEditadas, [nueva.id]: { ...EDICION_VACIA, perfilLista: perfil } } : params.piezasEditadas;
              const error = cambiarVarios([['piezasAgregadas', [...params.piezasAgregadas, nueva]], ['piezasEditadas', editadas]]);
              if (error) { setAviso({ tipo: 'error', texto: `No se pudo agregar la ${nombre}: ${error}` }); return null; }
              return nueva.id; }}
            onVanoDeAlLado={(original, nueva) => { // v1.140: la misma horizontal del otro lado de la columna
              // Con el mismo caño que la original (si se le cambió a mano, también).
              const ed = params.piezasEditadas[original.id] ?? params.piezasEditadas[original.id.split('~')[0]];
              const perfil = ed && (ed.perfil || ed.perfilLista) ? { [nueva.id]: { ...EDICION_VACIA, perfil: ed.perfil ?? null, perfilLista: ed.perfilLista ?? null } } : {};
              const error = cambiarVarios([['piezasAgregadas', [...params.piezasAgregadas, nueva]], ['piezasEditadas', { ...params.piezasEditadas, ...perfil }]]);
              return error ? null : nueva.id; }}
            onContramarco={(op) => { // v1.136: el contramarco de una abertura como piezas agregadas
              const nuevas = contramarcoAMano(op, paramsObra, catalogo, params.piezasAgregadas, piezasDeLaEstructura);
              const error = cambiar('piezasAgregadas')([...params.piezasAgregadas, ...nuevas]);
              return error ? [] : nuevas.map((p) => p.id); }}
            onJabalconColumna={(o, si) => { // v1.135: poner / sacar un jabalcón en una columna cualquiera
              const elegido = { x: o.x, z: o.z, y: o.y, eje: o.eje, lugar: o.lugar, hacia: o.hacia };
              const otros = (params.jabalconesColumna ?? []).filter((j) => claveJabalconColumna(j) !== o.clave);
              if (si) return cambiar('jabalconesColumna')([...otros, elegido]);
              // v1.137 (Leandro: "yo debo poder seleccionar qué tiene jabalcón y qué no"): destildar uno que puso la app
              // (de las uniones o de la lista de la pared) lo elimina (vuelve tildándolo o en Piezas a mano); uno agregado
              // a mano se borra; uno puesto acá se saca de la lista.
              const id = o.ocupadoPor;
              if (!id || id.startsWith('jabc:')) return cambiar('jabalconesColumna')(otros);
              if (id.startsWith(PREFIJO_AGREGADA)) return cambiar('piezasAgregadas')(params.piezasAgregadas.filter((p) => p.id !== id));
              return cambiar('piezasEliminadas')([...new Set([...params.piezasEliminadas, id])]); }}
            onSobreFaja={(ids, si) => { const ya = new Set(params.jabalconesSobreFaja ?? []); ids.forEach((id) => (si ? ya.add(id) : ya.delete(id)));
              return cambiar('jabalconesSobreFaja')([...ya]); }}
            onSoltarResaltado={resaltadoFijo ? () => { setResaltadoFijo(null); setResaltadoMouse(null); } : null}
            pedidoVerTerreno={pedidoVerTerreno} onCambiarParam={(ruta, valor) => cambiar(ruta)(valor)}
            probarEscalera={(cambios) => generarEstructura({ ...paramsObra, escalera: { ...paramsObra.escalera, ...cambios } }, aberturasObra, catalogo).escalera?.resumen ?? null}
            medioBorde={medidaVista({ tipo: 'marco-piso' }, catalogoResuelto) / 2} onCambiarInsumo={cambiarInsumo}
            onTiraElegida={setTiraElegida} onPuntas={cambiarPuntaAgregada} tiraPedida={tiraPedida} />
        </div>

        {/* v1.62: arrastrando este borde se cambia el ancho del 3D y del panel (en la compu). */}
        <div className={`divisor-visor no-print${arrastrandoDivisor ? ' arrastrando' : ''}`} role="separator" aria-orientation="vertical"
          aria-label="Ancho del 3D y del panel (arrastrá; doble clic vuelve al de fábrica)" tabIndex={0}
          aria-valuenow={anchoPanel} aria-valuemin={ANCHO_PANEL_MINIMO} aria-valuemax={ANCHO_PANEL_MAXIMO}
          title="Arrastrá para cambiar el ancho · doble clic: de fábrica"
          onPointerDown={empezarArrastreDivisor} onPointerMove={arrastrarDivisor} onPointerUp={soltarDivisor} onPointerCancel={soltarDivisor}
          onDoubleClick={() => setAnchoPanel(ANCHO_PANEL_INICIAL)}
          onKeyDown={(ev) => { const paso = ev.key === 'ArrowLeft' ? 20 : ev.key === 'ArrowRight' ? -20 : 0; if (paso) { ev.preventDefault(); setAnchoPanel(limitarAnchoPanel(anchoPanel + paso)); } }} />
        <div className="columna-panel">
          {/* Pestañas (v1.18): una sección a la vez. En el celular la barra va fija abajo, con "3D". */}
          <BarraPestanas pestanas={pestanas} activa={vistaMovil === '3d' ? '3d' : pestanaActiva} onElegir={elegirPestana} />
          {/* v1.106 (Leandro: "la firmeza y el avance de obra deberían verse permanentemente en un rincón"). */}
          {esConstruccion && (
            <IndicadorObra avance={avanceDeLaEstructura} rigidez={rigidez} rigidezHoy={rigidezHoy} rigidezPaneles={rigidezPaneles} conPaneles={LADOS.some((l) => params.paredes?.[l]?.panel)} refuerzosSueltos={refuerzosSueltos}
              detallePaneles={(() => { const c = completarPaneles(params.panelesAtornillados); return `además, los paneles con sus tornillos: ${c.tipoChapa === 'sandwich' ? 'panel sándwich' : `chapa simple en ${c.donde === 'valle' ? 'el valle' : 'la cresta'}`}, ${String(c.tornillosPorMetro).replace('.', ',')} por m en cada perfil, ${c.costura ? 'con' : 'sin'} costura (Paredes → firmeza → Paneles atornillados)`; })()}
              calcularSugerencias={calcularSugerencias} onAplicar={(cambios) => { setVistaPrevia(null); cambiarVarios(cambios); }} nombreDe={(l) => nombreDePared(l, params)}
              onVer={(cambios, texto) => {
                // Las piezas que sumaría ese refuerzo: la obra con el cambio, menos las que ya están.
                const variante = cambios.reduce((acc, [ruta, valor]) => conValor(acc, ruta, valor), paramsObra);
                const ya = new Set(piezasDeLaEstructura.map((p) => p.id));
                const conCambio = listarPiezas(generarEstructura(variante, aberturasObra, catalogo));
                setVistaPrevia({ texto, cambios, piezas: conCambio.filter((p) => !ya.has(p.id)) });
                if (window.matchMedia?.('(max-width: 1000px)').matches) setVistaMovil('3d');
              }}
              onIrAvance={() => { setVistaMovil('datos'); setPestanaGuardada('obra'); setSubObra('armado'); setFoco(null); }}
              onIrFirmeza={() => { setVistaMovil('datos'); setPestanaGuardada('paredes'); setSubParedes('paredes'); setFoco(null); window.scrollTo?.({ top: 0 }); }}
              asoman={asomanRevestimiento} describir={(p) => describirPieza(p, params)} sinSoldar={sinSoldar} noCierran={noCierran}
              repetidos={repetidos} onSacarRepetidos={sacarRepetidos}
              onColocar={(avisos) => { const r = colocarEntrePerfiles(avisos, params.piezasEditadas, params.piezasAgregadas, EDICION_VACIA);
                return cambiarVarios([['piezasEditadas', r.piezasEditadas], ['piezasAgregadas', r.piezasAgregadas]]); }}
              onVerPiezas={(ids, nombre) => { setResaltadoFijo({ tipo: 'pieza', id: ids, nombre }); if (ids.length === 1) setPiezaPedida({ id: ids[0], vez: Date.now() });
                if (window.matchMedia?.('(max-width: 1000px)').matches) setVistaMovil('3d'); }} />
          )}

          <section id="pestana-estructura" role="tabpanel" aria-labelledby="boton-estructura"
            className={`pestana${pestanaActiva === 'estructura' ? '' : ' oculta'}`}>
          {/* GRADA (proyecto propio): solo su tarjeta, las piezas y el presupuesto. */}
          {esGrada && (
            <PanelGrada params={params} resumen={estructura.grada.resumen} unidad={unidad} cambiar={cambiar}
              catalogo={catalogoConPrecios} onCambiarInsumo={cambiarInsumo} />
          )}
          {/* MONTAJE INDUSTRIAL: componentes (mesas, tanques). */}
          {esMontaje && (
            <PanelMontaje params={params} resumenes={estructura.montaje.resumenes} unidad={unidad} cambiar={cambiar} />
          )}

          {/* CONSTRUCCIÓN: planta, pisos, escalera, techo y fundación; cada una en su sub-pestaña (v1.73). */}
          {esConstruccion && <BarraSubPestanas grupo="estructura" opciones={opcionesEstructura} activa={subEstructura} onElegir={setSubEstructura} />}
          {esConstruccion && (<>
          {/* PLANTA */}
          <PanelSub grupo="estructura" activa={subEstructuraVista} clave="planta">
          <Tarjeta id="planta" titulo="Planta y altura">
            {/* v1.144 (Leandro: "cuando cambio Largo (lados A y C) se agregan jabalcones"). */}
            {jabalconesDeLaApp > 0 && (
              <p className="aviso aviso-jabalcones-app">⚠ Hay {jabalconesDeLaApp} jabalcones y diagonales que arma la app (se llaman por su lugar): si cambiás
                estas medidas se corren, y los que sacaste o editaste vuelven como nuevos.{' '}
                <button type="button" className="btn-mini" onClick={fijarLosJabalcones}
                  title="Pasan a ser piezas tuyas, tal como están ahora (con sus cortes, su caño y si están puestos): no cambian más al tocar medidas">
                  📌 Fijarlos como están</button></p>
            )}
            <div className="grid-params">
              {medida('largo', 'Largo (lados A y C)')}
              {medida('ancho', 'Ancho (lados B y D)')}
              {/* v1.95 (Leandro: "poner el alto de las paredes manualmente, al igual que la inclinación del techo"): los dos
                  altos medidos en obra; la pendiente sale sola. Cambiar uno deja el otro como estaba. */}
              <CampoNumero etiqueta="Altura (lado bajo)" unidad={unidad} valor={params.altura}
                onCambio={(v) => {
                  const p = pendienteParaAltos(v, alturaMaxima(params), params);
                  if (p === null) return 'No puede ser más alta que el lado alto';
                  return cambiarVarios([['altura', v], ['pendienteTecho', p]]);
                }} />
              <CampoNumero etiqueta="Altura (lado alto)" unidad={unidad} valor={Math.round(alturaMaxima(params) * 1000) / 1000}
                onCambio={(v) => {
                  const p = pendienteParaAltos(params.altura, v, params);
                  if (p === null) return 'Igual o más alta que el lado bajo (hasta 60 % de pendiente)';
                  return cambiar('pendienteTecho')(p);
                }} />
              {medida('elevacion', 'Elevación s/ terreno')}
              <SelectorLado etiqueta="¿Qué lado es el frente?" valor={params.ladoFrente} params={params}
                onCambio={cambiar('ladoFrente')} ocultarFrente />
              {/* v1.36: una medida que ordena columnas, vigas de techo, tirantes y pilotines. */}
              {opcional('ejes.modulo', 'Modulación única', 'Cada', 1.25)}
            </div>
            <MedidasQueNoCierran lista={noCierran} avance={params.avancePiezas ?? {}} onMover={moverPieza}
              onVer={(id) => { setResaltadoFijo({ tipo: 'pieza', id: [id], nombre: id }); setPiezaPedida({ id, vez: Date.now() }); }} />
            <p className="nota">Techo: pendiente {String(params.pendienteTecho).replace('.', ',')} % ({gradosDePendiente(params.pendienteTecho).toFixed(1).replace('.', ',')}°),
              cae hacia {nombreDePared(params.caidaTecho, params).toLowerCase()}. Para cambiar hacia dónde cae, en Techo.</p>
            {params.ejes?.modulo > 0 && (
              <NotaPlegable>
                Grilla cada {params.ejes.modulo.toFixed(2)} m desde la esquina: las columnas van en sus líneas (manda sobre la
                separación de columnas de cada pared), las vigas de techo y los tirantes también (y entre dos líneas se reparten
                parejos a no más de su separación). Los pilotines se eligen en Fundación.
              </NotaPlegable>
            )}
          </Tarjeta>
          </PanelSub>


          {/* PISOS */}
          <PanelSub grupo="estructura" activa={subEstructuraVista} clave="pisos">
          <Tarjeta id="pisos" titulo="Pisos" resaltar={{ tipo: 'grupo', id: ['piso', 'piso2'], nombre: 'Pisos' }}>
            <h3 className="subtitulo">Planta baja</h3>
            <div className="grid-params">
              {separacion('separacionPiso', 'Sep. estructura de piso', 'Tirantes de piso', ['tirante', 'tirantes'])}
              {separacion('separacionTransversalesPiso', 'Transversales cada', 'Filas de transversales', ['fila de transversales', 'filas de transversales'], { casilla: 'Lleva transversales', valorPorDefecto: 1.5 })}
            </div>
            {/* v1.183.7 (Leandro: "en el piso de abajo también tengo que poder nivelar todos al ras de los bordes"). */}
            <NivelarPlantaBaja params={paramsObra} aberturas={aberturasObra} catalogo={catalogo} cambiarVarios={cambiarVarios} />
            {/* v1.68: cómo se arma este piso (qué queda entero, a qué altura, borde y tirantes): solo acá, por piso. */}
            <ArmadoPiso nivel="piso" uniones={params.uniones} transversales={estructura.piso.transversales.length > 0} cambiar={cambiar} onAlRas={ponerAlRas} />
            {/* v1.42.1: tirantes de hierro o de madera (sobre las transversales de perfil C) y cubierta. */}
            <div className="grid-params">
              <CampoSelect etiqueta="Tirantes" valor={params.tirantesPiso ?? 'hierro'}
                opciones={[['hierro', 'De hierro (perfil)'], ['madera', 'De madera']]} onCambio={(v) => cambiarTirantes('', v)} />
              <CampoSelect etiqueta="Cubierta" valor={params.cubiertaPiso ?? 'osb'}
                opciones={CUBIERTAS_PISO} onCambio={cambiar('cubiertaPiso')} />
              {/* v1.127 (Leandro: "las placas van a ser de fenólico, el mm lo elijo desde la app"). */}
              {params.cubiertaPiso === 'fenolico' && (
                <CampoNumero etiqueta="Espesor del fenólico" sufijo="mm" decimales={0} valor={params.espesorFenolicoPiso ?? 18}
                  onCambio={(v) => { if (!(v >= 4 && v <= 40)) return 'De 4 a 40 mm'; cambiar('espesorFenolicoPiso')(v); return null; }} />
              )}
              {/* v1.79: el % de recortes de OSB y machimbre (antes fijo en 10 %); vale para los dos pisos. */}
              <CampoNumero etiqueta="Recortes de placas (los 2 pisos)" sufijo="%" decimales={0} valor={params.desperdicioPlacas ?? 10}
                onCambio={(v) => { if (v < 0 || v > 50) return 'Entre 0 y 50 %'; cambiar('desperdicioPlacas')(v); return null; }} />
            </div>
            {/* v1.28: borde e interior con perfiles propios (y cada sentido el suyo). */}
            {/* v1.83: una fila por parte con un botón por perfil de trabajo (80×80, 80×40). */}
            {perfilesDeLasPartes([
              { id: INSUMO.BORDE_PISO, nombre: 'Borde', ayuda: 'el contorno del piso' },
              ...(params.tirantesPiso !== 'madera' ? [{ id: INSUMO.PISO, nombre: 'Tirantes', ayuda: 'los del interior' }] : []),
              ...(params.separacionTransversalesPiso > 0 || cantidadDe(params, 'separacionTransversalesPiso') > 0
                ? [{ id: INSUMO.TRANSVERSAL_PISO, nombre: 'Transversales', ayuda: 'cruzan los tirantes' }] : []),
            ], 'Qué perfil lleva cada parte del piso')}
            <h3 className="subtitulo">Piso 2 (entrepiso)</h3>
            <div className="grid-params">
              {opcional('anchoEntrepiso', 'Lleva entrepiso', 'Profundidad', 3)}
              {params.anchoEntrepiso > 0 && (
                <SelectorLado etiqueta="Apoyado en" valor={params.ladoEntrepiso} params={params}
                  onCambio={cambiar('ladoEntrepiso')} />
              )}
              {/* v1.184.3 (auditoría, punto 8): cada altura del piso 2 dice desde dónde hasta dónde mide. */}
              {params.anchoEntrepiso > 0 && medida('alturaPiso2', 'Altura del piso 2 (eje del borde de abajo al eje del borde del piso 2)')}
              {params.anchoEntrepiso > 0 && opcional('largoEntrepiso', 'Parcial (no toda la pared)', 'Largo',
                Math.max(1, Math.round(lados[params.ladoEntrepiso].largo / 2)))}
              {params.anchoEntrepiso > 0 && params.largoEntrepiso > 0 && (
                <CampoSelect etiqueta="Medir desde" valor={params.referenciaEntrepiso}
                  opciones={[['izquierda', 'Esquina izquierda'], ['derecha', 'Esquina derecha']]}
                  onCambio={cambiar('referenciaEntrepiso')} />
              )}
              {params.anchoEntrepiso > 0 && params.largoEntrepiso > 0 && medida('distanciaEntrepiso', 'Dist. a esquina')}
              {params.anchoEntrepiso > 0 && separacion('separacionColumnasEntrepiso', 'Columnas cada', 'Columnas por borde (con las puntas)', ['columna', 'columnas'], { casilla: 'Columnas intermedias (borde libre y fila del medio)', valorPorDefecto: 2.5 })}
              {params.anchoEntrepiso > 0 && separacion('separacionPiso2', 'Sep. estructura de piso 2', 'Tirantes de piso 2', ['tirante', 'tirantes'])}
              {params.anchoEntrepiso > 0 && separacion('separacionTransversalesPiso2', 'Transversales cada', 'Filas de transversales', ['fila de transversales', 'filas de transversales'], { casilla: 'Lleva transversales', valorPorDefecto: 1.5 })}
            </div>
            {/* v1.183.6 (Leandro: "la cara de arriba a 2385 mm de la cara superior del piso de planta baja, y nivelar el piso 2"). */}
            {params.anchoEntrepiso > 0 && <NivelarPiso2 params={paramsObra} aberturas={aberturasObra} catalogo={catalogo} piezas={piezasDeLaEstructura} cambiarVarios={cambiarVarios} />}
            {params.anchoEntrepiso > 0 && (
              <div className="casillas-entrepiso">
                {/* v1.28: columnas del entrepiso. */}
                <label className="casilla-opcional">
                  <input type="checkbox" checked={params.filaColumnasEntrepiso === true}
                    onChange={(ev) => cambiar('filaColumnasEntrepiso')(ev.target.checked)} />
                  Fila de columnas en el medio, con viga de apoyo (aunque no haya borde libre)
                </label>
                <label className="casilla-opcional">
                  <input type="checkbox" checked={params.columnasEntrepisoHastaPiso2 === true}
                    onChange={(ev) => cambiar('columnasEntrepisoHastaPiso2')(ev.target.checked)} />
                  Las columnas del entrepiso terminan en el piso 2 (si no, suben hasta el techo)
                </label>
              </div>
            )}
            {/* v1.165 (Leandro: "el piso del segundo piso me quedó de madera con tirantes y será igual que el de abajo"). */}
            {params.anchoEntrepiso > 0 && piso2Igual.distintos > 0 && (
              <p className="nota piso2-igual">El piso 2 hoy no es como el de abajo ({params.tirantesPiso2 === 'madera' ? 'tirantes de madera' : 'tirantes de hierro'}
                {' '}cada {String(params.separacionPiso2).replace('.', ',')} m; abajo: {params.tirantesPiso === 'madera' ? 'madera' : 'hierro'} cada {String(params.separacionPiso).replace('.', ',')} m).{' '}
                <button type="button" className="btn-mini" onClick={igualarPiso2}
                  title="Tirantes, separaciones, cubierta, cómo se arma (Uniones) y el perfil: lo mismo que la planta baja">
                  Igual que la planta baja ({piso2Igual.distintos} cambio{piso2Igual.distintos === 1 ? '' : 's'})</button></p>
            )}
            {params.anchoEntrepiso > 0 && (
              <div className="grid-params">
                {/* v1.42.1: el altillo con perfiles C y tirantes de madera con machimbre clavado. */}
                <CampoSelect etiqueta="Tirantes del piso 2" valor={params.tirantesPiso2 ?? 'hierro'}
                  opciones={[['hierro', 'De hierro (perfil)'], ['madera', 'De madera']]} onCambio={(v) => cambiarTirantes('2', v)} />
                <CampoSelect etiqueta="Cubierta del piso 2" valor={params.cubiertaPiso2 ?? 'osb'}
                  opciones={CUBIERTAS_PISO} onCambio={cambiar('cubiertaPiso2')} />
                {params.cubiertaPiso2 === 'fenolico' && (
                  <CampoNumero etiqueta="Espesor del fenólico (piso 2)" sufijo="mm" decimales={0} valor={params.espesorFenolicoPiso2 ?? 18}
                    onCambio={(v) => { if (!(v >= 4 && v <= 40)) return 'De 4 a 40 mm'; cambiar('espesorFenolicoPiso2')(v); return null; }} />
                )}
              </div>
            )}
            {/* v1.68: el piso 2 se arma aparte de la planta baja (v1.43.1), con las mismas preguntas. */}
            {params.anchoEntrepiso > 0 && (
              <ArmadoPiso nivel="piso2" uniones={params.uniones} transversales={(estructura.piso2?.transversales.length ?? 0) > 0} cambiar={cambiar} onAlRas={ponerAlRas} />
            )}
            {(params.tirantesPiso === 'madera' || (params.anchoEntrepiso > 0 && params.tirantesPiso2 === 'madera')) && (
              <NotaPlegable>Con tirantes de madera, la estructura de perfil C son las transversales y el borde, y los tirantes
                van apoyados arriba (se elige solo al pasar a madera; se puede cambiar). La madera va al presupuesto por metro
                (Materiales → Tirantes de madera).</NotaPlegable>
            )}
            {params.anchoEntrepiso > 0 && (
              perfilesDeLasPartes([
                { id: INSUMO.COLUMNA_ENTREPISO, nombre: 'Columnas del entrepiso' },
                { id: INSUMO.BORDE_PISO_2, nombre: 'Borde del piso 2' },
                ...(params.tirantesPiso2 !== 'madera' ? [{ id: INSUMO.PISO_2, nombre: 'Tirantes del piso 2', ayuda: 'los del interior' }] : []),
                ...(params.separacionTransversalesPiso2 > 0 || cantidadDe(params, 'separacionTransversalesPiso2') > 0
                  ? [{ id: INSUMO.TRANSVERSAL_PISO_2, nombre: 'Transversales del piso 2' }] : []),
                { id: INSUMO.VIGA_CIERRE, nombre: 'Vigas de cierre y de apoyo', ayuda: 'el borde libre del entrepiso' },
              ], 'Qué perfil lleva cada parte del piso 2')
            )}
            <NotaPlegable>
              Entrepiso parcial: poné el largo y desde qué esquina arranca (vista desde afuera, como las
              aberturas). Los bordes que no tocan una pared llevan <strong>viga de cierre</strong>, con su
              propio renglón en el presupuesto para elegir el perfil.
              La estructura de cada piso cruza la luz más corta. Las transversales unen la estructura para que
              no arquee; su separación la define el herrero según el panel.
            </NotaPlegable>
                      {/* v1.125 (Leandro: "los refuerzos donde va a haber más peso: heladera, copero, lavarropas; segundo piso, cama"). */}
            <PanelCargasPiso cargas={cargasPiso} onVerPiezas={(ids, nombre) => { setResaltadoFijo({ tipo: 'pieza', id: ids, nombre });
              if (window.matchMedia?.('(max-width: 1000px)').matches) setVistaMovil('3d'); }} />
          </Tarjeta>
          </PanelSub>

          {/* ESCALERA */}
          <PanelSub grupo="estructura" activa={subEstructuraVista} clave="escalera">
          {/* v1.186 (Leandro: "quiero poner cómo está realmente la zanca, la alzada y la pisada; que la app calcule los escalones"). */}
          <Tarjeta id="escalera-en-obra" titulo="Escalera como está en obra">
            <EscaleraEnObra escalera={params.escalera} pisos={paramsObra.pisosTerminados} base={baseEnObra}
              cambiarEscalera={(cambios) => cambiar('escalera')({ ...params.escalera, ...cambios })} />
          </Tarjeta>
          <PanelEscalera params={params} resumen={estructura.escalera?.resumen} unidad={unidad}
            escalera={estructura.escalera} entrepiso={estructura.entrepiso} zancas={zancasDeLaEscalera} onRearmar={rearmarEscalera} piezasEscalera={piezasDeLaEscalera} medioColumna={medidaVista({ tipo: 'columna' }, catalogoResuelto) / 2} medioBorde={medidaVista({ tipo: 'marco-piso' }, catalogoResuelto) / 2}
            cambiar={cambiar} cambiarEscalera={(cambios) => cambiar('escalera')({ ...params.escalera, ...cambios })}
            probarEscalera={(cambios) => generarEstructura({ ...paramsObra, escalera: { ...paramsObra.escalera, ...cambios } }, aberturasObra, catalogo).escalera?.resumen ?? null} />
          </PanelSub>

          {/* TECHO */}
          <PanelSub grupo="estructura" activa={subEstructuraVista} clave="techo">
          <Tarjeta id="techo" titulo="Techo a una agua" resaltar={{ tipo: 'grupo', id: 'techo', nombre: 'Techo' }}>
            {/* v1.130 (Leandro: "dice que tengo 5 correas, pero muestra las 3 internas; faltan la del 0 y la última"): las piezas
                del techo que sacaste a mano siguen contando en la cantidad; acá se ven y se vuelven a poner. */}
            {(() => {
              // v1.185 (Leandro: "debo tener la opción de eliminar definitivamente"): las que elimina para siempre dejan de
              // aparecer acá (siguen sin dibujarse ni comprarse) y se pueden recuperar desde "Eliminadas para siempre".
              const descartadas = params.piezasDescartadas ?? [];
              const delTecho = (estructura.eliminadasEncontradas ?? []).filter((p) => p.grupos?.includes('techo'));
              const sacadas = delTecho.filter((p) => !descartadas.includes(p.id));
              const yaDescartadas = delTecho.filter((p) => descartadas.includes(p.id));
              const descartar = (lista) => cambiar('piezasDescartadas')([...new Set([...descartadas, ...lista])]);
              const recuperar = (lista) => cambiar('piezasDescartadas')(descartadas.filter((id) => !lista.includes(id)));
              if (!sacadas.length && !yaDescartadas.length) return null;
              if (!sacadas.length) {
                return (
                  <details className="descartadas-techo">
                    <summary>Eliminadas para siempre del techo: {yaDescartadas.length}</summary>
                    <button type="button" className="btn-mini" onClick={() => recuperar(yaDescartadas.map((p) => p.id))}>Recuperarlas (vuelven al aviso de sacadas)</button>
                  </details>
                );
              }
              const ids = sacadas.map((p) => p.id);
              // v1.182.1 (Leandro: "si las vuelvo a poner me duplica las soleras superiores de los bordes"): de a una, y
              // diciendo si cae sobre otra pieza (una solera de pared): esas no hace falta volver a ponerlas.
              const conQue = sacadas.map((p) => ({ p, coincide: piezaQueCoincide(p, piezasDeLaEstructura) }));
              const sinDuplicar = conQue.filter((x) => !x.coincide?.duplica).map((x) => x.p.id);
              const poner = (lista) => cambiar('piezasEliminadas')((params.piezasEliminadas ?? []).filter((id) => !lista.includes(id)));
              const nombreDe = (p) => { const partes = describirPieza(p, params).split(' · '); return `${partes[0]} de ${partes[partes.length - 1]}`; };
              const cm = (v) => Math.round(Math.abs(v) * 100);
              return (
                <div className="aviso-huerfanas" role="status">
                  <p>⚠ <strong>Sacaste a mano {sacadas.length} pieza{sacadas.length > 1 ? 's' : ''} del techo</strong> (siguen contando en las
                    cantidades de acá abajo, pero no se dibujan ni se compran):</p>
                  <ul className="sacadas-techo">
                    {conQue.map(({ p, coincide }) => (
                      <li key={p.id}>{nombreDe(p)}
                        {coincide && <small className={coincide.duplica ? 'error' : 'detalle'}>{coincide.duplica
                          ? (coincide.apilada ? ` · iría encima de ${nombreDe(coincide.otra).toLowerCase()}, que ya hace de borde: no hace falta`
                            : ` · cae sobre ${nombreDe(coincide.otra).toLowerCase()}: no hace falta (sería un caño doble)`)
                          : ` · iría ${cm(coincide.dy)} cm ${coincide.dy > 0 ? 'arriba' : 'abajo'} de ${nombreDe(coincide.otra).toLowerCase()}`}</small>}
                        {params.piezasEditadas?.[p.id] && <small className="detalle"> · la habías corrido a mano: vuelve corrida</small>}
                        {' '}<button type="button" className="btn-mini" onClick={() => setResaltadoFijo({ tipo: 'pieza', id: [p.id], nombre: nombreDe(p) })}>ver</button>
                        {!coincide?.duplica && <> <button type="button" className="btn-mini" onClick={() => poner([p.id])}>Volver a ponerla</button></>}
                        {/* v1.186.3 (Leandro: "al final del alero pondría la 5ta correa"): la del alero había quedado corrida 50 cm. */}
                        {!coincide?.duplica && params.piezasEditadas?.[p.id] && <> <button type="button" className="btn-mini"
                          onClick={() => { const { [p.id]: _e, ...resto } = params.piezasEditadas; // eslint-disable-line no-unused-vars
                            cambiarVarios([['piezasEliminadas', (params.piezasEliminadas ?? []).filter((id) => id !== p.id)], ['piezasEditadas', resto]]); }}>
                          Ponerla en su lugar (sin lo corrido)</button></>}
                        {' '}<button type="button" className="btn-mini btn-eliminar-siempre" onClick={() => descartar([p.id])}
                          title="Deja de aparecer en este aviso. No se dibuja ni se compra. Se puede recuperar.">Eliminar definitivamente</button></li>
                    ))}
                  </ul>
                  <div className="pie-acciones">
                    <button type="button" className="btn-mini" onClick={() => setResaltadoFijo({ tipo: 'pieza', id: ids, nombre: 'Sacadas del techo' })}>ver dónde iban</button>
                    {sinDuplicar.length > 0 && <button type="button" className="btn-sec" onClick={() => poner(sinDuplicar)}>
                      Volver a poner las {sinDuplicar.length} que no duplican</button>}
                    <button type="button" className="btn-mini btn-eliminar-siempre" onClick={() => descartar(ids)}>Eliminar definitivamente {sacadas.length > 1 ? `las ${sacadas.length}` : 'la pieza'}</button>
                  </div>
                  {yaDescartadas.length > 0 && <p className="detalle"><small>Además eliminaste para siempre {yaDescartadas.length}.</small>
                    {' '}<button type="button" className="btn-mini" onClick={() => recuperar(yaDescartadas.map((p) => p.id))}>Recuperarlas</button></p>}
                </div>
              );
            })()}
            <div className="grid-params">
              <SelectorLado etiqueta="Cae hacia" valor={params.caidaTecho} params={params}
                onCambio={cambiar('caidaTecho')} />
              <CampoNumero etiqueta={`Pendiente (${gradosDePendiente(params.pendienteTecho).toFixed(1).replace('.', ',')}°)`} sufijo="%" valor={params.pendienteTecho}
                onCambio={cambiar('pendienteTecho')} decimales={2} />
              {separacion('separacionVigasTecho', 'Sep. vigas de techo', 'Vigas de techo', ['viga', 'vigas'])}
              {/* v1.182 (Leandro: "me cuenta un borde de techo"): con borde de techo, las de las puntas SON los bordes. */}
              {!(params.correasTechoA ?? []).length && separacion('separacionCorreasTecho', 'Sep. correas (s/ pendiente)',
                params.techoConBorde ? 'Correas de pared a pared (contando los 2 bordes de techo)' : 'Correas (con las puntas)', ['correa', 'correas'])}
              {/* v1.185 (Leandro: "que las correas empiecen desde la parte más alta hasta la más baja"). */}
              {/* Solo con "Medida" (separación): por cantidad van parejas y no importa desde dónde se cuenta. */}
              {!(params.correasTechoA ?? []).length && !Number.isFinite(params.cantidades?.separacionCorreasTecho) && (
                <CampoSelect etiqueta="Repartir las correas desde" valor={params.correasTechoDesde ?? 'bajo'}
                  opciones={[['bajo', `la pared baja (${nombreDePared(params.caidaTecho, params)}): lo que sobra queda arriba`],
                    ['alto', `la pared alta (${nombreDePared(ladoOpuesto(params.caidaTecho), params)}): lo que sobra queda abajo`]]}
                  onCambio={cambiar('correasTechoDesde')} />
              )}
              {selectorPanel('panelTecho', 'Revestimiento del techo', params.panelTecho)}
              <CampoSelect etiqueta="Se monta (mirando el techo desde el lado bajo)" valor={params.sentidoPanelTecho ?? 'izqDer'} opciones={SENTIDOS}
                onCambio={cambiar('sentidoPanelTecho')} />
            </div>
            {/* v1.180 (Leandro: "distribuir las correas parejas por cantidad o ingresando distancia"). */}
            {/* v1.186.3 (Leandro: "tengo que agregar 3 vigas de techo con dos perfiles C enfrentados, a 1,38 m de las otras"). */}
            {(() => {
              const bajo = geometriaLados(params)[params.caidaTecho];
              const dir = [(bajo.p2[0] - bajo.p1[0]) / bajo.largo, (bajo.p2[1] - bajo.p1[1]) / bajo.largo];
              const sobre = (p) => ((p.desde[0] + p.hasta[0]) / 2 - bajo.p1[0]) * dir[0] + ((p.desde[2] + p.hasta[2]) / 2 - bajo.p1[1]) * dir[1];
              // Las de hoy: vigas de la app (no las extra) y los bordes que van con la pendiente.
              const hoy = piezasDeLaEstructura.filter((p) => (p.tipo === 'viga-techo' && !String(p.id).startsWith('viga-extra'))
                || (['borde-techo', 'solera'].includes(p.tipo) && Math.abs(p.hasta[1] - p.desde[1]) > 0.02)) // los bordes y las soleras de los costados (van con la pendiente)
                .map((p) => ({ d: Number(sobre(p).toFixed(3)), borde: p.tipo !== 'viga-techo' }))
                .filter((v, i, l) => l.findIndex((w) => Math.abs(w.d - v.d) < 0.03) === i).sort((a, b) => a.d - b.d);
              const inicio = nombreDePared(LADOS[(LADOS.indexOf(params.caidaTecho) + 3) % 4], params);
              return <VigasExtraDelTecho config={params.vigasTechoExtra ?? {}} hoy={hoy} largo={bajo.largo}
                inicio={inicio} perfiles={catalogo.filter((c) => c.categoria === 'hierro').map((c) => ({ id: c.id, nombre: nombrePerfil(c) }))}
                onCambiar={cambiar('vigasTechoExtra')} />;
            })()}
            <CorreasDelTecho key={(params.correasTechoA ?? []).join(';')} lista={params.correasTechoA ?? []} actuales={correasDelMedio({ ...params, correasTechoA: [] })}
              largoViga={luzTecho(params) * Math.sqrt(1 + (params.pendienteTecho / 100) ** 2)} onCambiar={cambiar('correasTechoA')} />
            {/* v1.182 (Leandro: "tampoco tiene en cuenta el alero … ¿es seguro?"): dónde apoya el panel y cuánto vuela. */}
            {voladizos && (
              <div className={voladizos.avisos.length ? 'aviso apoyos-techo' : 'nota apoyos-techo'} role="status">
                <small>El panel apoya en {voladizos.apoyos.length} correas y bordes (a {voladizos.apoyos.map((v) => v.toFixed(2).replace('.', ',')).join(' · ')} m
                  sobre la pendiente, desde la pared baja). Vuela {voladizos.voladizoBajo?.toFixed(2).replace('.', ',')} m del lado bajo
                  {estructura.techo?.alero?.bajo > 0 ? ` (con el alero de ${estructura.techo.alero.bajo.toFixed(2).replace('.', ',')} m)` : ''} y
                  {' '}{voladizos.voladizoAlto?.toFixed(2).replace('.', ',')} m del lado alto; la luz más grande entre correas es de {voladizos.luzMayor?.toFixed(2).replace('.', ',')} m.</small>
                {voladizos.avisos.map((a) => <p key={a}>⚠ {a}</p>)}
                {/* v1.182.1 (Leandro: "las medidas son las reales, trabajá y mejorá la seguridad en base a eso"): una correa nueva en
                    el borde del alero, apoyada en lo que la sostiene de verdad (no la sacada, que estaba corrida). */}
                {(() => {
                  const arreglo = correaDelAlero(estructura.techo, piezasDeLaEstructura, catalogoResuelto, idNuevaAgregada(params.piezasAgregadas ?? []),
                    medidaVista({ tipo: 'correa-techo' }, catalogoResuelto) / 2);
                  if (!arreglo) return null;
                  const m2 = (v) => v.toFixed(2).replace('.', ',');
                  return <p><button type="button" className="btn-sec" onClick={() => cambiar('piezasAgregadas')([...(params.piezasAgregadas ?? []), arreglo.agregada])}>
                    ＋ Agregar una correa en el borde del alero</button>{' '}
                    <small>queda volando {m2(arreglo.voladizo)} m{arreglo.luz > LUZ_MAXIMA ? ` · después queda una luz de ${m2(arreglo.luz)} m hasta la próxima: volvé a poner también la de arriba de la pared (en "Sacaste a mano…")` : ''}</small></p>;
                })()}
                {/* v1.182.1 (Leandro: "las medidas son las reales, trabajá la seguridad en base a eso"): correas que no tocan el panel. */}
                {(() => {
                  const bajas = correasQueNoTocanElPanel(piezasDeLaEstructura, catalogoResuelto);
                  if (!bajas.length) return null;
                  const cm = (v) => (Math.round(v * 1000) / 10).toString().replace('.', ',');
                  return <p>⚠ Con las medidas cargadas, {bajas.length === 1 ? 'una correa queda' : `${bajas.length} correas quedan`} hasta {cm(bajas[0].falta)} cm más abajo
                    que la cara de arriba de lo que cruzan (soleras de los costados o vigas). En la obra tienen que ir <strong>apoyadas encima</strong>:
                    si ya están soldadas arriba de las soleras, está bien; si quedaron a esa altura, el panel apoya solo en las soleras y
                    {bajas.length === 1 ? ' esa correa no lo sostiene' : ' esas correas no lo sostienen'} (calzalas {cm(bajas[0].falta)} cm).
                    {' '}<button type="button" className="btn-mini" onClick={() => setResaltadoFijo({ tipo: 'pieza', id: bajas.map((b) => b.pieza.id), nombre: 'Correas que no tocan el panel' })}>ver cuáles</button></p>;
                })()}
                {voladizos.avisos.length > 0 && <small>Orientativo: el viento levanta primero los bordes y el alero. Lo que manda es lo que diga el fabricante del panel.</small>}
              </div>
            )}
            {/* v1.96: otro panel en una parte del techo (ej. arriba de la cocina y el baño). */}
            <TramosPanel tramos={params.tramosPanelTecho ?? []} largo={estructura.techo?.largo ?? params.largo}
              panelBase={params.panelTecho} paneles={paneles} unidad={unidad}
              desdeDonde={`en m a lo largo del techo, con los aleros, desde la punta de ${nombreDePared(puntaInicialDelTecho(estructura, params), params).toLowerCase()}`}
              onCambiar={cambiar('tramosPanelTecho')} />
            {/* v1.36: vigas de techo sobre las columnas del lado bajo (sin módulo; con módulo van en la grilla). */}
            {!(params.ejes?.modulo > 0) && (
              <label className="casilla-opcional">
                <input type="checkbox" checked={params.ejes?.vigasSobreColumnas === true}
                  onChange={(ev) => cambiar('ejes.vigasSobreColumnas')(ev.target.checked)} />
                Vigas sobre las columnas (entre dos columnas, parejas a no más de la separación)
              </label>
            )}
            {/* v1.60: el techo se arma como los pisos: correas apoyadas o en el mismo plano (y al ras de las vigas). */}
            <div className="grid-params grid-uniones">
              <CampoSelect etiqueta="Vigas y correas" valor={completarUniones(params.uniones).enteras.vigasCorreas}
                opciones={FORMAS_TECHO} onCambio={cambiar('uniones.enteras.vigasCorreas')} />
              {completarUniones(params.uniones).enteras.vigasCorreas !== 'apoyadas' && (
                <CampoSelect etiqueta="Altura de las correas" valor={completarUniones(params.uniones).ras.techo}
                  opciones={[['ras', 'Arriba al ras de las vigas'], ['eje', 'Eje con eje (centradas)']]} onCambio={cambiarRas('techo')} />
              )}
            </div>
            {/* v1.197 (Leandro: "las vigas van apoyadas y soldadas sobre el borde de techo y las correas apoyadas sobre las
                vigas; necesito calcular realmente las chapas"): el techo apilado, y las alturas como se miden en obra. */}
            {completarUniones(params.uniones).enteras.vigasCorreas === 'apoyadas' && (() => {
              const bajo = nombreDePared(params.caidaTecho, params);
              const alto = nombreDePared(ladoOpuesto(params.caidaTecho), params);
              // v1.204: hasta dónde llega la medida de cada lado (en el Frente, hasta la correa; en Vecino, hasta la viga…).
              const hastaBajo = medidaHastaDe(params, 'bajo');
              const hastaAlto = medidaHastaDe(params, 'alto');
              const cambiarHasta = (lado) => (v) => cambiar('techoMedidaHasta')({ bajo: hastaBajo, alto: hastaAlto, [lado]: v });
              const QUE = { apoyo: { solera: 'cara de arriba de la solera', 'borde-techo': 'cara de arriba del borde de techo' },
                viga: { solera: 'cara de arriba de la viga (sobre la solera)', 'borde-techo': 'cara de arriba de la viga (sobre el borde de techo)' },
                correa: { solera: 'cara de arriba de la correa (lo que cubre la chapa)', 'borde-techo': 'cara de arriba de la correa (lo que cubre la chapa)' } };
              // Cambiar algo del techo deja quietas las piezas que corriste a mano (su "subir" se recalcula).
              const cambiarTecho = (cambios) => {
                const despues = cambios.reduce((p, [k, v]) => ({ ...p, [k]: v }), params);
                // v1.204 (Leandro: "adelante necesito cubrir 4,75 m"): quedan quietas las que pusiste o verificaste en obra; las
                // otras que corriste a mano se acomodan con el techo (si no, un borde corrido y nunca medido subía la chapa).
                const enObra = new Set(Object.entries(params.avancePiezas ?? {}).filter(([, a]) => a?.instalada || a?.verificada).map(([id]) => id));
                const { piezasEditadas } = edicionesQueQuedanQuietas(params, despues, catalogo, enObra);
                return cambiarVarios([...cambios, ['piezasEditadas', piezasEditadas]]);
              };
              return (
                <div className="techo-apilado">
                  <label className="casilla-opcional">
                    <input type="checkbox" checked={params.techoApilado === true} onChange={(ev) => cambiarTecho([['techoApilado', ev.target.checked]])} />
                    Techo apilado: el borde de techo abajo, las vigas apoyadas encima, las correas encima de las vigas y la chapa arriba
                    (cada uno con el alto de su perfil)
                  </label>
                  {params.techoApilado === true && (<>
                    <p className="nota">Del lado bajo ({bajo}) las vigas apoyan en la solera; del lado alto ({alto}), en el borde de techo. Las
                      medidas, como se toman en obra: desde el borde de piso (la misma cara que en "Medidas para la obra") hasta la
                      <strong> cara de arriba</strong> del apoyo. La pendiente sale de las dos.</p>
                    <div className="grid-params">
                      {/* v1.198 (Leandro: "solo debe sumar la correa, la viga de techo ya está contada en la medida"). */}
                      <CampoSelect etiqueta="Medís desde" valor={caraDeMedir} onCambio={setCaraDeMedir}
                        opciones={[['abajo', 'la cara de abajo del borde de piso'], ['eje', 'el eje del borde de piso'], ['arriba', 'la cara de arriba del borde de piso']]} />
                      <CampoSelect etiqueta={`${bajo}: la medida llega hasta`} valor={hastaBajo} opciones={MEDIDA_HASTA} onCambio={cambiarHasta('bajo')} />
                      <CampoNumero etiqueta={`${bajo}: ${QUE[hastaBajo].solera}`} unidad="m" decimales={3}
                        valor={medidaDeObraDesdeAltura(params.altura, catalogo, 'solera', hastaBajo, caraDeMedir)}
                        onCambio={(v) => {
                          const altura = alturaDesdeMedidaDeObra(v, catalogo, 'solera', hastaBajo, caraDeMedir);
                          const p = pendienteParaAltos(altura, alturaMaxima(params), params);
                          if (p === null) return `No puede quedar más alta que ${alto}`;
                          return cambiarTecho([['altura', altura], ['pendienteTecho', p]]);
                        }} />
                      <CampoSelect etiqueta={`${alto}: la medida llega hasta`} valor={hastaAlto} opciones={MEDIDA_HASTA} onCambio={cambiarHasta('alto')} />
                      <CampoNumero etiqueta={`${alto}: ${QUE[hastaAlto]['borde-techo']}`} unidad="m" decimales={3}
                        valor={medidaDeObraDesdeAltura(alturaMaxima(params), catalogo, 'borde-techo', hastaAlto, caraDeMedir)}
                        onCambio={(v) => {
                          const p = pendienteParaAltos(params.altura, alturaDesdeMedidaDeObra(v, catalogo, 'borde-techo', hastaAlto, caraDeMedir), params);
                          if (p === null) return `Igual o más alta que ${bajo} (hasta 60 % de pendiente)`;
                          return cambiarTecho([['pendienteTecho', p]]);
                        }} />
                    </div>
                    <small className="nota">Pendiente: {String(params.pendienteTecho).replace('.', ',')} %. Las piezas del techo que corriste a
                      mano quedan donde están; las demás se acomodan.</small>
                  </>)}
                </div>
              );
            })()}
            {/* v1.28: marco perimetral (correas de los bordes + piezas de las puntas) con perfil propio. */}
            <label className="casilla-opcional">
              <input type="checkbox" checked={params.techoConBorde === true}
                onChange={(ev) => cambiar('techoConBorde')(ev.target.checked)} />
              Marco perimetral (borde del techo con su propio perfil)
            </label>
            {/* v1.118 (Leandro: "no veo los 5 C que debería ver sobre los bordes de techo"). */}
            {params.techoConBorde && (
              <CampoSelect etiqueta="Las correas de las puntas" valor={params.correasSobreMarco ? 'encima' : 'borde'}
                onCambio={(v) => cambiar('correasSobreMarco')(v === 'encima')}
                opciones={[['borde', 'Son el borde (las del medio, entre los bordes)'], ['encima', 'Todas las correas apoyadas ENCIMA del marco']]} />
            )}
            {/* v1.35.1: alero de cada lado y hasta dónde llegan vigas y correas. */}
            <h4 className="subtitulo-pared">Aleros</h4>
            <div className="grid-params">
              {LADOS.map((lado) => opcional(`alero.${lado}`, `Alero ${nombreDePared(lado, params).toLowerCase()} (${lado})`, 'Sale', 0.5))}
            </div>
            {LADOS.some((lado) => params.alero?.[lado] > 0) && (
              <div className="grid-params grid-uniones">
                <CampoSelect etiqueta="Vigas en los aleros" valor={params.aleroVigas ?? 'alero'} onCambio={cambiar('aleroVigas')}
                  opciones={[['alero', 'Llegan al borde del alero'], ['estructura', 'Terminan en la estructura']]} />
                <CampoSelect etiqueta="Correas en los aleros" valor={params.aleroCorreas ?? 'alero'} onCambio={cambiar('aleroCorreas')}
                  opciones={[['alero', 'Llegan al borde del alero'], ['estructura', 'Terminan en la estructura']]} />
              </div>
            )}
            {LADOS.some((lado) => params.alero?.[lado] > 0) && (
              <NotaPlegable>El revestimiento del techo siempre cubre los aleros. Las vigas salen en los aleros del lado bajo
                y del alto; las correas, en los de los costados. Si terminan en la estructura, el alero lo hace el panel solo.</NotaPlegable>
            )}
            <h4 className="subtitulo-pared">Perfiles del techo</h4>
            <div className="grid-params grid-perfiles-pared">
              {params.techoConBorde && selectorPerfilDe(INSUMO.BORDE_TECHO, 'Borde')}
              {selectorPerfilDe(INSUMO.VIGA_TECHO, 'Vigas (interior)')}
              {selectorPerfilDe(INSUMO.CORREA_TECHO, params.techoConBorde && !params.correasSobreMarco ? 'Correas (interior)' : 'Correas')}
            </div>
            <NotaPlegable>
              Lado bajo: {params.altura.toFixed(2)} m ({nombreDePared(params.caidaTecho, params).toLowerCase()}) ·
              lado alto: {alturaMaxima(params).toFixed(2)} m
            </NotaPlegable>
          </Tarjeta>
          </PanelSub>

          {/* FUNDACIÓN, OBRA CIVIL Y TERRENO (v1.73: juntos en su sub-pestaña; v1.74: la fundación primero) */}
          <PanelSub grupo="estructura" activa={subEstructuraVista} clave="fundacion">
          {/* FUNDACIÓN */}
          <Tarjeta id="fundacion" titulo="Fundación">
            <div className="grid-params">
              <CampoNumero etiqueta="Filas de pilotines (largo)" sufijo="u" decimales={0}
                valor={params.filasPilotines} onCambio={cambiar('filasPilotines')} />
              <CampoNumero etiqueta="Pilotines por fila (ancho)" sufijo="u" decimales={0}
                valor={params.pilotinesPorFila} onCambio={cambiar('pilotinesPorFila')} />
              {/* v1.36: forma y medida del pilotín. */}
              <CampoSelect etiqueta="Forma del pilotín" valor={params.pilotin?.forma ?? 'redondo'} onCambio={cambiar('pilotin.forma')}
                opciones={[['redondo', 'Redondo'], ['cuadrado', 'Cuadrado']]} />
              {medida('pilotin.medida', params.pilotin?.forma === 'cuadrado' ? 'Lado del pilotín' : 'Diámetro del pilotín')}
            </div>
            {/* v1.36: un pilotín bajo cada columna (sin módulo; con módulo van en los cruces de la grilla). */}
            {params.ejes?.modulo > 0 ? (
              <div className="grid-params grid-uniones">
                {/* v1.36.1: con módulo, los pilotines no van obligados en cada cruce (sobredimensiona). */}
                <CampoSelect etiqueta="Pilotines con la modulación" valor={params.ejes.pilotinesModulo ?? 'grilla'}
                  opciones={PILOTINES_CON_MODULO} onCambio={cambiar('ejes.pilotinesModulo')} />
              </div>
            ) : (
              <label className="casilla-opcional">
                <input type="checkbox" checked={params.ejes?.pilotinesBajoColumnas === true}
                  onChange={(ev) => cambiar('ejes.pilotinesBajoColumnas')(ev.target.checked)} />
                Un pilotín bajo cada columna (la grilla completa el resto)
              </label>
            )}
            {/* v1.35: zapata bajo cada pilotín (hormigón y excavación en el presupuesto). */}
            <label className="casilla-opcional">
              <input type="checkbox" checked={params.zapata?.activa === true}
                onChange={(ev) => cambiar('zapata.activa')(ev.target.checked)} />
              Pilotines con zapata
            </label>
            {params.zapata?.activa && (
              <div className="grid-params">
                {medida('zapata.lado', 'Lado de la zapata')}
                {medida('zapata.alto', 'Alto de la zapata')}
                {medida('zapata.profundidad', 'Profundidad (terreno a fondo)')}
              </div>
            )}
            {params.zapata?.activa && (
              <NotaPlegable>
                La profundidad se mide desde el nivel del terreno hasta el fondo de la zapata; el pilotín va de la zapata
                al piso. Suma hormigón y excavación al presupuesto (precios de ejemplo: cargá los tuyos en Materiales).
              </NotaPlegable>
            )}
          </Tarjeta>
          {/* v1.56: obra civil (pilotines hormigonados, tapial, pilar de luz, cámara y pozo). */}
          {params.tipoProyecto === 'construccion' && <PanelObraCivil params={params} estructura={estructura} unidad={unidad} cambiar={cambiar} onParteAFuturo={cambiarParteAFuturo} />}
          {/* TERRENO (v1.32): el lote, dónde va la casa, pozo, árboles, accesos y el norte. */}
          {moduloTerreno && <PanelTerreno params={params} unidad={unidad} cambiar={cambiar} implantacion={implantacion} onVerTerreno={verTerreno} />}
          </PanelSub>
          </>)}

          {/* PIEZAS ELIMINADAS Y EDITADAS */}
          <PanelSub grupo="estructura" activa={subEstructuraVista} clave="piezas">
          <Tarjeta id="eliminadas" titulo={`Piezas agregadas, eliminadas y editadas (${cuentaAMano(params).nuevas}${params.planoCongelado ? ` + ${cuentaAMano(params).congeladas} del plano congelado` : ''})`}>
            {/* v1.109 (Leandro: "guardar el plano como lo tengo, limpiar lo editado y agregado a mano… para tener trazabilidad"). */}
            <div className="limpiar-plano no-print">
              {params.planoCongelado && (
                <p className="nota">📌 Plano congelado el {params.planoCongelado.fecha.split('-').reverse().join('/')}: {cuentaAMano(params).congeladas} cambios a mano
                  quedaron como base (siguen en la obra, no en la lista).{' '}
                  <label className="casilla-opcional"><input type="checkbox" checked={verCongeladas} onChange={(e) => setVerCongeladas(e.target.checked)} /> Verlos en la lista</label></p>
              )}
              {cantidadPiezasAMano > 0 && (
                <div className="pie-acciones">
                  {cuentaAMano(params).nuevas > 0 && <button type="button" className="btn-sec" onClick={() => limpiarLoHechoAMano('congelar')}
                    title="La obra queda igual; lo hecho a mano hasta hoy pasa a ser la base (se guarda antes una copia con fecha)">📌 Guardar copia y congelar el plano</button>}
                  <button type="button" className="btn-sec" onClick={() => limpiarLoHechoAMano('volver')}
                    title="Se borra lo hecho a mano y vuelve la estructura de la app (se guarda antes una copia con fecha)">↺ Guardar copia y volver a la de la app</button>
                </div>
              )}
            </div>
            <NotaPlegable>
              Hacé clic en un hierro del 3D: podés <strong>eliminarlo</strong> o <strong>editarlo</strong> (recortar,
              mover o cotizarlo con otro perfil). Lo eliminado sale del dibujo y del presupuesto; lo editado se dibuja
              y se cotiza con el cambio. Cada pieza se reconoce por su posición: si cambiás una medida y la pieza se
              mueve, el cambio deja de aplicarse.
            </NotaPlegable>
            {/* v1.84 (Leandro: "en piezas eliminadas y editadas necesito un buscador"): busca en las tres listas. */}
            {cantidadPiezasAMano > 0 && (
              <Buscador valor={buscarPiezas} onCambio={setBuscarPiezas} ayuda="columna, frente, 4,33, tirante…"
                etiqueta="Buscar en las piezas agregadas, editadas y eliminadas" total={cantidadPiezasAMano}
                quedan={filasPiezasAMano.agregadas.length + filasPiezasAMano.editadas.length + filasPiezasAMano.eliminadas.length + filasPiezasAMano.cruces.length} />
            )}
            {filasPiezasAMano.agregadas.length > 0 && (
              <>
                <h3 className="subtitulo">Agregadas (duplicadas)</h3>
                <ul className="opening-list">
                  {filasPiezasAMano.agregadas.map((f) => (
                    <FilaPiezaCambiada key={f.id} id={f.id} titulo={f.titulo} detalles={f.detalles}
                      accion={{ texto: 'Quitar', alHacer: () => eliminarPieza(f.id) }} />
                  ))}
                </ul>
              </>
            )}
            {filasPiezasAMano.editadas.length > 0 && (
              <>
                <h3 className="subtitulo">Editadas</h3>
                <ul className="opening-list">
                  {filasPiezasAMano.editadas.map((f) => (
                    <FilaPiezaCambiada key={f.id} id={f.id} titulo={f.titulo} detalles={f.detalles}
                      accion={{ texto: 'Deshacer', alHacer: () => editarPieza(f.id, {}) }}>
                      {f.actual?.tramos > 1 && <> (en {f.actual.tramos} tramos)</>}
                      {f.actual?.insumo && <> · {f.renglon}</>}
                      {f.actual?.recorteIgnorado && <strong className="error"> · el recorte ya no entra</strong>}
                    </FilaPiezaCambiada>
                  ))}
                </ul>
                {!buscarPiezas && <button className="btn-sec no-print" onClick={deshacerEdiciones}>Deshacer todas las ediciones</button>}
              </>
            )}
            {filasPiezasAMano.eliminadas.length > 0 && <h3 className="subtitulo">Eliminadas</h3>}
            {/* v1.136: lo hecho a mano sobre ventanas o puertas que ya se borraron (quedaba como "ya no existe"). */}
            {deAberturasBorradas.cuantas > 0 && (
              <p className="aviso">{deAberturasBorradas.cuantas} de la lista son de ventanas o puertas que ya borraste.{' '}
                <button type="button" className="btn-mini" onClick={() => cambiarVarios([['piezasEliminadas', deAberturasBorradas.params.piezasEliminadas],
                  ['piezasEditadas', deAberturasBorradas.params.piezasEditadas]])}>Sacarlas de la lista</button></p>
            )}
            {filasPiezasAMano.eliminadas.length > 0 && (
              <>
                {/* v1.163: por pared (Frente, Patio´…), después pisos, techo, escalera… Cada grupo plegado, con cuántas son. */}
                {[...PAREDES, ...GRUPOS_FIJOS.map((g) => g.clave), 'otras'].map((grupo) => {
                  const filas = filasPiezasAMano.eliminadas.filter((f) => f.grupo === grupo);
                  if (!filas.length) return null;
                  const nombre = PAREDES.includes(grupo) ? nombreDePared(grupo, params)
                    : GRUPOS_FIJOS.find((g) => g.clave === grupo)?.nombre ?? 'Otras (ya no existen en el modelo o sueltas)';
                  return (
                    <details key={grupo} className="eliminadas-grupo" open={Boolean(buscarPiezas) || undefined}>
                      <summary><strong>{nombre}</strong> · {filas.length} eliminada{filas.length === 1 ? '' : 's'}</summary>
                      <ul className="opening-list">
                        {/* v1.64: con el mouse encima se ve en el 3D como fantasma, con sus características, antes de restaurarla. */}
                        {filas.map((f) => (
                          <FilaPiezaCambiada key={f.id} id={f.id} titulo={f.titulo} detalles={f.detalles}
                            accion={{ texto: 'Restaurar', alHacer: () => restaurarPieza(f.id) }} />
                        ))}
                      </ul>
                      {filas.length > 1 && <button type="button" className="btn-mini no-print" onClick={() => restaurarPiezas(filas.map((f) => f.id))}>
                        Restaurar las {filas.length} de {nombre}</button>}
                    </details>
                  );
                })}
                {!buscarPiezas && <button className="btn-sec no-print" onClick={restaurarTodas}>Restaurar todas</button>}
              </>
            )}
            {filasPiezasAMano.cruces.length > 0 && (
              <>
                <h3 className="subtitulo">Cruces, empalmes y paredes elegidos</h3>
                <ul className="opening-list">
                  {filasPiezasAMano.cruces.map((f, i) => (
                    <FilaPiezaCambiada key={`${f.id}-${i}`} id={f.id} titulo={f.titulo} detalles={f.detalles} accion={{ texto: 'Deshacer', alHacer: f.deshacer }} />
                  ))}
                </ul>
              </>
            )}
            {buscarPiezas && cantidadPiezasAMano > 0 && filasPiezasAMano.agregadas.length + filasPiezasAMano.editadas.length + filasPiezasAMano.eliminadas.length + filasPiezasAMano.cruces.length === 0 && (
              <p className="vacio">Ninguna pieza con "{buscarPiezas}".</p>
            )}
          </Tarjeta>
          </PanelSub>

          </section>
          {esConstruccion && (
          <section id="pestana-paredes" role="tabpanel" aria-labelledby="boton-paredes"
            className={`pestana${pestanaActiva === 'paredes' ? '' : ' oculta'}`}>
          <BarraSubPestanas grupo="paredes" opciones={opcionesParedes} activa={subParedes} onElegir={setSubParedes} />
          {/* PAREDES (PANELES) */}
          <PanelSub grupo="paredes" activa={subParedes} clave="paredes">
          {/* v1.186.2 (Leandro: "¿los tornillos los está calculando poniendo una fila por perfil? Distancia mínima y máxima
              entre 1 m y 1,25 m"). */}
          {esConstruccion && estructura.tornillosChapa && (
            <Tarjeta id="tornillos-chapa" titulo={`Tornillos de la chapa y apoyos (${estructura.tornillosChapa.total} tornillos)`}>
              <TornillosDeChapa resultado={estructura.tornillosChapa} nombrePared={(l) => nombreDePared(l, params)}
                tornilleria={catalogo.find((c) => c.id === 'acc-tornilleria') ?? null}
                onUsarConteo={catalogo.some((c) => c.id === 'acc-tornilleria') ? () => setCatalogo((prev) => prev.map((c) => (c.id === 'acc-tornilleria'
                  ? { ...c, modo: 'estimado', base: 'tornillosChapa', coeficiente: c.unidad === 'caja' ? 0.01 : 1 } : c))) : null} />
            </Tarjeta>
          )}
          <Tarjeta id="paredes" titulo="Paredes">
            {/* v1.103: qué tan firme queda (columnas, cruces y jabalcones; orientativo). */}
            <PanelRigidez rigidez={rigidez} params={params} nombreDe={(l) => nombreDePared(l, params)} cambiar={cambiar}
              rigidezConPaneles={(config) => rigidezDeLaObra(estructura, trabanDeLaObra?.piezas ?? [], catalogoResuelto, params.viento ?? 1, { paneles: config })} />
            <NotaPlegable>
              <strong>Columnas</strong>: verticales principales a lo largo de la pared.{' '}
              <strong>Horizontales (fajas)</strong>: separación en altura.{' '}
              <strong>Montantes</strong>: verticales livianos entre columnas (en una abertura quedan arriba del dintel
              y abajo del antepecho). Cada pared tiene sus <strong>aberturas</strong>; las medidas se toman mirando la
              pared desde afuera y el <strong>antepecho</strong> es la altura del piso a la ventana.
            </NotaPlegable>
            {/* v1.163 (Leandro: "las ventanas están medidas desde la cara inferior del borde de piso, para calcular
                revestimiento"): desde dónde se cuenta el antepecho de TODAS las ventanas. Lo escrito no cambia. */}
            <label className="referencia-antepecho">El antepecho de las ventanas se mide desde
              <select value={params.referenciaAntepecho ?? 'eje'} onChange={(e) => cambiar('referenciaAntepecho')(e.target.value)}>
                {REFERENCIAS_ANTEPECHO.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
              </select>
              <small className="nota">Con el metro, hasta la cara de abajo de la ventana (el vano). Cambiarlo no toca los números que
                escribiste: la ventana sube o baja {(medidaAlto({ tipo: 'marco-piso' }, catalogo) * 50).toFixed(1).replace('.', ',')} cm (medio borde de piso).</small>
            </label>
            {LADOS.map((lado) => {
              const [h1, h2] = alturasPared(lados[lado], params);
              return (
                <ZonaResaltable key={lado} className={`pared ${paredesAbiertas[lado] || foco?.item === `pared:${lado}` ? 'abierta' : 'cerrada'}${foco?.item === `pared:${lado}` ? ' en-foco' : ''}`}
                  criterio={{ tipo: 'grupo', id: lado, nombre: nombreDePared(lado, params) }}>
                  {/* El título pliega / despliega la pared (aria-expanded para lectores de pantalla); al lado, el 👁. */}
                  <div className="fila-titulo-pared">
                  <button type="button" className="pared-titulo plegable" aria-expanded={paredesAbiertas[lado] || foco?.item === `pared:${lado}`}
                    aria-controls={`pared-${lado}`} onClick={() => alternarPared(lado)}>
                    <span className="flecha" aria-hidden="true">▸</span>
                    <strong>{nombreDePared(lado, params)}</strong>
                    {params.paredes[lado].etiqueta.trim() && <em>“{params.paredes[lado].etiqueta.trim()}”</em>}
                    <span>lado {lado} · {lados[lado].largo.toFixed(2)} m · alto {h1.toFixed(2)}{Math.abs(h1 - h2) > 0.005 ? ` a ${h2.toFixed(2)}` : ''} m</span>
                  </button>
                  <BotonResaltar criterio={{ tipo: 'grupo', id: lado, nombre: nombreDePared(lado, params) }} />
                  </div>
                  <div className="pared-cuerpo" id={`pared-${lado}`}>
                  <div className="etiqueta-pared">
                    <label className="capa">
                      <input type="checkbox" checked={params.paredes[lado].mostrarEtiqueta}
                        aria-label={`Mostrar la etiqueta de ${nombreDePared(lado, params)} en el 3D`}
                        onChange={(e) => cambiar(`paredes.${lado}.mostrarEtiqueta`)(e.target.checked)} />
                      Etiqueta en el 3D
                    </label>
                    <input type="text" className="perfil" maxLength={LARGO_MAXIMO_ETIQUETA}
                      value={params.paredes[lado].etiqueta} disabled={!params.paredes[lado].mostrarEtiqueta}
                      placeholder={`${nombreLado(lado, params.ladoFrente)} (${lado})`}
                      aria-label={`Texto de la etiqueta de ${nombreDePared(lado, params)}`}
                      onChange={(e) => cambiar(`paredes.${lado}.etiqueta`)(e.target.value)} />
                  </div>
                  <div className="grid-params">
                    {separacion(`paredes.${lado}.separacionVerticales`, 'Sep. columnas', 'Columnas (con las esquinas)', ['columna', 'columnas'])}
                    {/* v1.135 (Leandro: "eliminé una columna… y al volver a ingresar 3 columnas no vuelve"): las sacadas a mano, a la vista. */}
                    {columnasSacadas[lado]?.length > 0 && (
                      <p className="aviso columnas-sacadas">{columnasSacadas[lado].length} columna{columnasSacadas[lado].length > 1 ? 's' : ''} de
                        esta pared {columnasSacadas[lado].length > 1 ? 'están sacadas' : 'está sacada'} a mano.{' '}
                        <button type="button" className="btn-mini" onClick={() => cambiar('piezasEliminadas')(params.piezasEliminadas.filter((id) => !columnasSacadas[lado].includes(id)))}>
                          Volver a ponerla{columnasSacadas[lado].length > 1 ? 's' : ''}</button></p>
                    )}
                    {separacion(`paredes.${lado}.separacionHorizontales`, 'Sep. horizontales (fajas)', 'Horizontales (fajas)', ['faja', 'fajas'])}
                    {separacion(`paredes.${lado}.separacionMontantes`, 'Montantes cada', 'Montantes por vano', ['montante', 'montantes'], { casilla: 'Lleva montantes', valorPorDefecto: 0.6 })}
                    <CampoSelect etiqueta="Riostras en cruz" valor={params.paredes[lado].riostras}
                      opciones={[['no', 'Sin riostras'], ['extremos', 'En las puntas'], ['todos', 'En todos los vanos']]}
                      onCambio={cambiar(`paredes.${lado}.riostras`)} />
                    {/* v1.124 (Leandro: "más diagonales cortas… jabalcones cortos en todas las uniones de 80×80"). */}
                    <label className="casilla-opcional" style={{ gridColumn: '1 / -1' }}>
                      <input type="checkbox" checked={Boolean(params.paredes[lado].jabalconesUniones)}
                        onChange={(e) => cambiar(`paredes.${lado}.jabalconesUniones`)(e.target.checked)} />
                      {' '}Jabalcones en todas las uniones de 80×80 <small>(columna con viga, solera o borde de piso; salta ventanas y puertas)</small>
                    </label>
                    <CampoSelect etiqueta="Diagonales por planta" valor={params.paredes[lado].diagonalesPorPlanta ?? 'no'}
                      opciones={[['no', 'Sin diagonales por planta'], ['extremos', 'En los vanos de las puntas'], ['todos', 'En todos los vanos sin ventanas']]}
                      onCambio={cambiar(`paredes.${lado}.diagonalesPorPlanta`)} />
                    {/* v1.103: jabalcones en las columnas elegidas (abajo y/o arriba). */}
                    <JabalconesDePared nombre={nombreDePared(lado, params)} columnas={columnasDePared(params, lado)}
                      lista={params.paredes[lado].jabalcones ?? []} largo={largoLado(lado, params)} medidas={medidasJabalcon(params.jabalcon)}
                      onCambiar={cambiar(`paredes.${lado}.jabalcones`)} />
                    {selectorPanel(`paredes.${lado}.panel`, 'Revestimiento exterior', params.paredes[lado].panel)}
                    {selectorPanel(`paredes.${lado}.panelInterior`, 'Revestimiento interior', params.paredes[lado].panelInterior, true)}
                    {/* v1.121: hasta dónde llega el revestimiento exterior de esta pared (ej. con zócalo, no baja). */}
                    <CampoSelect etiqueta="El revestimiento exterior" valor={`${params.paredes[lado].revestimientoBaja === false ? 'no' : 'si'}-${params.paredes[lado].revestimientoSube === false ? 'no' : 'si'}`}
                      opciones={[['si-si', 'Tapa todo: baja hasta el borde de piso y sube hasta el techo'], ['no-si', 'No baja (zócalo): de piso a techo'],
                        ['si-no', 'Baja, pero llega hasta la solera'], ['no-no', 'De eje a eje (piso a solera, como antes)']]}
                      onCambio={(v) => { const [b, su] = v.split('-'); cambiarVarios([[`paredes.${lado}.revestimientoBaja`, b === 'si'], [`paredes.${lado}.revestimientoSube`, su === 'si']]); }} />
                    {/* v1.204 (Leandro: "tengo el dato certero: adelante necesito cubrir 4,75 m"): lo que cubre la chapa, medido.
                        En una pared inclinada, una medida por punta. Vacío = lo dicen las piezas. */}
                    {(() => {
                      const w = estructura.paredes?.find((x) => x.lado === lado);
                      const inclinada = w?.alturasEstructura && Math.abs(w.alturasEstructura[0] - w.alturasEstructura[1]) > 0.005;
                      const a = params.paredes[lado].altoChapa;
                      const [v1, v2] = Array.isArray(a) ? a : [a ?? 0, a ?? 0];
                      const guardar = (nuevo) => cambiar(`paredes.${lado}.altoChapa`)(nuevo);
                      const revisar = (v) => (v === 0 || (v >= 0.5 && v <= 15) ? null : 'Entre 0,5 y 15 m (0 = lo dicen las piezas)');
                      return inclinada ? (<>
                        <CampoNumero etiqueta="Lo que cubre la chapa, medido · punta izquierda (0 = lo dicen las piezas)" unidad="m" decimales={3} valor={v1}
                          onCambio={(v) => revisar(v) ?? guardar(v > 0 ? [v, v2 > 0 ? v2 : v] : (v2 > 0 ? [v2, v2] : null))} />
                        <CampoNumero etiqueta="… punta derecha" unidad="m" decimales={3} valor={v2}
                          onCambio={(v) => revisar(v) ?? guardar(v > 0 ? [v1 > 0 ? v1 : v, v] : (v1 > 0 ? [v1, v1] : null))} />
                      </>) : (
                        <CampoNumero etiqueta="Lo que cubre la chapa, medido (de abajo del borde de piso a arriba de la correa; 0 = lo dicen las piezas)" unidad="m" decimales={3}
                          valor={v1} onCambio={(v) => revisar(v) ?? guardar(v > 0 ? v : null)} />
                      );
                    })()}
                    {/* v1.200 (auditoría 22/12, punto 6: "la chapa de pared no explica su largo"): de dónde sale el alto. */}
                    {(() => {
                      const r = estructura.paredes?.find((w) => w.lado === lado)?.revestido;
                      if (!r?.desglose) return null;
                      const c = (m) => (m * 100).toFixed(1).replace('.', ',');
                      const m2 = (m) => m.toFixed(2).replace('.', ',');
                      const quien = (x) => (x ? `${(NOMBRE_TIPO_PIEZA[x.tipo] ?? x.tipo).toLowerCase()}${params.piezasEditadas?.[x.id] ? ' que corriste a mano' : ''}` : '');
                      const iguales = Math.abs(r.desglose[0].total - r.desglose[1].total) < 0.005 && Boolean(r.desglose[0].medido) === Boolean(r.desglose[1].medido);
                      const linea = (d) => (d.medido ? <>{m2(d.total)} m, <strong>medido en obra</strong> (según las piezas del 3D serían {m2(d.segunPiezas)} m)</> : <>{m2(d.total)} m = {m2(d.estructura)} de estructura (eje a eje){d.baja > 0 ? ` + ${c(d.baja)} cm que baja (tapa ${quien(r.porQueBaja) || 'el borde de piso'})` : ''}
                        {d.subePieza > 0 ? ` + ${c(d.subePieza)} cm que sube (tapa ${quien(r.porQueSube)})` : ''}{d.subeTecho > 0 ? ` + ${c(d.subeTecho)} cm hasta la chapa del techo` : ''}</>);
                      return (
                        <p className="nota desglose-chapa">Alto de la chapa{iguales ? ': ' : ' en la punta izquierda (vista desde afuera): '}{linea(r.desglose[0])}
                          {!iguales && <><br />y en la derecha: {linea(r.desglose[1])}</>}.</p>
                      );
                    })()}
                    {/* v1.99 (Leandro: "en el frente monto de izquierda a derecha, y la pared de atrás en sentido inverso"). */}
                    <CampoSelect etiqueta="Se monta (vista desde afuera)" valor={params.paredes[lado].sentidoPanel ?? 'izqDer'} opciones={SENTIDOS}
                      onCambio={cambiar(`paredes.${lado}.sentidoPanel`)} />
                  </div>
                  {/* v1.96 (Leandro: "chapa-foil en cocina y baño y chapa-chapa en el resto"): otro panel en una parte. */}
                  <TramosPanel tramos={params.paredes[lado].tramosPanel ?? []} largo={geometriaLados(params)[lado].largo}
                    panelBase={params.paredes[lado].panel} paneles={paneles} unidad={unidad}
                    desdeDonde="en m desde la esquina izquierda, vista desde afuera, como las aberturas"
                    onCambiar={cambiar(`paredes.${lado}.tramosPanel`)} />
                  {/* v1.22: perfiles propios de esta pared ('' = el general de Materiales). Las esquinas van aparte. */}
                  <h4 className="subtitulo-pared">Perfiles de esta pared</h4>
                  <div className="grid-params grid-perfiles-pared">
                    {PERFILES_PARED_UI.map(([campo, etiqueta, idGeneral]) => (
                      <SelectorPerfil key={campo} etiqueta={etiqueta} valor={params.paredes[lado][campo]}
                        perfiles={perfilesDeLista(catalogoConPrecios)}
                        opcionGeneral={`General (${(catalogoResuelto.find((i) => i.id === idGeneral)?.perfil || 'sin elegir').replace('Caño estructural ', 'Caño ')})`}
                        onElegir={(id) => cambiar(`paredes.${lado}.${campo}`)(id ?? '')} />
                    ))}
                  </div>
                  {/* Aberturas de esta pared (v1.17): antes estaban en una tarjeta aparte. */}
                  <AberturasDePared lado={lado} aberturas={aberturasValidas} params={params} unidad={unidad}
                    onAgregar={agregarAbertura} onActualizar={actualizarAbertura} onQuitar={quitarAbertura}
                    perfiles={perfilesDeLista(catalogoConPrecios)}
                    perfilGeneral={catalogoResuelto.find((i) => i.id === INSUMO.MARCO_ABERTURA)?.perfil ?? ''}
                    sugerencias={sugerenciasPaneles} />
                  </div>
                </ZonaResaltable>
              );
            })}
          </Tarjeta>
          </PanelSub>

          {/* v1.38: interiores. Las mesadas van al presupuesto; los muebles son para dimensionar. */}
          <PanelSub grupo="paredes" activa={subParedes} clave="mesadas">
          <PanelMesadas params={params} unidad={unidad} cambiar={cambiar} paneles={paneles}
            perfiles={perfilesDeLista(catalogoConPrecios)} generadas={estructura.mesadas}
            perfilGeneral={catalogoResuelto.find((i) => i.id === INSUMO.ESTRUCTURA_MESADA)?.perfil ?? ''} colores={colores} />
          </PanelSub>
          {/* v1.41: tabiques de Durlock (baño, antebaño, ducha) con puerta. */}
          <PanelSub grupo="paredes" activa={subParedes} clave="tabiques">
          <PanelTabiques params={params} unidad={unidad} cambiar={cambiar} paneles={paneles}
            perfiles={perfilesDeLista(catalogoConPrecios)} generados={estructura.tabiques}
            perfilGeneral={catalogoResuelto.find((i) => i.id === INSUMO.ESTRUCTURA_TABIQUE)?.perfil ?? ''} durlock={estructura.durlock} />
          </PanelSub>
          {moduloMuebles && <PanelSub grupo="paredes" activa={subParedes} clave="muebles"><PanelMuebles params={params} unidad={unidad} cambiar={cambiar} /></PanelSub>}
          {/* v1.45: personas para recorrer la casa en el 3D. */}
          <PanelSub grupo="paredes" activa={subParedes} clave="personas"><PanelPersonas params={params} unidad={unidad} cambiar={cambiar} /></PanelSub>

          </section>
          )}
          <section id="pestana-materiales" role="tabpanel" aria-labelledby="boton-materiales"
            className={`pestana${pestanaActiva === 'materiales' ? '' : ' oculta'}`}>
          {/* Qué es cada material (v1.15); los revestimientos solo en una construcción. */}
          <BarraSubPestanas grupo="materiales" opciones={opcionesMateriales} activa={subMateriales} onElegir={setSubMateriales} />
          {/* v1.73: la tarjeta muestra solo el apartado de la sub-pestaña (Proveedores, Perfiles, Otros, Revestimientos). */}
          {subMateriales !== 'uniones' && <TarjetaMateriales seccion={subMateriales} items={items} catalogo={catalogo} revestimientos={esConstruccion ? paneles : null}
            unidad={unidad} usosDeRevestimiento={usosDePanel} excedenteBarras={params.excedenteBarras}
            onCambiarExcedente={cambiar('excedenteBarras')} onCambiarInsumo={cambiarInsumo}
            mermaCorte={params.mermaCorte ?? 3} retazoMinimo={params.retazoMinimo ?? 0.3} empalmesSobreApoyo={params.empalmesSobreApoyo !== false} onCambiarCorte={cambiar} ahorrosAberturas={ahorrosAberturas}
            compartirCortes={params.compartirCortes !== false} onCambiarCompartir={cambiar('compartirCortes')}
            onActualizarPerfil={actualizarInsumo} onAgregarPerfil={agregarPerfil} onQuitarPerfil={quitarPerfil}
            onAgregarRevestimiento={agregarTipoPanel} onQuitarRevestimiento={quitarTipoPanel} onDuplicarRevestimiento={duplicarTipoPanel}
            onUsarEnTodaLaObra={usarEnTodaLaObra} onQuitarOtrosSinUso={quitarOtrosSinUso}
            compras={params.seguimiento?.compras ?? []} onAnotarCompra={anotarCompraDeRevestimiento}
            onAgregarSistemaPorCapas={agregarSistemaPorCapas} onAgregarCapa={agregarCapa} onAgregarChapaPoliuretano={agregarChapaPoliuretano}
            proveedor={proveedorElegido} pago={formaPago} onCambiarPrecio={cambiarPrecio}
            onActualizarProveedor={actualizarInsumo} onAgregarProveedor={agregarProveedor} onQuitarProveedor={quitarProveedor}
            onAgregarAccesorio={agregarAccesorio} onQuitarAccesorio={quitarAccesorio} />}
          {/* v1.33: cómo se cruzan los hierros (red soldada o eje a eje). */}
          {esConstruccion && subMateriales === 'uniones' && <TarjetaUniones uniones={params.uniones} resultado={estructura.uniones} cambiar={cambiar}
            cambiosAMano={cantidadPiezasAMano} onVerCambiosAMano={irAPiezasAMano} />}

          </section>
          <section id="pestana-presupuesto" role="tabpanel" aria-labelledby="boton-presupuesto"
            className={`pestana${pestanaActiva === 'presupuesto' ? '' : ' oculta'}`}>
          <TablaPresupuesto items={items} total={total} gruposCortes={gruposCortes}
            proveedores={proveedores} proveedor={proveedorElegido} pago={formaPago} comparacion={comparacion}
            onElegirProveedor={cambiar('proveedorElegido')} onElegirPago={cambiar('formaPago')}
            onCambiarPrecio={(item, valor) => cambiarPrecio(item.perfilId ?? item.id, proveedorElegido, formaPago, valor)} onIrAPrecio={irAPrecio}
            plan={planCompra} nombreProyecto={nombreProyecto} materiales={listaMateriales} compras={resumenCompras} onIrALista={irALista} onCambiarRevestimiento={cambiarInsumo} masBaratoDe={(item) => masBaratoEn(item, catalogoResuelto, formaPago)}
            cierre={params.cierre} resultadoCierre={cierre} medidasCierre={medidasCierre} cambiar={cambiar}
            resumenTotal={resumenTotal} nombresAFuturo={nombresAFuturo} tapialSinPrecio={tapialAFuturo.sinPrecio} onIrAPartes={irAPartes}
            seguimiento={params.seguimiento} />
          {/* v1.59: la obra con cada panel en las 4 paredes, para elegir el revestimiento. */}
          {esConstruccion && (
            <ComparativaRevestimientos params={paramsObra} aberturas={aberturasObra} catalogo={catalogo} cambiarVarios={cambiarVarios}
              opciones={{ ...opcionesPresupuesto, proveedor: proveedorElegido, pago: formaPago }} />
          )}
          </section>
          {/* v1.26: planos de cada pared y planta (en pantalla y en el PDF) + Excel. */}
          <section id="pestana-planos" role="tabpanel" aria-labelledby="boton-planos"
            className={`pestana${pestanaActiva === 'planos' ? '' : ' oculta'}`}>
            <CambiarSentidoContexto.Provider value={cambiarSentidoPanel}>
            <Planos vistas={vistas} params={params} estructura={estructura} implantacion={implantacion} tiraElegida={tiraElegida} codigosCorte={codigosCorte} onExportar={() => setDialogoImprimir(true)}
              onElegirTira={(lado, x, h) => setTiraPedida({ lado, cara: 'exterior', x, h, cuando: Date.now() })}
              sinCortesAberturas={sinCortesAberturas} onSinCortesAberturas={(v) => setOpcionesImpresion({ ...opcionesImpresion, panelesSinCortesAberturas: v })} />
            </CambiarSentidoContexto.Provider>
          </section>
          <section id="pestana-instalaciones" role="tabpanel" aria-labelledby="boton-instalaciones"
            className={`pestana${pestanaActiva === 'instalaciones' ? '' : ' oculta'}`}>
            {esConstruccion && (<>
              <BarraSubPestanas grupo="instalaciones" opciones={opcionesInstalaciones} activa={subInstalaciones} onElegir={setSubInstalaciones} />
              <PanelSub grupo="instalaciones" activa={subInstalaciones} clave="instalaciones"><PanelInstalaciones params={params} estructura={estructura} unidad={unidad} cambiar={cambiar} /></PanelSub>
              <PanelSub grupo="instalaciones" activa={subInstalaciones} clave="equipos"><PanelEquipos params={params} estructura={estructura} unidad={unidad} cambiar={cambiar} /></PanelSub>
            </>)}
          </section>
          <section id="pestana-obra" role="tabpanel" aria-labelledby="boton-obra"
            className={`pestana${pestanaActiva === 'obra' ? '' : ' oculta'}`}>
            {/* v1.69: las compras que ya se hicieron (descuentan de lo que falta comprar). */}
            {/* v1.70: cada parte de la obra: terminada (ya no falta nada de ella) y sus extras. */}
            {/* v1.73: en sub-pestañas, la lista de compras primero (lo de todos los días en la obra). */}
            <BarraSubPestanas grupo="obra" opciones={opcionesObra} activa={subObra} onElegir={setSubObra} />
            <PanelSub grupo="obra" activa={subObra} clave="lista"><Tarjeta id="lista-compras" titulo="Lista de compras (tildar lo comprado)">{listaDeCompras}</Tarjeta></PanelSub>
            <PanelSub grupo="obra" activa={subObra} clave="compras"><PanelCompras params={params} materiales={listaConPrecioReal} proveedores={proveedores} totalMateriales={totalObra} terminado={terminado} cambiar={cambiar} partesNombres={partesObra.map((p) => p.nombre)} /></PanelSub>
            <PanelSub grupo="obra" activa={subObra} clave="partes"><PanelPartesObra params={params} partes={partesObra} partesPresupuesto={partesSeguimiento} cambiar={cambiar} cambiarVarios={cambiarVarios} futuras={futuras} onParteAFuturo={cambiarParteAFuturo}
              materiales={catalogo.filter((i) => i.categoria === 'accesorio')} proveedores={proveedores} onCambiarPrecio={cambiarPrecio}
              onActualizarMaterial={actualizarInsumo} onAgregarMaterial={agregarMaterialAParte} onQuitarMaterial={quitarAccesorio} nombreProyecto={nombreProyecto} /></PanelSub>
            <PanelSub grupo="obra" activa={subObra} clave="armado">
              {/* v1.146 (Leandro: "registrar que instalé aberturas… muebles… sanitarios, y demás"). */}
              <AvanceDeObra elementos={elementosObra} onMarcar={marcarObra} />
              {/* v1.210 (Leandro: "decime cómo puedo llevarme todas las medidas que me faltan y cargarlas de forma sencilla"). */}
              {(() => {
                const nombreZonaObra = (z) => (LADOS.includes(z) ? nombreDePared(z, params) : { piso: 'Piso (planta baja)', entrepiso: 'Entrepiso', piso2: 'Piso 2', techo: 'Techo', escalera: 'Escalera', mesada: 'Mesadas', tabique: 'Tabiques', interior: 'Columnas de adentro' }[z] ?? z);
                const codigoDe = (id) => (codigosCorte?.get(id) ? textoDeCodigo(codigosCorte.get(id)) : '');
                const datosHoja = medidasQueFaltan(piezasDeLaEstructura, params.avancePiezas ?? {}, params, estructura.paredes ?? [], catalogoResuelto,
                  { entrepisoY: estructura.entrepiso?.y ?? null, nombre: nombreZonaObra, codigo: codigoDe });
                return (
              <MedidasQueFaltan datos={datosHoja} proyecto={nombreProyecto} onCargarArchivo={(archivo) => cargarArchivoDeMedidas(archivo, datosHoja)}
                nombreZona={nombreZonaObra}
                piezasPorId={new Map(piezasDeLaEstructura.map((p) => [p.id, p]))} unidad={unidad} hoy={hoy()}
                onAltoChapa={(lado, v) => cambiar(`paredes.${lado}.altoChapa`)(v)} onMedidaReal={ponerMedidaReal} onMarcar={marcarAvance}
                onAlzarPuntas={alzarPuntas} />
                );
              })()}
              <PanelArmado piezas={piezasDeLaEstructura} avance={params.avancePiezas ?? {}}
              nombreZona={(z) => (LADOS.includes(z) ? nombreDePared(z, params) : { piso: 'Piso (planta baja)', entrepiso: 'Entrepiso', piso2: 'Piso 2', techo: 'Techo', escalera: 'Escalera', mesada: 'Mesadas', tabique: 'Tabiques' }[z] ?? z)}
              codigosCorte={codigosCorte} unidad={unidad} onMarcar={marcarAvance} onMedidaReal={ponerMedidaReal}
              usoPerfiles={usoDePerfiles(gruposCortes, params.avancePiezas ?? {}, filasCompra, params.seguimiento?.compras ?? [])}
              huerfanas={marcasHuerfanas} onBorrarHuerfanas={(ids = marcasHuerfanas) => cambiar('avancePiezas')(sinHuerfanas(params.avancePiezas ?? {}, ids))}
              onVolverAMedir={params.jabalconesRemedidos ? null : (ids) => cambiarVarios([['avancePiezas', volverAMedir(params.avancePiezas ?? {}, ids)], ['jabalconesRemedidos', true]])}
              motivos={motivosHuerfanas} onVerPiezas={(ids, nombre) => { setResaltadoFijo({ tipo: 'pieza', id: ids, nombre }); if (window.matchMedia?.('(max-width: 1000px)').matches) setVistaMovil('3d'); }}
              onBuscarHuerfanas={() => cambiar('avancePiezas')(reubicarAvance(params.avancePiezas ?? {}, piezasDeLaEstructura, params.piezasEliminadas ?? []).avance)} /></PanelSub>
            <PanelSub grupo="obra" activa={subObra} clave="seguimiento"><PanelSeguimiento params={params} partes={partesSeguimiento} precioObra={cierre.total} cambiar={cambiar} partesObra={partesObra} avanceDeHierros={avanceDeHierros} /></PanelSub>
            <PanelSub grupo="obra" activa={subObra} clave="finanzas">
              {/* v1.222 (Leandro: "en avance y contratistas tengo materiales comprados… conviene moverlos a finanzas"). */}
              <PanelSeguimiento params={params} partes={partesSeguimiento} precioObra={cierre.total} cambiar={cambiar} vista="materiales" cambiarVarios={cambiarVarios}
                proveedores={catalogo.filter((i) => i.categoria === 'proveedor' && !i.descartado).map((i) => ({ id: i.id, nombre: i.nombre })).sort((a, b) => a.nombre.localeCompare(b.nombre))} />
              <PanelFinanzas params={params} cambiar={cambiar} cambiarVarios={cambiarVarios} /></PanelSub>
          </section>
        </div>
      </main>
      {/* v1.28: lo que sale en el PDF (en pantalla no se ve). */}
      {/* v1.175 (Leandro: "tampoco lo veo fácil para llegar desde imprimir / exportar"): en "Ver antes", tocar una tira
          o un panel cierra la vista previa, va a Planos a esa pared y la marca en el 3D. */}
      <ElegirTiraContexto.Provider value={viendoHojas ? irATiraDesdeHojas : null}>
      <CambiarSentidoContexto.Provider value={cambiarSentidoPanel}>
      <HojasImpresion opciones={opcionesImpresion} capturas={capturas} nombre={nombreProyecto}
        subtitulo={`${new Date().toLocaleDateString('es-AR')} · ${nombreProveedor ? `${nombreProveedor} ${textoPago}` : textoPago} · Pollo Calculator v${VERSION_APP}`}
        leyenda3D={cartelResaltado ? `Resaltado en rosa — ${cartelResaltado.replace(' (fijado)', '')}` : null}
        resumen={resumen} items={items} total={total} gruposCortes={gruposCortes} vistas={vistas} params={params}
        plan={proveedores.length > 1 ? planCompra : null} materiales={listaMateriales} implantacion={implantacion} aberturas={aberturasObra} cierre={cierre}
        seguimiento={informeDeSeguimiento(params.seguimiento, partesSeguimiento, params.finanzas)} estructura={estructura}
        compras={opcionesImpresion.compras ? informeDeCompras(filasCompra, proveedores, params.seguimiento?.compras ?? [], opcionesImpresion.comprasSoloFalta) : null} />
      </CambiarSentidoContexto.Provider>
      </ElegirTiraContexto.Provider>
    </div>
    </ContextoFoco>
    </ContextoResaltado>
  );
}
