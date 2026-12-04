// ==========================================================
// SostenesDeFaja (v1.117): verticales de sostén debajo de una faja
// ----------------------------------------------------------
// Pedido de Leandro (4/12): "en los horizontales debo agregar verticales de
// sostén… debajo de las fajas, y cortes entre las mismas".
// En el panel de una faja (u otra horizontal de pared): cuántos sostenes
// (repartidos parejo) o cada cuántos metros. Van desde la pieza de abajo
// hasta la faja, cortados contra las dos. La cuenta: motor/sostenes.js.
// ==========================================================

import { MAXIMO_SOSTENES } from '../motor/sostenes.js';

const m = (n) => n.toFixed(2).replace('.', ',');

/**
 * @param valor     params.sostenes[faja] ({ cantidad } | { cada }) o undefined
 * @param generados los sostenes de esta faja que quedaron (piezas)
 * @param omitidos  los que no se pusieron y por qué
 * @param onCambiar (valor | null) => void
 * @param onElegir  (id) => void   para ir a un sostén
 */
export default function SostenesDeFaja({ valor, generados = [], omitidos = [], onCambiar, onElegir }) {
  const cantidad = valor?.cantidad ?? (valor?.cada ? null : 0);
  const poner = (n) => onCambiar(n > 0 ? { cantidad: Math.min(n, MAXIMO_SOSTENES) } : null);
  return (
    <div className="sostenes-faja">
      <h4 className="subtitulo-pared">Sostenes verticales debajo</h4>
      <div className="fila-sostenes" role="group" aria-label="Cuántos sostenes debajo de esta faja">
        <button type="button" className="btn-mini" aria-label="Uno menos" disabled={!generados.length && !cantidad} onClick={() => poner((cantidad ?? generados.length) - 1)}>−</button>
        <strong>{valor?.cada ? `cada ${m(valor.cada)} m` : `${cantidad ?? 0}`}</strong>
        <button type="button" className="btn-mini" aria-label="Uno más" onClick={() => poner((cantidad ?? generados.length) + 1)}>+</button>
        <button type="button" className="btn-mini" onClick={() => onCambiar({ cada: 0.6 })} title="Uno cada 60 cm, repartidos parejo">cada 60 cm</button>
        {valor && <button type="button" className="btn-mini" onClick={() => onCambiar(null)}>Sacar</button>}
      </div>
      {generados.length > 0 && (
        <small className="detalle">
          {generados.length} de {m(generados[0].largo)} m{generados.some((g) => Math.abs(g.largo - generados[0].largo) > 0.005) ? ' (distintos largos)' : ''}, de la pieza de abajo
          {' '}a esta, cortados contra las dos (cara a cara).{' '}
          {generados.map((g, i) => <button key={g.id} type="button" className="btn-link" onClick={() => onElegir?.(g.id)}>{i + 1}</button>)}
        </small>
      )}
      {omitidos.length > 0 && <small className="aviso">No se puso{omitidos.length > 1 ? 'n' : ''} {omitidos.length}: {[...new Set(omitidos.map((o) => o.motivo))].join('; ')}.</small>}
      {!valor && <small className="nota">Van repartidos parejo, desde la pieza de abajo (otra faja, la solera o el borde del piso) hasta esta.</small>}
    </div>
  );
}
