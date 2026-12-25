// ==========================================================
// HOJA DE MEDIDAS PARA LA OBRA (v1.210)
// ----------------------------------------------------------
// Pedido de Leandro (25/12): "decime cómo puedo llevarme todas las medidas que
// realmente me faltan y cargarlas de forma sencilla en la app".
//
// Lo que falta medir, numerado y por pared:
//   - lo que cubre la chapa de cada pared (una medida, o dos si es inclinada);
//   - las piezas puestas que todavía no tienen "Medida ✓" (su largo real).
// La misma lista (con los mismos números) se lleva impresa o en el celular y
// después se carga en la app, fila por fila.
// ==========================================================

import { zonaDePieza } from './armado.js';
import { NOMBRE_TIPO_PIEZA } from './estructura.js';
import { medidaVista } from './uniones.js';

/** Lo del techo que se mide en altura (cara de arriba en cada punta). */
const DEL_TECHO = ['viga-techo', 'correa-techo', 'borde-techo'];
const esDelTecho = (p) => DEL_TECHO.includes(p.tipo) || (p.tipo === 'solera' && Math.max(p.desde[1], p.hasta[1]) > 4);

/** La cara de abajo del borde de piso (de donde se mide todo, como la chapa). */
export function caraAbajoDelBorde(piezas = [], catalogo = []) {
  const bordes = piezas.filter((p) => p.tipo === 'marco-piso');
  return bordes.length ? Math.min(...bordes.map((p) => Math.min(p.desde[1], p.hasta[1]) - medidaVista(p, catalogo) / 2)) : 0;
}

/**
 * Hacia qué pared mira una punta ('A' | 'B' | 'C' | 'D'): según hacia dónde va la pieza. Una que va a lo largo (en x)
 * tiene una punta del lado de Patio (B) y otra del de Calle (D); una que va a lo ancho (en z), Frente (A) y Vecino (C).
 */
export function ladoDePunta(p, punta) {
  const otra = punta === 'desde' ? p.hasta : p.desde;
  const q = p[punta];
  const aLoLargo = Math.abs(p.hasta[0] - p.desde[0]) >= Math.abs(p.hasta[2] - p.desde[2]);
  return aLoLargo ? (q[0] >= otra[0] ? 'B' : 'D') : (q[2] >= otra[2] ? 'A' : 'C');
}

const ORDEN_ZONAS = ['A', 'B', 'C', 'D', 'piso', 'entrepiso', 'piso2', 'techo', 'escalera', 'mesada', 'tabique'];

/**
 * @param piezas   listarPiezas(estructura)
 * @param avance   params.avancePiezas
 * @param params   (paredes.X.altoChapa)
 * @param paredes  estructura.paredes (para saber cuáles son inclinadas)
 * @returns {{ chapa: { n, lado, puntas, actual }[], techo: { n, id, tipo, puntas: { punta, lado, actual }[] }[],
 *            piezas: { n, id, zona, tipo, largo }[] }}
 *   techo (v1.210, Leandro: "con las medidas del revestimiento sabemos que nada puede estar salido"): la cara de arriba
 *   de cada pieza del techo en sus dos puntas, desde abajo del borde de piso (lo mismo que mide la chapa).
 */
export function medidasQueFaltan(piezas = [], avance = {}, params = {}, paredes = [], catalogo = []) {
  let n = 0;
  const chapa = ['A', 'B', 'C', 'D'].map((lado) => {
    const w = paredes.find((x) => x.lado === lado);
    const alt = w?.alturasEstructura ?? w?.alturas;
    const inclinada = Boolean(alt && Math.abs(alt[0] - alt[1]) > 0.005);
    const a = params.paredes?.[lado]?.altoChapa;
    const actual = Array.isArray(a) ? a : a > 0 ? [a, a] : null;
    return { lado, puntas: inclinada ? 2 : 1, actual };
  }).map((c) => { n += 1; return { ...c, n }; });
  const base = caraAbajoDelBorde(piezas, catalogo);
  const techo = piezas.filter(esDelTecho).sort((a, b) => DEL_TECHO.indexOf(a.tipo) - DEL_TECHO.indexOf(b.tipo) || a.desde[0] - b.desde[0] || b.desde[2] - a.desde[2])
    .map((p) => {
      n += 1;
      const mitad = medidaVista(p, catalogo) / 2;
      return { n, id: p.id, tipo: p.tipo, largo: p.largo, puntas: ['desde', 'hasta'].map((punta) => ({
        punta, lado: ladoDePunta(p, punta), actual: Number((p[punta][1] + mitad - base).toFixed(3)) })) };
    });
  const lista = piezas.filter((p) => avance[p.id]?.instalada && !avance[p.id]?.verificada && !esDelTecho(p))
    .map((p) => ({ id: p.id, zona: zonaDePieza(p), tipo: p.tipo, largo: p.largoPlano ?? p.largo }))
    .sort((a, b) => ORDEN_ZONAS.indexOf(a.zona) - ORDEN_ZONAS.indexOf(b.zona) || a.tipo.localeCompare(b.tipo) || a.largo - b.largo)
    .map((x) => { n += 1; return { ...x, n }; });
  return { chapa, techo, piezas: lista };
}

const m = (v) => v.toFixed(2).replace('.', ',');
const escapar = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/**
 * La hoja para llevar (HTML que se abre en el celular o se imprime).
 * @param nombreZona (zona) => nombre ("Frente", "Piso 2"…)
 * @param codigo     (id) => texto del código de corte o ''
 */
export function hojaHTML({ chapa, techo = [], piezas }, { titulo = 'Medidas que faltan', nombreZona = (z) => z, codigo = () => '', fecha = '' } = {}) {
  const filaChapa = (c) => `<tr><td>${c.n}</td><td>${escapar(nombreZona(c.lado))}</td><td>De abajo del borde de piso a arriba de la última pieza del techo`
    + `${c.puntas === 2 ? ' (punta izquierda y derecha, mirando desde afuera)' : ''}</td>`
    + `<td>${c.actual ? c.actual.map(m).join(' / ') : '—'}</td><td class="caja">${c.puntas === 2 ? 'izq: ______ der: ______' : '______'}</td></tr>`;
  const porZona = new Map();
  piezas.forEach((p) => { const l = porZona.get(p.zona) ?? []; l.push(p); porZona.set(p.zona, l); });
  const bloques = [...porZona.entries()].map(([zona, l]) => `<h2>${escapar(nombreZona(zona))} <small>(${l.length})</small></h2>
<table><thead><tr><th>N°</th><th>Pieza</th><th>Corte</th><th>La app dice</th><th>Medido</th><th>✓ igual</th></tr></thead><tbody>
${l.map((p) => `<tr><td>${p.n}</td><td>${escapar(NOMBRE_TIPO_PIEZA[p.tipo] ?? p.tipo)}</td><td>${escapar(codigo(p.id))}</td><td>${m(p.largo)} m</td><td class="caja">______</td><td class="caja">☐</td></tr>`).join('\n')}
</tbody></table>`).join('\n');
  return `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapar(titulo)}</title><style>
body{font-family:system-ui,sans-serif;margin:16px;color:#111}h1{font-size:20px;margin:0 0 4px}h2{font-size:16px;margin:18px 0 6px}
p{margin:4px 0;color:#444;font-size:13px}table{border-collapse:collapse;width:100%;font-size:13px}th,td{border:1px solid #bbb;padding:6px 5px;text-align:left}
th{background:#f1f5f9}td.caja{min-width:80px}small{color:#666;font-weight:normal}@media print{body{margin:8mm}}
</style></head><body>
<h1>${escapar(titulo)}</h1><p>${escapar(fecha)} · ${chapa.length + techo.length + piezas.length} renglones. Medí el largo de punta a punta (lo que corta el herrero). Si coincide con lo que dice la app, tildá "✓ igual".
Después, en la app: Obra → Armado → "Medidas que faltan" → Cargar, con los mismos números.</p>
<h2>Chapa de cada pared</h2>
<table><thead><tr><th>N°</th><th>Pared</th><th>Qué medir</th><th>Cargado hoy</th><th>Medido</th></tr></thead><tbody>
${chapa.map(filaChapa).join('\n')}
</tbody></table>
<h2>Techo: cara de arriba de cada pieza, en cada punta <small>(desde abajo del borde de piso, como la chapa)</small></h2>
<table><thead><tr><th>N°</th><th>Pieza</th><th>Corte</th><th>Punta</th><th>La app dice</th><th>Medido</th></tr></thead><tbody>
${techo.map((t) => t.puntas.map((p, k) => `<tr>${k === 0 ? `<td rowspan="2">${t.n}</td><td rowspan="2">${escapar(NOMBRE_TIPO_PIEZA[t.tipo] ?? t.tipo)} · ${m(t.largo)} m</td><td rowspan="2">${escapar(codigo(t.id))}</td>` : ''}`
    + `<td>lado ${escapar(nombreZona(p.lado))}</td><td>${m(p.actual)} m</td><td class="caja">______</td></tr>`).join('\n')).join('\n')}
</tbody></table>
${bloques}
</body></html>`;
}
