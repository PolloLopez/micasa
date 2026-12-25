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
import { vecinosDePieza, fueraDeSuPared, acostada } from '../motor/vecinosDePieza.js';
import { medidaVista, medidaAlto } from '../motor/uniones.js';
import { useState } from 'react';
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
 * @param onAlzarPunta (pieza, 'desde' | 'hasta', dy) => error | null   v1.208: subir o bajar una sola punta (inclinadas)
 */
export default function MedidasDeLaPieza({ pieza, piezas, catalogo, elevacion = 0, onElegir, alturaPiso2 = null, paredes = [], onMover = null, onAlzarPunta = null, unidad }) {
  const v = vecinosDePieza(pieza, piezas, catalogo, elevacion);
  // v1.122 (Leandro: "manejo con movimientos de pieza, no con medidas de antepecho; también debe ser antepecho de segunda
  // planta"): desde qué piso se mide, y la medida se escribe (la pieza sube o baja).
  const enPiso2 = alturaPiso2 !== null && pieza.desde[1] > alturaPiso2 + 0.05;
  // v1.198 (Leandro: "en las correas de techo también se reestablece la forma de medir"): desde qué piso queda elegido
  // para la próxima pieza (antes volvía a "el piso de abajo de la pieza" en cada una). 'auto' = el de abajo de la pieza.
  const [desdeGuardado, setDesde] = useEstadoGuardado('medidas.desdePiso', 'auto', (x) => ['auto', 'piso', 'piso2'].includes(x));
  // v1.208: lo del techo se mide desde la planta baja (como la chapa), salvo que elijas otra cosa.
  const delTechoAuto = ['viga-techo', 'correa-techo', 'borde-techo'].includes(pieza.tipo);
  const desde = alturaPiso2 === null ? 'piso' : desdeGuardado === 'auto' ? (enPiso2 && !delTechoAuto ? 'piso2' : 'piso') : desdeGuardado;
  // v1.163 (Leandro: "los marcos de ventanas (horizontales) están a 115 cm de la cara superior del borde de piso"): desde
  // qué cara del borde se mide (queda elegido para la próxima vez). Antes era siempre desde el eje del borde.
  const [cara, setCara] = useEstadoGuardado('medidas.caraDelBorde', 'arriba', (x) => ['arriba', 'eje', 'abajo'].includes(x));
  const [puntaMedida, setPuntaMedida] = useState('baja'); // v1.198: en una pieza inclinada, qué punta se mide
  // v1.208 (Leandro: "las medidas son 510 y 475, de abajo del borde de piso a arriba de la correa"): en el techo, hasta
  // dónde se mide: la cara de arriba de esta pieza o la de la correa que va encima (se le suma lo que mide la correa).
  const [hastaTecho, setHastaTecho] = useEstadoGuardado('medidas.hastaTecho', 'pieza', (x) => ['pieza', 'correa'].includes(x));
  const corrida = fueraDeSuPared(pieza, paredes);
  // v1.198: una pieza acostada con pendiente (viga de techo) también tiene su altura, aunque no tenga vecinas en su plano.
  const conAltura = v?.tipo === 'horizontal' || (acostada(pieza) && Math.abs(pieza.hasta[1] - pieza.desde[1]) > 0.005);
  if (!v && !corrida && !conAltura) return null;
  const altoBorde = medidaAlto({ tipo: desde === 'piso2' ? 'marco-piso2' : 'marco-piso' }, catalogo);
  const base = (desde === 'piso2' && alturaPiso2 !== null ? alturaPiso2 : elevacion) + corrimientoAntepecho(cara, altoBorde);
  const mitad = medidaVista(pieza, catalogo) / 2;
  // v1.198 (Leandro: "a una viga le pongo antepecho y en el frente queda a distinta medida que en Vecino"): una pieza
  // inclinada (viga de techo, solera de los costados) tiene una altura en cada punta; se muestran las dos y se escribe la
  // de la punta que medís (la pieza sube o baja pareja). Antes se tomaba siempre la punta "desde".
  const inclinada = Math.abs(pieza.hasta[1] - pieza.desde[1]) > 0.005;
  const yPunta = inclinada ? (puntaMedida === 'alta' ? Math.max(pieza.desde[1], pieza.hasta[1]) : Math.min(pieza.desde[1], pieza.hasta[1])) : pieza.desde[1];
  const caraArriba = conAltura ? yPunta + mitad - base : null;
  // v1.208: en una inclinada del techo, cada punta con su medida (cambia la inclinación).
  const delTecho = ['viga-techo', 'solera', 'borde-techo'].includes(pieza.tipo);
  const porPunta = inclinada && onAlzarPunta;
  const masCorrea = delTecho && hastaTecho === 'correa' ? medidaVista({ tipo: 'correa-techo' }, catalogo) : 0;
  const puntaBaja = pieza.desde[1] <= pieza.hasta[1] ? 'desde' : 'hasta';
  const medidaEn = (punta) => pieza[punta][1] + mitad - base + masCorrea;
  return (
    <div className="medidas-pieza">
      <h4 className="subtitulo-pared">Medidas para la obra</h4>
      {/* v1.122: corrida del plano de su pared (una copia que quedó afuera): volver al plano. */}
      {corrida && (
        <p className="aviso">Está corrida {Math.abs(Math.round(corrida.d * 1000) / 10).toLocaleString('es-AR')} cm hacia {corrida.d > 0 ? 'afuera' : 'adentro'} de
          su pared{corrida.d > 0 ? ' (asoma del revestimiento)' : ''}.{' '}
          {onMover && <button type="button" className="btn-mini" onClick={() => onMover(pieza, corrida.mover)}>Mover adentro de la estructura (al plano de la pared)</button>}</p>
      )}
      {conAltura && (<>
        <div className="altura-editable">
          {alturaPiso2 !== null && (
            <select aria-label="Desde qué piso" value={desde} onChange={(e) => setDesde(e.target.value)} title="Queda elegido para las próximas piezas">
              <option value="piso">Desde el piso (planta baja)</option>
              <option value="piso2">Desde el piso 2 (planta alta)</option>
            </select>
          )}
          <select aria-label="Desde qué cara del borde de piso" value={cara} onChange={(e) => setCara(e.target.value)}>
            <option value="arriba">desde la cara de arriba del borde</option>
            <option value="eje">desde el eje del borde</option>
            <option value="abajo">desde la cara de abajo del borde</option>
          </select>
          {inclinada && !porPunta && (
            <select aria-label="En qué punta" value={puntaMedida} onChange={(e) => setPuntaMedida(e.target.value)}>
              <option value="baja">en la punta más baja</option>
              <option value="alta">en la punta más alta</option>
            </select>
          )}
          {porPunta && delTecho && (
            <select aria-label="Hasta dónde medís" value={hastaTecho} onChange={(e) => setHastaTecho(e.target.value)}>
              <option value="pieza">hasta la cara de arriba de esta pieza</option>
              <option value="correa">hasta arriba de la correa que va encima (+{Math.round(medidaVista({ tipo: 'correa-techo' }, catalogo) * 1000) / 10} cm)</option>
            </select>
          )}
          {porPunta ? (<>
            {/* v1.208: dos medidas, una por punta: cada una sube o baja solo esa punta. */}
            {/* El orden queda fijo (desde, hasta): si una punta pasa a ser la alta, cambia el nombre, no el lugar. */}
            {['desde', 'hasta'].map((punta) => [punta, punta === puntaBaja ? 'Punta baja' : 'Punta alta']).map(([punta, etiqueta]) => (
              <CampoNumero key={`${pieza.id}-${punta}-${desde}-${cara}-${hastaTecho}`} etiqueta={etiqueta} unidad={unidad}
                valor={Number(medidaEn(punta).toFixed(4))}
                onCambio={(nueva) => (nueva < -0.5 || nueva > 15 ? 'Fuera de la obra' : onAlzarPunta(pieza, punta, Number((nueva - medidaEn(punta)).toFixed(4))))} />
            ))}
            <small className="detalle">Cada medida sube o baja solo esa punta. Para correr la pieza entera, usá Mover.</small>
          </>) : onMover ? (
            <CampoNumero key={`${pieza.id}-${desde}-${puntaMedida}-${cara}`} etiqueta={pieza.tipo === 'alfeizar' ? 'Antepecho (cara de arriba)' : 'Altura de la cara de arriba (antepecho)'}
              unidad={unidad} valor={Number(caraArriba.toFixed(4))}
              onCambio={(nueva) => (nueva < -0.5 || nueva > 15 ? 'Fuera de la obra' : onMover(pieza, [0, Number((nueva - caraArriba).toFixed(4)), 0]))} />
          ) : (
            <p className="altura-pieza">Cara de arriba: <strong>{metros(caraArriba)}</strong></p>
          )}
          {inclinada && !porPunta && <small className="detalle">Va inclinada: cara de arriba {metros(Math.min(pieza.desde[1], pieza.hasta[1]) + mitad - base)} en la punta baja y
            {' '}{metros(Math.max(pieza.desde[1], pieza.hasta[1]) + mitad - base)} en la alta. </small>}
          <small className="detalle">al eje de esta pieza: {metros(yPunta - base)} · {desde === 'piso2' ? 'desde el piso 2' : 'desde el piso'}, {cara === 'eje' ? 'eje del borde' : `cara de ${cara} del borde`}</small>
        </div>
        {v?.tipo === 'horizontal' && (
          <ul className="vecinas">
            <FilaVecina etiqueta="Arriba:" v={v.arriba} onElegir={onElegir} />
            <FilaVecina etiqueta="Abajo:" v={v.abajo} onElegir={onElegir} />
          </ul>
        )}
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
