// ==========================================================
// ComoTerminaLaPieza (v1.110): cómo termina cada punta de la pieza tocada
// ----------------------------------------------------------
// Pedido de Leandro (2/12): "no es tan intuitivo los cortes y uniones…
// demasiados controles, no veo cómo queda la unión, está en muchos lugares,
// no veo cuántos cm descuenta, hay muchos símbolos. Necesito: finaliza del
// lado exterior del otro perfil. Sencillo. O se une a la mitad del otro".
//
// Lo mismo para las piezas de la app y las agregadas a mano:
//   - el largo de corte arriba (y el de eje a eje);
//   - cada punta: con qué choca, un dibujo del encuentro visto de frente y
//     tres opciones en palabras, cada una con los cm que suma o resta;
//   - si es la regla general o algo elegido para esta pieza (y volver);
//   - los cruces del medio y lo avanzado, plegados.
// La cuenta la hace motor/comoTermina.js; acá solo se muestra.
// ==========================================================

import { NOMBRE_TIPO_PIEZA } from '../motor/estructura.js';
import { medidaVista, esEstructural, completarUniones } from '../motor/uniones.js';
import { orientacion, acostada } from '../motor/vecinosDePieza.js';
import { FORMAS_DE_UNION } from '../motor/armado.js';
import { aOpcion, deOpcion, idBase } from '../motor/crucesElegidos.js';
import { comoSoldarPunta } from '../motor/puntasSueltas.js';
import { comoTerminaCadaPunta, crucesDelMedio, cambiosDeLaPunta, cambioDeLaPunta, OPCIONES_PUNTA, apoyosPosibles, eleccionDeCruce } from '../motor/comoTermina.js';

const metros = (n) => n.toFixed(2).replace('.', ',');
/** "+5 cm", "−4,2 cm", "sin cambio". */
const centimetros = (m) => {
  const cm = Math.round(m * 1000) / 10;
  if (Math.abs(cm) < 0.05) return 'sin cambio';
  return `${cm > 0 ? '+' : '−'}${Math.abs(cm).toLocaleString('es-AR')} cm`;
};
const nombreDe = (p) => (NOMBRE_TIPO_PIEZA[p.tipo] ?? p.tipo).toLowerCase();
// v1.163: "el jabalcón", "la solera" (los nombres de pieza que son masculinos).
const articulo = (p) => (/^(jabalc|montante|travesa|tirante|transversal|borde|marco|larguero|pilot|apoyo|zócalo|sost)/.test(nombreDe(p)) ? 'el' : 'la');

// v1.112: una pieza parada (columna, montante) se dibuja parada: el dibujo se gira 90° (la punta "desde" abajo).
const GIRO = 'rotate(90 60 32)';
const VISTA_PARADA = '28 -28 64 120';

/**
 * El encuentro visto de frente: la otra pieza parada (gris) y esta acostada (azul) llegando hasta donde se eligió.
 * Si esta llega al lado de afuera, la otra queda cortada (dos pedazos). La raya naranja es la soldadura.
 * Se dibuja siempre con la punta a la derecha; la punta "desde" se da vuelta.
 */
function DibujoDelEncuentro({ modo, medidaOtra, espejo, vertical = false }) {
  const ancho = Math.min(30, Math.max(12, medidaOtra * 240)); // la otra pieza, en px del dibujo
  const centro = 80;
  const izq = centro - ancho / 2;
  const der = centro + ancho / 2;
  const fin = { afuera: der, eje: centro, cara: izq - 2, arriba: der }[modo] ?? izq - 2;
  const otraCortada = modo === 'afuera';
  const soldadura = modo === 'afuera' || modo === 'arriba' ? null : modo === 'eje' ? centro : izq - 1; // v1.118: arriba = apoyada
  return (
    <svg className={`dibujo-encuentro${vertical ? ' parado' : ''}`} viewBox={vertical ? VISTA_PARADA : '0 0 120 64'} role="img"
      aria-label={modo === 'afuera' ? 'Esta pasa y la otra se corta contra ella' : modo === 'eje' ? 'Las dos se juntan en la mitad' : 'Esta se corta contra la otra'}>
      <g transform={vertical ? GIRO : undefined}>
      <g transform={espejo ? 'translate(120,0) scale(-1,1)' : undefined}>
        {otraCortada ? (<>
          <rect className="encuentro-otra" x={izq} y="2" width={ancho} height="22" />
          <rect className="encuentro-otra" x={izq} y="40" width={ancho} height="22" />
          <line className="encuentro-soldadura" x1={izq} y1="24" x2={der} y2="24" />
          <line className="encuentro-soldadura" x1={izq} y1="40" x2={der} y2="40" />
        </>) : <rect className={`encuentro-otra${modo === 'arriba' ? ' atras' : ''}`} x={izq} y="2" width={ancho} height="60" />}
        <rect className={`encuentro-esta${modo === 'eje' ? ' encimada' : ''}`} x="4" y="25" width={fin - 4} height="14" />
        {soldadura !== null && <line className="encuentro-soldadura" x1={soldadura} y1="25" x2={soldadura} y2="39" />}
        <line className="encuentro-eje" x1={centro} y1="0" x2={centro} y2="64" />
      </g>
      </g>
    </svg>
  );
}

/** v1.112: textos cortos de cada opción de punta (el largo va en el title). */
const CORTO_PUNTA = { afuera: 'Pasa hasta afuera (la otra se corta)', eje: 'A la mitad (eje a eje)', cara: 'Se corta contra la otra',
  arriba: 'Apoyada encima (queda así aunque cambies medidas)' }; // v1.118; v1.203: el mismo nombre que "Apoyar sobre lo de abajo"

/**
 * v1.198 (Leandro, con una foto de una esquina: "debo poder seleccionar cuál va encima de cuál y cuál va al costado"):
 * entre una pieza acostada y una parada, las opciones dicho como en obra (encima, al costado, debajo).
 */
function textoDeLaPunta(modo, estaParada, otra, otraAbajo = false) {
  const n = nombreDe(otra);
  const la = `${articulo(otra)} ${n}`;
  const deLa = articulo(otra) === 'el' ? `del ${n}` : `de la ${n}`;
  const otraParada = !acostada(otra);
  if (!estaParada && otraParada) {
    return { afuera: `Encima ${deLa} (${la} se corta debajo)`, cara: `Al costado ${deLa} (se corta contra su cara)`,
      eje: 'A la mitad (eje a eje)' }[modo] ?? CORTO_PUNTA[modo];
  }
  if (estaParada && !otraParada) {
    // La punta de arriba de una columna (la otra encima) o la de abajo (la otra debajo, ej. el borde de piso).
    return otraAbajo
      ? { cara: `Encima ${deLa} (se corta en su cara de arriba)`, afuera: `Al costado ${deLa}, hasta su cara de abajo`, eje: 'A la mitad (eje a eje)' }[modo] ?? CORTO_PUNTA[modo]
      : { cara: `Debajo ${deLa} (${la} va encima)`, afuera: `Al costado ${deLa}, hasta su cara de arriba`, eje: 'A la mitad (eje a eje)' }[modo] ?? CORTO_PUNTA[modo];
  }
  return CORTO_PUNTA[modo];
}

/** v1.112: una opción que se elige tocando su dibujo. */
function TarjetaUnion({ activa, onElegir, dibujo, texto, detalle, titulo, bloqueada = null }) {
  return (
    <button type="button" role="radio" aria-checked={activa} disabled={Boolean(bloqueada) && !activa}
      className={`tarjeta-union${activa ? ' activa' : ''}${bloqueada ? ' bloqueada' : ''}`} onClick={(e) => { e.stopPropagation(); onElegir(); }}
      title={bloqueada ?? titulo}>
      {dibujo}
      <span className="tarjeta-texto">{texto}</span>
      {detalle && <small>{detalle}</small>}
      {bloqueada && <small className="tarjeta-bloqueo">🔒 {bloqueada}</small>}
      {activa && <span className="tarjeta-marca">✓ así está</span>}
    </button>
  );
}

/**
 * v1.112: un cruce en el medio, visto de frente: esta acostada (celeste) y la otra parada (gris).
 *   entera   esta sigue y la otra queda en dos, soldada arriba y abajo
 *   corta    esta queda en dos, soldada a los costados de la otra
 *   encima / debajo / arriba / mitad  sin cortar (una pasa por delante o por detrás)
 */
function DibujoDelCruce({ modo, medidaOtra, vertical = false }) {
  const ancho = Math.min(30, Math.max(12, medidaOtra * 240));
  const izq = 60 - ancho / 2;
  const der = 60 + ancho / 2;
  const otra = modo === 'entera'
    ? <><rect className="encuentro-otra" x={izq} y="2" width={ancho} height="22" /><rect className="encuentro-otra" x={izq} y="40" width={ancho} height="22" /></>
    : <rect className={`encuentro-otra${modo === 'arriba' ? ' atras' : ''}`} x={izq} y="2" width={ancho} height="60" />;
  const esta = modo === 'corta'
    ? <><rect className="encuentro-esta" x="4" y="25" width={izq - 5} height="14" /><rect className="encuentro-esta" x={der + 1} y="25" width={115 - der} height="14" /></>
    : <rect className={`encuentro-esta${modo === 'debajo' ? ' atras' : modo === 'encima' || modo === 'mitad' ? ' encimada' : ''}`} x="4" y="25" width="112" height="14" />;
  return (
    <svg className={`dibujo-encuentro${vertical ? ' parado' : ''}`} viewBox={vertical ? VISTA_PARADA : '0 0 120 64'} role="img" aria-hidden="true">
      <g transform={vertical ? GIRO : undefined}>
      {modo === 'debajo' ? <>{esta}{otra}</> : <>{otra}{esta}</>}
      {modo === 'entera' && <><line className="encuentro-soldadura" x1={izq} y1="24" x2={der} y2="24" /><line className="encuentro-soldadura" x1={izq} y1="40" x2={der} y2="40" /></>}
      {modo === 'corta' && <><line className="encuentro-soldadura" x1={izq - 1} y1="25" x2={izq - 1} y2="39" /><line className="encuentro-soldadura" x1={der + 1} y1="25" x2={der + 1} y2="39" /></>}
      </g>
    </svg>
  );
}

/** Una punta: con qué choca, el dibujo y las tres opciones. */
function Punta({ nombre, punta, info, onElegir, onVolver, agregada = false, vertical = false, pieza = null, marcadaEntera = false, bloqueos = {}, horizontal = false,
  soldar = null, onSoldar = null, onFijar = null }) {
  if (!info) {
    // v1.163 (Leandro: "debería poder seleccionar 'soldar' o algo similar"): no la cruza ninguna, pero puede tocar
    // otra de costado (ya va soldada), o tener una cerca para llevarla hasta ahí ("Soldar").
    const cm = (m) => `${(Math.abs(m) * 100).toFixed(1).replace('.', ',')} cm`;
    const toca = soldar?.toca;
    const arreglo = soldar?.arreglo;
    const cercana = soldar?.cercana;
    const alarga = arreglo ? (punta === 'desde' ? -arreglo.t : arreglo.t) > 0 : false;
    return (
      <div className="punta-pieza">
        <strong>Punta {nombre}</strong>
        {toca ? (
          <p className="nota">🔥 Apoya de costado en {articulo(toca)} {nombreDe(toca)} <small>({idBase(toca.id)})</small>: va soldada ahí (no se corta ninguna).
            {soldar?.tocaTambien?.length > 0 && <> También toca {soldar.tocaTambien.slice(0, 3).map((q) => `${articulo(q)} ${nombreDe(q)}`).join(', ')}.</>}</p>
        ) : arreglo ? (<>
          <p className="nota">No toca otra pieza: {alarga ? `le faltan ${cm(arreglo.t)}` : `sobran ${cm(arreglo.t)}`} hasta {articulo(arreglo.con)} {nombreDe(arreglo.con)} <small>({idBase(arreglo.con.id)})</small>.</p>
          {onSoldar && <button type="button" className="btn-mini btn-soldar" onClick={() => onSoldar(soldar)}
            title="Se alarga, se acorta o se sube hasta la cara de la otra (queda como pieza editada; Ctrl+Z lo vuelve)">
            🔥 Soldar a {articulo(arreglo.con)} {nombreDe(arreglo.con)}</button>}
        </>) : (
          <p className="nota">No toca otra pieza: termina donde está.
            {cercana && <> Lo más cerca es {articulo(cercana.con)} {nombreDe(cercana.con)} <small>({idBase(cercana.con.id)})</small>, a {cm(cercana.falta)} {cercana.hacia}:
              no hay cómo alargarla hasta ahí; corré una de las dos con ✥ Mover (o arrastrá la punta).</>}
          </p>
        )}
        {!toca && onFijar && <p className="nota">Es un jabalcón que arma la app: si lo corrés, conviene fijarlo antes (si cambiás una medida vuelve a su lugar).{' '}
          <button type="button" className="btn-mini" onClick={onFijar}>📌 Fijar los jabalcones como están</button></p>}
      </div>
    );
  }
  const noSeTocan = info.modo === 'debajo';
  // v1.198: ¿la otra está debajo de esta punta? (la de abajo de una columna contra el borde de piso)
  const otraAbajo = Boolean(vertical && info.otra && pieza && (info.otra.desde[1] + info.otra.hasta[1]) / 2 < (pieza.desde[1] + pieza.hasta[1]) / 2);
  // v1.118: "pasa por arriba" sube la pieza: solo entre dos horizontales (piso, techo), no contra una columna.
  const puedeArriba = !agregada && horizontal && acostada(info.otra);
  return (
    <div className="punta-pieza">
      <div className="punta-cabecera">
        <strong>Punta {nombre}</strong>
        <span>choca con: {(info.otras ?? [info.otra]).map((o, i) => (
          <span key={o.id}>{i > 0 ? ' y ' : ''}<strong>{nombreDe(o)}</strong> <small>({idBase(o.id)})</small></span>
        ))} <small>· {Math.round(info.medidaOtra * 1000)} mm de ancho</small></span>
        {info.distintas && <small className="aviso">En esta esquina no termina igual contra las dos: elegí una opción para dejarlas iguales.</small>}
      </div>
      {noSeTocan && <p className="nota">Va por {info.modo === 'debajo' ? 'debajo' : 'encima'} de la otra pieza: no se tocan. Elegí un dibujo para unirlas.</p>}
      {/* v1.112 (Leandro: "no es tan intuitivo, mejorala"): se elige tocando el DIBUJO que se parece a la obra. */}
      <div className="tarjetas-union" role="radiogroup" aria-label={`Cómo termina la punta ${nombre}`}>
        {[...OPCIONES_PUNTA, ...(puedeArriba ? [['arriba', 'Apoyada encima de la otra, sin cortar: queda así aunque cambies medidas (el botón "⤓ Apoyar sobre lo de abajo" la corre una sola vez)']] : [])].map(([modo, texto]) => (
          <TarjetaUnion key={modo} activa={info.modo === modo} onElegir={() => onElegir(modo)}
            dibujo={<DibujoDelEncuentro modo={modo} medidaOtra={info.medidaOtra} vertical={vertical} espejo={vertical ? punta === 'hasta' : punta === 'desde'} />}
            texto={textoDeLaPunta(modo, vertical, info.otra, otraAbajo)} detalle={modo === 'arriba' ? 'sube hasta apoyar' : centimetros(cambioDeLaPunta(modo, info.medidaOtra, info.luz))} titulo={texto} bloqueada={bloqueos[modo]} />
        ))}
      </div>
      <small className="origen-punta">
        {info.aMano
          ? <>Elegido para esta pieza · <button type="button" className="btn-link" onClick={onVolver}>{agregada ? 'volver a como estaba' : 'volver a la regla general'}</button></>
          : agregada ? 'Como se agregó (hasta la mitad de la otra).'
            : marcadaEntera ? 'Porque está marcada "entera en todos sus cruces" (Más opciones).' : 'Así lo dice la regla general (Estructura → Uniones).'}
      </small>
    </div>
  );
}

/** Lo que pasó en un cruce (crucesDePiezas) → el dibujo. */
const DIBUJO_DE_RESULTADO = { 'se corta': 'corta', entera: 'entera', mitad: 'mitad', debajo: 'debajo', arriba: 'arriba', encimada: 'encima' };
// Lo menos común (eje a eje, una por debajo de la otra) en una lista aparte.
const OTRAS_DEL_MEDIO = [
  ['eje', 'Las dos a la mitad (eje a eje)'],
  ['debajo:esta:esta', 'Pasa por debajo (baja esta)'],
  ['debajo:esta:otra', 'Pasa por debajo (sube la otra)'],
  ['debajo:otra:otra', 'Pasa por arriba (baja la otra)'],
];

/**
 * v1.112: un cruce del medio con dos (o tres, con una agregada) dibujos para tocar:
 * "esta pasa entera" o "esta se corta y se suelda" (y "sin cortar", si es con una agregada).
 */
function CruceDelMedio({ c, otra, base, elegido, activo, onActivar, onCambiar, medidaOtra, vertical = false, marcadaEntera = false, bloqueos = {}, entreHorizontales = false }) {
  const opcion = aOpcion(elegido, base);
  const actual = DIBUJO_DE_RESULTADO[c.resultado] ?? 'encima';
  const elegir = (valor) => onCambiar({ [c.clave]: deOpcion(valor, base, c.otra) });
  const tarjetas = [
    ['corta:esta', 'entera', 'Esta pasa entera', 'la otra se corta y se suelda a ella'],
    ['corta:otra', 'corta', 'Esta se corta', 'queda en dos, soldada a la otra'],
    ...(c.conAgregada ? [['', 'encima', 'Sin cortar', 'se cruzan, como estaba']]
      : entreHorizontales ? [['debajo:otra:esta', 'arriba', 'Apoyada encima', 'sin cortar; queda así aunque cambies medidas']] : []), // v1.118
  ];
  const nombreOtra = otra ? nombreDe(otra) : c.otra;
  return (
    <li className={`cruce-medio${activo ? ' activo' : ''}`} onClick={() => onActivar?.(c.clave)}>
      <div className="punta-cabecera">
        <strong>A {metros(c.en)} m: cruza con la {nombreOtra}</strong>
        <small>({c.otra})</small>
      </div>
      <div className="tarjetas-union dos" role="radiogroup" aria-label={`Qué pasa a ${metros(c.en)} m con la ${nombreOtra}`}>
        {tarjetas.map(([valor, dibujo, texto, detalle]) => (
          <TarjetaUnion key={dibujo} activa={actual === dibujo} onElegir={() => elegir(valor)}
            dibujo={<DibujoDelCruce modo={dibujo} medidaOtra={medidaOtra} vertical={vertical} />} texto={texto} detalle={detalle} titulo={`${texto}: ${detalle}`}
            bloqueada={bloqueos[valor]} />
        ))}
      </div>
      {!c.conAgregada && (
        <label className="otras-opciones-cruce" onClick={(e) => e.stopPropagation()}>Otra forma:{' '}
          <select value={OTRAS_DEL_MEDIO.some(([v]) => v === opcion) ? opcion : ''} onChange={(e) => elegir(e.target.value)}>
            <option value="">—</option>
            {OTRAS_DEL_MEDIO.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
          </select>
        </label>
      )}
      <small className="origen-punta">
        {elegido?.forma
          ? <>Elegido para este cruce · <button type="button" className="btn-link" onClick={(e) => { e.stopPropagation(); elegir(''); }}>
              {c.conAgregada ? 'volver a sin cortar' : 'volver a la regla general'}</button></>
          : c.conAgregada ? 'Sin elegir: se cruzan sin cortar.'
            : marcadaEntera ? 'Porque está marcada "entera en todos sus cruces" (Más opciones).' : 'Así lo dice la regla general (Estructura → Uniones).'}
      </small>
    </li>
  );
}

/**
 * @param pieza       la pieza tocada (o un tramo)
 * @param estructura  la estructura (crucesDePiezas)
 * @param piezas      listarPiezas(estructura)
 * @param params      crucesElegidos, puntasAgregadas, uniones, piezasEnteras, unionesPieza
 * @param nombres     { inicio, fin } los nombres de las puntas ("hacia Lateral izquierdo (D)")
 * @param onCruces    (que, id, valor) como en App (solo piezas de la app)
 * @param onPuntas    (id, punta, modo) (solo agregadas)
 * @param detalle     lo avanzado (la lista vieja de cruces), para meter en "Más opciones"
 */
export default function ComoTerminaLaPieza({ pieza, estructura, piezas, params, catalogo, nombres, largoBase, onCruces, onPuntas, detalle = null, cruceActivo = null, onActivar,
  onSoldar = null, onFijar = null }) {
  const cruces = estructura.crucesDePiezas ?? {};
  const puntas = comoTerminaCadaPunta(pieza, { cruces, piezas }, params, catalogo);
  const base = idBase(pieza.id);
  const medio = crucesDelMedio(pieza, cruces, puntas);
  const porId = new Map(piezas.map((p) => [idBase(p.id), p]));
  const largoEje = pieza.largoEje ?? pieza.largo;
  const pedazos = piezas.filter((p) => idBase(p.id) === base); // v1.111: si quedó en tramos, cuáles
  const parada = orientacion(pieza) === 'vertical'; // v1.112: los dibujos de una columna, parados
  const marcadaEntera = (params.piezasEnteras ?? []).includes(base);
  // v1.163: los jabalcones y diagonales que arma la app (se llaman por su lugar: se corren al cambiar medidas).
  const deLaApp = !pieza.agregada && /^(jab|jabu|jabc|diagp):/.test(String(pieza.id));
  const soldarDesde = puntas.desde ? null : comoSoldarPunta(pieza, 'desde', piezas, catalogo);
  const soldarHasta = puntas.hasta ? null : comoSoldarPunta(pieza, 'hasta', piezas, catalogo);
  // "📌 Fijar" una sola vez: en la primera punta que no toca nada.
  const fijarEn = !deLaApp || !onFijar ? null : soldarDesde && !soldarDesde.toca ? 'desde' : soldarHasta && !soldarHasta.toca ? 'hasta' : null;
  // v1.121: sobre qué horizontales puede ir apoyada (una correa sobre las vigas).
  const apoyos = pieza.agregada ? [] : apoyosPosibles(pieza, cruces, piezas, params.crucesElegidos ?? {}, acostada);
  // v1.112 (Leandro: "me corta algunos estructurales… se rompe la estructura"): lo que cortaría una estructural que pasa
  // de largo (columna o caño) para que pase un perfil queda bloqueado (se apaga en Estructura → Uniones).
  const cuidar = completarUniones(params.uniones).cuidarEstructurales;
  const estaEstructural = esEstructural(pieza, catalogo);
  const pasaDeLargo = (otra, clave) => {
    const c = (cruces[idBase(otra.id)] ?? []).find((x) => x.clave === clave);
    if (!c) return true;
    const L = otra.largoEje ?? otra.largo;
    const margen = medidaVista(pieza, catalogo) / 2 + 0.02;
    return c.en > margen && c.en < L - margen;
  };
  const motivo = (p) => `la ${nombreDe(p)} es estructural: no se corta`;
  const bloqueosPunta = (info) => {
    if (!cuidar || !info || pieza.agregada || estaEstructural) return {};
    const otra = (info.otras ?? [info.otra]).find((o, i) => esEstructural(o, catalogo) && pasaDeLargo(o, (info.claves ?? [info.clave])[i]));
    return otra ? { afuera: motivo(otra) } : {};
  };
  const bloqueosCruce = (c, otra) => {
    if (!cuidar || !otra) return {};
    const otraEstructural = esEstructural(otra, catalogo);
    if (estaEstructural && !otraEstructural) return { 'corta:otra': `esta pieza es estructural: no se corta` };
    if (otraEstructural && !estaEstructural && pasaDeLargo(otra, c.clave)) return { 'corta:esta': motivo(otra) };
    return {};
  };

  const elegir = (punta) => (modo) => {
    const info = puntas[punta];
    if (pieza.agregada) return onPuntas?.(base, punta, modo);
    return onCruces?.('cruce', null, cambiosDeLaPunta(modo, pieza, info));
  };
  const volver = (punta) => () => {
    if (pieza.agregada) return onPuntas?.(base, punta, 'eje');
    return onCruces?.('cruce', null, cambiosDeLaPunta(null, pieza, puntas[punta]));
  };

  return (
    <div className="como-termina">
      <h4 className="subtitulo-pared">Cómo termina cada punta</h4>
      <p className="largo-de-corte">
        Largo de corte: <strong>{metros(largoBase || pieza.largo)} m</strong>
        {pedazos.length > 1 && <> en {pedazos.length} pedazos <small>({pedazos.map((p) => metros(p.largo)).join(' + ')})</small></>}
        {Math.abs((largoBase || pieza.largo) - largoEje) > 0.0005 && <small> (de eje a eje {metros(largoEje)} m)</small>}
      </p>
      {/* v1.121 (Leandro: "Correa de techo… debería darme la opción: Va apoyada sobre: Viga de techo"). */}
      {apoyos.length > 0 && (
        <div className="apoyada-sobre">
          <strong>Va apoyada sobre</strong>
          {apoyos.map((g) => {
            const nombre = (NOMBRE_TIPO_PIEZA[g.tipo] ?? g.tipo).toLowerCase();
            // "viga de techo" → "vigas de techo" (el plural va en la primera palabra).
            const plural = nombre.replace(/^(\S+)/, (w) => (/[aeiou]$/.test(w) ? `${w}s` : `${w}es`));
            const todas = g.apoyada === g.cruces.length;
            return (
              <div key={g.tipo} className="fila-apoyo">
                <span>{todas ? '✓ ' : ''}{g.cruces.length > 1 ? plural : nombre} <small>({g.apoyada} de {g.cruces.length} cruce{g.cruces.length > 1 ? 's' : ''})</small></span>
                {!todas && <button type="button" className="btn-mini" onClick={() => onCruces?.('cruce', null, Object.fromEntries(g.cruces.map((c) => [c.clave, eleccionDeCruce('arriba', pieza, c.otra)])))}>
                  Apoyarla sobre {g.cruces.length > 1 ? `las ${g.cruces.length} ${plural}` : `la ${nombre}`}</button>}
                {g.apoyada > 0 && <button type="button" className="btn-mini" onClick={() => onCruces?.('cruce', null, Object.fromEntries(g.cruces.map((c) => [c.clave, {}])))}>
                  Como la regla general</button>}
              </div>
            );
          })}
          <small className="nota">Apoyada = encima de la otra, sin cortar ninguna (sube hasta tocarla).</small>
        </div>
      )}
      {apoyos.length === 0 && pieza.tipo === 'correa-techo' && (
        <p className="nota apoyada-sobre">{pieza.sobreMarco ? 'Va apoyada encima del marco y de las vigas (Estructura → Techo).'
          : 'Va apoyada sobre las vigas: es la regla del techo (Estructura → Techo, "correas apoyadas").'}</p>
      )}
      <Punta pieza={pieza} horizontal={acostada(pieza)} bloqueos={bloqueosPunta(puntas.desde)} marcadaEntera={marcadaEntera} vertical={parada} agregada={Boolean(pieza.agregada)} nombre={nombres.inicio} punta="desde" info={puntas.desde} onElegir={elegir('desde')} onVolver={volver('desde')}
        soldar={soldarDesde} onSoldar={onSoldar} onFijar={fijarEn === 'desde' ? onFijar : null} />
      <Punta pieza={pieza} horizontal={acostada(pieza)} bloqueos={bloqueosPunta(puntas.hasta)} marcadaEntera={marcadaEntera} vertical={parada} agregada={Boolean(pieza.agregada)} nombre={nombres.fin} punta="hasta" info={puntas.hasta} onElegir={elegir('hasta')} onVolver={volver('hasta')}
        soldar={soldarHasta} onSoldar={onSoldar} onFijar={fijarEn === 'hasta' ? onFijar : null} />

      {medio.length > 0 && (
        <details className="cruces-medio" open={Boolean(pieza.agregada) || medio.length <= 2 || undefined}>
          <summary>{pieza.agregada ? 'La atraviesa' : 'En el medio cruza con'} {medio.length} pieza{medio.length > 1 ? 's' : ''}
            {' '}<small>({medio.filter((c) => c.resultado === 'entera').length} pasa entera · {medio.filter((c) => c.resultado === 'se corta').length} se corta)</small></summary>
          {/* v1.112: lo mismo en todos los cruces del medio, de un toque. */}
          {medio.length > 1 && (
            <div className="todos-los-cruces">
              <button type="button" className="btn-mini" onClick={() => onCruces?.('cruce', null, Object.fromEntries(medio.map((c) => [c.clave, deOpcion('corta:esta', base, c.otra)])))}>
                Que pase entera en todos</button>
              <button type="button" className="btn-mini" onClick={() => onCruces?.('cruce', null, Object.fromEntries(medio.map((c) => [c.clave, deOpcion('corta:otra', base, c.otra)])))}>
                Que se corte en todos</button>
              <button type="button" className="btn-mini" onClick={() => onCruces?.('cruce', null, Object.fromEntries(medio.map((c) => [c.clave, {}])))}>
                Todos como la regla</button>
            </div>
          )}
          <ul>
            {medio.map((c) => {
              const otra = porId.get(c.otra);
              return (
                <CruceDelMedio key={c.clave} entreHorizontales={acostada(pieza) && acostada(otra)} bloqueos={bloqueosCruce(c, otra)} marcadaEntera={marcadaEntera} vertical={parada} c={c} otra={otra} base={base} elegido={params.crucesElegidos?.[c.clave]}
                  activo={c.clave === cruceActivo} onActivar={onActivar} medidaOtra={otra ? medidaVista(otra, catalogo) : 0.08}
                  onCambiar={(cambios) => onCruces?.('cruce', null, cambios)} />
              );
            })}
          </ul>
        </details>
      )}

      {!pieza.agregada && onCruces && (
        <details className="mas-opciones-union">
          <summary>Más opciones (soldadura, entera en todo, cada cruce)</summary>
          <label className="casilla-opcional" title="En todos sus cruces pasa de largo y las otras se cortan contra ella">
            <input type="checkbox" checked={(params.piezasEnteras ?? []).includes(base)} onChange={(e) => onCruces('entera', base, e.target.checked)} />
            Que pase entera en todos sus cruces <small>(borra lo elegido cruce por cruce)</small>
          </label>
          <label className="union-pieza">Donde se corta, se une
            <select value={params.unionesPieza?.[base] ?? 'soldada'} onChange={(e) => onCruces('union', base, e.target.value)}>
              {FORMAS_DE_UNION.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
            </select>
          </label>
          {detalle}
        </details>
      )}
    </div>
  );
}
