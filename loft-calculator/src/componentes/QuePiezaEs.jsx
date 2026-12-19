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
// ==========================================================

import { NOMBRE_TIPO_PIEZA } from '../motor/estructura.js';
import { INSUMO_DE_TIPO } from '../motor/piezasAgregadas.js';
import { LADOS } from '../motor/constantes.js';
import { nombreDePared } from '../motor/geometria.js';
import { useResaltar } from './contextoResaltado.js';

// Los tipos que tiene sentido elegir para una pieza agregada (los de la obra, no grada ni montaje).
const TIPOS = ['piso', 'piso2', 'transv-piso', 'transv-piso2', 'marco-piso', 'marco-piso2', 'viga-cierre', 'viga-apoyo',
  'columna', 'columna-entrepiso', 'horizontal', 'solera', 'montante', 'sosten', 'dintel', 'jamba', 'alfeizar', 'travesano',
  'viga-techo', 'correa-techo', 'borde-techo', 'riostra', 'jabalcon', 'diagonal', 'zanca', 'apoyo-escalon', 'tope-escalera']; // v1.183: el tope

/**
 * @param agregada  la pieza guardada en params.piezasAgregadas
 * @param agregadas todas (para "lo mismo a las iguales")
 * @param catalogo  para saber si el renglón del tipo existe
 * @param onCambiar (lista nueva de agregadas) => error | null
 */
export default function QuePiezaEs({ agregada, agregadas, catalogo, params, onCambiar }) {
  // v1.122 (Leandro: "al poner el mouse arriba no me las sombrea, estoy decidiendo sin mirar"): pasar el mouse por un grupo
  // las pinta en el 3D.
  const pasar = useResaltar();
  if (!agregada) return null;
  const renglones = new Set(catalogo.map((i) => i.id));
  const tipos = TIPOS.filter((t) => renglones.has(INSUMO_DE_TIPO[t]));
  const DONDE = [...LADOS.map((l) => [l, `Pared ${nombreDePared(l, params)} (${l})`]), ['piso', 'Piso (planta baja)'], ['piso2', 'Piso 2'],
    ['interior', 'Borde del entrepiso'], ['techo', 'Techo']];
  const donde = agregada.grupos[0] ?? '';
  // Las demás agregadas, agrupadas por qué son y dónde van (ej. 6 "Solera superior · Frente"): se pueden pasar todas a
  // como está esta, de un toque (así se corrigen todas las copias de una vez).
  const clave = (a) => `${a.tipo}|${a.grupos[0] ?? ''}`;
  const nombreDonde = (g) => DONDE.find(([x]) => x === g)?.[1] ?? g;
  const grupos = [...agregadas.filter((a) => a.id !== agregada.id && clave(a) !== clave(agregada))
    .reduce((m, a) => m.set(clave(a), [...(m.get(clave(a)) ?? []), a]), new Map()).values()]
    .sort((x, y) => y.length - x.length).slice(0, 4);
  const cambiarEn = (ids, cambios) => onCambiar(agregadas.map((a) => (ids.includes(a.id) ? { ...a, ...cambios } : a)));
  const elegirTipo = (tipo) => cambiarEn([agregada.id], { tipo, insumo: INSUMO_DE_TIPO[tipo] ?? agregada.insumo });
  const elegirDonde = (g) => cambiarEn([agregada.id], { grupos: [g] });
  return (
    <div className="que-pieza-es">
      <h4 className="subtitulo-pared">Qué pieza es <small>(agregada a mano)</small></h4>
      <div className="grid-params">
        <label>Es
          <select value={agregada.tipo} onChange={(e) => elegirTipo(e.target.value)}>
            {!tipos.includes(agregada.tipo) && <option value={agregada.tipo}>{NOMBRE_TIPO_PIEZA[agregada.tipo] ?? agregada.tipo}</option>}
            {tipos.map((t) => <option key={t} value={t}>{NOMBRE_TIPO_PIEZA[t]}</option>)}
          </select>
        </label>
        <label>Va en
          <select value={donde} onChange={(e) => elegirDonde(e.target.value)}>
            {!DONDE.some(([g]) => g === donde) && <option value={donde}>{donde}</option>}
            {DONDE.map(([g, t]) => <option key={g} value={g}>{t}</option>)}
          </select>
        </label>
      </div>
      <small className="nota">El nombre y el renglón del presupuesto salen de "Es". El perfil (ej. caño 80×80) se elige en Editar → Perfil.</small>
      {grupos.length > 0 && (
        <div className="iguales-agregadas">
          <small>Pasar otras agregadas a "{NOMBRE_TIPO_PIEZA[agregada.tipo] ?? agregada.tipo} · {nombreDonde(donde)}":</small>
          {grupos.map((g) => (
            <button key={clave(g[0])} type="button" className="btn-mini"
              {...pasar({ tipo: 'pieza', id: g.map((a) => a.id), nombre: `${g.length} agregada${g.length > 1 ? 's' : ''}: ${NOMBRE_TIPO_PIEZA[g[0].tipo] ?? g[0].tipo}` })}
              onClick={() => cambiarEn(g.map((a) => a.id), { tipo: agregada.tipo, insumo: agregada.insumo, grupos: [...agregada.grupos] })}>
              {g.length > 1 ? `las ${g.length}` : 'la'} "{NOMBRE_TIPO_PIEZA[g[0].tipo] ?? g[0].tipo} · {nombreDonde(g[0].grupos[0] ?? '')}"</button>
          ))}
        </div>
      )}
    </div>
  );
}
