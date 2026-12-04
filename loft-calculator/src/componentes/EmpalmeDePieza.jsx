// ==========================================================
// EmpalmeDePieza (v1.112): dónde está la unión de los tramos de una pieza
// ----------------------------------------------------------
// Pedido de Leandro (3/12): "debo poder ingresar qué medida es hasta la
// unión de los empalmes".
// Hasta la v1.111 solo se podía cambiar el empalme de las piezas más largas
// que la barra (las que la app empalma sola). En obra también se empalman
// piezas más cortas (con retazos), así que ahora en CUALQUIER pieza:
//   - "Tiene un empalme" → la medida desde una punta hasta la unión;
//   - se ven los dos tramos que quedan (se cortan así en la hoja de corte);
//   - "Ya está hecho así" y "sacar el empalme" (o volver al automático).
// Se guarda en params.empalmesPieza[id] = { en: [m desde la punta], hecho }.
// ==========================================================

import { useState } from 'react';
import CampoNumero from './CampoNumero.jsx';

const m = (n) => n.toFixed(2).replace('.', ',');

/**
 * @param pieza    la pieza tocada
 * @param empalme  el que calculó la app (o el elegido) para la hoja de corte, o null
 * @param elegido  params.empalmesPieza[pieza.id] (lo cargado a mano) o undefined
 * @param punta    nombre de la punta desde donde se mide ("hacia Frente (A)")
 * @param onCambiar (valor | null) => void   valor = { en: [m], hecho? }
 */
export default function EmpalmeDePieza({ pieza, empalme, elegido, punta, unidad, onCambiar }) {
  const [abierto, setAbierto] = useState(false);
  const hasta = elegido?.en?.[0] ?? empalme?.tramos?.[0] ?? null;
  const conEmpalme = Boolean(empalme || elegido);
  if (pieza.largo < 0.15) return null; // una pieza tan corta no se empalma

  if (!conEmpalme && !abierto) {
    return (
      <div className="empalme-pieza">
        <button type="button" className="btn-mini" onClick={() => setAbierto(true)}>⛓ Tiene un empalme (unión de dos tramos)</button>
      </div>
    );
  }
  const tramos = hasta !== null ? [hasta, pieza.largo - hasta] : null;
  const cargar = (v) => {
    if (v <= 0.05 || v >= pieza.largo - 0.05) return `Tiene que caer dentro de la pieza (entre 0,05 y ${m(pieza.largo - 0.05)} m)`;
    return onCambiar({ en: [v], ...(elegido?.hecho ? { hecho: true } : {}) });
  };
  return (
    <div className="empalme-pieza">
      <strong>⛓ Empalme</strong>{' '}
      <small>{elegido ? '(cargado a mano)' : empalme ? '(la app lo eligió: la pieza es más larga que la barra)' : ''}</small>
      <CampoNumero key={`emp-${pieza.id}`} etiqueta={`Desde la punta ${punta} hasta la unión`} unidad={unidad}
        valor={hasta ?? pieza.largo / 2} onCambio={cargar} />
      {tramos && (
        <p className="tramos-empalme">Tramos: <strong>{m(tramos[0])} m</strong> + <strong>{m(tramos[1])} m</strong>
          {empalme && <small>{empalme.sobreApoyo ? ' · la unión cae sobre un apoyo' : ' · ⚠ la unión no cae sobre un apoyo'}</small>}</p>
      )}
      {empalme?.noEntra && <small className="error">El empalme cargado deja un tramo más largo que la barra: en la hoja de corte va el automático.</small>}
      {elegido && (<>
        <label className="casilla-opcional"><input type="checkbox" checked={Boolean(elegido.hecho)}
          onChange={(e) => onCambiar({ en: elegido.en, ...(e.target.checked ? { hecho: true } : {}) })} /> Ya está hecho así en la obra</label>
        <button type="button" className="btn-mini" onClick={() => { setAbierto(false); onCambiar(null); }}>
          Sacar lo cargado</button>
      </>)}
      {!elegido && !empalme && <small className="nota"> Cargá la medida para que quede el empalme.</small>}
    </div>
  );
}
