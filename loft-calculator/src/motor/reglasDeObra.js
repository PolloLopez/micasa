// ==========================================================
// reglasDeObra (v1.203): los números fijos de las herramientas, en un lugar
// ----------------------------------------------------------
// Auditoría del 22/12, punto 15: "50/30 cm de Apoyar, 25 cm de la escalera
// recomendada, medio cm de margen de la comodidad: juntarlos con nombre". Si
// en la obra algo no anda (ej. "Apoyar" toma una pieza que no es su apoyo), se
// cambia acá y se ve qué más usa ese número.
// ==========================================================

/** Apoyar sobre lo de abajo: hasta cuánto más abajo puede estar el apoyo (m). Más que esto no es su apoyo. */
export const APOYO_HASTA_ABAJO = 0.5;
/** Apoyar sobre lo de abajo: hasta cuánto puede meterse el apoyo en la pieza (m). Más que esto la atraviesa. */
export const APOYO_HASTA_ADENTRO = 0.3;

/** Escalera en obra: la recomendada es la de más escalones que pide correr el pie hasta esto (m). */
export const PIE_RECOMENDADO_HASTA = 0.25;
/** Escalera en obra: hasta cuánto se busca correr el pie para cada cantidad de escalones (m, para cada lado). */
export const PIE_SE_BUSCA_HASTA = 0.8;
/** Regla de comodidad: margen adentro de 60–65 cm para no quedar justo en el borde (m). */
export const MARGEN_COMODIDAD = 0.005;

/** Placas del piso: más que esto entre dos tirantes es raro (los de la obra van cada 0,6) y se avisa (m). */
export const LUZ_SIN_TIRANTE = 0.8;

/** Medidas que no cierran: menos de esto no es una diferencia que importe en obra (m). */
export const DIFERENCIA_QUE_IMPORTA = 0.01;
