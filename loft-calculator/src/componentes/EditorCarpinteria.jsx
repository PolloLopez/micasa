// ==========================================================
// EditorCarpinteria (v1.187): la carpintería de una abertura (hojas, paño
// fijo, ciega, vidrio repartido y combinaciones) con su dibujo visto desde
// afuera. Las cuentas, en motor/carpinteria.js.
// ----------------------------------------------------------
// Pedido de Leandro (21/12): "al crearla debo ingresar cantidad de hojas,
// paño fijo, ciega, vidrio repartido (ingresar medidas para el dibujo de la
// misma) y combinaciones".
// ==========================================================

import { TIPOS_BLOQUE, MODELOS, MARCO, completarCarpinteria, armarCarpinteria, describirCarpinteria, resumenCarpinteria, bloque } from '../motor/carpinteria.js';

const coma = (v) => String(Number(v.toFixed(3))).replace('.', ',');
const leer = (t) => { const n = Number(String(t).replace(',', '.')); return Number.isFinite(n) && n >= 0 ? n : null; };

/** El dibujo de la carpintería (vista desde afuera), con los símbolos de cómo abre cada hoja. */
export function DibujoCarpinteria({ carpinteria, ancho, alto, tipoAbertura = 'ventana', alto_px = 160 }) {
  const c = completarCarpinteria(carpinteria, tipoAbertura);
  const { bloques, parantes } = armarCarpinteria(c, ancho, alto);
  const k = alto_px / alto; // px por metro
  const W = ancho * k;
  const H = alto * k;
  const X = (x) => x * k;
  const Y = (y) => H - y * k; // y crece para arriba
  const rect = (x0, y0, x1, y1, props) => <rect x={X(x0)} y={Y(y1)} width={X(x1) - X(x0)} height={Y(y0) - Y(y1)} {...props} />;
  return (
    <svg className="dibujo-carpinteria" viewBox={`-4 -4 ${W + 8} ${H + 8}`} width={W + 8} height={H + 8} role="img"
      aria-label={`Dibujo: ${describirCarpinteria(c, tipoAbertura)}`}>
      {rect(0, 0, ancho, alto, { fill: c.color, stroke: '#111', strokeWidth: 1 })}
      {parantes.map(([x0, y0, x1, y1], i) => <g key={`p${i}`}>{rect(x0, y0, x1, y1, { fill: c.color })}</g>)}
      {bloques.map((b, i) => (
        <g key={i}>
          {b.hojasDibujo.map((h, j) => (
            <g key={j}>
              {rect(h.x0, h.y0, h.x1, h.y1, { fill: c.color, stroke: '#111', strokeWidth: 0.8, opacity: h.adelante ? 1 : 0.85 })}
              {h.vidrios.map(([x0, y0, x1, y1], v) => (
                <g key={v}>{rect(x0, y0, x1, y1, { fill: b.tipo === 'ciega' ? '#a8a29e' : '#bae6fd', stroke: '#0f172a', strokeWidth: 0.5 })}</g>
              ))}
              {/* Cómo abre: corrediza, una flecha; de abrir, el triángulo apunta a las bisagras; tragaluz y banderola, al lado de la bisagra. */}
              {b.tipo === 'corrediza' && (
                <path d={`M ${X(h.x0 + (h.x1 - h.x0) * 0.25)} ${Y((h.y0 + h.y1) / 2)} H ${X(h.x0 + (h.x1 - h.x0) * 0.75)}
                  m -6 -4 l 6 4 l -6 4`} stroke="#0f172a" strokeWidth="1.2" fill="none" transform={j % 2 ? '' : `rotate(180 ${X((h.x0 + h.x1) / 2)} ${Y((h.y0 + h.y1) / 2)})`} />
              )}
              {b.tipo === 'batiente' && (() => {
                const bisagraIzq = b.hojas === 1 ? b.abre === 'izquierda' : j % 2 === 0;
                const xb = bisagraIzq ? h.x0 : h.x1; const xf = bisagraIzq ? h.x1 : h.x0;
                return <path d={`M ${X(xf)} ${Y(h.y0)} L ${X(xb)} ${Y((h.y0 + h.y1) / 2)} L ${X(xf)} ${Y(h.y1)}`} stroke="#0f172a" strokeWidth="1" strokeDasharray="4 3" fill="none" />;
              })()}
              {['proyectante', 'banderola'].includes(b.tipo) && (() => {
                const yb = b.tipo === 'proyectante' ? h.y1 : h.y0; const yf = b.tipo === 'proyectante' ? h.y0 : h.y1;
                return <path d={`M ${X(h.x0)} ${Y(yf)} L ${X((h.x0 + h.x1) / 2)} ${Y(yb)} L ${X(h.x1)} ${Y(yf)}`} stroke="#0f172a" strokeWidth="1" strokeDasharray="4 3" fill="none" />;
              })()}
              {b.tipo === 'fijo' && <text x={X((h.x0 + h.x1) / 2)} y={Y((h.y0 + h.y1) / 2) + 4} textAnchor="middle" fontSize="11" fill="#0f172a">F</text>}
            </g>
          ))}
        </g>
      ))}
    </svg>
  );
}

/**
 * @param abertura    la abertura (usa carpinteria, ancho, alto, tipo)
 * @param onCambiar   (carpinteria) => error | null
 */
export default function EditorCarpinteria({ abertura, onCambiar }) {
  const c = completarCarpinteria(abertura.carpinteria, abertura.tipo);
  const { error } = armarCarpinteria(c, abertura.ancho, abertura.alto);
  const resumen = resumenCarpinteria(c, abertura.ancho, abertura.alto, abertura.tipo);
  const guardar = (filas) => onCambiar({ ...c, filas });
  const cambiarBloque = (i, j, cambios) => guardar(c.filas.map((f, fi) => (fi !== i ? f : { ...f, bloques: f.bloques.map((b, bj) => (bj !== j ? b : bloque({ ...b, ...cambios }))) })));
  const cambiarFila = (i, cambios) => guardar(c.filas.map((f, fi) => (fi !== i ? f : { ...f, ...cambios })));
  return (
    <details className="editor-carpinteria">
      <summary>🪟 Carpintería: <strong>{describirCarpinteria(c, abertura.tipo)}</strong></summary>
      <div className="carpinteria-cuerpo">
        <DibujoCarpinteria carpinteria={c} ancho={abertura.ancho} alto={abertura.alto} tipoAbertura={abertura.tipo} />
        <div className="carpinteria-campos">
          <label>Modelo
            <select value="" onChange={(e) => { const m = MODELOS.find(([id]) => id === e.target.value); if (m) onCambiar({ ...c, filas: m[2].filas }); }}>
              <option value="">Elegí uno para arrancar…</option>
              {MODELOS.map(([id, nombre]) => <option key={id} value={id}>{nombre}</option>)}
            </select>
          </label>
          <label>Color
            <input type="color" value={c.color} onChange={(e) => onCambiar({ ...c, color: e.target.value })} />
          </label>
          {/* Las filas se muestran de arriba hacia abajo (como se ve la ventana). */}
          {[...c.filas.keys()].reverse().map((i) => {
            const f = c.filas[i];
            return (
              <fieldset key={i} className="fila-carpinteria">
                <legend>{c.filas.length === 1 ? 'Bloques' : `Fila ${i + 1}${i === 0 ? ' (abajo)' : i === c.filas.length - 1 ? ' (arriba)' : ''}`}</legend>
                {c.filas.length > 1 && (
                  <label>Alto (m, 0 = reparte)
                    <input type="text" className="campo-corto" defaultValue={coma(f.alto)} key={`a${i}-${f.alto}`}
                      onBlur={(e) => { const v = leer(e.target.value); if (v !== null) cambiarFila(i, { alto: v }); }} /></label>
                )}
                {f.bloques.map((b, j) => (
                  <div key={j} className="bloque-carpinteria">
                    <select value={b.tipo} aria-label={`Tipo del bloque ${j + 1}`} onChange={(e) => cambiarBloque(i, j, { tipo: e.target.value })}>
                      {TIPOS_BLOQUE.map(([t, n]) => <option key={t} value={t}>{n}</option>)}
                    </select>
                    {f.bloques.length > 1 && (
                      <label>ancho <input type="text" className="campo-corto" defaultValue={coma(b.ancho)} key={`w${i}-${j}-${b.ancho}`}
                        onBlur={(e) => { const v = leer(e.target.value); if (v !== null) cambiarBloque(i, j, { ancho: v }); }} /> m</label>
                    )}
                    {['corrediza', 'batiente'].includes(b.tipo) && (
                      <label>hojas <input type="number" min="1" max="6" className="campo-corto" value={b.hojas}
                        onChange={(e) => cambiarBloque(i, j, { hojas: Number(e.target.value) })} /></label>
                    )}
                    {b.tipo === 'batiente' && b.hojas === 1 && (
                      <select value={b.abre} aria-label="Bisagras" onChange={(e) => cambiarBloque(i, j, { abre: e.target.value })}>
                        <option value="izquierda">bisagras a la izquierda</option>
                        <option value="derecha">bisagras a la derecha</option>
                      </select>
                    )}
                    {b.tipo !== 'ciega' && (
                      <label>vidrio repartido <input type="number" min="1" max="12" className="campo-corto" value={b.vidrio.columnas} aria-label="Columnas de vidrio"
                        onChange={(e) => cambiarBloque(i, j, { vidrio: { ...b.vidrio, columnas: Number(e.target.value) } })} /> ×
                        <input type="number" min="1" max="12" className="campo-corto" value={b.vidrio.filas} aria-label="Filas de vidrio"
                          onChange={(e) => cambiarBloque(i, j, { vidrio: { ...b.vidrio, filas: Number(e.target.value) } })} /></label>
                    )}
                    {f.bloques.length > 1 && <button type="button" className="btn-mini" onClick={() => cambiarFila(i, { bloques: f.bloques.filter((_, k) => k !== j) })}>Quitar</button>}
                  </div>
                ))}
                <div className="pie-acciones">
                  <button type="button" className="btn-mini" onClick={() => cambiarFila(i, { bloques: [...f.bloques, { tipo: 'fijo' }] })}>+ Bloque al costado</button>
                  {c.filas.length > 1 && <button type="button" className="btn-mini" onClick={() => guardar(c.filas.filter((_, k) => k !== i))}>Quitar fila</button>}
                </div>
              </fieldset>
            );
          })}
          <button type="button" className="btn-mini" onClick={() => guardar([...c.filas, { alto: 0, bloques: [{ tipo: 'fijo' }] }])}>+ Fila arriba</button>
          {error && <p className="error" role="alert">{error}</p>}
          <small className="nota">{resumen.bloques} bloque{resumen.bloques === 1 ? '' : 's'} · {resumen.hojas} hoja{resumen.hojas === 1 ? '' : 's'} que abren ·
            {' '}{coma(resumen.m2Vidrio)} m² de vidrio (orientativo). Marco de {Math.round(MARCO * 100)} cm. Vista desde afuera; las filas, de abajo hacia arriba.</small>
        </div>
      </div>
    </details>
  );
}
