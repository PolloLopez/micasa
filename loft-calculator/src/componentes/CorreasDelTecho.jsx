// ==========================================================
// CorreasDelTecho (v1.180)
// ----------------------------------------------------------
// Pedido de Leandro: "quiero distribuir las correas de forma pareja, o manual"
// (elegido: "parejas por cantidad o ingresando distancia").
// Parejas: como siempre (separación o cantidad, en el campo de arriba).
// A mano: la distancia de cada correa del medio, medida SOBRE LA VIGA desde el
// eje de la pared baja (lo que mide el herrero con el metro). Las de los bordes
// van siempre.
// ==========================================================

import { useState } from 'react';

const aTexto = (lista) => lista.map((d) => d.toFixed(2).replace('.', ',')).join('; ');

/** "1,10; 2.2 3,3" → [1.1, 2.2, 3.3] (o un mensaje de error). */
export function leerDistancias(texto) {
  const partes = texto.split(/[;\s]+/).map((t) => t.trim()).filter(Boolean);
  const numeros = partes.map((t) => Number(t.replace(',', '.')));
  if (numeros.some((n) => !Number.isFinite(n) || n <= 0 || n >= 30)) return { error: 'Escribí distancias en metros, separadas con ";" (ej. 1,10; 2,20)' };
  return { lista: [...new Set(numeros)].sort((a, b) => a - b) };
}

/**
 * @param lista       params.correasTechoA ([] = parejas)
 * @param actuales    dónde van hoy las del medio (sobre la viga), para arrancar la lista a mano
 * @param largoViga   hasta dónde se puede (sobre la viga, de pared a pared)
 * @param onCambiar   (lista) => error | null
 */
export default function CorreasDelTecho({ lista = [], actuales = [], largoViga = 0, onCambiar }) {
  const aMano = lista.length > 0;
  const [texto, setTexto] = useState(aTexto(lista));
  const [error, setError] = useState(null);
  const guardar = () => {
    const r = leerDistancias(texto);
    if (r.error) return setError(r.error);
    const fuera = r.lista.filter((d) => d >= largoViga);
    if (fuera.length) return setError(`Pasa la otra pared (${largoViga.toFixed(2).replace('.', ',')} m sobre la viga): ${aTexto(fuera)}`);
    setError(onCambiar(r.lista) ?? null);
    return null;
  };
  const elegirModo = (modo) => {
    setError(null);
    if (modo === 'parejas') return onCambiar([]);
    const arranque = actuales.length ? actuales : [Number((largoViga / 2).toFixed(2))];
    setTexto(aTexto(arranque));
    return onCambiar(arranque);
  };
  return (
    <div className="correas-del-techo">
      <label className="group">Correas del medio
        <select value={aMano ? 'mano' : 'parejas'} onChange={(e) => elegirModo(e.target.value)}>
          <option value="parejas">Parejas (por separación o cantidad, arriba)</option>
          <option value="mano">A mano: escribo dónde va cada una</option>
        </select>
      </label>
      {aMano && (
        <label className="group">Distancias sobre la viga, desde el eje de la pared baja (m)
          <input type="text" value={texto} onChange={(e) => setTexto(e.target.value)} onBlur={guardar}
            onKeyDown={(e) => { if (e.key === 'Enter') guardar(); }} placeholder="ej. 1,10; 2,20; 3,30" />
        </label>
      )}
      <small className="nota">{aMano
        ? `${lista.length} correa${lista.length === 1 ? '' : 's'} del medio, más las de los bordes. La viga mide ${largoViga.toFixed(2).replace('.', ',')} m de pared a pared.`
        : `Hoy van en: ${actuales.length ? aTexto(actuales) : 'ninguna en el medio'} m (sobre la viga, desde la pared baja).`}</small>
      {error && <p className="error" role="alert">{error}</p>}
    </div>
  );
}
