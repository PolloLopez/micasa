// ==========================================================
// DespieceOsb (v1.105): cómo se colocan las placas de OSB del piso
// ----------------------------------------------------------
// Pedido de Leandro (29/11): "faltan las placas de OSB del piso, para armar
// el esquema de cómo se instalan y pedirlas cortadas a la maderera".
// Por cada piso con OSB: el dibujo (los tirantes en gris, cada placa con su
// número: enteras en verde, cortadas en amarillo, a recortar en obra por la
// escalera en naranja), la lista de cortes y el pedido para copiar. La
// cuenta está en motor/despieceOsb.js.
// ==========================================================

import BotonCopiar from './BotonCopiar.jsx';
import { useRotulo } from './Rotulo.jsx'; // v1.162
import ParteDesplegable from './ParteDesplegable.jsx'; // v1.162
import { textoPedidoOsb } from '../motor/despieceOsb.js';

const LUZ_SIN_TIRANTE = 0.8; // m: más que esto entre dos tirantes es raro en un piso (los de la obra van cada 0,6)

const m = (n) => n.toFixed(2).replace('.', ',');

function DibujoOsb({ d }) {
  const margen = 0.35;
  const texto = Math.max(0.12, Math.min(d.largoA, d.largoB) / 22);
  const { marcar, barra } = useRotulo(); // v1.162: cada placa, su número y medidas
  return (
    <>
    <svg className="dibujo-plano dibujo-osb" viewBox={`${-margen} ${-margen} ${d.largoA + 2 * margen} ${d.largoB + 2 * margen}`}
      role="img" aria-label="Placas de OSB del piso, vistas desde arriba">
      {d.placas.map((p) => (
        <g key={p.n} {...marcar(`Placa ${p.n} · ${m(p.largo)} × ${m(p.ancho)} m${p.entera ? ' (entera)' : ' (pedirla cortada así)'}${p.recorte ? ' · recortar en obra (hueco de la escalera)' : ''}`,
          `placa-osb${p.entera ? ' entera' : ''}${p.recorte ? ' recorte' : ''}`)}>
          <rect x={p.a0} y={p.b0} width={p.a1 - p.a0} height={p.b1 - p.b0} />
          <text x={(p.a0 + p.a1) / 2} y={(p.b0 + p.b1) / 2} fontSize={texto} textAnchor="middle" dominantBaseline="middle">{p.n}</text>
          {!p.entera && (
            <text x={(p.a0 + p.a1) / 2} y={(p.b0 + p.b1) / 2 + texto * 1.1} fontSize={texto * 0.7} textAnchor="middle" dominantBaseline="middle">
              {m(p.largo)}×{m(p.ancho)}
            </text>
          )}
        </g>
      ))}
      {/* Los tirantes (y los bordes): donde tiene que caer cada junta. */}
      {d.apoyos.map((a) => <line key={a} className="tirante-osb" x1={a} y1={-0.08} x2={a} y2={d.largoB + 0.08} />)}
      <text x={d.largoA / 2} y={d.largoB + margen * 0.75} fontSize={texto} textAnchor="middle">{m(d.largoA)} m (las placas cruzan los tirantes)</text>
    </svg>
    {barra}
    </>
  );
}

/** @param despieces despiecesDeLaObra(estructura) */
export default function DespieceOsb({ despieces, nombreProyecto = '' }) {
  if (!despieces?.length) return null;
  return (
    <section className="card plano despiece-osb">
      <h3 className="subtitulo">Placas del piso{despieces.some((x) => x.material === 'fenolico') ? ' (fenólico' + (despieces.some((x) => x.material === 'osb') ? ' y OSB)' : ')') : ' (OSB)'}: cómo se colocan y qué pedir cortado</h3>
      <p className="nota">Visto desde arriba. Cada placa cruza los tirantes (líneas grises) y sus puntas caen sobre un tirante; las filas van
        trabadas (una sí y otra no arranca con media placa). <span className="muestra-osb entera" /> entera ·
        <span className="muestra-osb" /> cortada (pedirla así) · <span className="muestra-osb recorte" /> recortar en obra (hueco de la escalera).
        Las juntas largas: sobre una transversal o machihembradas.</p>
      {despieces.map(({ clave, nombre, d }) => (
        <div key={clave} className="osb-nivel">
          <h4 className="subtitulo-pared">{nombre} · {m(d.largoA)} × {m(d.largoB)} m · {d.compradas} placas ({d.enteras} enteras)</h4>
          {/* v1.202: tramos largos sin tirante: casi siempre son tirantes que se sacaron en la app pero están en la obra. */}
          {d.luzMaxima > LUZ_SIN_TIRANTE && <p className="falta">⚠ Hay {d.luzMaxima.toFixed(2).replace('.', ',')} m entre dos tirantes: si en la obra hay
            tirantes ahí, están sacados (o sin dibujar) en la app y las placas salen mal. Revisalos en el 3D (Piezas a mano → sacadas).</p>}
          {d.sinApoyo > 0 && <p className="falta">⚠ {d.sinApoyo} junta{d.sinApoyo > 1 ? 's' : ''} sin tirante abajo (hay más de 2,44 m entre tirantes): agregá un tirante o una transversal ahí.</p>}
          <ParteDesplegable clave={`osb:${clave}:dibujo`} titulo="Dibujo de las placas"><DibujoOsb d={d} /></ParteDesplegable>
          <ParteDesplegable clave={`osb:${clave}:cortes`} titulo={`Qué pedir (${d.cortes.length} medida${d.cortes.length === 1 ? '' : 's'})`}>
          <div className="table-wrap">
            <table className="tabla-plano">
              <thead><tr><th>Medida (largo × ancho)</th><th className="num">Cantidad</th><th>Placas n.º</th></tr></thead>
              <tbody>
                {d.cortes.map((c) => (
                  <tr key={`${c.largo}x${c.ancho}`}>
                    <td>{m(c.largo)} × {m(c.ancho)} m{c.entera ? ' (entera)' : ''}</td>
                    <td className="num">{c.cantidad}</td>
                    <td><small>{d.placas.filter((p) => p.largo === c.largo && p.ancho === c.ancho).map((p) => p.n).join(', ')}</small></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </ParteDesplegable>
        </div>
      ))}
      <BotonCopiar etiqueta="Copiar el pedido para la maderera" ayuda="Las placas enteras y los cortes, en texto (WhatsApp o mail)"
        texto={textoPedidoOsb(despieces, nombreProyecto)} />
    </section>
  );
}
