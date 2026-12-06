// ==========================================================
// PanelMuebles (v1.38): muebles y electrodomésticos para dimensionar
// ----------------------------------------------------------
// Se agregan por tipo (cama, heladera, placard…) con medidas de fábrica
// que se cambian a mano. Se ubican como lo del terreno: parado afuera,
// mirando el frente de la casa, desde el LATERAL IZQUIERDO hacia la
// derecha y desde el FRENTE hacia el fondo, hasta el borde del mueble
// (medido desde el eje de la pared). No van al presupuesto.
// ==========================================================

import { cuerposDelSillon } from '../motor/recorrido.js';
import { useState } from 'react';
import Tarjeta from './Tarjeta.jsx';
import FichaPlegable from './FichaPlegable.jsx';
import CampoNumero from './CampoNumero.jsx';
import CampoSelect from './CampoSelect.jsx';
import { nombreDePared } from '../motor/geometria.js';
import SelectorColor from './SelectorColor.jsx';
import { TIPOS_MUEBLE, GRUPOS_MUEBLE, MATERIALES_MUEBLE, muebleNuevo, colorDelMueble, distanciasDelMueble, libreArribaDelMueble, cajonesQueChocan, PUERTAS_MUEBLE, margenDePuerta, puertaQueChoca, puertaChocaCon, cajonesChocanCon, choquesDelMueble, avisoDeChoques, alturaDeApoyo, seApoya } from '../motor/interiores.js';
import NotaPlegable from './NotaPlegable.jsx';
import { PESOS_MUEBLE } from '../motor/cargasDelPiso.js';

const f2 = (n) => n.toFixed(2).replace('.', ',');
const GIROS = [[0, 'Sin girar'], [90, '90°'], [180, '180° (de espaldas)'], [270, '270°']];

/** Un mueble: medidas, material y dónde está. */
function Mueble({ m, i, params, unidad, cambiar, onQuitar, abiertaAlInicio }) {
  const ruta = `muebles.${i}`;
  // v1.49: lo que mueve el mueble de lugar; si se apoya solo (cafetera, horno de aire…), sube o baja a lo que tenga abajo.
  const cambiarLugar = (campo) => (v) => {
    const nuevo = { ...m, [campo]: v };
    return cambiar(ruta)(seApoya(nuevo) ? { ...nuevo, elevacion: alturaDeApoyo(params, nuevo) } : nuevo);
  };
  const DE_LUGAR = ['distanciaLateral', 'distanciaFrente'];
  const medida = (campo, etiqueta) => (
    <CampoNumero etiqueta={etiqueta} unidad={unidad} valor={m[campo]} onCambio={DE_LUGAR.includes(campo) ? cambiarLugar(campo) : cambiar(`${ruta}.${campo}`)} />
  );
  const tipo = TIPOS_MUEBLE[m.tipo];
  const aviso = avisoDeChoques(choquesDelMueble(params, m)); // v1.49: contra las paredes y contra lo demás
  const apoyado = seApoya(m);
  // v1.39: las dos distancias que no se cargan y lo libre arriba, calculados.
  const d = distanciasDelMueble(params, m);
  const otraLateral = m.desdeLateral === 'izquierdo' ? d.derecha : d.izquierda;
  const otraFrente = m.desdeFrente === 'frente' ? d.fondo : d.frente;
  const { libre, hasta } = libreArribaDelMueble(params, m);
  const choques = cajonesQueChocan(params, m);
  const choquePuerta = puertaQueChoca(params, m);
  const puertaContra = puertaChocaCon(params, m); // v1.43.2: muebles, mesadas y tabiques en el camino de la puerta
  const cajonesContra = cajonesChocanCon(params, m); // v1.43.2: lo mismo para los cajones de la cama
  return (
    <FichaPlegable clave={`mueble:${m.id}`} className="mueble" abiertaAlInicio={abiertaAlInicio}
      encabezado={<>
          <span className="muestra-elemento" style={{ background: colorDelMueble(m) }} aria-hidden="true" />
          <strong>{m.nombre || tipo.nombre}</strong>
          <small>{m.nombre !== tipo.nombre ? tipo.nombre : ''} {f2(m.ancho)} x {f2(m.profundidad)} x {f2(m.alto)} m</small>
      </>}
      acciones={<button type="button" className="btn-del" onClick={onQuitar} aria-label={`Quitar ${m.nombre}`} title="Quitar">✕</button>}>
      {/* v1.38.1: el nombre es el cartel del 3D (como paredes y aberturas); se puede sacar uno por uno. */}
      <div className="etiqueta-pared">
        <label className="capa">
          <input type="checkbox" checked={m.mostrarEtiqueta !== false}
            aria-label={`Mostrar la etiqueta de ${m.nombre || 'el mueble'} en el 3D`}
            onChange={(e) => cambiar(`${ruta}.mostrarEtiqueta`)(e.target.checked)} />
          Etiqueta en el 3D
        </label>
        <input type="text" className="perfil" maxLength={40} value={m.nombre} aria-label="Nombre"
          onChange={(e) => cambiar(`${ruta}.nombre`)(e.target.value)} />
      </div>
      <div className="grid-params">
        {medida('ancho', 'Ancho')}
        {medida('profundidad', 'Profundidad')}
        {medida('alto', 'Alto')}
        <CampoSelect etiqueta="Material" valor={m.material}
          opciones={Object.entries(MATERIALES_MUEBLE).map(([clave, mat]) => [clave, mat.nombre])} onCambio={cambiar(`${ruta}.material`)} />
        {/* v1.38.2: color propio (↺ vuelve al del material). */}
        <div className="group campo-color">
          <span className="etiqueta-campo">Color</span>
          <SelectorColor valor={m.color} porDefecto={MATERIALES_MUEBLE[m.material]?.color ?? '#a16207'} nombre={m.nombre || 'el mueble'}
            onCambio={cambiar(`${ruta}.color`)} onRestablecer={() => cambiar(`${ruta}.color`)('')} />
        </div>
        {/* v1.39: desde qué pared se mide (su cara de adentro) y la distancia; las otras dos se calculan abajo. */}
        <CampoSelect etiqueta="Medido desde el" valor={m.desdeLateral}
          opciones={[['izquierdo', 'Lateral izquierdo'], ['derecho', 'Lateral derecho']]} onCambio={cambiar(`${ruta}.desdeLateral`)} />
        {medida('distanciaLateral', `Distancia al lateral ${m.desdeLateral}`)}
        <CampoSelect etiqueta="y desde el" valor={m.desdeFrente}
          opciones={[['frente', 'Frente'], ['fondo', 'Fondo']]} onCambio={cambiar(`${ruta}.desdeFrente`)} />
        {medida('distanciaFrente', `Distancia al ${m.desdeFrente}`)}
        {/* v1.42.1: cómo abre la puerta (se ve el lugar que necesita) y, para la alacena, a qué altura va colgada. */}
        <CampoSelect etiqueta="Puerta" valor={m.puerta ?? 'ninguna'} opciones={PUERTAS_MUEBLE} onCambio={cambiar(`${ruta}.puerta`)} />
        {apoyado
          ? <NotaPlegable>Apoyado a <strong>{f2(m.elevacion ?? 0)} m</strong> (sobre lo que tiene abajo)</NotaPlegable>
          : medida('elevacion', 'Altura desde el piso')}
        {/* v1.125 (Leandro: "los refuerzos donde va a haber más peso"): cuánto pesa cargado (para Estructura → Pisos). */}
        <CampoNumero etiqueta={`Peso cargado (kg)${!(m.peso > 0) && PESOS_MUEBLE[m.tipo] ? ` · de fábrica ${PESOS_MUEBLE[m.tipo]}` : ''}`}
          valor={m.peso > 0 ? m.peso : PESOS_MUEBLE[m.tipo] ?? 0} decimales={0} onCambio={cambiar(`${ruta}.peso`)} />
        <CampoSelect etiqueta="Giro" valor={String(m.giro)} opciones={GIROS.map(([g, t]) => [String(g), t])}
          onCambio={(v) => cambiarLugar('giro')(Number(v))} />
        {params.anchoEntrepiso > 0 && (
          <CampoSelect etiqueta="Nivel" valor={m.nivel} opciones={[['piso', 'Planta baja'], ['piso2', 'Piso 2 (entrepiso)']]}
            onCambio={cambiar(`${ruta}.nivel`)} />
        )}
      </div>
      {/* v1.49: apoyado sobre la mesada o el mueble que tenga abajo (de fábrica en los electrodomésticos chicos). */}
      <label className="casilla-opcional">
        <input type="checkbox" checked={apoyado}
          onChange={(e) => {
            const nuevo = { ...m, apoyado: e.target.checked };
            cambiar(ruta)(e.target.checked ? { ...nuevo, elevacion: alturaDeApoyo(params, nuevo) } : nuevo);
          }} />
        Apoyarlo sobre la mesada o el mueble que tenga abajo (al moverlo, sube o baja solo)
      </label>
      {tipo.forma === 'lavarropas' && (
        <label className="casilla-opcional">
          <input type="checkbox" checked={m.cargaFrontal !== false} onChange={(e) => cambiar(`${ruta}.cargaFrontal`)(e.target.checked)} />
          Carga frontal (sin tildar: carga superior)
        </label>
      )}
      {/* v1.61: el sillón por cuerpos (cada uno es un lugar para sentarse); al cambiarlo, el ancho acompaña (≈ 60 cm por cuerpo). */}
      {tipo.forma === 'sillon' && (
        <div className="grid-params">
          <CampoSelect etiqueta="Cuerpos" valor={String(cuerposDelSillon(m))} opciones={[1, 2, 3, 4, 5].map((n) => [String(n), `${n} cuerpo${n > 1 ? 's' : ''}`])}
            onCambio={(v) => cambiar(ruta)({ ...m, cuerpos: Number(v), ancho: Math.round((Number(v) * 0.6 + 0.24) * 100) / 100 })} />
        </div>
      )}
      {tipo.forma === 'cama' && (<>
        {/* v1.40.1: cajones (izquierda y derecha mirando la cama desde los pies) y cuánto salen abiertos. */}
        <div className="fila-casillas">
          {[['cajonesIzquierda', 'Cajones a la izquierda'], ['cajonesDerecha', 'Cajones a la derecha'], ['cajonesPies', 'Cajones a los pies']].map(([campo, texto]) => (
            <label key={campo} className="casilla-opcional">
              <input type="checkbox" checked={m[campo] === true} onChange={(e) => cambiar(`${ruta}.${campo}`)(e.target.checked)} /> {texto}
            </label>
          ))}
        </div>
        {(m.cajonesIzquierda || m.cajonesDerecha || m.cajonesPies) && (
          <div className="grid-params">{medida('aperturaCajones', 'Cajones abiertos salen')}</div>
        )}
        <NotaPlegable>Izquierda y derecha mirando la cama desde los pies. Abiertos se ven sombreados en el 3D.</NotaPlegable>
        {cajonesContra.map((c) => (
          <p key={`con-${c.lado}`} className="aviso-mueble" role="status">⚠ Los cajones {c.lado === 'pies' ? 'de los pies' : `de la ${c.lado}`} abiertos chocan con {c.con.join(', ')}.</p>
        ))}
        {choques.map((c) => (
          <p key={c.lado} className="aviso-mueble" role="status">⚠ Los cajones {c.lado === 'pies' ? 'de los pies' : `de la ${c.lado}`} chocan con la pared ({c.pared}): faltan {f2(c.falta)} m.</p>
        ))}
      </>)}
      <p className="nota distancias-mueble" role="status">
        Quedan <strong>{f2(otraLateral)} m</strong> al lateral {m.desdeLateral === 'izquierdo' ? 'derecho' : 'izquierdo'},
        {' '}<strong>{f2(otraFrente)} m</strong> al {m.desdeFrente === 'frente' ? 'fondo' : 'frente'} y
        {' '}<strong>{f2(libre)} m</strong> libres arriba (hasta {hasta === 'piso2' ? 'los tirantes del piso 2' : 'la estructura del techo'}).
      </p>
      {puertaContra.length > 0 && (
        <p className="aviso-mueble" role="status">⚠ La puerta abierta choca con {puertaContra.join(', ')}: movelo o cambiá de qué lado abre.</p>
      )}
      {margenDePuerta(m) > 0 && !choquePuerta && puertaContra.length === 0 && (
        <p className="nota" role="status">La puerta abierta necesita {f2(margenDePuerta(m))} m adelante (se ve sombreado en el 3D).</p>
      )}
      {choquePuerta && (
        <p className="aviso-mueble" role="status">⚠ La puerta abierta ({f2(choquePuerta.margen)} m) choca con la pared ({choquePuerta.pared}): faltan {f2(choquePuerta.falta)} m.</p>
      )}
      {aviso && <p className="aviso-mueble aviso-choque" role="alert">{aviso}. Acomodá las distancias o el giro.</p>}
      {libre < 0 && <p className="aviso-mueble" role="status">⚠ No entra de alto: pasa {f2(-libre)} m.</p>}
    </FichaPlegable>
  );
}

export default function PanelMuebles({ params, unidad, cambiar }) {
  const muebles = params.muebles;
  const [tipoNuevo, setTipoNuevo] = useState('cama2');
  const [aviso, setAviso] = useState(null);
  const [recien, setRecien] = useState(null); // v1.42.1
  const agregar = () => {
    const id = Math.max(0, ...muebles.map((m) => m.id)) + 1;
    setRecien(id); // el recién agregado arranca abierto
    setAviso(cambiar('muebles')([...muebles, muebleNuevo(tipoNuevo, muebles, id)]));
  };
  const quitar = (id) => cambiar('muebles')(muebles.filter((m) => m.id !== id));
  const frente = nombreDePared(params.ladoFrente, params).toLowerCase();
  return (
    <Tarjeta id="muebles" titulo={`Muebles y electrodomésticos (${muebles.length})`}>
      <NotaPlegable>
        Para ver cómo entran (no van al presupuesto). Elegí desde qué pared medís (laterales vistos desde afuera,
        mirando el {frente}): la distancia va de la cara de adentro de la pared al borde del mueble. Las otras
        distancias y lo libre arriba se calculan solos. Sin girar, el mueble mira hacia el {frente}.
      </NotaPlegable>
      <div className="fila-agregar-mueble">
        {/* v1.48: la lista separada en muebles, electrodomésticos y baño (antes iba todo mezclado). */}
        <div className="group">
          <label htmlFor="tipo-mueble-nuevo">Mueble a agregar</label>
          <select id="tipo-mueble-nuevo" value={tipoNuevo} onChange={(e) => setTipoNuevo(e.target.value)}>
            {GRUPOS_MUEBLE.map(([grupo, nombre]) => (
              <optgroup key={grupo} label={nombre}>
                {Object.entries(TIPOS_MUEBLE).filter(([, t]) => t.grupo === grupo).map(([clave, t]) => <option key={clave} value={clave}>{t.nombre}</option>)}
              </optgroup>
            ))}
          </select>
        </div>
        <button type="button" className="btn-sec" onClick={agregar}>+ Agregar</button>
      </div>
      {aviso && <p className="error" role="alert">{aviso}</p>}
      {muebles.length === 0 && <p className="vacio">Todavía no hay muebles.</p>}
      {/* v1.48: cada grupo con su título (sin cambiar el orden guardado: `i` sigue siendo su lugar en la lista). */}
      {GRUPOS_MUEBLE.map(([grupo, nombre]) => {
        const delGrupo = muebles.map((m, i) => ({ m, i })).filter(({ m }) => (TIPOS_MUEBLE[m.tipo]?.grupo ?? 'muebles') === grupo);
        if (delGrupo.length === 0) return null;
        return (
          <div key={grupo} className="grupo-muebles">
            <h4 className="subtitulo-pared">{nombre} ({delGrupo.length})</h4>
            {delGrupo.map(({ m, i }) => (
              <Mueble key={m.id} m={m} i={i} params={params} unidad={unidad} cambiar={cambiar} onQuitar={() => quitar(m.id)} abiertaAlInicio={m.id === recien} />
            ))}
          </div>
        );
      })}
    </Tarjeta>
  );
}
