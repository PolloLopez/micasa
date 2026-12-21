// ==========================================================
// VigasExtraDelTecho (v1.186.3)
// ----------------------------------------------------------
// Pedido de Leandro (21/12): "tengo que agregar 3 vigas de techo hechas con dos
// perfiles C 80x40x1.6 enfrentados, que quedan a 1,38 m de las otras".
// Vigas además de las de la separación: dónde va cada una (m sobre la pared
// baja desde la esquina de la pared de inicio), si son de dos perfiles C
// enfrentados (cajón: se cortan y compran como dos barras) y su perfil.
// "Proponer" las pone cada X m desde una viga que ya está, hacia los dos lados.
// ==========================================================

import { useState } from 'react';
import { proponerVigas } from '../motor/vigasExtra.js';

const coma = (v) => v.toFixed(2).replace('.', ',');
const aTexto = (lista) => lista.map(coma).join('; ');

/** "1,66; 3.04 5,80" → [1.66, 3.04, 5.8] o { error }. */
function leer(texto) {
  const partes = texto.split(/[;\s]+/).map((t) => t.trim()).filter(Boolean);
  const numeros = partes.map((t) => Number(t.replace(',', '.')));
  if (numeros.some((n) => !Number.isFinite(n) || n <= 0 || n >= 30)) return { error: 'Escribí metros separados con ";" (ej. 1,66; 3,04)' };
  return { lista: [...new Set(numeros)].sort((a, b) => a - b) };
}

/**
 * @param config      params.vigasTechoExtra { en, doble, perfil }
 * @param hoy         dónde están hoy las vigas y bordes del techo (m desde la esquina de inicio): [{ d, borde }]
 * @param largo       el largo del lado bajo (m)
 * @param inicio      nombre de la pared de la esquina de inicio (desde donde se mide)
 * @param perfiles    [{ id, nombre }] de la lista de perfiles
 * @param onCambiar   (config) => error | null
 */
export default function VigasExtraDelTecho({ config = {}, hoy = [], largo = 0, inicio = '', perfiles = [], onCambiar }) {
  const en = config.en ?? [];
  // Lo que se está escribiendo vale mientras la lista guardada no cambie; si cambia desde afuera (Proponer, Ctrl+Z,
  // abrir otro proyecto), el campo muestra la guardada.
  const clave = en.join(';');
  const [borrador, setBorrador] = useState(null);
  const texto = borrador?.clave === clave ? borrador.texto : aTexto(en);
  const setTexto = (t) => setBorrador({ clave, texto: t });
  const [error, setError] = useState(null);
  const [paso, setPaso] = useState('1,38');
  const delMedio = hoy.filter((v) => !v.borde);
  const [referencia, setReferencia] = useState(delMedio[0]?.d ?? 0);
  const guardar = (lista) => {
    const fuera = lista.filter((d) => d >= largo);
    if (fuera.length) { setError(`Pasa la otra punta (${coma(largo)} m): ${aTexto(fuera)}`); return; }
    setError(onCambiar({ ...config, en: lista }) ?? null);
    setBorrador(null);
  };
  // Todas juntas (las de hoy y las extra), para ver la distancia de eje a eje entre seguidas.
  const todas = [...hoy.map((v) => v.d), ...en].sort((a, b) => a - b);
  const distancias = todas.slice(1).map((d, i) => d - todas[i]);
  return (
    <div className="vigas-extra">
      <h4 className="subtitulo-pared">Vigas extra</h4>
      <p className="nota">Hoy, en metros desde la esquina de {inicio} (sobre la pared baja): {hoy.map((v) => `${coma(v.d)}${v.borde ? ' (borde)' : ''}`).join(' · ')}.</p>
      <div className="grid-params">
        <label>Dónde van (m desde {inicio}, separadas con ";")
          <input type="text" value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="ej. 1,66; 3,04; 5,80"
            onBlur={() => { const r = leer(texto); if (r.error) setError(r.error); else guardar(r.lista); }} />
        </label>
        <label className="check">
          <input type="checkbox" checked={config.doble === true} onChange={(e) => setError(onCambiar({ ...config, doble: e.target.checked }) ?? null)} />
          {' '}Cada una con dos perfiles C enfrentados (cajón)
        </label>
        <label>Perfil
          <select value={config.perfil ?? ''} onChange={(e) => setError(onCambiar({ ...config, perfil: e.target.value }) ?? null)}>
            <option value="">El de las vigas de techo</option>
            {perfiles.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
          </select>
        </label>
      </div>
      {delMedio.length > 0 && (
        <p className="nota">Proponer cada{' '}
          <input type="text" className="campo-corto" value={paso} onChange={(e) => setPaso(e.target.value)} aria-label="Separación" /> m desde la viga de
          {' '}<select value={referencia} onChange={(e) => setReferencia(Number(e.target.value))} aria-label="Viga de referencia">
            {delMedio.map((v) => <option key={v.d} value={v.d}>{coma(v.d)} m</option>)}</select>
          {' '}(para los dos lados, sin pisar los bordes){' '}
          <button type="button" className="btn-mini" onClick={() => guardar(proponerVigas(referencia, Number(paso.replace(',', '.')), largo))}>Proponer</button></p>
      )}
      {error && <p className="error" role="alert">{error}</p>}
      {en.length > 0 && (
        <p className="nota" role="status">{en.length} viga{en.length === 1 ? '' : 's'} extra{config.doble ? ` de dos C enfrentados (${en.length * 2} barras cortadas)` : ''}.
          {' '}De eje a eje quedan: {distancias.map(coma).join(' · ')} m.</p>
      )}
    </div>
  );
}
