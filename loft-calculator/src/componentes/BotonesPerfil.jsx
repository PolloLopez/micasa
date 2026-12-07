// ==========================================================
// BotonesPerfil (v1.133): cambiar el caño de una pieza (o de varias) de un toque
// ----------------------------------------------------------
// Pedido de Leandro (7/12): "es complicado cambiar el tipo de caño". Antes
// estaba adentro de "Editar (recortar, mover, perfil)" o en una lista larga.
// Ahora: un botón por cada caño que más usás en la obra (el que tiene la
// pieza, marcado), "otro…" para el resto de tu lista y, si se cambió a mano,
// "el de su tipo" para volver al de siempre.
// ==========================================================

import { nombrePerfil } from '../motor/perfiles.js';
import { nombreCorto } from './PerfilesDeLasPartes.jsx';

/**
 * @param catalogo   el de la obra (con la lista de perfiles, categoría 'hierro')
 * @param rapidos    ids de los perfiles con botón propio (los más usados)
 * @param actual     id del perfil que tiene ahora (o de las elegidas, si todas tienen el mismo)
 * @param cambiado   true si se eligió a mano (muestra "el de su tipo")
 * @param onElegir   (id | null) => void   null = el de su tipo
 */
export default function BotonesPerfil({ catalogo, rapidos = [], actual = null, cambiado = false, onElegir, etiqueta = 'Caño' }) {
  const lista = catalogo.filter((i) => i.categoria === 'hierro');
  const botones = rapidos.map((id) => lista.find((p) => p.id === id)).filter(Boolean);
  const esOtro = actual && !botones.some((p) => p.id === actual);
  return (
    <div className="botones-perfil" role="group" aria-label={`${etiqueta} de la pieza`}>
      <span className="etiqueta-campo">{etiqueta}:</span>
      {botones.map((p) => (
        <button key={p.id} type="button" className={`btn-perfil${actual === p.id ? ' activo' : ''}`} aria-pressed={actual === p.id}
          title={`${nombrePerfil(p)} · barra ${p.largoBarra} m`} onClick={() => actual !== p.id && onElegir(p.id)}>{nombreCorto(p)}</button>
      ))}
      <select className={`otro-perfil${esOtro ? ' activo' : ''}`} value={esOtro ? actual : ''} aria-label="Otro caño de tu lista"
        onChange={(e) => e.target.value && onElegir(e.target.value)}>
        <option value="">{esOtro ? '' : 'otro…'}</option>
        {lista.map((p) => <option key={p.id} value={p.id}>{nombrePerfil(p)} · barra {p.largoBarra} m</option>)}
      </select>
      {cambiado && <button type="button" className="btn-mini" title="Vuelve al caño de su tipo de pieza (o de su pared)" onClick={() => onElegir(null)}>↶ el de su tipo</button>}
    </div>
  );
}
