// ==========================================================
// PanelRigidez (v1.103): ¿qué tan firme queda la estructura? (orientativo)
// ----------------------------------------------------------
// Pedido de Leandro (28/11): "el sistema debe decir qué tan rígida está
// quedando la estructura y cuán firme va a quedar". Eligió un semáforo por
// pared y el total de la obra en las dos direcciones del viento. Cuenta las
// columnas, las cruces y los jabalcones (no los paneles). La cuenta y sus
// límites están explicados en motor/rigidez.js.
// ==========================================================

import CampoNumero from './CampoNumero.jsx';
import NotaPlegable from './NotaPlegable.jsx';
import { useMemo } from 'react';
import { LIMITES_JABALCON, medidasJabalcon, largoJabalcon } from '../motor/jabalcones.js';
import { completarPaneles, rigidezDeTornillo } from '../motor/panelesAtornillados.js'; // v1.167

const SEMAFORO = { firme: ['🟢', 'Firme'], aceptable: ['🟡', 'Aceptable'], floja: ['🔴', 'Floja'] };
const mm = (n) => (Number.isFinite(n) ? `${n < 10 ? n.toFixed(1).replace('.', ',') : Math.round(n)} mm` : 'sin nada que la sostenga');
const NOMBRE_DIRECCION = { frente: 'Viento contra el frente (lo toman los costados)', costado: 'Viento contra un costado (lo toman frente y fondo)' };

/** Qué traba la pared, en palabras. */
function queLaTraba(p) {
  const partes = [`${p.columnas} columna${p.columnas === 1 ? '' : 's'}${p.conJabalcon ? ` (${p.conJabalcon} con jabalcón)` : ''}`];
  if (p.riostras) partes.push(`${p.riostras} diagonales (cruces o largas)`);
  // v1.121: las que cruzan una ventana o puerta quedan cortadas por el marco: no traban.
  if (p.cortadas?.length) partes.push(`⚠ ${p.cortadas.length} diagonal${p.cortadas.length > 1 ? 'es cortadas' : ' cortada'} por una abertura (no cuenta${p.cortadas.length > 1 ? 'n' : ''})`);
  return partes.join(' · ');
}

function Estado({ estado }) {
  const [icono, texto] = SEMAFORO[estado];
  return <span className={`estado-rigidez estado-${estado}`}>{icono} {texto}</span>;
}

const cm = (n) => n.toString().replace('.', ',');
const OPCION_PANEL = { cresta: 'En la cresta', valle: 'En el valle (la parte baja)' };

/**
 * v1.167 (Leandro, con la ficha del Cover LS: "los tornillos en cada perfil que encuentre… una cresta sí y una no… sin
 * costura… tengo la teoría que los tornillos en la parte baja sujetan mejor"): cómo van atornillados los paneles y
 * cuánto traban, pared por pared, comparado con atornillarlos en el valle y con costura en los solapes.
 */
function PanelesAtornillados({ params, cambiar, rigidez, rigidezConPaneles, nombreDe }) {
  const config = completarPaneles(params.panelesAtornillados);
  const campo = (clave) => (v) => cambiar('panelesAtornillados')({ ...config, [clave]: v });
  const tornillo = rigidezDeTornillo(config);
  // Lo cargado y dos variantes para comparar: en el valle y, además, con costura (lo que no cambia, no se repite).
  const claveConfig = JSON.stringify(config); // v1.184.3: cambia solo si cambia algún dato de los tornillos
  const variantes = useMemo(() => {
    if (!rigidezConPaneles) return [];
    const lista = [['Como los cargaste', config]];
    if (config.donde !== 'valle') lista.push(['En el valle', { ...config, donde: 'valle' }]);
    if (!config.costura) lista.push(['En el valle y con costura', { ...config, donde: 'valle', costura: true }]);
    return lista.map(([nombre, c]) => ({ nombre, k: rigidezDeTornillo(c).k, r: rigidezConPaneles(c) }));
  }, [rigidezConPaneles, claveConfig]); // eslint-disable-line react-hooks/exhaustive-deps -- v1.184.3: la config como texto (cambia solo si cambia un dato)
  if (!rigidez) return null;
  return (
    <details className="paneles-atornillados">
      <summary><strong>Paneles atornillados</strong> <small>· cuánto traban según cómo van los tornillos</small></summary>
      <div className="grid-params">
        <label>Dónde va el tornillo
          <select value={config.donde} onChange={(e) => campo('donde')(e.target.value)}>
            {Object.entries(OPCION_PANEL).map(([v, t]) => <option key={v} value={v}>{t}</option>)}
          </select>
        </label>
        <CampoNumero etiqueta="Tornillos por metro, en cada perfil que cruza" sufijo="por m" decimales={1} valor={config.tornillosPorMetro}
          onCambio={(v) => { if (!(v > 0 && v <= 10)) return 'De 0,5 a 10'; campo('tornillosPorMetro')(v); return null; }} />
        <label className="casilla-opcional"><input type="checkbox" checked={config.chapaInterior} onChange={(e) => campo('chapaInterior')(e.target.checked)} />
          Panel sándwich: la chapa de adentro apoya en el perfil (chapa - espuma - chapa)</label>
        <label className="casilla-opcional"><input type="checkbox" checked={config.costura} onChange={(e) => campo('costura')(e.target.checked)} />
          Costura en los solapes (chapa con chapa cada 30 a 50 cm)</label>
        <CampoNumero etiqueta="Espesor del panel (en el valle)" sufijo="mm" decimales={0} valor={config.espesor}
          onCambio={(v) => { if (!(v >= 5 && v <= 200)) return 'De 5 a 200 mm'; campo('espesor')(v); return null; }} />
        <CampoNumero etiqueta="Alto de la cresta" sufijo="mm" decimales={0} valor={config.altoCresta}
          onCambio={(v) => { if (!(v >= 0 && v <= 100)) return 'De 0 a 100 mm'; campo('altoCresta')(v); return null; }} />
        <CampoNumero etiqueta="Cada tornillo frena (0 = calcularlo; el dato del fabricante, si lo hay)" sufijo="N/mm" decimales={0} valor={config.kTornillo}
          onCambio={(v) => { if (!(v >= 0 && v <= 20000)) return 'De 0 a 20000'; campo('kTornillo')(v); return null; }} />
      </div>
      <small className="nota">Cada tornillo frena unos <strong>{Math.round(tornillo.k)} N</strong> por mm que se corre la chapa
        {tornillo.manual ? ' (dato a mano)' : tornillo.chapaInterior ? ' (la chapa de adentro apoya plana en el perfil: el tornillo trabaja apretado, sin tramo en el aire)' : <> (le quedan {cm(tornillo.libre)} mm en el aire{config.donde === 'cresta' ? ', con la cabeza apoyada en la cresta hueca: se dobla como un voladizo' : ', con la cabeza apretada contra la chapa plana'})</>}.</small>
      {variantes.length > 0 && (
        <div className="table-wrap">
          <table className="tabla-plano tabla-rigidez">
            <thead><tr><th>Pared</th>{variantes.map((v) => <th key={v.nombre} className="num">{v.nombre}<br /><small>{Math.round(v.k)} N/mm por tornillo</small></th>)}</tr></thead>
            <tbody>
              {rigidez.paredes.map((p) => (
                <tr key={p.lado}>
                  <td><strong>{nombreDe(p.lado)}</strong><br /><small>sin paneles: {p.firmeza} %</small></td>
                  {variantes.map((v) => {
                    const x = v.r?.paredes.find((q) => q.lado === p.lado);
                    return <td key={v.nombre} className="num">{x ? <>{SEMAFORO[x.estado][0]} <strong>{x.firmeza} %</strong><br /><small>los paneles suman {Math.round(x.kPaneles)} N/mm</small></> : '—'}</td>;
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <small className="nota">Cómo se cuenta: cada panel es una chapa que no se deforma; cuando la planta se tuerce, la chapa se acomoda y sus
        tornillos se corren sobre los perfiles (bordes de piso, fajas, solera, dintel y alféizar). Lo que traba es que haya tornillos
        lejos entre sí, arriba y abajo: un panel con una sola fila de tornillos no traba nada. Sin costura, cada panel de 1 m trabaja
        solo; con costura, los de al lado trabajan juntos (se toma la costura como firme: es lo más optimista). Las aberturas cortan el
        panel. Planta por planta. Orientativo: lo que vale es el dato de un ensayo o del fabricante.</small>
    </details>
  );
}

/**
 * @param rigidez   rigidezDeLaObra(…) o null
 * @param nombreDe  (lado) => nombre de la pared
 */
export default function PanelRigidez({ rigidez, params, nombreDe, cambiar, rigidezConPaneles = null }) {
  if (!rigidez) return null;
  const medidas = medidasJabalcon(params.jabalcon);
  const conLimites = (campo) => (v) => {
    const { min, max } = LIMITES_JABALCON[campo];
    if (v < min || v > max) return `Entre ${min} y ${max} m`.replace('.', ',');
    cambiar(`jabalcon.${campo}`)(v);
    return null;
  };
  return (
    <details className="panel-rigidez" open>
      <summary><strong>¿Qué tan firme queda?</strong> <small>· orientativo, con viento fuerte</small></summary>
      <div className="direcciones-rigidez">
        {rigidez.direcciones.map((d) => (
          <div key={d.clave} className={`dato-rigidez estado-${d.estado}`}>
            <small>{NOMBRE_DIRECCION[d.clave]}</small>
            <strong><Estado estado={d.estado} /> · se mueve {mm(d.desplazamiento)}</strong>
            <span className="nota-dato">arriba, con las dos paredes juntas (límite {mm((d.alto * 1000) / 300)})</span>
          </div>
        ))}
      </div>
      <div className="table-wrap">
        <table className="tabla-plano tabla-segmentos tabla-rigidez">
          <thead><tr><th>Pared</th><th>Qué la traba</th><th className="num">Se mueve arriba</th><th>Estado</th><th className="num">Con jabalcones en todas</th></tr></thead>
          <tbody>
            {rigidez.paredes.map((p) => (
              <tr key={p.lado}>
                <td data-etiqueta="Pared"><strong>{nombreDe(p.lado)}</strong></td>
                <td data-etiqueta="Qué la traba">{queLaTraba(p)}{p.sinDatos.length ? <small className="falta"> · sin medidas: {p.sinDatos.join(', ')} (no cuenta)</small> : null}</td>
                <td className="num" data-etiqueta="Se mueve arriba">{mm(p.desplazamiento)}<br /><small>límite {mm(p.limite)}</small></td>
                <td data-etiqueta="Estado"><Estado estado={p.estado} /></td>
                <td className="num" data-etiqueta="Con jabalcones en todas">{p.estado === 'firme' ? '—' : <>{mm(p.desplazamientoConJabalcones)} <Estado estado={p.estadoConJabalcones} /></>}</td>
              </tr>
            ))}
            {/* v1.135: las paredes de adentro con jabalcones o diagonales (el baño): suman a las de afuera de su dirección. */}
            {(rigidez.interiores ?? []).map((p) => (
              <tr key={p.lado} className="fila-interior">
                <td data-etiqueta="Pared"><strong>{p.nombre}</strong><br /><small>suma a {NOMBRE_DIRECCION[p.direccion]?.toLowerCase() ?? p.direccion}</small></td>
                <td data-etiqueta="Qué la traba">{queLaTraba(p)}</td>
                <td className="num" data-etiqueta="Se mueve arriba" colSpan={3}>
                  ayuda {rigidez.direcciones.find((d) => d.clave === p.direccion)?.k > 0
                    ? `${Math.round((100 * p.k) / rigidez.direcciones.find((d) => d.clave === p.direccion).k)} %` : '—'} de lo que traba esa dirección
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {/* v1.121 (Leandro: "revisá la resistencia de las diagonales largas, cuando ya se instalen las ventanas y sus marcos"). */}
      {rigidez.paredes.some((p) => p.cortadas?.length) && (
        <p className="aviso-rigidez">⚠ Hay diagonales que pasan por el vano de una ventana o puerta (también las de a futuro): cuando se
          ponga el marco quedan cortadas en dos y ya no traban, así que no se cuentan. Movelas a un vano sin aberturas (Jabalcones y
          diagonales de cada pared) o cambialas por jabalcones a los costados del marco.</p>
      )}
      {/* v1.139: trabas que no cortan el vano pero pasan pegadas (chocan con el caño o el contramarco). */}
      {rigidez.paredes.some((p) => p.pegadas?.length) && (
        <p className="aviso-rigidez">⚠ {rigidez.paredes.reduce((a, p) => a + (p.pegadas?.length ?? 0), 0)} jabalcón(es) o diagonal(es) pasan a menos de
          10 cm de una ventana o puerta ({rigidez.paredes.filter((p) => p.pegadas?.length).map((p) => nombreDe(p.lado)).join(', ')}): chocarían con el
          contramarco. Corrélas o sacalas.</p>
      )}
      {rigidez.paredes.some((p) => p.estadoConJabalcones === 'floja') && (
        <p className="aviso-rigidez">Donde ni con jabalcones alcanza, lo que más traba es una <strong>cruz</strong> (Riostras en cruz de la pared, o un caño
          en diagonal de piso a solera) en un vano sin aberturas, o contar con los paneles bien atornillados.</p>
      )}
      <div className="grid-params">
        <CampoNumero etiqueta="Viento" sufijo="kN/m²" decimales={2} valor={params.viento ?? 1}
          onCambio={(v) => { if (v < 0.2 || v > 3) return 'Entre 0,2 y 3'; cambiar('viento')(v); return null; }} />
        <CampoNumero etiqueta="Jabalcón: alto en la columna" sufijo="m" decimales={2} valor={medidas.alto} onCambio={conLimites('alto')} />
        <CampoNumero etiqueta="Jabalcón: se aleja de la columna" sufijo="m" decimales={2} valor={medidas.horizontal} onCambio={conLimites('horizontal')} />
        {/* v1.105: hasta dónde llega en el piso una diagonal larga (0 = a la columna de al lado). */}
        <CampoNumero etiqueta="Diagonal larga: llega al piso a (0 = la columna de al lado)" sufijo="m" decimales={2} valor={medidas.largaHorizontal} onCambio={conLimites('largaHorizontal')} />
      </div>
      {/* v1.167: los paneles atornillados, contando los tornillos. */}
      <PanelesAtornillados params={params} cambiar={cambiar} rigidez={rigidez} rigidezConPaneles={rigidezConPaneles} nombreDe={nombreDe} />
      <small className="nota">Cada jabalcón mide {String(largoJabalcon(medidas).toFixed(2)).replace('.', ',')} m. Los jabalcones y las diagonales largas se eligen en cada pared (abajo).</small>
      <NotaPlegable>
        Cuenta cuánto se movería arriba cada pared, de costado, con viento fuerte, si solo la sostuvieran sus <strong>columnas</strong>
        (que se doblan), sus <strong>cruces</strong> (que se estiran) y sus <strong>jabalcones</strong> (que traban la columna: la parte
        que se dobla es más corta y, como cuenta al cubo, la mitad de largo es 8 veces más dura). 🟢 hasta alto/500, 🟡 hasta
        alto/300 (el límite usual), 🔴 más. Esta tabla <strong>no cuenta los paneles</strong>: se cuentan aparte, con sus tornillos, en
        "Paneles atornillados" (y en "Terminada con paneles" del cartel de abajo); tampoco el entrepiso, las soldaduras o la fundación: es para comparar qué se gana, no reemplaza el cálculo
        de un ingeniero.
      </NotaPlegable>
    </details>
  );
}
