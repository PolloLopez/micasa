// ==========================================================
// queCambio (v1.203): qué cambió entre dos fotos del proyecto, en palabras
// ----------------------------------------------------------
// Auditoría del 22/12, punto 14: "no se ve qué cambió desde que abriste el
// proyecto" (Leandro: "Se monta… no me guarda y al recargar arma distinto").
// Con las fotos del historial de deshacer (proyecto/historial.js) se arma la
// lista de lo que cambió en cada paso: "Paredes · Vecino (C) · Se monta: De
// izquierda a derecha → De derecha a izquierda". Solo lee.
// ==========================================================

const NOMBRES = {
  paredes: 'Paredes', sentidoPanel: 'Se monta', panel: 'Revestimiento exterior', panelInterior: 'Revestimiento interior',
  tramosPanel: 'Tramos con otro panel', piezasEditadas: 'Piezas editadas a mano', piezasAgregadas: 'Piezas agregadas a mano',
  piezasEliminadas: 'Piezas sacadas', avancePiezas: 'Armado (puestas y verificadas)', crucesElegidos: 'Cómo termina cada cruce',
  escalera: 'Escalera', altura: 'Altura', pendienteTecho: 'Pendiente del techo', techoApilado: 'Techo apilado',
  seguimiento: 'Obra (seguimiento)', cierre: 'Cierre del presupuesto', aberturas: 'Aberturas', catalogo: 'Materiales',
  revestimientoBaja: 'El revestimiento baja', revestimientoSube: 'El revestimiento sube', empalmesPieza: 'Empalmes',
};
const nombre = (k) => NOMBRES[k] ?? k;
const corto = (v) => {
  if (v === undefined) return '—';
  if (v === 'izqDer') return 'de izquierda a derecha';
  if (v === 'derIzq') return 'de derecha a izquierda';
  const t = typeof v === 'object' ? (Array.isArray(v) ? `${v.length} elementos` : 'cambió') : String(v);
  return t.length > 40 ? `${t.slice(0, 40)}…` : t;
};
const igual = (a, b) => a === b || JSON.stringify(a) === JSON.stringify(b);

/** Lo que cambió en un objeto, hasta 2 niveles (paredes.C.sentidoPanel), como { donde, antes, ahora }. */
function diferencias(a = {}, b = {}, prefijo = [], nivel = 0) {
  const claves = [...new Set([...Object.keys(a ?? {}), ...Object.keys(b ?? {})])];
  return claves.flatMap((k) => {
    const [x, y] = [a?.[k], b?.[k]];
    if (igual(x, y)) return [];
    const esObjeto = (v) => v && typeof v === 'object' && !Array.isArray(v);
    // Las listas largas por id (piezas editadas, avance) se dicen por cuántas cambiaron.
    if (esObjeto(x) && esObjeto(y) && ['piezasEditadas', 'avancePiezas', 'crucesElegidos', 'empalmesPieza'].includes(k)) {
      const cambiadas = [...new Set([...Object.keys(x), ...Object.keys(y)])].filter((id) => !igual(x[id], y[id]));
      return [{ donde: [...prefijo, nombre(k)].join(' · '), antes: '', ahora: `${cambiadas.length} (${cambiadas.slice(0, 3).join(', ')}${cambiadas.length > 3 ? '…' : ''})` }];
    }
    if (esObjeto(x) && esObjeto(y) && nivel < 2) return diferencias(x, y, [...prefijo, nombre(k)], nivel + 1);
    return [{ donde: [...prefijo, nombre(k)].join(' · '), antes: corto(x), ahora: corto(y) }];
  });
}

/**
 * Los cambios de cada paso del historial, del más nuevo al más viejo.
 * @param fotos  [foto más vieja, …, foto actual]  (historial.pasado + la actual)
 * @returns {{ paso, cambios: { donde, antes, ahora }[] }[]}
 */
export function cambiosDelHistorial(fotos, maximo = 15) {
  const pasos = [];
  for (let i = fotos.length - 1; i > 0 && pasos.length < maximo; i--) {
    const [a, b] = [fotos[i - 1], fotos[i]];
    const cambios = [
      ...diferencias(a.params, b.params),
      ...(igual(a.aberturas, b.aberturas) ? [] : [{ donde: 'Aberturas', antes: '', ahora: 'cambiaron' }]),
      ...(igual(a.catalogo, b.catalogo) ? [] : [{ donde: 'Materiales', antes: '', ahora: 'cambiaron' }]),
    ];
    if (cambios.length) pasos.push({ paso: fotos.length - i, cambios: cambios.slice(0, 8) });
  }
  return pasos;
}
