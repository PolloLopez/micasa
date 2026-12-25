// ==========================================================
// PanelArmado (v1.83): Obra → Armado, los fierros ya puestos
// ----------------------------------------------------------
// Pedido de Leandro (23/11, ya empezó a construir): "necesito marcar qué
// fierros fueron ya instalados y confirmar medidas". Lista por zona (cada
// pared, el piso, el techo…) y por tipo (columnas, vigas…), con:
//   - Puesta y Medida ✓ en cada pieza;
//   - botones para marcar un tipo o una zona entera ("toda la pared A");
//   - la medida real si no coincide (la pieza se acorta o alarga sola).
// Lo mismo se marca tocando la pieza en el 3D (y con "🏗 Avance" se ve en
// verde lo puesto). Las cuentas están en motor/armado.js.
// ==========================================================

import { useState } from 'react';
import Tarjeta from './Tarjeta.jsx';
import FichaPlegable from './FichaPlegable.jsx';
import CampoNumero from './CampoNumero.jsx';
import NotaPlegable from './NotaPlegable.jsx';
import { gruposDeArmado, resumenDeArmado, zonaDePieza, instaladasPorDia, faltaElDia, NO_RECUERDO } from '../motor/armado.js';
import { NOMBRE_TIPO_PIEZA } from '../motor/estructura.js';
import Buscador from './Buscador.jsx';
import { filtrarPor } from '../motor/buscar.js';
import { textoDeCodigo } from '../motor/hojaDeCorte.js';

const m = (n) => n.toFixed(2).replace('.', ',');

/** Los botones de un grupo: marcar todo puesto / sacar las marcas. */
function BotonesDeGrupo({ piezas, instaladas, nombre, onMarcar }) {
  const ids = piezas.map((p) => p.id);
  return (
    <span className="botones-grupo no-print">
      {instaladas < piezas.length
        ? <button type="button" className="btn-mini" onClick={() => onMarcar(ids, 'instalada', true)} title={`Marcar puestas todas: ${nombre}`}>✓ Todo puesto</button>
        : <button type="button" className="btn-mini" onClick={() => onMarcar(ids, 'instalada', false)} title={`Desmarcar: ${nombre}`}>Desmarcar</button>}
    </span>
  );
}

/**
 * @param piezas        listarPiezas(estructura): las del 3D y la hoja de corte
 * @param avance        params.avancePiezas
 * @param nombreZona    (zona) => nombre ("Frente (A)")
 * @param codigosCorte  id → código de la hoja de corte ("2.3b")
 * @param onMarcar      (ids, 'instalada' | 'verificada', valor)
 * @param onMedidaReal  (pieza, metros) => error | null
 */
/**
 * v1.101 (Leandro: "me falta ver cuántos perfiles usé y cuántos me faltan, para comparar con la realidad y verificar
 * si es cierto"): por perfil, las barras que lleva la obra, las compradas, las empezadas (con algún corte puesto), las
 * enteras que deberían quedar en el lote y las que faltan comprar. Ver motor/usoDePerfiles.js.
 */
function UsoDePerfiles({ lista }) {
  if (!lista?.length) return null;
  const n = (x) => String(Math.round(x * 100) / 100).replace('.', ',');
  return (
    <details className="uso-perfiles" open>
      <summary><strong>Perfiles: usados, en el lote y por comprar</strong></summary>
      <div className="table-wrap">
        <table className="tabla-plano tabla-segmentos">{/* tabla-segmentos: en el celular, una ficha por perfil */}
          <thead><tr><th>Perfil</th><th className="num">Lleva la obra</th><th className="num">Compradas</th>
            <th className="num">Empezadas</th><th className="num">Enteras en el lote</th><th className="num">Faltan comprar</th><th className="num">Piezas puestas</th></tr></thead>
          <tbody>
            {lista.map((u) => (
              <tr key={`${u.perfil}|${u.largoBarra}`}>
                <td data-etiqueta="Perfil">{u.perfil}<small className="detalle"> · barra de {n(u.largoBarra)} m</small></td>
                <td className="num" data-etiqueta="Lleva la obra">{u.barras} barras</td>
                <td className="num" data-etiqueta="Compradas">{n(u.compradas)}</td>
                <td className="num" data-etiqueta="Empezadas" title="Barras con al menos un corte ya puesto">{u.empezadas}</td>
                <td className="num" data-etiqueta="Enteras en el lote" title="Compradas menos empezadas: contalas en la obra">
                  <strong>{n(u.enObra)}</strong>{u.empezadas > 0 ? <small> + sobrantes</small> : null}</td>
                <td className="num" data-etiqueta="Faltan comprar">{u.faltanComprar > 0 ? <strong className="falta">{n(u.faltanComprar)}</strong> : '✓'}{u.sobran > 0 ? <small> · sobran {n(u.sobran)}</small> : null}</td>
                <td className="num" data-etiqueta="Piezas puestas">{u.puestas} de {u.piezas}<small> · {n(u.metrosPuestos)} de {n(u.metros)} m</small></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <small className="nota">"Enteras en el lote" supone que se cortó como dice la hoja de corte (Presupuesto → Cortes): contá las
        barras enteras que tenés y comparalo. Si no coincide, puede faltar marcar piezas puestas o cargar una compra.</small>
    </details>
  );
}

/**
 * v1.130 (Leandro: "¿podría seleccionar varias manteniendo Shift…?"): una lista de piezas con casillas. Shift + clic tilda
 * (o destilda) de la última tocada a esta. `accion(ids)` = los botones, con las elegidas (o todas si no hay ninguna).
 */
function ListaElegible({ titulo, piezas, nombreDe, onVerPiezas, accion }) {
  const [elegidas, setElegidas] = useState([]);
  const [ultima, setUltima] = useState(null);
  const vigentes = elegidas.filter((id) => piezas.some((p) => p.id === id));
  const ids = vigentes.length ? vigentes : piezas.map((p) => p.id);
  const tocar = (ev, p, k) => {
    const si = !vigentes.includes(p.id);
    const rango = ev.shiftKey && ultima !== null ? piezas.slice(Math.min(ultima, k), Math.max(ultima, k) + 1).map((x) => x.id) : [p.id];
    setElegidas((ya) => (si ? [...new Set([...ya, ...rango])] : ya.filter((id) => !rango.includes(id))));
    setUltima(k);
  };
  return (
    <div className="lista-elegible">
      <h4 className="subtitulo-pared">{titulo} ({piezas.length}){vigentes.length > 0 && <small> · {vigentes.length} elegida{vigentes.length > 1 ? 's' : ''}</small>}</h4>
      <div className="fila-sostenes">
        {accion(ids)}
        {onVerPiezas && <button type="button" className="btn-mini" onClick={() => onVerPiezas(ids, titulo)}>ver {vigentes.length ? 'las elegidas' : 'todas'} en el 3D</button>}
        {vigentes.length > 0 && <button type="button" className="btn-mini" onClick={() => { setElegidas([]); setUltima(null); }}>Soltar</button>}
      </div>
      <ul className="lista-armado">
        {piezas.map((p, k) => (
          <li key={p.id} className={vigentes.includes(p.id) ? 'elegida' : ''}>
            <input type="checkbox" checked={vigentes.includes(p.id)} aria-label={`Elegir ${nombreDe(p)}`} onChange={() => {}} onClick={(ev) => tocar(ev, p, k)} />
            <span className="pieza-armado">{nombreDe(p)}</span>
            {onVerPiezas && <button type="button" className="btn-mini" onClick={() => onVerPiezas([p.id], nombreDe(p))}>ver</button>}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function PanelArmado({ piezas, avance = {}, nombreZona, codigosCorte = null, unidad, onMarcar, onMedidaReal, usoPerfiles = [], huerfanas = [], onBuscarHuerfanas, onBorrarHuerfanas,
  motivos = null, onVerPiezas = null, onVolverAMedir = null }) {
  const [soloFaltan, setSoloFaltan] = useState(false);
  const [diaParaTodas, setDiaParaTodas] = useState('');
  // v1.129: lo puesto a lo que le falta la medida verificada o el día (por zona y tipo, como la lista de abajo).
  const nombreDe = (p) => `${nombreZona(zonaDePieza(p))} · ${NOMBRE_TIPO_PIEZA[p.tipo] ?? p.tipo} · ${m(p.largo)} m${codigosCorte?.get(p.id) ? ` · corte ${textoDeCodigo(codigosCorte.get(p.id))}` : ''}`;
  const puestas = piezas.filter((p) => avance[p.id]?.instalada);
  const ordenadas = (lista) => [...lista].sort((a, b) => nombreDe(a).localeCompare(nombreDe(b), 'es'));
  const sinVerificar = ordenadas(puestas.filter((p) => !avance[p.id]?.verificada));
  const sinDia = ordenadas(puestas.filter((p) => faltaElDia(avance[p.id]))); // v1.208: "no recuerdo" ya no falta
  // v1.84: buscador (por pared, tipo, medida, código de corte o estado: "frente columna 4,33", "1.15", "falta").
  const [buscar, setBuscar] = useState('');
  const textoDe = (p) => {
    const estado = avance[p.id] ?? {};
    const codigo = codigosCorte?.get(p.id);
    return `${nombreZona(zonaDePieza(p))} ${NOMBRE_TIPO_PIEZA[p.tipo] ?? p.tipo} ${m(p.largo)} m ${codigo ? `corte ${textoDeCodigo(codigo)}` : ''} `
      + `${estado.instalada ? 'puesta instalada' : 'falta'} ${estado.verificada ? 'verificada medida' : ''} ${p.medidaReal ? 'medida en obra' : ''}`
      // v1.115: buscar por día ("día 03/12") o las que no tienen
      + ` ${estado.instalada ? (estado.fecha ? `día ${estado.fecha.split('-').reverse().join('/')}` : estado.sinFecha ? 'no recuerdo' : 'sin día') : ''}`;
  };
  const encontradas = filtrarPor(piezas, buscar, textoDe);
  const grupos = gruposDeArmado(encontradas, avance, nombreZona);
  const r = resumenDeArmado(piezas, avance);
  const porDia = instaladasPorDia(piezas, avance); // v1.115
  const onBuscar = setBuscar;
  return (
    <Tarjeta id="armado" titulo={`Estructura de hierro: ${r.instaladas} de ${r.total} piezas puestas (${r.porcentaje} %)`}>
      <div className="barra-avance" role="progressbar" aria-valuenow={r.porcentaje} aria-valuemin={0} aria-valuemax={100}>
        <span style={{ width: `${r.porcentaje}%` }} />
      </div>
      <p className="nota" role="status">{m(r.metrosInstalados)} de {m(r.metros)} m de fierro puestos · {r.verificadas} piezas con la medida verificada.
        {' '}Es el avance de la <strong>estructura de hierro</strong> (columnas, vigas, piso, techo, jabalcones…): los paneles, el OSB y las
        terminaciones se marcan en Obra → Partes.</p>
      {/* v1.114: marcas que quedaron sin pieza (cambió una medida o una unión y no se encontró dónde quedó). */}
      {huerfanas.length > 0 && (() => {
        // v1.129 (Leandro: "no entiendo qué es"): agrupadas por qué quedaron sin pieza, en palabras.
        const porMotivo = motivos ?? { eliminadas: [], repetidas: [], viejas: huerfanas, perdidas: [] };
        const sobran = [...porMotivo.eliminadas, ...porMotivo.repetidas, ...porMotivo.viejas];
        return (
          <div className="aviso-huerfanas" role="status">
            <p>⚠ <strong>{huerfanas.length} marca{huerfanas.length > 1 ? 's' : ''} de avance que no corresponde{huerfanas.length > 1 ? 'n' : ''} a
              ninguna pieza de hoy.</strong> Una "marca" es lo que tildaste de una pieza (puesta, medida ✓, medida real) y se guarda con el
              nombre de la pieza; si la pieza cambió de nombre o se eliminó, la marca queda sola. <strong>Lo puesto de las piezas de hoy no
              se pierde.</strong></p>
            <ul>
              {porMotivo.viejas.length > 0 && <li><strong>{porMotivo.viejas.length}</strong> de antes de la v1.114: no guardaban dónde estaba la pieza y son de
                cuando la obra tenía otras medidas (ej. {porMotivo.viejas.slice(0, 2).join(', ')}). Hoy esas piezas tienen otro nombre y su propia marca.</li>}
              {porMotivo.eliminadas.length > 0 && <li><strong>{porMotivo.eliminadas.length}</strong> de piezas que eliminaste ({porMotivo.eliminadas.slice(0, 2).join(', ')}{porMotivo.eliminadas.length > 2 ? '…' : ''}).</li>}
              {porMotivo.repetidas.length > 0 && <li><strong>{porMotivo.repetidas.length}</strong> repetida{porMotivo.repetidas.length > 1 ? 's' : ''}: la pieza que está en ese lugar ya tiene su marca ({porMotivo.repetidas.slice(0, 2).join(', ')}).</li>}
              {porMotivo.perdidas.length > 0 && <li>🔴 <strong>{porMotivo.perdidas.length}</strong> {porMotivo.perdidas.length === 1 ? 'que no se encontró dónde quedó: mirala' : 'que no se encontró dónde quedaron: miralas'} antes de borrar ({porMotivo.perdidas.slice(0, 4).join(', ')}).</li>}
            </ul>
            <div className="pie-acciones">
              {onBorrarHuerfanas && sobran.length > 0 && <button type="button" className="btn-sec" onClick={() => onBorrarHuerfanas(sobran)}>
                {sobran.length === 1 ? 'Borrar la que sobra' : `Borrar las ${sobran.length} que sobran`}</button>}
              {onBuscarHuerfanas && porMotivo.perdidas.length > 0 && <button type="button" className="btn-sec" onClick={onBuscarHuerfanas}>Buscar de nuevo</button>}
              {onBorrarHuerfanas && porMotivo.perdidas.length > 0 && <button type="button" className="btn-sec" onClick={() => onBorrarHuerfanas(porMotivo.perdidas)}>
                {porMotivo.perdidas.length === 1 ? 'Borrar también la no encontrada' : `Borrar también las ${porMotivo.perdidas.length} no encontradas`}</button>}
            </div>
          </div>
        );
      })()}
      {/* v1.132 (Leandro: "con los jabalcones ya instalados, reemplazalos por el nuevo formato y ponelos para que verifique
          las medidas"): los medidos con el formato viejo (de eje a eje), para volver a medirlos de cara a cara. */}
      {onVolverAMedir && (() => {
        const viejos = piezas.filter((p) => p.tipo === 'jabalcon' && (avance[p.id]?.verificada || avance[p.id]?.medidaReal));
        if (!viejos.length) return null;
        return (
          <div className="aviso-huerfanas" role="status">
            <p>🔁 <strong>{viejos.length} {viejos.length > 1 ? 'jabalcones' : 'jabalcón'} medido{viejos.length > 1 ? 's' : ''} con el formato viejo.</strong> Desde la
              v1.126 van de cara a cara (tocan la cara de la columna y la del piso o la viga) con las puntas cortadas en ángulo; lo que
              mediste antes era de eje a eje. Al volver a medirlos siguen puestos (con su día) y pasan a "sin medida ✓".</p>
            <ul className="lista-armado">
              {viejos.map((p) => (
                <li key={p.id}><span className="pieza-armado">{nombreDe(p)}{p.ladoLargo ? <small> · lado largo {m(p.ladoLargo)} m</small> : null}
                  {p.cortes?.columna ? <small> · {p.cortes.texto ?? `cortes a ${p.cortes.columna}° y ${p.cortes.viga}°`}</small> : null}
                  {avance[p.id]?.medidaReal ? <small className="marca-editada"> · medida vieja {m(avance[p.id].medidaReal)} m</small> : null}</span>
                  {onVerPiezas && <button type="button" className="btn-mini" onClick={() => onVerPiezas([p.id], nombreDe(p))}>ver</button>}</li>
              ))}
            </ul>
            <div className="pie-acciones">
              <button type="button" className="btn-sec" onClick={() => onVolverAMedir(viejos.map((p) => p.id))}>
                Pasarlos al formato nuevo y volver a medirlos</button>
            </div>
          </div>
        );
      })()}
      {/* v1.129 (Leandro: "un listado de las que ya fueron instaladas y no tienen medida verificada, como así también las
          piezas instaladas sin fecha"); v1.130 ("no los estoy encontrando fácilmente… poder seleccionarlas"): abierta de
          entrada, con casillas y Shift en las dos listas. */}
      {(sinVerificar.length > 0 || sinDia.length > 0) && (
        <FichaPlegable clave="armado:pendientes" className="rubro" abiertaAlInicio encabezado={<><strong>Puestas a las que les falta algo</strong>
          <small>{sinVerificar.length} sin medida ✓ · {sinDia.length} sin día</small></>}>
          <p className="nota">Tildá las que quieras (con <strong>Shift</strong> tildás de una a otra todas las del medio) y aplicá. Sin tildar
            ninguna, se aplica a toda la lista. También desde el 3D: <strong>🏗 Avance</strong> → "Elegir…".</p>
          {sinVerificar.length > 0 && (
            <ListaElegible titulo="Puestas sin medida verificada" piezas={sinVerificar} nombreDe={nombreDe} onVerPiezas={onVerPiezas}
              accion={(ids) => <button type="button" className="btn-mini" onClick={() => onMarcar(ids, 'verificada', true)}>Medida ✓ a {ids.length === sinVerificar.length ? `las ${ids.length}` : `las ${ids.length} elegidas`}</button>} />
          )}
          {sinDia.length > 0 && (
            <ListaElegible titulo="Puestas sin día" piezas={sinDia} nombreDe={nombreDe} onVerPiezas={onVerPiezas}
              accion={(ids) => (<>
                <label>Día <input type="date" value={diaParaTodas} onChange={(e) => setDiaParaTodas(e.target.value)} /></label>
                <button type="button" className="btn-mini" disabled={!diaParaTodas} onClick={() => onMarcar(ids, 'fecha', diaParaTodas)}>
                  Aplicar a {ids.length === sinDia.length ? `las ${ids.length}` : `las ${ids.length} elegidas`}</button>
                {/* v1.208 (Leandro: "las vigas ya están todas instaladas, pero no tengo fechas"). */}
                <button type="button" className="btn-mini" onClick={() => onMarcar(ids, 'fecha', NO_RECUERDO)}>No recuerdo el día</button>
              </>)} />
          )}
        </FichaPlegable>
      )}
      {/* v1.115 (Leandro: "elegir el día que fueron instaladas"): lo puesto cada día. */}
      {porDia.length > 0 && (
        <FichaPlegable clave="armado:porDia" className="rubro" encabezado={<><strong>Puesto por día</strong>
          <small>{porDia.filter((d) => d.fecha && d.fecha !== NO_RECUERDO).length} día{porDia.filter((d) => d.fecha && d.fecha !== NO_RECUERDO).length === 1 ? "" : "s"}{porDia.some((d) => !d.fecha) ? ' · hay piezas puestas sin día' : ''}</small></>}>
          <ul className="por-dia">
            {porDia.map((d) => (
              <li key={d.fecha ?? 'sin'}>
                <strong>{d.fecha === NO_RECUERDO ? 'No recuerdo el día' : d.fecha ? d.fecha.split('-').reverse().join('/') : 'Sin día cargado'}</strong>
                {' '}· {d.piezas} pieza{d.piezas > 1 ? 's' : ''} · {m(d.metros)} m
                {onBuscar && <button type="button" className="btn-link" onClick={() => onBuscar(d.fecha === NO_RECUERDO ? 'no recuerdo' : d.fecha ? `día ${d.fecha.split('-').reverse().join('/')}` : 'sin día')}> ver</button>}
              </li>
            ))}
          </ul>
        </FichaPlegable>
      )}
      <UsoDePerfiles lista={usoPerfiles} />
      <NotaPlegable>
        Tildá <strong>Puesta</strong> cuando la pieza ya está soldada y <strong>Medida ✓</strong> cuando la mediste en obra. Si no
        coincide, cargá la <strong>medida real</strong>: la pieza se acorta o se alarga sola (en el 3D, los planos y los cortes).
        También se marca tocando la pieza en el 3D; con <strong>🏗 Avance</strong> ves en verde lo puesto.
      </NotaPlegable>
      <Buscador valor={buscar} onCambio={setBuscar} ayuda="frente, columna, 4,33, corte 1.15, falta…" etiqueta="Buscar fierros"
        quedan={encontradas.length} total={piezas.length} />
      <label className="casilla-opcional">
        <input type="checkbox" checked={soloFaltan} onChange={(e) => setSoloFaltan(e.target.checked)} />
        Ver solo lo que falta poner
      </label>
      {buscar && encontradas.length === 0 && <p className="vacio">Ningún fierro con "{buscar}".</p>}
      {grupos.map((g) => (
        <FichaPlegable key={g.zona} clave={`armado:${g.zona}`} className="rubro"
          encabezado={<>
            <span className={`chip-estado ${g.instaladas === g.total ? 'etapa-finalizadoPagado' : g.instaladas > 0 ? 'etapa-enProceso' : 'etapa-presupuestado'}`}>
              {g.instaladas === g.total ? 'Puesto ✓' : `${g.instaladas} de ${g.total}`}</span>
            <strong>{g.nombre}</strong>
            <small>{g.total} piezas · {g.verificadas} medidas ✓</small>
          </>}>
          <div className="pie-acciones"><BotonesDeGrupo piezas={g.tipos.flatMap((t) => t.piezas)} instaladas={g.instaladas} nombre={g.nombre} onMarcar={onMarcar} /></div>
          {g.tipos.map((t) => {
            const visibles = soloFaltan ? t.piezas.filter((p) => !avance[p.id]?.instalada) : t.piezas;
            if (visibles.length === 0) return null;
            return (
              <div key={t.nombre} className="tipo-armado">
                <h4 className="subtitulo-pared">{t.nombre} <small>({t.instaladas} de {t.total} puestas)</small>
                  <BotonesDeGrupo piezas={t.piezas} instaladas={t.instaladas} nombre={`${t.nombre} de ${g.nombre}`} onMarcar={onMarcar} /></h4>
                <ul className="lista-armado">
                  {visibles.map((p) => {
                    const estado = avance[p.id] ?? {};
                    const codigo = codigosCorte?.get(p.id);
                    return (
                      <li key={p.id} className={estado.instalada ? 'puesta' : ''}>
                        <span className="pieza-armado">{m(p.largo)} m{codigo ? <small> · corte {textoDeCodigo(codigo)}</small> : null}
                          {p.medidaReal ? <small className="marca-editada"> · medida en obra (plano {m(p.largoPlano)} m)</small> : p.editada ? <small className="marca-editada"> · editada</small> : null}</span>
                        <label><input type="checkbox" checked={Boolean(estado.instalada)} onChange={(e) => onMarcar([p.id], 'instalada', e.target.checked)}
                          aria-label={`Puesta: ${t.nombre} de ${m(p.largo)} m (${g.nombre})`} /> Puesta</label>
                        {/* v1.115: el día que se puso */}
                        {estado.instalada && (
                          <input type="date" className="dia-armado" value={estado.fecha ?? ''} aria-label={`Día que se puso: ${t.nombre} de ${m(p.largo)} m`}
                            onChange={(e) => onMarcar([p.id], 'fecha', e.target.value || null)} />
                        )}
                        <label><input type="checkbox" checked={Boolean(estado.verificada)} onChange={(e) => onMarcar([p.id], 'verificada', e.target.checked)}
                          aria-label={`Medida verificada: ${t.nombre} de ${m(p.largo)} m (${g.nombre})`} /> Medida ✓</label>
                        {onMedidaReal && (
                          <CampoNumero etiqueta="Medida real" unidad={unidad} valor={estado.medidaReal ?? p.largo}
                            onCambio={(v) => (Math.abs(v - p.largo) < 0.0005 ? null : onMedidaReal(p, v))} />
                        )}
                        {onMedidaReal && estado.medidaReal && (
                          <button type="button" className="btn-mini" onClick={() => onMedidaReal(p, null)} title="Volver a la medida del cálculo">↶ la del plano</button>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </FichaPlegable>
      ))}
    </Tarjeta>
  );
}
