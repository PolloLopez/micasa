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

import { useState } from 'react';
import CampoNumero from './CampoNumero.jsx';
import { NOMBRE_TIPO_PIEZA } from '../motor/estructura.js';
import { paralelasCercanas, medidaDesdePerfil, corrimientoDesdePerfil, DESDE } from '../motor/ubicarDesdePerfil.js';

const m3 = (v) => v.toFixed(3).replace('.', ',');

/**
 * @param pieza     la pieza que se edita (en su lugar de ahora)
 * @param piezas    todas las de la obra (para buscar las paralelas)
 * @param actual    su edición actual (moverX, moverY, moverZ…)
 * @param onMover   (moverX, moverY, moverZ) => error | null
 */
export default function UbicarDesdePerfil({ pieza, piezas, catalogo, unidad, actual, onMover }) {
  const cercanas = paralelasCercanas(pieza, piezas, catalogo).slice(0, 5);
  const [elegida, setElegida] = useState('');
  const [desde, setDesde] = useState('adentro');
  if (cercanas.length === 0) return null;
  // Por defecto, la más cercana (o el borde de piso, si está entre las cercanas: es lo que se mide en obra).
  const porDefecto = cercanas.find((c) => ['marco-piso', 'marco-piso2'].includes(c.otra.tipo)) ?? cercanas[0];
  const ref = cercanas.find((c) => c.otra.id === elegida) ?? porDefecto;
  const nombre = (c) => `${NOMBRE_TIPO_PIEZA[c.otra.tipo] ?? c.otra.tipo} (a ${m3(c.distancia)} m)`;
  const medida = medidaDesdePerfil(ref, desde);
  // Las dos medidas para el metro, siempre a la vista (así se controla desde adentro y desde afuera).
  const adentro = medidaDesdePerfil(ref, 'adentro');
  const afuera = medidaDesdePerfil(ref, 'afuera');
  const ponerMedida = (valor) => {
    const [dx, dy, dz] = corrimientoDesdePerfil(ref, desde, valor);
    return onMover(Number((actual.moverX + dx).toFixed(4)), Number((actual.moverY + dy).toFixed(4)), Number((actual.moverZ + dz).toFixed(4)));
  };
  return (
    <div className="ubicar-desde-perfil">
      <h3 className="subtitulo">Ubicarla midiendo desde otro perfil</h3>
      <div className="grid-params">
        <label>Medir desde
          <select value={ref.otra.id} onChange={(e) => setElegida(e.target.value)}>
            {cercanas.map((c) => <option key={c.otra.id} value={c.otra.id}>{nombre(c)}</option>)}
          </select>
        </label>
        <label>Desde su
          <select value={desde} onChange={(e) => setDesde(e.target.value)}>
            {DESDE.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
          </select>
        </label>
        <CampoNumero etiqueta="Hasta la cara de esta pieza" unidad={unidad} valor={medida} onCambio={ponerMedida} />
      </div>
      <p className="nota medidas-desde-perfil" role="status">📏 Desde la cara de adentro: <strong>{m3(adentro)} m</strong> ·
        desde la cara de afuera: <strong>{m3(afuera)} m</strong> (hasta la cara más cercana de esta pieza).</p>
    </div>
  );
}
