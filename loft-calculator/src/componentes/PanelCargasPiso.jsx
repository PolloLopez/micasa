// ==========================================================
// PanelCargasPiso (v1.125): lo pesado sobre los pisos y sus refuerzos
// ----------------------------------------------------------
// Pedido de Leandro (6/12): "necesito saber los refuerzos a poner en las
// distintas partes del piso donde va a haber más peso (heladera, copero,
// lavarropas), segundo piso cama". Primero cómo queda el piso con el uso
// normal de una casa; después cada cosa pesada: cuántos kilos, qué tirantes
// la llevan, cuánto los usa y qué refuerzo la deja bien. Ver
// motor/cargasDelPiso.js para cómo se cuenta.
// ==========================================================

const SEMAFORO = { bien: '🟢', justo: '🟡', reforzar: '🔴', sinDatos: '⚪' };
import { metros2 as m2 } from '../motor/formato.js'; // v1.184.3: formatos de un solo lugar
const TEXTO = { bien: 'bien', justo: 'justo', reforzar: 'reforzar', sinDatos: 'sin tirantes debajo' };
const NIVEL = { piso: 'Planta baja', piso2: 'Planta alta' };
const n0 = (n) => Math.round(n).toLocaleString('es-AR');
const mm = (n) => `${n < 10 ? n.toFixed(1).replace('.', ',') : Math.round(n)} mm`;
const estado = (uso) => (uso <= 80 ? 'bien' : uso <= 100 ? 'justo' : 'reforzar');

/**
 * @param cargas  cargasDelPiso(…): { cosas, base }
 * @param onVerPiezas (ids, nombre) => void   pintar los tirantes en el 3D
 */
export default function PanelCargasPiso({ cargas, onVerPiezas = null }) {
  if (!cargas) return null;
  const { cosas, base } = cargas;
  return (
    <div className="cargas-piso">
      <h3 className="subtitulo">Peso sobre los pisos y refuerzos</h3>
      <p className="nota">Uso = cuánto se usa el tirante que peor queda (lo peor entre lo que se dobla y lo que baja en el medio).
        100 % = justo en el límite. Orientativo: no reemplaza el cálculo de un ingeniero.</p>
      {['piso', 'piso2'].filter((n) => base[n]).map((n) => {
        const b = base[n];
        const e = estado(b.uso);
        return (
          <p key={n} className={e === 'reforzar' ? 'aviso' : ''}>
            <strong>{NIVEL[n]}, vacío y con el uso normal de una casa</strong> (200 kg/m²): {SEMAFORO[e]} <strong>{b.uso} %</strong>
            {' '}— el tirante de {m2(b.luz)} m de apoyo a apoyo (cada {m2(b.separacion)} m) bajaría {mm(b.flecha)} en el medio
            (lo tolerable es {mm(b.limiteFlecha)}).
            {e === 'reforzar' && <> Con un apoyo en el medio de los tirantes (una viga debajo, de lado a lado) quedaría al <strong>{b.conApoyo} %</strong>.</>}
            {onVerPiezas && <> <button type="button" className="btn-mini" onClick={() => onVerPiezas(b.ids, 'Tirante que peor queda')}>ver</button></>}
          </p>
        );
      })}
      {cosas.length === 0 ? <p className="vacio">No hay muebles pesados cargados (heladera, copero, lavarropas, camas…).</p> : (
        <ul className="lista-cargas">
          {cosas.map((c) => (
            <li key={c.id}>
              <strong>{c.nombre}</strong> <small>{NIVEL[c.nivel]}</small> · {n0(c.kg)} kg{c.propio ? '' : ' (estimado: cambialo en su ficha)'}
              {c.area > 0 && <small> · {n0(c.presion)} kg/m²</small>}
              {c.uso === null ? <> · {SEMAFORO.sinDatos} {TEXTO.sinDatos}</> : (<>
                {' '}→ lo llevan {c.cuantos} tirante{c.cuantos > 1 ? 's' : ''} ({n0(c.porTirante)} kg cada uno): {SEMAFORO[c.estado]}{' '}
                <strong>{TEXTO[c.estado]}</strong> <small>({c.uso} %, bajan {mm(c.flecha)})</small>
                {onVerPiezas && <> <button type="button" className="btn-mini" onClick={() => onVerPiezas(c.tirantes, `Debajo de: ${c.nombre}`)}>ver</button></>}
                {c.opciones.length > 0 && (
                  <ul>
                    {c.opciones.map((o) => (
                      <li key={o.clave}>{o.texto} → {SEMAFORO[estado(o.uso)]} {o.uso} %</li>
                    ))}
                  </ul>
                )}
              </>)}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
