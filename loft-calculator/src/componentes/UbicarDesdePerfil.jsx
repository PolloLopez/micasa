// ==========================================================
// UbicarDesdePerfil (v1.183): ubicar una pieza midiendo desde otra paralela
// ----------------------------------------------------------
// Pedido de Leandro: "necesito agregar un ángulo que soldé sobre la estructura
// del piso para que le haga tope a la escalera, y esa medida la tengo que
// poder tener desde el interior y el exterior del borde de piso".
// Se elige desde qué perfil se mide (los paralelos más cercanos, ej. el borde
// de piso), desde qué cara (adentro, afuera o eje) y se ve la medida de hoy.
// Escribiendo otra medida, la pieza se corre (edición "mover", como siempre):
// nunca se cambia la pieza de enfrente.
// ==========================================================

import { metros3 as m3 } from '../motor/formato.js'; // v1.184.3: formatos de un solo lugar
import { useState } from 'react';
import CampoNumero from './CampoNumero.jsx';
import { NOMBRE_TIPO_PIEZA } from '../motor/estructura.js';
import { medidaAlto } from '../motor/uniones.js';
import { paralelasCercanas, medidaDesdePerfil, corrimientoDesdePerfil, apoyoDebajo, alturaSobreElPiso, mismaLineaEnPlanta, hastaPorDefecto, pieDeZancaDesdePerfil, topeContraElPie, DE_TODA_LA_CASA } from '../motor/ubicarDesdePerfil.js';

const base = (id) => String(id).split('~')[0];

/**
 * @param pieza     la pieza que se edita (en su lugar de ahora)
 * @param piezas    todas las de la obra (para buscar las paralelas)
 * @param actual    su edición actual (moverX, moverY, moverZ…)
 * @param onMover   (moverX, moverY, moverZ) => error | null
 */
export default function UbicarDesdePerfil({ pieza, piezas, catalogo, unidad, actual, onMover, elevacion = 0, nombrePared = (l) => l, pie = null }) {
  // v1.183.1: la altura sobre el piso (de la cara de arriba del borde de piso a lo más bajo de la pieza), editable.
  const pisoArriba = elevacion + medidaAlto({ tipo: 'marco-piso' }, catalogo) / 2;
  const altura = alturaSobreElPiso(pieza, catalogo, pisoArriba);
  const campoAltura = (
    <CampoNumero etiqueta="Altura sobre el piso (desde la cara de arriba del borde de piso)" unidad={unidad} valor={altura}
      onCambio={(v) => onMover(actual.moverX, Number((actual.moverY + v - altura).toFixed(4)), actual.moverZ)} />
  );
  // Los bordes de piso primero (es lo que se mide en obra), después el resto por cercanía.
  const todas = paralelasCercanas(pieza, piezas, catalogo);
  const esBorde = (c) => DE_TODA_LA_CASA.includes(c.otra.tipo);
  // v1.183.3: primero los bordes de piso de planta baja (lo que se mide en obra), después los del piso 2 y las vigas.
  const esDeAbajo = (c) => c.otra.tipo === 'marco-piso';
  // v1.185: después de los bordes, las columnas (el tope se mide hasta la columna del entrepiso), después el resto.
  const cercanas = [...todas.filter(esDeAbajo), ...todas.filter((c) => esBorde(c) && !esDeAbajo(c)), ...todas.filter((c) => c.columna),
    ...todas.filter((c) => !esBorde(c) && !c.columna).slice(0, 5)];
  const apoyo = apoyoDebajo(pieza, piezas, catalogo); // v1.183.1: "no lo puedo apoyar sobre el piso"
  // v1.184.3 (Leandro: "que el tope de escalera quede pegado contra el pie de la escalera").
  const contraElPie = pieza.tipo === 'tope-escalera' ? topeContraElPie(pieza, piezas, catalogo) : null;
  const [elegida, setElegida] = useState('');
  const [desde, setDesde] = useState('adentro');
  const [hastaElegido, setHasta] = useState(null); // null: la que conviene (ver hastaPorDefecto)
  const nombreTipo = (o) => (NOMBRE_TIPO_PIEZA[o.tipo] ?? o.tipo).toLowerCase();
  const botonApoyo = apoyo && Math.abs(apoyo.delta) >= 0.002 && (
    <button type="button" className="btn-sec apoyar-encima"
      onClick={() => onMover(actual.moverX, Number((actual.moverY + apoyo.delta).toFixed(4)), actual.moverZ)}>
      ⤓ Apoyarla encima de {nombreTipo(apoyo.otra)} ({apoyo.delta > 0 ? 'subir' : 'bajar'} {`${Math.round(Math.abs(apoyo.delta) * 1000) / 10}`.replace('.', ',')} cm)</button>
  );
  const botonPie = contraElPie && Math.abs(contraElPie.distancia) >= 0.002 && (
    <button type="button" className="btn-sec pegar-al-pie"
      onClick={() => onMover(Number((actual.moverX + contraElPie.mover[0]).toFixed(4)), actual.moverY, Number((actual.moverZ + contraElPie.mover[2]).toFixed(4)))}>
      ⇥ Pegarlo contra el pie de la escalera ({contraElPie.distancia > 0 ? 'alejarlo' : 'acercarlo'} {`${Math.round(Math.abs(contraElPie.distancia) * 1000) / 10}`.replace('.', ',')} cm)</button>
  );
  // v1.185 (Leandro: "el tope ya sé que mide 0,99 m hasta la cara exterior del borde de piso Calle: es la medida real;
  // ahora debe calcular cómo se acomodan los peldaños con la alzada que ingreso y la pisada"): al revés que el botón de
  // arriba, el TOPE queda donde está y se lleva el PIE de la escalera contra él. Arriba no se mueve: cambia la pisada
  // (con tus alzadas). Manda la regla de comodidad: si no queda cómoda, no se cambia y se dice qué opciones hay.
  const pisadaContraElTope = contraElPie && pie?.contrahuellas > 1 && Math.abs(contraElPie.distancia) >= 0.002
    ? Number((pie.huella - contraElPie.distancia / (pie.contrahuellas - 1)).toFixed(4)) : null;
  const [avisoPie, setAvisoPie] = useState(null);
  const cm1 = (v) => (v * 100).toFixed(1).replace('.', ',');
  const botonPieAlTope = pisadaContraElTope !== null && (
    <>
      <button type="button" className="btn-sec pie-al-tope"
        onClick={() => setAvisoPie(pie.cambiarHuella(pisadaContraElTope) || '✓ El pie de la escalera quedó contra el tope.')}>
        🪜 Llevar el pie de la escalera contra el tope (pisada {cm1(pie.huella)} → {cm1(pisadaContraElTope)} cm)</button>
      {avisoPie && <p className={avisoPie.startsWith('✓') ? 'nota ok' : 'error'} role="status">{avisoPie}</p>}
    </>
  );
  const pegado = contraElPie && Math.abs(contraElPie.distancia) < 0.002 && <p className="nota ok">✓ Pegado contra el pie de la escalera.</p>;
  if (cercanas.length === 0) return <div className="ubicar-desde-perfil">{botonApoyo}{botonPie}{botonPieAlTope}{pegado}<div className="grid-params">{campoAltura}</div></div>;
  // Por defecto, la más cercana (o el borde de piso, si está entre las cercanas: es lo que se mide en obra).
  const porDefecto = cercanas[0];
  const ref = cercanas.find((c) => c.otra.id === elegida) ?? porDefecto;
  // El borde de piso dice de qué pared es (hay uno por pared).
  // Las del piso 2 y las vigas de cierre no traen la pared en el id: es la del borde de piso que tienen debajo (paralelo,
  // a menos de 30 cm en planta), si hay.
  const bordes = piezas.filter((o) => /^marco-piso:[ABCD]$/.test(base(o.id)));
  const letraDe = (o) => {
    const m = /:([ABCD])$/.exec(base(o.id));
    if (m) return m[1];
    if (!DE_TODA_LA_CASA.includes(o.tipo)) return null;
    const cerca = bordes.find((b) => mismaLineaEnPlanta(o, b));
    return cerca ? /:([ABCD])$/.exec(base(cerca.id))[1] : null;
  };
  const pared = (o) => { const l = letraDe(o); return l ? ` de ${nombrePared(l)} (${l})` : ''; };
  const nombre = (c) => `${NOMBRE_TIPO_PIEZA[c.otra.tipo] ?? c.otra.tipo}${pared(c.otra)} (a ${m3(medidaDesdePerfil(c, 'adentro', hastaPorDefecto(c)))} m)`;
  const hasta = hastaElegido ?? hastaPorDefecto(ref);
  // Los nombres de las caras: en un borde de piso (o viga de cierre), interior y exterior de la casa.
  const caras = ref.deLaCasa
    ? [['adentro', 'cara interior'], ['afuera', 'cara exterior'], ['eje', 'eje (el medio)']]
    : [['adentro', 'cara que mira a la pieza'], ['afuera', 'cara de atrás'], ['eje', 'eje (el medio)']];
  const cosa = ref.paralela ? 'cara' : 'punta';
  const carasPieza = ref.deLaCasa
    ? [['cerca', `su ${cosa} hacia afuera de la casa`], ['lejos', `su ${cosa} hacia adentro de la casa`]]
    : [['cerca', `su ${cosa} más cercana`], ['lejos', `su ${cosa} más lejana`]];
  const medida = medidaDesdePerfil(ref, desde, hasta);
  // Las dos medidas para el metro, siempre a la vista (así se controla desde las dos caras).
  const deUna = medidaDesdePerfil(ref, 'adentro', hasta);
  const deOtra = medidaDesdePerfil(ref, 'afuera', hasta);
  const ponerMedida = (valor) => {
    const [dx, dy, dz] = corrimientoDesdePerfil(ref, desde, valor, hasta);
    return onMover(Number((actual.moverX + dx).toFixed(4)), Number((actual.moverY + dy).toFixed(4)), Number((actual.moverZ + dz).toFixed(4)));
  };
  // v1.183.4 (Leandro: "si muevo la zanca desde el borde de piso se mueve la parte del segundo piso y no debería: eso
  // debe hacer variar el largo"; y "me quedan los apoyos de escalón en el aire"): una zanca de la escalera NO se corre
  // entera. Desde un borde que tiene enfrente o detrás se mueve su PIE sobre el piso (cambia la pisada: arriba queda
  // fija, la zanca se alarga o acorta y los apoyos de escalón la siguen). De costado, no se mueve desde acá.
  if (pie && pieza.tipo === 'zanca') {
    const deFrente = !ref.paralela;
    const alPie = (d) => pieDeZancaDesdePerfil(ref, d, pieza, pie).medida;
    const moverPie = (valor) => {
      const { pisada } = pieDeZancaDesdePerfil(ref, desde, pieza, pie, valor);
      return pie.cambiarHuella(pisada);
    };
    return (
      <div className="ubicar-desde-perfil">
        <h3 className="subtitulo">Ubicar el pie de la zanca desde otro perfil</h3>
        <div className="grid-params">
          <label>Medir desde
            <select value={ref.otra.id} onChange={(e) => { setElegida(e.target.value); setHasta(null); }}>
              {cercanas.map((c) => <option key={c.otra.id} value={c.otra.id}>{nombre(c)}</option>)}
            </select>
          </label>
          <label>Desde su
            <select value={desde} onChange={(e) => setDesde(e.target.value)}>
              {caras.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
            </select>
          </label>
          {deFrente && <CampoNumero etiqueta="Hasta el pie (punta de abajo)" unidad={unidad} valor={alPie(desde)} onCambio={moverPie} />}
        </div>
        <p className="nota medidas-desde-perfil" role="status">
          {deFrente
            ? <>📏 Hasta el pie: desde la {caras[0][1]} <strong>{m3(alPie('adentro'))} m</strong> · desde la {caras[1][1]} <strong>{m3(alPie('afuera'))} m</strong>.
              {' '}La zanca mide <strong>{m3(pieza.largo)} m</strong>. Al cambiar la medida, arriba queda fija y el pie corre sobre el piso: cambia
              la pisada ({(pie.huella * 100).toFixed(1).replace('.', ',')} cm hoy), la zanca se alarga o acorta y los apoyos de escalón la siguen. Manda la regla de comodidad: si ahí no queda cómoda, no se mueve.</>
            : <>📏 De costado: desde la {caras[0][1]} <strong>{m3(medida)} m</strong> (hasta {carasPieza.find(([v]) => v === hasta)[1]}).
              {' '}La zanca no se corre de costado desde acá (los apoyos de escalón quedarían en el aire): se mueve la escalera entera con
              "Dónde va" en Escalera.</>}
        </p>
      </div>
    );
  }
  return (
    <div className="ubicar-desde-perfil">
      <h3 className="subtitulo">Ubicarla midiendo desde otro perfil</h3>
      {botonApoyo}
      {botonPie}{botonPieAlTope}
      {pegado}
      <div className="grid-params">
        <label>Medir desde
          <select value={ref.otra.id} onChange={(e) => { setElegida(e.target.value); setHasta(null); }}>
            {cercanas.map((c) => <option key={c.otra.id} value={c.otra.id}>{nombre(c)}</option>)}
          </select>
        </label>
        <label>Desde su
          <select value={desde} onChange={(e) => setDesde(e.target.value)}>
            {caras.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
          </select>
        </label>
        <label>Hasta
          <select value={hasta} onChange={(e) => setHasta(e.target.value)}>
            {carasPieza.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
          </select>
        </label>
        <CampoNumero etiqueta="Medida" unidad={unidad} valor={medida} onCambio={ponerMedida} />
        {campoAltura}
      </div>
      <p className="nota medidas-desde-perfil" role="status">📏 Hasta {carasPieza.find(([v]) => v === hasta)[1]}: desde la {caras[0][1]}{' '}
        <strong>{m3(deUna)} m</strong> · desde la {caras[1][1]} <strong>{m3(deOtra)} m</strong> (en planta
        {deUna < 0 ? '; negativa = queda más afuera que esa cara, encima del perfil' : ''}).</p>
    </div>
  );
}
