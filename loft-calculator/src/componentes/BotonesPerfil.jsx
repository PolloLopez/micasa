// ==========================================================
// BotonesPerfil (v1.133): cambiar el caño de una pieza (o de varias) de un toque
// ----------------------------------------------------------
// Pedido de Leandro (7/12): "es complicado cambiar el tipo de caño". Antes
// estaba adentro de "Editar (recortar, mover, perfil)" o en una lista larga.
// Ahora: un botón por cada caño que más usás en la obra (el que tiene la
// pieza, marcado), "otro…" para el resto de tu lista y, si se cambió a mano,
// "el de su tipo" para volver al de siempre.
// v1.195 (Leandro: "en la viga de techo no puedo cambiarla a cajón de perfiles
// enfrentados; debería cambiarlo desde Caño"): "＋ Perfil nuevo…" al final de
// "otro…" arma uno con los campos de Materiales → Perfiles (tipo, medidas,
// espesor) arrancando del que tiene la pieza, y se lo pone.
// ==========================================================

import { useState } from 'react';
import { nombrePerfil, PERFIL_NUEVO } from '../motor/perfiles.js';
import { nombreCorto } from './textosPerfil.js';
import { CamposDePerfil } from './ListaPerfiles.jsx';

/**
 * @param catalogo   el de la obra (con la lista de perfiles, categoría 'hierro')
 * @param rapidos    ids de los perfiles con botón propio (los más usados)
 * @param actual     id del perfil que tiene ahora (o de las elegidas, si todas tienen el mismo)
 * @param cambiado   true si se eligió a mano (muestra "el de su tipo")
 * @param onElegir   (id | null) => void   null = el de su tipo
 * @param onPerfilNuevo (perfil) => void   v1.195: lo agrega a la lista (o usa el igual) y se lo pone; null = sin la opción
 */
export default function BotonesPerfil({ catalogo, rapidos = [], actual = null, cambiado = false, onElegir, etiqueta = 'Caño', onPerfilNuevo = null }) {
  const [borrador, setBorrador] = useState(null); // el perfil nuevo que se está armando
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
        onChange={(e) => {
          if (e.target.value === 'nuevo') {
            // Arranca copiando el que tiene la pieza (lo normal es cambiar el tipo, ej. a cajón, o una medida).
            const base = lista.find((p) => p.id === actual) ?? PERFIL_NUEVO;
            const medidas = Object.fromEntries(Object.entries(base).filter(([k]) => !['id', 'precios', 'revisarPrecio', 'precio'].includes(k)));
            setBorrador({ ...PERFIL_NUEVO, ...medidas });
          } else if (e.target.value) onElegir(e.target.value);
        }}>
        <option value="">{esOtro ? '' : 'otro…'}</option>
        {lista.map((p) => <option key={p.id} value={p.id}>{nombrePerfil(p)} · barra {p.largoBarra} m</option>)}
        {onPerfilNuevo && <option value="nuevo">＋ Perfil nuevo (cajón, otra medida…)</option>}
      </select>
      {cambiado && <button type="button" className="btn-mini" title="Vuelve al caño de su tipo de pieza (o de su pared)" onClick={() => onElegir(null)}>↶ el de su tipo</button>}
      {borrador && (
        <div className="perfil-nuevo-elegidas">
          <strong>Perfil nuevo: {nombrePerfil(borrador) || '…'}</strong>
          <CamposDePerfil perfil={borrador} onCambios={(c) => setBorrador((p) => ({ ...p, ...c }))} />
          <small>Para un cajón: tipo "Cajón: dos C enfrentados" y las medidas de UN perfil C. Se agrega a tu lista sin precio
            (si ya tenés uno igual, usa ese).</small>
          <div className="fila-sostenes">
            <button type="button" className="btn-ctrl" onClick={() => { onPerfilNuevo(borrador); setBorrador(null); }}>Usar este perfil en la pieza</button>
            <button type="button" className="btn-mini" onClick={() => setBorrador(null)}>Cancelar</button>
          </div>
        </div>
      )}
    </div>
  );
}
