// ==========================================================
// PerfilesDeLasElegidas (v1.189): de qué perfil son las piezas elegidas y
// "Pasar todas a: …"
// ----------------------------------------------------------
// Leandro (21/12): "seleccionar varias piezas y que muestren el tipo de pieza
// 'C 80 x 40 x 15 - 1.6 mm' y poder 'Pasar todas las piezas a:' y un ingreso de
// tipo de pieza (material, tipo, medidas, espesor en mm y en pulgadas)".
// - Un renglón por perfil: cuántas piezas, cuántos metros y de qué tipo son;
//   "solo estas" deja elegidas nada más esas.
// - "Pasar las N a": los botones de siempre (BotonesPerfil) y "＋ Perfil nuevo…",
//   con los MISMOS campos que la lista de perfiles (CamposDePerfil).
// ==========================================================

import { useState } from 'react';
import BotonesPerfil from './BotonesPerfil.jsx';
import PerfilNuevo from './PerfilNuevo.jsx'; // v1.203: el mismo formulario en los tres lugares
import { PERFIL_NUEVO, revisarPerfil } from '../motor/perfiles.js';
import { perfilesDeLasElegidas, perfilNuevoDesde } from '../motor/perfilesElegidas.js';
const metros = (m) => `${m.toFixed(2).replace('.', ',')} m`;

/**
 * @param piezas        las elegidas
 * @param catalogo      el de la obra
 * @param rapidos       ids de los perfiles con botón propio
 * @param cambiado      alguna tiene el perfil cambiado a mano (muestra "el de su tipo")
 * @param onElegir      (id | null) => void  pasa todas a ese perfil (null = el de su tipo)
 * @param onPerfilNuevo (perfil) => void     agrega el perfil a la lista (si no estaba) y pasa todas a él
 * @param onQuedarse    (ids) => void        deja elegidas solo esas
 */
export default function PerfilesDeLasElegidas({ piezas, catalogo, rapidos, cambiado, onElegir, onPerfilNuevo, onQuedarse }) {
  const grupos = perfilesDeLasElegidas(piezas, catalogo);
  const [borrador, setBorrador] = useState(null); // el perfil nuevo que se está cargando (null = cerrado)
  const unoSolo = grupos.length === 1 && grupos[0].perfilId !== 'madera' && grupos[0].perfilId !== '' ? grupos[0].perfilId : null;

  /** "＋ Perfil nuevo…": arranca copiando el perfil que más tienen las elegidas (lo normal es cambiar una medida). */
  const abrirNuevo = () => {
    const base = catalogo.find((i) => i.categoria === 'hierro' && i.id === grupos.find((g) => g.perfilId && g.perfilId !== 'madera')?.perfilId);
    setBorrador(perfilNuevoDesde(base, PERFIL_NUEVO));
  };
  const error = borrador ? revisarPerfil(borrador) : null;

  return (
    <div className="perfiles-elegidas">
      <ul className="lista-perfiles-elegidas">
        {grupos.map((g) => (
          <li key={g.perfilId || 'sin'}>
            <strong>{g.nombre}</strong>
            <small> · {g.piezas} pieza{g.piezas === 1 ? '' : 's'} · {metros(g.metros)} · {g.tipos.map((t) => `${t.cantidad} ${t.nombre.toLowerCase()}`).join(', ')}</small>
            {grupos.length > 1 && (
              <button type="button" className="btn-mini" title="Deja elegidas solo las de este perfil" onClick={() => onQuedarse(g.ids)}>solo estas</button>
            )}
          </li>
        ))}
      </ul>
      <BotonesPerfil catalogo={catalogo} rapidos={rapidos} actual={unoSolo} cambiado={cambiado} onElegir={onElegir}
        etiqueta={`Pasar ${piezas.length === 1 ? 'la pieza' : `las ${piezas.length}`} a`} />
      {onPerfilNuevo && !borrador && (
        <button type="button" className="btn-mini" onClick={abrirNuevo} title="Uno que todavía no está en tu lista de perfiles">＋ Perfil nuevo…</button>
      )}
      {borrador && (
        <PerfilNuevo perfil={borrador} catalogo={catalogo} onCambios={(cambios) => setBorrador((b) => ({ ...b, ...cambios }))}>
          <button type="button" className="btn-ctrl" disabled={Boolean(error)} title={error ?? ''}
            onClick={() => { onPerfilNuevo(borrador); setBorrador(null); }}>
            ✓ Pasar {piezas.length === 1 ? 'la pieza' : `las ${piezas.length}`} a este</button>
          <button type="button" className="btn-mini" onClick={() => setBorrador(null)}>Cancelar</button>
        </PerfilNuevo>
      )}
    </div>
  );
}
