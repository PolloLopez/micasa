// ==========================================================
// LoQueCompraste (v1.193): las tiras que ya compraste de un revestimiento
// ----------------------------------------------------------
// Leandro (22/12): "compré 8 tiras de 450 cm y 24 tiras de 500 cm, lo pagué
// $ 3.417.475: que me haga el cálculo en base a lo que compré, para ver cuánto
// me sobra y optimizar los cortes". Se cargan los largos y cantidades compradas
// (y lo pagado); la app acomoda los pedazos de la obra en esas tiras y dice qué
// cortar de cada una, cuánto sobra y si falta algo. Ver motor/loComprado.js.
// ==========================================================

import { useState } from 'react';
import CampoNumero from './CampoNumero.jsx';
import { cortarDeLoComprado, compradasValidas, precioPorMetroComprado } from '../motor/loComprado.js';
import { resumirLargos } from '../motor/revestimientos.js';

const m = (v) => v.toFixed(2).replace('.', ',');
const pesos = (v) => Math.round(v).toLocaleString('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 });

/**
 * @param tipo     el revestimiento (tipo.compradas, tipo.pagado)
 * @param piezas   los largos (m) que pide la obra (item.piezasRealesRevestimiento)
 * @param cambiar  (campo) => (valor) => error | null
 * @param compras  v1.201: las compras hechas (Obra), para saber si ya se anotó
 * @param onAnotar v1.201: (tipo, proveedor) => void   anota lo pagado en Compras hechas (un solo lugar con la plata)
 */
export default function LoQueCompraste({ tipo, piezas = [], cambiar, compras = [], onAnotar = null }) {
  const [proveedor, setProveedor] = useState('');
  const anotada = compras.find((c) => c.id === tipo.compraAnotada);
  const compradas = compradasValidas(tipo.compradas);
  const filas = Array.isArray(tipo.compradas) ? tipo.compradas : [];
  const guardar = (nuevas) => cambiar('compradas')(nuevas);
  const cambiarFila = (i, campo) => (v) => {
    if (campo === 'largo' && !(v > 0 && v <= 30)) return 'Entre 0,01 y 30 m';
    if (campo === 'cantidad' && !(Number.isInteger(v) && v > 0 && v <= 1000)) return 'Un número entero de 1 a 1000';
    guardar(filas.map((f, k) => (k === i ? { ...f, [campo]: v } : f)));
    return null;
  };
  const r = compradas.length ? cortarDeLoComprado(piezas, compradas) : null;
  const porMetro = precioPorMetroComprado(compradas, tipo.pagado ?? 0);
  return (
    <div className="lo-que-compraste">
      {filas.map((f, i) => (
        <div key={i} className="fila-comprada">
          <CampoNumero etiqueta="Tiras" decimales={0} valor={f.cantidad} onCambio={cambiarFila(i, 'cantidad')} />
          <CampoNumero etiqueta="de largo" sufijo="m" decimales={2} valor={f.largo} onCambio={cambiarFila(i, 'largo')} />
          <button type="button" className="btn-mini" aria-label="Sacar esta fila" onClick={() => guardar(filas.filter((_, k) => k !== i))}>✕</button>
        </div>
      ))}
      <button type="button" className="btn-mini" onClick={() => guardar([...filas, { cantidad: 1, largo: filas.at(-1)?.largo ?? 5 }])}>＋ Tiras compradas</button>
      {filas.length > 0 && (
        <CampoNumero etiqueta="Lo que pagaste (todo)" sufijo="$" decimales={0} valor={tipo.pagado ?? 0}
          onCambio={(v) => (v >= 0 && v < 1e12 ? cambiar('pagado')(v) : 'Tiene que ser un monto positivo')} />
      )}
      {/* v1.201 (auditoría 22/12, punto 3: "la plata en tres lugares que no se suman"): lo pagado acá no contaba en
          "pagado" de la obra. Se anota una vez en Obra → Compras hechas, y ahí cuenta. */}
      {tipo.pagado > 0 && onAnotar && (anotada
        ? <p className="nota ok">✓ Anotado en Obra → Compras hechas ({anotada.fecha.split('-').reverse().join('/')}{anotada.proveedor ? `, ${anotada.proveedor}` : ''}):
          cuenta en lo pagado de la obra.{Math.round(anotada.renglones.reduce((a, r) => a + r.monto, 0)) !== Math.round(tipo.pagado)
            ? ' ⚠ El monto de esa compra ya no es igual al de acá: cambialo allá.' : ''}</p>
        : (
          <div className="anotar-compra">
            <small className="aviso">Lo que pagaste todavía no cuenta en "pagado" de la obra.</small>
            <input type="text" maxLength={60} placeholder="Proveedor (ej. Hierros Mercedes)" value={proveedor} aria-label="Proveedor de esta compra"
              onChange={(e) => setProveedor(e.target.value)} />
            <button type="button" className="btn-mini" onClick={() => onAnotar(tipo, proveedor.trim())}>Anotarlo en Compras hechas</button>
          </div>
        ))}
      {r && (
        <div className="resultado-comprado" role="status">
          <p>Compraste <strong>{m(r.comprados)} m</strong> ({compradas.map((c) => `${c.cantidad} × ${m(c.largo)} m`).join(' + ')})
            {porMetro > 0 && <> · te salió <strong>{pesos(porMetro)} el metro</strong></>}.
            La obra pide <strong>{piezas.length} pedazos</strong> ({m(piezas.reduce((a, l) => a + l, 0))} m).</p>
          {r.faltan.length > 0
            ? <p className="falta">⚠ Faltan <strong>{r.faltan.length} pedazos</strong>: {resumirLargos(r.faltan)} (no entran en lo que compraste).
              {r.sinUsar.length > 0 && <> Te quedan {r.sinUsar.length} tira{r.sinUsar.length > 1 ? 's' : ''} sin abrir ({resumirLargos(r.sinUsar)})
                {Math.min(...r.faltan) > Math.max(...r.sinUsar) ? ', pero los que faltan son más largos: o se empalman (con su solape) o el alto real es menor' : ''}.</>}</p>
            : <p className="alcanza">✓ Alcanza. Sobran <strong>{m(r.sobran)} m</strong>{r.sinUsar.length ? <>: {r.sinUsar.length} tira{r.sinUsar.length > 1 ? 's' : ''} sin abrir ({resumirLargos(r.sinUsar)})</> : ''}
              {r.sobrantes.length ? <>{r.sinUsar.length ? ' y' : ':'} recortes de {resumirLargos(r.sobrantes)}</> : ''}.</p>}
          <details>
            <summary>Qué cortar de cada tira ({r.tiras.length})</summary>
            <ol className="cortes-comprados">
              {r.tiras.map((t, i) => <li key={i}>Tira de {m(t.largo)} m: {t.cortes.map(m).join(' + ')} m{t.sobra > 0.005 ? ` · sobra ${m(t.sobra)} m` : ''}</li>)}
            </ol>
          </details>
          {tipo.pagado > 0 && tipo.precioComo !== 'total' && (
            <button type="button" className="btn-mini" title="El presupuesto pasa a ser lo que pagaste (ya está comprado)"
              onClick={() => { cambiar('precioComo')('total'); cambiar('totalPresupuestado')(tipo.pagado); }}>Usar lo que pagaste en el presupuesto</button>
          )}
        </div>
      )}
    </div>
  );
}
