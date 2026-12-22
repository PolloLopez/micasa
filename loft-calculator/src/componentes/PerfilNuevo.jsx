// ==========================================================
// PerfilNuevo (v1.203): el formulario de "＋ Perfil nuevo", uno solo
// ----------------------------------------------------------
// Auditoría del 22/12, punto 10: "＋ Perfil nuevo" estaba en 3 lugares (varias
// elegidas, Pieza nueva y la fila "Caño:" de una pieza), cada uno con su copia.
// Ahora los tres usan este: los campos de Materiales → Perfiles (CamposDePerfil)
// y los mismos avisos (ya está en tu lista / mismo perfil con otra barra / sin
// precio). Los botones los pone cada lugar (children).
// ==========================================================

import { CamposDePerfil } from './ListaPerfiles.jsx';
import { nombrePerfil } from '../motor/perfiles.js';
import { perfilIgualEnLaLista } from '../motor/perfilesElegidas.js';

/**
 * @param perfil    el que se está armando
 * @param onCambios (cambios) => void
 * @param catalogo  para avisar si ya está en la lista
 * @param children  los botones de cada lugar (usar, cancelar)
 */
export default function PerfilNuevo({ perfil, onCambios, catalogo, children = null }) {
  const yaEsta = perfilIgualEnLaLista(catalogo, perfil);
  // Mismo perfil con otro largo de barra: se avisa (puede ser a propósito, ej. el C de 12 m y el de 6 m).
  const mismoNombre = !yaEsta
    ? catalogo.find((i) => i.categoria === 'hierro' && nombrePerfil(i).toLowerCase() === nombrePerfil(perfil).toLowerCase()) : null;
  return (
    <div className="perfil-nuevo-elegidas">
      <strong>Perfil nuevo: {nombrePerfil(perfil) || '…'}</strong>
      <CamposDePerfil perfil={perfil} onCambios={onCambios} />
      {yaEsta ? <small>Ya está en tu lista: se usa ese (con sus precios).</small>
        : <small>Se agrega a tu lista de perfiles sin precio (cargalo después en Materiales).
          {perfil.tipo === 'cajon' ? ' Cajón: las medidas de UN perfil C; se compran dos barras por pieza.' : ''}
          {mismoNombre ? ` Ojo: ya tenés uno igual con barra de ${mismoNombre.largoBarra} m (este es de ${perfil.largoBarra} m).` : ''}</small>}
      {children && <div className="botones-fila">{children}</div>}
    </div>
  );
}
