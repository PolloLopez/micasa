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
import { escaleraEnObra } from '../motor/escaleraEnObra.js';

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
      {r.error && <p className="error" role="alert">{r.error}</p>}
      {!r.error && (
        <>
          <p className={r.comoda ? 'nota ok' : 'error'} role="status">
            Zanca a <strong>{r.angulo.toString().replace('.', ',')}°</strong>: <strong>{r.alzadas} alzadas de {cm1(r.alzada)} cm</strong> y pisada
            {' '}<strong>{cm1(r.pisada)} cm</strong> · 2 alzadas + pisada = {cm1(r.blondel)} cm {r.comoda ? '✓ cómoda' : '✗ no es cómoda (de 60 a 65 cm)'}.</p>
          {!r.comoda && r.opciones.some((o) => o.comoda) && (
            <p className="nota">Con esta zanca es cómoda con:{' '}
              {r.opciones.filter((o) => o.comoda).map((o) => (
                <button key={o.alzadas} type="button" className="btn-mini" onClick={() => conAlzada(o.alzada)}>
                  {o.alzadas} alzadas de {cm1(o.alzada)} cm (pisada {cm1(o.pisada)}, {cm1(o.blondel)} cm)</button>
              ))}</p>
          )}
          {/* v1.195: por qué la alzada elegida no entra con esta zanca (el ángulo decide la pisada). */}
          {!r.comoda && (() => {
            const tan = Math.tan((r.angulo * Math.PI) / 180);
            const objetivo = escalera.contrahuellaObjetivo ?? 0.17;
            const pisada = objetivo / tan;
            const rango = [Math.max(0.22, 0.6 - 2 * objetivo), 0.65 - 2 * objetivo];
            const angulos = rango.map((p) => ((Math.atan(objetivo / p) * 180) / Math.PI).toFixed(1).replace('.', ',')).reverse();
            return rango[0] <= rango[1] && (
              <p className="nota">Con una alzada de {cm1(objetivo)} cm, a {r.angulo.toString().replace('.', ',')}° la pisada da {cm1(pisada)} cm
                (2 alzadas + pisada = {cm1(2 * objetivo + pisada)} cm). Para que sea cómoda con esa alzada la pisada tiene que ser de
                {' '}{cm1(rango[0])} a {cm1(rango[1])} cm: la zanca a {angulos[0]}°–{angulos[1]}° (más acostada: correr el pie).</p>
            );
          })()}
          {!r.comoda && !r.opciones.some((o) => o.comoda) && <p className="nota">Con esta zanca no hay cantidad de escalones cómoda: el ángulo es muy
            parado o muy acostado (correr el pie cambia el ángulo).</p>}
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
