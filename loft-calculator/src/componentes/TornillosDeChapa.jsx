// ==========================================================
// TornillosDeChapa (v1.186.2): cuántos tornillos lleva la chapa contados
// por fila (una por perfil que cruza) y la distancia entre apoyos.
// Las cuentas, en motor/tornillosDeChapa.js.
// ----------------------------------------------------------
// Pedido de Leandro (21/12): "¿los tornillos los está calculando poniendo una
// fila por perfil / caño estructural? Distancia mínima y máxima entre 1 m y
// 1,25 m".
// ==========================================================

import { SEPARACION_APOYOS } from '../motor/tornillosDeChapa.js';

const m2d = (v) => v.toFixed(2).replace('.', ',');

/**
 * @param resultado      estructura.tornillosChapa
 * @param nombrePared    (lado) => nombre
 * @param tornilleria    el accesorio "Tornillería" del catálogo (o null)
 * @param onUsarConteo   () => void: la Tornillería pasa a contarse con esto (cajas de 100)
 */
export default function TornillosDeChapa({ resultado, nombrePared = (l) => l, tornilleria = null, onUsarConteo = null }) {
  if (!resultado) return null;
  const { paredes, techo, total, porMetro, lejos, cerca } = resultado;
  const tramo = (t, i) => (
    <li key={i} className={t.estado === 'lejos' ? 'error' : t.estado === 'cerca' ? 'detalle' : ''}>
      de {m2d(t.desde)} a {m2d(t.hasta)} m: <strong>{m2d(t.distancia)} m</strong>
      {t.estado === 'lejos' ? ' ✗ más de 1,25: falta un perfil en el medio' : t.estado === 'cerca' ? ' · menos de 1 m' : ' ✓'}
    </li>
  );
  const yaCuenta = tornilleria?.modo === 'estimado' && tornilleria?.base === 'tornillosChapa';
  return (
    <div className="tornillos-chapa">
      <p className="nota">Una fila de tornillos en cada perfil acostado que cruza la chapa (bordes de piso, fajas, soleras, dinteles, alféizares y,
        arriba, el borde del techo; en el techo, las correas y los bordes), a <strong>{String(porMetro).replace('.', ',')} por metro</strong> (se cambia en
        Paredes → firmeza → Paneles atornillados). Entre apoyos: de {m2d(SEPARACION_APOYOS.min)} a {m2d(SEPARACION_APOYOS.max)} m.</p>
      <p role="status"><strong>{total} tornillos</strong> en total
        {lejos > 0 && <span className="error"> · ⚠ {lejos} tramo{lejos === 1 ? '' : 's'} con más de 1,25 m sin apoyo</span>}
        {cerca > 0 && <span className="detalle"> · {cerca} con menos de 1 m</span>}.</p>
      {onUsarConteo && !yaCuenta && (
        <p className="nota">La Tornillería del presupuesto se estima por m² de panel{tornilleria?.base === 'm2Paneles' ? ' (6 por m²)' : ''}.{' '}
          <button type="button" className="btn-mini" onClick={onUsarConteo}>Calcularla con este conteo (cajas de 100)</button></p>
      )}
      {yaCuenta && <p className="nota ok">✓ La Tornillería del presupuesto sale de este conteo.</p>}
      {paredes.map((p) => (
        <details key={p.lado} open={p.tramos.some((t) => t.estado === 'lejos')}>
          <summary>{nombrePared(p.lado)}: {p.filas} filas · {p.tornillos} tornillos
            {p.tramos.some((t) => t.estado === 'lejos') && <span className="error"> · ⚠ falta apoyo</span>}</summary>
          <small className="nota">Alturas desde la base de la pared (eje del borde de piso):</small>
          <ul className="tramos-apoyo">{p.tramos.map(tramo)}</ul>
        </details>
      ))}
      {techo && (
        <details open={techo.tramos.some((t) => t.estado === 'lejos')}>
          <summary>Techo: {techo.filas} filas · {techo.tornillos} tornillos
            {techo.tramos.some((t) => t.estado === 'lejos') && <span className="error"> · ⚠ falta apoyo</span>}</summary>
          <small className="nota">Entre correas, sobre la pendiente (de eje a eje):</small>
          <ul className="tramos-apoyo">{techo.tramos.map((t, i) => (
            <li key={i} className={t.estado === 'lejos' ? 'error' : t.estado === 'cerca' ? 'detalle' : ''}>
              <strong>{m2d(t.distancia)} m</strong>{t.estado === 'lejos' ? ' ✗ más de 1,25: falta una correa' : t.estado === 'cerca' ? ' · menos de 1 m' : ' ✓'}</li>
          ))}</ul>
        </details>
      )}
    </div>
  );
}
