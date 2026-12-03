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
import { FORMAS_DE_UNION } from '../motor/armado.js';
import { aOpcion, deOpcion, idBase } from '../motor/crucesElegidos.js';
import { comoTerminaCadaPunta, crucesDelMedio, cambiosDeLaPunta, cambioDeLaPunta, OPCIONES_PUNTA } from '../motor/comoTermina.js';

const metros = (n) => n.toFixed(2).replace('.', ',');
/** "+5 cm", "−4,2 cm", "sin cambio". */
const centimetros = (m) => {
  const cm = Math.round(m * 1000) / 10;
  if (Math.abs(cm) < 0.05) return 'sin cambio';
  return `${cm > 0 ? '+' : '−'}${Math.abs(cm).toLocaleString('es-AR')} cm`;
};
const nombreDe = (p) => (NOMBRE_TIPO_PIEZA[p.tipo] ?? p.tipo).toLowerCase();

/**
 * El encuentro visto de frente: la otra pieza parada (gris) y esta acostada (azul) llegando hasta donde se eligió.
 * Si esta llega al lado de afuera, la otra queda cortada (dos pedazos). La raya naranja es la soldadura.
 * Se dibuja siempre con la punta a la derecha; la punta "desde" se da vuelta.
 */
function DibujoDelEncuentro({ modo, medidaOtra, espejo }) {
  const ancho = Math.min(30, Math.max(12, medidaOtra * 240)); // la otra pieza, en px del dibujo
  const centro = 80;
  const izq = centro - ancho / 2;
  const der = centro + ancho / 2;
  const fin = { afuera: der, eje: centro, cara: izq - 2 }[modo] ?? izq - 2;
  const otraCortada = modo === 'afuera';
  const soldadura = modo === 'afuera' ? null : modo === 'eje' ? centro : izq - 1;
  return (
    <svg className="dibujo-encuentro" viewBox="0 0 120 64" role="img"
      aria-label={modo === 'afuera' ? 'Esta pasa y la otra se corta contra ella' : modo === 'eje' ? 'Las dos se juntan en la mitad' : 'Esta se corta contra la otra'}>
      <g transform={espejo ? 'translate(120,0) scale(-1,1)' : undefined}>
        {otraCortada ? (<>
          <rect className="encuentro-otra" x={izq} y="2" width={ancho} height="22" />
          <rect className="encuentro-otra" x={izq} y="40" width={ancho} height="22" />
          <line className="encuentro-soldadura" x1={izq} y1="24" x2={der} y2="24" />
          <line className="encuentro-soldadura" x1={izq} y1="40" x2={der} y2="40" />
        </>) : <rect className="encuentro-otra" x={izq} y="2" width={ancho} height="60" />}
        <rect className={`encuentro-esta${modo === 'eje' ? ' encimada' : ''}`} x="4" y="25" width={fin - 4} height="14" />
        {soldadura !== null && <line className="encuentro-soldadura" x1={soldadura} y1="25" x2={soldadura} y2="39" />}
        <line className="encuentro-eje" x1={centro} y1="0" x2={centro} y2="64" />
      </g>
    </svg>
  );
}

/** Una punta: con qué choca, el dibujo y las tres opciones. */
function Punta({ nombre, punta, info, onElegir, onVolver, agregada = false }) {
  if (!info) {
    return (
      <div className="punta-pieza">
        <strong>Punta {nombre}</strong>
        <p className="nota">No toca otra pieza: termina donde está.</p>
      </div>
    );
  }
  const noSeTocan = info.modo === 'debajo' || info.modo === 'arriba';
  return (
    <div className="punta-pieza">
      <div className="punta-cabecera">
        <strong>Punta {nombre}</strong>
        <span>choca con: {(info.otras ?? [info.otra]).map((o, i) => (
          <span key={o.id}>{i > 0 ? ' y ' : ''}<strong>{nombreDe(o)}</strong> <small>({idBase(o.id)})</small></span>
        ))} <small>· {Math.round(info.medidaOtra * 1000)} mm de ancho</small></span>
        {info.distintas && <small className="aviso">En esta esquina no termina igual contra las dos: elegí una opción para dejarlas iguales.</small>}
      </div>
      {noSeTocan ? (
        <p className="nota">Va por {info.modo === 'debajo' ? 'debajo' : 'encima'} de la otra pieza: no se tocan. Elegí una opción para unirlas.</p>
      ) : <DibujoDelEncuentro modo={info.modo} medidaOtra={info.medidaOtra} espejo={punta === 'desde'} />}
      <div className="opciones-punta" role="radiogroup" aria-label={`Cómo termina la punta ${nombre}`}>
        {OPCIONES_PUNTA.map(([modo, texto]) => {
          const activa = info.modo === modo;
          return (
            <label key={modo} className={`opcion-punta${activa ? ' activa' : ''}`}>
              <input type="radio" name={`punta-${punta}`} checked={activa} onChange={() => onElegir(modo)} />
              <span>{texto}{modo === 'afuera' ? ' (la otra se corta)' : modo === 'eje' ? ' (eje a eje)' : ''}</span>
              <small>{centimetros(cambioDeLaPunta(modo, info.medidaOtra, info.luz))}</small>
            </label>
          );
        })}
      </div>
      <small className="origen-punta">
        {info.aMano
          ? <>Elegido para esta pieza · <button type="button" className="btn-link" onClick={onVolver}>{agregada ? 'volver a como estaba' : 'volver a la regla general'}</button></>
          : agregada ? 'Como se agregó (hasta la mitad de la otra).' : 'Así lo dice la regla general (Estructura → Uniones).'}
      </small>
    </div>
  );
}

/** Un cruce del medio: con qué cruza y una sola lista. */
const OPCIONES_DEL_MEDIO = [
  ['', 'Como la regla general'],
  ['corta:esta', 'Esta pasa entera (la otra se corta)'],
  ['corta:otra', 'Esta se corta (queda en dos pedazos)'],
  ['eje', 'Las dos a la mitad (eje a eje)'],
  ['debajo:esta:esta', 'Esta va por debajo (no se tocan)'],
  ['debajo:otra:otra', 'La otra va por debajo (no se tocan)'],
];
// v1.111: con una pieza agregada a mano, solo estas (la agregada no entra en las reglas de uniones).
const OPCIONES_CON_AGREGADA = [
  ['', 'Se cruzan sin cortar (como estaba)'],
  ['corta:otra', 'Esta se corta contra la otra y se suelda (queda en dos)'],
  ['corta:esta', 'Esta pasa entera (la otra se corta contra ella)'],
];
const QUE_PASA = { encimada: 'se cruzan sin cortar', 'se corta': 'esta se corta', entera: 'esta pasa entera', mitad: 'a la mitad', debajo: 'esta va por debajo', arriba: 'esta va por encima' };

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
export default function ComoTerminaLaPieza({ pieza, estructura, piezas, params, catalogo, nombres, largoBase, onCruces, onPuntas, detalle = null }) {
  const cruces = estructura.crucesDePiezas ?? {};
  const puntas = comoTerminaCadaPunta(pieza, { cruces, piezas }, params, catalogo);
  const base = idBase(pieza.id);
  const medio = crucesDelMedio(pieza, cruces, puntas);
  const porId = new Map(piezas.map((p) => [idBase(p.id), p]));
  const largoEje = pieza.largoEje ?? pieza.largo;
  const pedazos = piezas.filter((p) => idBase(p.id) === base); // v1.111: si quedó en tramos, cuáles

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
      <Punta agregada={Boolean(pieza.agregada)} nombre={nombres.inicio} punta="desde" info={puntas.desde} onElegir={elegir('desde')} onVolver={volver('desde')} />
      <Punta agregada={Boolean(pieza.agregada)} nombre={nombres.fin} punta="hasta" info={puntas.hasta} onElegir={elegir('hasta')} onVolver={volver('hasta')} />

      {medio.length > 0 && (
        <details className="cruces-medio" open={Boolean(pieza.agregada) || undefined}>
          <summary>{pieza.agregada ? 'La atraviesa' : 'En el medio cruza con'} {medio.length} pieza{medio.length > 1 ? 's' : ''}</summary>
          <ul>
            {medio.map((c) => {
              const otra = porId.get(c.otra);
              const opcion = aOpcion(params.crucesElegidos?.[c.clave], base);
              const opciones = c.conAgregada ? OPCIONES_CON_AGREGADA : OPCIONES_DEL_MEDIO;
              return (
                <li key={c.clave}>
                  <span>a {metros(c.en)} m, {otra ? nombreDe(otra) : c.otra}: <strong>{QUE_PASA[c.resultado] ?? c.resultado}</strong></span>
                  <select aria-label={`Qué pasa a ${metros(c.en)} m`} value={opciones.some(([v]) => v === opcion) ? opcion : ''}
                    onChange={(e) => onCruces?.('cruce', null, { [c.clave]: deOpcion(e.target.value, base, c.otra) })}>
                    {opciones.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
                  </select>
                </li>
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
            Que pase entera en todos sus cruces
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
