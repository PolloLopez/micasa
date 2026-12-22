// ==========================================================
// EscaleraEnObra (v1.186): cargar la zanca como está puesta y que la app
// calcule los escalones (las cuentas, en motor/escaleraEnObra.js).
// ----------------------------------------------------------
// Pedido de Leandro (20/12): "no me parece práctico el motor de cálculo de la
// escalera. Quiero poner cómo está realmente la zanca, la alzada y la pisada.
// Que la app calcule los escalones (desde donde mido el tope, el piso va a
// subir 18 mm del fenólico, más 10 mm a futuro de piso flotante)".
// Elegido: el pie contra el tope y arriba apoyada en la viga de cierre; manda
// la alzada; para cada ángulo, la altura desde el piso y la medida sobre la
// zanca, en una tabla para imprimir.
// ==========================================================

import CampoNumero from './CampoNumero.jsx';
import { escaleraEnObra, escalerasComodasEnObra } from '../motor/escaleraEnObra.js';

const cm1 = (v) => (v * 100).toFixed(1).replace('.', ',');
const m3 = (v) => v.toFixed(3).replace('.', ',');

/**
 * @param escalera        params.escalera (usa enObra, contrahuellaObjetivo, espesorPeldano, grosorPisoAbajo, pisoFlotante)
 * @param pisos           params.pisosTerminados (piso y piso2: borde = hierro, terminado = con placa y piso flotante)
 * @param base            lo que sale del 3D para empezar: { corrida, subida, alto (de la zanca), anchoViga, fenolico (m) }
 * @param cambiarEscalera (cambios) => error | null
 */
export default function EscaleraEnObra({ escalera, pisos, base, cambiarEscalera }) {
  if (!escalera?.activa || !pisos?.piso2 || !base) return null;
  const enObra = escalera.enObra ?? {};
  const corrida = enObra.corrida ?? base.corrida;
  const subida = enObra.subida ?? base.subida;
  const largoReal = enObra.largoReal ?? 0;
  const pisoAbajo = pisos.piso.terminado - pisos.piso.borde; // lo que sube el piso sobre el hierro
  const alturaTotal = pisos.piso2.terminado - pisos.piso.terminado;
  const r = escaleraEnObra({ corrida, subida, alto: base.alto, pisoAbajo, alturaTotal, alzadaObjetivo: escalera.contrahuellaObjetivo ?? 0.17,
    espesorPeldano: escalera.espesorPeldano ?? 0.045, largoReal, anchoViga: base.anchoViga });
  const guardar = (campo) => (v) => cambiarEscalera({ enObra: { ...enObra, [campo]: v } });
  // v1.195 (Leandro: "al seleccionar 12 alzadas de 19,5 (pisada 25,8) la zanca pasó de 37,1° a 39,2° y la pisada a
  // 23,9"): la zanca ya está puesta. Sin corrida y subida cargadas se tomaban las de la escalera planeada, que cambian
  // con la alzada: al cambiar la alzada se fijan las de ahora, así el ángulo no se mueve y queda lo que se eligió.
  const conAlzada = (alzada) => cambiarEscalera({ contrahuellaObjetivo: alzada, enObra: { ...enObra, corrida, subida } });
  // v1.196 (Leandro: "la UX de la escalera la sigo notando tediosa"): las escaleras cómodas posibles, cada una con lo
  // que hay que hacer en obra. Un toque la deja elegida (alzada y, si hay que correr el pie, la corrida nueva).
  const datosZanca = { corrida, subida, alto: base.alto, pisoAbajo, alturaTotal, espesorPeldano: escalera.espesorPeldano ?? 0.045,
    largoReal, anchoViga: base.anchoViga };
  const comodas = escalerasComodasEnObra(datosZanca);
  const usar = (o) => cambiarEscalera({ contrahuellaObjetivo: o.alzada, huella: o.pisada, enObra: { ...enObra, corrida: o.corrida, subida } });
  const imprimir = () => {
    if (r.error) return;
    const filas = r.peldanos.map((p) => `<tr><td>${p.numero}</td><td>${cm1(p.caraDeArriba)}</td><td>${cm1(p.anguloDesdePiso)}</td>`
      + `<td><b>${cm1(p.anguloDesdeHierro)}</b></td><td><b>${cm1(p.sobreLaZanca)}</b></td><td>${cm1(p.desdeElTope)}</td></tr>`).join('');
    const html = `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>Escalones sobre la zanca</title>
<style>body{font-family:system-ui,sans-serif;margin:24px;color:#111}table{border-collapse:collapse;width:100%}th,td{border:1px solid #999;padding:6px 8px;text-align:right}th{background:#eee}td:first-child,th:first-child{text-align:center}p{margin:4px 0}</style></head><body>
<h2>Escalones sobre la zanca</h2>
<p>Zanca a ${r.angulo.toString().replace('.', ',')}° · del tope a la cara de la viga de cierre ${m3(corrida)} m · hierro a hierro ${m3(subida)} m.</p>
<p>${r.alzadas} alzadas de ${cm1(r.alzada)} cm (con la madera de ${cm1(escalera.espesorPeldano ?? 0.045)} cm) · pisada ${cm1(r.pisada)} cm · 2 alzadas + pisada = ${cm1(r.blondel)} cm ${r.comoda ? '(cómoda)' : '(NO es cómoda: 60 a 65 cm)'}.</p>
<p>El piso sube ${Math.round(pisoAbajo * 1000)} mm sobre el hierro (placa + piso flotante). El último escalón es el piso de arriba.</p>
<p>Ángulos: la medida es hasta la <b>cara de arriba del ángulo</b> (donde apoya la madera). "Sobre la zanca": desde la punta de abajo de la zanca (la que toca el tope), por su cara de arriba.</p>
<table><thead><tr><th>Peldaño</th><th>Madera, cara de arriba<br>desde piso terminado (cm)</th><th>Ángulo<br>desde piso terminado (cm)</th><th>Ángulo<br>desde el hierro, hoy (cm)</th><th>Ángulo sobre la zanca<br>desde la punta (cm)</th><th>En planta<br>desde el tope (cm)</th></tr></thead><tbody>${filas}</tbody></table>
<script>window.onload=()=>window.print()</script></body></html>`;
    const w = window.open('', '_blank');
    if (w) { w.document.write(html); w.document.close(); }
  };
  return (
    <div className="escalera-en-obra">
      <h4 className="subtitulo-pared">🪜 Escalera como está en obra</h4>
      <p className="nota">Cargá la zanca como está puesta: el pie contra el tope y arriba apoyada en la viga de cierre. La pisada sale del
        ángulo de la zanca (con la zanca fija, manda la alzada) y la app te da dónde soldar cada ángulo.</p>
      <div className="grid-params">
        <CampoNumero etiqueta="Del tope a la cara de la viga de cierre (en planta)" unidad="m" valor={corrida} onCambio={(v) => {
          if (!(v > 0.5 && v < 10)) return 'Entre 0,5 y 10 m'; return guardar('corrida')(v); }} />
        <CampoNumero etiqueta="Hierro a hierro (del piso de abajo a la cara de arriba de la viga)" unidad="m" valor={subida} onCambio={(v) => {
          if (!(v > 0.5 && v < 6)) return 'Entre 0,5 y 6 m'; return guardar('subida')(v); }} />
        <CampoNumero etiqueta="Largo real de la zanca (cara de arriba, punta a punta; 0 = no la midas)" unidad="m" valor={largoReal} onCambio={(v) => {
          if (!(v >= 0 && v < 10)) return 'Entre 0 y 10 m'; return guardar('largoReal')(v); }} />
        <CampoNumero etiqueta="Alzada que querés (con la madera)" sufijo="cm" decimales={1} valor={(escalera.contrahuellaObjetivo ?? 0.17) * 100}
          onCambio={(v) => { if (!(v >= 10 && v <= 25)) return 'Entre 10 y 25 cm'; return conAlzada(v / 100); }} />
        <CampoNumero etiqueta="Espesor de la madera del peldaño" sufijo="cm" decimales={1} valor={(escalera.espesorPeldano ?? 0.045) * 100}
          onCambio={(v) => { if (!(v >= 1 && v <= 10)) return 'Entre 1 y 10 cm'; return cambiarEscalera({ espesorPeldano: v / 100 }); }} />
        <CampoNumero etiqueta="Piso flotante a futuro (en los dos pisos)" sufijo="mm" decimales={0} valor={Math.round((escalera.pisoFlotante ?? 0) * 1000)}
          onCambio={(v) => { if (!(v >= 0 && v <= 30)) return 'Entre 0 y 30 mm'; return cambiarEscalera({ pisoFlotante: v / 1000 }); }} />
      </div>
      <p className="nota">El piso sube <strong>{Math.round(pisoAbajo * 1000)} mm</strong> sobre el hierro abajo (placa + piso flotante); de piso terminado
        a piso terminado sube <strong>{m3(alturaTotal)} m</strong>.</p>
      {/* v1.202 (auditoría 22/12, punto 4: "dos paneles de escalera con resultados distintos"): "Armar la escalera" puede
          tener una altura escrita a mano (2,45) distinta de la de acá (piso terminado a piso terminado, 2,34): se avisa y
          se igualan de un toque. Manda la de los pisos terminados (la que se mide en obra). */}
      {escalera.alturaTotal > 0 && Math.abs(escalera.alturaTotal - alturaTotal) > 0.005 && (
        <p className="aviso" role="status">⚠ En "Armar la escalera" la altura a subir está escrita a mano: <strong>{m3(escalera.alturaTotal)} m</strong>; acá, de piso
          terminado a piso terminado, da <strong>{m3(alturaTotal)} m</strong>. Por eso los dos paneles dan escalones distintos.{' '}
          <button type="button" className="btn-mini" onClick={() => cambiarEscalera({ alturaTotal: 0 })}>Usar {m3(alturaTotal)} m en los dos</button></p>
      )}
      {r.error && <p className="error" role="alert">{r.error}</p>}
      {!r.error && (
        <>
          <p className={r.comoda ? 'nota ok' : 'error'} role="status">
            Zanca a <strong>{r.angulo.toString().replace('.', ',')}°</strong>: <strong>{r.alzadas} alzadas de {cm1(r.alzada)} cm</strong> y pisada
            {' '}<strong>{cm1(r.pisada)} cm</strong> · 2 alzadas + pisada = {cm1(r.blondel)} cm {r.comoda ? '✓ cómoda' : '✗ no es cómoda (de 60 a 65 cm)'}.</p>
          {/* v1.196: elegir entre las cómodas, de más escalones (más bajos) a menos. */}
          {comodas.length > 0 && (
            <div className="escaleras-comodas" role="group" aria-label="Escaleras cómodas con esta zanca">
              <strong>{r.comoda ? 'Otras escaleras cómodas con esta zanca' : 'Elegí una escalera cómoda (todos los escalones iguales)'}:</strong>
              <div className="tarjetas-escalera">
                {comodas.map((o) => {
                  const actual = o.alzadas === r.alzadas && Math.abs(o.mover) < 0.001;
                  return (
                    <button key={o.alzadas} type="button" disabled={actual}
                      className={`tarjeta-escalera${o.recomendada ? ' recomendada' : ''}${actual ? ' activa' : ''}`} onClick={() => usar(o)}>
                      <span className="titulo">{o.alzadas} escalones de <strong>{cm1(o.alzada)} cm</strong>{o.alzada > 0.185 ? ' (altos)' : ''}</span>
                      <span>pisada {cm1(o.pisada)} cm · {cm1(o.blondel)} cm ✓</span>
                      <span className="obra">{Math.abs(o.mover) < 0.001 ? 'Con la zanca como está'
                        : `Correr el pie ${cm1(Math.abs(o.mover))} cm ${o.mover > 0 ? 'alejándolo de la viga' : 'hacia la viga'}`}</span>
                      <span className="detalle">zanca a {o.angulo.toString().replace('.', ',')}° · mide {m3(o.largo)} m
                        {o.falta !== null && o.falta > 0.005 ? ` (a la tuya le faltan ${cm1(o.falta)} cm)` : ''}</span>
                      {o.recomendada && !actual && <span className="sello">Recomendada: la de más escalones sin correr mucho el pie</span>}
                      {actual && <span className="sello">La de ahora</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
          {!r.comoda && comodas.length === 0 && <p className="nota">Con esta zanca no hay escalera cómoda ni corriendo el pie 80 cm: revisá la
            corrida y la subida.</p>}
          <p className="nota">Para llegar a la cara de la viga, la cara de arriba de la zanca mide <strong>{m3(r.largo.hastaLaViga)} m</strong> (hasta el
            fondo de la viga, {m3(r.largo.hastaElFondo)} m).
            {r.largo.falta !== null && (r.largo.falta > 0.005 ? <> A tu zanca de {m3(largoReal)} m <strong>le faltan {cm1(r.largo.falta)} cm</strong>.</>
              : r.largo.falta < -0.005 ? <> A tu zanca de {m3(largoReal)} m le sobran {cm1(-r.largo.falta)} cm.</> : <> Tu zanca llega justo.</>)}</p>
          <table className="tabla-escalones">
            <thead><tr><th>Peldaño</th><th>Madera (cara de arriba) desde piso terminado</th><th>Ángulo desde piso terminado</th>
              <th>Ángulo desde el hierro (hoy)</th><th>Ángulo sobre la zanca, desde su punta</th><th>En planta desde el tope</th></tr></thead>
            <tbody>
              {r.peldanos.map((p) => (
                <tr key={p.numero}><td>{p.numero}</td><td>{cm1(p.caraDeArriba)} cm</td><td>{cm1(p.anguloDesdePiso)} cm</td>
                  <td><strong>{cm1(p.anguloDesdeHierro)} cm</strong></td><td><strong>{cm1(p.sobreLaZanca)} cm</strong></td><td>{cm1(p.desdeElTope)} cm</td></tr>
              ))}
            </tbody>
          </table>
          <small className="nota">El ángulo se mide hasta su cara de arriba (donde apoya la madera). "Sobre la zanca": desde la punta de abajo (la que
            toca el tope) por su cara de arriba, hasta donde la corta la cara de arriba del ángulo. El escalón {r.alzadas} es el piso de arriba.</small>
          <div className="pie-acciones">
            <button type="button" className="btn-sec" onClick={() => cambiarEscalera({ huella: r.pisada, contrahuellaObjetivo: r.alzada })}>
              Pasar al 3D ({r.alzadas} alzadas, pisada {cm1(r.pisada)} cm)</button>
            <button type="button" className="btn-sec" onClick={imprimir}>🖨 Imprimir la tabla</button>
          </div>
        </>
      )}
    </div>
  );
}
