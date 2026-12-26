// ==========================================================
// MedidasQueFaltan (v1.210; v1.211 la mini app de verificación)
// ----------------------------------------------------------
// Pedidos de Leandro (25/12): "decime cómo puedo llevarme todas las medidas
// que me faltan y cargarlas de forma sencilla"; "decímelas enumeradas, ej.
// 1.5b pared Frente planta baja lado Patio, así con todos los perfiles; si lo
// completo desde el teléfono y vas por orden de paneles y alturas sería más
// fácil"; "sería una app de verificación de medidas sobre la estructura".
//   1) "📱 App para verificar en la obra": baja un .html que se abre en el
//      celular. Todos los perfiles numerados, pared por pared y de abajo hacia
//      arriba, con su código de corte y dónde están. Lo escrito queda guardado
//      en el teléfono; al final genera el archivo de medidas.
//   2) "📥 Cargar el archivo de medidas": todo de una vez (un solo Ctrl+Z).
//   3) "✍ Cargar a mano": la misma lista acá, con los mismos números.
// ==========================================================

import { useState } from 'react';
import FichaPlegable from './FichaPlegable.jsx';
import CampoNumero from './CampoNumero.jsx';
import { hojaHTML } from '../motor/hojaDeMedidas.js';
import { NOMBRE_TIPO_PIEZA } from '../motor/estructura.js';

const m = (v) => v.toFixed(2).replace('.', ',');

/** Baja un archivo (se abre con el navegador del celular). */
function descargar(contenido, nombre, tipo = 'text/html;charset=utf-8') {
  const url = URL.createObjectURL(new Blob([contenido], { type: tipo }));
  const a = document.createElement('a');
  a.href = url;
  a.download = nombre;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function MedidasQueFaltan({ datos, nombreZona, piezasPorId, unidad, hoy = '', proyecto = '',
  onAltoChapa, onMedidaReal, onMarcar, onAlzarPuntas, onCargarArchivo }) {
  const [cargando, setCargando] = useState(false);
  const [soloFaltan, setSoloFaltan] = useState(true);
  const [resultado, setResultado] = useState(null);
  const { chapa, piezas } = datos;
  const faltan = piezas.filter((p) => !p.verificada).length;
  const bajar = () => descargar(hojaHTML(datos, { nombreZona, fecha: hoy, proyecto, titulo: 'Verificar medidas · Pollo Calculator' }),
    `verificar-medidas-${hoy || 'obra'}.html`);
  const leerArchivo = async (archivo) => {
    if (!archivo) return;
    try {
      const r = onCargarArchivo(JSON.parse(await archivo.text()));
      setResultado(r.error ? { error: r.error } : r.resumen);
    } catch {
      setResultado({ error: 'No se pudo leer el archivo (¿es el que guardó la app del celular?)' });
    }
  };
  const revisar = (v) => (v >= 0.05 && v <= 15 ? null : 'Entre 0,05 y 15 m');
  const visibles = soloFaltan ? piezas.filter((p) => !p.verificada) : piezas;
  const grupoDe = (p) => `${nombreZona(p.zona)}${p.planta && p.zona !== 'techo' ? (p.planta === 'las dos' ? ' · de piso a techo' : ` · planta ${p.planta}`) : ''}`;
  return (
    <FichaPlegable clave="armado:medidasQueFaltan" className="rubro medidas-que-faltan" abiertaAlInicio
      encabezado={<><strong>📏 Verificar medidas en la obra</strong> <small>{piezas.length} perfiles numerados · {faltan} sin medida ✓</small></>}>
      <p className="nota">1) Bajá la app del celular y abrila en el teléfono. 2) Recorré pared por pared, de abajo hacia arriba y
        de izquierda a derecha (mirando la pared desde afuera): cada perfil dice su código, qué es y dónde está. 3) Al terminar,
        en el celular: <strong>📤 Guardar el archivo de medidas</strong>. 4) Acá: <strong>📥 Cargar el archivo</strong> (todo de una vez).</p>
      <div className="pie-acciones">
        <button type="button" className="btn-ctrl" onClick={bajar}>📱 App para verificar en la obra</button>
        <label className="btn-ctrl cargar-archivo">📥 Cargar el archivo de medidas
          <input type="file" accept=".json,application/json" hidden onChange={(e) => { leerArchivo(e.target.files?.[0]); e.target.value = ''; }} /></label>
        <button type="button" className={`btn-mini${cargando ? ' activo' : ''}`} aria-pressed={cargando} onClick={() => setCargando((v) => !v)}>✍ Cargar a mano</button>
      </div>
      {resultado && (resultado.error ? <p className="aviso">⚠ {resultado.error}</p>
        : <p className="aviso ok" role="status">✓ Cargado: {resultado.largos} largos distintos a la app, {resultado.iguales} iguales, {resultado.alturas} alturas del
          techo, {resultado.chapas} chapas{resultado.correas ? ` y ${resultado.correas} distancias de correas` : ''}{resultado.noEstan ? ` · ${resultado.noEstan} piezas que ya no están (no se cargaron)` : ''}. Ctrl+Z lo vuelve.</p>)}
      {cargando && (<>
        <label className="casilla-opcional"><input type="checkbox" checked={soloFaltan} onChange={(e) => setSoloFaltan(e.target.checked)} /> solo las que faltan</label>
        <ol className="lista-cargar-medidas">
          <li className="subtitulo-pared">Chapa de cada pared <small>(de abajo del borde de piso a arriba de la última pieza del techo)</small></li>
          {chapa.map((c) => (
            <li key={`chapa-${c.lado}`} className="fila-medida">
              <span className="numero">{c.n}</span> <span>{nombreZona(c.lado)}</span>
              {c.puntas === 2 ? (<>
                <CampoNumero etiqueta="izquierda" unidad={unidad} decimales={3} valor={c.actual?.[0] ?? 0}
                  onCambio={(v) => revisar(v) ?? onAltoChapa(c.lado, [v, c.actual?.[1] ?? v])} />
                <CampoNumero etiqueta="derecha" unidad={unidad} decimales={3} valor={c.actual?.[1] ?? 0}
                  onCambio={(v) => revisar(v) ?? onAltoChapa(c.lado, [c.actual?.[0] ?? v, v])} />
              </>) : (
                <CampoNumero etiqueta="medido" unidad={unidad} decimales={3} valor={c.actual?.[0] ?? 0} onCambio={(v) => revisar(v) ?? onAltoChapa(c.lado, v)} />
              )}
            </li>
          ))}
          {visibles.map((p, i) => {
            const pieza = piezasPorId.get(p.id);
            const grupo = grupoDe(p);
            const titulo = i === 0 || grupoDe(visibles[i - 1]) !== grupo ? <li className="subtitulo-pared" key={`t-${grupo}`}>{grupo}</li> : null;
            return [titulo, (
              <li key={p.id} className="fila-medida">
                <span className="numero">{p.n}</span>
                <span className="que-pieza"><strong>{p.codigo || '—'}</strong> {NOMBRE_TIPO_PIEZA[p.tipo] ?? p.tipo} · {m(p.ladoLargo ?? p.largo)} m{p.ladoLargo ? ' (lado largo)' : ''}
                  {p.verificada && <small> · ✓ ya medida</small>}<br /><small>{p.donde}</small></span>
                {pieza && (p.ladoLargo
                  // v1.212: las diagonales, por el lado más largo (se guarda al eje: lo medido menos lo que sobra).
                  ? <CampoNumero etiqueta="lado más largo" unidad={unidad} decimales={3} valor={(p.medidaReal ?? p.largo) + p.sobra}
                    onCambio={(v) => revisar(v) ?? onMedidaReal(pieza, Number((v - p.sobra).toFixed(3)))} />
                  : <CampoNumero etiqueta="largo medido" unidad={unidad} decimales={3} valor={p.medidaReal ?? p.largo}
                    onCambio={(v) => revisar(v) ?? onMedidaReal(pieza, v)} />)}
                {pieza && (p.puntas ?? []).map((q) => (
                  <CampoNumero key={q.punta} etiqueta={`arriba, lado ${nombreZona(q.lado)}`} unidad={unidad} decimales={3} valor={q.actual}
                    onCambio={(v) => revisar(v) ?? onAlzarPuntas([{ pieza, [q.punta === 'desde' ? 'subirInicio' : 'subirFin']: Number((v - q.actual).toFixed(4)) }])} />
                ))}
                {!p.verificada && <button type="button" className="btn-mini" title="Mide lo mismo que dice la app" onClick={() => onMarcar([p.id], 'verificada', true)}>✓ igual</button>}
              </li>
            )];
          })}
        </ol>
      </>)}
    </FichaPlegable>
  );
}
