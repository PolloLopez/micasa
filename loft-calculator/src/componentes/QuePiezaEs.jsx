// ==========================================================
// QuePiezaEs (v1.117): cambiar qué es una pieza agregada a mano
// ----------------------------------------------------------
// Pedido de Leandro (4/12): "en el segundo piso los estructurales 80×80
// figuran como: Solera superior · Perfil C 80x40x15x1.6 · Frente · editada,
// y deberían ser: Estructura de piso · Caño estructural 80x80x2.0 · Piso".
// Esas piezas se agregaron DUPLICANDO una solera: la copia hereda su tipo,
// su pared y su renglón del presupuesto. Ahora en una agregada se elige:
//   - qué pieza es (Estructura de piso, Columna, Faja…): cambia el nombre y
//     el renglón del presupuesto (el de ese tipo);
//   - dónde va (Piso, Piso 2, una pared, el techo): cambia "Frente" por "Piso";
//   - y, para las demás agregadas iguales, "lo mismo a las N".
// El perfil (ej. caño 80×80) se elige como siempre en Editar → Perfil.
// v1.190 (Leandro: "me falta contramarco de ventana… se podría unificar con el
// mismo criterio que el armado de los caños y perfiles, como de las aberturas"):
// en dos pasos, Parte (Pared, Contramarco de abertura, Piso…) y Pieza, y "dónde"
// solo si hace falta (la pared, o la abertura del contramarco). Ver motor/partesDeObra.js.
// ==========================================================

import { NOMBRE_TIPO_PIEZA } from '../motor/estructura.js';
import { INSUMO_DE_TIPO } from '../motor/piezasAgregadas.js';
import { LADOS } from '../motor/constantes.js';
import { nombreDePared } from '../motor/geometria.js';
import { PARTES, parteDeAgregada, aberturaDeLaPieza, cambiosDeParte, nombreDeAbertura } from '../motor/partesDeObra.js';
import { useResaltar } from './contextoResaltado.js';

const nombreTipo = (t, parte) => parte?.nombres?.[t] ?? NOMBRE_TIPO_PIEZA[t] ?? t;

/**
 * @param agregada  la pieza guardada en params.piezasAgregadas
 * @param agregadas todas (para "lo mismo a las iguales")
 * @param catalogo  para saber si el renglón del tipo existe
 * @param aberturas las de la obra (para el contramarco)
 * @param onCambiar (lista nueva de agregadas) => error | null
 */
export default function QuePiezaEs({ agregada, agregadas, catalogo, params, aberturas = [], onCambiar }) {
  // v1.122 (Leandro: "al poner el mouse arriba no me las sombrea, estoy decidiendo sin mirar"): pasar el mouse por un grupo
  // las pinta en el 3D.
  const pasar = useResaltar();
  if (!agregada) return null;
  // Solo las piezas que tienen renglón en el presupuesto (y las partes con alguna).
  const renglones = new Set(catalogo.map((i) => i.id));
  const conRenglon = (t) => renglones.has(INSUMO_DE_TIPO[t]);
  const partes = PARTES.map((p) => ({ ...p, tipos: p.tipos.filter(conRenglon) })).filter((p) => p.tipos.length);
  const parte = partes.find((p) => p.clave === parteDeAgregada(agregada)?.clave) ?? null;
  const lado = agregada.grupos.find((g) => LADOS.includes(g)) ?? '';
  const abertura = parte?.donde === 'abertura' ? aberturaDeLaPieza(agregada, aberturas, params) : null;

  const cambiarEn = (ids, cambios) => onCambiar(agregadas.map((a) => {
    if (!ids.includes(a.id)) return a;
    const { abertura: _vieja, ...resto } = a; // eslint-disable-line no-unused-vars
    const nueva = { ...resto, ...cambios, insumo: INSUMO_DE_TIPO[cambios.tipo ?? a.tipo] ?? a.insumo };
    if (cambios.abertura === undefined) delete nueva.abertura;
    return nueva;
  }));
  const elegir = (eleccion) => cambiarEn([agregada.id], cambiosDeParte(agregada, eleccion, aberturas, params));

  // Las demás agregadas, agrupadas por qué son y dónde van (ej. 6 "Solera superior · Frente"): se pueden pasar todas a
  // como está esta, de un toque (así se corrigen todas las copias de una vez).
  const clave = (a) => `${a.tipo}|${a.grupos[0] ?? ''}`;
  const dondeDe = (a) => {
    const p = parteDeAgregada(a);
    if (p?.donde === 'abertura') { const op = aberturaDeLaPieza(a, aberturas, params); return op ? nombreDeAbertura(op, aberturas) : ''; }
    const l = a.grupos.find((g) => LADOS.includes(g));
    return l ? nombreDePared(l, params) : (p?.nombre ?? a.grupos[0] ?? '');
  };
  const grupos = [...agregadas.filter((a) => a.id !== agregada.id && clave(a) !== clave(agregada))
    .reduce((m, a) => m.set(clave(a), [...(m.get(clave(a)) ?? []), a]), new Map()).values()]
    .sort((x, y) => y.length - x.length).slice(0, 4);
  const comoEsta = { tipo: agregada.tipo, grupos: [...agregada.grupos], abertura: agregada.abertura ?? abertura?.id };

  return (
    <div className="que-pieza-es">
      <h4 className="subtitulo-pared">Qué pieza es <small>(agregada a mano)</small></h4>
      <div className="grid-params">
        <label>Parte
          <select value={parte?.clave ?? ''} onChange={(e) => elegir({ parte: e.target.value })}>
            {!parte && <option value="">{NOMBRE_TIPO_PIEZA[agregada.tipo] ?? agregada.tipo}</option>}
            {partes.map((p) => <option key={p.clave} value={p.clave}>{p.nombre}</option>)}
          </select>
        </label>
        {parte && (
          <label>Pieza
            <select value={agregada.tipo} onChange={(e) => elegir({ parte: parte.clave, tipo: e.target.value })}>
              {parte.tipos.map((t) => <option key={t} value={t}>{nombreTipo(t, parte)}</option>)}
            </select>
          </label>
        )}
        {parte?.donde === 'pared' && (
          <label>Pared
            <select value={lado} onChange={(e) => elegir({ parte: 'pared', lado: e.target.value })}>
              {!lado && <option value="">elegí…</option>}
              {LADOS.map((l) => <option key={l} value={l}>{nombreDePared(l, params)} ({l})</option>)}
            </select>
          </label>
        )}
        {parte?.donde === 'abertura' && (
          aberturas.length ? (
            <label>De la abertura
              <select value={abertura?.id ?? ''} onChange={(e) => elegir({ parte: 'contramarco', abertura: Number(e.target.value) || e.target.value })}>
                {!abertura && <option value="">elegí…</option>}
                {aberturas.map((op) => <option key={op.id} value={op.id}>{nombreDeAbertura(op, aberturas)} · {nombreDePared(op.lado, params)}</option>)}
              </select>
            </label>
          ) : <small className="nota">Todavía no cargaste aberturas (Paredes → Aberturas).</small>
        )}
      </div>
      <small className="nota">El nombre y el renglón del presupuesto salen de la pieza. El perfil (ej. caño 80×80) se elige en Editar → Perfil
        {parte?.donde === 'abertura' ? ' (el contramarco va en "Marcos de aberturas")' : ''}.</small>
      {grupos.length > 0 && (
        <div className="iguales-agregadas">
          <small>Pasar otras agregadas a "{nombreTipo(agregada.tipo, parte)} · {dondeDe(agregada)}":</small>
          {grupos.map((g) => (
            <button key={clave(g[0])} type="button" className="btn-mini"
              {...pasar({ tipo: 'pieza', id: g.map((a) => a.id), nombre: `${g.length} agregada${g.length > 1 ? 's' : ''}: ${NOMBRE_TIPO_PIEZA[g[0].tipo] ?? g[0].tipo}` })}
              onClick={() => cambiarEn(g.map((a) => a.id), comoEsta)}>
              {g.length > 1 ? `las ${g.length}` : 'la'} "{nombreTipo(g[0].tipo, parteDeAgregada(g[0]))} · {dondeDe(g[0])}"</button>
          ))}
        </div>
      )}
    </div>
  );
}
