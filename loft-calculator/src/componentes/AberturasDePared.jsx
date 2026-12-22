// ==========================================================
// Aberturas de una pared (v1.17): cada pared muestra SUS puertas y
// ventanas, con "+ Puerta" / "+ Ventana". Cada abertura se edita
// directo (y también desde el 3D) y cada cambio se valida (que entre
// en su pared) antes de guardarse. El número (#1, #2…) es el de la
// lista completa, el mismo que se ve en el 3D.
// ==========================================================

import SelectorPerfil from './SelectorPerfil.jsx';
import EditorCarpinteria from './EditorCarpinteria.jsx'; // v1.187
import { useState } from 'react';
import CampoNumero from './CampoNumero.jsx';
import SelectorLado from './SelectorLado.jsx';
import CampoSelect from './CampoSelect.jsx';
import { validarAbertura, copiarAbertura, aberturaNueva, LARGO_MAXIMO_ETIQUETA } from '../motor/validacion.js';
import { nombreDePared } from '../motor/geometria.js';

/**
 * Una abertura con todos sus campos editables.
 * v1.27: Duplicar y Eliminar van al PIE (antes arriba, al lado del título, y el ✕ parecía "cerrar").
 * `conAcciones={false}`: sin pie (el cartel del 3D pone el suyo).
 */
/**
 * @param perfiles      (v1.33) lista de perfiles para elegir el del marco de esta abertura (sin ella no se muestra)
 * @param perfilGeneral nombre del perfil general de "Marcos de aberturas" (para la opción vacía)
 */
// v1.163: desde dónde se mide el antepecho (Paredes → "El antepecho de las ventanas se mide desde").
const DESDE_DONDE = { abajo: ' (desde la cara de abajo del borde)', arriba: ' (desde la cara de arriba del borde)', eje: ' (desde el eje del borde)' };

export function FilaAbertura({ abertura, numero, params, unidad, onActualizar, onQuitar, onDuplicar, conAcciones = true, perfiles = null, perfilGeneral = '', sugerencia = null }) {
  const [errorSelect, setErrorSelect] = useState(null);

  // Prueba el cambio: si la abertura deja de entrar, devuelve el error y no guarda.
  const cambiar = (campo) => (valor) => {
    const nueva = { ...abertura, [campo]: valor };
    if (campo === 'tipo' && valor === 'puerta') nueva.alturaAntepecho = 0; // la puerta arranca del piso
    const problema = validarAbertura(nueva, params);
    if (problema) return problema;
    onActualizar(nueva);
    return null;
  };
  const cambiarSelect = (campo) => (valor) => setErrorSelect(cambiar(campo)(valor));

  const esPuerta = abertura.tipo === 'puerta';
  return (
    <li className="abertura">
      <div className="abertura-titulo">
        <strong>#{numero} {esPuerta ? 'Puerta' : 'Ventana'}</strong>
        <span>{abertura.etiqueta?.trim() ? `“${abertura.etiqueta.trim()}” · ` : ''}{nombreDePared(abertura.lado, params)}</span>
      </div>
      {/* Etiqueta propia (v1.17), como las paredes: se ve en el 3D junto al número. */}
      <div className="etiqueta-pared">
        <label className="capa">
          <input type="checkbox" checked={abertura.mostrarEtiqueta !== false}
            aria-label={`Mostrar la etiqueta de la abertura ${numero} en el 3D`}
            onChange={(e) => cambiar('mostrarEtiqueta')(e.target.checked)} />
          Etiqueta en el 3D
        </label>
        <input type="text" className="perfil" maxLength={LARGO_MAXIMO_ETIQUETA} value={abertura.etiqueta ?? ''}
          disabled={abertura.mostrarEtiqueta === false} placeholder={`#${numero} (ej. Ventana cocina)`}
          aria-label={`Texto de la etiqueta de la abertura ${numero}`}
          onChange={(e) => cambiar('etiqueta')(e.target.value)} />
      </div>
      {/* v1.59: abertura a futuro: se arma el marco y la pared va revestida entera (el día de mañana se corta y se pone). */}
      <label className="casilla-opcional">
        <input type="checkbox" checked={abertura.futura === true}
          onChange={(e) => setErrorSelect(cambiar('futura')(e.target.checked))} />
        A futuro: solo el marco, revestida entera (se corta y se coloca después)
      </label>
      {/* v1.28: travesaños hasta las columnas, a la altura del dintel y del antepecho. */}
      <label className="casilla-opcional">
        <input type="checkbox" checked={abertura.travesanos === true}
          onChange={(e) => setErrorSelect(cambiar('travesanos')(e.target.checked))} />
        Travesaños hasta las columnas (arriba{abertura.tipo === 'puerta' ? '' : ' y abajo'})
      </label>
      <div className="grid-params">
        <CampoSelect etiqueta="Tipo" valor={abertura.tipo} onCambio={cambiarSelect('tipo')}
          opciones={[['ventana', 'Ventana'], ['puerta', 'Puerta']]} />
        <SelectorLado etiqueta="Pared (para pasarla a otra)" valor={abertura.lado} params={params} onCambio={cambiar('lado')} />
        <CampoSelect etiqueta="Medir desde" valor={abertura.ladoReferencia} onCambio={cambiarSelect('ladoReferencia')}
          opciones={[['izquierda', 'Esquina izquierda'], ['derecha', 'Esquina derecha']]} />
        {/* v1.180 (Leandro: "Dist. a esquina … es confuso"): de qué esquina y hasta dónde, dicho en la etiqueta. */}
        <CampoNumero etiqueta={`Desde la esquina ${abertura.ladoReferencia === 'derecha' ? 'derecha' : 'izquierda'} hasta el costado de la abertura`} unidad={unidad} valor={abertura.offsetHorizontal} onCambio={cambiar('offsetHorizontal')} />
        <CampoNumero etiqueta="Ancho" unidad={unidad} valor={abertura.ancho} onCambio={cambiar('ancho')} />
        <CampoNumero etiqueta="Alto" unidad={unidad} valor={abertura.alto} onCambio={cambiar('alto')} />
        {!esPuerta && (
          <CampoNumero etiqueta={`Antepecho${DESDE_DONDE[params.referenciaAntepecho] ?? ''}`} unidad={unidad} valor={abertura.alturaAntepecho} onCambio={cambiar('alturaAntepecho')} />
        )}
        {/* v1.34: qué queda entero en el marco de esta abertura (las uniones de la red, ver Materiales → Uniones). */}
        <CampoSelect etiqueta="En el marco quedan enteros" valor={abertura.marcoEntero ?? 'jambas'} onCambio={cambiarSelect('marcoEntero')}
          opciones={[['jambas', 'Las jambas (dintel y alféizar entre ellas)'], ['dintel', 'Dintel y alféizar (jambas cortadas)']]} />
        {/* v1.33: el marco (jambas, dintel, alféizar) con su propio perfil, o el general de Marcos de aberturas. */}
        {perfiles && (
          <SelectorPerfil etiqueta="Perfil del marco" valor={abertura.perfilMarco ?? ''} perfiles={perfiles}
            opcionGeneral={`General${perfilGeneral ? `: ${perfilGeneral.replace('Caño estructural ', 'Caño ')}` : ''}`}
            onElegir={(id) => setErrorSelect(cambiar('perfilMarco')(id ?? ''))} />
        )}
      </div>
      {errorSelect && <p className="error" role="alert">{errorSelect}</p>}
      {/* v1.187 (Leandro: "las aberturas en el 3D son vidrios prácticamente: hay de dos hojas, cuatro, en 6 bloques, tragaluces,
          con bisagras, corredizas, paño fijo, ciega, vidrio repartido y combinaciones"). */}
      {!abertura.futura && <EditorCarpinteria abertura={abertura} onCambiar={(carpinteria) => { onActualizar({ ...abertura, carpinteria }); return null; }} />}
      {/* v1.63: correrla para que su borde caiga en una junta de los paneles (menos recortes). */}
      {sugerencia && (
        <p className="nota sugerencia-paneles">
          💡 Corriéndola {Math.round(Math.abs(sugerencia.correr) * 100)} cm a la {sugerencia.correr > 0 ? 'derecha' : 'izquierda'} (vista desde afuera)
          {' '}su borde cae en una junta de los paneles: te ahorrás {sugerencia.ahorroM2.toFixed(2).replace('.', ',')} m² de panel.{' '}
          <button type="button" className="btn-mini" onClick={() => {
            // La distancia se mide desde la esquina elegida: desde la derecha, correr a la derecha la achica.
            const d = abertura.ladoReferencia === 'derecha' ? -sugerencia.correr : sugerencia.correr;
            setErrorSelect(cambiar('offsetHorizontal')(Math.round((abertura.offsetHorizontal + d) * 1000) / 1000));
          }}>Correrla</button>
        </p>
      )}
      {conAcciones && (
        <div className="pie-acciones no-print">
          <button className="btn-sec btn-chico" onClick={() => onDuplicar(abertura)} title="Crea una igual al lado (después la podés mover o pasar a otra pared)">
            Duplicar
          </button>
          <button className="btn-del eliminar-aparte" onClick={() => onQuitar(abertura.id)} aria-label={`Eliminar abertura ${numero}`}>Eliminar</button>
        </div>
      )}
    </li>
  );
}

/**
 * Lista de aberturas de UNA pared, con sus botones para agregar.
 * @param aberturas todas las aberturas (para numerar igual que el 3D y no superponer)
 */
export default function AberturasDePared({ lado, aberturas, params, unidad, onAgregar, onActualizar, onQuitar, perfiles = null, perfilGeneral = '', sugerencias = {} }) {
  const [error, setError] = useState(null);
  const deEstaPared = aberturas.map((op, i) => ({ op, numero: i + 1 })).filter(({ op }) => op.lado === lado);

  const agregar = (tipo) => {
    const resultado = aberturaNueva(tipo, lado, aberturas, params, Date.now());
    setError(resultado.error ?? null);
    if (resultado.abertura) onAgregar(resultado.abertura);
  };

  /** Duplicar: la copia va al lado si entra (ver copiarAbertura). */
  const duplicar = (abertura) => {
    setError(null);
    const copia = copiarAbertura(abertura, aberturas, params, Date.now());
    if (validarAbertura(copia, params)) return;
    onAgregar(copia);
  };

  return (
    <div className="aberturas-pared">
      <h4 className="subtitulo">Aberturas ({deEstaPared.length})</h4>
      {deEstaPared.length > 0 && (
        <ul className="opening-list">
          {deEstaPared.map(({ op, numero }) => (
            <FilaAbertura key={op.id} abertura={op} numero={numero} params={params} unidad={unidad}
              onActualizar={onActualizar} onQuitar={onQuitar} onDuplicar={duplicar} perfiles={perfiles} perfilGeneral={perfilGeneral}
              sugerencia={sugerencias[op.id] ?? null} />
          ))}
        </ul>
      )}
      {error && <p className="error" role="alert">{error}</p>}
      <div className="acciones-montaje no-print">
        <button className="btn-sec" onClick={() => agregar('puerta')}>+ Puerta</button>
        <button className="btn-sec" onClick={() => agregar('ventana')}>+ Ventana</button>
      </div>
    </div>
  );
}
