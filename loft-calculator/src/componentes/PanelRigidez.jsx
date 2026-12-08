// ==========================================================
// PanelRigidez (v1.103): ¿qué tan firme queda la estructura? (orientativo)
// ----------------------------------------------------------
// Pedido de Leandro (28/11): "el sistema debe decir qué tan rígida está
// quedando la estructura y cuán firme va a quedar". Eligió un semáforo por
// pared y el total de la obra en las dos direcciones del viento. Cuenta las
// columnas, las cruces y los jabalcones (no los paneles). La cuenta y sus
// límites están explicados en motor/rigidez.js.
// ==========================================================

import CampoNumero from './CampoNumero.jsx';
import NotaPlegable from './NotaPlegable.jsx';
import { LIMITES_JABALCON, medidasJabalcon, largoJabalcon } from '../motor/jabalcones.js';

const SEMAFORO = { firme: ['🟢', 'Firme'], aceptable: ['🟡', 'Aceptable'], floja: ['🔴', 'Floja'] };
const mm = (n) => (Number.isFinite(n) ? `${n < 10 ? n.toFixed(1).replace('.', ',') : Math.round(n)} mm` : 'sin nada que la sostenga');
const NOMBRE_DIRECCION = { frente: 'Viento contra el frente (lo toman los costados)', costado: 'Viento contra un costado (lo toman frente y fondo)' };

/** Qué traba la pared, en palabras. */
function queLaTraba(p) {
  const partes = [`${p.columnas} columna${p.columnas === 1 ? '' : 's'}${p.conJabalcon ? ` (${p.conJabalcon} con jabalcón)` : ''}`];
  if (p.riostras) partes.push(`${p.riostras} diagonales (cruces o largas)`);
  // v1.121: las que cruzan una ventana o puerta quedan cortadas por el marco: no traban.
  if (p.cortadas?.length) partes.push(`⚠ ${p.cortadas.length} diagonal${p.cortadas.length > 1 ? 'es cortadas' : ' cortada'} por una abertura (no cuenta${p.cortadas.length > 1 ? 'n' : ''})`);
  return partes.join(' · ');
}

function Estado({ estado }) {
  const [icono, texto] = SEMAFORO[estado];
  return <span className={`estado-rigidez estado-${estado}`}>{icono} {texto}</span>;
}

/**
 * @param rigidez   rigidezDeLaObra(…) o null
 * @param nombreDe  (lado) => nombre de la pared
 */
export default function PanelRigidez({ rigidez, params, nombreDe, cambiar }) {
  if (!rigidez) return null;
  const medidas = medidasJabalcon(params.jabalcon);
  const conLimites = (campo) => (v) => {
    const { min, max } = LIMITES_JABALCON[campo];
    if (v < min || v > max) return `Entre ${min} y ${max} m`.replace('.', ',');
    cambiar(`jabalcon.${campo}`)(v);
    return null;
  };
  return (
    <details className="panel-rigidez" open>
      <summary><strong>¿Qué tan firme queda?</strong> <small>· orientativo, con viento fuerte</small></summary>
      <div className="direcciones-rigidez">
        {rigidez.direcciones.map((d) => (
          <div key={d.clave} className={`dato-rigidez estado-${d.estado}`}>
            <small>{NOMBRE_DIRECCION[d.clave]}</small>
            <strong><Estado estado={d.estado} /> · se mueve {mm(d.desplazamiento)}</strong>
            <span className="nota-dato">arriba, con las dos paredes juntas (límite {mm((d.alto * 1000) / 300)})</span>
          </div>
        ))}
      </div>
      <div className="table-wrap">
        <table className="tabla-plano tabla-segmentos tabla-rigidez">
          <thead><tr><th>Pared</th><th>Qué la traba</th><th className="num">Se mueve arriba</th><th>Estado</th><th className="num">Con jabalcones en todas</th></tr></thead>
          <tbody>
            {rigidez.paredes.map((p) => (
              <tr key={p.lado}>
                <td data-etiqueta="Pared"><strong>{nombreDe(p.lado)}</strong></td>
                <td data-etiqueta="Qué la traba">{queLaTraba(p)}{p.sinDatos.length ? <small className="falta"> · sin medidas: {p.sinDatos.join(', ')} (no cuenta)</small> : null}</td>
                <td className="num" data-etiqueta="Se mueve arriba">{mm(p.desplazamiento)}<br /><small>límite {mm(p.limite)}</small></td>
                <td data-etiqueta="Estado"><Estado estado={p.estado} /></td>
                <td className="num" data-etiqueta="Con jabalcones en todas">{p.estado === 'firme' ? '—' : <>{mm(p.desplazamientoConJabalcones)} <Estado estado={p.estadoConJabalcones} /></>}</td>
              </tr>
            ))}
            {/* v1.135: las paredes de adentro con jabalcones o diagonales (el baño): suman a las de afuera de su dirección. */}
            {(rigidez.interiores ?? []).map((p) => (
              <tr key={p.lado} className="fila-interior">
                <td data-etiqueta="Pared"><strong>{p.nombre}</strong><br /><small>suma a {NOMBRE_DIRECCION[p.direccion]?.toLowerCase() ?? p.direccion}</small></td>
                <td data-etiqueta="Qué la traba">{queLaTraba(p)}</td>
                <td className="num" data-etiqueta="Se mueve arriba" colSpan={3}>
                  ayuda {rigidez.direcciones.find((d) => d.clave === p.direccion)?.k > 0
                    ? `${Math.round((100 * p.k) / rigidez.direcciones.find((d) => d.clave === p.direccion).k)} %` : '—'} de lo que traba esa dirección
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {/* v1.121 (Leandro: "revisá la resistencia de las diagonales largas, cuando ya se instalen las ventanas y sus marcos"). */}
      {rigidez.paredes.some((p) => p.cortadas?.length) && (
        <p className="aviso-rigidez">⚠ Hay diagonales que pasan por el vano de una ventana o puerta (también las de a futuro): cuando se
          ponga el marco quedan cortadas en dos y ya no traban, así que no se cuentan. Movelas a un vano sin aberturas (Jabalcones y
          diagonales de cada pared) o cambialas por jabalcones a los costados del marco.</p>
      )}
      {/* v1.139: trabas que no cortan el vano pero pasan pegadas (chocan con el caño o el contramarco). */}
      {rigidez.paredes.some((p) => p.pegadas?.length) && (
        <p className="aviso-rigidez">⚠ {rigidez.paredes.reduce((a, p) => a + (p.pegadas?.length ?? 0), 0)} jabalcón(es) o diagonal(es) pasan a menos de
          10 cm de una ventana o puerta ({rigidez.paredes.filter((p) => p.pegadas?.length).map((p) => nombreDe(p.lado)).join(', ')}): chocarían con el
          contramarco. Corrélas o sacalas.</p>
      )}
      {rigidez.paredes.some((p) => p.estadoConJabalcones === 'floja') && (
        <p className="aviso-rigidez">Donde ni con jabalcones alcanza, lo que más traba es una <strong>cruz</strong> (Riostras en cruz de la pared, o un caño
          en diagonal de piso a solera) en un vano sin aberturas, o contar con los paneles bien atornillados.</p>
      )}
      <div className="grid-params">
        <CampoNumero etiqueta="Viento" sufijo="kN/m²" decimales={2} valor={params.viento ?? 1}
          onCambio={(v) => { if (v < 0.2 || v > 3) return 'Entre 0,2 y 3'; cambiar('viento')(v); return null; }} />
        <CampoNumero etiqueta="Jabalcón: alto en la columna" sufijo="m" decimales={2} valor={medidas.alto} onCambio={conLimites('alto')} />
        <CampoNumero etiqueta="Jabalcón: se aleja de la columna" sufijo="m" decimales={2} valor={medidas.horizontal} onCambio={conLimites('horizontal')} />
        {/* v1.105: hasta dónde llega en el piso una diagonal larga (0 = a la columna de al lado). */}
        <CampoNumero etiqueta="Diagonal larga: llega al piso a (0 = la columna de al lado)" sufijo="m" decimales={2} valor={medidas.largaHorizontal} onCambio={conLimites('largaHorizontal')} />
      </div>
      <small className="nota">Cada jabalcón mide {String(largoJabalcon(medidas).toFixed(2)).replace('.', ',')} m. Los jabalcones y las diagonales largas se eligen en cada pared (abajo).</small>
      <NotaPlegable>
        Cuenta cuánto se movería arriba cada pared, de costado, con viento fuerte, si solo la sostuvieran sus <strong>columnas</strong>
        (que se doblan), sus <strong>cruces</strong> (que se estiran) y sus <strong>jabalcones</strong> (que traban la columna: la parte
        que se dobla es más corta y, como cuenta al cubo, la mitad de largo es 8 veces más dura). 🟢 hasta alto/500, 🟡 hasta
        alto/300 (el límite usual), 🔴 más. <strong>No cuenta los paneles ni la chapa</strong> (ayudan mucho si están bien
        atornillados), ni el entrepiso, las soldaduras o la fundación: es para comparar qué se gana, no reemplaza el cálculo
        de un ingeniero.
      </NotaPlegable>
    </details>
  );
}
