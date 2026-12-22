// ==========================================================
// MedidasQueNoCierran (v1.200): la lista de dónde lo dibujado no coincide
// ----------------------------------------------------------
// Auditoría del 22/12, punto 1. Va en Estructura → Planta y altura. De cada
// pieza: qué pasa, cuánto, y dos salidas (verla en el 3D y, según el caso,
// volverla a donde la verificaste o a donde la pone Estructura).
// La cuenta está en motor/medidasQueNoCierran.js.
// ==========================================================

import { NOMBRE_TIPO_PIEZA } from '../motor/estructura.js';
import { idBase } from '../motor/crucesElegidos.js';

const cm = (m) => `${(Math.abs(m) * 100).toFixed(1).replace('.', ',')} cm`;
const fecha = (f) => (f ? ` (el ${f.split('-').reverse().slice(0, 2).join('/')})` : '');

/**
 * @param lista     medidasQueNoCierran(piezas, params)
 * @param avance    params.avancePiezas (para la fecha y el lugar verificado)
 * @param onVer     (id) => void   elegirla en el 3D
 * @param onMover   (pieza, [dx, dy, dz]) => error | null
 */
export default function MedidasQueNoCierran({ lista, avance = {}, onVer, onMover }) {
  if (!lista.length) return <p className="nota ok">📏 Lo que marcaste "medida ✓" sigue donde lo verificaste y no hay soleras, bordes ni piezas del techo corridas a mano.</p>;
  return (
    <details className="medidas-no-cierran" open={lista.length <= 6 || undefined}>
      <summary><strong>📏 Medidas que no cierran ({lista.length})</strong> <small>lo dibujado no coincide con lo que verificaste o con Estructura</small></summary>
      <ul>
        {lista.map((x) => {
          const nombre = NOMBRE_TIPO_PIEZA[x.pieza.tipo] ?? x.pieza.tipo;
          const hacia = x.dy > 0 ? 'más arriba' : 'más abajo';
          const a = avance[x.id];
          const volver = x.tipo === 'movida' && a?.donde
            ? [0, 1, 2].map((i) => Number((((a.donde.desde[i] + a.donde.hasta[i]) - (x.pieza.desde[i] + x.pieza.hasta[i])) / 2).toFixed(4))) : null;
          return (
            <li key={`${x.tipo}-${x.id}`}>
              <strong>{nombre}</strong> <small>({idBase(x.id)})</small>{' '}
              {x.tipo === 'movida'
                ? <>se corrió <strong>{cm(x.distancia)}</strong>{Math.abs(x.dy) > 0.005 ? ` (${cm(x.dy)} ${hacia})` : ''} desde que la verificaste{fecha(a?.fecha)}.</>
                : <>está <strong>{cm(x.dy)} {hacia}</strong> de donde la pone Estructura (corrida a mano).</>}{' '}
              <button type="button" className="btn-mini" onClick={() => onVer(x.id)}>Ver</button>{' '}
              {volver && onMover && (
                <button type="button" className="btn-mini" title="La lleva al lugar donde estaba cuando la marcaste medida ✓"
                  onClick={() => onMover(x.pieza, volver)}>Volver a donde la verificaste</button>
              )}
              {x.tipo === 'corrida' && onMover && (
                <button type="button" className="btn-mini" title="Le saca el corrimiento para arriba o abajo: queda a la altura de Estructura"
                  onClick={() => onMover(x.pieza, [0, -x.dy, 0])}>Llevarla a la altura de Estructura</button>
              )}
            </li>
          );
        })}
      </ul>
      <small className="nota">Si lo bueno es la obra, cambiá la altura en Estructura (o, con techo apilado, cargá la medida en Techo) y fijate que la lista
        se achique. Si lo bueno es Estructura, llevá la pieza a su altura.</small>
    </details>
  );
}
