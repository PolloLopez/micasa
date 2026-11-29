// ==========================================================
// IndicadorObra (v1.106): firmeza y avance siempre a la vista, en un rincón
// ----------------------------------------------------------
// Pedido de Leandro (29/11): "la firmeza y el avance de obra deberían verse
// permanentemente en un rincón". Un cartelito fijo abajo a la derecha
// (en el celular, abajo a la izquierda, arriba de la barra de pestañas), en cualquier pestaña:
//   🔩 la estructura de hierro puesta (% de los metros, de Obra → Armado);
//   🟢/🟡/🔴 la firmeza (la peor de las dos direcciones del viento, ver
//      rigidez.js).
// Tocar cada dato lleva a su pantalla; ▾ lo achica a los dos íconos.
// ==========================================================

import { useEstadoGuardado } from '../hooks/useEstadoGuardado.js';

const SEMAFORO = { firme: '🟢', aceptable: '🟡', floja: '🔴' };
const TEXTO = { firme: 'firme', aceptable: 'aceptable', floja: 'floja' };
const ORDEN = { firme: 0, aceptable: 1, floja: 2 };
const mm = (n) => (Number.isFinite(n) ? `${n < 10 ? n.toFixed(1).replace('.', ',') : Math.round(n)} mm` : '—');

/**
 * @param avance   { porcentaje, instaladas, total } de la estructura de hierro (resumenDeArmado), o null
 * @param rigidez  rigidezDeLaObra(…) o null (grada, montaje)
 */
export default function IndicadorObra({ avance, rigidez, onIrAvance, onIrFirmeza }) {
  const [chico, setChico] = useEstadoGuardado('indicadorObraChico', false, (v) => typeof v === 'boolean');
  if (!avance && !rigidez) return null;
  // La dirección más floja manda (si una se mueve mucho, la casa se mueve).
  const peor = rigidez ? [...rigidez.direcciones].sort((a, b) => ORDEN[b.estado] - ORDEN[a.estado] || b.desplazamiento - a.desplazamiento)[0] : null;
  return (
    <aside className={`indicador-obra no-print${chico ? ' chico' : ''}`} aria-label="Avance y firmeza de la obra">
      {avance && (
        <button type="button" className="dato-indicador" onClick={onIrAvance}
          title={`Estructura de hierro: ${avance.instaladas} de ${avance.total} piezas puestas (Obra → Armado)`}>
          🔩{!chico && <> Hierro <strong>{avance.porcentaje} %</strong></>}
          {!chico && <span className="barrita"><span style={{ width: `${avance.porcentaje}%` }} /></span>}
        </button>
      )}
      {peor && (
        <button type="button" className="dato-indicador" onClick={onIrFirmeza}
          title={`Con viento fuerte se movería ${mm(peor.desplazamiento)} arriba (límite ${mm((peor.alto * 1000) / 300)}). Orientativo: no cuenta los paneles. Paredes → ¿Qué tan firme queda?`}>
          {SEMAFORO[peor.estado]}{!chico && <> <strong>{TEXTO[peor.estado]}</strong> <small>{mm(peor.desplazamiento)}</small></>}
        </button>
      )}
      <button type="button" className="btn-plegar-indicador" onClick={() => setChico(!chico)}
        aria-label={chico ? 'Agrandar el avance y la firmeza' : 'Achicar el avance y la firmeza'}>{chico ? '▸' : '◂'}</button>
    </aside>
  );
}
