// ==========================================================
// PanelSeguimiento (v1.47): lo pagado, lo contratado y lo terminado
// ----------------------------------------------------------
// Arriba el resumen de la obra (presupuestado, contratado, pagado, saldo);
// abajo cada rubro con su estado, quién lo hace, el monto cerrado, sus
// fechas y sus pagos. "Armar desde el presupuesto" agrega un rubro por
// proveedor y la mano de obra (lo presupuestado se actualiza solo).
// Las cuentas están en motor/seguimiento.js; cada cambio se valida en App.
// ==========================================================

import { pesos } from '../motor/formato.js'; // v1.184.3: formatos de un solo lugar
import { useState } from 'react';
import Tarjeta from './Tarjeta.jsx';
import FichaPlegable from './FichaPlegable.jsx';
import CampoNumero from './CampoNumero.jsx';
import { juntarRubros, MEDIOS_PAGO, hoy, rubroNuevo, pagoNuevo, rubrosDesdePresupuesto, cuentasDelRubro, resumenSeguimiento,
  etapaDelRubro, estadoSegunAvance, partesDelTrabajo, conPartes } from '../motor/seguimiento.js';
import { PlanDeCuotas, EstadoDeCuotas, SelectorCuota, SelectorAcreedor } from './Cuotas.jsx';
import { esDeMateriales, esParteDeMateriales, seguimientoDe, trabajosPorContratista, contratistaNuevo } from '../motor/compras.js';
import NotaPlegable from './NotaPlegable.jsx';
import PagoRapido from './PagoRapido.jsx';
import PagoDeOtro from './PagoDeOtro.jsx';


/** Una fecha (input nativo del navegador: en el celular abre el calendario). */
function CampoFecha({ etiqueta, valor, onCambio }) {
  return (
    <div className="group">
      <label>{etiqueta}
        <input type="date" value={valor} onChange={(e) => onCambio(e.target.value)} />
      </label>
    </div>
  );
}

/** Barra de lo pagado contra lo contratado. */
function BarraPagado({ pagado, contratado }) {
  const porcentaje = contratado > 0 ? Math.min(100, (pagado / contratado) * 100) : 0;
  return (
    <div className="barra-pagado" role="img" aria-label={`Pagado ${Math.round(porcentaje)} %`}>
      <span style={{ width: `${porcentaje}%` }} />
    </div>
  );
}

function Pago({ p, ruta, cambiar, onQuitar, plan, acreedores }) {
  return (
    <li className="pago">
      <input type="date" value={p.fecha} aria-label="Fecha del pago" onChange={(e) => cambiar(`${ruta}.fecha`)(e.target.value)} />
      <CampoNumero etiqueta="" sufijo="$" decimales={0} valor={p.monto} onCambio={cambiar(`${ruta}.monto`)} />
      <select value={p.medio} aria-label="Medio de pago" onChange={(e) => cambiar(`${ruta}.medio`)(e.target.value)}>
        {MEDIOS_PAGO.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
      </select>
      <input type="text" maxLength={120} value={p.nota} placeholder="Nota (seña, cuota 2, recibo 0012…)" aria-label="Nota del pago"
        onChange={(e) => cambiar(`${ruta}.nota`)(e.target.value)} />
      <SelectorCuota plan={plan} valor={p.cuota} onCambio={cambiar(`${ruta}.cuota`)} />
      <SelectorAcreedor acreedores={acreedores} valor={p.acreedor} onCambio={cambiar(`${ruta}.acreedor`)} />
      <button type="button" className="btn-del" onClick={onQuitar} aria-label="Quitar el pago" title="Quitar">✕</button>
    </li>
  );
}

function Rubro({ r, i, partes, acreedores, cambiar, onQuitar, abiertaAlInicio, contratistas = [], compras = [], partesObra = [], avanceDeHierros = null, otros = [], onJuntar = null }) {
  const ruta = `seguimiento.rubros.${i}`;
  const c = cuentasDelRubro(r, partes, compras);
  const contratista = contratistas.find((x) => x.id === r.contratista);
  // v1.69: el trabajo de un contratista de la lista (el nombre queda también en "quién", para el PDF y los de antes).
  const elegirContratista = (v) => {
    const id = v === '' ? null : Number(v);
    const x = contratistas.find((k) => k.id === id);
    cambiar(ruta)({ ...r, contratista: id, quien: x ? x.nombre : r.quien });
  };
  const marcarPagado = () => cambiar(`${ruta}.pagos`)([...r.pagos, { ...pagoNuevo(r.pagos, c.saldo), nota: 'Pagado todo' }]);
  const agregarPago = () => {
    // Con cuotas, el pago nuevo es la próxima cuota (con lo que le falta); si no, lo que falta pagar.
    const proxima = r.cuotas ? etapaDelRubro(r, c).cuotas?.proxima : null;
    const pago = pagoNuevo(r.pagos, proxima ? Math.round(proxima.monto - proxima.pagado) : c.saldo);
    cambiar(`${ruta}.pagos`)([...r.pagos, proxima ? { ...pago, cuota: proxima.n } : pago]);
  };
  const quitarPago = (id) => cambiar(`${ruta}.pagos`)(r.pagos.filter((p) => p.id !== id));
  // v1.54: la etapa sale sola del avance (a mano) y de lo pagado. Al llegar a 100 % se anota la fecha de hoy si no
  // tenía (se puede cambiar). El estado viejo se mantiene al día para los proyectos de antes.
  // v1.222: un proveedor de materiales no tiene "% hecho": solo si está pagado o cuánto falta.
  const material = esDeMateriales(r);
  const etapa = material
    ? { etapa: c.pagadoTodo ? 'finalizadoPagado' : c.pagado > 0 ? 'enProceso' : 'presupuestado', texto: c.pagadoTodo ? 'Pagado' : c.pagado > 0 ? `Falta pagar ${pesos(c.saldo)}` : 'Sin pagos' }
    : etapaDelRubro(r, c);
  const cambiarAvance = (avance) => {
    if (!(avance >= 0 && avance <= 100)) return 'De 0 a 100 %';
    return cambiar(ruta)({ ...r, avance, estado: estadoSegunAvance(avance, r.estado),
      fechaFin: avance >= 100 && !r.fechaFin ? hoy() : r.fechaFin });
  };
  return (
    <FichaPlegable clave={`rubro:${r.id}`} className={`rubro estado-${r.estado}`} abiertaAlInicio={abiertaAlInicio}
      encabezado={<>
        <span className={`chip-estado etapa-${etapa.etapa}`}>{etapa.texto.split(' · ')[0]}</span>
        <strong>{r.nombre}</strong>{contratista && <small className="contratista-rubro"> · {contratista.nombre}</small>}
        {/* v1.104 (Leandro: "los avances de obra deberían aclarar sobre la estructura de hierro"): si el % sale del Armado, se dice. */}
        <small>{c.pagadoTodo ? 'pagado ✓' : `pagado ${pesos(c.pagado)} de ${pesos(c.contratado)}`}{r.avance > 0 && r.avance < 100
          ? (r.avanceDelArmado ? ` · estructura de hierro ${Math.round(r.avance)} % puesta` : ` · ${Math.round(r.avance)} % hecho`) : ''}</small>
      </>}
      acciones={<button type="button" className="btn-del" onClick={onQuitar} aria-label={`Quitar ${r.nombre}`} title="Quitar">✕</button>}>
      <p className="etapa-rubro" role="status">{etapa.texto}</p>
      <BarraPagado pagado={c.pagado} contratado={c.contratado} />
      {!material && <div className="barra-avance" role="img" aria-label={`Hecho ${Math.round(r.avance ?? 0)} %`}><span style={{ width: `${r.avance ?? 0}%` }} /></div>}
      <div className="grid-params">
        <div className="group">
          <label>Nombre
            <input type="text" maxLength={60} value={r.nombre} onChange={(e) => cambiar(`${ruta}.nombre`)(e.target.value)} />
          </label>
        </div>
        {esDeMateriales(r) ? (
          <div className="group">
            <label>Proveedor
              <input type="text" maxLength={60} value={r.quien} onChange={(e) => cambiar(`${ruta}.quien`)(e.target.value)} />
            </label>
          </div>
        ) : (
          <div className="group">
            <label>Contratista (quién lo hace)
              <select value={r.contratista ?? ''} onChange={(e) => elegirContratista(e.target.value)}>
                <option value="">Sin asignar</option>
                {contratistas.map((x) => <option key={x.id} value={x.id}>{x.nombre}{x.oficio ? ` · ${x.oficio}` : ''}</option>)}
              </select>
            </label>
          </div>
        )}
        {/* v1.74: qué parte de la obra es este trabajo (Pilotines ↔ el trabajo de José): se ve en Obra → Partes.
            v1.116 (Leandro: "José hace pilotines y pilar de luz, Zopapa estructura y revestimiento"): puede ser de VARIAS. */}
        {!esDeMateriales(r) && partesObra.length > 0 && (
          <fieldset className="group partes-del-trabajo">
            <legend>Partes de la obra de este trabajo <small>(podés tildar varias)</small></legend>
            {partesObra.map((p) => (
              <label key={p.clave} className="casilla-opcional">
                <input type="checkbox" checked={partesDelTrabajo(r).includes(p.clave)}
                  onChange={(e) => cambiar(ruta)(conPartes(r, e.target.checked ? [...partesDelTrabajo(r), p.clave] : partesDelTrabajo(r).filter((k) => k !== p.clave)))} />
                {p.nombre}
              </label>
            ))}
            {partesDelTrabajo(r).filter((k) => !partesObra.some((p) => p.clave === k)).map((k) => (
              <label key={k} className="casilla-opcional"><input type="checkbox" checked
                onChange={() => cambiar(ruta)(conPartes(r, partesDelTrabajo(r).filter((x) => x !== k)))} /> {k} (ya no está)</label>
            ))}
          </fieldset>
        )}
        {material ? null : r.avanceDelArmado
          ? <p className="nota">Avance: <strong>{Math.round(r.avance ?? 0)} % de la estructura de hierro</strong> puesta (los metros de fierro marcados en Obra → Armado; no cuenta paneles, OSB ni terminaciones)</p>
          : <CampoNumero etiqueta="Avance (cuánto está hecho)" sufijo="%" decimales={0} valor={r.avance ?? 0} onCambio={cambiarAvance} />}
        {/* v1.93 (Leandro: "Zopapa me dice 0 % hecho, cuando ya registré caños instalados"): el avance del herrero, del armado.
            v1.98: de los fierros de SU parte de la obra (si tiene una elegida), y si hay fierros puestos y no lo usa, se
            ofrece arriba de todo (no hacía falta buscar la casilla). */}
        {!esDeMateriales(r) && avanceDeHierros && (() => {
          const pct = avanceDeHierros(partesDelTrabajo(r)); // v1.116: de todas sus partes
          const usar = (si) => cambiar(ruta)(si
            ? { ...r, avanceDelArmado: true, avance: pct, estado: estadoSegunAvance(pct, r.estado), fechaFin: pct >= 100 && !r.fechaFin ? hoy() : r.fechaFin }
            : { ...r, avanceDelArmado: false });
          const deQue = partesDelTrabajo(r).length ? partesDelTrabajo(r).map((k) => partesObra.find((p) => p.clave === k)?.nombre ?? k).join(' y ') : 'toda la estructura de hierro';
          return (<>
            {!r.avanceDelArmado && pct > 0 && Math.round(r.avance ?? 0) !== pct && (
              <p className="aviso-armado" role="status">En Obra → Armado ya hay fierros puestos de {deQue.toLowerCase()} ({pct} %).
                {' '}<button type="button" className="btn-mini" onClick={() => usar(true)}>Usar ese avance</button></p>
            )}
            <label className="casilla-opcional">
              <input type="checkbox" checked={Boolean(r.avanceDelArmado)} onChange={(e) => usar(e.target.checked)} />
              El avance sale del Armado: estructura de hierro de {deQue.toLowerCase()} puesta (hoy {pct} %)
            </label>
          </>);
        })()}
        {!r.origen && (
          <CampoNumero etiqueta="Presupuestado" sufijo="$" decimales={0} valor={r.presupuestado} onCambio={cambiar(`${ruta}.presupuestado`)} />
        )}
        <CampoNumero etiqueta="Monto contratado" sufijo="$" decimales={0} valor={c.contratado}
          onCambio={(v) => cambiar(`${ruta}.contratado`)(v)} />
        {!material && <CampoFecha etiqueta="Fecha de contrato" valor={r.fechaContrato} onCambio={cambiar(`${ruta}.fechaContrato`)} />}
        {!material && <CampoFecha etiqueta="Terminado el" valor={r.fechaFin} onCambio={cambiar(`${ruta}.fechaFin`)} />}
      </div>
      <NotaPlegable>
        {r.origen ? `Presupuestado: ${pesos(c.presupuestado)} (sale del presupuesto, se actualiza solo)` : `Presupuestado: ${pesos(c.presupuestado)}`}
        {r.contratado !== null && r.contratado !== c.presupuestado && (<>
          {' · '}contratado {c.contratado > c.presupuestado ? 'por encima' : 'por debajo'} ({pesos(Math.abs(c.contratado - c.presupuestado))}){' '}
          <button type="button" className="btn-mini" onClick={() => cambiar(`${ruta}.contratado`)(null)}>usar lo presupuestado</button>
        </>)}
      </NotaPlegable>
      {c.sinOrigen && <p className="falta">⚠ Esta parte ya no está en el presupuesto (¿se quitó el proveedor?). Lo presupuestado queda en 0.</p>}
      <textarea className="detalle-rubro" maxLength={300} rows={2} value={r.detalle} placeholder="Detalle (qué incluye, condiciones, contacto…)"
        aria-label="Detalle" onChange={(e) => cambiar(`${ruta}.detalle`)(e.target.value)} />

      <h4 className="subtitulo-pared">Cuotas</h4>
      <PlanDeCuotas plan={r.cuotas} ruta={`${ruta}.cuotas`} cambiar={cambiar} montoSugerido={c.saldo} />
      <EstadoDeCuotas plan={r.cuotas} pagos={r.pagos} totalEsperado={c.contratado} />

      <h4 className="subtitulo-pared">Pagos</h4>
      {r.pagos.length === 0 && <p className="vacio">Sin pagos todavía.</p>}
      <ul className="lista-pagos">
        {r.pagos.map((p, k) => (
          <Pago key={p.id} p={p} ruta={`${ruta}.pagos.${k}`} cambiar={cambiar} onQuitar={() => quitarPago(p.id)} plan={r.cuotas} acreedores={acreedores} />
        ))}
      </ul>
      <p className="nota resumen-mesada" role="status">
        Pagado {pesos(c.pagado)} · {c.deMas > 0 ? `pagado de más ${pesos(c.deMas)}` : `falta ${pesos(c.saldo)}`}
      </p>
      <button type="button" className="btn-sec" onClick={agregarPago}>+ Pago</button>
      {/* v1.69: de una, lo que falta como un pago de hoy. */}
      {c.saldo > 0 && <button type="button" className="btn-sec" onClick={marcarPagado}>Marcar pagado todo ({pesos(c.saldo)})</button>}
      {c.pagado > r.pagos.reduce((a, p) => a + p.monto, 0) && (
        <NotaPlegable>Incluye {pesos(c.pagado - r.pagos.reduce((a, p) => a + p.monto, 0))} de las compras hechas a {r.quien}.</NotaPlegable>
      )}
      {/* v1.203 (auditoría 22/12, punto 8): un rubro repetido se junta con otro (pasan sus pagos y su renglón del presupuesto). */}
      {onJuntar && otros.length > 0 && (
        <label className="juntar-rubro">Es el mismo trabajo que{' '}
          <select value="" aria-label={`Juntar ${r.nombre} con otro rubro`} onChange={(e) => e.target.value && onJuntar(Number(e.target.value))}>
            <option value="">— juntarlo con… —</option>
            {otros.map((o) => <option key={o.id} value={o.id}>{o.nombre}{o.quien ? ` · ${o.quien}` : ''}</option>)}
          </select>
          <small> (sus pagos pasan a ese y este se va)</small>
        </label>
      )}
    </FichaPlegable>
  );
}

/**
 * @param partes  lo que dice el presupuesto de cada parte (partesDelPresupuesto)
 * @param precioObra el precio de la obra (cierre), para comparar
 */
export default function PanelSeguimiento({ params, partes, precioObra, cambiar, partesObra = [], avanceDeHierros = null, vista = 'trabajos', proveedores = [], cambiarVarios = null }) {
  const seguimiento = params.seguimiento ?? { rubros: [] };
  // Todos los rubros (para guardar los cambios) y los de esta vista (v1.222: trabajos acá, materiales en Finanzas).
  const rubros = seguimiento.rubros;
  const deMateriales = vista === 'materiales';
  const visto = seguimientoDe(seguimiento, vista);
  const deLaVista = visto.rubros;
  const partesDeLaVista = partes.filter((p) => esParteDeMateriales(p) === deMateriales);
  const [recien, setRecien] = useState(null);
  const [aviso, setAviso] = useState(null);
  const resumen = resumenSeguimiento(visto, partesDeLaVista);
  const faltanDelPresupuesto = partesDeLaVista.filter((p) => !rubros.some((r) => r.origen === p.origen));
  const armar = () => setAviso(cambiar('seguimiento.rubros')(rubrosDesdePresupuesto(rubros, partes)));
  const agregar = () => {
    const nuevo = rubroNuevo(rubros, {});
    setRecien(nuevo.id);
    setAviso(cambiar('seguimiento.rubros')([...rubros, nuevo]));
  };
  const quitar = (id) => cambiar('seguimiento.rubros')(rubros.filter((r) => r.id !== id));
  // v1.203: juntar dos rubros; los segmentos del cierre que se pagaban en el que se va pasan al otro.
  const juntar = (de, en) => {
    const error = cambiar('seguimiento.rubros')(juntarRubros(rubros, de, en));
    const segmentos = params.cierre?.segmentos ?? [];
    if (!error && segmentos.some((x) => x.rubro === de)) cambiar('cierre.segmentos')(segmentos.map((x) => (x.rubro === de ? { ...x, rubro: en } : x)));
    return error;
  };
  const acreedores = params.finanzas?.acreedores ?? [];
  // v1.54: en proceso primero, después lo presupuestado y al final lo finalizado (sin cambiar el orden guardado).
  const orden = { enProceso: 0, finalizadoFaltaPagar: 1, pagadoSinFinalizar: 2, presupuestado: 3, finalizadoPagado: 4 };
  const compras = seguimiento.compras ?? [];
  const contratistas = seguimiento.contratistas ?? [];
  const etapaDe = (r) => etapaDelRubro(r, cuentasDelRubro(r, partes, compras)).etapa;
  const ordenados = rubros.map((r, i) => ({ r, i })).filter(({ r }) => deLaVista.includes(r)).sort((a, b) => orden[etapaDe(a.r)] - orden[etapaDe(b.r)] || a.i - b.i);

  return (
    <Tarjeta id={deMateriales ? 'materiales-proveedores' : 'seguimiento'} titulo={deMateriales ? 'Materiales por proveedor' : 'Seguimiento de la obra'}>
      <NotaPlegable>
        {deMateriales
          ? 'Lo que se le compró y pagó a cada proveedor. Suma solo las compras de Obra → Compras hechas a ese proveedor (por el nombre); un pago que hizo otra persona por vos ("lo pagó…") queda como deuda con ella.'
          : 'Lo contratado, lo pagado (en partes o todo) y lo terminado, por trabajo. Los materiales están en 💰 Finanzas. Se guarda con el proyecto. No es contabilidad: es para saber cuánto se pagó y cuánto falta.'}
      </NotaPlegable>
      {/* v1.104 (Leandro: "ingresar de forma sencilla que le pagué a un contratista por un trabajo hecho"). */}
      {!deMateriales && <PagoRapido seguimiento={seguimiento} cambiar={cambiar} />}
      {/* v1.223 (Leandro: los fenólicos los pagó su papá, "no encontré cómo cargar"). */}
      {deMateriales && cambiarVarios && <PagoDeOtro params={params} proveedores={proveedores} cambiarVarios={cambiarVarios} />}
      <div className="resumen-seguimiento">
        <div><small>Presupuestado</small><strong>{pesos(resumen.presupuestado)}</strong></div>
        <div><small>Contratado</small><strong>{pesos(resumen.contratado)}</strong></div>
        <div><small>Pagado</small><strong>{pesos(resumen.pagado)}</strong></div>
        <div><small>Falta pagar</small><strong>{pesos(resumen.saldo)}</strong></div>
        {!deMateriales && <div><small>Finalizados</small><strong>{resumen.terminados} de {resumen.rubros}</strong></div>}
      </div>
      {resumen.rubros > 0 && <BarraPagado pagado={resumen.pagado} contratado={resumen.contratado} />}
      {!deMateriales && precioObra > 0 && Math.abs(precioObra - resumen.presupuestado) > 1 && resumen.rubros > 0 && (
        <NotaPlegable>El precio de la obra es {pesos(precioObra)}: la diferencia con lo presupuestado acá son los
          imprevistos, la ganancia y el IVA (o rubros que todavía no agregaste).</NotaPlegable>
      )}
      {deLaVista.length === 0 && <p className="vacio">{deMateriales ? 'Todavía no hay proveedores. Armalos desde el presupuesto.' : 'Todavía no hay trabajos. Armalos desde el presupuesto o agregá uno a mano.'}</p>}
      {ordenados.map(({ r, i }) => (
        <Rubro key={r.id} r={r} i={i} partes={partes} acreedores={acreedores} cambiar={cambiar} onQuitar={() => quitar(r.id)} abiertaAlInicio={r.id === recien} avanceDeHierros={avanceDeHierros}
          otros={deLaVista.filter((o) => o.id !== r.id)} onJuntar={(en) => juntar(r.id, en)}
          contratistas={contratistas} compras={compras} partesObra={partesObra} />
      ))}
      <div className="acciones-seguimiento">
        {faltanDelPresupuesto.length > 0 && (
          <button type="button" className="btn-sec" onClick={armar}
            title={`Agrega: ${faltanDelPresupuesto.map((p) => p.nombre).join(', ')}`}>
            Armar desde el presupuesto ({faltanDelPresupuesto.length})
          </button>
        )}
        {!deMateriales && <button type="button" className="btn-sec" onClick={agregar}>+ Rubro a mano</button>}
      </div>
      {aviso && <p className="error" role="alert">{aviso}</p>}
      {!deMateriales && <Contratistas seguimiento={seguimiento} partes={partes} cambiar={cambiar} onNuevoTrabajo={(id) => {
        const nombre = contratistas.find((x) => x.id === id)?.nombre ?? '';
        const nuevo = { ...rubroNuevo(rubros, {}), contratista: id, quien: nombre };
        setRecien(nuevo.id);
        setAviso(cambiar('seguimiento.rubros')([...rubros, nuevo]));
      }} />}
    </Tarjeta>
  );
}

/**
 * v1.69 (Leandro: "marcar qué contratista lo realizó y agrupar lo que hacen los distintos contratistas"): la lista de
 * contratistas, cada uno con sus datos y sus trabajos agrupados (lo contratado, lo pagado y lo que falta).
 */
function Contratistas({ seguimiento, partes, cambiar, onNuevoTrabajo }) {
  const contratistas = seguimiento.contratistas ?? [];
  const [recien, setRecien] = useState(null);
  const grupos = trabajosPorContratista(seguimiento, (r) => cuentasDelRubro(r, partes, seguimiento.compras));
  const agregar = () => {
    const nuevo = contratistaNuevo(contratistas);
    setRecien(nuevo.id);
    cambiar('seguimiento.contratistas')([...contratistas, nuevo]);
  };
  const quitar = (id) => {
    // Sus trabajos quedan sin asignar (no se borran).
    cambiar('seguimiento')({ ...seguimiento, contratistas: contratistas.filter((x) => x.id !== id),
      rubros: seguimiento.rubros.map((r) => (r.contratista === id ? { ...r, contratista: null } : r)) });
  };
  return (
    <section className="contratistas">
      <h3 className="subtitulo">Contratistas y sus trabajos</h3>
      {grupos.length === 0 && <p className="vacio">Todavía no cargaste contratistas.</p>}
      {grupos.map((g) => {
        const c = g.contratista;
        const i = c ? contratistas.findIndex((x) => x.id === c.id) : -1;
        const ruta = `seguimiento.contratistas.${i}`;
        return (
          <FichaPlegable key={c ? c.id : 'sin'} clave={`contratista:${c ? c.id : 'sin'}`} className="rubro" abiertaAlInicio={c?.id === recien}
            encabezado={<>
              <strong>{c ? c.nombre : 'Sin asignar'}</strong>
              <small>{c?.oficio ? `${c.oficio} · ` : ''}{g.trabajos.length} trabajo{g.trabajos.length === 1 ? '' : 's'} · pagado {pesos(g.pagado)} de {pesos(g.contratado)}{g.falta > 0 ? ` · falta ${pesos(g.falta)}` : ' ✓'}</small>
            </>}>
            {c && (
              <div className="grid-params">
                <div className="group"><label>Nombre<input type="text" maxLength={60} value={c.nombre} onChange={(e) => cambiar(`${ruta}.nombre`)(e.target.value)} /></label></div>
                <div className="group"><label>Oficio<input type="text" maxLength={60} value={c.oficio} placeholder="albañil, electricista, herrero…" onChange={(e) => cambiar(`${ruta}.oficio`)(e.target.value)} /></label></div>
                <div className="group"><label>Teléfono<input type="tel" maxLength={40} value={c.telefono} onChange={(e) => cambiar(`${ruta}.telefono`)(e.target.value)} /></label></div>
              </div>
            )}
            {g.trabajos.length > 0 ? (
              <table className="tabla-segmentos">
                <thead><tr><th>Trabajo</th><th className="num">Contratado</th><th className="num">Pagado</th><th className="num">Falta</th></tr></thead>
                <tbody>
                  {g.trabajos.map((t) => (
                    <tr key={t.rubro.id}><td>{t.rubro.nombre}{t.rubro.detalle ? <small> · {t.rubro.detalle}</small> : ''}</td>
                      <td className="num" data-etiqueta="Contratado">{pesos(t.contratado)}</td><td className="num" data-etiqueta="Pagado">{pesos(t.pagado)}</td><td className="num" data-etiqueta="Falta">{t.saldo > 0 ? pesos(t.saldo) : '✓'}</td></tr>
                  ))}
                </tbody>
              </table>
            ) : <p className="vacio">Sin trabajos.</p>}
            <div className="pie-acciones no-print">
              {c && <button type="button" className="btn-sec" onClick={() => onNuevoTrabajo(c.id)}>+ Trabajo para {c.nombre}</button>}
              {c && <button type="button" className="btn-del eliminar-aparte" onClick={() => quitar(c.id)}
                title="Sus trabajos quedan sin asignar">Eliminar contratista</button>}
            </div>
          </FichaPlegable>
        );
      })}
      <button type="button" className="btn-sec" onClick={agregar}>+ Contratista</button>
      <NotaPlegable>Cada trabajo (rubro) elige su contratista arriba, en su ficha. Los de materiales van por proveedor.</NotaPlegable>
    </section>
  );
}
