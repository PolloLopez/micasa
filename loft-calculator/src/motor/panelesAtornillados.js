/**
 * v1.167 (Leandro: "¿está calculando bien la resistencia de los paneles atornillados?" · "estoy totalmente en desacuerdo
 * que los paneles no le den más resistencia" · con la ficha del Cover LS: "los tornillos en cada perfil que encuentre
 * (cada 1,15, cada 0,75)", una cresta sí y una no, sin costura en los solapes, 30 mm · "tengo la teoría de que los
 * tornillos en la parte baja (no cresta) sujetan mejor: en la cresta tendrían movimiento en ese espacio sin nada").
 *
 * Antes la app ponía un número fijo (300 N/mm por metro de pared). Ahora se CUENTA con cómo va atornillado:
 *
 * 1. CADA TORNILLO es un resorte (k, N/mm): cuánto frena a la chapa por cada mm que la chapa se corre sobre el perfil.
 *    Lo que más pesa es el tramo del tornillo que queda "en el aire" (la espuma no lo sostiene): se dobla como un caño.
 *      - en el VALLE: atraviesa solo la espuma (el espesor del panel) y la cabeza aprieta la chapa plana → trabado de
 *        las dos puntas: k = 12·E·I / L³;
 *      - en la CRESTA: atraviesa la espuma MÁS la cresta hueca, y la cabeza apoya en la cresta sin trabarse → como un
 *        voladizo: k = 3·E·I / L³. (Leandro tenía razón: con el doble de largo y la cabeza suelta, es unas 20 veces más
 *        blando.)
 *    En serie con eso, el aplastamiento de la chapa de 0,5 mm y del perfil alrededor del agujero (K_LOCAL).
 *    Si el fabricante da el dato, se escribe a mano y manda.
 *
 * 2. CADA PANEL es una chapa que no se deforma en su plano (es durísima comparada con los tornillos): cuando la planta se
 *    tuerce (como un paralelogramo, ángulo γ), el panel se acomoda (se corre y gira) y sus tornillos se corren sobre los
 *    perfiles. Con los tornillos en (x, y) respecto de su centro, la energía mínima da una rigidez
 *        K = k · (Sx · Sy / (Sx + Sy)) / h²        Sx = Σ x², Sy = Σ y²
 *    Un panel con UNA sola fila de tornillos no traba nada (gira libre); con tornillos lejos entre sí, traba mucho.
 *    - Sin costura en los solapes, cada panel (1 m de ancho) trabaja solo.
 *    - Con costura (chapa con chapa cada 30 a 50 cm), los paneles de al lado trabajan como una sola chapa (optimista:
 *      se toma la costura como rígida).
 *    - Una abertura corta el panel: queda un pedazo abajo y otro arriba (cada uno con sus tornillos).
 *
 * 3. Se cuenta POR PLANTA (con los perfiles de esa planta) y se suma a la estructura de esa planta; las plantas van una
 *    arriba de la otra (en serie), como en rigidez.js. Orientativo: no reemplaza un ensayo ni al ingeniero.
 */

export const E_ACERO = 200000; // N/mm²
export const K_LOCAL = 2000; // N/mm: chapa de 0,5 mm y perfil alrededor del agujero (aplastamiento), aproximado

/** Cómo va atornillado (lo que Leandro contó del Cover LS). */
export const PANELES_INICIALES = {
  tornillosPorMetro: 2.5, // en cada perfil que cruza: una cresta sí y una no (5 crestas por metro)
  donde: 'cresta', // 'cresta' | 'valle'
  costura: false, // tornillos chapa con chapa en los solapes
  espesor: 30, // mm de espuma en el valle (la medida del panel)
  altoCresta: 38, // mm: lo que sube la cresta sobre el valle
  diametroNucleo: 4.8, // mm: el alma del tornillo 14 (sin la rosca)
  anchoPanel: 1, // m: ancho útil
  kTornillo: 0, // N/mm: 0 = calcularlo; si el fabricante da el dato, se escribe acá
  // v1.217 (Leandro: "mis paneles no son sándwich, todo el revestimiento es ch - ch"): qué es lo que se atornilla.
  //   'simple'   una chapa sola (trapezoidal o sinusoidal) sobre los perfiles: en el VALLE apoya plana y el tornillo la
  //              aprieta contra el perfil (sin tramo en el aire); en la CRESTA le queda la cresta hueca en el aire.
  //   'sandwich' panel de dos chapas con espuma: la chapa de adentro apoya plana en el perfil (como el valle).
  tipoChapa: 'simple',
};

/** Lo guardado, completado con lo de fábrica (proyectos de antes no tienen nada). */
export function completarPaneles(guardado = {}) {
  return { ...PANELES_INICIALES, ...(guardado ?? {}) };
}

/**
 * Cuánto frena un tornillo (N/mm), según dónde va.
 * @returns { k, libre (mm: lo que queda en el aire), manual (si se escribió a mano) }
 */
export function rigidezDeTornillo(config = {}) {
  const c = completarPaneles(config);
  if (c.kTornillo > 0) return { k: c.kTornillo, libre: null, manual: true };
  // Lo que queda en el aire: en una chapa simple, solo la cresta (en el valle, nada); en un sándwich, nada (apoya la de adentro).
  const libre = c.tipoChapa === 'sandwich' || c.donde !== 'cresta' ? 0 : c.altoCresta;
  if (!(libre > 0)) return { k: K_LOCAL, libre: 0, manual: false };
  const inercia = (Math.PI * c.diametroNucleo ** 4) / 64;
  const kFlexion = ((c.donde === 'cresta' ? 3 : 12) * E_ACERO * inercia) / libre ** 3;
  return { k: 1 / (1 / kFlexion + 1 / K_LOCAL), libre, manual: false };
}

/** La parte de una "chapa rígida" con sus tornillos: k · Sx·Sy/(Sx+Sy) (sin dividir por h²). Tornillos en mm. */
function trabaDeChapa(tornillos) {
  if (tornillos.length < 2) return 0;
  const cx = tornillos.reduce((a, t) => a + t.x, 0) / tornillos.length;
  const cy = tornillos.reduce((a, t) => a + t.y, 0) / tornillos.length;
  const sx = tornillos.reduce((a, t) => a + (t.x - cx) ** 2, 0);
  const sy = tornillos.reduce((a, t) => a + (t.y - cy) ** 2, 0);
  return sx + sy > 0 ? (sx * sy) / (sx + sy) : 0;
}

/**
 * La rigidez (N/mm) que dan los paneles en UNA planta de una pared.
 * @param filas   las filas de tornillos: [{ desde, hasta (m sobre la pared), y (m de alto) }] — los perfiles horizontales
 * @param huecos  las aberturas (cortan el panel): [{ desde, hasta, abajo, arriba }] (m, mismo marco)
 * @param planta  { desde, hasta } (m de alto, mismo marco que `y`)
 * @param largo   m de la pared
 * @returns { k, paneles (cuántas chapas trabajan), tornillos, kTornillo }
 */
export function rigidezDePanelesEnPlanta(filas, huecos, planta, largo, config = {}) {
  const c = completarPaneles(config);
  const { k: kT } = rigidezDeTornillo(c);
  const h = (planta.hasta - planta.desde) * 1000;
  if (!(h > 0) || !(largo > 0) || !(c.tornillosPorMetro > 0)) return { k: 0, paneles: 0, tornillos: 0, kTornillo: kT };
  // Una fila puede ir inclinada (la solera que sigue el techo): su altura en cada punto, entre las de sus puntas.
  const alturaEn = (f, s) => (f.yHasta === undefined || f.hasta === f.desde ? f.y : f.y + ((f.yHasta - f.y) * (s - f.desde)) / (f.hasta - f.desde));
  const enLaPlanta = (y) => y >= planta.desde - 0.05 && y <= planta.hasta + 0.05;
  const paso = 1 / c.tornillosPorMetro;
  const dentroDeHueco = (s, y) => huecos.some((hh) => s > hh.desde && s < hh.hasta && y > hh.abajo && y < hh.arriba);
  // Los pedazos de chapa: cada panel de 1 m, partido por las aberturas que lo cortan (más de la mitad de su ancho).
  const pedazos = [];
  const cuantos = Math.ceil(largo / c.anchoPanel - 1e-6);
  for (let i = 0; i < cuantos; i += 1) {
    const s1 = i * c.anchoPanel;
    const s2 = Math.min(largo, s1 + c.anchoPanel);
    const cortes = huecos.filter((hh) => Math.min(s2, hh.hasta) - Math.max(s1, hh.desde) > (s2 - s1) / 2
      && hh.abajo < planta.hasta && hh.arriba > planta.desde).sort((a, b) => a.abajo - b.abajo);
    let y0 = planta.desde - 0.05;
    cortes.forEach((hh) => { pedazos.push({ i, s1, s2, y1: y0, y2: hh.abajo }); y0 = hh.arriba; });
    pedazos.push({ i, s1, s2, y1: y0, y2: planta.hasta + 0.05 });
  }
  // Los tornillos de cada pedazo: en cada fila que cruza, cada `paso` metros (sin los que caen en una abertura).
  pedazos.forEach((p) => {
    p.tornillos = [];
    filas.forEach((f) => {
      // Los tornillos van a lo largo de todo el perfil, cada `paso` (no arrancan de nuevo en cada panel).
      for (let s = f.desde + paso / 2; s < f.hasta; s += paso) {
        if (s < p.s1 || s >= p.s2) continue;
        const y = alturaEn(f, s);
        if (enLaPlanta(y) && y >= p.y1 && y <= p.y2 && !dentroDeHueco(s, y)) p.tornillos.push({ x: s * 1000, y: y * 1000 });
      }
    });
  });
  // Con costura, los pedazos de paneles vecinos que se tocan (al menos 30 cm de solape en alto) son una sola chapa.
  let chapas = pedazos.map((p) => [p]);
  if (c.costura) {
    const grupo = pedazos.map((_, i) => i);
    const raiz = (i) => (grupo[i] === i ? i : (grupo[i] = raiz(grupo[i])));
    pedazos.forEach((p, i) => pedazos.forEach((q, j) => {
      if (j <= i || Math.abs(q.i - p.i) !== 1) return;
      if (Math.min(p.y2, q.y2) - Math.max(p.y1, q.y1) >= 0.3) grupo[raiz(j)] = raiz(i);
    }));
    const porRaiz = new Map();
    pedazos.forEach((p, i) => { const r = raiz(i); porRaiz.set(r, [...(porRaiz.get(r) ?? []), p]); });
    chapas = [...porRaiz.values()];
  }
  const suma = chapas.reduce((a, ch) => a + trabaDeChapa(ch.flatMap((p) => p.tornillos)), 0);
  const tornillos = pedazos.reduce((a, p) => a + p.tornillos.length, 0);
  const trabajan = chapas.filter((ch) => trabaDeChapa(ch.flatMap((p) => p.tornillos)) > 0).length;
  return { k: (kT * suma) / (h * h), paneles: trabajan, tornillos, kTornillo: kT };
}

export const HORIZONTALES = new Set(['marco-piso', 'marco-piso2', 'viga-cierre', 'horizontal', 'solera', 'alfeizar', 'dintel']);

/**
 * Las filas de tornillos de una pared: los perfiles horizontales en su plano (bordes de piso, fajas, solera, dintel y
 * alféizar de las ventanas), en el marco de la pared (m sobre la pared y m de alto desde su esquina de abajo).
 */
export function filasDeTornillos(piezas, pared, tipos = HORIZONTALES) {
  const [a, b] = pared?.esquinasEstructura ?? pared?.esquinas ?? [];
  if (!a || !b || !(pared.largo > 0)) return [];
  const dir = [(b[0] - a[0]) / pared.largo, (b[2] - a[2]) / pared.largo];
  const sobre = (q) => (q[0] - a[0]) * dir[0] + (q[2] - a[2]) * dir[1];
  const afuera = (q) => Math.abs((q[0] - a[0]) * dir[1] - (q[2] - a[2]) * dir[0]);
  // Horizontales o poco inclinadas (la solera de una pared con pendiente): no las verticales ni las diagonales.
  const acostada = (p) => Math.abs(p.hasta[1] - p.desde[1]) <= 0.5 * Math.hypot(p.hasta[0] - p.desde[0], p.hasta[2] - p.desde[2]);
  return piezas.filter((p) => tipos.has(p.tipo) && p.desde && p.hasta && acostada(p)
    && afuera(p.desde) < 0.15 && afuera(p.hasta) < 0.15)
    .map((p) => {
      const [i, j] = sobre(p.desde) <= sobre(p.hasta) ? [p.desde, p.hasta] : [p.hasta, p.desde];
      const s1 = sobre(i);
      const s2 = sobre(j);
      // La altura en cada punta (recortada a la pared, por si se pasa de la esquina).
      const yEn = (s) => (s2 === s1 ? i[1] : i[1] + ((j[1] - i[1]) * (s - s1)) / (s2 - s1)) - a[1];
      const desde = Math.max(0, s1);
      const hasta = Math.min(pared.largo, s2);
      return { desde, hasta, y: yEn(desde), yHasta: yEn(hasta) };
    }).filter((f) => f.hasta - f.desde > 0.05);
}
