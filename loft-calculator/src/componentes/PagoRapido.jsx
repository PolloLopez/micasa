// ==========================================================
// PagoRapido (v1.104): "le pagué a un contratista por un trabajo"
// ----------------------------------------------------------
// Pedido de Leandro (29/11): "quiero ingresar de forma sencilla que le pagué
// a un contratista por un cierto trabajo hecho". Un formulario corto arriba
// de Seguimiento: a quién, por qué trabajo, cuánto, cuándo y cómo. Si el
// contratista o el trabajo son nuevos, se escriben ahí mismo. La cuenta está
// en motor/pagoRapido.js.
// ==========================================================

import { useState } from 'react';
import CampoNumero from './CampoNumero.jsx';
import { MEDIOS_PAGO, hoy } from '../motor/seguimiento.js';
import { esDeMateriales } from '../motor/compras.js';
import { NUEVO, errorDelPagoRapido, registrarPagoRapido, trabajosParaPagar, pagosDelContratista } from '../motor/pagoRapido.js';
import { pesos } from '../motor/formato.js'; // v1.184.3: formatos de un solo lugar


export default function PagoRapido({ seguimiento, cambiar }) {
  const contratistas = seguimiento.contratistas ?? [];
  const suyos = (id) => (id === NUEVO ? [] : trabajosParaPagar(seguimiento, id, esDeMateriales).filter((r) => r.contratista === id));
  // `contratista: null` = todavía no se eligió: se usa el primero de la lista (la lista puede llegar después, al abrir el proyecto).
  const vacio = () => ({ contratista: null, nombreContratista: '', trabajo: null, nombreTrabajo: '', monto: 0, fecha: hoy(), medio: 'transferencia', nota: '' });
  const [elegido, setD] = useState(vacio);
  const contratistaEfectivo = elegido.contratista ?? contratistas[0]?.id ?? NUEVO;
  const d = { ...elegido, contratista: contratistaEfectivo, trabajo: elegido.trabajo ?? suyos(contratistaEfectivo)[0]?.id ?? NUEVO };
  const [aviso, setAviso] = useState(null);
  const [hecho, setHecho] = useState(null);
  const poner = (cambios) => { setD((x) => ({ ...x, ...cambios })); setAviso(null); setHecho(null); };
  const trabajos = d.contratista === NUEVO ? trabajosParaPagar(seguimiento, null, esDeMateriales).filter((r) => r.contratista == null)
    : trabajosParaPagar(seguimiento, d.contratista, esDeMateriales);
  // Si cambia el contratista, el trabajo pasa al primero suyo (o a uno nuevo).
  const elegirContratista = (v) => {
    const id = v === NUEVO ? NUEVO : Number(v);
    poner({ contratista: id, trabajo: suyos(id)[0]?.id ?? NUEVO });
  };
  const registrar = (e) => {
    e.preventDefault();
    const error = errorDelPagoRapido(d);
    if (error) { setAviso(error); return; }
    const r = registrarPagoRapido(seguimiento, d);
    const problema = cambiar('seguimiento')(r.seguimiento);
    if (problema) { setAviso(problema); return; }
    const quien = r.seguimiento.contratistas.find((c) => c.id === r.contratistaId)?.nombre;
    const trabajo = r.seguimiento.rubros.find((x) => x.id === r.rubroId)?.nombre;
    setHecho(`Listo: ${pesos(d.monto)} a ${quien} por "${trabajo}" (${d.fecha.split('-').reverse().join('/')}). Está en su trabajo, abajo.`);
    setD({ ...vacio(), contratista: r.contratistaId, trabajo: r.rubroId });
  };
  return (
    <details className="pago-rapido" open>
      <summary><strong>💸 Registrar un pago a un contratista</strong></summary>
      {/* v1.212 (Leandro: "debería poder ingresar de forma sencilla: Pagué … día: …"): el formulario se lee como una frase. */}
      <form className="grid-params pago-frase" onSubmit={registrar}>
        <CampoNumero etiqueta="Pagué" sufijo="$" decimales={0} valor={d.monto} onCambio={(v) => (v < 0 ? 'No puede ser negativo' : (poner({ monto: v }), null))} />
        <div className="group"><label>el día
          <input type="date" value={d.fecha} onChange={(e) => poner({ fecha: e.target.value })} />
        </label></div>
        <div className="group">
          <label>a
            <select value={d.contratista} onChange={(e) => elegirContratista(e.target.value)}>
              {contratistas.map((c) => <option key={c.id} value={c.id}>{c.nombre}{c.oficio ? ` (${c.oficio})` : ''}</option>)}
              <option value={NUEVO}>+ Otro (escribir el nombre)</option>
            </select>
          </label>
        </div>
        {d.contratista === NUEVO && (
          <div className="group"><label>Nombre del contratista
            <input type="text" maxLength={60} value={d.nombreContratista} placeholder="ej. José (albañil)" onChange={(e) => poner({ nombreContratista: e.target.value })} />
          </label></div>
        )}
        <div className="group">
          <label>por
            <select value={d.trabajo} onChange={(e) => poner({ trabajo: e.target.value === NUEVO ? NUEVO : Number(e.target.value) })}>
              {trabajos.map((r) => <option key={r.id} value={r.id}>{r.nombre}{r.contratista == null ? ' (sin contratista)' : ''}</option>)}
              <option value={NUEVO}>+ Otro trabajo (escribirlo)</option>
            </select>
          </label>
        </div>
        {d.trabajo === NUEVO && (
          <div className="group"><label>Trabajo
            <input type="text" maxLength={60} value={d.nombreTrabajo} placeholder="ej. Pilotines, estructura del piso" onChange={(e) => poner({ nombreTrabajo: e.target.value })} />
          </label></div>
        )}
        <div className="group"><label>en
          <select value={d.medio} onChange={(e) => poner({ medio: e.target.value })}>
            {MEDIOS_PAGO.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
          </select>
        </label></div>
        <div className="group"><label>Nota (opcional)
          <input type="text" maxLength={120} value={d.nota} placeholder="ej. seña, piso terminado, recibo 0012" onChange={(e) => poner({ nota: e.target.value })} />
        </label></div>
        <div className="group"><button type="submit" className="btn-add">Registrar el pago</button></div>
      </form>
      {d.contratista !== NUEVO && (() => {
        const ya = pagosDelContratista(seguimiento, d.contratista);
        const total = ya.reduce((t, p) => t + (p.monto || 0), 0);
        return <p className="nota pagos-cargados">{ya.length
          ? <>Ya cargado: {ya.map((p) => `${(p.fecha ?? '').split('-').reverse().slice(0, 2).join('/')} ${pesos(p.monto)}`).join(' · ')} — <strong>total {pesos(total)}</strong></>
          : 'Todavía no le cargaste ningún pago.'}</p>;
      })()}
      {aviso && <p className="error" role="alert">{aviso}</p>}
      {hecho && <p className="exito" role="status">✓ {hecho}</p>}
    </details>
  );
}
