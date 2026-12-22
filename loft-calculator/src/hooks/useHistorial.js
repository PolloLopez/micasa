// ==========================================================
// useHistorial (v1.203): deshacer / rehacer del proyecto, fuera de App.jsx
// ----------------------------------------------------------
// Auditoría del 19/12 punto 14 y del 22/12 punto 12: "App.jsx en hooks por
// tema". Primer tema: el historial (Ctrl+Z / Ctrl+Y). Es lo mismo que estaba en
// App (v1.18), movido acá sin cambios: guarda la foto de ANTES de cada cambio y
// deshacer/rehacer la vuelven a poner (sin anotarla como un cambio nuevo).
// Las cuentas están en proyecto/historial.js.
// ==========================================================

import { useEffect, useMemo, useRef, useState } from 'react';
import { historialVacio, registrarCambio, deshacer, rehacer } from '../proyecto/historial.js';

/**
 * @param params, aberturas, catalogo  lo que entra en la foto
 * @param poner { setParams, setAberturas, setCatalogo }  para volver a una foto
 * @returns {{ historial, fotoActual, deshacerCambio, rehacerCambio, empezarDeCero, aplicarFoto }}
 */
export function useHistorial(params, aberturas, catalogo, { setParams, setAberturas, setCatalogo }) {
  // "Foto" del proyecto: lo que Ctrl+Z puede volver atrás (medidas, aberturas, materiales y precios).
  const fotoActual = useMemo(() => ({ params, aberturas, catalogo }), [params, aberturas, catalogo]);
  const [historial, setHistorial] = useState(historialVacio);
  const fotoAnteriorRef = useRef(fotoActual);
  const aplicandoFotoRef = useRef(false); // true mientras se aplica un deshacer/rehacer o se abre un proyecto
  useEffect(() => {
    if (fotoAnteriorRef.current === fotoActual) return;
    // La foto de ANTES se lee acá, no adentro de setHistorial: esa función React la corre más tarde,
    // cuando la línea de abajo ya guardó la foto nueva (y se anotaría la nueva como si fuera la vieja).
    const anterior = fotoAnteriorRef.current;
    const ahora = Date.now();
    if (aplicandoFotoRef.current) aplicandoFotoRef.current = false; // no es un cambio del usuario
    else setHistorial((h) => registrarCambio(h, anterior, ahora));
    fotoAnteriorRef.current = fotoActual;
  }, [fotoActual]);
  /** Pone en pantalla una foto del historial (sin anotarla como cambio nuevo). */
  const aplicarFoto = (foto) => {
    aplicandoFotoRef.current = true;
    setParams(foto.params);
    setAberturas(foto.aberturas);
    setCatalogo(foto.catalogo);
  };
  const deshacerCambio = () => {
    const r = deshacer(historial, fotoActual);
    if (!r) return;
    setHistorial(r.historial);
    aplicarFoto(r.foto);
  };
  const rehacerCambio = () => {
    const r = rehacer(historial, fotoActual);
    if (!r) return;
    setHistorial(r.historial);
    aplicarFoto(r.foto);
  };
  /** Otro proyecto: el historial arranca de cero (Ctrl+Z no vuelve al proyecto anterior). */
  const empezarDeCero = (proyecto) => {
    setHistorial(historialVacio());
    aplicarFoto(proyecto);
  };
  return { historial, fotoActual, deshacerCambio, rehacerCambio, empezarDeCero, aplicarFoto };
}
