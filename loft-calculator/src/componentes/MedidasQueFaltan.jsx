// ==========================================================
// MedidasQueFaltan (v1.210): la hoja para llevar a la obra y cargar lo medido
// ----------------------------------------------------------
// Pedido de Leandro (25/12): "decime cómo puedo llevarme todas las medidas que
// realmente me faltan y cargarlas de forma sencilla en la app".
//   1) "⬇ Hoja para la obra": un archivo que se abre en el celular o se
//      imprime, con todo numerado (chapa, techo y piezas sin medida ✓).
//   2) "✍ Cargar lo que mediste": la misma lista, con los mismos números y un
//      lugar para escribir cada medida. Cada una se guarda al escribirla.
// La cuenta de qué falta la hace motor/hojaDeMedidas.js.
// ==========================================================

import { useState } from 'react';
import FichaPlegable from './FichaPlegable.jsx';
import CampoNumero from './CampoNumero.jsx';
import { hojaHTML } from '../motor/hojaDeMedidas.js';
import { NOMBRE_TIPO_PIEZA } from '../motor/estructura.js';

const m = (v) => v.toFixed(2).replace('.', ',');

/** Descarga la hoja como archivo (se abre con el navegador del celular o se imprime). */
function descargar(html, nombre) {
  const url = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = nombre;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function MedidasQueFaltan({ datos, nombreZona, codigo = () => '', piezasPorId, unidad, hoy = '',
  onAltoChapa, onMedidaReal, onMarcar, onAlzarPuntas }) {
  const [cargando, setCargando] = useState(false);
  const { chapa, techo, piezas } = datos;
  const total = chapa.length + techo.length + piezas.length;
  const bajar = () => descargar(hojaHTML(datos, { nombreZona, codigo, fecha: hoy, titulo: 'Medidas que faltan · Pollo Calculator' }),
    `medidas-que-faltan-${hoy || 'obra'}.html`);
  const revisar = (v) => (v >= 0.05 && v <= 15 ? null : 'Entre 0,05 y 15 m');
  return (
    <FichaPlegable clave="armado:medidasQueFaltan" className="rubro medidas-que-faltan" abiertaAlInicio
      encabezado={<><strong>📏 Medidas que faltan</strong> <small>{total} renglones · numerados</small></>}>
      <p className="nota">Llevate la hoja a la obra (en el celular o impresa), medí y anotá al lado de cada número. Después tocá
        <strong> ✍ Cargar lo que mediste</strong> y escribí cada medida en el mismo número: se guarda sola.</p>
      <div className="pie-acciones">
        <button type="button" className="btn-ctrl" onClick={bajar}>⬇ Hoja para la obra</button>
        <button type="button" className={`btn-ctrl${cargando ? ' activo' : ''}`} aria-pressed={cargando} onClick={() => setCargando((v) => !v)}>✍ Cargar lo que mediste</button>
      </div>
      {cargando && (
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
                <CampoNumero etiqueta="medido" unidad={unidad} decimales={3} valor={c.actual?.[0] ?? 0}
                  onCambio={(v) => revisar(v) ?? onAltoChapa(c.lado, v)} />
              )}
            </li>
          ))}
          {techo.length > 0 && <li className="subtitulo-pared">Techo: cara de arriba en cada punta <small>(desde abajo del borde de piso)</small></li>}
          {techo.map((t) => {
            const pieza = piezasPorId.get(t.id);
            return (
              <li key={t.id} className="fila-medida">
                <span className="numero">{t.n}</span> <span>{NOMBRE_TIPO_PIEZA[t.tipo] ?? t.tipo} · {m(t.largo)} m {codigo(t.id) && <small>corte {codigo(t.id)}</small>}</span>
                {pieza && t.puntas.map((p) => (
                  <CampoNumero key={p.punta} etiqueta={`lado ${nombreZona(p.lado)}`} unidad={unidad} decimales={3} valor={p.actual}
                    onCambio={(v) => revisar(v) ?? onAlzarPuntas([{ pieza, [p.punta === 'desde' ? 'subirInicio' : 'subirFin']: Number((v - p.actual).toFixed(4)) }])} />
                ))}
              </li>
            );
          })}
          {piezas.length > 0 && <li className="subtitulo-pared">Piezas puestas sin medida ✓ <small>(el largo de punta a punta)</small></li>}
          {piezas.map((p) => {
            const pieza = piezasPorId.get(p.id);
            return (
              <li key={p.id} className="fila-medida">
                <span className="numero">{p.n}</span> <span>{nombreZona(p.zona)} · {NOMBRE_TIPO_PIEZA[p.tipo] ?? p.tipo} {codigo(p.id) && <small>corte {codigo(p.id)}</small>}</span>
                {pieza && <CampoNumero etiqueta={`app ${m(p.largo)} · medido`} unidad={unidad} decimales={3} valor={p.largo}
                  onCambio={(v) => revisar(v) ?? onMedidaReal(pieza, v)} />}
                <button type="button" className="btn-mini" title="Mide lo mismo que dice la app" onClick={() => onMarcar([p.id], 'verificada', true)}>✓ igual</button>
              </li>
            );
          })}
        </ol>
      )}
    </FichaPlegable>
  );
}
