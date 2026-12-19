/**
 * v1.184.3 (auditoría 19/12, punto 13: "ayudantes copiados: pesos en 19 archivos, cm en 14…"): cómo se escriben los
 * números en pantalla, en un solo lugar (castellano: coma decimal). Los que se copiaban IGUALES en muchos archivos
 * ahora vienen de acá; los que hacen otra cosa (redondear números, no texto) quedan donde están.
 */

/** Plata: $ 150.000 (sin centavos). */
export const pesos = (n) => n.toLocaleString('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 });

/** Centímetros con un decimal y la unidad: "17,3 cm" (de metros). */
export const textoCm = (v) => `${(v * 100).toFixed(1).replace('.', ',')} cm`;

/** Metros con 2 o 3 decimales, con coma: "2,38" / "2,385". */
export const metros2 = (v) => v.toFixed(2).replace('.', ',');
export const metros3 = (v) => v.toFixed(3).replace('.', ',');
