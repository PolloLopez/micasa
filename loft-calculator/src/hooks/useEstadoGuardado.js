// ==========================================================
// useEstadoGuardado
// ----------------------------------------------------------
// Igual que useState, pero guarda el valor en localStorage
// (memoria del navegador) para que no se pierda al recargar.
//
// localStorage puede fallar (modo incógnito, almacenamiento
// bloqueado), por eso todo va dentro de try/catch: si falla,
// la app sigue andando sin guardar.
// ==========================================================

import { useEffect, useRef, useState } from 'react';

const EVENTO = 'micasa:guardado'; // v1.203
const PREFIJO = 'micasa.v2.'; // v2: lados A-D, paredes por panel y techo (2026-10). Cambiar si cambia la forma de los datos

function leer(clave, inicial, esValido, migrar) {
  try {
    const crudo = localStorage.getItem(PREFIJO + clave);
    if (crudo === null) return inicial;
    const valor = migrar(JSON.parse(crudo)); // datos de una versión anterior => forma actual
    return esValido(valor) ? valor : inicial;
  } catch {
    return inicial;
  }
}

/**
 * @param {string} clave - nombre con el que se guarda
 * @param {*} inicial - valor por defecto
 * @param {(valor) => boolean} esValido - descarta datos rotos
 * @param {(valor) => valor} migrar - convierte datos de versiones anteriores
 * @param {() => void} alFallar - se llama si no se pudo guardar (ej. navegador sin lugar)
 */
export function useEstadoGuardado(clave, inicial, esValido = () => true, migrar = (v) => v, alFallar = () => {}) {
  const [valor, setValor] = useState(() => leer(clave, inicial, esValido, migrar));
  const ultimo = useRef(null); // v1.203: el último texto guardado acá (para no releer lo propio)

  useEffect(() => {
    try {
      const texto = JSON.stringify(valor);
      ultimo.current = texto;
      localStorage.setItem(PREFIJO + clave, texto);
      // v1.203: avisa a los otros lugares que usan la misma clave (ej. "desde qué cara medís" en Medidas y en Techo).
      window.dispatchEvent(new CustomEvent(EVENTO, { detail: { clave, texto } }));
    } catch {
      // Sin almacenamiento disponible o sin lugar: la app sigue andando, pero se avisa.
      alFallar();
    }
    // alFallar no va en las dependencias: solo importa cuando cambia el valor.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clave, valor]);

  // v1.203: si otro lugar cambió la misma clave, se toma ese valor (sin volver a avisar si ya es igual).
  useEffect(() => {
    const alCambiar = (e) => {
      if (e.detail?.clave !== clave || e.detail.texto === ultimo.current) return;
      ultimo.current = e.detail.texto;
      setValor((actual) => leer(clave, actual, esValido, migrar));
    };
    window.addEventListener(EVENTO, alCambiar);
    return () => window.removeEventListener(EVENTO, alCambiar);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clave]);

  return [valor, setValor];
}
