// ==========================================================
// NivelarPiso2 (v1.183.6): el piso 2 a una altura medida hierro a hierro
// ----------------------------------------------------------
// Pedido de Leandro: "que la cara de arriba quede a 2385 mm de la cara
// superior del piso de planta baja, y poder nivelar los transversales, la
// estructura y los bordes del piso 2 con esa altura: hoy los perfiles quedan
// por encima". Elegido: hierro a hierro, todo al ras de los bordes y la
// madera encima. Las cuentas están en motor/nivelarPiso2.js.
// ==========================================================

import { metros3 as m3 } from '../motor/formato.js'; // v1.184.3: formatos de un solo lugar
import { useState } from 'react';
import CampoNumero from './CampoNumero.jsx';
import { NOMBRE_TIPO_PIEZA } from '../motor/estructura.js';
import { nivelarPiso2, nivelarPlantaBaja, alturaHierroAHierro } from '../motor/nivelarPiso2.js';
import { subidaDeLosBordes } from '../motor/pisos.js'; // v1.184.3
import { medidaAlto } from '../motor/uniones.js';

const cm = (v) => `${(Math.abs(v) * 100).toFixed(1).replace('.', ',')} cm`;

/**
 * @param piezas        las de la obra (para leer cómo está hoy)
 * @param cambiarVarios ([ruta, valor][]) => error | null
 */
export default function NivelarPiso2({ params, aberturas, catalogo, piezas, cambiarVarios }) {
  const hoy = alturaHierroAHierro(piezas, catalogo, params);
  const [medida, setMedida] = useState(null);
  const [resultado, setResultado] = useState(null);
  if (hoy === null) return null;
  const valor = medida ?? hoy;
  // v1.184.3 (Leandro: "las columnas del entrepiso no hacen contacto con la viga de cierre"): si los bordes o vigas del
  // piso 2 están corridos a mano de alto, lo que la app arma contra ellos (columnas del entrepiso, la escalera) usa la
  // altura de Estructura y no los toca. Nivelar a la medida de hoy pasa esa altura a "Altura del piso 2".
  const corridos = subidaDeLosBordes(params, 'piso2');
  // v1.185 (con el archivo del 20/12: "Altura del piso 2" ya en 2,385 y los bordes todavía 4 cm arriba por una edición
  // vieja): la otra salida es bajar los bordes a la altura de Estructura (manda la medida de Estructura).
  const segunEstructura = Number((params.alturaPiso2 + medidaAlto({ tipo: 'marco-piso2' }, catalogo) / 2
    - medidaAlto({ tipo: 'marco-piso' }, catalogo) / 2).toFixed(4));
  const nivelar = (alturaPedida = valor) => {
    const r = nivelarPiso2(params, aberturas, catalogo, alturaPedida);
    if (r.error) { setResultado({ error: r.error }); return; }
    const error = cambiarVarios(r.cambios);
    setResultado(error ? { error } : r);
    setMedida(null);
  };
  return (
    <div className="nivelar-piso2">
      <h4 className="subtitulo-pared">Piso 2 hierro a hierro</h4>
      {/* v1.184.3 (auditoría, punto 8): las tres medidas del piso 2, una al lado de la otra, con lo que mide cada una. */}
      {params.pisosTerminados?.piso2 && (
        <p className="nota alturas-piso2" role="status">Las alturas del piso 2, desde planta baja:
          {' '}<strong>eje a eje de los bordes</strong> {m3(params.alturaPiso2)} m ("Altura del piso 2") ·
          {' '}<strong>hierro a hierro</strong> (cara de arriba a cara de arriba de los bordes) {m3(hoy)} m ·
          {' '}<strong>piso terminado a piso terminado</strong> (lo que sube la escalera) {m3(params.pisosTerminados.piso2.terminado - params.pisosTerminados.piso.terminado)} m.</p>
      )}
      <div className="grid-params">
        <CampoNumero etiqueta="De la cara de arriba del borde de planta baja a la cara de arriba del borde del piso 2" unidad="mm"
          valor={valor} onCambio={(v) => { if (v < 0.5 || v > 6) return 'Entre 0,5 y 6 m'; setMedida(v); setResultado(null); return null; }} />
      </div>
      {Math.abs(corridos) >= 0.002 && (
        <p className="error bordes-corridos" role="alert">⚠ Los bordes o vigas del piso 2 están corridos a mano {cm(corridos)} {corridos > 0 ? 'arriba' : 'abajo'}: las columnas
          del entrepiso y la escalera se arman con "Altura del piso 2" y no los tocan.{' '}
          <button type="button" className="btn-mini" onClick={() => nivelar(segunEstructura)}>Llevarlos a "Altura del piso 2" ({m3(segunEstructura)} m hierro a hierro)</button>
          {' '}<button type="button" className="btn-mini" onClick={() => nivelar(hoy)}>Pasar su altura ({m3(hoy)} m) a "Altura del piso 2" (quedan donde están)</button></p>
      )}
      <button type="button" className="btn-sec" onClick={() => nivelar()}>⎯ Nivelar todo el piso 2 a {m3(valor)} m (al ras de los bordes)</button>
      <small className="nota">Deja a esa altura la cara de arriba de los bordes, vigas de cierre, estructura de hierro y transversales del piso 2
        (los de la app y los agregados a mano). Los tirantes de madera van apoyados encima. Solo cambian alturas.</small>
      {resultado?.error && <p className="error" role="alert">{resultado.error}</p>}
      {resultado && !resultado.error && (
        <p className="nota ok" role="status">✓ La cara de arriba del piso 2 quedó a {m3(valor)} m de la cara de arriba del borde de planta baja (hierro a hierro);
          {' '}"Altura del piso 2" (eje a eje de los bordes) = {m3(resultado.alturaPiso2)} m.
          {resultado.movidas.length > 0 && <> Acomodé {resultado.movidas.length} corrida{resultado.movidas.length === 1 ? '' : 's'} a mano: {resultado.movidas.slice(0, 6).map((x) => `${(NOMBRE_TIPO_PIEZA[x.tipo] ?? x.tipo).toLowerCase()} ${x.subir > 0 ? 'sube' : 'baja'} ${cm(x.subir)}`).join(', ')}{resultado.movidas.length > 6 ? '…' : '.'}</>}
          {resultado.fajas.length > 0 && <> ⚠ {resultado.fajas.length === 1 ? 'Una faja de pared estaba' : `${resultado.fajas.length} fajas de pared estaban`} a la altura de los bordes ({resultado.fajas.join(', ')}): no la toqué; si hace de borde, subila en Paredes.</>}
          {' '}La escalera se recalcula sola (manda la regla de comodidad).</p>
      )}
    </div>
  );
}

/**
 * v1.183.7 (Leandro: "en el piso de abajo también tengo que poder nivelar todos al ras de los bordes"): la altura la da
 * la elevación (no se toca); bordes, estructura y transversales de planta baja quedan con la cara de arriba en la de
 * los bordes.
 */
export function NivelarPlantaBaja({ params, aberturas, catalogo, cambiarVarios }) {
  const [resultado, setResultado] = useState(null);
  const nivelar = () => {
    const r = nivelarPlantaBaja(params, aberturas, catalogo);
    if (r.error) { setResultado({ error: r.error }); return; }
    const error = cambiarVarios(r.cambios);
    setResultado(error ? { error } : r);
  };
  // v1.184 (Leandro: "el piso se debe tomar desde el borde de piso, no desde la tierra"): el piso terminado de los dos
  // niveles, contado desde la cara de arriba del borde de planta baja (el mismo para la escalera, los muebles y los tabiques).
  const pt = params.pisosTerminados;
  const desdeBorde = (y) => y - pt.referencia;
  return (
    <div className="nivelar-piso2 nivelar-planta-baja">
      {pt && (
        <p className="nota pisos-terminados" role="status">📏 Piso terminado, desde la cara de arriba del borde de planta baja (lo usan la escalera,
          los muebles, las mesadas y los tabiques): planta baja <strong>+{cm(desdeBorde(pt.piso.terminado))}</strong>
          {pt.piso2 && <> · piso 2 <strong>{m3(desdeBorde(pt.piso2.terminado))} m</strong> (borde {m3(desdeBorde(pt.piso2.borde))}
            {pt.piso2.estructura > pt.piso2.borde + 1e-4 ? ` + tirantes ${cm(pt.piso2.estructura - pt.piso2.borde)}` : ''}
            {' '}+ placa{(params.escalera?.pisoFlotante ?? 0) > 0 ? ' y flotante' : ''} {cm(pt.piso2.terminado - pt.piso2.estructura)})</>}.</p>
      )}
      <button type="button" className="btn-sec" onClick={nivelar}>⎯ Nivelar todo el piso de planta baja al ras de los bordes</button>
      <small className="nota">Bordes, estructura de hierro y transversales (los de la app y los agregados, también los corridos a mano) con la
        cara de arriba en la de los bordes. La altura no cambia (la da la elevación). Los tirantes de madera van encima.</small>
      {resultado?.error && <p className="error" role="alert">{resultado.error}</p>}
      {resultado && !resultado.error && (
        <p className="nota ok" role="status">✓ Todo el piso de planta baja al ras de la cara de arriba de sus bordes.
          {resultado.movidas.length > 0
            ? <> Se movieron {resultado.movidas.length}: {resultado.movidas.slice(0, 6).map((x) => `${(NOMBRE_TIPO_PIEZA[x.tipo] ?? x.tipo).toLowerCase()} ${x.subir > 0 ? 'sube' : 'baja'} ${cm(x.subir)}`).join(', ')}{resultado.movidas.length > 6 ? '…' : '.'}</>
            : ' Ya estaba todo al ras.'}</p>
      )}
    </div>
  );
}
