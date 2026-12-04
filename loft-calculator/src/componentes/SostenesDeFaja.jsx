// ==========================================================
// SostenesDeFaja (v1.117; v1.120 con ubicaciones): sostenes debajo de una faja
// ----------------------------------------------------------
// Pedido de Leandro (4/12): "en los horizontales debo agregar verticales de
// sostén… debajo de las fajas, y cortes entre las mismas". v1.120: "no me deja
// ingresar la ubicación y distancia entre laterales".
// En el panel de una faja: cuántos (repartidos parejo), cada cuánto, o DÓNDE
// (metros desde una punta, ej. "0,60 1,20"). Abajo, las distancias libres
// (cara a cara) de la punta al primero, entre ellos y hasta la otra punta.
// La cuenta: motor/sostenes.js.
// ==========================================================

import { useState } from 'react';
import { MAXIMO_SOSTENES, libresEntreSostenes } from '../motor/sostenes.js';

const m = (n) => n.toFixed(2).replace('.', ',');

/** "0,60 1,20; 1.8" → [0.6, 1.2, 1.8] (o null si algo no es un número). */
function leerUbicaciones(texto) {
  const partes = texto.split(/[\s;]+/).map((t) => t.trim()).filter(Boolean);
  if (partes.length === 0 || partes.length > MAXIMO_SOSTENES) return null;
  const numeros = partes.map((t) => Number(t.replace(',', '.')));
  return numeros.every((x) => Number.isFinite(x) && x > 0) ? numeros : null;
}

/**
 * @param valor      params.sostenes[faja] ({ cantidad } | { cada } | { en }) o undefined
 * @param generados  los sostenes de esta faja que quedaron (piezas, con enFaja)
 * @param omitidos   los que no se pusieron y por qué
 * @param punta      el nombre de la punta desde donde se miden ("hacia Lateral izquierdo (D)")
 * @param largoEje   el largo de la faja de eje a eje
 * @param mitadSosten / mitadPunta  media medida del sostén / de lo que hay en las puntas (para las libres)
 */
export default function SostenesDeFaja({ valor, generados = [], omitidos = [], onCambiar, onElegir, punta = '', largoEje = 0, mitadSosten = 0.025, mitadPunta = 0 }) {
  const [texto, setTexto] = useState(null); // lo que se escribe en "Dónde" (null = mostrar lo guardado)
  const [error, setError] = useState(null);
  const cantidad = valor?.cantidad ?? null;
  const n = generados.length;
  const poner = (k) => onCambiar(k > 0 ? { cantidad: Math.min(k, MAXIMO_SOSTENES) } : null);
  const ubicaciones = generados.map((g) => g.enFaja).filter((x) => Number.isFinite(x));
  const libres = ubicaciones.length ? libresEntreSostenes(ubicaciones, largoEje, mitadSosten, mitadPunta) : [];
  const guardarDonde = () => {
    if (texto === null) return;
    if (!texto.trim()) { setTexto(null); setError(null); return; }
    const en = leerUbicaciones(texto);
    if (!en) { setError('Escribí los metros separados por espacio (ej. 0,60 1,20)'); return; }
    const fuera = en.filter((x) => x >= largoEje);
    if (fuera.length) { setError(`La faja mide ${m(largoEje)} m: ${fuera.map(m).join(', ')} queda afuera`); return; }
    setError(null); setTexto(null);
    onCambiar({ en });
  };
  return (
    <div className="sostenes-faja">
      <h4 className="subtitulo-pared">Sostenes verticales debajo</h4>
      <div className="fila-sostenes" role="group" aria-label="Cuántos sostenes debajo de esta faja">
        <button type="button" className="btn-mini" aria-label="Uno menos" disabled={!n && !cantidad} onClick={() => poner((cantidad ?? n) - 1)}>−</button>
        <strong>{valor?.cada ? `cada ${m(valor.cada)} m` : valor?.en ? `${valor.en.length}` : `${cantidad ?? 0}`}</strong>
        <button type="button" className="btn-mini" aria-label="Uno más" onClick={() => poner((cantidad ?? n) + 1)}>+</button>
        <span className="detalle">parejos</span>
        <button type="button" className="btn-mini" onClick={() => onCambiar({ cada: 0.6 })} title="Uno cada 60 cm, repartidos parejo">cada 60 cm</button>
        {valor && <button type="button" className="btn-mini" onClick={() => { setTexto(null); onCambiar(null); }}>Sacar</button>}
      </div>
      {/* v1.120: dónde va cada uno (al eje del sostén), en metros desde una punta. */}
      <label className="donde-sostenes">Dónde (m desde la punta {punta}, al eje)
        <input type="text" inputMode="decimal" placeholder="ej. 0,60 1,20" value={texto ?? (ubicaciones.length ? ubicaciones.map(m).join(' ') : '')}
          onChange={(e) => setTexto(e.target.value)} onBlur={guardarDonde} onKeyDown={(e) => { if (e.key === 'Enter') guardarDonde(); }}
          aria-invalid={Boolean(error)} />
      </label>
      {error && <small className="error" role="alert">{error}</small>}
      {libres.length > 0 && (
        <small className="detalle">
          Libre (cara a cara): {libres.map((l, i) => (
            <span key={i}>{i > 0 ? ' · ' : ''}{i === 0 ? 'punta → 1: ' : i === libres.length - 1 ? `${i} → otra punta: ` : `${i} → ${i + 1}: `}<strong>{m(l)}</strong></span>
          ))} m
        </small>
      )}
      {n > 0 && (
        <small className="detalle">
          {n} de {m(generados[0].largo)} m{generados.some((g) => Math.abs(g.largo - generados[0].largo) > 0.005) ? ' (distintos largos)' : ''}, de la pieza de abajo
          {' '}a esta, cortados contra las dos.{' '}
          {generados.map((g, i) => <button key={g.id} type="button" className="btn-link" onClick={() => onElegir?.(g.id)}>{i + 1}</button>)}
        </small>
      )}
      {omitidos.length > 0 && <small className="aviso">No se puso{omitidos.length > 1 ? 'n' : ''} {omitidos.length}: {[...new Set(omitidos.map((o) => `${o.motivo} (a ${m(o.en)} m)`))].join('; ')}.</small>}
      {!valor && <small className="nota">Van desde la pieza de abajo (otra faja, la solera o el borde del piso) hasta esta.</small>}
    </div>
  );
}
