// ==========================================================
// IndicadorObra (v1.106): firmeza y avance siempre a la vista, en un rincón
// ----------------------------------------------------------
// Pedido de Leandro (29/11): "la firmeza y el avance de obra deberían verse
// permanentemente en un rincón". Un cartelito fijo abajo a la derecha (en el
// celular, abajo a la izquierda, arriba de las pestañas), en cualquier pestaña:
//   🔩 la estructura de hierro puesta (% de los metros, de Obra → Armado);
//   🟢/🟡/🔴 la firmeza de la obra terminada (la peor dirección del viento).
// v1.107 (Leandro: "al hacer clic debe mostrar las sugerencias para mejorar;
// tener en cuenta lo que falta instalar, qué firmeza quedaría con paneles y
// demás perfiles"): al tocarlo se abre un panel con la firmeza HOY (con lo
// puesto), TERMINADA (todo lo cargado) y CON PANELES (aproximado), en % de lo
// necesario, y las sugerencias para cada pared floja, con "Aplicar".
// ==========================================================

import { useMemo, useState } from 'react';
import { useEstadoGuardado } from '../hooks/useEstadoGuardado.js';

const SEMAFORO = { firme: '🟢', aceptable: '🟡', floja: '🔴' };
const TEXTO = { firme: 'firme', aceptable: 'aceptable', floja: 'floja' };
const mm = (n) => (Number.isFinite(n) ? `${n < 10 ? n.toFixed(1).replace('.', ',') : Math.round(n)} mm` : '—');
const pct = (n) => `${n > 999 ? '+999' : n} %`;
// v1.123 (Leandro: "no entiendo el 999 % y qué es lo que se mueve, si está quedando floja o firme"): en palabras.
const veces = (f) => (f / 100).toFixed(1).replace('.', ',').replace(',0', '');
// v1.159: en palabras simples cuánto le falta (o le sobra).
const falta = (f) => (f >= 100 ? `aguanta ${veces(f)} veces lo necesario` : f >= 50 ? `le falta ${100 - f} % (aguanta ${f} %)`
  : `aguanta solo ${f} %: necesita ${veces(Math.round(10000 / Math.max(f, 1)))} veces más`);
const m = (n) => n.toFixed(2).replace('.', ',');
/** Lo que se tolera que se corra lo alto de la pared (alto/300), sacado de su movimiento y su firmeza. */
const tolerable = (desplazamiento, firmeza) => (firmeza > 0 ? (desplazamiento * firmeza) / 100 : null);

/** v1.165: las piezas que agrega una sugerencia, con su lugar en la pared (hasta 6; el resto, contadas). */
function QueAgrega({ lista = [] }) {
  if (!lista.length) return null;
  return (
    <ul className="refuerzo-agrega">
      {lista.slice(0, 6).map((t, i) => <li key={`${i}-${t}`}>＋ {t}</li>)}
      {lista.length > 6 && <li>… y {lista.length - 6} más (tocá "Ver" para verlas todas en el 3D)</li>}
    </ul>
  );
}

/** Una fila de escenario: cómo queda la peor dirección. */
function Escenario({ titulo, detalle, r }) {
  if (!r) return null;
  return (
    <tr>
      <td>{titulo}<br /><small>{detalle}</small></td>
      <td className="num">{SEMAFORO[r.peor.estado]} <strong>{pct(r.peor.firmeza)}</strong><br /><small>{mm(r.peor.desplazamiento)}</small></td>
    </tr>
  );
}

/**
 * @param avance        { porcentaje, instaladas, total } de la estructura de hierro, o null
 * @param rigidez       la de la obra terminada (todo lo cargado, sin paneles)
 * @param rigidezHoy    con lo puesto en obra
 * @param rigidezPaneles terminada y con los paneles (aproximado)
 * @param calcularSugerencias () => sugerenciasDeFirmeza(…) (se calcula al abrir: regenera la obra con cada refuerzo)
 * @param onAplicar     (cambios) => void
 */
export default function IndicadorObra({ avance, rigidez, rigidezHoy = null, rigidezPaneles = null, conPaneles = false, calcularSugerencias = null, onAplicar,
  nombreDe = (l) => l, onIrAvance, onIrFirmeza, asoman = [], onVerPiezas = null, describir = (p) => p.id, onColocar = null, onVer = null,
  repetidos = [], onSacarRepetidos = null, refuerzosSueltos = [], sinSoldar = [], noCierran = [],
  detallePaneles = 'además, los paneles atornillados (aproximado)' }) {
  const [chico, setChico] = useEstadoGuardado('indicadorObraChico', false, (v) => typeof v === 'boolean');
  const [abierto, setAbierto] = useState(false);
  // v1.181 (Leandro: "quiero evitar diagonales largas; busco sugerencias de jabalcones cortos"): de fábrica, solo cortos.
  const [soloCortas, setSoloCortas] = useEstadoGuardado('firmezaSoloCortas', true, (v) => typeof v === 'boolean');
  const sugerencias = useMemo(() => (abierto && calcularSugerencias ? calcularSugerencias({ soloCortas }) : []), [abierto, calcularSugerencias, soloCortas]);
  if (!avance && !rigidez && asoman.length === 0 && repetidos.length === 0 && sinSoldar.length === 0) return null;
  // v1.208: las piezas de cada aviso, sin repetir (una pieza con sus dos puntas sueltas cuenta una vez).
  const idsSinSoldar = [...new Set(sinSoldar.map((x) => x.pieza.id))];
  const idsCorridas = [...new Set(noCierran.map((x) => x.id))];
  const piezasAsoman = new Set(asoman.map((a) => a.pieza.id)).size; // v1.210: piezas, no avisos (una correa sobre dos chapas es una)
  const enOrden = asoman.length === 0 && sinSoldar.length === 0 && noCierran.length === 0;
  // v1.216 (Leandro: "es imposible que, sumándole las chapas atornilladas, siga siendo 24 % de firme"): si las paredes
  // llevan paneles, el número de arriba es el de la obra terminada CON los paneles atornillados (los otros, en el panel).
  const usarPaneles = conPaneles && Boolean(rigidezPaneles?.peor);
  const peor = (usarPaneles ? rigidezPaneles : rigidez)?.peor;
  return (
    <aside className={`indicador-obra no-print${chico ? ' chico' : ''}`} aria-label="Avance y firmeza de la obra">
      {abierto && (
        <div className="panel-indicador" role="dialog" aria-label="Avance, firmeza y sugerencias">
          <div className="titulo-panel-indicador"><strong>Cómo va la obra</strong>
            <button type="button" className="btn-cerrar" onClick={() => setAbierto(false)} aria-label="Cerrar">✕</button></div>
          {avance && (
            <p>🔩 Estructura de hierro: <strong>{avance.porcentaje} %</strong> puesta ({avance.instaladas} de {avance.total} piezas).
              {' '}<button type="button" className="btn-mini" onClick={() => { setAbierto(false); onIrAvance(); }}>Ir al Armado</button></p>
          )}
          {/* v1.135 (Leandro: "hay jabalcones duplicados, no puede pasar eso… así no hay superposiciones de materiales"). */}
          {repetidos.length > 0 && (
            <div className="asoman repetidos">
              <h4 className="subtitulo-pared">⚠ {repetidos.length} jabalc{repetidos.length > 1 ? 'ones o diagonales repetidos' : 'ón o diagonal repetido'} (uno encima del otro)</h4>
              <ul>
                {repetidos.slice(0, 15).map((r) => (
                  <li key={r.sobra.id}>{describir(r.sobra)} está encima de {describir(r.queda)}
                    {onVerPiezas && <> <button type="button" className="btn-mini" onClick={() => { setAbierto(false); onVerPiezas([r.queda.id, r.sobra.id], 'Repetidos'); }}>ver</button></>}
                    {onSacarRepetidos && <> <button type="button" className="btn-mini" onClick={() => onSacarRepetidos([r])}>Sacar el de más</button></>}</li>
                ))}
              </ul>
              {repetidos.length > 15 && <small>… y {repetidos.length - 15} más.</small>}
              {onVerPiezas && <button type="button" className="btn-mini" onClick={() => { setAbierto(false); onVerPiezas(repetidos.flatMap((r) => [r.queda.id, r.sobra.id]), 'Jabalcones repetidos'); }}>Ver todos en el 3D</button>}
              {onSacarRepetidos && <button type="button" className="btn-mini" onClick={() => onSacarRepetidos(repetidos)}>Sacar todos los de más</button>}
              <small className="nota">Ocupan el mismo lugar: se comprarían y cortarían dos caños donde va uno. Se queda el que ya está puesto
                en obra (o el que pusiste vos) y se saca el otro; se puede volver con Ctrl+Z o en Piezas a mano.</small>
            </div>
          )}
          {/* v1.119 (Leandro: "perfiles que se ven arriba del revestimiento… alertarme cuáles están mal instalados"). */}
          {asoman.length > 0 && (
            <div className="asoman">
              <h4 className="subtitulo-pared">⚠ {asoman.length} perfil{asoman.length > 1 ? 'es se salen' : ' se sale'} de la chapa</h4>
              <ul>
                {asoman.slice(0, 15).map((a) => (
                  <li key={`${a.pieza.id}-${a.donde}`}>{describir(a.pieza)}: <strong>{a.texto}</strong>
                    {onVerPiezas && <> <button type="button" className="btn-mini" onClick={() => { setAbierto(false); onVerPiezas([a.pieza.id], describir(a.pieza)); }}>ver</button></>}
                    {onColocar && <> <button type="button" className="btn-mini" onClick={() => onColocar([a])} title="La corre hacia adentro lo que asoma">Colocar entre perfiles</button></>}</li>
                ))}
              </ul>
              {asoman.length > 15 && <small>… y {asoman.length - 15} más.</small>}
              {onVerPiezas && <button type="button" className="btn-mini" onClick={() => { setAbierto(false); onVerPiezas(asoman.map((a) => a.pieza.id), 'Asoman del revestimiento'); }}>Ver todas en el 3D</button>}
              {/* v1.121 (Leandro: "quiero poder seleccionar 'Colocar entre perfiles' y que las medidas se adapten"). */}
              {onColocar && <button type="button" className="btn-mini" onClick={() => onColocar(asoman)}>Colocar todas entre perfiles</button>}
              <small className="nota">Están más afuera (o más arriba) que la cara de adentro del panel. "Colocar entre perfiles" las corre
                hacia adentro lo justo (queda como pieza editada: se deshace en Piezas a mano o con Ctrl+Z) y los largos se adaptan
                solos a lo que crucen. Si alguna en la obra va así, dejala y corregí lo demás.</small>
            </div>
          )}
          {rigidez && (<>
            <table className="tabla-plano tabla-escenarios">
              <thead><tr><th>Firmeza con viento fuerte</th><th className="num">De lo necesario</th></tr></thead>
              <tbody>
                <Escenario titulo="Hoy" detalle="con lo que ya está puesto (Armado)" r={rigidezHoy} />
                <Escenario titulo="Terminada" detalle="todo lo cargado: columnas, perfiles, cruces, jabalcones y diagonales" r={rigidez} />
                <Escenario titulo="Terminada con paneles" detalle={detallePaneles} r={rigidezPaneles} />
              </tbody>
            </table>
            {/* v1.121: diagonales que van a quedar cortadas por una ventana o puerta (no se cuentan). */}
            {(rigidez.paredes ?? []).some((p) => p.cortadas?.length) && (
              <p className="aviso">⚠ {(rigidez.paredes ?? []).reduce((a, p) => a + (p.cortadas?.length ?? 0), 0)} diagonal(es) o jabalcón(es) pasan por una ventana o
                puerta ({(rigidez.paredes ?? []).filter((p) => p.cortadas?.length).map((p) => nombreDe(p.lado)).join(', ')}): con el marco quedan
                cortadas y no traban, así que no se cuentan. Movelas a un vano sin aberturas.</p>
            )}
            {/* v1.159 (Leandro: "no entiendo: cuando dice floja 50 %, ¿hay que agregar diagonales o quitar? Mejorá los mensajes,
                que sean más sencillos y den sugerencias"): primero qué significa el %, después cada pared en 3 renglones. */}
            <p className="nota explicacion-firmeza">El % es <strong>cuánto aguanta la pared de lo que hace falta</strong> con viento fuerte:
              100 % o más está bien; menos de 100 % le falta. Para subirlo siempre se <strong>agrega</strong> (diagonales, jabalcones,
              caño más grueso, paneles atornillados): sacar piezas nunca la hace más firme. Orientativo: no reemplaza a un ingeniero.</p>
            {/* v1.165 (Leandro: "no veo claro qué debería agregar, ni vertical, ni horizontal ni jabalcón"). */}
            <p className="nota">Lo que traba una pared contra el viento es lo que va <strong>en diagonal</strong> (diagonales, cruces y
              jabalcones): un rectángulo de caños solo (verticales y horizontales) se deforma como un paralelogramo. Agregar verticales u
              horizontales casi no suma; sirven para <strong>hacerle lugar</strong> a una diagonal (ej. una vertical al lado de una ventana
              arma un vano nuevo donde entra un jabalcón).</p>
            {/* v1.161: los jabalcones o diagonales con una punta suelta no se cuentan (no traban). */}
            {refuerzosSueltos.length > 0 && (
              <p className="aviso">⚠ {refuerzosSueltos.length === 1 ? '1 jabalcón o diagonal' : `${refuerzosSueltos.length} jabalcones o diagonales`} no
                {refuerzosSueltos.length === 1 ? ' cuenta' : ' cuentan'} para la firmeza porque una punta no toca nada
                ({[...new Set(refuerzosSueltos.map((p) => p.grupos?.[0]).filter(Boolean))].map(nombreDe).join(', ')}). Pegalos en
                "⚠ sin soldar" del 3D y la firmeza sube.</p>
            )}
            <h4 className="subtitulo-pared">Para mejorar</h4>
            <label className="casilla-opcional">
              <input type="checkbox" checked={soloCortas} onChange={(e) => setSoloCortas(e.target.checked)} />
              Solo jabalcones cortos (sin diagonales largas ni cruces de columna a columna)
            </label>
            {sugerencias.length === 0 && <p>Terminada, todas las paredes quedan 🟢 firmes. Nada que sumar.</p>}
            <ul className="sugerencias-firmeza">
              {sugerencias.map((s) => {
                const tope = tolerable(s.desplazamiento, s.firmeza);
                const conPaneles = rigidezPaneles?.paredes?.find((p) => p.lado === s.lado);
                return (
                  <li key={s.lado}>
                    <strong>{nombreDe(s.lado)}: {SEMAFORO[s.estado]} {TEXTO[s.estado]}, {falta(s.firmeza)}</strong>
                    <br /><small>Con viento fuerte, arriba se movería {mm(s.desplazamiento)}{tope !== null && <> (lo aceptable es hasta {mm(tope)})</>}
                      {s.plantaFloja && <>. Lo flojo es la <strong>planta de {s.plantaFloja.arriba ? 'arriba' : 'abajo'}</strong> ({m(s.plantaFloja.desde)} a {m(s.plantaFloja.hasta)} m)</>}.</small>
                    {s.opciones.length > 0 ? (<>
                      <br /><small>Qué hacer (lo que más ayuda primero):</small>
                      <ol>
                        {s.opciones.slice(0, 3).map((o) => (
                          <li key={o.clave}>{o.corta ? '' : '↕ '}{o.texto} → {SEMAFORO[o.estado]} <strong>{pct(o.firmeza)}</strong>
                            <small> ({o.firmeza >= 100 ? 'alcanza' : `todavía ${falta(o.firmeza)}`})</small>
                            {/* v1.129: "Ver" muestra cómo quedaría en el 3D antes de aplicarlo. */}
                            {onVer && <> <button type="button" className="btn-mini" onClick={() => { setAbierto(false); onVer(o.cambios, `${o.texto} (${nombreDe(s.lado)})`); }}>Ver</button></>}
                            {' '}<button type="button" className="btn-mini" onClick={() => onAplicar(o.cambios)}>Aplicar</button>
                            {/* v1.165 (Leandro: "no veo claro qué debería agregar"): pieza por pieza, qué y dónde. */}
                            <QueAgrega lista={o.agrega} /></li>
                        ))}
                      </ol>
                      {s.opciones[0].firmeza < 100 && <small>Con eso solo no alcanza: sumá otra cosa ({soloCortas
                        ? <>una vertical o una faja nueva arma más esquinas donde entran jabalcones cortos en la {s.plantaFloja?.arriba ? 'planta de arriba' : 'planta de abajo'}</>
                        : <>correr una faja o una ventana para hacer lugar a una diagonal en la {s.plantaFloja?.arriba ? 'planta de arriba' : 'planta de abajo'}</>}, o atornillar bien los paneles
                        {conPaneles && <>: con paneles quedaría {SEMAFORO[conPaneles.estado]} <strong>{pct(conPaneles.firmeza)}</strong></>}).</small>}
                    </>) : (
                      <><br /><small>Qué hacer: no entra {soloCortas ? 'ningún jabalcón' : 'ninguna diagonal ni jabalcón'} sin chocar con ventanas, fajas o jabalcones que ya están.
                        {' '}Opciones: {soloCortas ? 'agregar una vertical o una faja que arme esquinas nuevas para jabalcones cortos' : 'correr una faja o una ventana para hacer lugar a una diagonal'} en la {s.plantaFloja?.arriba ? 'planta de arriba' : 'planta de abajo'},
                        {' '}o atornillar bien los paneles
                        {conPaneles && <> (con paneles quedaría {SEMAFORO[conPaneles.estado]} <strong>{pct(conPaneles.firmeza)}</strong>)</>},
                        {' '}o un caño más grueso en sus columnas (cargá uno más grande que el de hoy en la lista de perfiles y la app lo prueba acá).</small></>
                    )}
                    {/* v1.165: la planta floja vano por vano (entre columnas), para ver dónde entra una diagonal. */}
                    {(s.vanos ?? []).length > 0 && (
                      <details className="vanos-planta">
                        <summary><small>La planta {s.plantaFloja ? (s.plantaFloja.arriba ? 'de arriba' : 'de abajo') : ''} vano por vano (entre columnas): dónde entra{soloCortas ? 'n jabalcones cortos' : ' una diagonal'}</small></summary>
                        <ul className="refuerzo-agrega">{s.vanos.map((v) => <li key={v.desde}>{v.texto}</li>)}</ul>
                      </details>
                    )}
                    {/* v1.165: lo que más ayudaría pero choca con una ventana o puerta: qué pieza y contra qué (para saber qué correr). */}
                    {(s.queChocan ?? []).length > 0 && (s.opciones.length === 0 || s.opciones[0].firmeza < 100) && (
                      <div className="que-chocan">
                        <small>Lo que más ayudaría, pero <strong>no entra</strong> como está hoy:</small>
                        <ul>
                          {s.queChocan.map((o) => (
                            <li key={o.clave}>{o.texto} → {SEMAFORO[o.estado]} <strong>{pct(o.firmeza)}</strong>
                              {onVer && <> <button type="button" className="btn-mini" onClick={() => { setAbierto(false); onVer(o.cambios, `${o.texto} (${nombreDe(s.lado)})`); }}>Ver</button></>}
                              <ul className="refuerzo-agrega">{o.choques.slice(0, 4).map((c) => <li key={c}>⛔ {c}</li>)}</ul></li>
                          ))}
                        </ul>
                        <small>Si corrés esa abertura (o la achicás) para dejar libre ese lugar, la diagonal entra y la pared llega a ese %.</small>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
            <p className="nota">Las medidas sobre la pared son desde la esquina izquierda <strong>mirándola desde afuera</strong> (como las
              aberturas); las alturas, desde el eje del borde de piso. "Ver" te la muestra en el 3D antes de aplicarla.</p>
            <button type="button" className="btn-mini" onClick={() => { setAbierto(false); onIrFirmeza(); }}>Ver el detalle por pared</button>
          </>)}
        </div>
      )}
      {avance && (
        <button type="button" className="dato-indicador" onClick={() => setAbierto(!abierto)} aria-expanded={abierto}
          title={`Estructura de hierro: ${avance.instaladas} de ${avance.total} piezas puestas. Tocá para ver la firmeza y qué mejorar`}>
          🔩{!chico && <> Hierro <strong>{avance.porcentaje} %</strong></>}
          {!chico && <span className="barrita"><span style={{ width: `${avance.porcentaje}%` }} /></span>}
        </button>
      )}
      {peor && (
        <button type="button" className="dato-indicador" onClick={() => setAbierto(!abierto)} aria-expanded={abierto}
          title={`Terminada${usarPaneles ? ' con los paneles atornillados' : ''}, con viento fuerte se movería ${mm(peor.desplazamiento)} arriba (${pct(peor.firmeza)} de lo necesario). Tocá para ver qué mejorar`}>
          {SEMAFORO[peor.estado]}{!chico && <> <strong>{TEXTO[peor.estado]}</strong> <small>{pct(peor.firmeza)}</small></>}
        </button>
      )}
      {asoman.length > 0 && (
        <button type="button" className="dato-indicador alerta-asoman" onClick={() => setAbierto(!abierto)} aria-expanded={abierto}
          title={`${piezasAsoman} perfiles asoman del revestimiento o se salen de la chapa medida. Tocá para ver cuáles`}>
          ⚠{!chico && <> <strong>{piezasAsoman}</strong> fuera de la chapa</>}
        </button>
      )}
      {/* v1.208 (Leandro: "tener siempre a la vista si me salgo de las medidas, o me queda sin soldar algo"). */}
      {idsSinSoldar.length > 0 && (
        <button type="button" className="dato-indicador alerta-asoman" onClick={() => onVerPiezas?.(idsSinSoldar, 'Sin soldar')}
          title={`${idsSinSoldar.length} piezas con una punta que no toca nada (no hay dónde soldarla). Tocá para verlas en el 3D`}>
          🔥{!chico && <> <strong>{idsSinSoldar.length}</strong> sin soldar</>}
        </button>
      )}
      {idsCorridas.length > 0 && (
        <button type="button" className="dato-indicador alerta-asoman" onClick={() => onVerPiezas?.(idsCorridas, 'Corridas de su medida')}
          title={`${idsCorridas.length} piezas se movieron desde que las verificaste o quedaron corridas de la altura de Estructura. Tocá para verlas`}>
          📐{!chico && <> <strong>{idsCorridas.length}</strong> corridas</>}
        </button>
      )}
      {enOrden && (
        <span className="dato-indicador en-orden" title="Ninguna pieza asoma de la chapa, ni queda sin soldar ni corrida de su medida">
          ✓{!chico && <> en medida</>}
        </span>
      )}
      {repetidos.length > 0 && (
        <button type="button" className="dato-indicador alerta-asoman alerta-repetidos" onClick={() => setAbierto(!abierto)} aria-expanded={abierto}
          title={`${repetidos.length} jabalcones o diagonales repetidos (uno encima del otro). Tocá para ver cuáles`}>
          ⚠{!chico && <> <strong>{repetidos.length}</strong> repetidos</>}
        </button>
      )}
      <button type="button" className="btn-plegar-indicador" onClick={() => setChico(!chico)}
        aria-label={chico ? 'Agrandar el avance y la firmeza' : 'Achicar el avance y la firmeza'}>{chico ? '▸' : '◂'}</button>
    </aside>
  );
}
