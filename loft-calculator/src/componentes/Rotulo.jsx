// ==========================================================
// Rótulo de los dibujos (v1.162)
// ----------------------------------------------------------
// Pedido de Leandro: "en planos, al poner el cursor arriba debería marcar qué panel es… nombre y medidas", y lo
// mismo en el resto de los dibujos (placas del piso, plantas, escalera, implantación).
//
// Uso: const { marcar, barra } = useRotulo();
//   <g {...marcar('Tira 3 · 1,00 m · pedir 2,40 m')}>…formas…</g>   (se resalta al pasar el cursor o tocarlo)
//   {barra}                                                          (debajo del dibujo: qué es lo que señalás)
// En la compu también sale el cartelito del navegador (<title>); en el celular, tocando.
// ==========================================================

import { useState } from 'react';

export function useRotulo(ayuda = 'Pasá el cursor (o tocá) una parte del dibujo para ver qué es y sus medidas.') {
  const [rotulo, setRotulo] = useState(null);
  /** Las props para un grupo <g> del SVG (o cualquier elemento) que tiene que mostrar su rótulo. */
  const marcar = (texto, clase = '') => ({
    className: `con-rotulo${clase ? ` ${clase}` : ''}`,
    tabIndex: 0,
    role: 'button',
    'aria-label': texto,
    onMouseEnter: () => setRotulo(texto),
    onMouseLeave: () => setRotulo(null),
    onFocus: () => setRotulo(texto),
    onBlur: () => setRotulo(null),
    onClick: () => setRotulo(texto), // en el celular no hay "pasar el cursor": se toca
  });
  const barra = <p className={`rotulo-dibujo no-print${rotulo ? ' con-texto' : ''}`} aria-live="polite">{rotulo ?? ayuda}</p>;
  return { marcar, barra, rotulo };
}
