// v1.184.3 (auditoría 19/12, punto 16): los contextos de Planos en su archivo, así Planos.jsx exporta solo componentes
// (el recargado en vivo de Vite anda bien).
import { createContext } from 'react';

// v1.174: elegir una tira desde el plano (para verla en el 3D o editarla).
export const ElegirTiraContexto = createContext(null);
// v1.175: para el botón "montala al revés" (cambia params.paredes.<lado>.sentidoPanel o sentidoPanelTecho).
export const CambiarSentidoContexto = createContext(null);
