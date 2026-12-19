// ==========================================================
// PanelEscalera: datos de la escalera y su resumen (cantidad y
// medida de escalones, regla de comodidad, avisos).
// Cada cambio se valida en App (cambiar) igual que el resto.
// ==========================================================

import { useId, useState } from 'react';
import CampoNumero from './CampoNumero.jsx';
import CampoOpcional from './CampoOpcional.jsx';
import SelectorLado from './SelectorLado.jsx';
import { DESCANSOS_POR_FORMA, calcularEscalones, repartirDescansos, ESPESORES_PELDANO, largoDeLargueros, escaleraPorBase, bordeEntrepiso } from '../motor/escalera.js';
import { geometriaLados, nombreDePared } from '../motor/geometria.js';
import { LIMITES_ESCALERA, ALTO_PISO_TERMINADO } from '../motor/constantes.js';
import { arranqueEnPlanta, distanciasDelPie, pisadaParaElPie, largoDelLarguero } from '../motor/pieDeEscalera.js'; // v1.183.1
import { esComoda, comodaParaBase, comodaParaLargo, cambiosDeComoda } from '../motor/comodidad.js'; // v1.183.5: la regla que manda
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
function CalcularPorBase({ esc, resumen, cambiarEscalera }) {
  // v1.171 (Leandro: "esto no es claro: Calcular por la base… base, largo del larguero, piso de abajo, piso de arriba"):
  // queda UNA pregunta, cuánto lugar hay en el piso; la altura es la de arriba ("Termina"), no se escribe acá otra vez.
  const baseActual = Number(((resumen.contrahuellas - 1) * esc.huella).toFixed(2));
  const [base, setBase] = useState(null); // null = la de la escalera de ahora
  const altura = resumen.alturaTotal;
  const entre = esc.largueros === 2 && (esc.peldanos === 'entre' || esc.peldanos === 'soportes');
  const opciones = escaleraPorBase(base ?? baseActual, altura, esc.contrahuellaObjetivo, resumen.espesorPeldano ?? 0.05, entre);
  const cm = (v) => `${(v * 100).toFixed(1).replace('.', ',')} cm`;
  const m = (v) => `${v.toFixed(2).replace('.', ',')} m`;
  const entra = (o) => o.pisada >= LIMITES_ESCALERA.huella.min && o.pisada <= LIMITES_ESCALERA.huella.max
    && o.alzada >= LIMITES_ESCALERA.contrahuellaObjetivo.min && o.alzada <= LIMITES_ESCALERA.contrahuellaObjetivo.max;
  const [aplicada, setAplicada] = useState(null);
  const usar = (o) => {
    const error = cambiarEscalera({ huella: Number(o.pisada.toFixed(3)), contrahuellaObjetivo: Number(o.alzada.toFixed(4)) });
    setAplicada(error ? { error: true, texto: `No se pudo: ${error}` }
      : { texto: `✓ Listo: ${o.contrahuellas} alzadas de ${cm(o.alzada)} y ${o.contrahuellas - 1} pisadas de ${cm(o.pisada)}${o.comoda ? '' : ' · ojo: no es cómoda'}.` });
    setBase(null);
  };
  return (
    <>
      <h3 className="subtitulo">¿Cuánto lugar tenés en el piso?</h3>
      <div className="grid-params">
        <CampoNumero etiqueta="Lugar en el piso: desde el borde del piso 2 hasta donde puede arrancar la escalera" unidad="m" valor={base ?? baseActual}
          onCambio={(v) => { if (v < 0.5 || v > 15) return 'Entre 0,5 y 15 m'; setBase(v); setAplicada(null); return null; }} />
      </div>
      <p className="nota">Con {m(altura)} a subir (lo de "Termina", arriba), estas son las escaleras que entran en {m(base ?? baseActual)}.
        Tocá <strong>Usar esta</strong> en la que quieras: cambia la alzada y la pisada de arriba.</p>
      {aplicada && <p className={aplicada.error ? 'error' : 'nota ok'}>{aplicada.texto}</p>}
      <table className="tabla-largueros">
        <thead><tr><th>Escalones</th><th>Alzada</th><th>Pisada</th><th>¿Cómoda?</th><th /></tr></thead>
        <tbody>
          {opciones.map((o) => (
            <tr key={o.contrahuellas} className={o.contrahuellas === resumen.contrahuellas && Math.abs(o.pisada - esc.huella) < 0.0005 ? 'elegida' : ''}>
              <td>{o.contrahuellas} alzadas · {o.contrahuellas - 1} pisadas{o.recomendada ? ' ★' : ''}</td>
              <td>{cm(o.alzada)}</td>
              <td>{cm(o.pisada)}</td>
              <td className={o.comoda ? 'ok' : 'falta'}>{o.comoda ? '✓ sí' : '✗ no'}</td>
              <td>{entra(o) && o.comoda ? <button type="button" className="btn-mini" onClick={() => usar(o)}>Usar esta</button> : <small>{entra(o) ? 'no cómoda' : 'fuera de medida'}</small>}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <small className="nota">★ la más cómoda (2 alzadas + 1 pisada entre 60 y 65 cm). Con más lugar, pisadas más largas y escalera más tendida.</small>
    </>
  );
}

/**
 * v1.183.1 (Leandro: "agarrar la base de la escalera y moverla mientras me dice la distancia al borde de piso que
 * elegí, y que recalcule los apoyos de escalón con la pisada y alzada"): el pie se mueve cambiando la PISADA (la alzada
 * la manda la altura). Se escribe la distancia o se corre de a 1 o 5 cm; los apoyos los vuelve a armar la escalera.
 */
export function PieDeLaEscalera({ esc, resumen, escalera, params, medioBorde, cambiarEscalera, probarEscalera = null, zancas = [] }) {
  const arranque = arranqueEnPlanta(escalera);
  const paredes = distanciasDelPie(arranque, geometriaLados(params), medioBorde);
  const [lado, setLado] = useState(null);
  const [cara, setCara] = useState('interior');
  const [aviso, setAviso] = useState(null); // { texto, opciones?: [{ texto, opcion }] (botones para elegir) }
  // v1.183.1 (Leandro: "la zanca figura de 4,03 m y realmente es de 3734 mm; si no alcanza le agrego pedazos"): el largo
  // real del larguero que tenés, para ver si alcanza con este pie (y con esta madera) o llevar el pie hasta donde llega.
  const realCargado = zancas.find((z) => z.medidaReal)?.largo ?? null;
  const [largoReal, setLargoReal] = useState(realCargado);
  if (!arranque || paredes.length === 0 || !(resumen?.contrahuellas > 1)) return null;
  const pared = paredes.find((p) => p.lado === lado) ?? paredes[0];
  const n = resumen.contrahuellas;
  const altura = resumen.alturaTotal;
  const m = (v) => v.toFixed(3).replace('.', ',');
  const cm = (v) => `${(v * 100).toFixed(1).replace('.', ',')} cm`;
  const baseHoy = (n - 1) * esc.huella;
  const sentido = pared.alejarse[0] * arranque.direccion[0] + pared.alejarse[1] * arranque.direccion[1]; // ±1
  const distanciaConBase = (b) => pared[cara] + (b - baseHoy) / sentido; // del borde elegido, con esa base
  const textoDe = (o) => `${o.contrahuellas} alzadas de ${cm(o.alzada)} y ${o.contrahuellas - 1} pisadas de ${cm(o.pisada)}`;
  /** Aplica una escalera cómoda (y avisa si cambió la cantidad de escalones). */
  const aplicar = (o, texto = null) => {
    const error = cambiarEscalera(cambiosDeComoda(o));
    setAviso(error ? { texto: `No se pudo: ${error}` }
      : { ok: true, texto: `✓ ${texto ?? ''}${textoDe(o)} (2 alzadas + 1 pisada = ${cm(2 * o.alzada + o.pisada)})${o.contrahuellas !== n ? `: cambió a ${o.contrahuellas} alzadas para seguir cómoda` : ''}.` });
    return error;
  };
  // v1.183.5 (Leandro: "nunca debo perder la regla de comodidad, es lo que manda"): el pie va adonde se pide solo si ahí
  // la escalera es cómoda (si hace falta, con un escalón más o menos). Si no, no se mueve y dice dónde sí.
  // v1.183.6 (Leandro: "13 alzadas de 18,7 me parece alto, yo ingresé 17 cm"): primero SU alzada. Si con esa el pie no
  // queda cómodo donde pidió, no elige solo: ofrece correr el pie (mismas alzadas) o cambiar la cantidad de escalones.
  const nombreCara = `${cara === 'interior' ? 'cara interior' : 'cara exterior'} de ${nombreDePared(pared.lado, params)}`;
  const opcionesPara = (r, conPie = true) => [
    r.mismas && { texto: `Con tus ${textoDe(r.mismas)}${conPie ? `: el pie a ${m(distanciaConBase(r.mismas.base))} m de la ${nombreCara}` : ''}`, opcion: r.mismas },
    r.otra && { texto: `Con ${textoDe(r.otra)}: el pie donde pediste`, opcion: r.otra },
  ].filter(Boolean);
  const irABase = (base) => {
    const r = comodaParaBase(base, altura, n);
    if (r.mismas?.ok) return aplicar(r.mismas);
    const texto = `Con el pie ahí y tus ${n} alzadas de ${cm(altura / n)}, la escalera no es cómoda. Elegí:`;
    setAviso({ texto, opciones: opcionesPara(r) });
    return texto;
  };
  const llevarA = (distancia) => {
    const pisada = pisadaParaElPie(pared, cara, distancia, arranque.direccion, esc.huella, n);
    return pisada === null ? 'No se puede' : irABase((n - 1) * pisada);
  };
  // El largo del larguero de punta a punta (la cara más larga, la que se corta): el de la cuenta con soportes, o el de
  // la pieza de la zanca.
  const largoDe = (r) => largoDelLarguero(r); // v1.184.1: de punta a punta, en todos lados igual
  const largoHoy = largoDelLarguero(resumen, zancas[0]);
  const falta = largoReal && largoHoy ? largoHoy - largoReal : null; // > 0: el larguero no alcanza
  const usarLargoReal = () => {
    if (!probarEscalera) return;
    const r = comodaParaLargo(largoReal, altura, n, (h, k) => largoDelLarguero(probarEscalera({ huella: h, contrahuellaObjetivo: altura / k }), resumen.larguero ? null : zancas[0]));
    if (r.mismas?.ok) { aplicar(r.mismas, `Tu larguero de ${m(largoReal)} m alcanza con `); return; }
    const c = r.mismas;
    setAviso({ texto: `Con tus ${n} alzadas de ${cm(altura / n)}, un larguero de ${m(largoReal)} m no da una escalera cómoda${c ? `: tiene que medir ${m(c.largo)} m (${c.largo > largoReal ? `agregale ${cm(c.largo - largoReal)}` : `cortale ${cm(largoReal - c.largo)}`})` : ''}. Elegí:`,
      opciones: [
        c && { texto: `Con tus ${textoDe(c)} (larguero de ${m(c.largo)} m)`, opcion: c },
        r.otra && { texto: `Con ${textoDe(r.otra)}: tu larguero de ${m(largoReal)} m alcanza`, opcion: r.otra },
      ].filter(Boolean) });
  };
  const comoda = esComoda(resumen.contrahuella, esc.huella);
  const blondel = 2 * resumen.contrahuella + esc.huella;
  const hacerlaComoda = () => {
    const r = comodaParaBase(baseHoy, altura, n);
    if (r.mismas?.ok) return aplicar(r.mismas, 'Sin mover el pie: ');
    setAviso({ texto: `Para que sea cómoda con tus ${n} alzadas de ${cm(altura / n)} hay que correr el pie; o se cambia la cantidad de escalones. Elegí:`,
      opciones: opcionesPara(r) });
    return null;
  };
  return (
    <div className="pie-de-escalera">
      <h3 className="subtitulo">Pie de la escalera (dónde arranca)</h3>
      {!comoda && (
        <p className="error regla-comodidad" role="alert">🔴 Hoy no cumple la regla de comodidad: 2 alzadas + 1 pisada = {cm(blondel)} (tiene que
          ser de 60 a 65 cm, alzada hasta 20 cm y pisada desde 22 cm).{' '}
          <button type="button" className="btn-mini" onClick={hacerlaComoda}>Hacerla cómoda</button></p>
      )}
      <div className="grid-params">
        <label>Desde el borde de piso de
          <select value={pared.lado} onChange={(e) => setLado(e.target.value)}>
            {paredes.map((p) => <option key={p.lado} value={p.lado}>{nombreDePared(p.lado, params)} ({p.lado})</option>)}
          </select>
        </label>
        <label>Su
          <select value={cara} onChange={(e) => setCara(e.target.value)}>
            <option value="interior">cara interior</option>
            <option value="exterior">cara exterior</option>
          </select>
        </label>
        <CampoNumero key={`${pared.lado}-${cara}-${esc.huella}-${n}`} etiqueta="Hasta la primera contrahuella" unidad="m"
          valor={Number(pared[cara].toFixed(3))} onCambio={llevarA} />
      </div>
      <div className="pie-acciones correr-pie">
        {[-0.05, -0.01, 0.01, 0.05].map((d) => (
          <button key={d} type="button" className="btn-mini" onClick={() => llevarA(pared[cara] + d)}>
            {d < 0 ? '← acercar' : 'alejar →'} {Math.abs(d * 100)} cm</button>
        ))}
      </div>
      {largoHoy !== null && (<>
        <div className="grid-params">
          <CampoNumero key={`real-${realCargado}`} etiqueta="Tu larguero mide (real, de punta a punta)" unidad="m" valor={largoReal ?? 0}
            onCambio={(v) => { if (v < 0 || v > 12) return 'Entre 0 y 12 m'; setLargoReal(v || null); return null; }} />
        </div>
        <p className="nota larguero-real" role="status">Con este pie y la madera de {cm(resumen.espesorPeldano ?? 0.05)}, el larguero tiene que medir
          {' '}<strong>{m(largoHoy)} m</strong> (de punta a punta, la cara más larga).
          {falta !== null && Math.abs(falta) >= 0.005 && (falta > 0
            ? <> El tuyo mide {m(largoReal)} m: <strong className="falta">le faltan {cm(falta)}</strong> (agregale un pedazo, o llevá el pie más cerca).</>
            : <> El tuyo mide {m(largoReal)} m: <strong>te sobran {cm(-falta)}</strong> (cortalo, o llevá el pie más lejos).</>)}
          {falta !== null && Math.abs(falta) < 0.005 && <> ✓ El tuyo alcanza justo.</>}</p>
        {falta !== null && Math.abs(falta) >= 0.005 && probarEscalera && (
          <button type="button" className="btn-sec" onClick={usarLargoReal}>↔ Llevar el pie hasta donde llega tu larguero de {m(largoReal)} m (cómoda)</button>
        )}
      </>)}
      {aviso && (
        <p className={aviso.ok ? 'nota ok' : 'error'} role={aviso.ok ? 'status' : 'alert'}>{aviso.texto}
          {(aviso.opciones ?? []).map((o) => (
            <button key={o.texto} type="button" className="btn-sec opcion-comoda" onClick={() => aplicar(o.opcion)}>{o.texto}</button>
          ))}</p>
      )}
      <p className="nota" role="status">📏 Hoy: {paredes.map((p) => `${nombreDePared(p.lado, params)} ${m(p.interior)} m de la cara interior (${m(p.exterior)} de la exterior)`).join(' · ')}.
        {' '}{n} alzadas de {cm(resumen.contrahuella)} y {n - 1} pisadas de {cm(esc.huella)}{' '}
        <span className={comoda ? 'ok' : 'falta'}>(2 alzadas + 1 pisada = {cm(blondel)}{comoda ? ', cómoda' : ', no cumple la regla de comodidad'})</span>.
        {/* v1.183.1 (Leandro: "el piso del altillo es el último peldaño, con el fenólico de 18 mm encima"). */}
        {' '}La última alzada llega al piso del altillo terminado (es el último peldaño): sube {m(resumen.alturaTotal)} m
        {' '}de piso terminado a piso terminado{(esc.pisoFlotante ?? 0) > 0 ? `, con el piso flotante de ${cm(esc.pisoFlotante)} en los dos` : ''}.
        {' '}<strong>Manda la regla de comodidad</strong>: al correr el pie la escalera queda siempre cómoda, con tu alzada; si con esa no
        entra, te deja elegir entre correr el pie o cambiar la cantidad de escalones. Arriba no se mueve y los apoyos de escalón la siguen.</p>
    </div>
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
  const comoda = esComoda(resumen.contrahuella, esc.huella); // v1.183.5: la misma regla en todos lados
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
        {/* v1.171 (Leandro: "¿en la alzada ya calcula el alto de la madera?"): sí; la madera se escribe acá también. */}
        <CampoNumero etiqueta="Espesor de la madera del peldaño" sufijo="cm" decimales={1} valor={Number(((esc.espesorPeldano ?? 0.05) * 100).toFixed(1))}
          onCambio={(v) => (v >= 1 && v <= 12 ? cambiar('escalera.espesorPeldano')(Number((v / 100).toFixed(4))) : 'De 1 a 12 cm')} />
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
        {' · '}{comoda ? '✓ cómoda' : `✗ incómoda (2 alzadas + 1 pisada = ${cm(resumen.blondel)}; lo cómodo es de 60 a 65 cm, alzada hasta 20 y pisada desde 22)`}
      </p>
      <small className="nota">La alzada se mide de arriba de una madera a arriba de la siguiente (y del piso terminado al primer escalón):
        el espesor de la madera <strong>no la cambia</strong>, hace bajar los hierros. Por eso el largo del larguero sí cambia con la madera.</small>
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

export default function PanelEscalera({ params, resumen, unidad, cambiar, cambiarEscalera, escalera, entrepiso, zancas = [], medioColumna = 0.04, medioBorde = 0.04, onRearmar = null, piezasEscalera = [], probarEscalera = null }) {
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
          {esc.forma === 'recta' && !esc.compensada?.activa && escalera && (
            <PieDeLaEscalera esc={esc} resumen={resumen} escalera={escalera} params={params} medioBorde={medioBorde} cambiarEscalera={cambiarEscalera} probarEscalera={probarEscalera} zancas={zancas} />
          )}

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
            {/* v1.183.1 (Leandro: "y agregar 8 mm de piso flotante a futuro") */}
            <CampoOpcional casilla="Piso flotante a futuro (en los dos pisos)" etiqueta="Espesor del piso flotante" unidad={unidad}
              valorPorDefecto={0.008} valor={esc.pisoFlotante ?? 0} onCambio={cambiar('escalera.pisoFlotante')} />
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
                    <tr key={t.nombre} className={`fila-elegible${Math.abs(t.espesor - (resumen.espesorPeldano ?? 0.05)) < 0.0005 ? ' elegida' : ''}`}
                      onClick={() => cambiar('escalera.espesorPeldano')(t.espesor)} title="Usar esta madera">
                      {/* v1.171 (Leandro: "en la tabla de largueros, al seleccionar distintos no los cambia"): tocar la fila elige esa madera. */}
                      <td><button type="button" className="btn-link">{t.nombre} ({(t.espesor * 100).toFixed(1).replace('.', ',')} cm)</button></td>
                      {zancas.length > 1 && t.largos.map((l, i) => <td key={zancas[i].id}>{m(l)} m</td>)}
                      <td><strong>{m(t.total)} m</strong></td>
                    </tr>
                  ))}
                </tbody>
                {zancas.some((z) => z.medidaReal) && (
                  <tfoot><tr><td colSpan={zancas.length > 1 ? zancas.length + 2 : 2}>
                    <small>Medida real cargada: {zancas.map((z, i) => (z.medidaReal ? `larguero ${i + 1} ${m(z.largo)} m` : null)).filter(Boolean).join(' · ')}
                      {' '}(la tabla muestra la del cálculo). Para que se acomode a la escalera, "Rearmar escalera".</small>
                  </td></tr></tfoot>
                )}
              </table>
            );
          })()}

          {/* v1.152 (Leandro: "ingresando la base de la escalera con la distancia al exterior del borde de piso, que me dé
              el largo de los largueros y cómo cambia la medida de pisada y alzada"). */}
          {!soportes && resumen && esc.forma === 'recta' && <CalcularPorBase esc={esc} resumen={resumen} cambiarEscalera={cambiarEscalera} />}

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
