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
import { useState } from 'react';
import { vecinosDePieza, fueraDeSuPared } from '../motor/vecinosDePieza.js';
import { medidaVista, medidaAlto } from '../motor/uniones.js';
import { useEstadoGuardado } from '../hooks/useEstadoGuardado.js';
import { corrimientoAntepecho } from '../motor/antepecho.js';
import CampoNumero from './CampoNumero.jsx';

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

/**
 * @param alturaPiso2 la altura del piso 2 (estructura.entrepiso.y) o null
 * @param paredes     estructura.paredes (para "llevar al plano de la pared")
 * @param onMover     (pieza, [dx, dy, dz]) => error | null   v1.122: correr la pieza (agregada: su lugar; de la app: edición)
 */
export default function MedidasDeLaPieza({ pieza, piezas, catalogo, elevacion = 0, onElegir, alturaPiso2 = null, paredes = [], onMover = null, unidad }) {
  const v = vecinosDePieza(pieza, piezas, catalogo, elevacion);
  // v1.122 (Leandro: "manejo con movimientos de pieza, no con medidas de antepecho; también debe ser antepecho de segunda
  // planta"): desde qué piso se mide, y la medida se escribe (la pieza sube o baja).
  const enPiso2 = alturaPiso2 !== null && pieza.desde[1] > alturaPiso2 + 0.05;
  const [desde, setDesde] = useState(enPiso2 ? 'piso2' : 'piso');
  // v1.163 (Leandro: "los marcos de ventanas (horizontales) están a 115 cm de la cara superior del borde de piso"): desde
  // qué cara del borde se mide (queda elegido para la próxima vez). Antes era siempre desde el eje del borde.
  const [cara, setCara] = useEstadoGuardado('medidas.caraDelBorde', 'arriba', (x) => ['arriba', 'eje', 'abajo'].includes(x));
  const corrida = fueraDeSuPared(pieza, paredes);
  if (!v && !corrida) return null;
  const altoBorde = medidaAlto({ tipo: desde === 'piso2' ? 'marco-piso2' : 'marco-piso' }, catalogo);
  const base = (desde === 'piso2' && alturaPiso2 !== null ? alturaPiso2 : elevacion) + corrimientoAntepecho(cara, altoBorde);
  const mitad = medidaVista(pieza, catalogo) / 2;
  const caraArriba = v?.tipo === 'horizontal' ? pieza.desde[1] + mitad - base : null;
  return (
    <div className="medidas-pieza">
      <h4 className="subtitulo-pared">Medidas para la obra</h4>
      {/* v1.122: corrida del plano de su pared (una copia que quedó afuera): volver al plano. */}
      {corrida && (
        <p className="aviso">Está corrida {Math.abs(Math.round(corrida.d * 1000) / 10).toLocaleString('es-AR')} cm hacia {corrida.d > 0 ? 'afuera' : 'adentro'} de
          su pared{corrida.d > 0 ? ' (asoma del revestimiento)' : ''}.{' '}
          {onMover && <button type="button" className="btn-mini" onClick={() => onMover(pieza, corrida.mover)}>Mover adentro de la estructura (al plano de la pared)</button>}</p>
      )}
      {v?.tipo === 'horizontal' && (<>
        <div className="altura-editable">
          {alturaPiso2 !== null && (
            <select aria-label="Desde qué piso" value={desde} onChange={(e) => setDesde(e.target.value)}>
              <option value="piso">Desde el piso (planta baja)</option>
              <option value="piso2">Desde el piso 2 (planta alta)</option>
            </select>
          )}
          <select aria-label="Desde qué cara del borde de piso" value={cara} onChange={(e) => setCara(e.target.value)}>
            <option value="arriba">desde la cara de arriba del borde</option>
            <option value="eje">desde el eje del borde</option>
            <option value="abajo">desde la cara de abajo del borde</option>
          </select>
          {onMover ? (
            <CampoNumero key={`${pieza.id}-${desde}`} etiqueta={pieza.tipo === 'alfeizar' ? 'Antepecho (cara de arriba)' : 'Altura de la cara de arriba (antepecho)'}
              unidad={unidad} valor={Number(caraArriba.toFixed(4))}
              onCambio={(nueva) => (nueva < -0.5 || nueva > 15 ? 'Fuera de la obra' : onMover(pieza, [0, Number((nueva - caraArriba).toFixed(4)), 0]))} />
          ) : (
            <p className="altura-pieza">Cara de arriba: <strong>{metros(caraArriba)}</strong></p>
          )}
          <small className="detalle">al eje de esta pieza: {metros(pieza.desde[1] - base)} · {desde === 'piso2' ? 'desde el piso 2' : 'desde el piso'}, {cara === 'eje' ? 'eje del borde' : `cara de ${cara} del borde`}</small>
        </div>
        <ul className="vecinas">
          <FilaVecina etiqueta="Arriba:" v={v.arriba} onElegir={onElegir} />
          <FilaVecina etiqueta="Abajo:" v={v.abajo} onElegir={onElegir} />
        </ul>
      </>)}
      {v?.tipo === 'vertical' && (
        <ul className="vecinas">
          <FilaVecina etiqueta="A un costado:" v={v.antes} onElegir={onElegir} />
          <FilaVecina etiqueta="Al otro costado:" v={v.despues} onElegir={onElegir} />
        </ul>
      )}
      {v && <small className="nota">Libre = cara a cara, lo que medís con el metro entre los dos perfiles.</small>}
    </div>
  );
}
