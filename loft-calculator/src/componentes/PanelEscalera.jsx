// ==========================================================
// PanelEscalera: datos de la escalera y su resumen (cantidad y
// medida de escalones, regla de comodidad, avisos).
// Cada cambio se valida en App (cambiar) igual que el resto.
// ==========================================================

import { useId, useState } from 'react';
import CampoNumero from './CampoNumero.jsx';
import CampoOpcional from './CampoOpcional.jsx';
import SelectorLado from './SelectorLado.jsx';
import { DESCANSOS_POR_FORMA, calcularEscalones, repartirDescansos, ESPESORES_PELDANO, largoDeLargueros, escaleraPorBase, bordeEntrepiso, baseParaLarguero } from '../motor/escalera.js';
import { geometriaLados, nombreDePared } from '../motor/geometria.js';
import { LIMITES_ESCALERA, ALTO_PISO_TERMINADO } from '../motor/constantes.js';
import { LADOS } from '../motor/constantes.js';
import Tarjeta from './Tarjeta.jsx';
import PlantaEscalera from './PlantaEscalera.jsx';
import NotaPlegable from './NotaPlegable.jsx';

/** Select simple con etiqueta y mensaje de error. */
function CampoOpciones({ etiqueta, valor, opciones, onCambio }) {
  const id = useId();
  const [error, setError] = useState(null);
  return (
    <div className={`group${error ? ' con-error' : ''}`}>
      <label htmlFor={id}>{etiqueta}</label>
      <select id={id} value={String(valor)} onChange={(e) => setError(onCambio(e.target.value))}>
        {opciones.map(([v, texto]) => <option key={v} value={v}>{texto}</option>)}
      </select>
      {error && <small className="error" role="alert">{error}</small>}
    </div>
  );
}

const cm = (m) => `${(m * 100).toFixed(1)} cm`;

/**
 * Pared hacia la que gira el 2º tramo: tiene que ser de costado respecto de
 * `bajaHacia` (giro de 90°). Si la actual ya sirve se mantiene; si no, se
 * elige un costado, preferentemente no el del entrepiso.
 */
function giroCompatible(bajaHacia, giroActual, ladoEntrepiso) {
  const i = LADOS.indexOf(bajaHacia);
  const costados = [LADOS[(i + 1) % 4], LADOS[(i + 3) % 4]];
  if (costados.includes(giroActual)) return giroActual;
  return costados.find((l) => l !== ladoEntrepiso) ?? costados[0];
}

/**
 * v1.155 (Leandro: "tampoco tengo para ingresar la medida desde bordes (y elegir cuál); la escalera la tengo"): ubicar
 * la escalera con lo que se mide en la obra: desde la cara de adentro de una de las dos paredes de las puntas del borde
 * del entrepiso hasta el costado de la escalera (o su centro). Se pasa a "Posición sobre el borde".
 */
function UbicarDesdePared({ esc, params, entrepiso, medioColumna, cambiar, anchoTotal = null }) {
  const borde = bordeEntrepiso(entrepiso);
  const lados = geometriaLados(params);
  const punto = (a, b) => a[0] * b[0] + a[1] * b[1];
  // Las paredes de las puntas del borde: las que cruzan su línea (van en la dirección "v" del entrepiso).
  const paredes = Object.entries(lados).filter(([, l]) => Math.abs(punto(l.direccion, borde.u)) < 0.01)
    .map(([lado, l]) => ({ lado, s: punto([l.p1[0] - borde.inicio[0], l.p1[1] - borde.inicio[1]], borde.u) }));
  const [desde, setDesde] = useState(paredes[0]?.lado ?? '');
  const [hasta, setHasta] = useState('costado'); // 'costado' | 'centro'
  if (paredes.length < 2) return null;
  // El punto de la escalera sobre el borde: bajando perpendicular, su centro; paralela, la última contrahuella.
  const perpendicular = Math.abs(punto(lados[esc.bajaHacia].direccion, borde.u)) > 0.99;
  // v1.160: con los peldaños entre los largueros, el costado es la cara de afuera del larguero.
  const medioAncho = perpendicular && hasta === 'costado' ? (anchoTotal ?? esc.ancho) / 2 : 0;
  const distancia = (p) => Math.abs(esc.posicion - p.s) - medioColumna - medioAncho;
  const elegida = paredes.find((p) => p.lado === desde) ?? paredes[0];
  const m = (v) => v.toFixed(2).replace('.', ',');
  const ubicar = (d) => {
    if (d < 0) return 'Tiene que ser 0 o más';
    const signo = esc.posicion >= elegida.s ? 1 : -1; // la escalera está de este lado de esa pared
    return cambiar('escalera.posicion')(Number((elegida.s + signo * (medioColumna + d + medioAncho)).toFixed(3)));
  };
  return (
    <div className="ubicar-desde-pared">
      <div className="grid-params">
        <label>Medida desde la pared
          <select value={elegida.lado} onChange={(e) => setDesde(e.target.value)}>
            {paredes.map((p) => <option key={p.lado} value={p.lado}>{nombreDePared(p.lado, params)} ({p.lado}), cara de adentro</option>)}
          </select>
        </label>
        {perpendicular && (
          <label>hasta
            <select value={hasta} onChange={(e) => setHasta(e.target.value)}>
              <option value="costado">el costado de la escalera (cara de afuera del larguero)</option>
              <option value="centro">el centro de la escalera</option>
            </select>
          </label>
        )}
        <CampoNumero key={`${elegida.lado}-${hasta}-${esc.posicion}`} etiqueta={`Distancia${perpendicular ? '' : ' hasta el escalón de arriba'}`} unidad="m"
          valor={Number(distancia(elegida).toFixed(3))} onCambio={ubicar} />
      </div>
      <small className="nota">Hoy: {paredes.map((p) => `${m(distancia(p))} m de ${nombreDePared(p.lado, params)}`).join(' · ')}
        {perpendicular ? ` (${hasta === 'costado' ? 'al costado' : 'al centro'} de la escalera)` : ' (al escalón de arriba)'}.</small>
    </div>
  );
}

/**
 * v1.152: escribís la BASE (del arranque de la escalera a la cara de afuera del borde del piso 2) y ves, para cada
 * cantidad de escalones cercana, la alzada, la pisada, si es cómoda y el largo del larguero. "Usar esta" la aplica.
 */
function CalcularPorBase({ esc, resumen, cambiarEscalera, params }) {
  const baseActual = Number(((resumen.contrahuellas - 1) * esc.huella).toFixed(2));
  const [base, setBase] = useState(null); // null = la de la escalera de ahora
  // v1.154 (Leandro: "debería ingresar distancia de larguero, altura del piso de abajo, altura final del piso superior y
  // la calculadora me tiene que mostrar cuántos escalones y qué alzada y pisada tendrían"). Las dos alturas son las del
  // PISO TERMINADO, medidas desde la misma referencia (el terreno, un nivel de obra…): lo que importa es la diferencia.
  const abajoModelo = Number((resumen.pisoAbajo ?? (params.elevacion ?? 0) + ALTO_PISO_TERMINADO).toFixed(3));
  const automatica = resumen.alturaAutomatica ?? params.alturaPiso2; // v1.155: la del modelo, de piso terminado a piso terminado
  const [abajo, setAbajo] = useState(abajoModelo);
  const [arriba, setArriba] = useState(Number((abajoModelo + resumen.alturaTotal).toFixed(3)));
  const altura = arriba - abajo;
  const entre = esc.largueros === 2 && esc.peldanos === 'entre'; // v1.160
  const opciones = escaleraPorBase(base ?? baseActual, altura, esc.contrahuellaObjetivo, resumen.espesorPeldano ?? 0.05, entre);
  const cm = (v) => `${(v * 100).toFixed(1).replace('.', ',')} cm`;
  const m = (v) => `${v.toFixed(2).replace('.', ',')} m`;
  const entra = (o) => o.pisada >= LIMITES_ESCALERA.huella.min && o.pisada <= LIMITES_ESCALERA.huella.max
    && o.alzada >= LIMITES_ESCALERA.contrahuellaObjetivo.min && o.alzada <= LIMITES_ESCALERA.contrahuellaObjetivo.max;
  // v1.153 (Leandro: "ingreso la base y no cambia la escalera"): al escribir la base, la escalera se arma sola con la
  // opción más cómoda (★). La tabla queda para elegir otra con "Usar esta".
  const [aplicada, setAplicada] = useState(null);
  // La altura: si es la del piso 2 del modelo, automática (0); si no, la escrita (la que mediste).
  const alturaParaGuardar = (h) => (Math.abs(h - (automatica ?? h)) < 0.005 ? 0 : Number(h.toFixed(3)));
  const usar = (o, h = altura) => cambiarEscalera({ huella: Number(o.pisada.toFixed(3)), contrahuellaObjetivo: Number(o.alzada.toFixed(4)), alturaTotal: alturaParaGuardar(h) });
  const aplicarBase = (v, h = altura) => {
    if (!(h >= 1 && h <= 6)) { setAplicada({ error: true, texto: 'El piso de arriba tiene que estar entre 1 y 6 m más alto que el de abajo.' }); return null; }
    setBase(v);
    const op = escaleraPorBase(v, h, esc.contrahuellaObjetivo, resumen.espesorPeldano ?? 0.05, entre);
    const mejor = op.find((o) => o.recomendada && entra(o)) ?? op.find((o) => o.comoda && entra(o));
    if (!mejor) {
      setAplicada({ error: true, texto: `Con ${m(v)} de base ninguna opción entra (la pisada tiene que ir de ${cm(LIMITES_ESCALERA.huella.min)} a ${cm(LIMITES_ESCALERA.huella.max)}): la escalera no se cambió.` });
      return null;
    }
    const error = usar(mejor, h);
    if (error) { setAplicada({ error: true, texto: `No se pudo aplicar: ${error}` }); return null; }
    setAplicada({ texto: `✓ Escalera cambiada: ${mejor.contrahuellas} alzadas de ${cm(mejor.alzada)} y ${mejor.contrahuellas - 1} pisadas de ${cm(mejor.pisada)}`
      + ` (larguero ${m(mejor.larguero)})${mejor.comoda ? '' : ' · ojo: no es cómoda'}. Si preferís otra, tocá "Usar esta" abajo.` });
    setBase(null); // ya es la de la escalera
    return null;
  };
  return (
    <>
      <h3 className="subtitulo">Calcular por la base</h3>
      <div className="grid-params">
        <CampoNumero etiqueta="Base (lo que ocupa el larguero en el piso): del arranque a la cara de afuera del borde del piso 2" unidad="m" valor={base ?? baseActual}
          onCambio={(v) => (v < 0.5 || v > 15 ? 'Entre 0,5 y 15 m' : aplicarBase(v))} />
        <CampoNumero key={`larguero-${base ?? baseActual}-${altura}`} etiqueta="…o el largo del larguero (eje)" unidad="m"
          valor={Number((opciones.find((o) => o.contrahuellas === resumen.contrahuellas)?.larguero ?? 0).toFixed(3))}
          onCambio={(v) => {
            const b = baseParaLarguero(v, altura, resumen.espesorPeldano ?? 0.05, entre);
            return b === null ? `Con ${m(altura)} de altura el larguero tiene que medir más` : aplicarBase(Number(b.toFixed(3)));
          }} />
        <CampoNumero etiqueta="Piso de abajo (terminado)" unidad="m" valor={abajo}
          onCambio={(v) => { setAbajo(v); return aplicarBase(base ?? baseActual, arriba - v); }} />
        <CampoNumero etiqueta="Piso de arriba (terminado)" unidad="m" valor={arriba}
          onCambio={(v) => { setArriba(v); return aplicarBase(base ?? baseActual, v - abajo); }} />
      </div>
      <p className="nota">Altura a subir: <strong>{m(altura)}</strong> (piso terminado a piso terminado; medí las dos alturas desde la misma
        referencia).{Math.abs(altura - (automatica ?? altura)) >= 0.005 && <> En el modelo hay {m(automatica)} de piso terminado a piso terminado:
        la escalera usa tu medida ({((altura - automatica) * 100).toFixed(1).replace('.', ',')} cm de diferencia).</>}</p>
      {aplicada && <p className={aplicada.error ? 'error' : 'nota ok'}>{aplicada.texto}</p>}
      <table className="tabla-largueros">
        <caption>Altura a subir {m(altura)} · con madera de {cm(resumen.espesorPeldano ?? 0.05)} (la última contrahuella al ras del borde)</caption>
        <thead><tr><th>Escalones</th><th>Alzada</th><th>Pisada</th><th>2 alz. + pis.</th><th>Larguero</th><th /></tr></thead>
        <tbody>
          {opciones.map((o) => (
            <tr key={o.contrahuellas} className={o.contrahuellas === resumen.contrahuellas && Math.abs(o.pisada - esc.huella) < 0.0005 ? 'elegida' : ''}>
              <td>{o.contrahuellas} alzadas · {o.contrahuellas - 1} pisadas{o.recomendada ? ' ★' : ''}</td>
              <td>{cm(o.alzada)}</td>
              <td>{cm(o.pisada)}</td>
              <td className={o.comoda ? 'ok' : 'falta'}>{cm(o.blondel)} {o.comoda ? '✓' : '✗'}</td>
              <td>{m(o.larguero)} <small>({o.angulo}°)</small></td>
              <td>{entra(o) && <button type="button" className="btn-mini"
                onClick={() => { usar(o); setBase(null); setAplicada({ texto: `✓ Escalera cambiada: ${o.contrahuellas} alzadas de ${cm(o.alzada)} y ${o.contrahuellas - 1} pisadas de ${cm(o.pisada)}.` }); }}>Usar esta</button>}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <small className="nota">★ la más cómoda (2 alzadas + 1 pisada entre 60 y 65 cm, pisada de 22 cm o más, alzada de 20 cm o menos).
        El larguero es uno; multiplicalo por la cantidad que lleves. Cada cm menos de base achica la pisada (más empinada).</small>
    </>
  );
}

const FORMAS_DOBLECES = [['recta', 'Sin doblez (recta)'], ['L', '1 doblez (en L)'], ['U', '2 dobleces (en U)'], ['3/4', '3 dobleces (en espiral)']];

/**
 * v1.170 (Leandro: "la escalera me deja poner muchos datos… es confuso y no se arma como quiero. Debe ser más sencillo
 * ingresar alto de alzada y largo de pisada, y dónde termina la escalera (piso 2, pegada al borde del piso, o
 * ingresando altura); también para qué lado baja, y si no entra, la misma app me avisa que no entra y pregunta cuántos
 * dobleces le quiero dar: 1 en L, 2 en U, 3 en espiral").
 */
function ArmarSimple({ esc, resumen, params, cambiar, cambiarEscalera, cambiarForma, cambiarBajaHacia, probarEscalera }) {
  const [probadas, setProbadas] = useState(null); // las formas probadas (al tocar "¿cuántos dobleces?")
  if (!resumen) return null;
  const cm = (v) => `${(v * 100).toFixed(1).replace('.', ',')} cm`;
  const m = (v) => `${v.toFixed(2).replace('.', ',')} m`;
  const aMano = esc.alturaTotal > 0;
  const entra = resumen.entra ?? { entra: true, falta: 0 };
  const comoda = resumen.blondel >= 0.6 && resumen.blondel <= 0.65 && resumen.contrahuella <= 0.2 && esc.huella >= 0.25;
  const nombre = (l) => (l ? nombreDePared(l, params) : '');
  // Cada forma, armada de verdad (con sus descansos repartidos), para ver si entra antes de elegirla.
  const probar = () => {
    if (!probarEscalera) return;
    setProbadas(FORMAS_DOBLECES.filter(([f]) => f !== esc.forma).map(([forma, texto]) => {
      const k = DESCANSOS_POR_FORMA[forma];
      const descansos = k === 0 ? esc.descansos : repartirDescansos(k, resumen.contrahuellas);
      const r = probarEscalera({ forma, descansos, giroHacia: giroCompatible(esc.bajaHacia, esc.giroHacia, params.ladoEntrepiso) });
      return { forma, texto, entra: r?.entra?.entra ?? false, falta: r?.entra?.falta ?? 0, avisos: (r?.avisos ?? []).filter((a) => /Paso libre/.test(a)) };
    }));
  };
  return (
    <div className="armar-simple">
      <h3 className="subtitulo">Armar la escalera</h3>
      <div className="grid-params">
        <CampoNumero etiqueta="Alzada (alto de cada escalón)" sufijo="cm" decimales={1} valor={Number((esc.contrahuellaObjetivo * 100).toFixed(1))}
          onCambio={(v) => (v >= 12 && v <= 25 ? cambiar('escalera.contrahuellaObjetivo')(Number((v / 100).toFixed(4))) : 'Entre 12 y 25 cm')} />
        <CampoNumero etiqueta="Pisada (profundidad)" sufijo="cm" decimales={1} valor={Number((esc.huella * 100).toFixed(1))}
          onCambio={(v) => (v >= 18 && v <= 40 ? cambiar('escalera.huella')(Number((v / 100).toFixed(4))) : 'Entre 18 y 40 cm')} />
        <label>Termina
          <select value={aMano ? 'altura' : 'borde'} onChange={(e) => cambiar('escalera.alturaTotal')(e.target.value === 'borde' ? 0
            : Number((resumen.alturaTotal ?? resumen.alturaAutomatica).toFixed(3)))}>
            <option value="borde">pegada al borde del piso 2 ({m(resumen.alturaAutomatica ?? resumen.alturaTotal)} de piso a piso)</option>
            <option value="altura">a una altura que escribo</option>
          </select>
        </label>
        {aMano && (
          <CampoNumero etiqueta="Altura a subir (de piso terminado a piso terminado)" sufijo="m" decimales={2} valor={esc.alturaTotal}
            onCambio={(v) => (v >= 1 && v <= 6 ? cambiar('escalera.alturaTotal')(v) : 'Entre 1 y 6 m')} />
        )}
        <SelectorLado etiqueta="Baja hacia (el lado del primer escalón)" valor={esc.bajaHacia} params={params} onCambio={cambiarBajaHacia} />
        <label>Dobleces
          <select value={esc.forma} onChange={(e) => { setProbadas(null); return cambiarForma(e.target.value); }}>
            {FORMAS_DOBLECES.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
          </select>
        </label>
      </div>
      <p className={`nota resultado-escalera ${comoda ? 'ok' : ''}`}>
        <strong>{resumen.contrahuellas} alzadas de {cm(resumen.contrahuella)}</strong> y <strong>{resumen.contrahuellas - 1} pisadas de {cm(esc.huella)}</strong>
        {Math.abs(resumen.contrahuella - esc.contrahuellaObjetivo) > 0.0005 && <> (pediste {cm(esc.contrahuellaObjetivo)}: la altura se reparte en partes iguales)</>}
        {' · '}{comoda ? '✓ cómoda' : `✗ incómoda (2 alzadas + 1 pisada = ${cm(resumen.blondel)}; lo cómodo es de 60 a 65 cm, alzada hasta 20 y pisada desde 25)`}
      </p>
      {entra.entra ? (
        <p className="nota ok">✓ Entra en la casa{esc.forma === 'recta' ? ` (ocupa ${m((resumen.contrahuellas - 1) * esc.huella)} desde el borde del piso 2)` : ''}.</p>
      ) : (
        <div className="no-entra">
          <p className="aviso-suelta">⚠ <strong>No entra:</strong> se pasa {m(entra.falta)} de la pared {nombre(entra.pared)}. ¿Cuántos dobleces le querés dar?</p>
          {!probadas && probarEscalera && <button type="button" className="btn-mini" onClick={probar}>Probar con dobleces</button>}
          {probadas && (
            <ul className="opciones-dobleces">
              {probadas.map((o) => (
                <li key={o.forma}>
                  <button type="button" className="btn-mini" onClick={() => { setProbadas(null); cambiarForma(o.forma); }}>{o.texto}</button>
                  {' '}{o.entra ? <span className="ok">✓ entra</span> : <span className="falta">✗ se pasa {m(o.falta)}</span>}
                  {o.avisos.length > 0 && <small> · {o.avisos[0]}</small>}
                </li>
              ))}
            </ul>
          )}
          <small className="nota">También podés achicar la pisada, subir la alzada, cambiar hacia dónde baja o doblar los primeros escalones
            (Más opciones → compensada).</small>
        </div>
      )}
      {esc.forma !== 'recta' && <small className="nota">Con dobleces, en "Más opciones" elegís hacia dónde gira y en qué escalón va cada descanso.</small>}
    </div>
  );
}

/**
 * v1.169 (Leandro: "si es necesario los primeros se deben doblar", con la foto de una escalera compensada; "cuántos,
 * hacia dónde y el lado angosto lo debo decidir en el plano"): los controles van pegados al dibujo de la planta.
 */
function Compensada({ esc, resumen, params, cambiar }) {
  const c = { activa: false, escalones: 3, giroHacia: null, angosto: 0.12, ...(esc.compensada ?? {}) };
  const i = LADOS.indexOf(esc.bajaHacia);
  const costados = [LADOS[(i + 1) % 4], LADOS[(i + 3) % 4]];
  const giro = costados.includes(c.giroHacia) ? c.giroHacia : costados[0];
  const poner = (cambios) => cambiar('escalera.compensada')({ ...c, giroHacia: giro, ...cambios });
  const maximo = Math.min(8, (resumen?.contrahuellas ?? 4) - 2);
  const info = resumen?.compensada;
  const m = (v) => `${v.toFixed(2).replace('.', ',')} m`;
  const cm = (v) => `${(v * 100).toFixed(1).replace('.', ',')} cm`;
  return (
    <div className="compensada">
      <label className="casilla-opcional"><input type="checkbox" checked={c.activa} onChange={(e) => poner({ activa: e.target.checked })} />
        Doblar los primeros escalones (escalera compensada, sin descanso)</label>
      {c.activa && (<>
        <div className="grid-params">
          <label>Dobla hacia
            <select value={giro} onChange={(e) => poner({ giroHacia: e.target.value })}>
              {costados.map((l) => <option key={l} value={l}>{nombreDePared(l, params)} ({l})</option>)}
            </select>
          </label>
          <div className="group">
            <span>Escalones doblados</span>
            <div className="botones-cantidad">
              <button type="button" className="btn-mini" disabled={c.escalones <= 2} onClick={() => poner({ escalones: c.escalones - 1 })}>−</button>
              <strong>{c.escalones}</strong>
              <button type="button" className="btn-mini" disabled={c.escalones >= maximo} onClick={() => poner({ escalones: c.escalones + 1 })}>＋</button>
            </div>
          </div>
          <CampoNumero etiqueta="Lado angosto de cada uno" sufijo="cm" decimales={1} valor={Number((c.angosto * 100).toFixed(1))}
            onCambio={(v) => (v >= 5 && v <= 40 ? poner({ angosto: Number((v / 100).toFixed(4)) }) : 'Entre 5 y 40 cm')} />
        </div>
        {info && (
          <p className="nota">Cada compensado: <strong>{cm(info.angosto)}</strong> del lado de {nombreDePared(info.pared, params)}, <strong>{cm(info.afuera)}</strong> del
            otro lado y <strong>{cm(info.pisadaEnElMedio)}</strong> en el medio (por donde se camina; la recta tiene {cm(esc.huella)}).
            {' '}El primer escalón queda a <strong>{m(Math.max(0, info.distanciaPared))}</strong> de {nombreDePared(info.pared, params)}.
            {resumen?.larguero?.hastaCompensados && <> El larguero recto termina donde empiezan los compensados: {m(resumen.larguero.largoArriba)} por arriba.</>}</p>
        )}
        {info && info.distanciaPared < 0 && <p className="aviso-suelta">⚠ Los compensados se pasan {m(-info.distanciaPared)} de la pared {nombreDePared(info.pared, params)}: doblá menos escalones o achicá el lado angosto.</p>}
        {info && info.pisadaEnElMedio < 0.22 && <p className="aviso-suelta">⚠ En el medio la pisada queda de {cm(info.pisadaEnElMedio)}: es incómoda (menos de 22 cm). Agrandá el lado angosto o doblá más escalones.</p>}
        {!info && <p className="aviso-suelta">⚠ Así no se puede doblar (hace falta una pared de costado y al menos 2 escalones rectos arriba).</p>}
        <small className="nota">Probá en el dibujo de abajo: cambiá hacia dónde dobla, cuántos y el lado angosto hasta que te cierre. La estructura de los
          compensados (dónde apoya cada uno) todavía no se arma: por ahora se ven las maderas.</small>
      </>)}
    </div>
  );
}

/**
 * v1.168 (Leandro: "los soportes de los peldaños los soldaré sobre el larguero con la profundidad de la pisada; el
 * peldaño apoya sobre todo el lateral. Yo debo ingresar el espesor de la madera, la alzada y la pisada; el sistema
 * calcula el largo del larguero (desde la estructura del piso) y dónde inicia el larguero" · "desde una pared"):
 * lo que se escribe arriba de todo y, abajo, las medidas para cortar el larguero y marcar en el piso dónde arranca.
 */
function LargueroConSoportes({ esc, resumen, params, cambiar }) {
  const l = resumen.larguero;
  const m = (v) => `${v.toFixed(2).replace('.', ',')} m`;
  const cm = (v) => `${(v * 100).toFixed(1).replace('.', ',')} cm`;
  const pared = l.pared ? nombreDePared(l.pared, params) : null;
  return (
    <div className="larguero-soportes">
      <h3 className="subtitulo">El larguero (con soportes a lo largo)</h3>
      <div className="grid-params">
        <CampoNumero etiqueta="Espesor de la madera" sufijo="cm" decimales={1} valor={Number(((esc.espesorPeldano ?? 0.05) * 100).toFixed(1))}
          onCambio={(v) => (v >= 1 && v <= 12 ? cambiar('escalera.espesorPeldano')(Number((v / 100).toFixed(4))) : 'De 1 a 12 cm')} />
        <CampoNumero etiqueta="Alzada" sufijo="cm" decimales={1} valor={Number((esc.contrahuellaObjetivo * 100).toFixed(1))}
          onCambio={(v) => cambiar('escalera.contrahuellaObjetivo')(Number((v / 100).toFixed(4)))} />
        <CampoNumero etiqueta="Pisada (profundidad del soporte)" sufijo="cm" decimales={1} valor={Number((esc.huella * 100).toFixed(1))}
          onCambio={(v) => cambiar('escalera.huella')(Number((v / 100).toFixed(4)))} />
      </div>
      <p className="nota">Con {m(resumen.alturaTotal)} de piso terminado a piso terminado: <strong>{resumen.contrahuellas} alzadas de {cm(resumen.contrahuella)}</strong>
        {Math.abs(resumen.contrahuella - esc.contrahuellaObjetivo) > 0.0005 && <> (escribiste {cm(esc.contrahuellaObjetivo)}: se reparte la altura en partes iguales)</>}
        {' '}y {resumen.contrahuellas - 1} pisadas de {cm(esc.huella)}. Soporte de {cm(resumen.altoApoyo)} de alto debajo de la madera.</p>
      <table className="tabla-largueros">
        <caption>Cada larguero (son 2 iguales) · {l.angulo}°</caption>
        <tbody>
          <tr><td>Largo por la cara de arriba (punta larga)</td><td><strong>{m(l.largoArriba)}</strong></td></tr>
          <tr><td>Largo por la cara de abajo</td><td>{m(l.largoAbajo)}</td></tr>
          <tr><td>Largo por el eje</td><td>{m(l.largoEje)}</td></tr>
          <tr><td>Cortes</td><td>abajo <strong>horizontal</strong> (apoya sobre la estructura del piso, sin la placa) · arriba <strong>a plomo</strong> contra la cara de la viga de cierre</td></tr>
          <tr><td>Dónde arranca (en planta)</td><td>la punta toca el piso a <strong>{m(l.puntaEnPlanta)}</strong> de la cara de la viga de cierre
            {pared && l.distanciaPared !== null && <> y a <strong>{m(Math.max(0, l.distanciaPared))}</strong> de la cara de adentro de {pared}</>}</td></tr>
        </tbody>
      </table>
      {pared && l.distanciaPared !== null && l.distanciaPared < 0 && (
        <p className="aviso-suelta">⚠ No entra recta: el larguero se pasa {m(-l.distanciaPared)} de la pared {pared}. Habría que doblar los primeros
          escalones (escalera compensada) o achicar la pisada o subir la alzada.</p>
      )}
      {pared && l.distanciaPared !== null && l.distanciaPared >= 0 && l.distanciaPared < 0.6 && (
        <p className="aviso-suelta">⚠ Entra, pero quedan solo {m(l.distanciaPared)} entre el arranque y {pared}: para llegar al primer escalón hay
          que entrar de costado. Si querés más lugar, se pueden doblar los primeros escalones (compensada).</p>
      )}
    </div>
  );
}

export default function PanelEscalera({ params, resumen, unidad, cambiar, cambiarEscalera, escalera, entrepiso, zancas = [], medioColumna = 0.04, onRearmar = null, piezasEscalera = [], probarEscalera = null }) {
  // v1.168: 'soportes' también va entre los largueros (con soportes a lo largo en vez de apoyos de lado a lado).
  const soportes = params.escalera?.largueros === 2 && params.escalera?.peldanos === 'soportes';
  const entre = params.escalera?.largueros === 2 && (params.escalera?.peldanos === 'entre' || soportes); // v1.160: peldaños entre los largueros
  const esc = params.escalera;
  const [errorActiva, setErrorActiva] = useState(null);
  const medida = (campo, etiqueta) => (
    <CampoNumero key={campo} etiqueta={etiqueta} unidad={unidad} valor={esc[campo]} onCambio={cambiar(`escalera.${campo}`)} />
  );
  const entero = (campo, etiqueta) => (
    <CampoNumero key={campo} etiqueta={etiqueta} sufijo="u" decimales={0} valor={esc[campo]} onCambio={cambiar(`escalera.${campo}`)} />
  );

  const cantidadDescansos = DESCANSOS_POR_FORMA[esc.forma] ?? 0;

  // Cambiar la forma reparte los descansos parejo (después se editan uno por uno).
  const cambiarForma = (forma) => {
    const { contrahuellas } = calcularEscalones(esc, params.alturaPiso2);
    const k = DESCANSOS_POR_FORMA[forma];
    const descansos = k === 0 ? esc.descansos : repartirDescansos(k, contrahuellas);
    return cambiarEscalera({ forma, descansos, giroHacia: giroCompatible(esc.bajaHacia, esc.giroHacia, params.ladoEntrepiso) });
  };

  // Cambiar hacia dónde baja también acomoda el giro (si no, quedaría un giro imposible).
  const cambiarBajaHacia = (bajaHacia) =>
    cambiarEscalera({ bajaHacia, giroHacia: giroCompatible(bajaHacia, esc.giroHacia, params.ladoEntrepiso) });

  // Cambiar el tipo de apoyo también pone valores típicos (después se editan).
  const cambiarTipoApoyo = (tipo) =>
    cambiarEscalera(tipo === 'cano'
      ? { tipoApoyo: 'cano', apoyosPorEscalon: 1, largoApoyo: 0.3 }
      : { tipoApoyo: 'angulos', apoyosPorEscalon: 2, largoApoyo: Number((esc.ancho - 0.04).toFixed(2)) });

  return (
    <Tarjeta id="escalera" titulo="Escalera" resaltar={{ tipo: 'grupo', id: 'escalera', nombre: 'Escalera' }}>
      <label className="capa">
        <input type="checkbox" checked={esc.activa} aria-label="Lleva escalera"
          onChange={(e) => setErrorActiva(cambiar('escalera.activa')(e.target.checked))} />
        Lleva escalera (llega al borde del entrepiso)
      </label>
      {errorActiva && <p className="error" role="alert">{errorActiva}</p>}

      {esc.activa && (
        <>
          {/* v1.170 (Leandro: "es confuso y no se arma como quiero. Debe ser más sencillo: alzada, pisada, dónde termina,
              para qué lado baja, y si no entra la app me avisa y pregunta cuántos dobleces"): lo de siempre, arriba y simple. */}
          <ArmarSimple esc={esc} resumen={resumen} params={params} cambiar={cambiar} cambiarEscalera={cambiarEscalera}
            cambiarForma={cambiarForma} cambiarBajaHacia={cambiarBajaHacia} probarEscalera={probarEscalera} />
          <PlantaEscalera params={params} escalera={escalera} entrepiso={entrepiso} />

          <details className="mas-opciones-escalera">
          <summary><strong>Más opciones</strong> <small>· ubicación exacta, descansos, estructura, madera, compensada, calcular por la base</small></summary>
          <h3 className="subtitulo">Ubicación y forma</h3>
          <div className="grid-params">
            <CampoOpciones etiqueta="Forma" valor={esc.forma} onCambio={cambiarForma}
              opciones={[['recta', 'Recta'], ['L', 'En L (1 descanso)'], ['U', 'En U (2 descansos)'], ['3/4', '3/4 de vuelta (3 descansos)']]} />
            <SelectorLado etiqueta="Baja hacia (lado del escalón 1)" valor={esc.bajaHacia} params={params} onCambio={cambiarBajaHacia} />
            {medida('posicion', 'Posición sobre el borde')}
            {cantidadDescansos > 0 && (
              <SelectorLado etiqueta="2º tramo baja hacia" valor={esc.giroHacia} params={params} onCambio={cambiar('escalera.giroHacia')} />
            )}
            {/* Un campo por descanso: en qué contrahuella va, contando desde el piso. */}
            {esc.descansos.slice(0, cantidadDescansos).map((m, i) => (
              <CampoNumero key={`descanso-${i}`} etiqueta={cantidadDescansos === 1 ? 'Alzadas hasta el descanso' : `Descanso ${i + 1}: en la alzada nº`}
                sufijo="nº" decimales={0} valor={m} onCambio={cambiar(`escalera.descansos.${i}`)} />
            ))}
          </div>

          {entrepiso && <UbicarDesdePared esc={esc} params={params} entrepiso={entrepiso} medioColumna={medioColumna} cambiar={cambiar} anchoTotal={resumen?.anchoTotal} />}

          <h3 className="subtitulo">Medidas</h3>
          <div className="grid-params">
            {medida('ancho', entre ? 'Ancho libre (entre los largueros)' : 'Ancho')}
            {medida('huella', 'Pisada (profundidad)')} {/* v1.170: Leandro dice pisada y alzada */}
            {medida('contrahuellaObjetivo', 'Alzada (la que querés; se reparte en partes iguales)')}
            {/* Destildada = automática (piso 2 + espesor del piso); al tildar arranca de ese valor. */}
            <CampoOpcional casilla="Altura total a mano, de piso terminado a piso terminado (si no, la del piso 2)" etiqueta="Altura total" unidad={unidad}
              valorPorDefecto={Number((resumen?.alturaAutomatica ?? calcularEscalones({ ...esc, alturaTotal: 0 }, params.alturaPiso2).alturaTotal).toFixed(2))}
              valor={esc.alturaTotal} onCambio={cambiar('escalera.alturaTotal')} />
          </div>

          <h3 className="subtitulo">Estructura</h3>
          <div className="grid-params">
            {/* v1.157 (Leandro: "poniendo el largo total del larguero se mueve uno solo"): 1 zanca o 2 largueros, juntos. */}
            <CampoOpciones etiqueta="Largueros (zancas)" valor={String(esc.largueros ?? 1)} onCambio={(v) => cambiar('escalera.largueros')(Number(v))}
              opciones={[['1', '1 al centro'], ['2', '2 a los costados']]} />
            {/* v1.160 (Leandro: "quiero los largueros al lateral y los peldaños internos a los largueros"). */}
            {esc.largueros === 2 && (
              <CampoOpciones etiqueta="Los peldaños van" valor={esc.peldanos ?? 'encima'} onCambio={cambiar('escalera.peldanos')}
                opciones={[['soportes', 'entre los largueros, sobre soportes a lo largo (de la pisada)'], ['entre', 'entre los largueros, sobre apoyos de lado a lado'], ['encima', 'encima de los largueros']]} />
            )}
            {esc.largueros === 2 && esc.peldanos === 'encima' && (
              <CampoNumero etiqueta="La madera pasa de cada larguero (volado)" unidad={unidad} valor={esc.voladoPeldano ?? 0}
                onCambio={cambiar('escalera.voladoPeldano')} />
            )}
            <CampoOpciones etiqueta="Apoyo de escalón" valor={esc.tipoApoyo} onCambio={cambiarTipoApoyo}
              opciones={[['angulos', 'Ángulos'], ['cano', 'Recorte de caño central']]} />
            {soportes ? <small className="nota">Dos soportes por escalón, uno contra cada larguero, de {(esc.huella * 100).toFixed(0)} cm (la pisada).</small> : (<>
              {entero('apoyosPorEscalon', 'Apoyos por escalón')}
              {entre ? <small className="nota">Cada apoyo va de un larguero al otro ({(esc.ancho * 100).toFixed(0)} cm, el ancho libre).</small>
                : medida('largoApoyo', 'Largo de cada apoyo')}
            </>)}
            {entero('apoyosIntermedios', 'Parantes bajo la zanca (por tramo)')}
            <label className="capa casilla-campo">
              <input type="checkbox" checked={esc.riostras} aria-label="Riostras en cruz entre parantes"
                onChange={(e) => cambiar('escalera.riostras')(e.target.checked)} />
              Riostras en cruz entre parantes
            </label>
            {cantidadDescansos > 0 && (
              <CampoOpciones etiqueta={cantidadDescansos === 1 ? 'Columnas del descanso' : 'Columnas de cada descanso'} valor={esc.columnasDescanso}
                onCambio={(v) => cambiar('escalera.columnasDescanso')(Number(v))}
                opciones={[['1', '1 (central)'], ['2', '2 (lado de afuera)'], ['4', '4 (esquinas)']]} />
            )}
          </div>

          {/* v1.151 (Leandro: "necesito sacar el largo total de los largueros teniendo en cuenta que no sé el alto de la
              madera del peldaño"): el espesor de la madera y, para decidir sin saberlo, el largo de los largueros con cada uno. */}
          {/* v1.158: hierros de la escalera que no se mueven con ella (agregados a mano, editados o con medida real). */}
          {onRearmar && (() => {
            const aMano = piezasEscalera.filter((z) => String(z.id).startsWith('agr:')).length;
            const quietas = piezasEscalera.filter((z) => !String(z.id).startsWith('agr:') && (z.editada || z.medidaReal)).length;
            if (!aMano && !quietas) return null;
            return (
              <p className="aviso-suelta">⚠ {[aMano ? `${aMano} hierro${aMano === 1 ? '' : 's'} de la escalera agregado${aMano === 1 ? '' : 's'} a mano` : null,
                quietas ? `${quietas} editado${quietas === 1 ? '' : 's'} o con medida real` : null].filter(Boolean).join(' y ')}: no se
                mueven cuando cambiás la escalera.
                <button type="button" className="btn-mini" onClick={() => onRearmar(false)}>Que se arme sola otra vez</button>
                {(esc.largueros ?? 1) === 1 && <button type="button" className="btn-mini" onClick={() => onRearmar(true)}>… y con 2 largueros</button>}</p>
            );
          })()}

          {/* v1.157 (Leandro: "debería descontar el grosor de piso (lo debo ingresar a mano)"). */}
          <h3 className="subtitulo">Grosor de los pisos (sobre la estructura)</h3>
          <div className="grid-params">
            <CampoOpcional casilla="Piso de abajo a mano (si no, el de su placa)" etiqueta="Grosor del piso de abajo" unidad={unidad}
              valorPorDefecto={0.018} valor={esc.grosorPisoAbajo ?? 0} onCambio={cambiar('escalera.grosorPisoAbajo')} />
            <CampoOpcional casilla="Piso de arriba a mano (si no, el de su placa)" etiqueta="Grosor del piso de arriba" unidad={unidad}
              valorPorDefecto={0.018} valor={esc.grosorPisoArriba ?? 0} onCambio={cambiar('escalera.grosorPisoArriba')} />
          </div>
          <small className="nota">Lo que va arriba de la estructura: placa, carpeta, cerámica… La escalera va de piso terminado a piso terminado;
            el larguero termina contra la cara de la viga de cierre.</small>

          <h3 className="subtitulo">Madera del peldaño</h3>
          <div className="grid-params">
            <CampoNumero etiqueta="Espesor (alto) de la madera" sufijo="cm" decimales={1} valor={Number(((esc.espesorPeldano ?? 0.05) * 100).toFixed(1))}
              onCambio={(v) => cambiar('escalera.espesorPeldano')(Number((v / 100).toFixed(4)))} />
            <div className="chips-espesor">
              {ESPESORES_PELDANO.map(([m, nombre]) => (
                <button key={nombre} type="button" className={`btn-mini${Math.abs((esc.espesorPeldano ?? 0.05) - m) < 0.0005 ? ' activo' : ''}`}
                  onClick={() => cambiar('escalera.espesorPeldano')(m)}>{nombre}</button>
              ))}
            </div>
          </div>
          <small className="nota">Las pisadas quedan siempre a la misma altura (todas las contrahuellas iguales): la madera
            se mide para abajo y la estructura baja con ella. Cambia el largo de los largueros y la altura de los apoyos.</small>
          {/* v1.168: con soportes, las medidas del larguero para cortarlo y ubicarlo (con lo que escribís arriba). */}
          {soportes && resumen?.larguero && <LargueroConSoportes esc={esc} resumen={resumen} params={params} cambiar={cambiar} />}
          {!soportes && resumen && zancas.length > 0 && (() => {
            const tabla = largoDeLargueros(zancas, resumen.espesorPeldano ?? 0.05, resumen.pisoAbajo ?? (params.elevacion ?? 0) + ALTO_PISO_TERMINADO, undefined, entre ? 0.5 : 1); // v1.154: desde el piso terminado
            const m = (v) => v.toFixed(2).replace('.', ',');
            return (
              <table className="tabla-largueros">
                <caption>Largo de los largueros según la madera ({zancas.length} larguero{zancas.length === 1 ? '' : 's'}, corte a {tabla[0].angulo}° contra el piso)</caption>
                <thead><tr><th>Madera</th>{zancas.length > 1 && zancas.map((z, i) => <th key={z.id}>Larguero {i + 1}{tabla[0].igualA[i] !== null ? ` (igual al ${tabla[0].igualA[i] + 1})` : ''}</th>)}<th>Total</th></tr></thead>
                <tbody>
                  {tabla.map((t) => (
                    <tr key={t.nombre} className={Math.abs(t.espesor - (resumen.espesorPeldano ?? 0.05)) < 0.0005 ? 'elegida' : ''}>
                      <td>{t.nombre} ({(t.espesor * 100).toFixed(1).replace('.', ',')} cm)</td>
                      {zancas.length > 1 && t.largos.map((l, i) => <td key={zancas[i].id}>{m(l)} m</td>)}
                      <td><strong>{m(t.total)} m</strong></td>
                    </tr>
                  ))}
                </tbody>
                {zancas.some((z) => z.medidaReal) && (
                  <tfoot><tr><td colSpan={zancas.length > 1 ? zancas.length + 2 : 2}>
                    <small>Medida real cargada: {zancas.map((z, i) => (z.medidaReal ? `larguero ${i + 1} ${m(z.largo)} m` : null)).filter(Boolean).join(' · ')}
                      {' '}(la tabla muestra la del cálculo). Para que la escalera se acomode a ese largo, escribilo en "Calcular por la base → largo del larguero".</small>
                  </td></tr></tfoot>
                )}
              </table>
            );
          })()}

          {/* v1.152 (Leandro: "ingresando la base de la escalera con la distancia al exterior del borde de piso, que me dé
              el largo de los largueros y cómo cambia la medida de pisada y alzada"). */}
          {!soportes && resumen && esc.forma === 'recta' && <CalcularPorBase esc={esc} resumen={resumen} cambiarEscalera={cambiarEscalera} params={params} />}

          {/* v1.169 (Leandro: "si es necesario los primeros se deben doblar… lo debo decidir en el plano"): arriba del
              dibujo, para ir probando y ver cómo queda. */}
          {esc.forma === 'recta' && <Compensada esc={esc} resumen={resumen} params={params} cambiar={cambiar} />}
          </details>

          {resumen && (
            <div className="resumen-escalera" role="status">
              <strong>{resumen.contrahuellas} alzadas de {cm(resumen.contrahuella)}</strong>
              {/* v1.154: de piso terminado a piso terminado: la primera y la última también. */}
              <span className="ok"> · todas iguales (la primera y la última también)</span>
              {' · '}{resumen.pisadas} pisadas de {cm(resumen.huella)}
              {' · '}altura {resumen.alturaTotal.toFixed(2)} m
              <br />
              2 contrahuellas + huella = {cm(resumen.blondel)}{' '}
              {resumen.avisos.length === 0 ? <span className="ok">✓ cómoda y entra en la planta</span> : null}
              {resumen.avisos.map((a) => <p key={a} className="error">{a}</p>)}
            </div>
          )}
          <NotaPlegable>
            Zanca central por tramo. Los escalones son de madera y van sobre los apoyos. Con varios descansos,
            cada giro es de 90° para el mismo lado (como un caracol) y cada descanso es un cuadrado plano del
            ancho de la escalera. La baranda y el hueco en el entrepiso quedan para una próxima versión.
          </NotaPlegable>
        </>
      )}
    </Tarjeta>
  );
}
