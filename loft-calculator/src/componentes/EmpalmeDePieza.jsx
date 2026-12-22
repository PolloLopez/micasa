// ==========================================================
// EmpalmeDePieza (v1.112): dónde está la unión de los tramos de una pieza
// ----------------------------------------------------------
// Pedido de Leandro (3/12): "debo poder ingresar qué medida es hasta la
// unión de los empalmes".
// Hasta la v1.111 solo se podía cambiar el empalme de las piezas más largas
// que la barra (las que la app empalma sola). En obra también se empalman
// piezas más cortas (con retazos), así que ahora en CUALQUIER pieza:
//   - "Tiene un empalme" → la medida desde una punta hasta la unión;
//   - v1.123: varias uniones (cortada en 3 o más partes) y "en N partes iguales";
//   - se ven los dos tramos que quedan (se cortan así en la hoja de corte);
//   - "Ya está hecho así" y "sacar el empalme" (o volver al automático);
//   - v1.195 (Leandro: "debería poder mover las soldaduras / empalmes entre los
//     fierros"): cada unión se corre con botones (1 y 10 cm), sin tipear.
// Se guarda en params.empalmesPieza[id] = { en: [m desde la punta], hecho }.
// ==========================================================

import { useState } from 'react';

const m = (n) => n.toFixed(2).replace('.', ',');

/**
 * @param pieza    la pieza tocada
 * @param empalme  el que calculó la app (o el elegido) para la hoja de corte, o null
 * @param elegido  params.empalmesPieza[pieza.id] (lo cargado a mano) o undefined
 * @param punta    nombre de la punta desde donde se mide ("hacia Frente (A)")
 * @param onCambiar (valor | null) => void   valor = { en: [m], hecho? }
 */
/** "0,95 1,90" → [0.95, 1.9] (o null si algo no es un número). */
function leerMedidas(texto) {
  const partes = texto.split(/[\s;]+/).map((t) => t.trim()).filter(Boolean);
  if (partes.length === 0 || partes.length > 10) return null;
  const n = partes.map((t) => Number(t.replace(',', '.')));
  return n.every((x) => Number.isFinite(x) && x > 0) ? n.sort((a, b) => a - b) : null;
}

export default function EmpalmeDePieza({ pieza, empalme, elegido, punta, onCambiar }) {
  const [abierto, setAbierto] = useState(false);
  const [texto, setTexto] = useState(null);
  const [error, setError] = useState(null);
  if (pieza.largo < 0.15) return null; // una pieza tan corta no se empalma
  // Dónde están las uniones (desde la punta): lo cargado, o las que eligió la app (de sus tramos).
  const uniones = elegido?.en?.length ? elegido.en
    : empalme?.tramos?.length > 1 ? empalme.tramos.slice(0, -1).map((_, i) => empalme.tramos.slice(0, i + 1).reduce((a, t) => a + t, 0)) : [];
  const conEmpalme = uniones.length > 0;
  if (!conEmpalme && !abierto) {
    return (
      <div className="empalme-pieza">
        <button type="button" className="btn-mini" onClick={() => setAbierto(true)}>⛓ Tiene empalmes (cortada en partes)</button>
      </div>
    );
  }
  const guardar = (en) => {
    const fuera = en.filter((x) => x <= 0.05 || x >= pieza.largo - 0.05);
    if (fuera.length) { setError(`Tienen que caer dentro de la pieza (entre 0,05 y ${m(pieza.largo - 0.05)} m)`); return; }
    const juntas = en.some((x, i) => i > 0 && x - en[i - 1] < 0.05);
    if (juntas) { setError('Dos uniones a menos de 5 cm'); return; }
    setError(null); setTexto(null);
    onCambiar({ en: en.map((x) => Number(x.toFixed(3))), ...(elegido?.hecho ? { hecho: true } : {}) });
  };
  const guardarTexto = () => {
    if (texto === null) return;
    const en = leerMedidas(texto);
    if (!en) { setError('Escribí las medidas separadas por espacio (ej. 0,95 1,90)'); return; }
    guardar(en);
  };
  // v1.123 (Leandro: "sigo sin poder cortar en 3 partes la Solera superior"): partes iguales de un toque.
  const enPartes = (n) => guardar(Array.from({ length: n - 1 }, (_, i) => (pieza.largo * (i + 1)) / n));
  const cortes = [0, ...uniones, pieza.largo];
  const tramos = cortes.slice(1).map((x, i) => x - cortes[i]);
  return (
    <div className="empalme-pieza">
      <strong>⛓ Empalmes</strong>{' '}
      <small>{elegido ? '(cargados a mano)' : empalme ? '(los eligió la app: la pieza es más larga que la barra)' : ''}</small>
      <div className="fila-sostenes" role="group" aria-label="Cortar en partes iguales">
        <span className="detalle">En partes iguales:</span>
        {[2, 3, 4].map((n) => <button key={n} type="button" className={`btn-mini${tramos.length === n ? ' activo' : ''}`} onClick={() => enPartes(n)}>{n}</button>)}
      </div>
      <label className="donde-sostenes">Uniones (m desde la punta {punta}; varias separadas por espacio)
        <input type="text" inputMode="decimal" placeholder="ej. 0,95 1,90" value={texto ?? uniones.map(m).join(' ')}
          onChange={(e) => setTexto(e.target.value)} onBlur={guardarTexto} onKeyDown={(e) => { if (e.key === 'Enter') guardarTexto(); }}
          aria-invalid={Boolean(error)} />
      </label>
      {error && <small className="error" role="alert">{error}</small>}
      {conEmpalme && (
        <p className="tramos-empalme">{tramos.length} partes: {tramos.map((t, i) => <span key={i}>{i > 0 ? ' + ' : ''}<strong>{m(t)} m</strong></span>)}
          {empalme && <small>{empalme.sobreApoyo ? ' · las uniones caen sobre un apoyo' : ' · ⚠ alguna unión no cae sobre un apoyo'}</small>}</p>
      )}
      {conEmpalme && (
        <div className="mover-uniones" role="group" aria-label="Correr las uniones">
          {uniones.map((u, k) => {
            // Corre una sola unión; las demás quedan donde están (guardar revisa que no se pase ni se junte).
            const correr = (cm) => guardar(uniones.map((x, j) => (j === k ? x + cm / 100 : x)).sort((a, b) => a - b));
            return (
              <div key={k} className="fila-sostenes">
                <span className="detalle">{uniones.length > 1 ? `Unión ${k + 1}` : 'Unión'} a <strong>{m(u)} m</strong>:</span>
                {[-10, -1].map((cm) => <button key={cm} type="button" className="btn-mini" aria-label={`Correr ${-cm} cm hacia la punta`} onClick={() => correr(cm)}>◀ {-cm}</button>)}
                {[1, 10].map((cm) => <button key={cm} type="button" className="btn-mini" aria-label={`Correr ${cm} cm hacia la otra punta`} onClick={() => correr(cm)}>{cm} ▶</button>)}
                <small className="detalle"> cm</small>
              </div>
            );
          })}
        </div>
      )}
      {empalme?.noEntra && <small className="error">Algún tramo queda más largo que la barra: en la hoja de corte va el automático.</small>}
      {elegido && (<>
        <label className="casilla-opcional"><input type="checkbox" checked={Boolean(elegido.hecho)}
          onChange={(e) => onCambiar({ en: elegido.en, ...(e.target.checked ? { hecho: true } : {}) })} /> Ya está hecho así en la obra</label>
        <button type="button" className="btn-mini" onClick={() => { setAbierto(false); setTexto(null); onCambiar(null); }}>
          Sacar lo cargado</button>
      </>)}
      {!conEmpalme && <small className="nota"> Elegí en cuántas partes o escribí dónde van las uniones.</small>}
    </div>
  );
}
