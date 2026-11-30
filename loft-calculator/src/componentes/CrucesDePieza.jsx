// ==========================================================
// CrucesDePieza (v1.88; v1.108 más claro): dónde se une la pieza tocada
// ----------------------------------------------------------
// Pedido de Leandro (24/11): "debería poder ingresar dónde se une y dónde
// no, en cada cruce, no en general. También para poder ponerlo debajo del
// otro fierro".
// v1.108 (Leandro: "las soldaduras no las veo claras, quiero que sea más
// claro cómo están soldadas, y poder elegir en una barra dónde se une o
// dónde está entera en el cruce"):
//   - abierto siempre (antes plegado, "Sus cruces (6)");
//   - un esquema de la barra con cada cruce en su lugar: ✂ se corta ahí
//     (soldada contra la otra), ━ pasa entera, ⤓ va debajo;
//   - en cada cruce, tres botones claros: "Se corta acá", "Pasa entera",
//     "Va debajo" (lo demás, en "Más…"), y cómo se suelda donde se corta.
// En el 3D, cada cruce es un punto con el mismo ícono: tocarlo marca su fila.
// ==========================================================

import { useEffect, useRef } from 'react';
import { NOMBRE_TIPO_PIEZA } from '../motor/estructura.js';
import { FORMAS_DE_UNION } from '../motor/armado.js';
import { OPCIONES_DE_CRUCE, aOpcion, deOpcion, idBase } from '../motor/crucesElegidos.js';

/** Cómo queda la pieza en el cruce: ícono, texto y clase. */
const RESULTADO = {
  'se corta': ['✂', 'se corta acá (soldada a la otra)', 'cruce-corta'],
  entera: ['━', 'pasa entera (la otra se suelda a ella)', 'cruce-entera'],
  debajo: ['⤓', 'va debajo', 'cruce-debajo'],
  arriba: ['⤒', 'va arriba', 'cruce-debajo'],
};
// Los tres botones de cada cruce (el valor de OPCIONES_DE_CRUCE, mirado desde esta pieza).
const RAPIDAS = [['corta:otra', '✂ Se corta acá'], ['corta:esta', '━ Pasa entera'], ['debajo:esta:esta', '⤓ Va debajo']];

const metros = (n) => n.toFixed(2).replace('.', ',');

/** El esquema: la barra de punta a punta y cada cruce en su lugar, con su ícono (tocarlo lo elige). */
function EsquemaDeLaBarra({ lista, largo, activo, onElegir, punta }) {
  const L = Math.max(largo, ...lista.map((c) => c.en), 0.01);
  return (
    <svg className="esquema-barra" viewBox="-0.4 -1.2 10.8 2.6" role="img" aria-label="La barra con sus cruces">
      <line x1="0" y1="0" x2="10" y2="0" className="barra-esquema" />
      <text x="0" y="1.1" fontSize="0.55">{punta}</text>
      <text x="10" y="1.1" fontSize="0.55" textAnchor="end">{metros(L)} m</text>
      {lista.map((c) => {
        const x = (10 * c.en) / L;
        const [icono, , clase] = RESULTADO[c.resultado] ?? ['•', '', ''];
        return (
          <g key={c.clave} className={`marca-esquema ${clase}${c.clave === activo ? ' activo' : ''}`} onClick={() => onElegir(c.clave)} role="button"
            aria-label={`Cruce a ${metros(c.en)} m`}>
            <circle cx={x} cy="0" r="0.42" />
            <text x={x} y="0.02" fontSize="0.5" textAnchor="middle" dominantBaseline="middle">{icono}</text>
          </g>
        );
      })}
    </svg>
  );
}

/**
 * @param pieza       la pieza tocada (o uno de sus tramos)
 * @param largoBase   el largo de la pieza entera (con todos sus tramos), para el esquema
 * @param cruces      estructura.crucesDePiezas (todas)
 * @param elegidos    params.crucesElegidos
 * @param activo      clave del cruce tocado en el 3D (se marca)
 * @param onActivar   (clave) => void (tocar un cruce en el esquema)
 * @param onCambiar   ({ clave: cambio }) => void (ver cambiarCrucesElegidos)
 * @param punta       el nombre de la punta desde donde se miden los metros
 */
export default function CrucesDePieza({ pieza, largoBase = 0, cruces = {}, elegidos = {}, activo = null, onActivar = () => {}, onCambiar, punta }) {
  const base = idBase(pieza.id);
  const lista = [...(cruces[base] ?? [])].sort((a, b) => a.en - b.en);
  const filaActiva = useRef(null);
  useEffect(() => { filaActiva.current?.scrollIntoView({ block: 'nearest' }); }, [activo]);
  if (lista.length === 0) return <p className="nota">Esta pieza no se cruza con otras (o su tipo todavía no entra en las uniones).</p>;
  const elegidosAca = lista.filter((c) => elegidos[c.clave]).length;
  const seCortaLaOtra = (c) => cruces[c.otra]?.find((x) => x.clave === c.clave)?.resultado === 'se corta';
  const cortes = lista.filter((c) => c.resultado === 'se corta').length;
  return (
    <div className="cruces-de-pieza">
      <h4 className="subtitulo-pared">Dónde se une <small>({lista.length} cruces · se corta en {cortes}{elegidosAca ? ` · ${elegidosAca} elegido${elegidosAca > 1 ? 's' : ''} a mano` : ''})</small></h4>
      <EsquemaDeLaBarra lista={lista} largo={largoBase || pieza.largo} activo={activo} onElegir={onActivar} punta={punta} />
      <small className="leyenda-cruces"><span className="cruce-corta">✂</span> se corta (soldada a la otra) · <span className="cruce-entera">━</span> pasa
        entera · <span className="cruce-debajo">⤓</span> va debajo. Metros desde la punta {punta}. Tocá un punto (acá o en el 3D) para ver ese cruce.</small>
      <ul>
        {lista.map((c) => {
          const elegido = elegidos[c.clave];
          const opcion = aOpcion(elegido, base);
          const [icono, texto, clase] = RESULTADO[c.resultado] ?? ['•', c.resultado, ''];
          const tipo = NOMBRE_TIPO_PIEZA[c.tipoOtra] ?? c.tipoOtra;
          const mismas = lista.filter((x) => x.tipoOtra === c.tipoOtra);
          const hayCorte = c.resultado === 'se corta' || seCortaLaOtra(c);
          const rapida = RAPIDAS.some(([v]) => v === opcion);
          return (
            <li key={c.clave} ref={c.clave === activo ? filaActiva : null} className={c.clave === activo ? 'activo' : ''} onClick={() => onActivar(c.clave)}>
              <div className="fila-cruce">
                <span>a <strong>{metros(c.en)} m</strong> con <strong>{tipo}</strong> <small>({c.otra})</small></span>
                <span className={`chip-cruce ${clase}`}>{icono} {texto}</span>
              </div>
              <div className="fila-cruce botones-cruce" role="group" aria-label={`Qué pasa en el cruce con ${tipo} a ${metros(c.en)} m`}>
                {RAPIDAS.map(([v, t]) => (
                  <button key={v} type="button" className={`btn-mini${opcion === v || (!elegido && ((v === 'corta:otra' && c.resultado === 'se corta') || (v === 'corta:esta' && c.resultado === 'entera'))) ? ' activo' : ''}`}
                    aria-pressed={opcion === v} onClick={(e) => { e.stopPropagation(); onCambiar({ [c.clave]: deOpcion(v, base, c.otra) }); }}>{t}</button>
                ))}
                <select aria-label={`Más opciones del cruce con ${tipo} a ${metros(c.en)} m`} value={rapida ? '' : opcion}
                  onClick={(e) => e.stopPropagation()} onChange={(e) => onCambiar({ [c.clave]: deOpcion(e.target.value, base, c.otra) })}>
                  {OPCIONES_DE_CRUCE.map(([v, t]) => <option key={v} value={v}>{v === '' ? (elegido && rapida ? 'Más… (o volver a la regla)' : 'Como la regla general') : t}</option>)}
                </select>
                {hayCorte && elegido?.forma !== 'debajo' && (
                  <select aria-label={`Cómo se suelda en el cruce con ${tipo} a ${metros(c.en)} m`} value={elegido?.union ?? ''}
                    onClick={(e) => e.stopPropagation()} onChange={(e) => onCambiar({ [c.clave]: { union: e.target.value || null } })}>
                    <option value="">Soldadura: como la pieza</option>
                    {FORMAS_DE_UNION.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
                  </select>
                )}
                {mismas.length > 1 && (
                  <button type="button" className="btn-mini" title={`Lo mismo en sus ${mismas.length} cruces con ${tipo}`}
                    onClick={(e) => { e.stopPropagation(); onCambiar(Object.fromEntries(mismas.map((x) => [x.clave, deOpcion(opcion || (c.resultado === 'entera' ? 'corta:esta' : 'corta:otra'), base, x.otra)]))); }}>
                    igual en sus {mismas.length} cruces con {tipo}
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
