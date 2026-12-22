// ==========================================================
// PiezaNueva (v1.191): qué pieza se va a agregar con "＋ Pieza (2 puntos)"
// ----------------------------------------------------------
// Leandro (21/12): "en herramientas debería poder agregar y ahí seleccionar
// material, tipo de material, espesor, desde dónde hasta dónde y qué paneles va
// a conformar". Antes de tocar los dos puntos se elige, con los mismos pasos que
// en el resto de la app:
//   - Parte → Pieza → dónde (la pared, la abertura del contramarco o, en Pared,
//     "la de los puntos"): como "Qué pieza es" (motor/partesDeObra.js);
//   - el perfil: el de su tipo, uno de tu lista o uno nuevo (los mismos campos
//     que Materiales → Perfiles: material, tipo, medidas, espesor en pulgadas).
// "Desde dónde hasta dónde" son los dos toques en el 3D.
// ==========================================================

import { CamposDePerfil } from './ListaPerfiles.jsx';
import { NOMBRE_TIPO_PIEZA } from '../motor/estructura.js';
import { INSUMO_DE_TIPO } from '../motor/piezasAgregadas.js';
import { LADOS } from '../motor/constantes.js';
import { nombreDePared } from '../motor/geometria.js';
import { PARTES, nombreDeAbertura } from '../motor/partesDeObra.js'; // PIEZA_NUEVA_INICIAL y dondeDeLaPiezaNueva, también ahí
import { nombrePerfil, PERFIL_NUEVO } from '../motor/perfiles.js';

/**
 * @param eleccion  ver PIEZA_NUEVA_INICIAL
 * @param onCambiar (eleccion nueva) => void
 */
export default function PiezaNueva({ eleccion, catalogo, params, aberturas = [], onCambiar }) {
  const renglones = new Set(catalogo.map((i) => i.id));
  const partes = PARTES.map((p) => ({ ...p, tipos: p.tipos.filter((t) => renglones.has(INSUMO_DE_TIPO[t])) })).filter((p) => p.tipos.length);
  const parte = partes.find((p) => p.clave === eleccion.parte) ?? partes[0];
  const cambiar = (cambios) => onCambiar({ ...eleccion, ...cambios });
  const lista = catalogo.filter((i) => i.categoria === 'hierro');
  const elegirPerfil = (valor) => {
    if (valor === 'nuevo') {
      // Arranca copiando el perfil de su tipo (lo normal es cambiar una medida o el material).
      const uso = catalogo.find((i) => i.id === INSUMO_DE_TIPO[eleccion.tipo]);
      const base = lista.find((p) => p.id === uso?.perfilId) ?? PERFIL_NUEVO;
      const medidas = Object.fromEntries(Object.entries(base).filter(([k]) => !['id', 'precios', 'revisarPrecio'].includes(k)));
      cambiar({ perfil: null, perfilNuevo: { ...PERFIL_NUEVO, ...medidas, id: 'nuevo' } });
    } else cambiar({ perfil: valor || null, perfilNuevo: null });
  };
  return (
    <div className="pieza-nueva">
      <div className="grid-params">
        <label>Parte
          <select value={parte.clave} onChange={(e) => {
            const p = partes.find((x) => x.clave === e.target.value);
            cambiar({ parte: p.clave, tipo: p.tipos.includes(eleccion.tipo) ? eleccion.tipo : p.tipos[0] });
          }}>
            {partes.map((p) => <option key={p.clave} value={p.clave}>{p.nombre}</option>)}
          </select>
        </label>
        <label>Pieza
          <select value={eleccion.tipo} onChange={(e) => cambiar({ tipo: e.target.value })}>
            {parte.tipos.map((t) => <option key={t} value={t}>{parte.nombres?.[t] ?? NOMBRE_TIPO_PIEZA[t]}</option>)}
          </select>
        </label>
        {parte.donde === 'pared' && (
          <label>Pared
            <select value={eleccion.lado} onChange={(e) => cambiar({ lado: e.target.value })}>
              <option value="">la de los dos puntos</option>
              {LADOS.map((l) => <option key={l} value={l}>{nombreDePared(l, params)} ({l})</option>)}
            </select>
          </label>
        )}
        {parte.donde === 'abertura' && aberturas.length > 0 && (
          <label>De la abertura
            <select value={eleccion.abertura ?? aberturas[0].id} onChange={(e) => cambiar({ abertura: Number(e.target.value) || e.target.value })}>
              {aberturas.map((op) => <option key={op.id} value={op.id}>{nombreDeAbertura(op, aberturas)} · {nombreDePared(op.lado, params)}</option>)}
            </select>
          </label>
        )}
        <label>Perfil
          <select value={eleccion.perfilNuevo ? 'nuevo' : (eleccion.perfil ?? '')} onChange={(e) => elegirPerfil(e.target.value)}>
            <option value="">el de su tipo</option>
            {lista.map((p) => <option key={p.id} value={p.id}>{nombrePerfil(p)} · barra {p.largoBarra} m</option>)}
            <option value="nuevo">＋ Perfil nuevo…</option>
          </select>
        </label>
      </div>
      {eleccion.perfilNuevo && (
        <div className="perfil-nuevo-elegidas">
          <strong>Perfil nuevo: {nombrePerfil(eleccion.perfilNuevo) || '…'}</strong>
          <CamposDePerfil perfil={eleccion.perfilNuevo} onCambios={(c) => cambiar({ perfilNuevo: { ...eleccion.perfilNuevo, ...c } })} />
          <small>Se agrega a tu lista de perfiles sin precio (si ya tenés uno igual, usa ese).</small>
        </div>
      )}
    </div>
  );
}
