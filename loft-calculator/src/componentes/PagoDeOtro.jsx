// ==========================================================
// PagoDeOtro (v1.223): "lo pagó otro por mí" (y se lo debo)
// ----------------------------------------------------------
// Pedido de Leandro (26/12): los fenólicos de los dos pisos los pagó su papá;
// "no encontré cómo cargar". Va arriba de "Materiales por proveedor", en
// Finanzas, y se lee como una frase:
//   Lo pagó [Papá] $ [monto] el día [fecha] a [Maderas Itati] por [fenólicos]
// La cuenta está en motor/pagoDeOtro.js.
// ==========================================================

import { useState } from 'react';
import CampoNumero from './CampoNumero.jsx';
import { hoy } from '../motor/seguimiento.js';
import { completarFinanzas } from '../motor/finanzas.js';
import { NUEVO, errorDelPagoDeOtro, registrarPagoDeOtro } from '../motor/pagoDeOtro.js';
import { pesos } from '../motor/formato.js';

/**
 * @param proveedores  los del catálogo ({ id, nombre })
 * @param cambiarVarios [[ruta, valor], …] en un solo cambio (seguimiento y finanzas juntos)
 */
export default function PagoDeOtro({ params, proveedores = [], cambiarVarios }) {
  const finanzas = completarFinanzas(params.finanzas);
  const acreedores = finanzas.acreedores;
  // `null` = todavía no se eligió: el primero de la lista (o uno nuevo, si no hay).
  const vacio = () => ({ acreedor: null, nombreAcreedor: '', proveedor: null, nombreProveedor: '', monto: 0, fecha: hoy(), nota: '' });
  const [elegido, setD] = useState(vacio);
  const d = { ...elegido, acreedor: elegido.acreedor ?? acreedores[0]?.id ?? NUEVO, proveedor: elegido.proveedor ?? proveedores[0]?.id ?? NUEVO };
  const [aviso, setAviso] = useState(null);
  const [hecho, setHecho] = useState(null);
  const poner = (cambios) => { setD((x) => ({ ...x, ...cambios })); setAviso(null); setHecho(null); };

  const registrar = (e) => {
    e.preventDefault();
    const error = errorDelPagoDeOtro(d);
    if (error) { setAviso(error); return; }
    const r = registrarPagoDeOtro(params.seguimiento ?? { rubros: [] }, finanzas, proveedores, d);
    const problema = cambiarVarios([['seguimiento', r.seguimiento], ['finanzas', r.finanzas]]);
    if (problema) { setAviso(problema); return; }
    const quien = r.finanzas.acreedores.find((a) => a.id === r.acreedorId)?.nombre;
    const rubro = r.seguimiento.rubros.find((x) => x.id === r.rubroId)?.nombre;
    setHecho(`Listo: ${quien} pagó ${pesos(d.monto)} (${d.fecha.split('-').reverse().join('/')}) en "${rubro}". Se lo debés: está en Acreedores, abajo.`);
    setD({ ...vacio(), acreedor: r.acreedorId });
  };

  return (
    <details className="pago-rapido" open>
      <summary><strong>🤝 Lo pagó otro por mí (y se lo debo)</strong></summary>
      <form className="grid-params pago-frase" onSubmit={registrar}>
        <div className="group">
          <label>Lo pagó
            <select value={d.acreedor} onChange={(e) => poner({ acreedor: e.target.value === NUEVO ? NUEVO : Number(e.target.value) })}>
              {acreedores.map((a) => <option key={a.id} value={a.id}>{a.nombre}</option>)}
              <option value={NUEVO}>+ Otra persona (escribir)</option>
            </select>
          </label>
        </div>
        {d.acreedor === NUEVO && (
          <div className="group"><label>Nombre
            <input type="text" maxLength={60} value={d.nombreAcreedor} placeholder="ej. Papá" onChange={(e) => poner({ nombreAcreedor: e.target.value })} />
          </label></div>
        )}
        <CampoNumero etiqueta="" sufijo="$" decimales={0} valor={d.monto} onCambio={(v) => (v < 0 ? 'No puede ser negativo' : (poner({ monto: v }), null))} />
        <div className="group"><label>el día
          <input type="date" value={d.fecha} onChange={(e) => poner({ fecha: e.target.value })} />
        </label></div>
        <div className="group">
          <label>a
            <select value={d.proveedor} onChange={(e) => poner({ proveedor: e.target.value })}>
              {proveedores.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
              <option value={NUEVO}>+ Otro proveedor (escribir)</option>
            </select>
          </label>
        </div>
        {d.proveedor === NUEVO && (
          <div className="group"><label>Proveedor
            <input type="text" maxLength={60} value={d.nombreProveedor} placeholder="ej. Maderera del centro" onChange={(e) => poner({ nombreProveedor: e.target.value })} />
          </label></div>
        )}
        <div className="group"><label>por
          <input type="text" maxLength={120} value={d.nota} placeholder="ej. fenólicos de los dos pisos" onChange={(e) => poner({ nota: e.target.value })} />
        </label></div>
        <div className="group"><button type="submit" className="btn-add">Registrar (se lo debo)</button></div>
      </form>
      {aviso && <p className="error" role="alert">{aviso}</p>}
      {hecho && <p className="exito" role="status">✓ {hecho}</p>}
    </details>
  );
}
