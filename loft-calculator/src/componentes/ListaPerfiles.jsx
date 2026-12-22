// ==========================================================
// Lista de perfiles (v1.21) y selector para elegir uno
// ----------------------------------------------------------
// ListaPerfiles: los hierros que usa el herrero, cada uno con tipo,
// medidas (mm), largo de barra, precio y peso (kg/m calculado).
// Cada uso (Columnas, Zanca…) elige uno con SelectorPerfil.jsx.
// Ver motor/perfiles.js.
// ==========================================================

import { pesos } from '../motor/formato.js'; // v1.184.3: formatos de un solo lugar
import { useState } from 'react';
import CampoNumero from './CampoNumero.jsx';
import CampoSelect from './CampoSelect.jsx';
import CampoOpcional from './CampoOpcional.jsx';
import PreciosProveedores from './PreciosProveedores.jsx';
import { TIPOS_PERFIL, LIMITES_PERFIL, MATERIALES_PERFIL, PULGADAS_COMUNES, nombrePerfil, kgPorMetro, revisarPerfil, enPulgadas, seDiceEnPulgadas } from '../motor/perfiles.js';
import { BotonResaltar } from './Resaltar.jsx';
import { usePasarParaResaltar } from './contextoResaltado.js';
import { useEnFoco } from './contextoFoco.js';
import { textoDePrecio } from '../motor/resumenPrecios.js';
import NotaPlegable from './NotaPlegable.jsx';

const OPCIONES_TIPO = Object.entries(TIPOS_PERFIL).map(([valor, { nombre }]) => [valor, nombre]);
const OPCIONES_MATERIAL = Object.entries(MATERIALES_PERFIL).map(([valor, { nombre }]) => [valor, nombre]);

/**
 * v1.188 (Leandro: "espesor: en mm y en pulgadas"): al lado de una medida, la misma en pulgadas. Si es una fracción
 * común se ve elegida; elegir otra la pasa a mm (lo que se guarda son siempre mm).
 */
function CampoPulgadas({ etiqueta, milimetros, onCambio }) {
  const actual = enPulgadas(milimetros) ?? '';
  const opciones = [['', actual ? '—' : `${milimetros} mm (no es fracción)`], ...PULGADAS_COMUNES.map(([t]) => [t, t])];
  if (actual && !opciones.some(([v]) => v === actual)) opciones.push([actual, actual]);
  return (
    <CampoSelect etiqueta={`${etiqueta} en pulgadas (o elegí una y pasa a mm)`} valor={actual} opciones={opciones}
      onCambio={(t) => { const par = PULGADAS_COMUNES.find(([x]) => x === t); if (par) onCambio(par[1]); }} />
  );
}

/**
 * v1.189: los campos de un perfil (tipo, material, medidas en mm y en pulgadas, largo de barra). Los usan la lista de
 * perfiles y "Pasar todas a → perfil nuevo" de las piezas elegidas en el 3D (el mismo formulario en los dos lugares).
 * Cada cambio se revisa antes de guardarse: si las medidas no tienen sentido, queda el error en el campo.
 * @param onCambios (cambios) => void  los campos que cambiaron
 */
export function CamposDePerfil({ perfil, onCambios }) {
  const tipo = TIPOS_PERFIL[perfil.tipo];
  /** Cambia un campo si el perfil sigue siendo válido. @returns error o null (para CampoNumero). */
  const cambiar = (campo) => (valor) => {
    const nuevo = { ...perfil, [campo]: valor };
    const error = revisarPerfil(nuevo);
    if (error) return error;
    onCambios({ [campo]: valor });
    return null;
  };

  const conLimites = ({ min, max }, campo, unidad) => (v) =>
    v < min || v > max ? `Entre ${min} y ${max} ${unidad}` : cambiar(campo)(v);

  /** Al cambiar el tipo se conservan las medidas que sirvan (y la otra ala/ancho arranca igual al lado). */
  const cambiarTipo = (nuevoTipo) => {
    const cambios = { tipo: nuevoTipo };
    if (!(perfil.b > 0)) cambios.b = perfil.a;
    if (nuevoTipo === 'otro' && !perfil.texto) cambios.texto = nombrePerfil(perfil);
    if (perfil.tipo === 'otro' && !(perfil.a > 0)) Object.assign(cambios, { a: 50, b: 50, espesor: 2 });
    onCambios(cambios);
  };

  return (
    <div className="grid-params">
      <CampoSelect etiqueta="Tipo" valor={perfil.tipo} opciones={OPCIONES_TIPO} onCambio={cambiarTipo} />
      {/* v1.188: de qué es (hierro, galvanizado, Durlok, zinguería, madera): cambia el nombre y el peso. */}
      {perfil.tipo !== 'tirante' && (
        <CampoSelect etiqueta="Material" valor={perfil.material ?? 'hierro'} opciones={OPCIONES_MATERIAL}
          onCambio={(m) => onCambios({ material: m === 'hierro' ? undefined : m })} />
      )}
      {tipo.medidas.flatMap(([campo, etiqueta, opciones]) => [(opciones?.opcional ? (
        // El labio del perfil C: casilla "Con labio" + medida (sin labio = perfil C liso).
        <CampoOpcional key={campo} casilla={`Con ${etiqueta.toLowerCase()}`} etiqueta={etiqueta} sufijo="mm" decimales={2}
          valorPorDefecto={15} valor={perfil[campo] ?? 0} onCambio={cambiar(campo)} />
      ) : (
        <CampoNumero key={campo} etiqueta={etiqueta} sufijo="mm" decimales={2}
          valor={perfil[campo] ?? 0} onCambio={cambiar(campo)} />
      )), seDiceEnPulgadas(perfil.tipo, campo) && (perfil[campo] ?? 0) > 0 && (
        <CampoPulgadas key={`${campo}-pulgadas`} etiqueta={etiqueta} milimetros={perfil[campo]} onCambio={cambiar(campo)} />
      )])}
      {perfil.tipo === 'cajon' && (
        <small className="nota-cajon">Cada pieza son dos perfiles C enfrentados: el precio y el largo de barra son de UN perfil C, y el presupuesto pide dos barras por pieza.</small>
      )}
      {perfil.tipo === 'otro' && (<>
        <div className="group">
          <label htmlFor={`texto-${perfil.id}`}>Descripción</label>
          <input id={`texto-${perfil.id}`} type="text" maxLength={120} value={perfil.texto}
            onChange={(e) => onCambios({ texto: e.target.value })} placeholder="ej. Hierro torsionado 12 mm" />
        </div>
        <CampoNumero etiqueta="Peso" sufijo="kg/m" decimales={3} valor={perfil.kgm ?? 0}
          onCambio={conLimites(LIMITES_PERFIL.kgm, 'kgm', 'kg/m')} />
      </>)}
      <CampoNumero etiqueta="Largo de barra" sufijo="m" valor={perfil.largoBarra}
        onCambio={conLimites(LIMITES_PERFIL.largoBarra, 'largoBarra', 'm')} />
    </div>
  );
}

/**
 * Un perfil de la lista, editable.
 * Cada cambio se revisa antes de guardarse: si las medidas no tienen sentido, queda el error en el campo.
 */
function FilaPerfil({ perfil, usadoEn, repetido, proveedores, idElegido, pago, onActualizar, onQuitar, onCambiarPrecio }) {
  const enUso = usadoEn.length > 0;
  // Plegado: una línea con lo importante. Arranca abierto si hay que revisarlo o si es nuevo (sin precio).
  // v1.65: "sin precio" = en NINGÚN proveedor (antes, en el elegido: con uno que no vende hierro se abrían todos).
  const precio = textoDePrecio(perfil, proveedores, idElegido, pago);
  const [abiertoAMano, setAbierto] = useState(Boolean(perfil.revisarPrecio) || precio.texto === 'sin precio');
  // v1.78: desde el aviso "sin precio" del Presupuesto se abre solo (y se trae a la vista).
  const { enFoco, ref } = useEnFoco({ item: `perfil:${perfil.id}` });
  const abierto = abiertoAMano || enFoco;
  const nombre = nombrePerfil(perfil) || 'Perfil sin nombre';
  // v1.27: con el mouse encima (o 👁) se resaltan en el 3D las piezas hechas con este perfil.
  const criterio = enUso ? { tipo: 'perfil', id: perfil.id, nombre } : null;
  const pasar = usePasarParaResaltar(criterio);
  return (
    <li ref={ref} className={`fila-perfil${enFoco ? ' en-foco' : ''}`} {...pasar}>
      <div className="fila-cabecera-perfil">
      <button type="button" className="cabecera-perfil" aria-expanded={abierto} onClick={() => setAbierto(!abierto)}>
        <span className="flecha">{abierto ? '▾' : '▸'}</span>
        <strong>{nombre}</strong>
        <span className="peso-perfil">
          {kgPorMetro(perfil) > 0 ? `≈ ${kgPorMetro(perfil).toFixed(2)} kg/m · ` : ''}barra {perfil.largoBarra} m · {/* v1.65: el precio en el proveedor elegido y, si no lo tiene, el más barato */}
          <span className={precio.falta ? 'falta' : ''}>{precio.texto}{precio.sospechoso ? ' · ⚠ precio para revisar' : ''}</span>
          {perfil.revisarPrecio && ' · ⚠'}
        </span>
      </button>
      <BotonResaltar criterio={criterio} />
      </div>
      <small className="usos-perfil">{enUso ? `Usado en: ${usadoEn.join(', ')}` : 'Sin usar'}</small>
      {repetido && (
        <small className="aviso-precio">⚠ Hay otro perfil igual en la lista{repetido === 'oculto' ? ' (lo usa la grada o el montaje)' : ''}: en los desplegables aparecen los dos.</small>
      )}
      {/* El aviso de precio se ve aunque el perfil esté plegado (al abrir otro proyecto la lista recuerda lo plegado). */}
      {perfil.revisarPrecio && (
        <div className="aviso-precios">
          ⚠ Este perfil tenía precios distintos en distintos renglones: se tomó el más usado, o el más alto si empataban ({pesos(perfil.precio)}).
          Revisá que sea el de tu proveedor.
          <button type="button" className="btn-sec" onClick={() => onActualizar(perfil.id, { revisarPrecio: false })}>
            El precio está bien
          </button>
        </div>
      )}
      {abierto && (<>


      <CamposDePerfil perfil={perfil} onCambios={(cambios) => onActualizar(perfil.id, cambios)} />
      {/* v1.25: precio por barra en cada proveedor (efectivo y tarjeta). */}
      <PreciosProveedores material={{ ...perfil, nombre }} proveedores={proveedores} unidad="barra"
        onCambiar={(idProveedor, campo, valor) => onCambiarPrecio(perfil.id, idProveedor, campo, valor)} />
      <button type="button" className="btn-sec btn-quitar-perfil" onClick={() => onQuitar(perfil.id)} disabled={enUso}
        title={enUso ? 'Está en uso: primero elegí otro perfil en esas partes' : 'Quitar de la lista'}>
        {enUso ? 'En uso (no se puede quitar)' : `Quitar ${nombre}`}
      </button>
      </>)}
    </li>
  );
}

/**
 * @param perfiles  los perfiles de la lista
 * @param usadoEn   { idPerfil: ['Columnas', …] } (renglones de este proyecto que lo usan)
 */
/**
 * @param todos  todos los perfiles del catálogo (también los que no se muestran), para avisar repetidos
 */
export default function ListaPerfiles({ perfiles, todos = perfiles, usadoEn, proveedores, idElegido = null, pago = 'efectivo', onActualizar, onAgregar, onQuitar, onCambiarPrecio }) {
  // Mismo nombre y largo de barra que otro perfil: 'visible' (está en esta lista) u 'oculto' (grada/montaje).
  const clave = (p) => `${nombrePerfil(p).toLowerCase()}|${p.largoBarra}`;
  const repetido = (p) => {
    const iguales = todos.filter((q) => q.id !== p.id && clave(q) === clave(p));
    if (iguales.length === 0) return null;
    return iguales.some((q) => perfiles.includes(q)) ? 'visible' : 'oculto';
  };
  return (
    <>
      {perfiles.length === 0 && <NotaPlegable>Todavía no hay perfiles: agregá los hierros que usás.</NotaPlegable>}
      <ul className="lista-perfiles">
        {perfiles.map((p) => (
          <FilaPerfil key={p.id} perfil={p} usadoEn={usadoEn[p.id] ?? []} repetido={repetido(p)} proveedores={proveedores} idElegido={idElegido} pago={pago}
            onCambiarPrecio={onCambiarPrecio}
            onActualizar={onActualizar} onQuitar={onQuitar} />
        ))}
      </ul>
      <button type="button" className="btn-sec" onClick={onAgregar}>+ Agregar perfil</button>
    </>
  );
}
