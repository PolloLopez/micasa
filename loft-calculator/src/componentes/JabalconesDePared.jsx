// ==========================================================
// JabalconesDePared (v1.103): en qué columnas de la pared van jabalcones
// ----------------------------------------------------------
// Pedido de Leandro (28/11): "en las esquinas estoy poniendo un 80×80 que
// mide 1,20, llega a 91 cm de altura y queda a 70 y pico en el piso". Eligió
// marcar cada columna, abajo (columna → piso) y/o arriba (columna → viga), y
// hacia qué lado. Una fila por columna con 4 casillas: ← y → (vista desde
// afuera: ← hacia la izquierda) abajo y arriba. Las piezas: motor/jabalcones.js.
// ==========================================================

import { alternarJabalcon, claveJabalcon } from '../motor/jabalcones.js';

const m = (n) => n.toFixed(2).replace('.', ',');
const CASILLAS = [['abajo', 'p1', 'Abajo ←'], ['abajo', 'p2', 'Abajo →'], ['arriba', 'p1', 'Arriba ←'], ['arriba', 'p2', 'Arriba →']];

/**
 * @param columnas  distancias de sus columnas desde la izquierda (vista desde afuera), en m
 * @param lista     los jabalcones guardados de la pared
 * @param largo     el largo de la pared (los que se salen no se pueden marcar)
 * @param horizontal cuánto se aleja el jabalcón de la columna (m)
 * @param onCambiar (listaNueva) => void
 */
export default function JabalconesDePared({ nombre, columnas, lista = [], largo, horizontal, onCambiar }) {
  const marcados = new Set(lista.map(claveJabalcon));
  const cabe = (d, hacia) => (hacia === 'p1' ? d - horizontal >= -1e-6 : d + horizontal <= largo + 1e-6);
  // Atajo: en las dos esquinas, abajo y hacia adentro de la pared.
  const enEsquinas = () => onCambiar([...lista.filter((j) => !(j.donde === 'abajo' && (j.columna === 0 || j.columna === columnas.length - 1))),
    { columna: 0, donde: 'abajo', hacia: 'p2' }, { columna: columnas.length - 1, donde: 'abajo', hacia: 'p1' }]);
  return (
    <details className="jabalcones-pared" open={lista.length > 0 || undefined}>
      <summary>Jabalcones {lista.length ? <small>({lista.length})</small> : <small>(ninguno)</small>}</summary>
      {/* Una fila por columna; las 4 casillas se acomodan solas (la ficha de la pared es angosta). */}
      <div className="filas-jabalcones">
        {columnas.map((d, i) => (
          <div key={i} className="fila-jabalcon">
            <span className="columna-jabalcon">{i + 1}ª columna <small>a {m(d)} m</small></span>
            {CASILLAS.map(([donde, hacia, t]) => {
              const j = { columna: i, donde, hacia };
              const marcado = marcados.has(claveJabalcon(j));
              const puede = cabe(d, hacia);
              return (
                <label key={t} className={`casilla-jabalcon${marcado ? ' marcada' : ''}`} title={puede ? '' : 'Se saldría de la pared'}>
                  <input type="checkbox" checked={marcado} disabled={!puede && !marcado}
                    aria-label={`${nombre}: jabalcón ${donde} en la columna ${i + 1}, hacia la ${hacia === 'p1' ? 'izquierda' : 'derecha'}`}
                    onChange={(e) => onCambiar(alternarJabalcon(lista, j, e.target.checked))} />
                  {t}
                </label>
              );
            })}
          </div>
        ))}
      </div>
      <div className="pie-acciones no-print">
        {columnas.length > 1 && <button type="button" className="btn-mini" onClick={enEsquinas}>En las 2 esquinas, abajo</button>}
        {lista.length > 0 && <button type="button" className="btn-mini" onClick={() => onCambiar([])}>Sacar todos</button>}
      </div>
      <small className="nota">← y → vistas desde afuera. Las medidas (alto en la columna y cuánto se aleja) son de toda la obra:
        Paredes → "¿Qué tan firme queda?".</small>
    </details>
  );
}
