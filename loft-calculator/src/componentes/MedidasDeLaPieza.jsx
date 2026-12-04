// ==========================================================
// MedidasDeLaPieza (v1.112): a qué distancia está la pieza de al lado
// ----------------------------------------------------------
// Pedido de Leandro (3/12): "las medidas de los horizontales no me dice
// antepecho, o medida del perfil anterior. Eso lo necesito".
// Muestra, de la pieza tocada:
//   - horizontal: la altura desde el piso (en un alféizar, el antepecho) y
//     la pieza de abajo y la de arriba;
//   - vertical: la pieza de cada costado en la misma pared.
// De cada vecina: entre ejes y LIBRE (cara a cara, lo que se mide con el
// metro). Tocar el nombre de la vecina la elige (para recorrer la pared).
// La cuenta la hace motor/vecinosDePieza.js.
// ==========================================================

import { NOMBRE_TIPO_PIEZA } from '../motor/estructura.js';
import { idBase } from '../motor/crucesElegidos.js';
import { vecinosDePieza } from '../motor/vecinosDePieza.js';

const metros = (n) => `${n.toFixed(2).replace('.', ',')} m`;
const nombre = (p) => NOMBRE_TIPO_PIEZA[p.tipo] ?? p.tipo;

/** Una fila: "Abajo: Faja · libre 0,76 m (entre ejes 0,80 m)". */
function FilaVecina({ etiqueta, v, onElegir }) {
  if (!v) return <li><span className="vecina-etiqueta">{etiqueta}</span> <small>no hay otra pieza</small></li>;
  return (
    <li>
      <span className="vecina-etiqueta">{etiqueta}</span>{' '}
      <button type="button" className="btn-link" title="Elegir esa pieza" onClick={() => onElegir?.(v.pieza.id)}>
        {nombre(v.pieza)}</button>{' '}
      <small>({idBase(v.pieza.id)})</small>
      <span className="vecina-medidas"> libre <strong>{metros(v.libre)}</strong> <small>(entre ejes {metros(v.entreEjes)})</small></span>
    </li>
  );
}

export default function MedidasDeLaPieza({ pieza, piezas, catalogo, elevacion = 0, onElegir }) {
  const v = vecinosDePieza(pieza, piezas, catalogo, elevacion);
  if (!v) return null;
  return (
    <div className="medidas-pieza">
      <h4 className="subtitulo-pared">Medidas para la obra</h4>
      {v.tipo === 'horizontal' ? (<>
        <p className="altura-pieza">
          {pieza.tipo === 'alfeizar' ? 'Antepecho' : 'Altura desde el piso'}: <strong>{metros(pieza.tipo === 'alfeizar' ? v.caraArriba : v.altura)}</strong>
          <small> {pieza.tipo === 'alfeizar' ? `(cara de arriba del alféizar; eje a ${metros(v.altura)})` : `al eje · cara de arriba a ${metros(v.caraArriba)}`}</small>
        </p>
        <ul className="vecinas">
          <FilaVecina etiqueta="Arriba:" v={v.arriba} onElegir={onElegir} />
          <FilaVecina etiqueta="Abajo:" v={v.abajo} onElegir={onElegir} />
        </ul>
      </>) : (
        <ul className="vecinas">
          <FilaVecina etiqueta="A un costado:" v={v.antes} onElegir={onElegir} />
          <FilaVecina etiqueta="Al otro costado:" v={v.despues} onElegir={onElegir} />
        </ul>
      )}
      <small className="nota">Libre = cara a cara, lo que medís con el metro entre los dos perfiles.</small>
    </div>
  );
}
