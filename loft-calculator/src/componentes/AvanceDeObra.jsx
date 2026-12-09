// ==========================================================
// AvanceDeObra (v1.146): lo que NO es un fierro, puesto o no
// ----------------------------------------------------------
// Pedido de Leandro: "tampoco puedo registrar que instalé aberturas, también
// debo poder ingresar cuando llevé muebles e instalé sanitarios, y demás".
// En Obra → Armado: aberturas, sanitarios, electrodomésticos, muebles,
// mesadas y tabiques, por grupo, con una casilla y el día de cada uno.
// La cuenta la hace motor/avanceObra.js.
// ==========================================================
import { useState } from 'react';
import { GRUPOS_OBRA, resumenAvanceObra } from '../motor/avanceObra.js';
import { hoy as fechaDeHoy } from '../motor/seguimiento.js';

const dia = (f) => (f ? f.split('-').reverse().slice(0, 2).join('/') : '');

/**
 * @param elementos  elementosDeObra(params, aberturas)
 * @param onMarcar   (claves, instalada, fecha) => error | null
 */
export default function AvanceDeObra({ elementos, onMarcar }) {
  const [abierto, setAbierto] = useState(null); // el grupo que se ve
  if (!elementos.length) return null;
  const resumen = resumenAvanceObra(elementos);
  return (
    <section className="avance-de-obra">
      <h3 className="subtitulo">Aberturas, muebles, sanitarios y demás</h3>
      <div className="grupos-avance-obra">
        {resumen.map((g) => (
          <button key={g.clave} type="button" className={`btn-ctrl${abierto === g.clave ? ' activo' : ''}`} aria-pressed={abierto === g.clave}
            onClick={() => setAbierto(abierto === g.clave ? null : g.clave)}>
            {g.nombre} <strong>{g.puestos}/{g.total}</strong>
          </button>
        ))}
      </div>
      {GRUPOS_OBRA.filter(([clave]) => clave === abierto).map(([clave, nombre]) => {
        const de = elementos.filter((e) => e.grupo === clave);
        const faltan = de.filter((e) => !e.instalada);
        return (
          <div key={clave} className="lista-avance-obra">
            <ul>
              {de.map((e) => (
                <li key={e.clave}>
                  <label className="casilla-opcional">
                    <input type="checkbox" checked={e.instalada} onChange={(ev) => onMarcar([e.clave], ev.target.checked, fechaDeHoy())} />
                    {' '}{e.nombre}
                  </label>
                  {e.instalada && (
                    <label className="dia-instalada"> el día{' '}
                      <input type="date" value={e.fecha ?? ''} max={fechaDeHoy()} onChange={(ev) => onMarcar([e.clave], true, ev.target.value || null)} />
                    </label>
                  )}
                  {e.instalada && e.fecha && <small className="detalle"> ({dia(e.fecha)})</small>}
                </li>
              ))}
            </ul>
            {faltan.length > 1 && (
              <button type="button" className="btn-mini" onClick={() => onMarcar(faltan.map((e) => e.clave), true, fechaDeHoy())}>
                ✓ Marcar las {faltan.length} que faltan de {nombre.toLowerCase()} puestas hoy</button>
            )}
          </div>
        );
      })}
    </section>
  );
}
