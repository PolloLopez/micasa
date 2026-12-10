// ==========================================================
// ParteDesplegable (v1.162)
// ----------------------------------------------------------
// Pedido de Leandro: "cada tarjeta de plano debe tener sus distintas partes desplegables" (y en las demás tarjetas
// largas de Planos), arrancando cerradas y acordándose cómo las dejó. Al imprimir salen todas abiertas.
// El contenido se dibuja siempre (se oculta con CSS): así imprimir y exportar no pierden nada.
// ==========================================================

import { useId } from 'react';
import { useEstadoGuardado } from '../hooks/useEstadoGuardado.js';

const esBooleano = (v) => typeof v === 'boolean';

/**
 * @param clave    única en la app ('plano:A:dibujo'): con ella se acuerda si quedó abierta
 * @param titulo   lo que se ve siempre (se toca para abrir o cerrar)
 * @param plegable false = se muestra abierta y sin botón (la hoja para imprimir)
 */
export default function ParteDesplegable({ clave, titulo, plegable = true, abiertaAlInicio = false, children }) {
  const [abierta, setAbierta] = useEstadoGuardado(`parte.${clave}`, abiertaAlInicio, esBooleano);
  const idCuerpo = useId();
  if (!plegable) return <>{titulo && <h4 className="subtitulo-pared">{titulo}</h4>}{children}</>;
  return (
    <section className={`parte-desplegable${abierta ? '' : ' cerrada'}`}>
      <button type="button" className="titulo-parte" aria-expanded={abierta} aria-controls={idCuerpo} onClick={() => setAbierta(!abierta)}>
        <span className="flecha" aria-hidden="true">▸</span> {titulo}
      </button>
      <div id={idCuerpo} className="cuerpo-parte">{children}</div>
    </section>
  );
}
