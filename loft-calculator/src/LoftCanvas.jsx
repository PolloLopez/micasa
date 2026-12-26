// ==========================================================
// VISOR 3D (Three.js)
// ----------------------------------------------------------
// Dibuja la estructura que arma motor/estructura.js.
//
// Para no perder memoria (memory leak) se separa en efectos:
//   1. Montaje: crea UNA sola vez escena, cámara, renderer, controles
//      y el "clic para seleccionar" (raycaster).
//   2. Modelo: cuando cambian los datos, borra el grupo anterior
//      liberando geometrías y texturas (dispose) y dibuja el nuevo.
//   3. Colores y 4. rotación: solo cambian propiedades, no redibujan.
//
// Visibilidad de cada pieza = su CAPA (tipo de pieza) está prendida
// Y todos sus GRUPOS (pared, techo, piso) están visibles.
// ==========================================================

import { useEffect, useMemo, useRef, useState } from 'react';

import * as THREE from 'three';
import { hayDialogoAbierto } from './componentes/useDialogo.js';
import { opcionesJabalconColumna } from './motor/jabalconesColumna.js'; // v1.135
import { caraMasCercana, apoyosDePieza, moverConIman } from './motor/apoyoDePieza.js'; // v1.136; v1.142
import { horizontalEnVanoDeAlLado } from './motor/vanoDeAlLado.js'; // v1.140
import { medidasJabalcon } from './motor/jabalcones.js'; // v1.135
import { useEstadoGuardado } from './hooks/useEstadoGuardado.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { LADOS } from './motor/constantes.js';
import { comodaParaBase, cambiosDeComoda } from './motor/comodidad.js'; // v1.183.5
import { dibujoDelTapial } from './motor/obraCivil.js';
import { CAPAS, AYUDAS, GRUPOS_LEYENDA, CAPAS_TERRENO, CAPAS_MESADAS, CAPAS_MUEBLES, CAPAS_PERSONAS, CAPAS_TABIQUES, CAPAS_INSTALACIONES, COLORES_INICIALES, capaDelProyecto } from './capas.js';

import SelectorColor from './componentes/SelectorColor.jsx';

import { choquesDelMueble, avisoDeChoques } from './motor/interiores.js';
import { listarPiezas } from './motor/estructura.js';
import { geometriaLados, nombreDePared } from './motor/geometria.js';
import { describirPieza } from './descripcionPiezas.js';
import { NOMBRE_TIPO_PIEZA } from './motor/estructura.js';
import { EDICION_VACIA, esVertical as esVerticalPieza } from './motor/edicionPiezas.js'; // v1.131

import { coloresPorPerfil, perfilDePieza } from './motor/coloresPerfil.js';
import { compraDePieza } from './motor/resaltado.js'; // v1.133
import BotonesPerfil from './componentes/BotonesPerfil.jsx'; // v1.133
import PerfilesDeLasElegidas from './componentes/PerfilesDeLasElegidas.jsx'; // v1.189
import PiezaNueva from './componentes/PiezaNueva.jsx'; // v1.191
import { PIEZA_NUEVA_INICIAL, dondeDeLaPiezaNueva } from './motor/partesDeObra.js';
import { INSUMO } from './motor/constantes.js';
import EditorPieza from './componentes/EditorPieza.jsx';
import { apoyoDePieza, apoyoPorPuntas } from './motor/apoyarSobre.js'; // v1.198; v1.209 por puntas
import { nombresExtremos } from './motor/extremosPieza.js'; // v1.184.3
import { PieDeLaEscalera } from './componentes/PanelEscalera.jsx'; // v1.183.3
import { arranqueEnPlanta, largoDelLarguero } from './motor/pieDeEscalera.js'; // v1.183.4; v1.184.1
import { gemeloDeLarguero } from './motor/estructura.js'; // v1.183.4
import CampoNumero from './componentes/CampoNumero.jsx';
import { resumenDeArmado, porcentajeDeHierros, faltaElDia, NO_RECUERDO } from './motor/armado.js'; // v1.208: no recuerdo el día
import { FilaAbertura } from './componentes/AberturasDePared.jsx';
import { tiraDeCadaPedazo, destinosDeTiras, cambiarTiraManual } from './motor/revestimientos.js';
import { tramosConPanel } from './motor/tramosPanel.js'; // v1.96
import { panosPorRevestimiento } from './motor/presupuesto.js';

import { textoDeCodigo } from './motor/hojaDeCorte.js';
import { medirEntre, puntoMasCercanoEnPieza } from './motor/medicion.js';

import { vistasFijas, vistasPorPartes } from './motor/vistasFijas.js';
import { accionPorAltura, ladosQueTapan, lugaresParaUsar, puertasTapadas, textoDePuertaTapada } from './motor/recorrido.js';
import { carasDelTabique } from './motor/tabiques.js';
import { crearPersonasEnEscena } from './personas3d.js';
import { implantacion } from './motor/terreno.js';
import { moduloActivo } from './modulos.js';
import { dibujarTerreno, vaciarTerreno, encuadreTerreno, PARTES_TERRENO } from './terreno3d.js';
import { posicionDelSol, salidaYPuesta, diaDelAnio, direccionDelSol, aberturasConSol, completarSol } from './motor/sol.js';
import PanelSol from './componentes/PanelSol.jsx';
import CrucesDePieza from './componentes/CrucesDePieza.jsx'; // v1.88
import ComoTerminaLaPieza from './componentes/ComoTerminaLaPieza.jsx'; // v1.110
import { aberturaCruda } from './motor/antepecho.js'; // v1.163: la abertura tal como se guardó
import { buscarPiezas, recorridoDeLaPared } from './motor/irAPieza.js'; // v1.115
import { hoy as fechaDeHoy } from './motor/seguimiento.js'; // v1.115 ("hoy" ya es otra cosa en este archivo)
import MedidasDeLaPieza from './componentes/MedidasDeLaPieza.jsx'; // v1.112
import EmpalmeDePieza from './componentes/EmpalmeDePieza.jsx'; // v1.112
import SostenesDeFaja from './componentes/SostenesDeFaja.jsx'; // v1.117
import QuePiezaEs from './componentes/QuePiezaEs.jsx'; // v1.117
import { aceptaSostenes } from './motor/sostenes.js';
import { medidaVista, vaDeCostado, puedeIrDeCostado, perfilDeListaDePieza, esParada } from './motor/uniones.js'; // v1.120; v1.184: el 3D con las medidas de las cuentas
import { esHorizontal, caraDeArriba, diferenciaDeNivel, aPlomoCon } from './motor/alinear.js'; // v1.148: nivelar arriba
import { PAREDES, GRUPOS_FIJOS, CLASES, planosDeParedes, piezasDelGrupo, cuantasPorGrupo, alinearTodo, paredesDePieza } from './motor/gruposDeObra.js'; // v1.149
import { puntasSueltas, nombreDePunta, noLleganPorPoco } from './motor/puntasSueltas.js'; // v1.150
import { perfilesDeReferencia, medidaDesde, corrimientoParaMedida } from './motor/medirAbertura.js'; // v1.156

// v1.185 (auditoría, punto 14): el dibujo del 3D vive en tresD/dibujo.js.
import { enganchesDeLaPieza, COLOR_JUNTAS, MAXIMO_MEDIDAS_FIJAS, MOVIMIENTO_MAXIMO_CLIC, crearMateriales, datosDeTira, tiraTocadaEn, OPACIDADES, CAPAS_SOLO_PANELES, CAPAS_HIERRO, aplicarOpacidad, materialPanel, cartel, dibujarModelo, dibujarCotas, camaraOrtografica, recortarBlanco, textoMedida, vaciarGrupo, CAPA_OCULTA, juntarPuertas, moverPuertasDibujadas, medidasVista, mirarAlFrente } from './tresD/dibujo.js';

/** v1.146: "○ Marcar puesta / ✓ Puesta dd/mm" y el día, para una abertura o un mueble (params.avanceObra). */
function BotonPuestaObra({ clave, avance, onMarcar }) {
  const a = avance?.[clave];
  return (
    <div className="acciones-rapidas">
      {/* v1.161: como en los hierros: el día ahí mismo y ✕ para sacarla. */}
      {a?.instalada ? (
        <span className="btn-ctrl activo puesta-con-dia">
          ✓ Puesta
          <input type="date" aria-label="Día que se puso" value={a.fecha ?? ''} max={fechaDeHoy()}
            onChange={(e) => e.target.value && onMarcar([clave], true, e.target.value)} />
          <button type="button" className="btn-sacar-puesta" title='Sacarle "puesta"' aria-label='Sacarle "puesta"' onClick={() => onMarcar([clave], false, null)}>✕</button>
        </span>
      ) : (
        <button type="button" className="btn-ctrl" onClick={() => onMarcar([clave], true, fechaDeHoy())}>○ Marcar puesta</button>
      )}
    </div>
  );
}

/**
 * v1.156 (Leandro: "las aberturas también debo medirlas desde el exterior del perfil que seleccione, para calcular bien
 * los paños"): elegís un perfil de esa pared (al costado, abajo o arriba de la abertura) y desde qué cara medís, y
 * escribís la distancia hasta la abertura: se corre a ese lugar. Arriba, lo que mide hoy a los perfiles más cercanos.
 */
function MedirAbertura({ abertura, piezas, params, catalogo, onMover }) {
  const refs = useMemo(() => perfilesDeReferencia(abertura, piezas, params, catalogo), [abertura, piezas, params, catalogo]);
  const [elegido, setElegido] = useState(null); // id de la pieza
  const [cara, setCara] = useState('cara');
  if (!refs.length) return null;
  const ref = refs.find((r) => r.pieza.id === elegido) ?? refs.find((r) => r.sentido === 'izquierda') ?? refs[0];
  const nombre = (r) => (NOMBRE_TIPO_PIEZA[r.pieza.tipo] ?? r.pieza.tipo);
  const cm = (v) => `${Math.round(v * 1000) / 10}`.replace('.', ',');
  const SENTIDOS = { izquierda: 'a la izquierda', derecha: 'a la derecha', abajo: 'abajo', arriba: 'arriba' };
  const masCercano = ['izquierda', 'derecha', 'abajo', 'arriba'].map((sentido) => refs.find((r) => r.sentido === sentido)).filter(Boolean);
  // v1.180 (Leandro: "las ventanas deberían poder apoyarse sobre los horizontales"): los perfiles de abajo, de un toque.
  const apoyos = abertura.tipo === 'puerta' ? [] : refs.filter((r) => r.sentido === 'abajo')
    .map((r) => ({ r, hoy: medidaDesde(abertura, params, r, 'cara') })).filter(({ hoy }) => Math.abs(hoy) > 0.0005 && Math.abs(hoy) <= 0.6)
    // v1.191 (Leandro vio el botón dos veces): dos perfiles a la misma altura llevan al mismo lugar: un solo botón, y aviso.
    .reduce((lista, x) => { const igual = lista.find((y) => Math.abs(y.hoy - x.hoy) < 0.002); if (igual) igual.otros.push(x.r); else lista.push({ ...x, otros: [] }); return lista; }, [])
    .slice(0, 2); // los cercanos (no el borde de piso a 1 m)
  // v1.191: las piezas de esta abertura acomodadas a mano no se corren con ella (ver piezasQueQuedanQuietas).
  const acomodadas = Object.entries(params.piezasEditadas ?? {}).filter(([id, e]) => id.startsWith(`ref:${abertura.id}:`)
    && ([e.moverX, e.moverY, e.moverZ, e.recorteInicio, e.recorteFin].some((v) => Math.abs(v ?? 0) > 1e-6) || params.avancePiezas?.[id]?.medidaReal > 0)).length;
  return (
    <div className="medir-abertura">
      {/* v1.180 (Leandro: "tengo Dist. a esquina y también Distancia hasta el costado de la abertura: es confuso"): esto es
          OTRA forma de ubicarla (la que se mide en obra, desde un perfil); cambia lo de arriba. */}
      <h4 className="subtitulo-pared">📏 Ubicarla desde un perfil <small>(lo que medís en obra; cambia la distancia desde la esquina y el antepecho de arriba)</small></h4>
      {apoyos.length > 0 && (
        <div className="apoyar-abertura">
          {apoyos.map(({ r, hoy }) => (
            <button key={r.pieza.id} type="button" className="btn-mini" title="La cara de abajo de la ventana queda sobre la cara de arriba de ese perfil"
              onClick={() => { const { du, dv } = corrimientoParaMedida(abertura, params, r, 'cara', 0); onMover(du, dv); }}>
              ⤓ Apoyarla sobre {nombre(r).toLowerCase()} ({hoy > 0 ? 'baja' : 'sube'} {cm(Math.abs(hoy))} cm)</button>
          ))}
          {apoyos.filter((a) => a.otros.length).map(({ r, otros }) => (
            <small key={`rep-${r.pieza.id}`} className="aviso-repetidas">⚠ {[r, ...otros].map((x) => x.pieza.id).join(' y ')} están a la misma altura en esta pared: ¿una está repetida?</small>
          ))}
          {acomodadas > 0 && <small className="detalle">{acomodadas === 1 ? 'La pieza' : `Las ${acomodadas} piezas`} de esta abertura que acomodaste a mano no se corren con ella.</small>}
        </div>
      )}
      <small className="detalle">Hoy, de la cara de los perfiles: {masCercano.map((r) => `${SENTIDOS[r.sentido]} ${nombre(r).toLowerCase()} ${cm(medidaDesde(abertura, params, r, 'cara'))} cm`).join(' · ')}</small>
      <div className="grid-params">
        <label>Medir desde
          <select value={ref.pieza.id} onChange={(e) => setElegido(e.target.value)}>
            {refs.map((r) => <option key={r.pieza.id} value={r.pieza.id}>{nombre(r)} {SENTIDOS[r.sentido]} ({cm(medidaDesde(abertura, params, r, 'cara'))} cm)</option>)}
          </select>
        </label>
        <label>su
          <select value={cara} onChange={(e) => setCara(e.target.value)}>
            <option value="cara">cara que mira a la abertura</option>
            <option value="eje">eje (el medio)</option>
            <option value="atras">cara de atrás</option>
          </select>
        </label>
        <CampoNumero key={`${abertura.id}-${ref.pieza.id}-${cara}-${abertura.offsetHorizontal}-${abertura.alturaAntepecho}`}
          etiqueta={`Del perfil ${ref.sentido === 'abajo' ? 'a la cara de abajo' : ref.sentido === 'arriba' ? 'a la cara de arriba' : 'al costado'} de la abertura`} unidad="m"
          valor={Number(medidaDesde(abertura, params, ref, cara).toFixed(3))}
          onCambio={(v) => {
            if (v < 0) return 'Tiene que ser 0 o más';
            if (ref.sentido === 'abajo' || ref.sentido === 'arriba') { if (abertura.tipo === 'puerta') return 'Una puerta va al piso: no sube ni baja'; }
            const { du, dv } = corrimientoParaMedida(abertura, params, ref, cara, v);
            return onMover(du, dv);
          }} />
      </div>
    </div>
  );
}

export default function LoftCanvas({
  params, estructura, aberturas, paneles, colores, catalogo, unidad, onCambiarColor, onEliminarPieza, onEditarPieza, codigosCorte = null,
  opacidades, onCambiarOpacidad, capturaRef, onMedidasFijas,
  onActualizarAbertura, onQuitarAbertura, onPegarAbertura, onDuplicarPieza, onMoverAbertura = null,
  onMarcarAvance = null, onMedidaReal = null, // v1.83: armado en obra (fierros puestos y medidas)
  empalmes = null, onCruces = null, onSostenes = null, onAgregadas = null, onPerfilVarias = null, onPerfilNuevoVarias = null, onMoverPieza = null, onAlzarPunta = null, onAlzarPuntas = null, onEliminarVarias = null, onDeCostado = null, onMoverVarias = null, // v1.198: onMoverVarias([{ pieza, mover }])
  // v1.117; v1.118; v1.122 // v1.86: dónde está empalmada cada pieza; enteras, uniones y empalmes elegidos a mano
  perfilesDeTrabajo = [], // v1.87: los perfiles con botón propio al editar una pieza (80×80, C 80×40)
  resaltado = null, cartelResaltado = null, onSoltarResaltado, onElegir, onMoverMueble, onGirarMueble,
  pedidoVerTerreno = 0, // v1.32: cada vez que cambia, la cámara muestra todo el lote
  onCambiarParam = null, // v1.37: (ruta, valor) para el norte desde el panel del sol
  probarEscalera = null, medioBorde = 0.04, // v1.183.3: el pie de la escalera desde la tarjeta de la zanca
  onCambiarInsumo = null, // v1.90: (id, campo, valor) para elegir de qué tira sale un pedazo tocándolo
  onTiraElegida = null, // v1.103: avisa la tira tocada (para marcarla también en Planos)
  tiraPedida = null, // v1.174: una tira tocada en Planos: se marca acá (con los paneles a la vista)
  onPuntas = null, // v1.109: (id, 'desde' | 'hasta', 'cara' | 'eje' | 'afuera') dónde llega cada punta de una agregada
  onIrArmado = null, // v1.130: ir a Obra → Armado (el listado de lo puesto)
  onSobreFaja = null, // v1.130: (ids, sí/no) jabalcones que arrancan sobre la faja que cruzan
  onJabalconColumna = null, // v1.135: (elección, sí/no) un jabalcón en cualquier columna
  onContramarco = null, // v1.136: (abertura) => ids de las piezas del contramarco agregadas a mano
  onVanoDeAlLado = null, // v1.140: (pieza, nueva) => id de la horizontal agregada en el vano de al lado
  onJabalconDosPuntos = null, // v1.144: ({punto, pieza}, {punto, pieza}) => id del jabalcón agregado
  avanceObra = {}, onMarcarObra = null, // v1.146: aberturas y muebles puestos ('abertura:<id>', 'mueble:<id>')
  onNivelar = null, // v1.148: (ids, 'alta' | 'baja' | pieza guía, { marcar, dia }) => error | null
  onAlinearElegidas = null, // v1.149: (ids, { plomo, filas }, { marcar, dia }) => error | null
  asoman = [], onColocarAsoman = null, // v1.161: las que atraviesan el techo o la pared (para avisar en la tarjeta)
  onPegarVarias = null, // v1.212: (lista) pega juntas las que no llegan por poco (un solo Ctrl+Z)
  onPegarPunta = null, // v1.150: ({ pieza, extremo, arreglo }) pega una punta suelta a la pieza más cercana
  onParedesVarias = null, // v1.164: (ids, lado, 'sumar' | 'sacar' | 'app') las paredes de las elegidas, a mano
  onFijarJabalcones = null, // v1.163: "📌 Fijar los jabalcones como están" desde la tarjeta del jabalcón
  onRestaurarPiezas = null, // v1.152: (ids) vuelve a poner piezas sacadas (los tramos de al lado de la elegida)
  piezaPedida = null, // v1.123: { id, vez } la pieza que se pidió ver desde afuera (el "ver" de las que asoman): se elige y se centra
}) {
  const lienzoRef = useRef(null);
  const visorRef = useRef(null); // { grupo, controles, camara, materiales, ... }
  const coloresRef = useRef(colores); // colores iniciales para el montaje
  const [autoRotar, setAutoRotar] = useState(false);
  const [seleccionada, setSeleccionada] = useState(null); // id de la pieza seleccionada
  const seleccionadaRef = useRef(null); // v1.133: para arrastrarla (los eventos del 3D se arman una sola vez)
  seleccionadaRef.current = seleccionada;
  // v1.109: para las pruebas en el navegador (elegir una pieza por su id sin tener que acertarle con el mouse).
  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.__elegirPieza3D = setSeleccionada;
    window.__elegirVarias3D = (ids) => setVarias(ids); // v1.130: para las pruebas (elegir varias sin hacer Shift + clic)
    window.__elegirAbertura3D = (id) => { setSeleccionada(null); setAberturaSeleccionada(id); }; // v1.136: para las pruebas
    // v1.144: para las pruebas, un punto de la obra [x, y, z] en la pantalla (px).
    window.__aPantalla3D = (q) => {
      const v = visorRef.current;
      if (!v) return null;
      const caja = v.renderer.domElement.getBoundingClientRect();
      const p = new THREE.Vector3(...q).project(v.camara);
      return [Math.round(caja.left + ((p.x + 1) / 2) * caja.width), Math.round(caja.top + ((1 - p.y) / 2) * caja.height)];
    };
    // v1.143: para las pruebas, dónde está en la pantalla cada persona (px) y si su grupo se ve.
    window.__personasEnPantalla3D = () => {
      const v = visorRef.current;
      if (!v?.personas) return null;
      const caja = v.renderer.domElement.getBoundingClientRect();
      const lista = [];
      v.personas.grupo.children.forEach((o) => {
        const q = new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3()).project(v.camara);
        lista.push([Math.round(caja.left + ((q.x + 1) / 2) * caja.width), Math.round(caja.top + ((1 - q.y) / 2) * caja.height)]);
      });
      return { visible: v.personas.grupo.visible, lista };
    };
    // v1.132: para las pruebas, las mallas 3D de una pieza (cuántas y dónde).
    window.__mallasDe3D = (id) => {
      const lista = [];
      visorRef.current?.grupo?.traverse((o) => { if (o.isMesh && o.userData?.idPieza === id && !o.userData.manija) {
        o.geometry.computeBoundingBox(); const c = o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld);
        lista.push({ visible: o.visible, opacidad: o.material.opacity, matVisible: o.material.visible, lado: o.material.side, transparente: o.material.transparent, vertices: o.geometry.attributes.position.count, normalNaN: [...o.geometry.attributes.normal?.array ?? []].some(Number.isNaN), posNaN: [...o.geometry.attributes.position.array].some(Number.isNaN), min: c.min.toArray().map((v) => +v.toFixed(3)), max: c.max.toArray().map((v) => +v.toFixed(3)), tipo: o.geometry.type });
      } });
      return lista;
    };
    // v1.126: para las pruebas, mirar de cerca un punto ([x, y, z], a `d` metros, desde `desde` = [dx, dy, dz] sin normalizar).
    // Solo para las pruebas: desde cada punto, hacia el sol, la primera malla que tira sombra (lo que lo tapa).
    window.__queTapaElSol = (puntos) => {
      const visor = visorRef.current;
      const hacia = visor.sol.position.clone().sub(visor.sol.target.position).normalize();
      const mallas = [];
      visor.escena.traverse((o) => { if (o.isMesh && o.castShadow && o.visible) mallas.push(o); });
      const rayo = new THREE.Raycaster();
      return puntos.map((p) => {
        rayo.set(new THREE.Vector3(...p), hacia);
        const tope = rayo.intersectObjects(mallas, false)[0];
        if (!tope) return { p, tapa: null };
        const o = tope.object;
        const nombre = Object.entries(visor.materiales).find(([, m]) => m === o.material)?.[0]
          ?? Object.entries(visor.materialesPanel ?? {}).find(([, m]) => m === o.material || Object.values(m ?? {}).includes?.(o.material))?.[0] ?? o.material?.type;
        return { p, tapa: nombre, d: Number(tope.distance.toFixed(2)), donde: tope.point.toArray().map((v) => Number(v.toFixed(2))), datos: JSON.stringify(o.userData).slice(0, 120) };
      });
    };
    window.__mirarA3D = (punto, d = 1.5, desde = [1, 0.4, 1]) => {
      const visor = visorRef.current;
      if (!visor?.controles) return;
      const largo = Math.hypot(...desde) || 1;
      visor.controles.target.set(...punto);
      visor.camara.position.set(...punto.map((v, i) => v + (desde[i] / largo) * d));
      visor.controles.update();
      visor.pedirCuadro?.();
    };
  }, []);
  const [cruceActivo, setCruceActivo] = useState(null); // v1.88: clave del cruce tocado en el 3D
  const conCruces = Boolean(onCruces);
  // v1.89 (Leandro: "seleccionar varias para registrar como instaladas, más rápido… manteniendo apretado Shift"):
  // Shift + clic suma o saca una pieza de las elegidas; en el celular, el botón "☑ Varias" hace lo mismo con cada toque.
  const [varias, setVarias] = useState([]);
  // v1.198: lo que pasó al apoyar piezas sobre lo de abajo (para avisarlo).
  const [avisoApoyo, setAvisoApoyo] = useState(null);
  const [diaVarias, setDiaVarias] = useState(() => fechaDeHoy()); // v1.115: el día para marcar puestas las elegidas
  const [buscandoPieza, setBuscandoPieza] = useState(false); // v1.115: "🔎 Ir a pieza"
  const [textoBuscarPieza, setTextoBuscarPieza] = useState('');
  const [modoVarias, setModoVarias] = useState(false);
  const modoVariasRef = useRef(false);
  modoVariasRef.current = modoVarias && Boolean(onMarcarAvance);
  const variasSet = useMemo(() => new Set(varias), [varias]);
  const onMarcarAvanceRef = useRef(onMarcarAvance);
  onMarcarAvanceRef.current = onMarcarAvance;
  const piezasPorId = useMemo(() => new Map(listarPiezas(estructura).map((p) => [p.id, p])), [estructura]);
  // v1.150 (Leandro: "¿qué hay de perfiles que no los veo soldados a otros?"): las puntas que no tocan nada.
  const correasApoyadas = (params.uniones?.enteras?.vigasCorreas ?? 'apoyadas') === 'apoyadas';
  // v1.185: + las que "no llegan por poco" (una columna 4,5 cm debajo de la viga que la tendría que sostener).
  const sueltas = useMemo(() => {
    if (params.tipoProyecto !== 'construccion') return [];
    const todas = [...piezasPorId.values()];
    const deVerdad = puntasSueltas(todas, catalogo, { apoyadas: correasApoyadas ? ['correa-techo'] : [] });
    const ya = new Set(deVerdad.map((x) => `${x.pieza.id}:${x.extremo}`));
    return [...deVerdad, ...noLleganPorPoco(todas, catalogo).filter((x) => !ya.has(`${x.pieza.id}:${x.extremo}`))];
  }, [params.tipoProyecto, piezasPorId, catalogo, correasApoyadas]);
  const [verSueltas, setVerSueltas] = useState(false);
  const [listaSueltasAbierta, setListaSueltasAbierta] = useState(false); // v1.183.2: arranca plegada (solo el título)
  // Esc suelta las elegidas (y apaga "☑ Varias").
  useEffect(() => {
    if (!varias.length && !modoVarias) return undefined;
    const alTeclear = (ev) => {
      if (ev.key !== 'Escape' || ev.target.closest?.('input, select, textarea')) return;
      setVarias([]); setModoVarias(false);
    };
    window.addEventListener('keydown', alTeclear);
    return () => window.removeEventListener('keydown', alTeclear);
  }, [varias.length, modoVarias]);
  // v1.133 (Leandro: "el botón Delete debe eliminar la pieza"): Supr / Delete elimina la elegida (Ctrl+Z la vuelve).
  useEffect(() => {
    if (!seleccionada || !onEliminarPieza) return undefined;
    const alTeclear = (ev) => {
      if (ev.key !== 'Delete' || ev.target.closest?.('input, select, textarea, [contenteditable="true"]')) return;
      ev.preventDefault();
      onEliminarPieza(seleccionada);
      setSeleccionada(null);
    };
    window.addEventListener('keydown', alTeclear);
    return () => window.removeEventListener('keydown', alTeclear);
  }, [seleccionada, onEliminarPieza]);
  useEffect(() => { setMoviendoPieza(false); }, [seleccionada]); // v1.133: "Mover" se apaga al cambiar de pieza
  // Si una elegida deja de existir (ej. pasó a ser entera o se cortó en tramos), se suelta.
  useEffect(() => {
    if (varias.some((id) => !piezasPorId.has(id))) setVarias((v) => v.filter((id) => piezasPorId.has(id)));
  }, [piezasPorId, varias]); // v1.88: (booleano, así el 3D no se redibuja cada vez que App se vuelve a dibujar)
  const [editandoId, setEditandoId] = useState(null); // pieza con el formulario de edición abierto
  const [aberturaSeleccionada, setAberturaSeleccionada] = useState(null); // id de la abertura tocada (v1.16)
  const [tiraElegida, setTiraElegida] = useState(null); // v1.65: { lado, cara, x, h } la tira de panel tocada
  // v1.103 (Leandro: "no muestra bien cuál es el seleccionado… en el 3D, las listas y los planos"): App la sabe para los planos.
  useEffect(() => { onTiraElegida?.(tiraElegida); }, [tiraElegida]); // eslint-disable-line react-hooks/exhaustive-deps
  // v1.174: la tira tocada en Planos se elige acá (se ve su contorno y su tarjeta); se prenden los paneles si estaban apagados.
  useEffect(() => {
    if (!tiraPedida) return;
    const { cuando: _c, ...tira } = tiraPedida; // eslint-disable-line no-unused-vars
    setTiraElegida(tira);
    setCapas((c) => (c.paneles ? c : { ...c, paneles: true }));
  }, [tiraPedida]); // eslint-disable-line react-hooks/exhaustive-deps
  // v1.67 (Leandro: "el cartel de selección me tapa mucho el 3D"): más chico y se puede plegar a solo su título.
  const [seleccionPlegada, setSeleccionPlegada] = useEstadoGuardado('seleccionPlegada', false, (v) => typeof v === 'boolean');
  // v1.135: la barra de las piezas elegidas (Varias) se puede plegar a una línea.
  const [variasPlegada, setVariasPlegada] = useEstadoGuardado('variasPlegada', false, (v) => typeof v === 'boolean');
  // v1.134: la leyenda de colores por perfil se puede plegar (queda solo "▸ Perfiles").
  const [leyendaPerfilesPlegada, setLeyendaPerfilesPlegada] = useEstadoGuardado('leyendaPerfilesPlegada', false, (v) => typeof v === 'boolean');
  // v1.148 (Leandro: "la tarjeta de selección sigue siendo molesta y tapa bastante"):
  //  - compacta de entrada: el título y lo de todos los días (puesta, medida ok…); "⋯" muestra el resto y se acuerda;
  //  - se arrastra desde el título a donde moleste menos (se acuerda; doble clic en el título la vuelve a su lugar);
  //  - más transparente mientras no tenga el mouse encima.
  const [seleccionCompleta, setSeleccionCompleta] = useEstadoGuardado('seleccionCompleta', false, (v) => typeof v === 'boolean');
  const [posSeleccion, setPosSeleccion] = useEstadoGuardado('posSeleccion', null,
    (v) => v === null || (Number.isFinite(v?.x) && Number.isFinite(v?.y)));
  const arrastrarSeleccion = (e) => {
    // Solo desde la cabecera, y no al tocar un botón o un campo.
    // v1.161 (Leandro: "en el celular no puedo seleccionar lo que tiene escrito"): se arrastra SOLO desde la manija ⠿; el
    // resto de la tarjeta queda para tocar y seleccionar el texto.
    if (e.button !== 0 || !e.target.closest('.agarrar-tarjeta')) return;
    const tarjeta = e.currentTarget;
    const caja = tarjeta.offsetParent?.getBoundingClientRect();
    if (!caja) return;
    const r = tarjeta.getBoundingClientRect();
    const dx = e.clientX - r.left;
    const dy = e.clientY - r.top;
    const entre = (v, min, max) => Math.max(min, Math.min(max, v));
    const mover = (ev) => setPosSeleccion({ x: Math.round(entre(ev.clientX - caja.left - dx, 0, caja.width - 120)),
      y: Math.round(entre(ev.clientY - caja.top - dy, 0, caja.height - 40)) });
    const soltar = () => { window.removeEventListener('pointermove', mover); window.removeEventListener('pointerup', soltar); };
    window.addEventListener('pointermove', mover);
    window.addEventListener('pointerup', soltar);
    e.preventDefault();
  };
  /** Lo común de las tarjetas de selección (pieza, abertura, panel, mueble, persona). */
  const propsSeleccion = (etiqueta, { compactable = true } = {}) => ({
    className: `seleccion no-print${seleccionPlegada ? ' plegada' : ''}${compactable && !seleccionCompleta ? ' compacta' : ''}`,
    role: 'dialog', 'aria-label': etiqueta,
    style: posSeleccion ? { left: posSeleccion.x, top: posSeleccion.y } : undefined,
    onPointerDown: arrastrarSeleccion,
    onDoubleClick: (e) => { if (e.target.closest('.agarrar-tarjeta')) setPosSeleccion(null); },
  });
  const botonPlegar = (<>
    <span className="agarrar-tarjeta" role="button" tabIndex={-1} title="Arrastrá desde acá para mover la tarjeta (doble toque: a su lugar)" aria-label="Mover la tarjeta">⠿</span>
    {!seleccionPlegada && (
      <button type="button" className="btn-cerrar boton-completa" onClick={() => setSeleccionCompleta((v) => !v)} aria-expanded={seleccionCompleta}
        title={seleccionCompleta ? 'Ver solo lo de todos los días' : 'Ver todo (perfil, medidas, editar…)'}>{seleccionCompleta ? '−' : '⋯'}</button>
    )}
    <button type="button" className="btn-cerrar" onClick={() => setSeleccionPlegada((v) => !v)} aria-expanded={!seleccionPlegada}
      aria-label={seleccionPlegada ? 'Ver el detalle' : 'Achicar a solo el título'} title={seleccionPlegada ? 'Ver el detalle' : 'Achicar'}>
      {seleccionPlegada ? '▾' : '▴'}
    </button>
  </>);
  // v1.49: mover la abertura elegida (como los muebles: recién con "✥ Mover").
  const [moviendoAbertura, setMoviendoAbertura] = useState(false);
  const [avisoAbertura, setAvisoAbertura] = useState(null);
  const aberturaRef = useRef({ id: null, moviendo: false });
  aberturaRef.current = { id: aberturaSeleccionada, moviendo: moviendoAbertura && aberturaSeleccionada !== null };
  const moverAberturaRef = useRef(null);
  moverAberturaRef.current = (id, du, dv) => setAvisoAbertura(onMoverAbertura?.(id, du, dv) ?? null);
  // Medir (v1.16): modo activo y puntos tocados { a, piezaA, b, piezaB, resultado }.
  const [midiendo, setMidiendo] = useState(false);
  const [medida, setMedida] = useState(null);
  // v1.28: medidas que quedan fijas (📌) para verlas juntas y que salgan en el PDF. Son de esta sesión
  // (no se guardan en el proyecto: si cambian las medidas de la obra, quedarían viejas).
  const [medidasFijas, setMedidasFijas] = useState([]);
  const medidasFijasRef = useRef(medidasFijas);
  medidasFijasRef.current = medidasFijas;
  const paramsRef = useRef(params); // para las vistas fijas (la foto se saca fuera del render)
  paramsRef.current = params;
  const estructuraRef = useRef(estructura); // v1.65: para saber qué tira se tocó (el clic se maneja fuera del render)
  estructuraRef.current = estructura;
  // v1.65: los datos de la tira elegida (con los tipos de panel de la obra; null si ya no existe).
  const datosTira = tiraElegida ? datosDeTira(estructura, new Map((paneles ?? []).map((p) => [p.id, { tipo: p }])), tiraElegida) : null;
  // v1.90 (Leandro: elegir los reusos de tiras "tocando en Solo paneles"): de qué tira entera sale cada pedazo de la tocada.
  const tipoTocado = datosTira?.tipo?.cobro === 'tira' && datosTira.tipo.venta !== 'estandar' ? datosTira.tipo : null;
  const tirasDelTipoTocado = useMemo(() => (tipoTocado ? tiraDeCadaPedazo(tipoTocado, panosPorRevestimiento(estructura)[tipoTocado.id] ?? []) : null),
    [tipoTocado, estructura]);
  const pedazosTocados = tirasDelTipoTocado && datosTira && !datosTira.tira.placa
    ? tirasDelTipoTocado.pedazosDe(datosTira.donde).filter((l) => Math.abs(l.x0 - datosTira.tira.x0) < 0.005).sort((a, b) => a.y0 - b.y0) : [];
  const metros = (n) => `${n.toFixed(2).replace('.', ',')} m`;
  const midiendoRef = useRef(false);
  // v1.144 (Leandro: "los jabalcones al crearlo debo marcar los dos puntos y luego ingresar medidas reales").
  const [creandoJabalcon, setCreandoJabalcon] = useState(false);
  const [puntoJabalcon, setPuntoJabalcon] = useState(null); // { punto, pieza } el primer toque
  const [piezaNueva, setPiezaNueva] = useState(PIEZA_NUEVA_INICIAL); // v1.191: qué pieza se agrega con los dos puntos
  const jabalconRef = useRef({ activo: false, primero: null, crear: null });
  const [verJabalconesColumna, setVerJabalconesColumna] = useState(false); // v1.144: la lista de jabalcones de la columna, abierta
  // v1.145 (Leandro: "debo poder seleccionar 'alinear a:' y seleccionar a cuál se alinean"): las piezas que se van a alinear
  // con la próxima que se toque.
  const [alineando, setAlineando] = useState(null); // v1.148: { ids, modo: 'nivelar' } | null (esperando el toque de la guía)
  const alinearRef = useRef({ ids: null, crear: null });
  const [alturaVarias, setAlturaVarias] = useState({ desde: 'piso' }); // v1.145: desde qué piso se mide la altura de Varias
  const detallesJabalconesRef = useRef(null);
  const portapapelesRef = useRef(null); // lo copiado con Ctrl+C: { clase: 'abertura' | 'pieza', dato }
  const [avisoVisor, setAvisoVisor] = useState(null); // texto corto ("Copiado: …")
  // Partes visibles: cada pared, el techo y los pisos (con sus hierros).
  const [muebleElegido, setMuebleElegido] = useState(null); // v1.42.1: el mueble tocado en el 3D (abre su ficha)
  // v1.44: vista realista: paneles sólidos, sombras, reflejos suaves, colores de cámara y sin las ayudas de dibujo.
  const [realista, setRealista] = useEstadoGuardado('vistaRealista', false, (v) => typeof v === 'boolean');
  // v1.44: los manejadores del montaje leen lo último por refs (el efecto de montaje corre una sola vez).
  const muebleElegidoRef = useRef(null);
  muebleElegidoRef.current = muebleElegido;
  const moverMuebleRef = useRef(onMoverMueble);
  moverMuebleRef.current = onMoverMueble;
  // v1.131: arrastrar una punta = recortarla o alargarla (se guarda como pieza editada, igual que en el formulario).
  const editarPuntaRef = useRef(null);
  // v1.133: mover la pieza entera ([dx, dy, dz]) y, con imán, llevar cada punta a la cara de lo que cruza (a menos de 30 cm).
  const moverPiezaArrastrada = useRef(null);
  moverPiezaArrastrada.current = onEditarPieza && !modoVarias ? (pieza, mover, conIman) => {
    const ed = { ...EDICION_VACIA, ...(params.piezasEditadas?.[pieza.id] ?? {}) };
    const cm = (n) => Math.round(n * 1000) / 1000;
    ed.moverX = cm(ed.moverX + mover[0]); ed.moverY = cm(ed.moverY + mover[1]); ed.moverZ = cm(ed.moverZ + mover[2]);
    if (conIman) {
      const movida = { ...pieza, desde: pieza.desde.map((v, i) => v + mover[i]), hasta: pieza.hasta.map((v, i) => v + mover[i]) };
      const caras = enganchesDeLaPieza(movida, piezasDeLaVistaRef.current, catalogoRef.current).filter((x) => x.texto.startsWith('cara'));
      const cercana = (s0) => caras.filter((x) => Math.abs(x.s - s0) <= 0.3).sort((a, b) => Math.abs(a.s - s0) - Math.abs(b.s - s0))[0];
      const d = pieza.hasta.map((v, i) => (v - pieza.desde[i]) / pieza.largo);
      const corrida = (extremo) => { const antes = !String(pieza.id).includes('~') ? pieza.ejeAntes?.[extremo] : null;
        return antes ? pieza[extremo].reduce((a, v, i) => a + (v - antes[i]) * d[i], 0) : 0; };
      const a = cercana(0);
      const b = cercana(pieza.largo);
      if (a) ed.recorteInicio = cm(ed.recorteInicio + a.s + corrida('desde'));
      if (b) ed.recorteFin = cm(ed.recorteFin - (b.s - pieza.largo + corrida('hasta')));
    }
    onEditarPieza(pieza.id, ed);
  } : null;
  editarPuntaRef.current = onEditarPieza && !modoVarias ? (pieza, extremo, t) => {
    const ed = { ...EDICION_VACIA, ...(params.piezasEditadas?.[pieza.id] ?? {}) };
    const cm = (n) => Math.round(n * 1000) / 1000;
    // El recorte se aplica ANTES de las uniones: se cuenta desde dónde estaba esa punta antes de que la corten en un cruce
    // (ejeAntes), así la punta queda donde se soltó. Un tramo ("X~2") se edita después de las uniones: desde donde está.
    const d = pieza.hasta.map((v, i) => (v - pieza.desde[i]) / pieza.largo);
    const antes = !String(pieza.id).includes('~') ? pieza.ejeAntes?.[extremo] : null;
    const corrida = antes ? pieza[extremo].reduce((a, v, i) => a + (v - antes[i]) * d[i], 0) : 0;
    const delta = t + corrida;
    if (extremo === 'desde') ed.recorteInicio = cm(ed.recorteInicio + delta); // + = la punta va hacia adentro (más corta)
    else ed.recorteFin = cm(ed.recorteFin - delta);
    onEditarPieza(pieza.id, ed);
  } : null;
  const piezaPorIdRef = useRef(() => null);
  const piezasDeLaVistaRef = useRef([]);
  const catalogoRef = useRef(catalogo);
  catalogoRef.current = catalogo;
  // v1.45: el mueble se mueve solo después de apretar "✥ Mover" (tocarlo solo abre su ficha: antes se corría sin querer).
  const [moviendoMueble, setMoviendoMueble] = useState(false);
  // v1.133 (Leandro: "también deberían moverse como los electrodomésticos, y tener opción de imán o que conserven el
  // largo"): mover la pieza elegida arrastrándola (en el plano de su pared, o en horizontal si no es de una pared).
  const [moviendoPieza, setMoviendoPieza] = useState(false);
  const [iman, setIman] = useState(true);
  // v1.148: al nivelar, ¿quedan también marcadas puestas (ese día) y con la medida verificada? Se acuerda.
  const [nivelarYMarcar, setNivelarYMarcar] = useEstadoGuardado('nivelarYMarcar', true, (v) => typeof v === 'boolean');
  const moviendoPiezaRef = useRef(false);
  moviendoPiezaRef.current = moviendoPieza;
  const imanRef = useRef(true);
  imanRef.current = iman;
  const moviendoRef = useRef(false);
  moviendoRef.current = moviendoMueble && muebleElegido !== null;
  // v1.45: personas. La elegida camina hasta lo que toques; "manejar" = con el teclado; "primera" = ver con sus ojos.
  const [personaElegida, setPersonaElegida] = useState(null);
  const [modoPersona, setModoPersona] = useState(null); // null | 'manejar' | 'primera'
  const [avisoPersona, setAvisoPersona] = useState(null);
  const personaRef = useRef({ id: null, modo: null });
  personaRef.current = { id: personaElegida, modo: modoPersona };
  // v1.45: las paredes que quedan entre la cámara y la casa se ocultan (como en Los Sims), recordado en este navegador.
  const [verAdentro, setVerAdentro] = useEstadoGuardado('ocultarParedesQueTapan', true, (v) => typeof v === 'boolean');
  const verAdentroRef = useRef(verAdentro);
  verAdentroRef.current = verAdentro;
  const [gruposVisibles, setGruposVisibles] = useState({ A: true, B: true, C: true, D: true, techo: true, piso: true, piso2: true, escalera: true, grada: true });
  const [capas, setCapas] = useState(() => ({
    ...Object.fromEntries(Object.keys(CAPAS).map((clave) => [clave, true])),
    juntas: true, // líneas de las tiras/placas de los paneles (v1.16)
    bajoTierra: true, // v1.45.1: lo enterrado (pilotines y zapatas bajo el suelo)
    etiquetasAberturas: true, // número de cada abertura (v1.16)
    etiquetasParedes: true, // v1.33.1: Frente, Lateral…
    etiquetasMesadas: true, // v1.38.1
    etiquetasTabiques: true, // v1.41
    etiquetasMuebles: true,
    personas: true, // v1.143: personas y animales
    etiquetasTerreno: false, // v1.33.1: línea municipal, calle, pozo, pilar…; v1.79: apagadas de fábrica (pedido de Leandro: tapaban el 3D)
    cotas: false, // v1.28: largo, ancho y altos (en el PDF se pueden pedir aunque estén apagadas)
    medidasFijas: true, // v1.28: las medidas fijadas con 📌
    ...Object.fromEntries(CAPAS_TERRENO.map((c) => [c, true])), // v1.34.3: cada parte del terreno
    terrenoTapial: false, // v1.82 (Leandro: "el tapial debe ser más fácil desactivar, o por defecto desactivado"): se prende en Capas → Terreno
  }));

  // v1.44: redibujar el modelo con partes ocultas (para las fotos por partes). null = como está en pantalla.
  const redibujarRef = useRef(null);
  redibujarRef.current = (ocultar) => {
    const visor = visorRef.current;
    if (!visor || !estructura) return;
    vaciarGrupo(visor.grupo);
    visor.corte.version += 1; // v1.45: hay que volver a ver qué paredes tapan
    const limpio = ocultar !== null;
    dibujarModelo(visor.grupo, visor.materiales, visor.materialesPanel, {
      params, estructura, aberturas, capas: capasVista, gruposVisibles: limpio ? { ...gruposVisibles, ...ocultar } : gruposVisibles,
      seleccionada: limpio ? null : seleccionada, catalogo, aberturaSeleccionada: limpio ? null : aberturaSeleccionada,
      medida: limpio ? null : medida, resaltado: limpio ? null : resaltado, medidasFijas: limpio ? [] : medidasFijas,
      perfiles: perfilesVista, opacidadHierros: opacidadesVista.hierros, tiraElegida: limpio ? null : tiraElegida,
    });
    juntarPuertas(visor);
  };

  // v1.44: lo que se dibuja de verdad: en la vista realista, sin ayudas (juntas, cotas, etiquetas, medidas) y todo sólido.
  // v1.59: "Ver estructura de hierro": sin maderas, revestimientos, aberturas ni muebles (los marcos, montantes y
  // perfiles C a la vista). No toca las casillas de Capas: al apagarlo vuelve todo como estaba.
  const [soloHierro, setSoloHierro] = useState(false);
  // v1.143: ocultar personas, animales y muebles de un toque (queda la obra con sus aberturas); se acuerda.
  const [sinGenteNiMuebles, setSinGenteNiMuebles] = useEstadoGuardado('sinGenteNiMuebles', false, (v) => typeof v === 'boolean');
  // v1.81 (Leandro: "ver la vista solo paneles, para ver los recortes"): solo los revestimientos con sus juntas (dónde
  // termina cada tira y cada tramo) y las aberturas; sin hierros, OSB, muebles, terreno ni personas. Es lo contrario de
  // "Solo hierro" (prender uno apaga el otro).
  const [soloPaneles, setSoloPaneles] = useState(false);
  // v1.83 (Leandro: "marcar qué fierros fueron ya instalados"): el color de cada pieza dice si ya está puesta.
  const [verAvance, setVerAvance] = useState(false);
  const [verSoldaduras, setVerSoldaduras] = useState(false); // v1.108: un cubito en cada unión soldada
  const avancePiezas = useMemo(() => params.avancePiezas ?? {}, [params.avancePiezas]); // v1.184.3: estable entre dibujos (linter)
  const puedeEditarPiezas = Boolean(onEditarPieza); // v1.184.3: para las manijas (sin rehacer el dibujo en cada cambio de App)
  // v1.107 (Leandro: "la leyenda del avance no se actualiza como el indicador"): daba el % de PIEZAS (con madera, mesadas y
  // tabiques) y el indicador el % de METROS de hierro. Ahora los dos dicen el mismo: el de la estructura de hierro.
  const resumenAvance = useMemo(() => (verAvance && estructura ? {
    ...resumenDeArmado(listarPiezas(estructura), avancePiezas), porcentajeHierro: porcentajeDeHierros(listarPiezas(estructura), avancePiezas),
  } : null), [verAvance, estructura, avancePiezas]);
  const [verAyudaVisor, setVerAyudaVisor] = useState(false); // v1.63: la ayuda de cómo moverse, con "?"
  const [menuBarra, setMenuBarra] = useState(false);
  const [verPieZanca, setVerPieZanca] = useState(false); // v1.183.3: el pie de la escalera en la tarjeta de la zanca
  useEffect(() => { setVerPieZanca(false); }, [seleccionada]); // se cierra al elegir otra pieza // v1.183.1: el menú "⋯ Más" de la barra del 3D
  const capasVista = useMemo(() => {
    const base0 = realista
      ? { ...capas, juntas: false, cotas: false, medidasFijas: false, etiquetasParedes: false, etiquetasAberturas: false,
        etiquetasTerreno: false, etiquetasMesadas: false, etiquetasTabiques: false, etiquetasMuebles: false }
      : capas;
    // v1.143 (Leandro: "que queden estructura y aberturas"): el botón "Sin gente ni muebles" los apaga sin tocar las casillas.
    const base = sinGenteNiMuebles ? { ...base0, muebles: false, etiquetasMuebles: false, personas: false } : base0;
    // v1.62: también sin mesadas (de mampostería), sin las instalaciones y sin personas ni perros (ver el efecto de abajo).
    return soloHierro
      ? { ...base, paneles: false, osb: false, aberturas: false, escalones: false, muebles: false, tapasMesada: false, placasTabiques: false,
        // v1.64 (Leandro): los tabiques (el baño de montantes PGC) tampoco: no son de la estructura de hierro.
        tabiques: false, etiquetasTabiques: false, personas: false, // v1.143
        chapa: false, juntas: false, madera: false, mesadas: false, etiquetasMesadas: false, etiquetasMuebles: false,
        instElectrica: false, instAgua: false, instDesague: false, instGas: false }
      : soloPaneles
        ? { ...Object.fromEntries(Object.entries(base).map(([k, v]) => [k, CAPAS_SOLO_PANELES.has(k) ? (k === 'juntas' ? true : v) : false])),
          numerosTiras: true } // v1.82: cada pedazo dice de qué tira entera sale
        : base;
  }, [realista, capas, soloHierro, soloPaneles, sinGenteNiMuebles]);
  // v1.81: con "Solo paneles", los paneles casi opacos (para leer las juntas y los cortes).
  const opacidadesVista = useMemo(() => (realista ? { ...opacidades, paneles: 1, osb: 1, hierros: 1 }
    : soloPaneles ? { ...opacidades, paneles: Math.max(opacidades.paneles ?? 0, 0.9) } : opacidades), [realista, opacidades, soloPaneles]);
  // v1.55: "Color por perfil": la lista de perfiles en uso con su color (también es la leyenda). null = color por función.
  // v1.62 (pedido de Leandro: "el mismo 80x80x2 de dos colores es confuso"): de fábrica prendido. Clave nueva para
  // que también se prenda en los navegadores que lo tenían guardado apagado (antes venía apagado).
  const [colorPorPerfil, setColorPorPerfil] = useEstadoGuardado('colorPorPerfil.v162', true, (v) => typeof v === 'boolean');
  // v1.85 (Leandro: "no actualiza los colores de las piezas"): el color de cada perfil se elige tocando su cuadradito en
  // la leyenda (se recuerda en este navegador, como los de Capas).
  const [coloresPerfil, setColoresPerfil] = useEstadoGuardado('coloresPerfil', {}, (v) => v !== null && typeof v === 'object' && !Array.isArray(v)
    && Object.values(v).every((c) => /^#[0-9a-f]{6}$/i.test(c)));
  const perfilesVista = useMemo(() => (colorPorPerfil && estructura ? coloresPorPerfil(listarPiezas(estructura), catalogo, coloresPerfil) : null),
    [colorPorPerfil, estructura, catalogo, coloresPerfil]);

  // 1) MONTAJE: una sola vez.
  useEffect(() => {
    const contenedor = lienzoRef.current;
    const ancho = contenedor.clientWidth || 800;
    const alto = contenedor.clientHeight || 500;

    const escena = new THREE.Scene();
    escena.background = new THREE.Color(0x0f172a);

    const camara = new THREE.PerspectiveCamera(45, ancho / alto, 0.1, 1000);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(ancho, alto);
    contenedor.appendChild(renderer.domElement);

    const controles = new OrbitControls(camara, renderer.domElement);
    controles.enableDamping = true; // movimiento suave
    controles.dampingFactor = 0.05;
    controles.autoRotateSpeed = 2;
    // v1.40.1: la rueda acerca hacia donde está el mouse (no siempre al centro) y el doble clic elige el punto
    // alrededor del cual se gira (antes giraba siempre alrededor del medio de la obra).
    controles.zoomToCursor = true;

    const ambiente = new THREE.AmbientLight(0xffffff, 0.85);
    escena.add(ambiente);
    // v1.44: luz de cielo (arriba celeste, abajo tierra) para la vista realista; apagada en la vista de siempre.
    const cielo = new THREE.HemisphereLight(0xdbeafe, 0x6b5b45, 0);
    escena.add(cielo);
    const luz = new THREE.DirectionalLight(0xffffff, 1);
    luz.position.set(10, 20, 10);
    escena.add(luz);
    // v1.37: el sol (con sombras), apagado hasta que se abre "☀ Sol". Y un piso invisible que solo recibe sombras.
    const sol = new THREE.DirectionalLight(0xfff4e0, 2.2);
    sol.castShadow = true;
    // (v1.100: esto solo no alcanza: three.js elige qué tira sombra con las capas de la CÁMARA, no las de la luz. Ver
    // dibujarConSombras más abajo.)
    sol.shadow.camera.layers.enable(CAPA_OCULTA);
    sol.shadow.mapSize.set(2048, 2048);
    sol.shadow.bias = -0.0005;
    sol.visible = false;
    escena.add(sol, sol.target);
    // Piso claro (sobre el fondo oscuro una sombra negra no se vería). Con terreno, recibe el lote.
    const pisoSombras = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshStandardMaterial({ color: '#94a3b8' }));
    pisoSombras.rotation.x = -Math.PI / 2;
    pisoSombras.position.y = -0.01;
    pisoSombras.receiveShadow = true;
    pisoSombras.visible = false;
    escena.add(pisoSombras);
    // Sombras prendidas desde el arranque: prenderlas después obliga a recompilar todos los materiales.
    // Mientras el sol está apagado no hay ninguna luz que tire sombra, así que no cuestan nada.
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    const grilla = new THREE.GridHelper(30, 30, 0x475569, 0x1e293b);
    escena.add(grilla);

    const grupo = new THREE.Group();
    escena.add(grupo);
    const grupoCotas = new THREE.Group(); // v1.28: cotas generales, aparte (ver dibujarCotas)
    escena.add(grupoCotas);
    const grupoTerreno = new THREE.Group(); // v1.32: terreno, aparte (no entra en el encuadre de las vistas fijas)
    escena.add(grupoTerreno);
    const materiales = crearMateriales(coloresRef.current);

    // v1.45: personas, teclado y primera persona.
    const personas = crearPersonasEnEscena(escena);
    const teclas = new Set(); // teclas apretadas ahora (para caminar con el teclado)
    const primera = { yaw: 0, pitch: 0, mirando: null, guardada: null }; // hacia dónde mira y la cámara de antes
    const corte = { version: 0, aplicado: '' }; // qué paredes están ocultas ahora

    /**
     * Oculta lo de las paredes (y el techo) que quedan entre la cámara y la casa; `ninguna` = mostrar todo.
     * En primera persona (`sinCarteles`) no se oculta ninguna pared pero sí los carteles de afuera (tapaban la vista).
     */
    const aplicarCorte = (ninguna = false, sinCarteles = false) => {
      const tapan = ninguna || !verAdentroRef.current || !paramsRef.current || paramsRef.current.tipoProyecto !== 'construccion'
        ? new Set() : ladosQueTapan(paramsRef.current, camara.position.toArray());
      const clave = `${corte.version}|${[...tapan].sort().join('')}|${sinCarteles}`;
      if (clave === corte.aplicado) return;
      corte.aplicado = clave;
      // v1.49.0: lo que tapa no se apaga (visible = false): pasa a la "capa" 1, que la cámara no dibuja pero el sol sí
      // usa para las sombras. Así, con "Ver adentro", la luz sigue entrando solo por las aberturas.
      grupo.children.forEach((o) => {
        const lados = o.userData.ladosPared;
        if (!lados) return;
        const oculto = lados.every((l) => tapan.has(l)) || (sinCarteles && o.isSprite);
        o.traverse((x) => x.layers.set(oculto ? CAPA_OCULTA : 0));
      });
    };

    /** Dirección en la planta según las teclas (W/S adelante y atrás, A/D a los costados) mirando hacia `rumbo`. */
    const avanceDeTeclas = (rumbo) => {
      const adelante = (teclas.has('w') || teclas.has('arrowup') ? 1 : 0) - (teclas.has('s') || teclas.has('arrowdown') ? 1 : 0);
      const costado = (teclas.has('d') || teclas.has('arrowright') ? 1 : 0) - (teclas.has('a') || teclas.has('arrowleft') ? 1 : 0);
      if (!adelante && !costado) return null;
      const f = [Math.sin(rumbo), Math.cos(rumbo)]; // hacia donde mira
      const d = [-f[1], f[0]]; // su derecha (girando de +z hacia −x)
      const v = [f[0] * adelante + d[0] * costado, f[1] * adelante + d[1] * costado];
      const n = Math.hypot(...v);
      return [v[0] / n, v[1] / n];
    };

    // v1.75: DIBUJAR A PEDIDO. Antes se dibujaba la escena 60 veces por segundo aunque nada se moviera (y aunque el 3D
    // estuviera oculto): gastaba batería. Ahora el bucle sigue (es barato: mueve personas, puertas y la cámara) pero
    // `renderer.render` solo se llama si algo cambió:
    //   - cuadrosPendientes > 0: lo pide React al cambiar algo (useEffect de abajo), el mouse, el teclado o el tamaño;
    //   - o cambió la "firma" de lo que se mueve solo: la cámara (girar, inercia, primera persona), las personas y
    //     perros (caminar, poses) y las puertas de los tabiques.
    // v1.100 (Leandro: "al mover la hora del sol me toma que el techo no está y al mediodía tengo 100 % de sol adentro;
    // debería entrar por las aberturas únicamente"). Con "Adentro" (o recorriendo), el techo y las paredes que tapan
    // pasan a la capa oculta. three.js calcula las sombras con las capas de la cámara que dibuja, así que lo oculto
    // dejaba de tirar sombra: sin techo, el sol del mediodía entraba por todos lados.
    // Arreglo: con el sol prendido, primero se dibuja un cuadro de 1×1 píxel con la cámara viendo TAMBIÉN la capa
    // oculta (ahí se calculan las sombras, con todo), y después el cuadro de verdad sin recalcularlas.
    const objetivoSombras = new THREE.WebGLRenderTarget(1, 1);
    const dibujarConSombras = (cam) => {
      const conSol = sol.visible && sol.castShadow;
      renderer.shadowMap.autoUpdate = !conSol;
      if (conSol) {
        cam.layers.enable(CAPA_OCULTA);
        renderer.shadowMap.needsUpdate = true;
        renderer.setRenderTarget(objetivoSombras);
        renderer.render(escena, cam);
        renderer.setRenderTarget(null);
        cam.layers.disable(CAPA_OCULTA);
      }
      renderer.render(escena, cam);
    };
    let cuadrosPendientes = 2;
    const pedirCuadro = () => { cuadrosPendientes = Math.max(cuadrosPendientes, 2); }; // 2: por si algo termina de acomodarse
    let firmaAnterior = null;
    let cuadrosDibujados = 0; // para las pruebas (ver window.__cuadros3D)
    const sumarObjeto = (o) => o.position.x * 1.3 + o.position.y * 1.7 + o.position.z * 1.9
      + o.rotation.x * 2.3 + o.rotation.y * 2.9 + o.rotation.z * 3.1 + o.scale.y * 0.7 + (o.visible ? 0.5 : 0);
    const firmaDeMovimiento = () => {
      let f = sumarObjeto(camara) + camara.quaternion.x * 5 + camara.quaternion.y * 7 + camara.quaternion.w * 11 + camara.zoom;
      if (personas.grupo.visible) personas.grupo.traverse((o) => { f += sumarObjeto(o); });
      (visorRef.current?.puertasDibujadas ?? []).forEach((p) => { f += sumarObjeto(p); });
      // Redondeada: la inercia de la cámara y las poses se acercan a su lugar de a poquito (para siempre, en teoría);
      // por debajo de un milímetro no se nota y no vale la pena dibujar.
      return Math.round(f * 1e3);
    };

    const reloj = new THREE.Clock();
    let idCuadro;
    const animar = () => {
      idCuadro = requestAnimationFrame(animar);
      const dt = Math.min(reloj.getDelta(), 0.1);
      const { id, modo } = personaRef.current;
      let control = null;
      if (id !== null && modo === 'primera') {
        control = { id, avance: avanceDeTeclas(primera.yaw), rumbo: primera.yaw, correr: teclas.has('shift'), agachada: teclas.has('c') };
      } else if (id !== null && modo === 'manejar') {
        // En tercera persona, "adelante" es hacia donde mira la cámara.
        const mira = new THREE.Vector3();
        camara.getWorldDirection(mira);
        control = { id, avance: avanceDeTeclas(Math.atan2(mira.x, mira.z)), correr: teclas.has('shift'), agachada: teclas.has('c') };
      }
      const antes = id !== null ? personas.estado(id) : null;
      personas.actualizar(dt, control);
      if (visorRef.current) moverPuertasDibujadas(visorRef.current);
      const ahora = id !== null ? personas.estado(id) : null;
      if (ahora && modo === 'primera') {
        // La cámara en sus ojos, mirando hacia donde se arrastró el mouse.
        camara.position.set(ahora.x, ahora.y + ahora.ojos, ahora.z);
        const cp = Math.cos(primera.pitch);
        camara.lookAt(ahora.x + Math.sin(primera.yaw) * cp, ahora.y + ahora.ojos + Math.sin(primera.pitch), ahora.z + Math.cos(primera.yaw) * cp);
      } else {
        if (ahora && antes && modo === 'manejar') {
          // La cámara la acompaña (se corre lo mismo que ella).
          const d = new THREE.Vector3(ahora.x - antes.x, 0, ahora.z - antes.z);
          camara.position.add(d);
          controles.target.add(d);
        }
        controles.update();
      }
      aplicarCorte(modo === 'primera', modo === 'primera');
      // Con el 3D oculto ("Ocultar 3D" o el celular en Datos) no se dibuja nada; al volver, el ResizeObserver pide cuadro.
      if (contenedor.clientWidth === 0) return;
      const firma = firmaDeMovimiento();
      // Object.is: si algo da NaN (ej. la cámara con el visor de ancho 0), NaN !== NaN dibujaría siempre.
      if (cuadrosPendientes > 0 || !Object.is(firma, firmaAnterior)) {
        dibujarConSombras(camara);
        cuadrosDibujados += 1;
        cuadrosPendientes = Math.max(0, cuadrosPendientes - 1);
        firmaAnterior = firma;
      }
    };
    animar();
    if (typeof window !== 'undefined') window.__cuadros3D = () => cuadrosDibujados;
    // El mouse, la rueda y el teclado pueden cambiar lo que se ve (resaltar al pasar, elegir, mover un mueble).
    const alInteractuar = () => pedirCuadro();
    ['pointermove', 'pointerdown', 'pointerup', 'pointerleave', 'wheel'].forEach((ev) => renderer.domElement.addEventListener(ev, alInteractuar, { passive: true }));
    window.addEventListener('keydown', alInteractuar);

    const alTeclaAbajo = (ev) => {
      if (hayDialogoAbierto() || ev.target.closest?.('input, select, textarea')) return;
      const k = ev.key.toLowerCase();
      const { id, modo } = personaRef.current;
      if (id !== null && modo && ['w', 'a', 's', 'd', 'c', 'shift', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
        ev.preventDefault();
        teclas.add(k);
      }
    };
    const alTeclaArriba = (ev) => teclas.delete(ev.key.toLowerCase());
    const alPerderFoco = () => teclas.clear();
    window.addEventListener('keydown', alTeclaAbajo);
    window.addEventListener('keyup', alTeclaArriba);
    window.addEventListener('blur', alPerderFoco);

    const observador = new ResizeObserver(() => {
      const w = contenedor.clientWidth;
      const h = contenedor.clientHeight;
      if (w > 0 && h > 0) {
        camara.aspect = w / h;
        camara.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
      pedirCuadro(); // al cambiar el tamaño, el lienzo queda en blanco hasta el próximo dibujo
    });
    observador.observe(contenedor);

    // Clic para seleccionar: se lanza un "rayo" desde la cámara por el punto
    // clickeado y se toma el primer hierro que toca (los paneles se ignoran).
    const rayo = new THREE.Raycaster();
    let inicioClic = null;
    // v1.44: arrastrar el mueble elegido sobre su piso. Mientras se arrastra se mueve solo el dibujo; al soltar se
    // guarda (App convierte lo movido en distancias a las paredes).
    let arrastre = null;
    const puntoEnPantalla = (ev) => {
      const caja = renderer.domElement.getBoundingClientRect();
      return new THREE.Vector2(((ev.clientX - caja.left) / caja.width) * 2 - 1, -((ev.clientY - caja.top) / caja.height) * 2 + 1);
    };
    const grupoDeMueble = (obj) => { for (let o = obj; o; o = o.parent) if (o.userData?.idMueble !== undefined) return o; return null; };
    const alApretar = (ev) => {
      inicioClic = [ev.clientX, ev.clientY];
      if (personaRef.current.modo === 'primera') { // en primera persona, arrastrar = mirar alrededor
        primera.mirando = [ev.clientX, ev.clientY];
        renderer.domElement.setPointerCapture?.(ev.pointerId);
        return;
      }
      // v1.131: arrastrar una punta de la pieza elegida (la bolita naranja), a lo largo de la pieza.
      if (ev.button === 0 && editarPuntaRef.current) {
        rayo.setFromCamera(puntoEnPantalla(ev), camara);
        let bolita = rayo.intersectObjects(grupo.children, true).find((i) => i.object.userData?.manija)?.object;
        // v1.138 (Leandro: "cuando arrastro una punta no lo mueve, tampoco se acorta"): la bolita es chica y, desde la 1.136,
        // apretar sobre el caño mueve la pieza entera (y el imán la volvía a dejar igual). Ahora, a menos de 28 px de una
        // bolita en la PANTALLA, se agarra esa punta aunque no se le acierte justo.
        if (!bolita) {
          const caja = renderer.domElement.getBoundingClientRect();
          const enPantalla = (v) => { const q = v.clone().project(camara); return [caja.left + ((q.x + 1) / 2) * caja.width, caja.top + ((1 - q.y) / 2) * caja.height]; };
          const bolitas = [];
          grupo.traverse((o) => { if (o.userData?.manija) bolitas.push(o); });
          bolita = bolitas.map((o) => { const [px, py] = enPantalla(o.getWorldPosition(new THREE.Vector3()));
            return { o, d: Math.hypot(px - ev.clientX, py - ev.clientY) }; }).filter((x) => x.d < 28).sort((x, y) => x.d - y.d)[0]?.o ?? null;
        }
        const pieza = bolita ? piezaPorIdRef.current(bolita.userData.idPieza) : null;
        if (bolita && pieza) {
          const a = new THREE.Vector3(...pieza.desde);
          const b = new THREE.Vector3(...pieza.hasta);
          const d = b.clone().sub(a).normalize();
          const punta = bolita.userData.manija === 'desde' ? a : b;
          // Un plano que contiene la pieza y mira lo más posible a la cámara: ahí cae el mouse.
          const hacia = camara.position.clone().sub(punta);
          const normal = hacia.sub(d.clone().multiplyScalar(hacia.dot(d))).normalize();
          const plano = new THREE.Plane().setFromNormalAndCoplanarPoint(normal, punta);
          arrastre = { tipo: 'punta', bolita, pieza, extremo: bolita.userData.manija, plano, punta: punta.clone(), d, t: 0,
            enganches: enganchesDeLaPieza(pieza, piezasDeLaVistaRef.current, catalogoRef.current), cartel: null };
          controles.enabled = false;
          renderer.domElement.setPointerCapture?.(ev.pointerId);
          return;
        }
      }
      // v1.192 (Leandro: "para mover una pieza, seleccionándola y manteniendo Ctrl apretado… y cambiar el largo con otra
      // tecla"): Alt + arrastrar sobre la pieza elegida estira (o acorta) la punta más cercana al toque, sin prender "Mover".
      if (ev.button === 0 && ev.altKey && !ev.shiftKey && seleccionadaRef.current && editarPuntaRef.current) {
        rayo.setFromCamera(puntoEnPantalla(ev), camara);
        const toque = rayo.intersectObjects(grupo.children, true).find((i) => i.object.isMesh && i.object.userData?.idPieza === seleccionadaRef.current);
        const pieza = toque ? piezaPorIdRef.current(seleccionadaRef.current) : null;
        if (toque && pieza) {
          const a = new THREE.Vector3(...pieza.desde);
          const b = new THREE.Vector3(...pieza.hasta);
          const extremo = toque.point.distanceTo(a) <= toque.point.distanceTo(b) ? 'desde' : 'hasta';
          const punta = extremo === 'desde' ? a : b;
          const d = b.clone().sub(a).normalize();
          const hacia = camara.position.clone().sub(punta);
          const normal = hacia.sub(d.clone().multiplyScalar(hacia.dot(d))).normalize();
          // Una bolita de muestra mientras se arrastra (se saca al soltar).
          const bolita = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), new THREE.MeshBasicMaterial({ color: 0xf97316 }));
          bolita.position.copy(punta);
          grupo.add(bolita);
          arrastre = { tipo: 'punta', bolita, bolitaTemporal: true, pieza, extremo, plano: new THREE.Plane().setFromNormalAndCoplanarPoint(normal, punta),
            punta: punta.clone(), d, t: 0, enganches: enganchesDeLaPieza(pieza, piezasDeLaVistaRef.current, catalogoRef.current), cartel: null };
          controles.enabled = false;
          renderer.domElement.setPointerCapture?.(ev.pointerId);
          return;
        }
      }
      // v1.133: con "Mover" prendido, arrastrar la pieza elegida entera.
      // v1.136 (Leandro: "las piezas debería poder moverlas en los perfiles, arrastrándolas"): la pieza ELEGIDA se
      // arrastra directo (sin "Mover"). Arranca "pendiente": recién se mueve si el mouse corre más de 6 px (así un clic
      // sigue siendo un clic). Con imán se desliza a lo largo del perfil donde apoya (ver motor/apoyoDePieza.js).
      // v1.152: solo con "✥ Mover" prendido (antes, cualquier toque que corría 6 px la movía sin querer).
      // v1.192: o manteniendo Ctrl apretado (sin prender "Mover"; si la pieza no estaba elegida, se elige).
      const conCtrl = ev.ctrlKey || ev.metaKey;
      if (ev.button === 0 && !ev.shiftKey && (seleccionadaRef.current || conCtrl) && moverPiezaArrastrada.current && (moviendoPiezaRef.current || conCtrl)) {
        rayo.setFromCamera(puntoEnPantalla(ev), camara);
        const toque = rayo.intersectObjects(grupo.children, true).find((i) => i.object.isMesh && !i.object.userData?.manija && !i.object.userData?.cruce
          && (conCtrl ? i.object.userData?.idPieza : i.object.userData?.idPieza === seleccionadaRef.current));
        const idTocada = toque?.object.userData.idPieza;
        const pieza = toque ? piezaPorIdRef.current(idTocada) : null;
        if (pieza && conCtrl && idTocada !== seleccionadaRef.current) setSeleccionada(idTocada);
        if (toque && pieza) {
          // Una pieza de una pared se mueve en el plano de la pared; las demás, en horizontal.
          const lado = pieza.grupos?.find((g) => LADOS.includes(g));
          const geo = lado ? geometriaLados(paramsRef.current)[lado] : null;
          const normal = geo ? new THREE.Vector3(-geo.direccion[1], 0, geo.direccion[0]) : new THREE.Vector3(0, 1, 0);
          const plano = new THREE.Plane().setFromNormalAndCoplanarPoint(normal, toque.point);
          const mallas = [];
          grupo.traverse((o) => { if (o.userData?.idPieza === pieza.id) mallas.push({ o, desde: o.position.clone() }); });
          const apoyos = imanRef.current ? apoyosDePieza(pieza, piezasDeLaVistaRef.current) : []; // v1.142: todos
          arrastre = { tipo: 'pieza', pieza, plano, inicio: toque.point.clone(), mallas, mover: [0, 0, 0], cartel: null,
            apoyos, apoyo: null, pendiente: !moviendoPiezaRef.current, pantalla: [ev.clientX, ev.clientY] };
          controles.enabled = false;
          renderer.domElement.setPointerCapture?.(ev.pointerId);
          return;
        }
      }
      // v1.49: arrastrar la abertura elegida a lo largo de su pared (y hacia arriba o abajo, las ventanas).
      if (aberturaRef.current.moviendo && ev.button === 0) {
        rayo.setFromCamera(puntoEnPantalla(ev), camara);
        const toque = rayo.intersectObjects(grupo.children, true).find((i) => i.object.userData.idAbertura === aberturaRef.current.id);
        if (!toque) return;
        const malla = toque.object;
        const [dx, dz] = malla.userData.direccionPared;
        const normal = new THREE.Vector3(-dz, 0, dx); // perpendicular a la pared
        const plano = new THREE.Plane().setFromNormalAndCoplanarPoint(normal, toque.point);
        const inicio = toque.point.clone();
        arrastre = { tipo: 'abertura', malla, plano, inicio, desde: malla.position.clone(), direccion: [dx, dz], du: 0, dv: 0 };
        controles.enabled = false;
        renderer.domElement.setPointerCapture?.(ev.pointerId);
        return;
      }
      const elegido = muebleElegidoRef.current;
      if (elegido === null || ev.button !== 0 || !moviendoRef.current) return;
      rayo.setFromCamera(puntoEnPantalla(ev), camara);
      const toque = rayo.intersectObjects(grupo.children, true).find((i) => i.object.isMesh && grupoDeMueble(i.object)?.userData.idMueble === elegido);
      if (!toque) return;
      const grupoMueble = grupoDeMueble(toque.object);
      const plano = new THREE.Plane(new THREE.Vector3(0, 1, 0), -grupoMueble.position.y);
      const inicio = new THREE.Vector3();
      if (!rayo.ray.intersectPlane(plano, inicio)) return;
      arrastre = { grupoMueble, plano, inicio, desde: grupoMueble.position.clone(), dx: 0, dz: 0 };
      controles.enabled = false; // mientras se arrastra el mueble, la cámara no gira
      renderer.domElement.setPointerCapture?.(ev.pointerId);
    };
    const alMover = (ev) => {
      if (primera.mirando) {
        primera.yaw -= (ev.clientX - primera.mirando[0]) * 0.005;
        primera.pitch = Math.max(-1.3, Math.min(1.3, primera.pitch - (ev.clientY - primera.mirando[1]) * 0.005));
        primera.mirando = [ev.clientX, ev.clientY];
        return;
      }
      if (!arrastre) return;
      rayo.setFromCamera(puntoEnPantalla(ev), camara);
      const ahora = new THREE.Vector3();
      if (!rayo.ray.intersectPlane(arrastre.plano, ahora)) return;
      if (arrastre.tipo === 'pieza') {
        if (arrastre.pendiente) {
          if (Math.hypot(ev.clientX - arrastre.pantalla[0], ev.clientY - arrastre.pantalla[1]) < 6) return;
          arrastre.pendiente = false;
        }
        const dl = ahora.clone().sub(arrastre.inicio);
        arrastre.mover = [dl.x, dl.y, dl.z].map((v) => Math.round(v * 100) / 100); // de a 1 cm
        // v1.136: con imán, solo a lo largo del perfil donde apoya (sube o baja por la columna, corre por la faja).
        // v1.142: por el apoyo que va para donde arrastrás; si ninguno, libre.
        ({ mover: arrastre.mover, apoyo: arrastre.apoyo } = moverConIman(arrastre.mover, arrastre.apoyos));
        arrastre.mallas.forEach(({ o, desde }) => o.position.set(desde.x + arrastre.mover[0], desde.y + arrastre.mover[1], desde.z + arrastre.mover[2]));
        if (arrastre.cartel) { grupo.remove(arrastre.cartel); arrastre.cartel.material.map.dispose(); arrastre.cartel.material.dispose(); }
        const cm = (v) => `${Math.round(v * 100)}`;
        // v1.161 (Leandro: "debería decirme la distancia a la cara más próxima del siguiente perfil"): a la vista mientras se arrastra.
        const vecina = caraMasCercana(arrastre.pieza, arrastre.mover, piezasDeLaVistaRef.current, catalogoRef.current);
        const aLaVecina = vecina ? ` · ${vecina.distancia < 0 ? 'pisa' : 'a'} ${(Math.abs(vecina.distancia) * 100).toFixed(1).replace('.', ',')} cm de ${(NOMBRE_TIPO_PIEZA[vecina.con.tipo] ?? 'otro perfil').toLowerCase()}` : '';
        arrastre.cartel = cartel((arrastre.apoyo
          ? `sobre ${(NOMBRE_TIPO_PIEZA[arrastre.apoyo.apoyo.tipo] ?? 'el perfil').toLowerCase()}: ${cm(Math.hypot(...arrastre.mover))} cm`
          : `↔ ${cm(Math.hypot(arrastre.mover[0], arrastre.mover[2]))} cm · ↕ ${cm(arrastre.mover[1])} cm`) + aLaVecina, false);
        const k = Math.min(1, Math.max(0.12, camara.position.distanceTo(ahora) / 9));
        arrastre.cartel.scale.set((vecina ? 4.2 : 2.4) * k, 0.45 * k, 1);
        arrastre.cartel.position.copy(ahora).add(new THREE.Vector3(0, 0.35 * k + 0.08, 0));
        grupo.add(arrastre.cartel);
        pedirCuadro();
        return;
      }
      if (arrastre.tipo === 'punta') {
        // Cuánto se corre la punta sobre la pieza (+ = hacia "hasta"); se engancha a la cara o al eje de lo que cruza.
        let t = ahora.clone().sub(arrastre.punta).dot(arrastre.d);
        const cerca = arrastre.enganches.map((x) => ({ ...x, t: x.s - (arrastre.extremo === 'desde' ? 0 : arrastre.pieza.largo) }))
          .filter((x) => Math.abs(x.t - t) < 0.05).sort((x, y) => Math.abs(x.t - t) - Math.abs(y.t - t))[0];
        t = cerca ? cerca.t : Math.round(t * 100) / 100; // si no, de a 1 cm
        arrastre.t = t;
        arrastre.bolita.position.copy(arrastre.punta.clone().add(arrastre.d.clone().multiplyScalar(t)));
        const largo = arrastre.pieza.largo + (arrastre.extremo === 'desde' ? -t : t);
        if (arrastre.cartel) { grupo.remove(arrastre.cartel); arrastre.cartel.material.map.dispose(); arrastre.cartel.material.dispose(); }
        arrastre.cartel = cartel(`${largo.toFixed(2).replace('.', ',')} m${cerca ? ` · ${cerca.texto}` : ''}`, false);
        // Del mismo tamaño en pantalla aunque se mire de cerca o de lejos.
        const k = Math.min(1, Math.max(0.12, camara.position.distanceTo(arrastre.bolita.position) / 9));
        arrastre.cartel.scale.set(2.4 * k, 0.45 * k, 1);
        arrastre.cartel.position.copy(arrastre.bolita.position).add(new THREE.Vector3(0, 0.35 * k + 0.08, 0));
        grupo.add(arrastre.cartel);
        pedirCuadro();
        return;
      }
      if (arrastre.tipo === 'abertura') {
        const d = ahora.clone().sub(arrastre.inicio);
        const [dx, dz] = arrastre.direccion;
        arrastre.du = Math.round((d.x * dx + d.z * dz) * 100) / 100; // de a 1 cm, a lo largo de la pared
        arrastre.dv = Math.round(d.y * 100) / 100;
        arrastre.malla.position.set(arrastre.desde.x + dx * arrastre.du, arrastre.desde.y + arrastre.dv, arrastre.desde.z + dz * arrastre.du);
        return;
      }
      arrastre.dx = Math.round((ahora.x - arrastre.inicio.x) * 100) / 100; // de a 1 cm
      arrastre.dz = Math.round((ahora.z - arrastre.inicio.z) * 100) / 100;
      arrastre.grupoMueble.position.set(arrastre.desde.x + arrastre.dx, arrastre.desde.y, arrastre.desde.z + arrastre.dz);
    };
    const alSoltar = (ev) => {
      if (primera.mirando) { primera.mirando = null; inicioClic = null; return; }
      if (arrastre?.tipo === 'pieza') {
        const { pieza, mover, pendiente } = arrastre;
        // v1.136: no se llegó a arrastrar (fue un clic sobre la pieza elegida): sigue como un clic normal.
        if (pendiente) { arrastre = null; controles.enabled = true; return; }
        if (arrastre.cartel) grupo.remove(arrastre.cartel);
        arrastre = null;
        controles.enabled = true;
        inicioClic = null;
        if (mover.some((v) => Math.abs(v) >= 0.005)) moverPiezaArrastrada.current?.(pieza, mover, imanRef.current);
        return;
      }
      if (arrastre?.tipo === 'punta') {
        const { pieza, extremo, t } = arrastre;
        if (arrastre.cartel) grupo.remove(arrastre.cartel);
        if (arrastre.bolitaTemporal) { grupo.remove(arrastre.bolita); arrastre.bolita.geometry.dispose(); arrastre.bolita.material.dispose(); }
        arrastre = null;
        controles.enabled = true;
        inicioClic = null;
        if (Math.abs(t) >= 0.005) editarPuntaRef.current?.(pieza, extremo, t);
        return;
      }
      if (arrastre?.tipo === 'abertura') {
        const { du, dv } = arrastre;
        arrastre = null;
        controles.enabled = true;
        inicioClic = null;
        if (Math.abs(du) + Math.abs(dv) > 0) moverAberturaRef.current?.(aberturaRef.current.id, du, dv);
        setMoviendoAbertura(false);
        return;
      }
      if (arrastre) {
        const { dx, dz } = arrastre;
        arrastre = null;
        controles.enabled = true;
        inicioClic = null;
        if (Math.abs(dx) + Math.abs(dz) > 0) moverMuebleRef.current?.(muebleElegidoRef.current, dx, dz);
        setMoviendoMueble(false); // v1.45: al soltarlo queda quieto otra vez
        return;
      }
      if (!inicioClic) return;
      const movido = Math.hypot(ev.clientX - inicioClic[0], ev.clientY - inicioClic[1]);
      inicioClic = null;
      if (movido > MOVIMIENTO_MAXIMO_CLIC) return; // fue un arrastre para orbitar
      const caja = renderer.domElement.getBoundingClientRect();
      const punto = new THREE.Vector2(
        ((ev.clientX - caja.left) / caja.width) * 2 - 1,
        -((ev.clientY - caja.top) / caja.height) * 2 + 1
      );
      rayo.setFromCamera(punto, camara);
      // Recursivo: los paneles son grupos (dos caras). Solo mallas (no carteles ni líneas).
      const tocados = rayo.intersectObjects(grupo.children, true).filter((i) => i.object.isMesh);

      // v1.148: "Nivelar con…": la primera pieza tocada (que no sea de las elegidas) es la guía.
      if (alinearRef.current.ids) {
        const guia = tocados.find((i) => i.object.userData?.pieza && !i.object.userData.manija
          && !alinearRef.current.ids.includes(i.object.userData.pieza.id))?.object.userData.pieza;
        if (guia) alinearRef.current.crear?.(alinearRef.current.ids, guia);
        return;
      }
      // v1.144: "＋ Jabalcón (2 puntos)": dos toques sobre hierros (cada punto va al eje de la pieza tocada, de a 1 cm).
      if (jabalconRef.current.activo) {
        const hierro = tocados.find((i) => i.object.userData?.pieza && !i.object.userData.manija);
        if (!hierro) return;
        const pieza = hierro.object.userData.pieza;
        const q = puntoMasCercanoEnPieza(pieza, hierro.point.toArray()).map((v) => Math.round(v * 100) / 100);
        const primero = jabalconRef.current.primero;
        if (!primero) { setPuntoJabalcon({ punto: q, pieza }); return; }
        if (pieza.id === primero.pieza.id) return; // las dos puntas en piezas distintas
        jabalconRef.current.crear?.(primero, { punto: q, pieza });
        return;
      }
      if (midiendoRef.current) {
        // Medir: el primer objeto tocado; si es un hierro, el punto va a su eje.
        const primero = tocados[0];
        if (!primero) return;
        const pieza = primero.object.userData.pieza ?? null;
        const q = pieza ? puntoMasCercanoEnPieza(pieza, primero.point.toArray()) : primero.point.toArray();
        setMedida((prev) => (!prev || prev.b
          ? { a: q, piezaA: pieza }
          : { ...prev, b: q, piezaB: pieza, resultado: medirEntre(prev.a, q, prev.piezaA, pieza) }));
        return;
      }

      // v1.45: tocar una persona la elige; con una elegida, tocar el piso o algo la manda ahí.
      // v1.143 (Leandro: "en solo hierro clickeo sobre humanos o animales"): el rayo no mira si el GRUPO está oculto, solo
      // cada malla; con las personas ocultas no se las puede tocar.
      const tocadaPersona = personas.grupo.visible
        ? rayo.intersectObject(personas.grupo, true).find((i) => i.object.isMesh && i.object.visible) : null;
      const idPersona = tocadaPersona ? personas.idDe(tocadaPersona.object) : null;
      if (idPersona !== null) {
        setPersonaElegida(idPersona);
        setMuebleElegido(null);
        setSeleccionada(null);
        setAberturaSeleccionada(null);
        return;
      }
      const { id: personaActual } = personaRef.current;
      if (personaActual !== null) {
        const est = personas.estado(personaActual);
        const visibles = tocados.filter((i) => i.object.visible && i.object.parent?.visible !== false);
        let punto = visibles[0]?.point ?? null;
        if (!punto) {
          punto = new THREE.Vector3();
          if (!rayo.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -est.y), punto)) return;
        }
        // v1.49: si se tocó una cama, un sillón, una silla, el inodoro o la ducha, va y lo usa (se sienta, se acuesta…).
        let idMueble = null;
        for (let o = visibles[0]?.object; o; o = o.parent) if (o.userData?.idMueble !== undefined) { idMueble = o.userData.idMueble; break; }
        const mueble = idMueble !== null ? (paramsRef.current.muebles ?? []).find((m) => m.id === idMueble) : null;
        // v1.61: cada lugar del mueble (los cuerpos del sillón, los lados de la cama): va al primero libre.
        const usos = mueble && (mueble.nivel ?? 'piso') === est.nivel ? lugaresParaUsar(paramsRef.current, mueble) : [];
        // v1.50: si no llega, va lo más cerca que puede y dice por qué (por ejemplo, una puerta tapada por la mesada).
        // v1.51.1: en palabras claras: a qué no llega, cuánto le faltó y qué traba cada puerta (de qué lado y cuánto lugar deja).
        const explicar = (r, destino) => {
          if (r === true) return null;
          if (r?.ocupado) return `${mueble?.nombre || 'Ese mueble'} está ocupado: no queda lugar libre.`; // v1.61
          const tabiques = paramsRef.current.tabiques ?? [];
          const tapadas = puertasTapadas(paramsRef.current, est.nivel).map((x) => {
            const t = tabiques.find((tb) => tb.nombre === x.tabique);
            return `No pasa por la puerta de ${x.tabique}. ${textoDePuertaTapada(x, t ? carasDelTabique(t) : undefined)}`;
          });
          const falta = r ? ` Se quedó a ${r.falta.toFixed(2).replace('.', ',')} m.` : '';
          return `No puede llegar ${destino}.${falta}${tapadas.length ? ` ${tapadas.join(' ')}` : ' Algo le corta el paso (muebles, mesadas o tabiques sin puerta).'}`;
        };
        if (usos.length > 0) {
          setAvisoPersona(explicar(personas.ordenar(personaActual, usos[0].acercarse, { usos }), `a ${mueble.nombre || 'ese mueble'}`));
          return;
        }
        const accion = visibles[0] ? accionPorAltura(punto.y - est.y, est.altura) : null;
        setAvisoPersona(explicar(personas.ordenar(personaActual, [punto.x, punto.z], { accion, mirarA: [punto.x, punto.z] }), mueble ? `a ${mueble.nombre}` : 'ahí'));
        return;
      }

      // v1.42.1: también los muebles (el id está en el grupo del mueble, no en cada caja).
      const idMuebleDe = (obj) => { for (let o = obj; o; o = o.parent) if (o.userData?.idMueble !== undefined) return o.userData.idMueble; return null; };
      const primero = tocados.find((i) => i.object.userData.idPieza || i.object.userData.idAbertura || idMuebleDe(i.object) !== null);
      // v1.192 (Leandro: "no puedo quitar el pedazo que queda atravesando la ventana"): la caja de la abertura tapaba los
      // hierros que pasan por el vano. Si detrás de ella (a menos de 30 cm) hay un hierro, se elige el hierro.
      const hierroDetras = primero?.object.userData.idAbertura
        ? tocados.find((i) => i.object.userData.idPieza && !i.object.userData.manija && i.distance - primero.distance < 0.3) : null;
      const tocado = hierroDetras ?? primero;
      // v1.65: si no se tocó un hierro, una abertura ni un mueble, ¿se tocó un panel? (el primero que se ve)
      const visible = (o) => { for (let x = o; x; x = x.parent) if (x.visible === false) return false; return true; };
      const enPanel = !tocado ? tocados.find((i) => i.object.userData.panelPared && visible(i.object)) : null;
      setTiraElegida(enPanel ? tiraTocadaEn(estructuraRef.current, enPanel) : null);
      // v1.89: con Shift (o "☑ Varias" prendido), tocar una pieza la suma o la saca de las elegidas.
      if ((ev.shiftKey || modoVariasRef.current) && onMarcarAvanceRef.current) {
        const id = tocado?.object.userData.idPieza;
        if (id && !tocado.object.userData.cruce) setVarias((v) => (v.includes(id) ? v.filter((x) => x !== id) : [...v, id]));
        return;
      }
      setSeleccionada(tocado?.object.userData.idPieza ?? null);
      setCruceActivo(tocado?.object.userData.cruce ?? null); // v1.88
      setAberturaSeleccionada(tocado?.object.userData.idAbertura ?? null);
      setMuebleElegido(tocado && !tocado.object.userData.idPieza && !tocado.object.userData.idAbertura ? idMuebleDe(tocado.object) : null);
    };
    renderer.domElement.addEventListener('pointerdown', alApretar);
    renderer.domElement.addEventListener('pointermove', alMover);
    renderer.domElement.addEventListener('pointerup', alSoltar);

    // v1.40.1: doble clic sobre algo = girar alrededor de ese punto (el centro se corre suave, en ~0,3 s).
    let animacionCentro = null;
    const alDobleClic = (ev) => {
      const caja = renderer.domElement.getBoundingClientRect();
      const punto = new THREE.Vector2(((ev.clientX - caja.left) / caja.width) * 2 - 1, -((ev.clientY - caja.top) / caja.height) * 2 + 1);
      rayo.setFromCamera(punto, camara);
      const tocado = rayo.intersectObjects(grupo.children, true).find((i) => i.object.isMesh);
      if (!tocado) return;
      // Los dos clics del doble clic no son para seleccionar: se deshace la selección que hicieron.
      setSeleccionada(null);
      setAberturaSeleccionada(null);
      const desde = controles.target.clone();
      const hasta = tocado.point.clone();
      const inicio = performance.now();
      cancelAnimationFrame(animacionCentro);
      const paso = () => {
        const t = Math.min(1, (performance.now() - inicio) / 300);
        const nuevo = desde.clone().lerp(hasta, t);
        camara.position.add(nuevo.clone().sub(controles.target)); // la cámara acompaña: no salta la vista
        controles.target.copy(nuevo);
        controles.update();
        if (t < 1) animacionCentro = requestAnimationFrame(paso);
      };
      paso();
    };
    renderer.domElement.addEventListener('dblclick', alDobleClic);

    // v1.28: fotos para el PDF, con fondo blanco y sin grilla: la vista actual y, si se piden,
    // las vistas fijas (frente, lateral, arriba) con cámara ortográfica. Se dibuja y se lee en el
    // mismo momento (WebGL borra el lienzo después de mostrarlo).
    const capturar = ({ conCotas = false, conVistasFijas = false, conVistasPartes = false } = {}) => {
      const fondo = escena.background;
      const cotasVisibles = grupoCotas.visible;
      escena.background = new THREE.Color(0xffffff);
      const grillaVisible = grilla.visible; // v1.32: con terreno la grilla ya está apagada
      grilla.visible = false;
      if (conCotas) grupoCotas.visible = true;
      const personasVisibles = personas.grupo.visible;
      // Cada foto se recorta al dibujo (sin el blanco de alrededor): en el PDF la obra sale más grande.
      const foto = (cam) => { dibujarConSombras(cam); return recortarBlanco(renderer.domElement); };
      // La vista actual con la misma forma que en pantalla, pero de al menos 1200 px de ancho
      // (en el celular el visor es chico y la foto salía borrosa).
      const tamanio = renderer.getSize(new THREE.Vector2());
      if (tamanio.x > 0 && tamanio.x < 1200) renderer.setSize(1200, Math.round(1200 / camara.aspect), false);
      const fotos = { actual: foto(camara), fijas: [] };
      renderer.setSize(tamanio.x, tamanio.y, false);
      // v1.45: las vistas fijas y por partes van sin personas y con todas las paredes (las que tapan se ven igual).
      personas.grupo.visible = false;
      aplicarCorte(true);
      if (conVistasFijas) {
        const [ancho, alto] = [1200, 800]; // 3:2, igual para las tres
        renderer.setSize(ancho, alto, false);
        const caja = new THREE.Box3().setFromObject(grupo);
        if (grupoCotas.visible) caja.union(new THREE.Box3().setFromObject(grupoCotas));
        fotos.fijas = vistasFijas(paramsRef.current).map((v) => ({
          clave: v.clave, titulo: v.titulo, imagen: foto(camaraOrtografica(caja, v, ancho / alto)),
        }));
        renderer.setSize(tamanio.x, tamanio.y, false);
      }
      // v1.44: por partes: se redibuja el modelo sin lo que tapa (techo, entrepiso o la pared de adelante) y se saca
      // la foto; al final se vuelve a dibujar como estaba.
      fotos.partes = [];
      if (conVistasPartes && redibujarRef.current) {
        const [ancho, alto] = [1200, 800];
        renderer.setSize(ancho, alto, false);
        vistasPorPartes(paramsRef.current).forEach((v) => {
          redibujarRef.current(v.ocultar);
          const caja = new THREE.Box3().setFromObject(grupo);
          fotos.partes.push({ clave: v.clave, titulo: v.titulo, imagen: foto(camaraOrtografica(caja, v, ancho / alto)) });
        });
        redibujarRef.current(null);
        renderer.setSize(tamanio.x, tamanio.y, false);
      }
      escena.background = fondo;
      grilla.visible = grillaVisible;
      grupoCotas.visible = cotasVisibles;
      personas.grupo.visible = personasVisibles;
      corte.aplicado = ''; // el próximo cuadro vuelve a ocultar las que tapan
      pedirCuadro(); // en pantalla quedó la última foto: se vuelve a dibujar la vista
      return {
        ...fotos,
        medidas: medidasFijasRef.current.map((m) => ({ nombre: m.nombre, texto: textoMedida(m.resultado) })),
      };
    };
    if (capturaRef) capturaRef.current = capturar;

    const materialesPanel = new Map();
    visorRef.current = { grupo, grupoCotas, grupoTerreno, grilla, controles, camara, materiales, materialesPanel, frente: null, renderer, ambiente, luz, sol, pisoSombras, escena, cielo, entorno: null, personas, primera, corte, pedirCuadro };

    return () => {
      cancelAnimationFrame(idCuadro);
      if (capturaRef) capturaRef.current = null;
      vaciarGrupo(grupoCotas);
      vaciarTerreno(grupoTerreno);
      renderer.domElement.removeEventListener('pointerdown', alApretar);
      renderer.domElement.removeEventListener('pointermove', alMover);
      renderer.domElement.removeEventListener('pointerup', alSoltar);
      renderer.domElement.removeEventListener('dblclick', alDobleClic);
      window.removeEventListener('keydown', alTeclaAbajo);
      window.removeEventListener('keydown', alInteractuar);
      window.removeEventListener('keyup', alTeclaArriba);
      window.removeEventListener('blur', alPerderFoco);
      personas.liberar();
      cancelAnimationFrame(animacionCentro);
      observador.disconnect();
      controles.dispose();
      vaciarGrupo(grupo);
      // v1.60: materiales.porPerfil es un Map de materiales (v1.55), no un material: se libera cada uno.
      Object.values(materiales).forEach((m) => (m instanceof Map ? m.forEach((x) => x.dispose()) : m.dispose?.()));
      materialesPanel.forEach((m) => { m.exterior.dispose(); m.interior.dispose(); });
      grilla.geometry.dispose();
      pisoSombras.geometry.dispose();
      pisoSombras.material.dispose();
      grilla.material.dispose();
      objetivoSombras.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      visorRef.current = null;
    };
    // Se monta una sola vez; capturaRef es un ref (no cambia entre renders).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // v1.75: cada vez que React vuelve a dibujar el visor (cambió una pieza, un color, lo resaltado, una capa…), se
  // pide un cuadro nuevo del 3D. Va sin dependencias a propósito: corre después de todos los efectos que tocan la escena.
  useEffect(() => { visorRef.current?.pedirCuadro?.(); });

  // 2) MODELO: se redibuja cuando cambian datos, capas, partes visibles o la selección.
  useEffect(() => {
    const visor = visorRef.current;
    if (!visor || !estructura) return;
    vaciarGrupo(visor.grupo);
    visor.materialesPanel.forEach((m) => { m.exterior.dispose(); m.interior.dispose(); });
    visor.materialesPanel.clear();
    paneles.forEach((p) => visor.materialesPanel.set(p.id, {
      exterior: materialPanel(p.color, opacidadesVista.paneles, THREE.FrontSide),
      interior: materialPanel(p.colorInterior ?? p.color, opacidadesVista.paneles, THREE.BackSide),
      tipo: p, // ubicación y espesor (v1.15): dónde se dibuja respecto de la estructura
    }));
    dibujarModelo(visor.grupo, visor.materiales, visor.materialesPanel,
      { params, estructura, aberturas, capas: capasVista, gruposVisibles, seleccionada, catalogo, aberturaSeleccionada, medida, resaltado, medidasFijas, manijas: puedeEditarPiezas && !modoVarias && moviendoPieza, // v1.152: las puntas se estiran solo con "Mover"
        perfiles: perfilesVista, opacidadHierros: opacidadesVista.hierros, tiraElegida, avance: verAvance ? avancePiezas : null, empalmes,
        cruces: conCruces ? estructura.crucesDePiezas : null, cruceActivo, varias: variasSet, soldaduras: verSoldaduras,
        puntasSueltas: verSoldaduras || verSueltas ? sueltas : null });
    visor.corte.version += 1; // v1.45: hay que volver a ver qué paredes tapan
    juntarPuertas(visor);
    // Se reacomoda la cámara si cambia el frente o el tipo de proyecto (construcción / grada).
    const encuadre = `${params.tipoProyecto}:${params.ladoFrente}`;
    if (visor.frente !== encuadre) {
      mirarAlFrente(visor.camara, visor.controles, medidasVista(params, estructura));
      visor.frente = encuadre;
    }
  }, [params, estructura, aberturas, capasVista, paneles, gruposVisibles, seleccionada, opacidadesVista.paneles, catalogo, aberturaSeleccionada, medida, resaltado, medidasFijas, perfilesVista, opacidadesVista.hierros, tiraElegida, verAvance, avancePiezas, empalmes, cruceActivo, conCruces, variasSet, verSoldaduras, verSueltas, sueltas, moviendoPieza, modoVarias, puedeEditarPiezas]);

  // 2a) v1.45.1: "Lo enterrado" apagado = se corta todo lo que está debajo del suelo (un plano de corte en y = 0,
  // un poquito más abajo para no cortar el piso que recibe las sombras, que está a −1 cm).
  useEffect(() => {
    const visor = visorRef.current;
    if (!visor) return;
    visor.renderer.clippingPlanes = capas.bajoTierra === false ? [new THREE.Plane(new THREE.Vector3(0, 1, 0), 0.015)] : [];
  }, [capas.bajoTierra]);

  // 2b) COTAS GENERALES (v1.28): aparte del modelo; se ven si la capa está prendida.
  useEffect(() => {
    const visor = visorRef.current;
    if (!visor) return;
    dibujarCotas(visor.grupoCotas, params, estructura);
    visor.grupoCotas.visible = Boolean(capas.cotas);
  }, [params, estructura, capas.cotas]);

  // 2c) TERRENO (v1.32): el lote y lo que hay en él. Con terreno, la grilla se apaga (el lote hace de piso).
  const obraConTerreno = moduloActivo('terreno') && params.tipoProyecto === 'construccion' && params.terreno?.activo;
  const conTerreno = obraConTerreno && !soloPaneles && CAPAS_TERRENO.some((c) => capas[c]); // v1.81: sin terreno con "Solo paneles"
  // Qué partes se ven: { lote: true, calle: false, … } (la capa terrenoLote es la parte 'lote').
  const partesTerreno = Object.fromEntries(PARTES_TERRENO.map((parte, i) => [parte, capas[CAPAS_TERRENO[i]] !== false]));
  const clavePartes = JSON.stringify(partesTerreno);
  useEffect(() => {
    const visor = visorRef.current;
    if (!visor) return;
    vaciarTerreno(visor.grupoTerreno);
    if (conTerreno) {
      dibujarTerreno(visor.grupoTerreno, implantacion(params), params.terreno.retiros,
        { etiquetas: capas.etiquetasTerreno, partes: partesTerreno, opacidad: opacidades.terreno ?? 0.9,
          tapial: dibujoDelTapial(params) }); // v1.56; v1.80: por tramos y con el portón
    }
    visor.grilla.visible = !conTerreno && !realista; // v1.44: la vista realista no lleva grilla
  // Solo lo que cambia el terreno (no todo params: redibujar el lote en cada cambio de la estructura no hace falta).
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conTerreno, params.terreno, params.obraCivil?.tapial, params.obraCivil?.porton, params.ladoFrente, params.largo, params.ancho, capas.etiquetasTerreno, clavePartes, opacidades.terreno]);

  /** Cámara para ver todo el lote: desde la calle, en diagonal y alto. */
  const verTerreno = () => {
    const visor = visorRef.current;
    if (!visor || !obraConTerreno) return;
    const { centro, haciaCalle, tamanio } = encuadreTerreno(implantacion(params));
    const d = (tamanio * 0.9 + 6) / Math.sqrt(Math.min(1, visor.camara.aspect)); // pantalla angosta (celular): más lejos
    visor.camara.position.set(centro[0] + haciaCalle[0] * d - haciaCalle[1] * d * 0.35, d * 0.75, centro[1] + haciaCalle[1] * d + haciaCalle[0] * d * 0.35);
    visor.controles.target.set(centro[0], 0, centro[1]);
    visor.controles.update();
  };
  const verTerrenoRef = useRef(verTerreno);
  verTerrenoRef.current = verTerreno;
  useEffect(() => { if (pedidoVerTerreno > 0) verTerrenoRef.current(); }, [pedidoVerTerreno]);

  // ---------- v1.37: SOL ----------
  // Se abre con "☀ Sol": luz del sol del día y la hora elegidos, con sombras. Es de la sesión (no se guarda en
  // el proyecto); el lugar (latitud, longitud, huso) y el norte sí son del proyecto.
  const moduloSol = moduloActivo('sol') && params.tipoProyecto === 'construccion';
  // v1.38: la leyenda muestra Interiores solo si la obra tiene mesadas o muebles.
  const hayMesadas = params.tipoProyecto === 'construccion' && (params.mesadas?.length ?? 0) > 0;
  const hayTabiques = params.tipoProyecto === 'construccion' && (params.tabiques?.length ?? 0) > 0; // v1.41
  const hayInstalaciones = params.tipoProyecto === 'construccion' && (params.instalaciones?.puntos?.length ?? 0) > 0; // v1.57
  const hayMuebles = moduloActivo('muebles') && params.tipoProyecto === 'construccion'
    && ((params.muebles?.length ?? 0) > 0 || (params.mesadas ?? []).some((m) => (m.huecos ?? []).some((h) => h.electro))); // v1.40: o electros en huecos
  const hoy = new Date();
  const [sol, setSol] = useState(() => ({
    activo: false,
    fecha: `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}-${String(hoy.getDate()).padStart(2, '0')}`,
    hora: 10,
    animando: false,
    intensidad: 1.5, // v1.38: qué tanto pega el sol (1 = el de antes; Leandro lo quería más fuerte)
  }));
  const cambiarSol = (cambios) => setSol((prev) => ({ ...prev, ...cambios }));
  const lugar = completarSol(params.sol);
  const dia = diaDelAnio(sol.fecha);
  const horario = salidaYPuesta(lugar, dia);
  const posSol = posicionDelSol(lugar, dia, sol.hora);
  const norte = implantacion(params).norte;
  const haciaSol = direccionDelSol(posSol, norte);
  const infoSol = { ...posSol, ...horario, aberturas: aberturasConSol(params, aberturas, haciaSol) };
  const solPrendido = moduloSol && sol.activo;

  // Luz del sol y sombras.
  useEffect(() => {
    const visor = visorRef.current;
    if (!visor) return;
    const { ambiente, luz, sol: luzSol, pisoSombras, cielo } = visor;
    luz.visible = !solPrendido && !realista;
    luzSol.visible = (solPrendido && posSol.altura > 0) || (realista && !solPrendido);
    pisoSombras.visible = (solPrendido || realista) && !conTerreno; // con terreno, el lote recibe las sombras
    cielo.intensity = realista ? 0.9 : 0;
    if (!solPrendido && realista) {
      // v1.44: vista realista sin el módulo de sol: un sol fijo de media tarde, desde adelante a la derecha.
      ambiente.intensity = 0.25;
      luzSol.intensity = 2.4;
      luzSol.color.set(0xfff1dc);
      const tamanio = Math.max(params.largo, params.ancho) + 10;
      const frente = geometriaLados(params)[params.ladoFrente];
      const afuera = [-frente.direccion[1], frente.direccion[0]];
      const hacia = new THREE.Vector3(afuera[0] * 0.6 + frente.direccion[0] * 0.5, 0.75, afuera[1] * 0.6 + frente.direccion[1] * 0.5).normalize();
      luzSol.position.copy(hacia.multiplyScalar(tamanio * 1.5));
      luzSol.target.position.set(0, 0, 0);
      const cam = luzSol.shadow.camera;
      cam.left = -tamanio; cam.right = tamanio; cam.top = tamanio; cam.bottom = -tamanio;
      cam.near = 0.5; cam.far = tamanio * 4;
      cam.updateProjectionMatrix();
      return;
    }
    if (!solPrendido) {
      ambiente.intensity = 0.85;
      return;
    }
    const alto = Math.max(0, Math.sin((posSol.altura * Math.PI) / 180));
    ambiente.intensity = posSol.altura > 0 ? 0.35 + 0.3 * alto : 0.18; // de noche, casi a oscuras
    // v1.38: intensidad elegible; al amanecer y al atardecer el sol pega menos y más cálido.
    luzSol.intensity = 2.2 * sol.intensidad * (0.45 + 0.55 * alto);
    luzSol.color.setHSL(0.11, 1, 0.5 + 0.45 * Math.min(1, alto * 2.5));
    const tamanio = Math.max(params.largo, params.ancho, conTerreno ? Math.max(params.terreno.frente, params.terreno.fondo) : 0) + 10;
    const lejos = tamanio * 1.5;
    luzSol.position.set(haciaSol[0] * lejos, haciaSol[1] * lejos, haciaSol[2] * lejos);
    luzSol.target.position.set(0, 0, 0);
    const cam = luzSol.shadow.camera;
    cam.left = -tamanio; cam.right = tamanio; cam.top = tamanio; cam.bottom = -tamanio;
    cam.near = 0.5; cam.far = lejos * 2.5;
    cam.updateProjectionMatrix();
  }, [solPrendido, realista, posSol.altura, haciaSol[0], haciaSol[1], haciaSol[2], conTerreno, params.largo, params.ancho, params.ladoFrente, params.terreno, sol.intensidad]); // eslint-disable-line react-hooks/exhaustive-deps

  // v1.44: la vista realista: colores de cámara (tone mapping), reflejos de un cuarto neutro, cielo claro, sin grilla y
  // hierros con algo de brillo metálico. Al salir, todo vuelve a como estaba.
  useEffect(() => {
    const visor = visorRef.current;
    if (!visor) return;
    const { renderer, escena, materiales: mats, grilla } = visor;
    if (realista && !visor.entorno) {
      const pmrem = new THREE.PMREMGenerator(renderer);
      visor.entorno = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      pmrem.dispose();
    }
    renderer.toneMapping = realista ? THREE.ACESFilmicToneMapping : THREE.NoToneMapping;
    renderer.toneMappingExposure = 1;
    escena.environment = realista ? visor.entorno : null;
    escena.background = new THREE.Color(realista ? 0xcfe2f3 : 0x0f172a);
    grilla.visible = !realista && !conTerreno;
    CAPAS_HIERRO.forEach((capa) => {
      if (!mats[capa]) return;
      mats[capa].metalness = realista ? 0.55 : 0;
      mats[capa].roughness = realista ? 0.45 : 1;
    });
  }, [realista, conTerreno]);

  // Qué tira sombra y qué la recibe (después de cada redibujo). Las aberturas no tiran: por ahí entra el sol.
  useEffect(() => {
    const visor = visorRef.current;
    if (!visor) return;
    [visor.grupo, visor.grupoTerreno].forEach((g) => g.traverse((obj) => {
      if (!obj.isMesh) return;
      obj.castShadow = (solPrendido || realista) && !obj.userData.idAbertura && !obj.userData.sinSombra;
      obj.receiveShadow = solPrendido || realista;
    }));
  });

  // ▶ Día: la hora avanza sola de la salida a la puesta (y vuelve a empezar).
  useEffect(() => {
    if (!sol.animando || !solPrendido) return undefined;
    const id = setInterval(() => setSol((prev) => {
      const siguiente = prev.hora + 0.1;
      return { ...prev, hora: siguiente > horario.puesta ? horario.salida : siguiente };
    }), 120);
    return () => clearInterval(id);
  }, [sol.animando, solPrendido, horario.salida, horario.puesta]);

  // v1.28: App las necesita en texto (para el PDF y el Excel).
  useEffect(() => {
    onMedidasFijas?.(medidasFijas.map((m) => ({ nombre: m.nombre, texto: textoMedida(m.resultado) })));
  }, [medidasFijas, onMedidasFijas]);

  /** 📌 Deja fija la medida recién tomada (M1, M2…) y queda listo para medir otra. */
  const fijarMedida = () => {
    if (!medida?.resultado) return;
    setMedidasFijas((prev) => {
      const numero = Math.max(0, ...prev.map((m) => m.numero)) + 1;
      return [...prev, { ...medida, numero, nombre: `M${numero}` }].slice(-MAXIMO_MEDIDAS_FIJAS);
    });
    setMedida(null);
  };
  const quitarMedidaFija = (numero) => setMedidasFijas((prev) => prev.filter((m) => m.numero !== numero));

  // v1.208: para las pruebas, "tocar" la guía por su id (en el 3D cuesta acertarle a una pieza finita).
  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.__tocarGuia3D = (id) => { const g = piezasPorId.get(id); if (g && alinearRef.current.ids) alinearRef.current.crear(alinearRef.current.ids, g); };
  }, [piezasPorId]);
  alinearRef.current = { ids: alineando?.ids ?? null, crear: (ids, guia) => {
    const cm = (m) => (Math.abs(m) * 100).toFixed(1).replace('.', ',');
    const nombreGuia = (NOMBRE_TIPO_PIEZA[guia.tipo] ?? guia.tipo).toLowerCase();
    // v1.208 (Leandro: "apoyar sobre: y seleccionar sobre cuál se apoya (y suelda)"): sobre la que tocás, aunque el orden
    // del techo o la altura digan otra cosa. Cada elegida sube o baja entera (respeta su inclinación).
    if (alineando?.modo === 'apoyar') {
      const resultados = ids.map((id) => piezasDeLaVista.find((p) => p.id === id)).filter(Boolean)
        .map((p) => ({ pieza: p, r: apoyoDePieza(p, [guia], catalogo, { elegida: true }) }));
      const mover = resultados.filter((x) => x.r && Math.abs(x.r.subir) > 0.0005).map((x) => ({ pieza: x.pieza, mover: [0, x.r.subir, 0] }));
      const noCruzan = resultados.filter((x) => !x.r).length;
      if (mover.length) onMoverVarias?.(mover);
      const una = resultados.length === 1 && resultados[0].r;
      setAvisoApoyo(`${mover.length} apoyada${mover.length === 1 ? '' : 's'} sobre ${nombreGuia}`
        + (una ? ` (${una.subir >= 0 ? 'sube' : 'baja'} ${cm(una.subir)} cm)` : '')
        + (noCruzan ? ` · ${noCruzan} no ${noCruzan === 1 ? 'pasa' : 'pasan'} por encima de esa pieza (no se movieron)` : '') + '.');
      setAlineando(null);
      if (ids.length > 1 && mover.length) setVarias([]);
      return;
    }
    // v1.208 (Leandro: "al igual que con A plomo"): al plano de la que tocás (la que ya está a plomo).
    if (alineando?.modo === 'plomo') {
      const r = aPlomoCon(ids.map((id) => piezasDeLaVista.find((p) => p.id === id)).filter(Boolean), guia);
      if (r.mover.length) onMoverVarias?.(r.mover);
      setAvisoApoyo(`${r.mover.length} al plano de ${nombreGuia}` + (r.lejos ? ` · ${r.lejos} en otra pared (no se movieron)` : '') + '.');
      setAlineando(null);
      if (ids.length > 1 && r.mover.length) setVarias([]);
      return;
    }
    // v1.148: "⎯ Nivelar con…": la cara de arriba de las elegidas queda a la altura de la que se toca.
    if (alineando?.modo === 'nivelar') {
      const error = onNivelar?.(ids, guia, { marcar: nivelarYMarcar, dia: diaVarias });
      setAlineando(null);
      if (!error && ids.length > 1) setVarias([]);
      return;
    }
  } };
  // v1.144: el modo "jabalcón por 2 puntos", leído por el clic.
  jabalconRef.current = { activo: creandoJabalcon, primero: puntoJabalcon, crear: (a, b) => {
    const id = onJabalconDosPuntos?.(a, b, { ...piezaNueva, ...dondeDeLaPiezaNueva(piezaNueva, aberturas) });
    setPuntoJabalcon(null);
    if (id) { setCreandoJabalcon(false); setSeleccionada(id); setSeleccionPlegada(false); }
  } };
  // 5) MEDIR: el manejador del clic (creado una sola vez) lee el modo por un ref.
  useEffect(() => {
    midiendoRef.current = midiendo;
    if (!midiendo) setMedida(null);
  }, [midiendo]);

  // 6) TECLADO (v1.16): Ctrl+C / Ctrl+V copia y pega la abertura o la pieza seleccionada; Esc suelta todo.
  useEffect(() => {
    const alTeclear = (ev) => {
      const enCampo = ev.target.closest?.('input, textarea, select, [contenteditable="true"]');
      if (enCampo || hayDialogoAbierto()) return; // no pisar el copiar/pegar de los campos ni actuar debajo de un diálogo
      if (ev.key === 'Escape') {
        setMidiendo(false);
        setCreandoJabalcon(false); // v1.144
        setAlineando(null); // v1.145
        setPuntoJabalcon(null);
        setTiraElegida(null);
        setSeleccionada(null);
        setAberturaSeleccionada(null);
        setEditandoId(null);
        return;
      }
      if (!(ev.ctrlKey || ev.metaKey)) return;
      const tecla = ev.key.toLowerCase();
      if (tecla === 'c') {
        // v1.135 (Leandro: "no me deja copiar los textos con Ctrl+C"): si hay texto marcado, se copia el texto (lo hace
        // el navegador); copiar la pieza o la abertura elegida es solo cuando no marcaste nada.
        if (window.getSelection?.()?.toString().trim()) return;
        const abertura = aberturas.find((op) => op.id === aberturaSeleccionada);
        const pieza = seleccionada ? listarPiezas(estructura).find((p) => p.id === seleccionada) : null;
        if (abertura) portapapelesRef.current = { clase: 'abertura', dato: abertura };
        else if (pieza) portapapelesRef.current = { clase: 'pieza', dato: pieza };
        else return;
        setAvisoVisor(`Copiado: ${abertura ? `abertura #${aberturas.indexOf(abertura) + 1}` : describirPieza(pieza, params)}. Ctrl+V para pegar.`);
      } else if (tecla === 'v' && portapapelesRef.current) {
        const { clase, dato } = portapapelesRef.current;
        if (clase === 'abertura') {
          const nueva = onPegarAbertura(dato);
          if (nueva) { setAberturaSeleccionada(nueva.id); setSeleccionada(null); }
        } else {
          const id = onDuplicarPieza(dato);
          if (id) { setSeleccionada(id); setEditandoId(id); setAberturaSeleccionada(null); }
        }
        setAvisoVisor('Pegado al lado del original: movelo a donde va.');
      } else {
        return;
      }
      ev.preventDefault();
    };
    window.addEventListener('keydown', alTeclear);
    return () => window.removeEventListener('keydown', alTeclear);
  }, [aberturas, aberturaSeleccionada, seleccionada, estructura, params, onPegarAbertura, onDuplicarPieza]);

  // El aviso corto se va solo a los 4 segundos.
  useEffect(() => {
    if (!avisoVisor) return undefined;
    const t = setTimeout(() => setAvisoVisor(null), 4000);
    return () => clearTimeout(t);
  }, [avisoVisor]);

  // 3b) OPACIDAD de OSB, hierros y paneles genéricos: se cambia el material (no se redibuja).
  useEffect(() => {
    const visor = visorRef.current;
    if (!visor) return;
    const opacidades = opacidadesVista; // v1.44: en la vista realista, todo sólido
    aplicarOpacidad(visor.materiales.osb, opacidades.osb);
    aplicarOpacidad(visor.materiales.machimbre, opacidades.osb); // v1.42.1: el machimbre sigue a la opacidad del OSB
    aplicarOpacidad(visor.materiales.paneles, opacidades.paneles);
    CAPAS_HIERRO.forEach((capa) => aplicarOpacidad(visor.materiales[capa], opacidades.hierros));
    visor.materiales.porPerfil.forEach((m) => aplicarOpacidad(m, opacidades.hierros)); // v1.55
    aplicarOpacidad(visor.materiales.juntas, opacidades.juntas ?? 1);
  }, [opacidadesVista]);

  // 3) COLORES: solo se cambia el color de cada material (no se redibuja).
  useEffect(() => {
    const visor = visorRef.current;
    if (!visor) return;
    Object.entries(colores).forEach(([clave, color]) => visor.materiales[clave]?.color.set(color));
  }, [colores]);

  // 4) ROTACIÓN automática.
  useEffect(() => {
    if (visorRef.current) visorRef.current.controles.autoRotate = autoRotar;
  }, [autoRotar]);

  // Leyenda de capas plegable: en pantallas chicas arranca plegada para no tapar el modelo.
  // v1.34.2: el panel de capas arranca CERRADO (tapaba el 3D) y recuerda cómo lo dejaste en este navegador.
  const [capasAbiertas, setCapasAbiertas] = useEstadoGuardado('capasAbiertas', false, (v) => typeof v === 'boolean');
  // v1.38.2: qué sección de capas se ve (Estructura, Superficies…), recordada en este navegador.
  const [seccionCapas, setSeccionCapas] = useEstadoGuardado('seccionCapas', 'Estructura', (v) => typeof v === 'string');
  // Esc lo cierra (salvo que se esté escribiendo en un campo o haya un diálogo abierto).
  useEffect(() => {
    if (!capasAbiertas) return undefined;
    const alTeclear = (ev) => {
      if (ev.key !== 'Escape' || hayDialogoAbierto() || ev.target.closest?.('input, select, textarea')) return;
      setCapasAbiertas(false);
    };
    window.addEventListener('keydown', alTeclear);
    return () => window.removeEventListener('keydown', alTeclear);
  }, [capasAbiertas, setCapasAbiertas]);

  const alternarCapa = (clave) => setCapas((prev) => ({ ...prev, [clave]: !prev[clave] }));
  /** "todo / nada" de un grupo de la leyenda. */
  const ponerCapas = (claves, valor) => setCapas((prev) => ({ ...prev, ...Object.fromEntries(claves.map((c) => [c, valor])) }));
  // Un grupo que nunca se tocó está visible (undefined): el primer clic lo oculta.
  const alternarGrupo = (clave) => setGruposVisibles((prev) => ({ ...prev, [clave]: prev[clave] === false }));

  // Partes que se pueden ocultar (con sus hierros): paredes desde el frente, techo y pisos.
  const ordenDesdeFrente = [0, 1, 2, 3].map((i) => LADOS[(LADOS.indexOf(params.ladoFrente) + i) % 4]);
  const esGrada = Boolean(estructura?.grada);
  const esMontaje = Boolean(estructura?.montaje);
  const tipoProyecto = esGrada ? 'grada' : esMontaje ? 'montaje' : 'construccion';

  /** Una casilla de la leyenda: capa con color (hierros, OSB…), paneles (color por tipo) o ayuda (sin color). */
  const casillaCapa = (clave) => {
    const capa = CAPAS[clave];
    const nombre = capa?.nombre ?? AYUDAS[clave].nombre;
    const conColor = capa && !capa.colorPorTipo;
    const titulo = capa?.titulo ?? (capa?.colorPorTipo ? 'Superficies; el color es el de cada tipo de panel' : AYUDAS[clave]?.titulo);
    return (
      <span key={clave} className={`capa${capas[clave] ? '' : ' apagada'}`}>
        <input type="checkbox" checked={capas[clave]} onChange={() => alternarCapa(clave)} aria-label={`Mostrar ${nombre}`} />
        {conColor && (
          <SelectorColor valor={colores[clave]} porDefecto={COLORES_INICIALES[clave]} nombre={nombre}
            onCambio={(c) => onCambiarColor(clave, c)} onRestablecer={() => onCambiarColor(clave, COLORES_INICIALES[clave])} />
        )}
        <span onClick={() => alternarCapa(clave)} title={titulo}>{nombre}</span>
      </span>
    );
  };
  const partes = esGrada ? [{ clave: 'grada', nombre: 'Grada' }]
    : esMontaje ? params.montaje.componentes.map((c) => ({ clave: `comp:${c.id}`, nombre: c.nombre || 'Componente' }))
    : [
    ...ordenDesdeFrente.map((lado) => ({ clave: lado, nombre: nombreDePared(lado, params) })),
    { clave: 'techo', nombre: 'Techo' },
    { clave: 'piso', nombre: 'Piso' },
    { clave: 'piso2', nombre: 'Piso 2' },
    ...(estructura?.escalera ? [{ clave: 'escalera', nombre: 'Escalera' }] : []),
  ];
  /** "todo / nada" de las partes (paredes, techo, pisos…). */
  const ponerPartes = (valor) => setGruposVisibles((prev) => ({ ...prev, ...Object.fromEntries(partes.map((p) => [p.clave, valor])) }));

  // v1.38.2: secciones de la leyenda (una visible a la vez). Cada una: título, contenido y "todo / nada".
  const secciones = [
    ...GRUPOS_LEYENDA.map(({ titulo, capas: clavesGrupo }) => {
      // Terreno solo con el módulo prendido y la obra con terreno; Interiores solo si hay mesadas o muebles.
      const visibles = clavesGrupo.filter((clave) => capaDelProyecto(clave, tipoProyecto)
        && (!(CAPAS_TERRENO.includes(clave) || clave === 'etiquetasTerreno') || obraConTerreno)
        && (!CAPAS_MESADAS.includes(clave) || hayMesadas)
        && (!CAPAS_MUEBLES.includes(clave) || hayMuebles)
        && (!CAPAS_PERSONAS.includes(clave) || (params.tipoProyecto === 'construccion' && (params.personas?.length ?? 0) > 0)) // v1.143
        && (!CAPAS_TABIQUES.includes(clave) || hayTabiques)
        && (!CAPAS_INSTALACIONES.includes(clave) || hayInstalaciones)); // v1.57
      return visibles.length === 0 ? null
        : { titulo, contenido: [
          // v1.85: con "Por perfil" prendido el color de los hierros lo da su perfil (la leyenda), no estas casillas.
          ...(titulo === 'Estructura' && colorPorPerfil ? [<p key="aviso-perfil" className="aviso-color-perfil">🎨 Con <strong>Por perfil</strong> prendido,
            el color de cada hierro es el de su perfil: se cambia tocando su color en la leyenda (abajo a la derecha). Apagalo para usar estos.</p>] : []),
          ...visibles.map((clave) => casillaCapa(clave))], todoNada: (valor) => ponerCapas(visibles, valor) };
    }).filter(Boolean),
    {
      titulo: 'Opacidad',
      // Grada y montaje no tienen paneles ni OSB: solo la opacidad de los hierros.
      contenido: OPACIDADES.filter(({ clave }) => (clave === 'terreno' ? obraConTerreno : clave === 'hierros' || (!esGrada && !esMontaje)))
        .map(({ clave, nombre }) => (
          <label key={clave} className="capa control-opacidad">
            {nombre}
            <input type="range" min="0.05" max="1" step="0.05" value={opacidades[clave] ?? 1}
              aria-label={`Opacidad de ${nombre}`} onChange={(e) => onCambiarOpacidad(clave, Number(e.target.value))} />
            <span className="valor-opacidad">{Math.round((opacidades[clave] ?? 1) * 100)} %</span>
          </label>
        )),
    },
    {
      // Partes completas: ocultar una oculta su panel Y sus hierros.
      titulo: 'Partes',
      contenido: partes.map(({ clave, nombre }) => (
        <span key={clave} className="capa">
          <input type="checkbox" checked={gruposVisibles[clave] !== false} onChange={() => alternarGrupo(clave)}
            aria-label={`Mostrar ${nombre} completo`} />
          <span onClick={() => alternarGrupo(clave)}>{nombre}</span>
        </span>
      )),
      todoNada: (valor) => ponerPartes(valor),
    },
  ];
  const seccion = secciones.find((x) => x.titulo === seccionCapas) ?? secciones[0];

  // ---------- v1.45: PERSONAS ----------
  const esConstruccion = params.tipoProyecto === 'construccion';
  const listaPersonas = esConstruccion ? (params.personas ?? []) : [];
  // v1.62: con "Ver estructura de hierro", las personas y los perros no se ven.
  useEffect(() => {
    const visor = visorRef.current;
    if (visor?.personas) visor.personas.grupo.visible = !soloHierro && !soloPaneles && capasVista.personas !== false;
    visorRef.current?.pedirCuadro?.();
  }, [soloHierro, soloPaneles, capasVista.personas]);

  // Con cada cambio de la obra o de las personas, se rehace el mapa de por dónde se camina.
  useEffect(() => {
    const visor = visorRef.current;
    if (!visor || !estructura) return;
    visor.personas.sincronizar(listaPersonas, params, estructura);
  }, [listaPersonas, params, estructura]); // eslint-disable-line react-hooks/exhaustive-deps
  // La elegida puede desaparecer (se quitó de la lista).
  const personaDelPanel = personaElegida === 'visitante' ? { id: 'visitante', nombre: 'Visitante (1,70 m)' }
    : listaPersonas.find((p) => p.id === personaElegida) ?? null;
  const personaExiste = personaDelPanel !== null;
  useEffect(() => {
    if (personaElegida !== null && !personaExiste) { setPersonaElegida(null); setModoPersona(null); }
  }, [personaElegida, personaExiste]);
  useEffect(() => { visorRef.current?.personas.elegir(personaElegida); setAvisoPersona(null); }, [personaElegida]);
  // Primera persona: la cámara va a sus ojos (la de antes se guarda para volver) y el mouse mira alrededor.
  useEffect(() => {
    const visor = visorRef.current;
    if (!visor || modoPersona !== 'primera' || personaElegida === null) return undefined;
    const { camara, controles, primera, personas } = visor;
    primera.guardada = { posicion: camara.position.clone(), centro: controles.target.clone() };
    primera.yaw = personas.estado(personaElegida)?.rumbo ?? 0;
    primera.pitch = 0;
    controles.enabled = false;
    personas.mostrar(personaElegida, false);
    const fovAntes = camara.fov;
    camara.fov = 70; // a la altura de los ojos, más angular (como se ve un ambiente de verdad)
    camara.updateProjectionMatrix();
    return () => {
      personas.mostrar(personaElegida, true);
      camara.fov = fovAntes;
      camara.updateProjectionMatrix();
      camara.position.copy(primera.guardada.posicion);
      controles.target.copy(primera.guardada.centro);
      controles.enabled = true;
      controles.update();
    };
  }, [modoPersona, personaElegida]);
  // Esc: primero deja de manejarla (o sale de sus ojos); otro Esc la suelta.
  useEffect(() => {
    if (personaElegida === null) return undefined;
    const alTeclear = (ev) => {
      if (ev.key !== 'Escape' || hayDialogoAbierto() || ev.target.closest?.('input, select, textarea')) return;
      if (modoPersona) setModoPersona(null); else setPersonaElegida(null);
    };
    window.addEventListener('keydown', alTeclear);
    return () => window.removeEventListener('keydown', alTeclear);
  }, [personaElegida, modoPersona]);
  /** "👁 Primera persona": con la elegida, o la primera de la lista, o un visitante invisible. */
  const entrarEnPrimeraPersona = () => {
    const visor = visorRef.current;
    if (!visor) return;
    const id = personaElegida ?? listaPersonas[0]?.id ?? visor.personas.asegurarVisitante();
    setMuebleElegido(null);
    setSeleccionada(null);
    setAberturaSeleccionada(null);
    setPersonaElegida(id);
    setModoPersona('primera');
  };

  // v1.49: la abertura elegida: con "✥ Mover", las flechas la corren (← → por la pared mirándola desde afuera,
  // ↑ ↓ el antepecho), de a 1 cm (Shift: 10 cm). Esc deja de moverla.
  useEffect(() => { setMoviendoAbertura(false); setAvisoAbertura(null); }, [aberturaSeleccionada]);
  useEffect(() => {
    if (!moviendoAbertura || aberturaSeleccionada === null) return undefined;
    const alTeclear = (ev) => {
      if (hayDialogoAbierto() || ev.target.closest?.('input, select, textarea')) return;
      if (ev.key === 'Escape') { ev.stopPropagation(); setMoviendoAbertura(false); return; }
      const paso = ev.shiftKey ? 0.1 : 0.01;
      const [du, dv] = { ArrowRight: [paso, 0], ArrowLeft: [-paso, 0], ArrowUp: [0, paso], ArrowDown: [0, -paso] }[ev.key] ?? [0, 0];
      if (!du && !dv) return;
      ev.preventDefault();
      moverAberturaRef.current?.(aberturaSeleccionada, du, dv);
    };
    window.addEventListener('keydown', alTeclear);
    return () => window.removeEventListener('keydown', alTeclear);
  }, [moviendoAbertura, aberturaSeleccionada]);

  // Al elegir otro mueble (o soltarlo) deja de estar en "mover".
  useEffect(() => { setMoviendoMueble(false); }, [muebleElegido]);

  // La pieza seleccionada puede desaparecer (se eliminó o cambió una medida).
  // v1.44: con un mueble elegido, las flechas lo corren (mirando el frente: → hacia la derecha, ↑ hacia el fondo) y R lo gira.
  // v1.45: solo después de apretar "✥ Mover".
  useEffect(() => {
    if (muebleElegido === null) return undefined;
    const alTeclear = (ev) => {
      if (hayDialogoAbierto() || ev.target.closest?.('input, select, textarea')) return;
      if (ev.key === 'Escape') {
        if (moviendoMueble) setMoviendoMueble(false); else setMuebleElegido(null);
        return;
      }
      if (!moviendoMueble) return;
      const frente = geometriaLados(params)[params.ladoFrente];
      const derecha = frente.direccion;
      const adentro = [frente.direccion[1], -frente.direccion[0]];
      const paso = ev.shiftKey ? 0.1 : 0.01;
      const hacia = { ArrowRight: derecha, ArrowLeft: derecha.map((c) => -c), ArrowUp: adentro, ArrowDown: adentro.map((c) => -c) }[ev.key];
      if (hacia) {
        ev.preventDefault();
        onMoverMueble?.(muebleElegido, hacia[0] * paso, hacia[1] * paso);
      } else if (ev.key === 'r' || ev.key === 'R') {
        onGirarMueble?.(muebleElegido, ev.shiftKey ? -1 : 1);
      }
    };
    window.addEventListener('keydown', alTeclear);
    return () => window.removeEventListener('keydown', alTeclear);
  }, [muebleElegido, moviendoMueble, params, onMoverMueble, onGirarMueble]);

  // v1.86: si la pieza elegida cambió de id (un tramo "solera:A~2" que al quedar "Entera" pasa a ser "solera:A", o al
  // revés), se sigue mostrando la misma pieza: la entera o su primer tramo.
  const piezaSeleccionada = useMemo(() => {
    if (!seleccionada) return null;
    const todas = listarPiezas(estructura);
    const base = String(seleccionada).split('~')[0];
    return todas.find((p) => p.id === seleccionada) ?? todas.find((p) => p.id === base) ?? todas.find((p) => p.id.startsWith(`${base}~`)) ?? null;
  }, [seleccionada, estructura]);
  // v1.115: las piezas para buscar y recorrer, y lo que se busca de cada una (tipo, pared, largo, código de corte).
  const piezasDeLaVista = useMemo(() => listarPiezas(estructura), [estructura]);
  /**
   * v1.198 (Leandro: "seleccionar todas las correas de techo y apoyarlas sobre las vigas"; "que la solera se apoye
   * sobre la columna"): cada elegida sube o baja hasta tocar lo más alto que tiene debajo (ver motor/apoyarSobre.js).
   */
  const apoyarElegidas = (ids) => {
    if (!onMoverVarias) return;
    const resultados = ids.map((id) => piezasDeLaVista.find((p) => p.id === id)).filter(Boolean)
      .map((p) => ({ pieza: p, r: apoyoDePieza(p, piezasDeLaVista, catalogo) }));
    const mover = resultados.filter((x) => x.r && Math.abs(x.r.subir) > 0.0005).map((x) => ({ pieza: x.pieza, mover: [0, x.r.subir, 0] }));
    const sinApoyo = resultados.filter((x) => !x.r).length;
    const conHueco = resultados.filter((x) => x.r?.apoyos.some((a) => a.hueco > 0.005)).length;
    if (mover.length) onMoverVarias(mover);
    const cm = (m) => (Math.abs(m) * 100).toFixed(1).replace('.', ',');
    const detalle = resultados.length === 1 && resultados[0].r
      ? ` (${resultados[0].r.subir >= 0 ? 'sube' : 'baja'} ${cm(resultados[0].r.subir)} cm${resultados[0].r.apoyos.filter((a) => a.hueco > 0.005)
        .map((a) => `; queda un hueco de ${cm(a.hueco)} cm sobre ${(NOMBRE_TIPO_PIEZA[a.tipo] ?? a.tipo).toLowerCase()}`).join('')})` : '';
    setAvisoApoyo(`${mover.length} apoyada${mover.length === 1 ? '' : 's'}${detalle}`
      + (resultados.length - mover.length - sinApoyo > 0 ? ` · ${resultados.length - mover.length - sinApoyo} ya apoyaban` : '')
      + (sinApoyo ? ` · ${sinApoyo} sin nada debajo (no se movieron)` : '')
      + (conHueco && resultados.length > 1 ? ` · ${conHueco} apoyan en una y en otra queda hueco (no están parejas)` : '') + '.');
  };
  // v1.209 (Leandro: "la solera de Calle no la puedo apoyar como corresponde en sus dos columnas"): las inclinadas apoyan
  // cada punta en lo que tienen debajo de esa mitad (cambia la inclinación); las otras no se tocan.
  const inclinada = (p) => !esVerticalPieza(p) && Math.abs(p.hasta[1] - p.desde[1]) > 0.005;
  const apoyarPorPuntas = (ids) => {
    if (!onAlzarPuntas) return;
    const resultados = ids.map((id) => piezasDeLaVista.find((p) => p.id === id)).filter((p) => p && inclinada(p))
      .map((p) => ({ pieza: p, r: apoyoPorPuntas(p, piezasDeLaVista, catalogo) }));
    const lista = resultados.filter((x) => x.r).map((x) => ({ pieza: x.pieza, subirInicio: x.r.subirInicio, subirFin: x.r.subirFin }));
    if (lista.length) onAlzarPuntas(lista);
    const cm = (m) => `${m >= 0 ? 'sube' : 'baja'} ${(Math.abs(m) * 100).toFixed(1).replace('.', ',')} cm`;
    const una = resultados.length === 1 && resultados[0].r;
    setAvisoApoyo(!resultados.length ? 'Ninguna de las elegidas va inclinada (usá "Apoyar sobre lo de abajo").'
      : `${lista.length} apoyada${lista.length === 1 ? '' : 's'} por sus dos puntas`
        + (una ? `: ${nombreDePunta(resultados[0].pieza, 'desde')} ${cm(una.subirInicio)} y ${nombreDePunta(resultados[0].pieza, 'hasta')} ${cm(una.subirFin)} (sobre ${una.apoyos.map((a) => a.id.split('~')[0]).join(' y ')})` : '')
        + (resultados.length - lista.length ? ` · ${resultados.length - lista.length} sin nada debajo` : '') + '.');
  };
  const [confirmarEliminar, setConfirmarEliminar] = useState(false); // v1.209: dos toques para eliminar varias
  useEffect(() => { setConfirmarEliminar(false); }, [varias]);
  // v1.149: elegir de un toque por pared (las columnas de esquina son de las dos), piso, techo… y por clase de pieza.
  const planosParedes = useMemo(() => planosDeParedes(piezasDeLaVista), [piezasDeLaVista]);
  const cuantasDeGrupo = useMemo(() => cuantasPorGrupo(piezasDeLaVista, planosParedes), [piezasDeLaVista, planosParedes]);
  const [grupoElegido, setGrupoElegido] = useState({ grupo: '', clase: '' });
  /** Elegir una pieza y llevar la cámara hasta ella (sin cambiar la distancia). */
  const irAPieza = (p) => {
    setSeleccionada(p.id);
    const visor = visorRef.current;
    if (!visor?.controles) return;
    const centro = new THREE.Vector3((p.desde[0] + p.hasta[0]) / 2, (p.desde[1] + p.hasta[1]) / 2, (p.desde[2] + p.hasta[2]) / 2);
    visor.camara.position.add(centro.clone().sub(visor.controles.target));
    visor.controles.target.copy(centro);
    visor.controles.update();
    visor.pedirCuadro?.();
  };
  /** "Pegar": la punta se alarga o se acorta hasta la cara de la pieza con la que se suelda. */
  const pegarPunta = (x) => { if (x.arreglo) onPegarPunta?.(x); }; // App prueba cómo dejarla soldada (ver pegarPuntaSuelta)
  const textoDeSuelta = (x) => {
    const nombre = (q) => (NOMBRE_TIPO_PIEZA[q.tipo] ?? q.tipo).toLowerCase();
    if (x.casi) return `${nombreDePunta(x.pieza, x.extremo)} no llega por ${(x.falta * 100).toFixed(1).replace('.', ',')} cm a la ${nombre(x.arreglo.con)}`
      + ` (de costado toca otra pieza, pero no apoya en esa)${x.pieza.medidaReal ? '. Tiene medida real: "Pegar" la corre entera, sin cambiarle el largo' : ''}`;
    if (!x.arreglo) {
      // v1.158: aunque no se pueda pegar sola, que diga qué tiene más cerca y cuánto falta (y para dónde).
      const c = x.cercana;
      return c ? `${nombreDePunta(x.pieza, x.extremo)} no toca nada: lo más cerca es ${c.con.tipo === 'jabalcon' ? 'el' : 'la'} ${nombre(c.con)}, `
        + `a ${(c.falta * 100).toFixed(1).replace('.', ',')} cm ${c.hacia} (hay que suplementarla o correr una de las dos)`
        : `${nombreDePunta(x.pieza, x.extremo)} no toca nada (no hay nada a menos de 1 m)`;
    }
    const cm = Math.abs(x.arreglo.t * 100).toFixed(1).replace('.', ',');
    const alarga = (x.extremo === 'desde' ? -x.arreglo.t : x.arreglo.t) > 0;
    return `${nombreDePunta(x.pieza, x.extremo)} no toca nada: ${alarga ? `le faltan ${cm} cm` : `sobran ${cm} cm`} hasta ${x.arreglo.con.tipo === 'jabalcon' ? 'el' : 'la'} ${nombre(x.arreglo.con)}`;
  };
  const elegirGrupo = (grupo, clase, sumar = false) => {
    setGrupoElegido({ grupo, clase });
    if (!grupo) return;
    const ids = piezasDelGrupo(piezasDeLaVista, grupo, planosParedes, clase || null).map((p) => p.id);
    setVarias((antes) => (sumar ? [...new Set([...antes, ...ids])] : ids));
  };
  // v1.149: para las pruebas, las piezas del 3D (id, tipo, grupos, nivel y dónde van).
  if (typeof window !== 'undefined') window.__piezas3D = () => JSON.parse(JSON.stringify(piezasDeLaVista));
  // v1.133 (Leandro: "es complicado cambiar el tipo de caño"): los caños con botón propio = los más usados en la obra.
  const perfilDeId = (p) => compraDePieza(p, catalogo).perfil;
  const nombreZonaDe = (g) => (LADOS.includes(g) ? nombreDePared(g, params)
    : ({ piso: 'el piso', piso2: 'el piso 2', techo: 'el techo', entrepiso: 'el entrepiso', escalera: 'la escalera' }[g] ?? g));
  const perfilesRapidos = useMemo(() => {
    const cuantas = new Map();
    piezasDeLaVista.forEach((p) => { const id = compraDePieza(p, catalogo).perfil; if (id) cuantas.set(id, (cuantas.get(id) ?? 0) + 1); });
    const usados = [...cuantas.entries()].sort((a, b) => b[1] - a[1]).map(([id]) => id)
      .filter((id) => catalogo.some((i) => i.categoria === 'hierro' && i.id === id));
    return [...new Set([...perfilesDeTrabajo, ...usados])].slice(0, 4);
  }, [piezasDeLaVista, catalogo, perfilesDeTrabajo]);
  piezasDeLaVistaRef.current = piezasDeLaVista; // v1.131: para los enganches al arrastrar una punta
  piezaPorIdRef.current = (id) => piezasDeLaVista.find((p) => p.id === id) ?? null;
  const medidaVistaSosten = useMemo(() => medidaVista({ tipo: 'sosten' }, catalogo) / 2, [catalogo]); // v1.120
  const textoDePieza = (p) => `${describirPieza(p, params)}${codigosCorte?.get(p.id) ? ` corte ${textoDeCodigo(codigosCorte.get(p.id))}` : ''}`;
  const recorrido = useMemo(() => {
    const r = recorridoDeLaPared(piezaSeleccionada, piezasDeLaVista);
    const nombre = !r.zona ? '' : LADOS.includes(r.zona) ? nombreDePared(r.zona, params)
      : ({ piso: 'el piso', entrepiso: 'el entrepiso', piso2: 'el piso 2', techo: 'el techo', escalera: 'la escalera' }[r.zona] ?? r.zona);
    return { ...r, nombre };
  }, [piezaSeleccionada, piezasDeLaVista, params]);
  // …y la elegida pasa a ser esa (así se sigue pintando de amarillo en el 3D).
  useEffect(() => {
    if (piezaSeleccionada && piezaSeleccionada.id !== seleccionada) setSeleccionada(piezaSeleccionada.id);
  }, [piezaSeleccionada, seleccionada]);
  // v1.123 (Leandro: "al clickear en VER no me los muestra"): la pieza pedida se elige (amarilla, con su tarjeta)
  // y la cámara se corre hasta su centro, sin cambiar la distancia (así no se pierde de vista).
  useEffect(() => {
    if (!piezaPedida?.id) return;
    setSeleccionada(piezaPedida.id);
    const visor = visorRef.current;
    const p = listarPiezas(estructura).find((x) => x.id === piezaPedida.id);
    if (!visor?.controles || !p?.desde || !p?.hasta) return;
    const centro = new THREE.Vector3((p.desde[0] + p.hasta[0]) / 2, (p.desde[1] + p.hasta[1]) / 2, (p.desde[2] + p.hasta[2]) / 2);
    visor.camara.position.add(centro.clone().sub(visor.controles.target));
    visor.controles.target.copy(centro);
    visor.controles.update();
    visor.pedirCuadro?.();
  }, [piezaPedida]); // eslint-disable-line react-hooks/exhaustive-deps -- solo cuando llega un pedido nuevo
  const muebleDelPanel = muebleElegido !== null ? (params.muebles ?? []).find((m) => m.id === muebleElegido) ?? null : null;
  const aberturaElegida = aberturaSeleccionada ? aberturas.find((op) => op.id === aberturaSeleccionada) : null;
  // v1.42.1: le avisa a App qué se eligió, para abrir su tarjeta (y cerrarla al soltarlo).
  const elegidoRef = useRef(onElegir);
  elegidoRef.current = onElegir;
  const claveElegido = piezaSeleccionada ? `p:${piezaSeleccionada.id}` : aberturaElegida ? `a:${aberturaElegida.id}` : muebleElegido !== null ? `m:${muebleElegido}` : '';
  useEffect(() => {
    elegidoRef.current?.(piezaSeleccionada ? { pieza: piezaSeleccionada } : aberturaElegida ? { abertura: aberturaElegida }
      : muebleElegido !== null ? { mueble: muebleElegido } : null);
  }, [claveElegido]); // eslint-disable-line react-hooks/exhaustive-deps

  // v1.183.4: para mover el pie de una zanca desde Editar (cambia la pisada de la escalera recta; arriba no se mueve).
  const pieDeLaZanca = (p) => {
    // v1.185: también para el tope de escalera ("Llevar el pie de la escalera contra el tope").
    if (!['zanca', 'tope-escalera'].includes(p?.tipo) || !onCambiarParam || !estructura.escalera || params.escalera?.forma !== 'recta' || params.escalera?.compensada?.activa) return null;
    const arranque = arranqueEnPlanta(estructura.escalera);
    if (!arranque) return null;
    return { direccion: arranque.direccion, contrahuellas: estructura.escalera.resumen.contrahuellas, huella: params.escalera.huella,
      // v1.183.5: manda la regla de comodidad: con el pie ahí, la escalera cómoda (con un escalón más o menos si hace falta).
      cambiarHuella: (h) => {
        const n = estructura.escalera.resumen.contrahuellas;
        const r = comodaParaBase((n - 1) * h, estructura.escalera.resumen.alturaTotal, n);
        // v1.183.6: con tus alzadas; si no entra cómoda, no elige solo (las opciones están en "🪜 Mover el pie").
        if (!r.mismas?.ok) {
          const c = r.mismas;
          const cm1 = (v) => (v * 100).toFixed(1).replace('.', ',');
          return `Con el pie ahí y tus ${n} alzadas no es cómoda (2 alzadas + 1 pisada de 60 a 65 cm)${c ? `: el pie puede ir hasta ${cm1(Math.abs(c.base - (n - 1) * h))} cm ${c.base > (n - 1) * h ? 'más lejos de arriba' : 'más cerca de arriba'}` : ''}${r.otra ? `, o con ${r.otra.contrahuellas} alzadas de ${cm1(r.otra.alzada)} cm (elegilo en "🪜 Mover el pie")` : ''}`;
        }
        return onCambiarParam('escalera', { ...params.escalera, ...cambiosDeComoda(r.mismas) });
      } };
  };
  // v1.183.1: si algo del menú "⋯ Más" está prendido, el botón se marca (así no queda prendido sin que se vea).
  const algoPrendidoEnMas = Boolean(sol.activo || verSoldaduras || modoVarias || soloPaneles || sinGenteNiMuebles || modoPersona === 'primera' || creandoJabalcon);
  return (
    <div className="canvas-box">
      <div className="lienzo" ref={lienzoRef} />
      {/* v1.83: con "Avance", cuánto está puesto. */}
      {resumenAvance && (
        <div className="leyenda-encimado leyenda-avance" role="status">
          <span style={{ color: '#4ade80' }}>■</span> Estructura de hierro: <strong>{resumenAvance.porcentajeHierro} %</strong> puesta
          ({resumenAvance.instaladas} de {resumenAvance.total} piezas)<br />
          <span style={{ color: '#94a3b8' }}>■</span> Falta · {resumenAvance.verificadas} con la medida verificada<br />
          <small>Tocá una pieza para marcarla.</small>
          {/* v1.130 (Leandro: "en Avance debo ver las piezas sin verificar medida y sin día… no los estoy encontrando"):
              las elige todas (barra "Varias": Medida ✓ o el día) y se pueden soltar de a una tocándolas. */}
          {onMarcarAvance && (() => {
            const puestas = listarPiezas(estructura).filter((p) => avancePiezas[p.id]?.instalada);
            const sinMedida = puestas.filter((p) => !avancePiezas[p.id]?.verificada).map((p) => p.id);
            const sinDia = puestas.filter((p) => faltaElDia(avancePiezas[p.id])).map((p) => p.id);
            const elegir = (ids) => { setSeleccionada(null); setModoVarias(true); setVarias(ids); };
            return (
              <div className="pie-acciones">
                {sinMedida.length > 0 && <button type="button" className="btn-mini" onClick={() => elegir(sinMedida)}>Elegir las {sinMedida.length} puestas sin medida ✓</button>}
                {sinDia.length > 0 && <button type="button" className="btn-mini" onClick={() => elegir(sinDia)}>Elegir las {sinDia.length} puestas sin día</button>}
                {onIrArmado && <button type="button" className="btn-link" onClick={onIrArmado}>ver el listado</button>}
              </div>
            );
          })()}
        </div>
      )}
      {/* v1.82: con "Solo paneles", qué quiere decir cada color de las franjas encimadas. */}
      {soloPaneles && capas.juntas && (
        <div className="leyenda-encimado" role="note">
          <span className="naranja">■</span> Empalme: el tramo de <strong>arriba va por fuera</strong> del de abajo (como las tejas).<br />
          <span className="verde">■</span> Encastre: el costado de la tira que <strong>monta sobre la de al lado</strong>.<br />
          <span style={{ color: COLOR_JUNTAS }}>│</span> Juntas: dónde termina cada tira y cada tramo.
        </div>
      )}
      {solPrendido && (
        <PanelSol estado={sol} onCambiar={cambiarSol} info={infoSol} onCerrar={() => cambiarSol({ activo: false, animando: false })}
          sinTerreno={!obraConTerreno} orientacion={params.terreno?.orientacion ?? 0}
          onOrientacion={(g) => onCambiarParam?.('terreno.orientacion', g)} />
      )}
      {/* v1.63 (pedido de Leandro: "fuimos agregando y ya no es claro"): la barra del 3D en tres grupos (cámara, qué se ve,
          herramientas), botones con ícono y nombre corto (el cartelito dice qué hace cada uno). La ayuda de cómo
          moverse, con "?" (y sola mientras se mide o se recorre). */}
      <div className="canvas-controls no-print">
        <div className="grupo-ctrl" role="group" aria-label="Cámara">
          <button className={`btn-ctrl${autoRotar ? ' activo' : ''}`} aria-pressed={autoRotar} onClick={() => setAutoRotar((v) => !v)}
            title={autoRotar ? 'Pausar el giro' : 'Girar la vista sola'}>
            <span aria-hidden="true">{autoRotar ? '⏸' : '▶'}</span><span className="etiqueta-ctrl">{autoRotar ? 'Pausar' : 'Girar'}</span>
          </button>
          <button className="btn-ctrl" title="Volver a la vista de frente"
            onClick={() => visorRef.current && mirarAlFrente(visorRef.current.camara, visorRef.current.controles, medidasVista(params, estructura))}>
            <span aria-hidden="true">🎯</span><span className="etiqueta-ctrl">Frente</span>
          </button>
          {conTerreno && (
            <button className="btn-ctrl" onClick={verTerreno} title="Ver todo el lote desde la calle">
              <span aria-hidden="true">🗺️</span><span className="etiqueta-ctrl">Terreno</span>
            </button>
          )}
        </div>
        <div className="grupo-ctrl" role="group" aria-label="Qué se ve">
          <button className={`btn-ctrl${realista ? ' activo' : ''}`} aria-pressed={realista} onClick={() => setRealista((v) => !v)}
            title="Realista: paneles sólidos, sombras y reflejos, sin las ayudas de dibujo (juntas, cotas, etiquetas)">
            <span aria-hidden="true">✨</span><span className="etiqueta-ctrl">Realista</span>
          </button>
          {esConstruccion && (
            <button className={`btn-ctrl${verAdentro ? ' activo' : ''}`} aria-pressed={verAdentro} onClick={() => setVerAdentro((v) => !v)}
              title="Ver adentro: las paredes (y el techo) que quedan entre vos y la casa se ocultan solas mientras girás">
              <span aria-hidden="true">🏠</span><span className="etiqueta-ctrl">Adentro</span>
            </button>
          )}
          <button className={`btn-ctrl${verAvance ? ' activo' : ''}`} aria-pressed={verAvance} onClick={() => setVerAvance((v) => !v)}
            title="Avance del armado: en verde los fierros que ya pusiste, en gris lo que falta (se marcan tocando cada pieza)">
            <span aria-hidden="true">🏗</span><span className="etiqueta-ctrl">Avance</span>
          </button>
          <button className={`btn-ctrl${soloHierro ? ' activo' : ''}`} aria-pressed={soloHierro} onClick={() => { setSoloHierro((v) => !v); setSoloPaneles(false); }}
            title="Ver estructura de hierro: sin maderas, revestimientos, aberturas, muebles, mesadas, instalaciones ni personas">
            <span aria-hidden="true">🔩</span><span className="etiqueta-ctrl">Solo hierro</span>
          </button>
          {/* v1.150: las puntas que no tocan nada (sin soldar). Solo aparece si hay alguna. */}
          {sueltas.length > 0 && (
            <button className={`btn-ctrl aviso-sueltas${verSueltas ? ' activo' : ''}`} aria-pressed={verSueltas} onClick={() => setVerSueltas((v) => !v)}
              title="Puntas de perfiles que no tocan ningún otro: no hay dónde soldarlas (se ven como bolas rojas)">
              <span aria-hidden="true">⚠</span><span className="etiqueta-ctrl">{sueltas.length} sin soldar</span>
            </button>
          )}
        </div>
        <div className="grupo-ctrl" role="group" aria-label="Herramientas">
          <button className={`btn-ctrl${midiendo ? ' activo' : ''}`} aria-pressed={midiendo} title={midiendo ? 'Terminar de medir' : 'Medir: tocá dos puntos'}
            onClick={() => { setMidiendo((v) => !v); setSeleccionada(null); setAberturaSeleccionada(null); }}>
            <span aria-hidden="true">📏</span><span className="etiqueta-ctrl">{midiendo ? 'Terminar' : 'Medir'}</span>
          </button>
          {/* v1.115: ir a una pieza escribiendo (las finitas cuestan agarrarlas en el 3D). */}
          <button className={`btn-ctrl${buscandoPieza ? ' activo' : ''}`} aria-pressed={buscandoPieza} title="Buscar una pieza por código de corte, tipo, pared o medida"
            onClick={() => setBuscandoPieza((v) => !v)}>
            <span aria-hidden="true">🔎</span><span className="etiqueta-ctrl">Ir a pieza</span>
          </button>
          <button className={`btn-ctrl btn-ayuda-ctrl${verAyudaVisor ? ' activo' : ''}`} aria-pressed={verAyudaVisor} onClick={() => setVerAyudaVisor((v) => !v)}
            title="Cómo moverse en el 3D" aria-label="Cómo moverse en el 3D">?</button>
          {/* v1.183.1 (Leandro: "la barra del lienzo es muy grande y molesta, ¿podés agruparla y reducirla?"): lo que se usa
              menos va en "Más"; el botón se marca si adentro hay algo prendido. */}
          <button className={`btn-ctrl btn-mas-ctrl${menuBarra || algoPrendidoEnMas ? ' activo' : ''}`} aria-expanded={menuBarra}
            onClick={() => setMenuBarra((v) => !v)} title="Más vistas y herramientas">
            <span aria-hidden="true">⋯</span><span className="etiqueta-ctrl">Más</span>
          </button>
        </div>
        {menuBarra && (
          <div className="menu-ctrl" role="menu">
            <small className="titulo-menu-ctrl">Qué se ve</small>
            {moduloSol && (
              <button className={`btn-ctrl${sol.activo ? ' activo' : ''}`} aria-pressed={sol.activo}
                onClick={() => cambiarSol({ activo: !sol.activo, animando: false })} title="Sol: la luz del día y la hora que elijas, con sombras">
                <span aria-hidden="true">☀️</span><span className="etiqueta-ctrl">Sol</span>
              </button>
            )}
            {onCruces && (
              <button className={`btn-ctrl${verSoldaduras ? ' activo' : ''}`} aria-pressed={verSoldaduras} onClick={() => setVerSoldaduras((v) => !v)}
                title="Soldaduras: un cubito naranja en cada unión donde una pieza se corta y se suelda contra otra. Tocá una pieza para elegir, en cada cruce, si se corta o pasa entera">
                <span aria-hidden="true">🔥</span><span className="etiqueta-ctrl">Soldaduras</span>
              </button>
            )}
            {onMarcarAvance && (
              <button className={`btn-ctrl${modoVarias ? ' activo' : ''}`} aria-pressed={modoVarias} onClick={() => setModoVarias((v) => !v)}
                title="Elegir varias piezas tocándolas (en la compu también con Shift + clic) para marcarlas puestas de una vez">
                <span aria-hidden="true">☑</span><span className="etiqueta-ctrl">Varias</span>
              </button>
            )}
            <button className={`btn-ctrl${soloPaneles ? ' activo' : ''}`} aria-pressed={soloPaneles} onClick={() => { setSoloPaneles((v) => !v); setSoloHierro(false); }}
              title="Ver solo los paneles: las tiras con sus juntas (dónde termina cada tira y cada tramo) y las aberturas, sin hierros ni muebles">
              <span aria-hidden="true">🧱</span><span className="etiqueta-ctrl">Solo paneles</span>
            </button>
            {/* v1.143 (Leandro: "debo poder desactivar la capa de personas y muebles, que queden estructura y aberturas"). */}
            {params.tipoProyecto === 'construccion' && (
              <button className={`btn-ctrl${sinGenteNiMuebles ? ' activo' : ''}`} aria-pressed={sinGenteNiMuebles} onClick={() => setSinGenteNiMuebles((v) => !v)}
                title="Saca las personas, los perros y los muebles (no se ven ni se tocan): queda la obra con sus aberturas. Se acuerda">
                <span aria-hidden="true">🚷</span><span className="etiqueta-ctrl">Sin gente ni muebles</span>
              </button>
            )}
            <button className={`btn-ctrl${colorPorPerfil ? ' activo' : ''}`} aria-pressed={colorPorPerfil} onClick={() => setColorPorPerfil((v) => !v)}
              title="Color por perfil: cada pieza del color de su caño (el mismo perfil, el mismo color). Apagado: por columna, viga, tirante…">
              <span aria-hidden="true">🎨</span><span className="etiqueta-ctrl">Por perfil</span>
            </button>
            <small className="titulo-menu-ctrl">Herramientas</small>
            {esConstruccion && (
              <button className={`btn-ctrl${modoPersona === 'primera' ? ' activo' : ''}`} aria-pressed={modoPersona === 'primera'}
                onClick={() => (modoPersona === 'primera' ? setModoPersona(null) : entrarEnPrimeraPersona())}
                title="Primera persona: recorrer la casa a la altura de los ojos (arrastrá para mirar, W A S D para caminar)">
                <span aria-hidden="true">👁</span><span className="etiqueta-ctrl">Recorrer</span>
              </button>
            )}
            {onJabalconDosPuntos && (
              <button className={`btn-ctrl${creandoJabalcon ? ' activo' : ''}`} aria-pressed={creandoJabalcon}
                title="Agregar una pieza (jabalcón, faja, columna, contramarco…): elegí qué es y su perfil, y tocá desde dónde hasta dónde. Después le cargás la medida real"
                onClick={() => { setCreandoJabalcon((v) => !v); setPuntoJabalcon(null); setMidiendo(false); setSeleccionada(null); setAberturaSeleccionada(null); }}>
                <span aria-hidden="true">📐</span><span className="etiqueta-ctrl">{creandoJabalcon ? 'Cancelar pieza' : '＋ Pieza (2 puntos)'}</span>
              </button>
            )}
          </div>
        )}
        {(avisoVisor || midiendo || modoPersona === 'primera' || verAyudaVisor) && (
          <span className="ctrl-tip">
            {avisoVisor ?? (midiendo
              ? 'Tocá dos hierros o dos puntos. Entre dos columnas mide de eje a eje. Esc para salir.'
              : modoPersona === 'primera'
                ? 'Arrastrá para mirar · W A S D o flechas para caminar · Shift corre · C agacharse · Esc para salir'
                : 'Arrastrá para girar · botón derecho para mover · rueda para acercar al mouse · doble clic: girar alrededor de ese punto · clic en un hierro o una abertura para seleccionarlo · Ctrl+C / Ctrl+V')}
          </span>
        )}
        {/* v1.27: qué se está resaltando (al pasar el mouse o fijado con 👁). */}
        {cartelResaltado && (
          <div className="cartel-resaltado no-print" role="status">
            <span className="muestra-resaltado" aria-hidden="true" />
            <span>{cartelResaltado}</span>
            {onSoltarResaltado && <button type="button" className="btn-ctrl" onClick={onSoltarResaltado} aria-label="Dejar de resaltar">✕</button>}
          </div>
        )}
        {/* v1.28: medidas fijadas (📏 Medir → 📌 Fijar), cada una se puede quitar. */}
        {medidasFijas.length > 0 && (
          <div className="medidas-fijas no-print" role="group" aria-label="Medidas fijadas">
            <span className="titulo-medidas">📌 Medidas:</span>
            {medidasFijas.map((m) => (
              <span key={m.numero} className="chip-medida">
                {m.nombre} {m.resultado.principal.toFixed(2)} m
                <button type="button" onClick={() => quitarMedidaFija(m.numero)} aria-label={`Quitar la medida ${m.nombre}`}>✕</button>
              </span>
            ))}
            <button type="button" className="btn-ctrl" onClick={() => setMedidasFijas([])}>Borrar todas</button>
          </div>
        )}
      </div>

      {/* v1.150: la lista de las puntas sueltas: cada una con "Ver" (la elige y la muestra) y "Pegar" (si hay con qué). */}
      {verSueltas && sueltas.length > 0 && (
        // v1.183.2 (Leandro: "también tapan y molestan"): más chica, plegada al abrir (solo el título con la cantidad), una
        // línea por punta; el detalle va en el cartelito (title).
        <div className={`lista-sueltas no-print${listaSueltasAbierta ? '' : ' plegada'}`} role="region" aria-label="Puntas sin soldar">
          <div className="seleccion-cabecera">
            <button type="button" className="btn-link titulo-sueltas" aria-expanded={listaSueltasAbierta} onClick={() => setListaSueltasAbierta((v) => !v)}
              title='No tocan ningún otro perfil (bolas rojas en el 3D). "Pegar" la alarga o la acorta hasta la cara del que tiene más cerca'>
              {listaSueltasAbierta ? '▾' : '▸'} ⚠ {sueltas.length} punta{sueltas.length === 1 ? '' : 's'} sin soldar
              {sueltas.some((x) => x.casi) && <small> ({sueltas.filter((x) => x.casi).length} no llegan por poco)</small>}</button>
            <button type="button" className="btn-cerrar" onClick={() => setVerSueltas(false)} aria-label="Cerrar">✕</button>
          </div>
          {listaSueltasAbierta && onPegarVarias && (() => {
            // v1.212: las que no llegan por poco (hasta 3 cm), todas juntas.
            const porPoco = sueltas.filter((x) => x.arreglo && x.casi && (x.falta ?? 1) <= 0.03);
            return porPoco.length > 1 && (
              <button type="button" className="btn-mini" onClick={() => onPegarVarias(porPoco)}
                title="Las alarga o las corre hasta la cara de la pieza que no alcanzan (hasta 3 cm). Un solo Ctrl+Z las vuelve">
                🔥 Pegar las {porPoco.length} que no llegan por poco</button>
            );
          })()}
          {listaSueltasAbierta && <ul>
            {sueltas.map((x) => (
              <li key={`${x.pieza.id}:${x.extremo}`} title={textoDeSuelta(x)}>
                <span className="nombre-suelta">{NOMBRE_TIPO_PIEZA[x.pieza.tipo] ?? x.pieza.tipo} · {x.pieza.largo.toFixed(2).replace('.', ',')} m
                  {x.casi ? ` · le faltan ${(x.falta * 100).toFixed(1).replace('.', ',')} cm` : ''}
                  {x.pieza.grupos?.[0] ? ` · ${nombreZonaDe(x.pieza.grupos[0])}` : ''}</span>
                <span className="botones-suelta">
                  <button type="button" className="btn-mini" onClick={() => irAPieza(x.pieza)}>Ver</button>
                  {x.arreglo && onPegarPunta && <button type="button" className="btn-mini" onClick={() => pegarPunta(x)}>Pegar</button>}
                </span>
              </li>
            ))}
          </ul>}
        </div>
      )}
      {['apoyar', 'plomo'].includes(alineando?.modo) && (
        <div className="medida-resultado no-print" role="status">
          {alineando.modo === 'apoyar'
            ? <>⤓ Tocá la pieza sobre la que {alineando.ids.length === 1 ? 'se apoya (y se suelda) la elegida' : `se apoyan las ${alineando.ids.length}`}: sube o baja entera hasta su cara de arriba.</>
            : <>⎸ Tocá la pieza que ya está a plomo: {alineando.ids.length === 1 ? 'la elegida queda' : `las ${alineando.ids.length} quedan`} en su mismo plano (solo se corren de costado).</>}
          {' '}<small>Esc: cancelar.</small>
        </div>
      )}
      {alineando?.modo === 'nivelar' && (
        <div className="medida-resultado no-print" role="status">
          ⎯ Tocá la pieza que ya está a nivel: {alineando.ids.length === 1 ? 'la elegida queda' : `las ${alineando.ids.length} quedan`} con la cara de arriba a su
          altura (solo suben o bajan){nivelarYMarcar ? ' y quedan marcadas puestas y con medida ✓' : ''}. <small>Esc: cancelar.</small>
        </div>
      )}
      {creandoJabalcon && (
        <div className="medida-resultado no-print" role="status">
          {/* v1.191: qué pieza es y con qué perfil, antes de tocar los dos puntos (desde dónde hasta dónde). */}
          <PiezaNueva eleccion={piezaNueva} catalogo={catalogo} params={params} aberturas={aberturas} onCambiar={setPiezaNueva} />
          📐 {puntoJabalcon ? <>Desde <strong>{(NOMBRE_TIPO_PIEZA[puntoJabalcon.pieza.tipo] ?? 'la pieza').toLowerCase()}</strong> a {puntoJabalcon.punto[1].toFixed(2).replace('.', ',')} m de alto: ahora tocá <strong>hasta dónde</strong> (otra pieza).</>
            : <>Tocá <strong>desde dónde</strong> (un hierro: la punta va a su cara).</>}
          {' '}<small>Las puntas llegan a la cara de cada pieza (cortadas en ángulo si van cruzadas). Esc: cancelar.</small>
        </div>
      )}
      {midiendo && medida?.resultado && (
        <div className="medida-resultado no-print" role="status">
          <strong>{medida.resultado.principal.toFixed(2)} m</strong>
          {medida.resultado.entreEjes ? ' entre ejes' : ''}
          {' · '}horizontal {medida.resultado.horizontal.toFixed(2)} m · vertical {medida.resultado.vertical.toFixed(2)} m
          {!medida.resultado.entreEjes && ` · en línea recta ${medida.resultado.total.toFixed(2)} m`}
          <button type="button" className="btn-ctrl btn-fijar" onClick={fijarMedida} title="Dejarla dibujada (sale en el PDF) y medir otra">📌 Fijar</button>
        </div>
      )}

      {aberturaElegida && (
        <div {...propsSeleccion('Abertura seleccionada')}>
          {/* v1.27: cerrar arriba a la derecha (como cualquier ventana); las acciones, en el pie. */}
          <div className="seleccion-cabecera">
            <strong>Abertura seleccionada</strong>
            {botonPlegar}<button type="button" className="btn-cerrar" onClick={() => setAberturaSeleccionada(null)} aria-label="Cerrar" title="Cerrar (Esc)">✕</button>
          </div>
          <ul className="opening-list">
            <FilaAbertura abertura={aberturaCruda(aberturaElegida)} numero={aberturas.indexOf(aberturaElegida) + 1} params={params}
              unidad={unidad} onActualizar={onActualizarAbertura} conAcciones={false}
              perfiles={catalogo?.filter((i) => i.categoria === 'hierro') ?? null}
              perfilGeneral={catalogo?.find((i) => i.id === INSUMO.MARCO_ABERTURA)?.perfil ?? ''} />
          </ul>
          {moviendoAbertura && <p className="nota">Arrastrala por la pared o usá las flechas: ← → por la pared (vista desde afuera), ↑ ↓ el antepecho; 1 cm (Shift: 10 cm). Esc: listo.</p>}
          {avisoAbertura && <p className="error" role="alert">{avisoAbertura}</p>}
          {/* v1.146: puesta en obra, de un toque (como las piezas). */}
          {onMarcarObra && <BotonPuestaObra clave={`abertura:${aberturaElegida.id}`} avance={avanceObra} onMarcar={onMarcarObra} />}
          {onMoverAbertura && <MedirAbertura abertura={aberturaElegida} piezas={piezasDeLaVista} params={params} catalogo={catalogo}
            onMover={(du, dv) => onMoverAbertura(aberturaElegida.id, du, dv)} />}
          <div className="seleccion-acciones">
            {onMoverAbertura && (
              <button type="button" className={`btn-ctrl${moviendoAbertura ? ' activo' : ''}`} aria-pressed={moviendoAbertura}
                onClick={() => setMoviendoAbertura((v) => !v)} title="Recién con esto se puede arrastrar (así no se mueve sin querer)">
                {moviendoAbertura ? '✓ Listo' : '✥ Mover'}
              </button>
            )}
            <button className="btn-ctrl" title="Crea una igual al lado (Ctrl+C y Ctrl+V hace lo mismo)"
              onClick={() => { const nueva = onPegarAbertura(aberturaElegida); if (nueva) setAberturaSeleccionada(nueva.id); }}>Duplicar</button>
            {/* v1.136 (Leandro: "permitime agregar… jambas y poder moverlas y verificando las medidas"). */}
            {onContramarco && (
              <button type="button" className="btn-ctrl" title="Agrega dintel, travesaño de antepecho y dos jambas del alto del vano, como piezas tuyas: se arrastran, se recortan y se marcan puestas"
                onClick={() => { const ids = onContramarco(aberturaElegida); if (ids?.length) { setAberturaSeleccionada(null); setSeleccionada(ids[ids.length - 1]); } }}>
                ＋ Contramarco a mano</button>
            )}
            <button className="btn-del-texto eliminar-aparte"
              onClick={() => { onQuitarAbertura(aberturaElegida.id); setAberturaSeleccionada(null); }}>Eliminar abertura</button>
          </div>
        </div>
      )}

      {/* v1.65: tira (o placa) de panel tocada: su tamaño, lo que se pide y qué cortarle. */}
      {datosTira && (
        <div {...propsSeleccion('Panel seleccionado')}>
          <div className="seleccion-cabecera">
            <strong>{datosTira.tipo.nombre} · {datosTira.pared.lado === 'techo' ? 'Techo' : nombreDePared(datosTira.pared.lado, params)}{datosTira.signo < 0 ? ' (por dentro)' : ''}</strong>
            {botonPlegar}<button type="button" className="btn-cerrar" onClick={() => setTiraElegida(null)} aria-label="Cerrar" title="Cerrar (Esc)">✕</button>
          </div>
          {datosTira.tira.placa ? (
            <p>Placa columna {datosTira.tira.columna} de {datosTira.tira.columnas}, fila {datosTira.tira.fila} de {datosTira.tira.filas}
              {' '}(desde abajo a la izquierda, vista desde afuera): {metros(datosTira.tira.ancho)} × {metros(datosTira.tira.alto)}
              {datosTira.tira.ancho < datosTira.tipo.anchoPlaca - 0.005 || datosTira.tira.alto < datosTira.tipo.largoPlaca - 0.005 ? ' (cortada)' : ' (entera)'}</p>
          ) : (<>
            {datosTira.tramo && <p className="nota">Tramo de {metros(datosTira.tramo.x0)} a {metros(datosTira.tramo.x1)} (otro panel en una parte de {datosTira.pared.lado === 'techo' ? 'el techo' : 'la pared'})</p>}
            <p>Tira <strong>{datosTira.tira.n} de {datosTira.tira.total}</strong> (de izquierda a derecha{datosTira.tramo ? ', en este tramo' : ''}, vista desde afuera) ·
              {' '}{metros(datosTira.tira.ancho)} de ancho · {datosTira.tira.pedidos.length === 1
                ? <>se pide de <strong>{metros(datosTira.tira.pedidos[0])}</strong></>
                : <>se pide en {datosTira.tira.pedidos.length} pedazos: <strong>{datosTira.tira.pedidos.map(metros).join(' + ')}</strong></>}</p>
            {datosTira.tira.cortes.length > 0
              ? <ul className="cortes-tira">{datosTira.tira.cortes.map((c) => <li key={c}>{c}</li>)}</ul>
              : <p className="nota">Va entera: sin cortes.</p>}
            {datosTira.tira.desperdicio > 0.005 && <p className="nota">Se tiran ≈ {datosTira.tira.desperdicio.toFixed(2).replace('.', ',')} m² de esta tira.</p>}
            {/* v1.90: de qué tira entera sale cada pedazo, y cambiarlo (por ejemplo, del sobrante del techo o de otra pared). */}
            {pedazosTocados.length > 0 && (
              <div className="sale-de-tira">
                {pedazosTocados.map((l) => {
                  const elegido = datosTira.tipo.tirasManuales?.[l.id];
                  return (
                    <label key={l.id}>Pedazo de {metros(l.largo)}{pedazosTocados.length > 1 ? ` (desde ${metros(l.y0)})` : ''}: sale de la tira <strong>T{l.n}</strong>{l.manual ? ' (elegida)' : ''}
                      {onCambiarInsumo && (
                        <select value={elegido ? `${elegido.pared}|${elegido.n}` : ''} aria-label={`De qué tira sale el pedazo de ${metros(l.largo)}`}
                          onChange={(ev) => onCambiarInsumo(datosTira.tipo.id, 'tirasManuales', cambiarTiraManual(datosTira.tipo.tirasManuales ?? {}, l.id, ev.target.value))}>
                          <option value="">que la elija la app</option>
                          {destinosDeTiras(tirasDelTipoTocado.tirasPorPared).map(([v, t]) => <option key={v} value={v}>{t}</option>)}
                        </select>
                      )}
                    </label>
                  );
                })}
                <small className="nota">Podés mandarlo a cualquier tira: de otra pared o del techo (y al revés). Con "recortes en la misma pared" la app sola no los mezcla; con "en cualquier pared" sí.</small>
              </div>
            )}
          </>)}
          {/* v1.97 (Leandro: "quiero editar desde acá también"): el panel de esta tira o de todo su tramo. */}
          {datosTira.editar && onCambiarParam && !datosTira.tira.placa && (() => {
            const { ruta, largo, base, tramos, inicio, seg } = datosTira.editar;
            const x0 = inicio + datosTira.tira.x0;
            const x1 = Math.min(largo, x0 + datosTira.tira.ancho);
            const poner = (desde, hasta, panel) => onCambiarParam(ruta, tramosConPanel(largo, base, tramos, desde, hasta, panel));
            const opciones = (paneles ?? []).map((p) => <option key={p.id} value={p.id}>{p.nombre}{p.id === base ? ' (el de la pared)' : ''}</option>);
            return (
              <div className="panel-de-la-tira">
                <label>Esta tira ({metros(x0)} a {metros(x1)}) va con
                  <select value={seg.panel} onChange={(ev) => poner(x0, x1, ev.target.value)}>{opciones}</select>
                </label>
                {datosTira.tramo && (
                  <label>Todo su tramo ({metros(seg.x0)} a {metros(seg.x1)}) va con
                    <select value={seg.panel} onChange={(ev) => poner(seg.x0, seg.x1, ev.target.value)}>{opciones}</select>
                  </label>
                )}
                <small className="nota">Sale en Paredes (o Techo) → "Otro panel en una parte", donde se ajusta al centímetro.</small>
              </div>
            );
          })()}
          <p className="nota">El plano de cada panel está en Planos, debajo de cada pared.</p>
        </div>
      )}

      {/* v1.44: mueble elegido: se arrastra con el mouse, flechas para correrlo, R o los botones para girarlo. */}
      {muebleDelPanel && (
        <div {...propsSeleccion('Mueble elegido')}>
          <div className="seleccion-cabecera">
            <div><strong>Mueble:</strong> {muebleDelPanel.nombre}
              {moviendoMueble ? ' · arrastralo o usá las flechas: 1 cm (Shift: 10 cm) · R: girar · Esc: listo' : ' · su ficha está abierta para editarlo'}</div>
            {botonPlegar}<button type="button" className="btn-cerrar" onClick={() => setMuebleElegido(null)} aria-label="Soltar el mueble">✕</button>
          </div>
          {/* v1.146: llevado / instalado (muebles, electrodomésticos, sanitarios). */}
          {onMarcarObra && <BotonPuestaObra clave={`mueble:${muebleDelPanel.id}`} avance={avanceObra} onMarcar={onMarcarObra} />}
          {/* v1.49: si se sale por una pared o choca con algo, se avisa acá también (y su contorno se ve rojo). */}
          {avisoDeChoques(choquesDelMueble(params, muebleDelPanel)) && (
            <p className="error" role="alert">{avisoDeChoques(choquesDelMueble(params, muebleDelPanel))}</p>
          )}
          <div className="seleccion-acciones">
            <button type="button" className={`btn-ctrl${moviendoMueble ? ' activo' : ''}`} aria-pressed={moviendoMueble}
              onClick={() => setMoviendoMueble((v) => !v)} title="Recién con esto se puede arrastrar (así no se mueve sin querer)">
              {moviendoMueble ? '✓ Listo' : '✥ Mover'}
            </button>
            <button type="button" className="btn-ctrl" onClick={() => onGirarMueble?.(muebleDelPanel.id, -1)}>↺ Girar 90°</button>
            <button type="button" className="btn-ctrl" onClick={() => onGirarMueble?.(muebleDelPanel.id, 1)}>↻ Girar 90°</button>
          </div>
        </div>
      )}

      {/* v1.45: persona elegida: camina hasta lo que toques, o se maneja con el teclado, o se ve con sus ojos. */}
      {personaDelPanel && (
        <div {...propsSeleccion('Persona elegida')}>
          <div className="seleccion-cabecera">
            <div><strong>{personaDelPanel.nombre}</strong>
              {modoPersona === 'manejar' ? ' · W A S D o flechas para caminar · Shift corre · C agacharse · Esc: dejar de manejar'
                : modoPersona === 'primera' ? ' · viendo con sus ojos'
                : ' · tocá el piso y camina hasta ahí; tocá algo y va a buscarlo (se agacha o se estira según la altura); tocá la cama, un sillón, una silla o el inodoro y se acuesta o se sienta'}</div>
            {botonPlegar}<button type="button" className="btn-cerrar" onClick={() => { setPersonaElegida(null); setModoPersona(null); }} aria-label="Soltar a la persona">✕</button>
          </div>
          {avisoPersona && <p className="error" role="alert">{avisoPersona}</p>}
          <div className="seleccion-acciones">
            {personaDelPanel.id !== 'visitante' && (
              <button type="button" className={`btn-ctrl${modoPersona === 'manejar' ? ' activo' : ''}`} aria-pressed={modoPersona === 'manejar'}
                onClick={() => setModoPersona((m) => (m === 'manejar' ? null : 'manejar'))}>🎮 Manejar con el teclado</button>
            )}
            <button type="button" className={`btn-ctrl${modoPersona === 'primera' ? ' activo' : ''}`} aria-pressed={modoPersona === 'primera'}
              onClick={() => setModoPersona((m) => (m === 'primera' ? null : 'primera'))}>👁 Ver con sus ojos</button>
          </div>
        </div>
      )}

      {/* v1.115: ir a pieza */}
      {buscandoPieza && (() => {
        const encontradas = buscarPiezas(piezasDeLaVista, textoBuscarPieza, textoDePieza);
        return (
          <div className="ir-a-pieza no-print" role="search">
            <input type="search" autoFocus placeholder="5.13f · columna frente · 4,95" value={textoBuscarPieza} aria-label="Buscar una pieza"
              onChange={(e) => setTextoBuscarPieza(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && encontradas[0]) { setSeleccionada(encontradas[0].id); setBuscandoPieza(false); } if (e.key === 'Escape') setBuscandoPieza(false); }} />
            {textoBuscarPieza.trim() && (encontradas.length ? (
              <ul>
                {encontradas.map((p) => (
                  <li key={p.id}><button type="button" className="btn-link" onClick={() => { setSeleccionada(p.id); setBuscandoPieza(false); }}>
                    {textoDePieza(p).split(' corte ')[0].replace(/(\d)\.(\d)/g, '$1,$2')}{codigosCorte?.get(p.id) ? <small> · corte {textoDeCodigo(codigosCorte.get(p.id))}</small> : null}</button></li>
                ))}
              </ul>
            ) : <p className="vacio">Ninguna pieza con "{textoBuscarPieza}".</p>)}
          </div>
        );
      })()}
      {/* v1.89: las elegidas con Shift + clic: marcarlas puestas (o verificadas) todas juntas. */}
      {onMarcarAvance && (varias.length > 0 || modoVarias) && (
        <div className={`varias-elegidas no-print${variasPlegada ? ' plegada' : ''}`} role="region" aria-label="Piezas elegidas">
          {/* v1.135 (Leandro: "varias-elegidas es molesto"): abajo (no tapa la obra) y se pliega a una línea; se acuerda. */}
          <button type="button" className="boton-plegar-leyenda" aria-expanded={!variasPlegada}
            title={variasPlegada ? 'Mostrar las acciones de las elegidas' : 'Achicar esta barra'} onClick={() => setVariasPlegada((v) => !v)}>
            {variasPlegada ? '▸' : '▾'}</button>
          <strong>{varias.length} pieza{varias.length === 1 ? '' : 's'} elegida{varias.length === 1 ? '' : 's'}</strong>
          {variasPlegada && varias.length > 0 && <button type="button" className="btn-mini" onClick={() => setVarias([])}>Soltar</button>}
          {!variasPlegada && <small>{varias.length ? `${varias.reduce((a, id) => a + (piezasPorId.get(id)?.largo ?? 0), 0).toFixed(2).replace('.', ',')} m · ${varias.filter((id) => avancePiezas[id]?.instalada).length} ya puestas`
            : 'Tocá las piezas (o Shift + clic) para sumarlas'}</small>}
          {/* v1.149: elegir de un toque todas las de una pared, el piso, el techo… (y, si querés, solo una clase). */}
          {!variasPlegada && (
            <div className="elegir-grupo">
              <select aria-label="Elegir todas las de" value={grupoElegido.grupo} onChange={(e) => elegirGrupo(e.target.value, grupoElegido.clase)}>
                <option value="">Elegir todas las de…</option>
                <optgroup label="Paredes">
                  {PAREDES.filter((w) => cuantasDeGrupo[w]).map((w) => <option key={w} value={w}>{nombreZonaDe(w)} · {cuantasDeGrupo[w]}</option>)}
                </optgroup>
                <optgroup label="Pisos, techo y más">
                  {GRUPOS_FIJOS.filter((g) => cuantasDeGrupo[g.clave]).map((g) => <option key={g.clave} value={g.clave}>{g.nombre} · {cuantasDeGrupo[g.clave]}</option>)}
                </optgroup>
              </select>
              <select aria-label="Qué piezas" value={grupoElegido.clase} onChange={(e) => elegirGrupo(grupoElegido.grupo, e.target.value)}>
                <option value="">todas las piezas</option>
                {CLASES.map((c) => <option key={c.clave} value={c.clave}>solo {c.nombre.toLowerCase()}</option>)}
              </select>
              {grupoElegido.grupo && varias.length > 0 && (
                <button type="button" className="btn-mini" title="Suma las de ese grupo a las que ya tenés elegidas"
                  onClick={() => elegirGrupo(grupoElegido.grupo, grupoElegido.clase, true)}>＋ Sumar</button>
              )}
            </div>
          )}
          {/* v1.164 (Leandro: "seleccionar varias piezas y dejarlas como 'Pared Frente'; algunas van a coincidir en dos o
              más"): en qué paredes están las elegidas, y sumarlas a una pared, sacarlas o volver a lo que dice la app. */}
          {!variasPlegada && varias.length > 0 && onParedesVarias && (() => {
            const elegidas = varias.map((id) => piezasPorId.get(id)).filter(Boolean);
            const enCada = PAREDES.map((w) => [w, elegidas.filter((p) => paredesDePieza(p, planosParedes).includes(w)).length]).filter(([, n]) => n);
            const aMano = elegidas.some((p) => p.paredManual?.length || p.paredSacada?.length);
            return (
              <div className="paredes-varias">
                <small>Están en: {enCada.length ? enCada.map(([w, n]) => `${nombreZonaDe(w)} ${n}`).join(' · ') : 'ninguna pared'}
                  {elegidas.some((p) => p.grupos?.includes('techo')) ? ` · techo ${elegidas.filter((p) => p.grupos?.includes('techo')).length}` : ''}</small>
                <select aria-label="Pared de las elegidas" value="" onChange={(e) => {
                  const [accion, lado] = e.target.value.split(':');
                  if (accion) onParedesVarias(varias, lado, accion);
                }}>
                  <option value="">Pared de las {elegidas.length}…</option>
                  <optgroup label="Sumarlas (quedan también en las suyas)">
                    {PAREDES.map((w) => <option key={w} value={`sumar:${w}`}>＋ {nombreZonaDe(w)}</option>)}
                    <option value="sumar:techo">＋ Techo (también son del techo)</option>
                  </optgroup>
                  <optgroup label="Sacarlas de">
                    {enCada.map(([w]) => <option key={w} value={`sacar:${w}`}>− {nombreZonaDe(w)}</option>)}
                    {elegidas.some((p) => p.grupos?.includes('techo')) && <option value="sacar:techo">− Techo</option>}
                  </optgroup>
                  {aMano && (
                    <optgroup label="Volver a como las arma la app">
                      {PAREDES.map((w) => <option key={w} value={`app:${w}`}>↺ {nombreZonaDe(w)}</option>)}
                    </optgroup>
                  )}
                </select>
              </div>
            );
          })()}
          {!variasPlegada && varias.length > 0 && (<>
            {/* v1.115 (Leandro: "seleccionar las piezas y elegir el día que fueron instaladas"). */}
            <label className="dia-instalada">Día{' '}
              <input type="date" value={diaVarias} max={fechaDeHoy()} onChange={(e) => setDiaVarias(e.target.value || fechaDeHoy())} />
            </label>
            <button type="button" className="btn-ctrl" onClick={() => { onMarcarAvance(varias, 'instalada', diaVarias); setVarias([]); }}>
              ✓ Marcar puestas {diaVarias === fechaDeHoy() ? 'hoy' : `el ${diaVarias.split('-').reverse().join('/')}`}</button>
            {/* v1.208: puestas, sin día (no te acordás cuándo). */}
            <button type="button" className="btn-mini" onClick={() => { onMarcarAvance(varias, 'instalada', NO_RECUERDO); setVarias([]); }}>✓ Puestas (no recuerdo el día)</button>
            {varias.some((id) => avancePiezas[id]?.instalada) && (
              <button type="button" className="btn-mini" title="A las ya puestas les cambia el día"
                onClick={() => onMarcarAvance(varias.filter((id) => avancePiezas[id]?.instalada), 'fecha', diaVarias)}>Poner este día a las ya puestas</button>
            )}
            <button type="button" className="btn-mini" onClick={() => onMarcarAvance(varias, 'verificada', true)}>Medida ✓</button>
            {onMoverVarias && (
              <button type="button" className="btn-mini" title="Una sola vez: cada una sube o baja hasta tocar lo que tiene debajo. Para que quede apoyada aunque cambies medidas, elegí “Apoyada encima” en Cómo termina."
                onClick={() => apoyarElegidas(varias)}>⤓ Apoyar sobre lo de abajo</button>
            )}
            {onAlzarPuntas && varias.some((id) => { const p = piezasPorId.get(id); return p && inclinada(p); }) && (
              <button type="button" className="btn-mini" title="Las inclinadas: cada punta sobre lo que tiene debajo"
                onClick={() => apoyarPorPuntas(varias)}>⤓ Cada punta</button>
            )}
            {onDeCostado && (() => {
              // v1.212: los perfiles C acostados de las elegidas: de costado (cara lisa arriba) o parados.
              const deC = varias.filter((id) => { const p = piezasPorId.get(id); return p && puedeIrDeCostado(p, catalogo); });
              return deC.length > 0 && (<>
                <button type="button" className="btn-mini" title="Perfil C acostado con la cara lisa para arriba: 4 cm de alto y 8 cm de ancho"
                  onClick={() => onDeCostado(deC, true)}>▭ De costado ({deC.length})</button>
                <button type="button" className="btn-mini" title="Perfil C parado: 8 cm de alto y 4 cm de ancho"
                  onClick={() => onDeCostado(deC, false)}>▯ Parados</button>
              </>);
            })()}
            {onEliminarVarias && (
              <button type="button" className={`btn-del-texto${confirmarEliminar ? ' activo' : ''}`}
                title="Se pueden volver con Ctrl+Z o desde Piezas a mano → eliminadas"
                onClick={() => {
                  if (!confirmarEliminar) { setConfirmarEliminar(true); return; }
                  const error = onEliminarVarias(varias);
                  if (!error) { setAvisoApoyo(`🗑 ${varias.length} eliminada${varias.length === 1 ? '' : 's'} (Ctrl+Z las vuelve).`); setVarias([]); }
                }}>{confirmarEliminar ? `¿Seguro? Tocá de nuevo para eliminar las ${varias.length}` : `🗑 Eliminar las ${varias.length}`}</button>
            )}
            {onMoverVarias && (
              <button type="button" className={`btn-mini${alineando?.modo === 'apoyar' ? ' activo' : ''}`} title="Tocá después la pieza sobre la que se apoyan (y se sueldan)"
                onClick={() => setAlineando(alineando ? null : { ids: [...varias], modo: 'apoyar' })}>⤓ Sobre la que toque…</button>
            )}
            {avisoApoyo && <small className="detalle" role="status"> {avisoApoyo}</small>}
            {/* v1.118 (Leandro: la correa "Perfil C 80x40… · el perfil" está mal): el mismo perfil a todas las elegidas. */}
            {/* v1.133: los mismos botones de caño que en la tarjeta de una pieza. */}
            {/* v1.189: de qué perfil son (con el tipo de cada pieza) y "Pasar las N a" (también a un perfil nuevo). */}
            {onPerfilVarias && (
              <PerfilesDeLasElegidas piezas={varias.map((id) => piezasPorId.get(id)).filter(Boolean)} catalogo={catalogo}
                rapidos={perfilesRapidos} cambiado={varias.some((id) => params.piezasEditadas?.[id]?.perfilLista)}
                onElegir={(id) => onPerfilVarias(varias, id)} onQuedarse={setVarias}
                onPerfilNuevo={onPerfilNuevoVarias ? (perfil) => onPerfilNuevoVarias(varias, perfil) : null} />
            )}
            {/* v1.149 (Leandro: "agrupar por pared Frente y poder alinearlas todas… todo lo posible, pero ordenado y simple"):
                un botón que hace todo (plomo + nivel por filas) y dice antes cuánto hay que corregir. */}
            {onAlinearElegidas && (() => {
              const elegidas = varias.map((id) => piezasPorId.get(id)).filter(Boolean);
              const d = alinearTodo(elegidas, catalogo, planosParedes);
              const cm = (m) => (m * 100).toFixed(1).replace('.', ',');
              const opciones = { marcar: nivelarYMarcar, dia: diaVarias };
              const alinear = (que) => { if (!onAlinearElegidas(varias, que, opciones)) setVarias([]); };
              const nada = !d.plomo.piezas && !d.nivel.piezas;
              return (
                <div className="alinear-elegidas">
                  <strong>📐 Alinear</strong>
                  <small className={nada ? '' : 'desnivel'}>
                    {nada ? 'ya están al plomo y a nivel' : [
                      d.plomo.piezas ? `${d.plomo.piezas} fuera de plomo (hasta ${cm(d.plomo.maximo)} cm)` : null,
                      d.nivel.piezas ? `${d.nivel.conDesnivel} fila${d.nivel.conDesnivel === 1 ? '' : 's'} con desnivel (hasta ${cm(d.nivel.maximo)} cm)` : null,
                    ].filter(Boolean).join(' · ')}</small>
                  <button type="button" className="btn-ctrl" disabled={nada && !nivelarYMarcar}
                    title="Cada pieza de pared al plano de su pared y cada fila de horizontales a nivel (a la más alta de la fila)"
                    onClick={() => alinear({ plomo: true, filas: true })}>✓ Alinear todo{nivelarYMarcar ? ' y marcar' : ''}</button>
                  {/* v1.208: a plomo con una que elegís (la que ya está bien). */}
                  <button type="button" className={`btn-mini${alineando?.modo === 'plomo' ? ' activo' : ''}`} title="Tocá después la pieza que ya está a plomo"
                    onClick={() => setAlineando(alineando ? null : { ids: [...varias], modo: 'plomo' })}>⎸ A plomo con la que toque…</button>
                  {d.plomo.piezas > 0 && d.nivel.piezas > 0 && (<>
                    <button type="button" className="btn-mini" onClick={() => alinear({ plomo: true, filas: false })}>Solo plomo</button>
                    <button type="button" className="btn-mini" onClick={() => alinear({ plomo: false, filas: true })}>Solo nivel</button>
                  </>)}
                  <label className="casilla-opcional" title="Quedan puestas ese día (el de arriba) y con la medida verificada">
                    <input type="checkbox" checked={nivelarYMarcar} onChange={(e) => setNivelarYMarcar(e.target.checked)} /> y marcarlas puestas</label>
                </div>
              );
            })()}
            {/* v1.148 (Leandro: "no veo útil lo de alinear… seleccionar varias y poder alinear la parte superior para registrar
                que están puestas a nivel"): nivelar arriba. v1.149: queda como "más opciones" debajo de Alinear. */}
            {onNivelar && (() => {
              const elegidas = varias.map((id) => piezasPorId.get(id)).filter(Boolean);
              const horizontales = elegidas.filter(esHorizontal);
              if (!horizontales.length) return null;
              const dif = diferenciaDeNivel(horizontales, catalogo);
              const base = alturaVarias.desde === 'piso2' && estructura.entrepiso ? estructura.entrepiso.y : (params.elevacion ?? 0);
              const actual = Number((caraDeArriba(horizontales[0], catalogo) - base).toFixed(3));
              const opciones = { marcar: nivelarYMarcar, dia: diaVarias };
              const nivelar = (ref) => { if (!onNivelar(varias, ref, opciones)) setVarias([]); };
              return (
                <details className="nivelar-varias">
                  <summary><strong>⎯ Todas a una misma altura</strong></summary>
                  <small className={dif > 0.002 ? 'desnivel' : ''}>{dif === null ? '' : dif <= 0.002 ? 'ya están a nivel' : `hoy hay ${(dif * 100).toFixed(1).replace('.', ',')} cm de diferencia`}</small>
                  {horizontales.length > 1 && <button type="button" className="btn-ctrl" title="Las más bajas suben hasta la más alta (lo normal: se suplementa lo bajo)" onClick={() => nivelar('alta')}>A la más alta</button>}
                  {horizontales.length > 1 && <button type="button" className="btn-mini" onClick={() => nivelar('baja')}>A la más baja</button>}
                  <button type="button" className={`btn-mini${alineando?.modo === 'nivelar' ? ' activo' : ''}`} title="Tocá después la pieza que ya está a nivel"
                    onClick={() => setAlineando(alineando ? null : { ids: [...varias], modo: 'nivelar' })}>A la que toque…</button>
                  <span className="altura-varias">
                    {estructura.entrepiso && (
                      <select aria-label="Desde qué piso" value={alturaVarias.desde} onChange={(e) => setAlturaVarias({ desde: e.target.value })}>
                        <option value="piso">desde el piso</option>
                        <option value="piso2">desde el piso 2</option>
                      </select>
                    )}
                    <CampoNumero key={`altura-${varias.join(',')}-${alturaVarias.desde}`} etiqueta="o a esta altura (cara de arriba)" unidad={unidad} valor={actual}
                      onCambio={(v) => (v < -0.5 || v > 15 ? 'Fuera de la obra' : onNivelar(varias, base + v, opciones))} />
                  </span>
                </details>
              );
            })()}
            <button type="button" className="btn-mini" onClick={() => onMarcarAvance(varias, 'instalada', false)}>Sacar "puesta"</button>
            <button type="button" className="btn-mini" onClick={() => setVarias([])}>Soltar</button>
          </>)}
        </div>
      )}

      {piezaSeleccionada && (
        <div {...propsSeleccion('Pieza seleccionada', { compactable: !editandoId && !verJabalconesColumna && !verPieZanca })}>
          <div className="seleccion-cabecera">
            <div>
              {/* v1.72 (Leandro): primero qué pieza es, su largo y su perfil; sin "Seleccionada:". */}
              <strong>{NOMBRE_TIPO_PIEZA[piezaSeleccionada.tipo] ?? piezaSeleccionada.tipo} · {piezaSeleccionada.largo.toFixed(2).replace('.', ',')} m</strong>
              {' · '}{perfilDePieza(piezaSeleccionada, catalogo)}
              <small className="detalle"> · {describirPieza(piezaSeleccionada, params).split(' · ').slice(1, -1).join(' · ')}</small>
              {/* v1.176 (Leandro: "el borde de piso 2 también es parte de la pared Patio´"): un borde anotado en el piso que va
                  en el plano de una pared también es de esa pared (ya contaba así en firmeza y en "elegir por pared"; ahora se ve). */}
              {(() => {
                const tambien = paredesDePieza(piezaSeleccionada, planosParedes).filter((w) => !piezaSeleccionada.grupos?.includes(w));
                return tambien.length > 0 && <small className="detalle tambien-de-pared"> · también de {tambien.map((w) => nombreZonaDe(w)).join(' y ')}</small>;
              })()}
              {/* v1.68: su código en la hoja de corte (Presupuesto → Cortes): "2.3b" = grupo 2, barra 3, pieza b. */}
              {codigosCorte?.get(piezaSeleccionada.id) && <span className="codigo-corte"> · corte {textoDeCodigo(codigosCorte.get(piezaSeleccionada.id))}</span>}
              {/* v1.126: el jabalcón va cortado en ángulo contra la columna y contra el piso o la viga. */}
              {piezaSeleccionada.cortes && <span className="detalle"> · {piezaSeleccionada.cortes.texto ?? `cortes a ${piezaSeleccionada.cortes.columna}° (columna) y ${piezaSeleccionada.cortes.viga}° (piso o viga)`},
                lado largo {piezaSeleccionada.ladoLargo.toFixed(2).replace('.', ',')} m</span>}
              {piezaSeleccionada.editada && <span className="marca-editada"> · editada</span>}
            </div>
            {botonPlegar}<button type="button" className="btn-cerrar" onClick={() => { setSeleccionada(null); setEditandoId(null); }}
              aria-label="Cerrar" title="Cerrar (Esc)">✕</button>
          </div>
          {/* v1.177 (Leandro: "hay otras piezas así que no puedo agregar a otro grupo, como el borde de techo en pared
              Vecino"): la pared de ESTA pieza, sin tener que pasar por "Varias". Sumar = queda también en la suya. */}
          {onParedesVarias && (() => {
            const p = piezaSeleccionada;
            const estaEn = paredesDePieza(p, planosParedes);
            const aMano = Boolean(p.paredManual?.length || p.paredSacada?.length);
            return (
              <div className="paredes-de-pieza">
                <small>Pared: {estaEn.length ? estaEn.map((w) => nombreZonaDe(w)).join(' y ') : 'ninguna'}{p.grupos?.includes('techo') ? ' · y del techo' : ''}</small>
                <select aria-label="Pared de esta pieza" value="" onChange={(e) => {
                  const [accion, lado] = e.target.value.split(':');
                  if (accion) onParedesVarias([p.id], lado, accion);
                }}>
                  <option value="">Cambiar…</option>
                  <optgroup label="Sumarla (queda también donde está)">
                    {PAREDES.filter((w) => !estaEn.includes(w)).map((w) => <option key={w} value={`sumar:${w}`}>＋ {nombreZonaDe(w)}</option>)}
                    {/* v1.206: también del techo (ej. la solera que hace de borde de techo). */}
                    {!p.grupos?.includes('techo') && <option value="sumar:techo">＋ Techo (también es del techo)</option>}
                  </optgroup>
                  {(estaEn.length > 0 || p.grupos?.includes('techo')) && (
                    <optgroup label="Sacarla de">
                      {estaEn.map((w) => <option key={w} value={`sacar:${w}`}>− {nombreZonaDe(w)}</option>)}
                      {p.grupos?.includes('techo') && <option value="sacar:techo">− Techo</option>}
                    </optgroup>
                  )}
                  {aMano && (
                    <optgroup label="Volver a como la arma la app">
                      {PAREDES.map((w) => <option key={w} value={`app:${w}`}>↺ {nombreZonaDe(w)}</option>)}
                    </optgroup>
                  )}
                </select>
              </div>
            );
          })()}
          {/* v1.138 (Leandro: "el selector de instalada está lejos, debe estar más sencillo"): lo de todos los días, arriba de
              todo y de un toque: puesta, medida verificada e imán. El día y la medida real siguen más abajo. */}
          <div className="acciones-rapidas">
            {onMarcarAvance && (() => {
              const av = avancePiezas[piezaSeleccionada.id] ?? {};
              return (<>
                {/* v1.161 (Leandro: "el botón de puesta debería dejarme cambiar la fecha ahí, más sencillo"): puesta = el día
                    se cambia ahí mismo; ✕ le saca "puesta" (antes, tocar el botón la sacaba sin querer). */}
                {av.instalada ? (
                  <span className="btn-ctrl activo puesta-con-dia">
                    ✓ Puesta
                    <input type="date" aria-label="Día que se puso" value={av.fecha ?? ''} max={fechaDeHoy()}
                      onChange={(e) => e.target.value && onMarcarAvance([piezaSeleccionada.id], 'fecha', e.target.value)} />
                    <button type="button" className="btn-sacar-puesta" title='Sacarle "puesta"' aria-label='Sacarle "puesta"'
                      onClick={() => onMarcarAvance([piezaSeleccionada.id], 'instalada', false)}>✕</button>
                  </span>
                ) : (
                  <button type="button" className="btn-ctrl" aria-pressed={false} title="La marca puesta hoy (el día se cambia al lado)"
                    onClick={() => onMarcarAvance([piezaSeleccionada.id], 'instalada', true)}>○ Marcar puesta</button>
                )}
                <button type="button" className={`btn-ctrl${av.verificada ? ' activo' : ''}`} aria-pressed={Boolean(av.verificada)}
                  onClick={() => onMarcarAvance([piezaSeleccionada.id], 'verificada', !av.verificada)}>
                  {av.verificada ? '✓ Medida ok' : '📏 Medida ok'}</button>
              </>);
            })()}
            {/* v1.148: en vez de "↔ Alinear a…" (de costado), nivelar la cara de arriba con otra pieza. */}
            {onNivelar && esHorizontal(piezaSeleccionada) && (
              <button type="button" className={`btn-ctrl${alineando?.modo === 'nivelar' ? ' activo' : ''}`} title="Tocá después la pieza que ya está a nivel: esta sube o baja hasta su cara de arriba"
                onClick={() => setAlineando(alineando ? null : { ids: [piezaSeleccionada.id], modo: 'nivelar' })}>⎯ Nivelar con…</button>
            )}
            {/* v1.152 (Leandro: "al tocar muevo piezas sin querer"): tocar una pieza solo la ELIGE. Para moverla o estirar sus
                puntas hay que prender "✥ Mover" (se apaga solo al elegir otra pieza). */}
            {onEditarPieza && (<>
              <button type="button" className={`btn-ctrl${moviendoPieza ? ' activo' : ''}`} aria-pressed={moviendoPieza}
                onClick={() => setMoviendoPieza((v) => !v)}
                title="Prendido: arrastrá la pieza para moverla o las bolitas naranjas de sus puntas para alargarla o acortarla. Apagado: tocarla no la mueve">
                ✥ {moviendoPieza ? 'Moviendo: arrastrá la pieza o sus puntas' : 'Mover'}</button>
              {!moviendoPieza && <small className="detalle atajo-mover" title="Sin prender Mover">o Ctrl + arrastrar (mueve) · Alt + arrastrar (estira la punta)</small>}
            </>)}
            {/* v1.183.3 (Leandro: "no encuentro cómo medir la zanca a borde de piso"): a la vista, abre Editar en ese bloque. */}
            {onEditarPieza && (
              <button type="button" className="btn-ctrl" title="Medir y ubicar esta pieza desde la cara interior o exterior de un borde de piso"
                onClick={() => { setEditandoId(piezaSeleccionada.id); setTimeout(() => document.querySelector('.seleccion .ubicar-desde-perfil')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 80); }}>
                📐 Medir desde borde</button>
            )}
            {piezaSeleccionada.tipo === 'zanca' && onCambiarParam && estructura.escalera && params.escalera?.forma === 'recta' && (
              <button type="button" className={`btn-ctrl${verPieZanca ? ' activo' : ''}`} aria-pressed={verPieZanca}
                title="Correr el pie de la escalera sobre el piso: ves la distancia al borde de piso y el largo del larguero"
                onClick={() => setVerPieZanca((v) => !v)}>🪜 Mover el pie</button>
            )}
            {/* v1.144 (Leandro: "no encuentro la opción agregar jabalcón al seleccionar una columna"): a la vista, arriba. */}
            {onJabalconColumna && Math.abs(piezaSeleccionada.desde[1] - piezaSeleccionada.hasta[1]) > 0.3
              && Math.hypot(piezaSeleccionada.desde[0] - piezaSeleccionada.hasta[0], piezaSeleccionada.desde[2] - piezaSeleccionada.hasta[2]) < 0.02 && (
              <button type="button" className={`btn-ctrl${verJabalconesColumna ? ' activo' : ''}`}
                onClick={() => { setVerJabalconesColumna(true); setTimeout(() => detallesJabalconesRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 50); }}>
                ＋ Jabalcón</button>
            )}
            {onEditarPieza && (
              <label className="casilla-opcional" title="Con imán se desliza por el perfil donde apoya (un jabalcón sube o baja por su columna, un sostén corre por la faja) y, al soltarla, cada punta se pega a la cara de lo que cruza (a menos de 30 cm): el largo se adapta. Sin imán se mueve libre y conserva el largo.">
                <input type="checkbox" checked={iman} onChange={(e) => setIman(e.target.checked)} /> 🧲 Imán</label>
            )}
            {/* v1.152 (Leandro: "me faltan horizontales donde saqué tramos… no puedo cambiar el tamaño de la existente"): si a esta
                pieza le sacaste un tramo (quedó cortada en un cruce), estirarla no pasa del corte: hay que volver a poner ese tramo. */}
            {onRestaurarPiezas && (() => {
              const base = String(piezaSeleccionada.id).split('~')[0];
              const sacados = [...new Set((params.piezasEliminadas ?? []).filter((id) => id.startsWith(`${base}~`) && id !== piezaSeleccionada.id))];
              // v1.161 (Leandro: "no me deja editarla y quedó con un corte que no corresponde"): además de volver a poner el
              // tramo, que pase ENTERA por sus cruces (sin cortes): queda una sola pieza que se puede estirar y mover.
              const enTramos = String(piezaSeleccionada.id).includes('~');
              if (!sacados.length && !enTramos) return null;
              return (
                <p className="aviso-suelta">✂ {sacados.length ? `Le sacaste ${sacados.length === 1 ? 'un tramo' : `${sacados.length} tramos`}: por eso no llega hasta el final.`
                  : 'Está cortada en tramos en sus cruces.'}
                  {sacados.length > 0 && <button type="button" className="btn-mini" onClick={() => onRestaurarPiezas(sacados)}>↩ Volver a poner{sacados.length === 1 ? 'lo' : 'los'}</button>}
                  {onCruces && <button type="button" className="btn-mini" title="Pasa entera por los cruces: las otras se cortan contra ella"
                    onClick={() => onCruces('entera', base, true)}>↔ Que pase entera (sin cortes)</button>}</p>
              );
            })()}
            {/* v1.161 (Leandro: "una columna editada sobresale del techo"): si la pieza elegida atraviesa el revestimiento, acá
                mismo, con "Meterla adentro" (se corre o se recorta lo justo; queda como pieza editada). */}
            {asoman.filter((x) => x.pieza.id === piezaSeleccionada.id).map((x) => (
              <p key={`asoma-${x.donde}`} className="aviso-suelta">⚠ Sobresale {(x.cuanto * 100).toFixed(1).replace('.', ',')} cm {x.donde === 'techo' ? 'del techo' : 'de la pared'}.
                {onColocarAsoman && <button type="button" className="btn-mini" onClick={() => onColocarAsoman([x])}>Meterla adentro</button>}</p>
            ))}
            {/* v1.150: si alguna punta de esta pieza no toca nada, se avisa acá mismo (con "Pegar" si hay con qué). */}
            {sueltas.filter((x) => x.pieza.id === piezaSeleccionada.id).map((x) => (
              <p key={x.extremo} className="aviso-suelta">⚠ {textoDeSuelta(x)}.
                {x.arreglo && onPegarPunta && <button type="button" className="btn-mini" onClick={() => pegarPunta(x)}>Pegar</button>}</p>
            ))}
          </div>
          {/* v1.133 (Leandro: "es complicado cambiar el tipo de caño"): el caño, de un toque, arriba de todo. */}
          {onPerfilVarias && (() => {
            const p = piezaSeleccionada;
            const actual = perfilDeId(p);
            const cambiado = Boolean(params.piezasEditadas?.[p.id]?.perfilLista);
            const pared = p.grupos?.[0];
            const iguales = piezasDeLaVista.filter((q) => q.tipo === p.tipo && q.grupos?.[0] === pared);
            const distintas = iguales.filter((q) => perfilDeId(q) !== actual);
            const tipo = (NOMBRE_TIPO_PIEZA[p.tipo] ?? p.tipo).toLowerCase();
            return (
              <div className="perfil-rapido">
                {onEditarPieza && <small className="detalle">Supr: eliminar</small>}
                <BotonesPerfil catalogo={catalogo} rapidos={perfilesRapidos} actual={actual} cambiado={cambiado}
                  onElegir={(id) => onPerfilVarias([p.id], id)}
                  onPerfilNuevo={onPerfilNuevoVarias ? (perfil) => onPerfilNuevoVarias([p.id], perfil) : null} />
                {distintas.length > 0 && actual && (
                  <button type="button" className="btn-mini" onClick={() => onPerfilVarias(distintas.map((q) => q.id), actual)}
                    title={`Las ${iguales.length} de ${nombreZonaDe(pared)} quedan con este caño`}>
                    Lo mismo en {distintas.length === 1 ? 'la otra' : `las otras ${distintas.length}`} ({tipo}, {nombreZonaDe(pared)})</button>
                )}
              </div>
            );
          })()}
          {/* v1.130 (Leandro: "los jabalcones cruzan con horizontales C… deberían arrancar sobre el perfil y terminar en el
              estructural; la app sola calcula el largo"). */}
          {onSobreFaja && piezaSeleccionada.tipo === 'jabalcon' && piezaSeleccionada.cruzaFaja && (() => {
            const todas = piezasDeLaVista.filter((p) => p.tipo === 'jabalcon' && p.cruzaFaja);
            return (
              <div className="empalme-pieza">
                <label className="casilla-opcional">
                  <input type="checkbox" checked={Boolean(piezaSeleccionada.sobreFaja)}
                    onChange={(ev) => onSobreFaja([piezaSeleccionada.id], ev.target.checked)} />
                  {' '}Arranca sobre la faja de {piezaSeleccionada.cruzaFaja.y.toFixed(2).replace('.', ',')} m y termina en el estructural
                  {piezaSeleccionada.sobreFaja ? <> (queda de <strong>{piezaSeleccionada.largo.toFixed(2).replace('.', ',')} m</strong>)</> : ' (hoy la cruza)'}
                </label>
                {todas.length > 1 && (
                  <button type="button" className="btn-mini" onClick={() => onSobreFaja(todas.map((p) => p.id), true)}>
                    Lo mismo en los {todas.length} jabalcones que cruzan una faja</button>
                )}
              </div>
            );
          })()}
          {/* v1.140 (Leandro: "no me deja hacer el otro horizontal"): la misma horizontal en el vano de al lado, de un toque. */}
          {onVanoDeAlLado && Math.abs(piezaSeleccionada.desde[1] - piezaSeleccionada.hasta[1]) < 0.02 && (() => {
            const opciones = [-1, 1].map((hacia) => ({ hacia, ...horizontalEnVanoDeAlLado(piezaSeleccionada, hacia, piezasDeLaVista, estructura.paredes, catalogo, params?.piezasAgregadas ?? []) }))
              .filter((o) => o.pieza);
            if (!opciones.length) return null;
            return (
              <div className="vano-de-al-lado">
                {opciones.map((o) => (
                  <button key={o.hacia} type="button" className="btn-mini" onClick={() => { const id = onVanoDeAlLado(piezaSeleccionada, o.pieza); if (id) setSeleccionada(id); }}
                    title={`Una igual (misma altura y perfil) del otro lado de la columna: ${Math.hypot(...o.pieza.hasta.map((v, i) => v - o.pieza.desde[i])).toFixed(2).replace('.', ',')} m, de cara a cara`}>
                    {o.hacia < 0 ? '◀ ＋ Igual en el vano de al lado' : '＋ Igual en el vano de al lado ▶'}</button>
                ))}
              </div>
            );
          })()}
          {/* v1.135 (Leandro: "tengo que poder agregar jabalcones en cualquier columna, le estoy agregando a las paredes del
              baño"): en una columna (o montante), los jabalcones que entran con cada horizontal que la toca. */}
          {onJabalconColumna && (() => {
            const opciones = opcionesJabalconColumna(piezaSeleccionada, piezasDeLaVista, catalogo, medidasJabalcon(params?.jabalcon), params?.jabalconesColumna ?? []);
            if (!opciones.length && !verJabalconesColumna) return null; // v1.144: con "＋ Jabalcón" se abre igual (y dice qué hacer)
            return (
              <details className="jabalcones-columna" ref={detallesJabalconesRef} open={verJabalconesColumna}
                onToggle={(e) => setVerJabalconesColumna(e.currentTarget.open)}>
                <summary>Jabalcones de esta {piezaSeleccionada.tipo === 'sosten' ? 'pieza' : 'columna'} <small>({opciones.filter((o) => o.puesto).length} de {opciones.length} puestos)</small></summary>
                <ul className="lista-jabalcones-columna">
                  {opciones.map((o) => (
                    <li key={o.clave}>
                      <label className="casilla-opcional">
                        <input type="checkbox" checked={o.puesto} onChange={(ev) => onJabalconColumna(o, ev.target.checked)} />
                        {' '}{o.lugar === 'abajo' ? '⬇ Debajo de' : '⬆ Encima de'} la horizontal a <strong>{o.y.toFixed(2).replace('.', ',')} m</strong>,
                        hacia {nombreDePared(o.haciaPared, params)}
                        {o.ocupadoPor && !o.ocupadoPor.startsWith('jabc:') && <small className="detalle"> · {o.ocupadoPor.startsWith('jabu:') ? 'automático' : o.ocupadoPor.startsWith('agr:') ? 'agregado a mano' : 'de la pared'}</small>}
                      </label>
                    </li>
                  ))}
                </ul>
                {opciones.length === 0 && <p className="nota">Ningún jabalcón de la medida de la obra entra en esta columna. Usá "📐 ＋ Jabalcón (2 puntos)" en la barra del 3D.</p>}
                <small className="nota">Tildado = lleva ese jabalcón (también los que puso la app: destildalo y se saca). Va de cara a cara (cara de la columna y de la horizontal), con las medidas del jabalcón
                  (Paredes → ¿Qué tan firme queda?). Cuenta en la firmeza, también en las paredes de adentro (el baño).</small>
              </details>
            );
          })()}
          {/* v1.115: recorrer la pared (o el piso, el techo…) de una pieza a la siguiente. */}
          {/* v1.118: el panel tapa la barra del 3D (donde está "🔎 Ir a pieza"): también se busca desde acá. */}
          {recorrido.ids.length > 1 && (
            <div className="recorrer-pared">
              <button type="button" className="btn-mini" aria-label="Buscar otra pieza" title="Buscar otra pieza (código de corte, tipo, medida)"
                onClick={() => setBuscandoPieza(true)}>🔎</button>
              <button type="button" className="btn-mini" aria-label="Pieza anterior de esta pared" disabled={recorrido.indice <= 0}
                onClick={() => setSeleccionada(recorrido.ids[recorrido.indice - 1])}>◀ anterior</button>
              <small>{recorrido.indice + 1} de {recorrido.ids.length} en {recorrido.nombre}</small>
              <button type="button" className="btn-mini" aria-label="Pieza siguiente de esta pared" disabled={recorrido.indice >= recorrido.ids.length - 1}
                onClick={() => setSeleccionada(recorrido.ids[recorrido.indice + 1])}>siguiente ▶</button>
            </div>
          )}
          {/* v1.112 (Leandro: "no me dice antepecho, o medida del perfil anterior"): las medidas a la pieza de al lado. */}
          <MedidasDeLaPieza key={piezaSeleccionada.id} pieza={piezaSeleccionada} piezas={listarPiezas(estructura)} catalogo={catalogo} elevacion={params.elevacion ?? 0}
            onElegir={(id) => setSeleccionada(id)} alturaPiso2={estructura.entrepiso ? estructura.entrepiso.y : null}
            paredes={estructura.paredes ?? []} onMover={onMoverPieza} onAlzarPunta={onAlzarPunta} unidad={unidad} />
          {/* v1.117 (Leandro: "los estructurales 80×80 figuran como Solera superior… deberían ser Estructura de piso"). */}
          {onAgregadas && piezaSeleccionada.agregada && (
            <QuePiezaEs agregada={params.piezasAgregadas.find((a) => a.id === piezaSeleccionada.id.split('~')[0])} agregadas={params.piezasAgregadas}
              catalogo={catalogo} params={params} aberturas={aberturas} onCambiar={onAgregadas} />
          )}
          {/* v1.117 (Leandro: "en los horizontales debo agregar verticales de sostén… debajo de las fajas"). */}
          {onSostenes && aceptaSostenes(piezaSeleccionada) && (() => {
            const faja = piezaSeleccionada.id.split('~')[0];
            // v1.120: para las distancias libres: el largo de eje a eje y cuánto ocupa lo de las puntas.
            const tramos = [...piezasPorId.values()].filter((p) => p.id.split('~')[0] === faja);
            const largoEje = piezaSeleccionada.largoEje ?? piezaSeleccionada.largo;
            const dir = piezaSeleccionada.hasta.map((v, i) => v - piezaSeleccionada.desde[i]);
            const k = Math.abs(dir[0]) >= Math.abs(dir[2]) ? 0 : 2;
            const extremos = tramos.flatMap((t) => [t.desde[k], t.hasta[k]]);
            const real = extremos.length ? Math.max(...extremos) - Math.min(...extremos) : largoEje;
            return (
              <SostenesDeFaja valor={params.sostenes?.[faja]} generados={(estructura.sostenes ?? []).filter((p) => p.sostenDe === faja)}
                omitidos={(estructura.sostenesOmitidos ?? []).filter((o) => o.faja === faja)}
                punta={nombresExtremos(piezaSeleccionada, { ladoFrente: params.ladoFrente, paredes: params.paredes }).inicio}
                largoEje={largoEje} mitadPunta={Math.max(0, (largoEje - real) / 2)} mitadSosten={medidaVistaSosten}
                onCambiar={(v) => onSostenes(faja, v)} onElegir={(id) => setSeleccionada(id)} />
            );
          })()}
          {piezaSeleccionada.tipo === 'sosten' && (
            <p className="nota">Sostén vertical de la faja {piezaSeleccionada.sostenDe}: se cambian desde la faja{' '}
              <button type="button" className="btn-link" onClick={() => setSeleccionada(piezaSeleccionada.sostenDe)}>(ir a la faja)</button>.
              "Eliminar pieza" deja uno menos.</p>
          )}
          {/* v1.86: cruces y empalmes de esta pieza. */}
          {onCruces && (() => {
            const base = piezaSeleccionada.id.split('~')[0];
            const empalme = empalmes?.get(piezaSeleccionada.id);
            const elegido = params.empalmesPieza?.[piezaSeleccionada.id];
            const punta = nombresExtremos(piezaSeleccionada, { ladoFrente: params.ladoFrente, paredes: params.paredes }).inicio;
            return (
              <div className="cruces-pieza">
                {/* v1.110 (Leandro: "no es tan intuitivo los cortes y uniones… muchos símbolos"): por punta, en palabras,
                    con un dibujo y los cm; lo de antes (cada cruce con todas sus opciones) queda en "Más opciones". */}
                <ComoTerminaLaPieza pieza={piezaSeleccionada} estructura={estructura} piezas={listarPiezas(estructura)} params={params}
                  catalogo={catalogo} nombres={nombresExtremos(piezaSeleccionada, { ladoFrente: params.ladoFrente, paredes: params.paredes })}
                  largoBase={[...piezasPorId.values()].filter((p) => p.id.split('~')[0] === base).reduce((a, p) => a + p.largo, 0)}
                  onCruces={onCruces} onPuntas={onPuntas} cruceActivo={cruceActivo} onActivar={setCruceActivo}
                  onSoldar={onPegarPunta ? pegarPunta : null} onFijar={onFijarJabalcones}
                  detalle={(
                    <details className="detalle-cruces">
                      <summary>Cada cruce, con todas sus opciones</summary>
                      <CrucesDePieza pieza={piezaSeleccionada} cruces={estructura.crucesDePiezas} elegidos={params.crucesElegidos}
                        largoBase={[...piezasPorId.values()].filter((p) => p.id.split('~')[0] === base).reduce((a, p) => a + p.largo, 0)}
                        activo={cruceActivo} onActivar={setCruceActivo} punta={punta} onCambiar={(cambios) => onCruces('cruce', null, cambios)} />
                    </details>
                  )} />
                {/* v1.112 (Leandro: "debo poder ingresar qué medida es hasta la unión de los empalmes"): en cualquier pieza. */}
                <EmpalmeDePieza pieza={piezaSeleccionada} empalme={empalme} elegido={elegido} punta={punta} unidad={unidad}
                  onCambiar={(v) => onCruces('empalme', piezaSeleccionada.id, v)} />
              </div>
            );
          })()}
          {/* v1.115: el avance va después de cómo se une (orden de la obra: medir, unir, marcar). v1.83: armado en obra: puesta, medida verificada y, si no coincide, la medida real (la pieza se ajusta). */}
          {onMarcarAvance && (
            <div className="avance-pieza">
              {/* v1.115 (Leandro: "elegir el día que fueron instaladas"): al marcarla queda hoy; acá se cambia. */}
              {avancePiezas[piezaSeleccionada.id]?.instalada && (
                <label className="dia-instalada">el día{' '}
                  <input type="date" value={avancePiezas[piezaSeleccionada.id]?.fecha ?? ''} max={fechaDeHoy()}
                    onChange={(e) => onMarcarAvance([piezaSeleccionada.id], 'fecha', e.target.value || null)} />
                  {/* v1.208 (Leandro: "debe permitirme marcar como instalada y 'no recuerdo fecha'"). */}
                  <label className="no-recuerdo"><input type="checkbox" checked={Boolean(avancePiezas[piezaSeleccionada.id]?.sinFecha)}
                    onChange={(e) => onMarcarAvance([piezaSeleccionada.id], 'fecha', e.target.checked ? NO_RECUERDO : null)} /> no recuerdo</label>
                </label>
              )}
              {onMedidaReal && (() => {
                // v1.184.1 (auditoría, punto 3): en la zanca, de punta a punta por la cara más larga (lo que se mide en la
                // barra), el mismo largo que "Tu larguero mide" del pie de la escalera.
                const esZanca = piezaSeleccionada.tipo === 'zanca';
                const largo = esZanca ? (largoDelLarguero(estructura.escalera?.resumen, piezaSeleccionada) ?? piezaSeleccionada.largo) : piezaSeleccionada.largo;
                return (
                  <CampoNumero key={piezaSeleccionada.id} etiqueta={esZanca ? 'Medida real de punta a punta (la cara más larga)' : 'Medida real (si no coincide)'} unidad={unidad}
                    valor={avancePiezas[piezaSeleccionada.id]?.medidaReal ?? largo}
                    onCambio={(v) => (Math.abs(v - largo) < 0.0005 ? null : onMedidaReal(piezaSeleccionada, v))} />
                );
              })()}
              {onMedidaReal && piezaSeleccionada.tipo === 'zanca' && params.escalera?.activa && (
                <small className="nota">En la zanca, la medida real corre el pie sobre el piso (cambia la pisada); arriba no se mueve y los apoyos la siguen.</small>
              )}
              {onMedidaReal && piezaSeleccionada.medidaReal && (
                <button type="button" className="btn-mini" onClick={() => onMedidaReal(piezaSeleccionada, null)}>
                  ↶ la del plano ({piezaSeleccionada.largoPlano.toFixed(2).replace('.', ',')} m)</button>
              )}
            </div>
          )}
          {/* v1.183.3 (Leandro: "mover la punta contra el piso y que me muestre la distancia al borde de piso + el largo de la
              zanca"): en una zanca de escalera recta, el pie se corre sobre el piso (cambia la pisada; arriba no se mueve). */}
          {/* v1.183.4 (Leandro: "me quedan los apoyos de escalón en el aire", con foto): si la zanca está corrida a mano, los
              apoyos (que arma la escalera) no la siguen. Se avisa y se ofrece volverla a su lugar (sin tocar recortes ni perfil). */}
          {piezaSeleccionada.tipo === 'zanca' && onEditarPieza && (() => {
            const ids = [String(piezaSeleccionada.id).split('~')[0], gemeloDeLarguero(String(piezaSeleccionada.id).split('~')[0])].filter(Boolean);
            const corridas = ids.filter((id) => { const e = params.piezasEditadas?.[id]; return e && (Math.abs(e.moverX ?? 0) + Math.abs(e.moverY ?? 0) + Math.abs(e.moverZ ?? 0)) > 0.001; });
            // v1.183.4: también una medida real cargada antes (estiraba la pieza): se pasa al pie de la escalera.
            const conMedida = ids.map((id) => [id, params.avancePiezas?.[id]?.medidaReal]).find(([, m]) => m > 0);
            if (corridas.length === 0 && !conMedida) return null;
            return (
              <p className="aviso-suelta zanca-corrida" role="alert">
                {corridas.length > 0 && <>⚠ {corridas.length > 1 ? 'Los largueros están corridos' : 'Este larguero está corrido'} a mano:
                  los apoyos de escalón no lo siguen y quedan en el aire.
                  <button type="button" className="btn-mini" onClick={() => corridas.forEach((id) => {
                    const e = params.piezasEditadas[id];
                    onEditarPieza(id, { ...e, moverX: 0, moverY: 0, moverZ: 0 });
                  })}>Volver a su lugar</button></>}
                {conMedida && onMedidaReal && <>⚠ Tiene la medida real {conMedida[1].toFixed(3).replace('.', ',')} m cargada: estira la pieza y los apoyos quedan en el aire.
                  <button type="button" className="btn-mini" onClick={() => onMedidaReal(piezaSeleccionada, conMedida[1])}>Llevar el pie hasta esa medida</button></>}
              </p>
            );
          })()}
          {verPieZanca && piezaSeleccionada.tipo === 'zanca' && onCambiarParam && estructura.escalera && params.escalera?.forma === 'recta' && !params.escalera?.compensada?.activa && (
            <div className="pie-en-la-zanca">
              <small className="nota">Esta pieza mide <strong>{piezaSeleccionada.largo.toFixed(3).replace('.', ',')} m</strong> de eje
                {estructura.escalera.resumen.larguero ? <> · de punta a punta (la cara más larga) <strong>{largoDelLarguero(estructura.escalera.resumen).toFixed(3).replace('.', ',')} m</strong></> : ''}
                {params.piezasEditadas?.[String(piezaSeleccionada.id).split('~')[0]] ? ' (editada a mano: su edición se suma a lo que arma la escalera)' : ''}.</small>
              <PieDeLaEscalera esc={params.escalera} resumen={estructura.escalera.resumen} escalera={estructura.escalera} params={params}
                medioBorde={medioBorde} probarEscalera={probarEscalera} zancas={piezasDeLaVista.filter((p) => p.tipo === 'zanca')}
                cambiarEscalera={(cambios) => onCambiarParam('escalera', { ...params.escalera, ...cambios })} />
            </div>
          )}
          {editandoId === piezaSeleccionada.id && (
            <EditorPieza pieza={piezaSeleccionada} edicion={params.piezasEditadas[piezaSeleccionada.id]}
              catalogo={catalogo} unidad={unidad} ladoFrente={params.ladoFrente} paredes={params.paredes}
              alturaPiso2={estructura.entrepiso ? estructura.entrepiso.y : null} elevacion={params.elevacion ?? 0} onEditar={onEditarPieza}
              perfilesDeTrabajo={perfilesDeTrabajo} piezas={piezasDeLaVista} luz={params.uniones?.luz ?? 0}
              pieEscalera={pieDeLaZanca(piezaSeleccionada)} />
          )}
          <div className="seleccion-acciones">
            {editandoId !== piezaSeleccionada.id && (
              <button className="btn-ctrl" onClick={() => setEditandoId(piezaSeleccionada.id)}>Editar (recortar, mover, perfil)</button>
            )}
            {onMoverVarias && (
              <button className="btn-ctrl" title="Una sola vez: sube o baja hasta tocar lo que tiene debajo. Para que quede apoyada aunque cambies medidas, elegí “Apoyada encima” en Cómo termina."
                onClick={() => apoyarElegidas([piezaSeleccionada.id])}>⤓ Apoyar sobre lo de abajo</button>
            )}
            {/* v1.212: un perfil C acostado: de costado (cara lisa arriba) o parado. */}
            {onDeCostado && puedeIrDeCostado(piezaSeleccionada, catalogo) && (() => {
              const deCostado = vaDeCostado(piezaSeleccionada, perfilDeListaDePieza(piezaSeleccionada, catalogo));
              // v1.219: en una parada (sostén, columna, jamba) se dice a lo ancho de la pared.
              const parada = esParada(piezaSeleccionada);
              const titulo = parada
                ? (deCostado ? 'Ahora: de costado, cara lisa hacia la chapa (8 cm a lo ancho, 4 de fondo). Tocá para ponerlo parado (4 cm a lo ancho, 8 de fondo)'
                  : 'Ahora: parado (4 cm a lo ancho de la pared, 8 de fondo). Tocá para ponerlo de costado, cara lisa hacia la chapa (8 cm a lo ancho)')
                : (deCostado ? 'Ahora: de costado, cara lisa arriba (4 cm de alto). Tocá para ponerlo parado (8 cm)' : 'Ahora: parado (8 cm de alto). Tocá para ponerlo de costado, cara lisa arriba (4 cm)');
              return (
                <button className="btn-ctrl" title={titulo}
                  onClick={() => onDeCostado([piezaSeleccionada.id], !deCostado)}>{deCostado ? '▭ De costado ✓' : '▯ Parado ✓'}</button>
              );
            })()}
            {/* v1.209: una inclinada (solera de los costados, viga): cada punta en su apoyo. */}
            {onAlzarPuntas && inclinada(piezaSeleccionada) && (
              <button className="btn-ctrl" title="Cada punta sube o baja hasta lo que tiene debajo (la columna de su esquina): queda con la caída que le dan sus apoyos"
                onClick={() => apoyarPorPuntas([piezaSeleccionada.id])}>⤓ Apoyar cada punta</button>
            )}
            {/* v1.208: elegís sobre cuál se apoya (y se suelda) tocándola en el 3D. */}
            {onMoverVarias && !esVerticalPieza(piezaSeleccionada) && (
              <button className={`btn-ctrl${alineando?.modo === 'apoyar' ? ' activo' : ''}`} title="Tocá después la pieza sobre la que se apoya (y se suelda)"
                onClick={() => setAlineando(alineando ? null : { ids: [piezaSeleccionada.id], modo: 'apoyar' })}>⤓ Apoyar sobre…</button>
            )}
            {onMoverVarias && (
              <button className={`btn-ctrl${alineando?.modo === 'plomo' ? ' activo' : ''}`} title="Tocá después la pieza que ya está a plomo: esta se corre de costado a su mismo plano"
                onClick={() => setAlineando(alineando ? null : { ids: [piezaSeleccionada.id], modo: 'plomo' })}>⎸ A plomo con…</button>
            )}
            {avisoApoyo && <small className="detalle" role="status">{avisoApoyo}</small>}
            <button className="btn-ctrl" title="Crea una igual al lado (Ctrl+C y Ctrl+V hace lo mismo)" onClick={() => {
              const id = onDuplicarPieza(piezaSeleccionada);
              if (id) { setSeleccionada(id); setEditandoId(id); }
            }}>Duplicar</button>
            {/* Eliminar va aparte, a la derecha del pie, para no tocarlo sin querer. */}
            <button className="btn-del-texto eliminar-aparte" onClick={() => { onEliminarPieza(piezaSeleccionada.id); setSeleccionada(null); }}
              title={piezaSeleccionada.id.includes('~') ? 'Saca solo este tramo (el pedazo entre dos cruces)' : undefined}>
              {piezaSeleccionada.id.includes('~') ? 'Eliminar este tramo' : 'Eliminar pieza'}
            </button>
            {/* v1.192: un tramo de una pieza agregada: también se puede sacar la pieza entera (todos sus tramos). */}
            {piezaSeleccionada.agregada && piezaSeleccionada.id.includes('~') && (
              <button className="btn-del-texto" onClick={() => { onEliminarPieza(piezaSeleccionada.id, { entera: true }); setSeleccionada(null); }}>
                Eliminar la pieza entera</button>
            )}
          </div>
        </div>
      )}

      {/* v1.55: leyenda del color por perfil: cada caño con su color, cuántas piezas y cuántos metros. */}
      {perfilesVista && perfilesVista.length > 0 && (
        <ul className={`leyenda-perfiles no-print${leyendaPerfilesPlegada ? ' plegada' : ''}`} aria-label="Colores por perfil">
          {/* v1.134 (Leandro: "no se oculta y molesta en la pantalla"): se pliega con un toque y se acuerda. */}
          <li className="leyenda-perfiles-titulo">
            <button type="button" className="boton-plegar-leyenda" aria-expanded={!leyendaPerfilesPlegada}
              title={leyendaPerfilesPlegada ? 'Mostrar los colores por perfil' : 'Ocultar los colores por perfil'}
              onClick={() => setLeyendaPerfilesPlegada((v) => !v)}>
              {leyendaPerfilesPlegada ? '▸' : '▾'} Perfiles
            </button>
          </li>
          {!leyendaPerfilesPlegada && perfilesVista.map((x) => (
            <li key={x.perfil}>
              {/* v1.85: tocando el cuadradito se elige otro color para ese perfil. */}
              <input type="color" className="muestra-color elegir-color" value={x.color} title="Cambiar el color de este perfil"
                aria-label={`Color de ${x.perfil}`} onChange={(e) => setColoresPerfil((prev) => ({ ...prev, [x.perfil]: e.target.value }))} />
              {x.perfil} <small>· {x.piezas} {x.piezas === 1 ? 'pieza' : 'piezas'}{x.tramos > x.piezas ? ` (${x.tramos} cortadas en los cruces)` : ''} · {x.metros.toFixed(1).replace('.', ',')} m
                {/* v1.214 (Leandro: "el cajón de dos perfiles C debe sumar dos perfiles C"): lo que se compra. */}
                {/^Cajón de 2 C/.test(x.perfil) && ` = ${2 * x.piezas} perfiles C · ${(2 * x.metros).toFixed(1).replace('.', ',')} m de C`}</small></li>
          ))}
        </ul>
      )}

      {/* v1.38.2: capas en pestañas (una sección a la vez, a la izquierda): antes todas juntas tapaban el 3D. */}
      <div className={`capas no-print${capasAbiertas ? '' : ' plegada'}`} role="group" aria-label="Capas visibles">
        <button type="button" className="btn-ctrl btn-capas" aria-expanded={capasAbiertas}
          onClick={() => setCapasAbiertas((v) => !v)}>
          {capasAbiertas ? '▾ Capas' : '▸ Capas'}
        </button>
        {capasAbiertas && (<>
          <div className="pestanas-capas" role="tablist" aria-label="Secciones de capas">
            {secciones.map(({ titulo }) => (
              <button key={titulo} type="button" role="tab" aria-selected={titulo === seccion.titulo}
                className={`chip-capas${titulo === seccion.titulo ? ' activa' : ''}`} onClick={() => setSeccionCapas(titulo)}>
                {titulo}
              </button>
            ))}
          </div>
          <div className="contenido-capas" role="group" aria-label={seccion.titulo}>
            {seccion.todoNada && (
              <span className="todo-nada">
                <button type="button" className="btn-mini" onClick={() => seccion.todoNada(true)} aria-label={`Mostrar todo ${seccion.titulo}`}>todo</button>
                <button type="button" className="btn-mini" onClick={() => seccion.todoNada(false)} aria-label={`Ocultar todo ${seccion.titulo}`}>nada</button>
              </span>
            )}
            {seccion.contenido}
          </div>
        </>)}
      </div>
    </div>
  );
}
