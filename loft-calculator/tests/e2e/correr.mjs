// ==========================================================
// Pruebas en el navegador con una obra real (v1.203)
// ----------------------------------------------------------
// Auditoría del 22/12, punto 13: "las pruebas en el navegador no quedan en el
// repo". Estas son las que se corrieron a mano en cada versión, con una copia de
// la obra de Leandro SIN plata ni datos personales (obra-de-prueba.json).
// Cómo correrlas (ver LEEME.md):
//   npm run build && npx vite preview --port 4210   (en otra terminal)
//   npm run e2e
// Necesita Playwright (no está en las dependencias: npm i -D playwright, o la ruta
// en PLAYWRIGHT_MODULE). Cada prueba dice ✓ o ✗ y al final cuántas fallaron.
// ==========================================================

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright');
const aqui = path.dirname(fileURLToPath(import.meta.url));
const obra = JSON.parse(fs.readFileSync(path.join(aqui, 'obra-de-prueba.json'), 'utf8'));
const URL = process.env.BASE_URL ?? 'http://localhost:4210/micasa/';

let fallas = 0;
const probar = (nombre, ok, detalle = '') => {
  console.log(`${ok ? '✓' : '✗'} ${nombre}${detalle ? ` — ${detalle}` : ''}`);
  if (!ok) fallas++;
};

const navegador = await chromium.launch();
/** Una página con la obra cargada (como si la hubieras abierto). */
async function abrir() {
  const pg = await navegador.newPage({ viewport: { width: 1400, height: 1000 } });
  const errores = [];
  pg.on('pageerror', (e) => errores.push(e.message));
  await pg.addInitScript((d) => {
    if (sessionStorage.getItem('cargada')) return;
    localStorage.setItem('micasa.v2.params', d.params);
    localStorage.setItem('micasa.v2.aberturas', d.aberturas);
    localStorage.setItem('micasa.v2.catalogo', d.catalogo);
    sessionStorage.setItem('cargada', '1');
  }, { params: JSON.stringify(obra.params), aberturas: JSON.stringify(obra.aberturas), catalogo: JSON.stringify(obra.catalogo) });
  await pg.goto(URL);
  await pg.waitForTimeout(3000);
  await pg.keyboard.press('Escape');
  return { pg, errores };
}
const pestana = (pg, texto) => pg.locator('button.pestana-boton', { hasText: texto }).click().then(() => pg.waitForTimeout(600));

// 1. Paredes: cada pared explica el alto de su chapa (v1.200).
{
  const { pg, errores } = await abrir();
  await pestana(pg, 'Paredes');
  const desgloses = await pg.locator('.desglose-chapa').allInnerTexts();
  probar('Paredes: el alto de la chapa con su cuenta', desgloses.length === 4 && desgloses.every((t) => /= \d,\d\d de estructura/.test(t)), `${desgloses.length} paredes`);
  // 2. Estructura: medidas que no cierran (v1.200).
  await pestana(pg, 'Estructura');
  await pg.locator('button:visible', { hasText: 'Planta' }).first().click();
  await pg.waitForTimeout(500);
  const resumen = await pg.locator('.medidas-no-cierran summary, p.nota.ok', { hasText: '📏' }).first().innerText();
  probar('Estructura: "Medidas que no cierran" aparece', /Medidas que no cierran|sigue donde lo verificaste/.test(resumen), resumen.slice(0, 60));
  // 3. Escalera: tarjetas cómodas con una recomendada (v1.196).
  await pg.locator('button:visible', { hasText: 'Escalera' }).first().click();
  await pg.waitForTimeout(700);
  const tarjetas = await pg.locator('.tarjeta-escalera').count();
  const recomendada = await pg.locator('.tarjeta-escalera.recomendada').count();
  probar('Escalera: escaleras cómodas para elegir', tarjetas >= 2 && recomendada === 1, `${tarjetas} tarjetas`);
  if (recomendada) {
    await pg.locator('.tarjeta-escalera.recomendada').click();
    await pg.waitForTimeout(700);
    const estado = await pg.locator('p[role=status]', { hasText: 'Zanca a' }).first().innerText();
    probar('Escalera: la recomendada queda cómoda', /✓ cómoda/.test(estado), estado.slice(0, 80));
  }
  probar('Sin errores en la página (1 a 3)', errores.length === 0, errores.join(' | '));
  await pg.close();
}

// 4. Techo apilado: las piezas corridas a mano quedan donde están (v1.197).
{
  const { pg, errores } = await abrir();
  const altura = async (id) => {
    const piezas = await pg.evaluate(() => window.__piezas3D());
    const p = piezas.find((x) => x.id === id);
    return p ? (p.desde[1] + p.hasta[1]) / 2 : null;
  };
  const antes = await altura('correa-techo:440');
  await pestana(pg, 'Estructura');
  await pg.locator('button:visible', { hasText: 'Techo' }).first().click();
  await pg.waitForTimeout(500);
  await pg.locator('.techo-apilado input[type=checkbox]').check();
  await pg.waitForTimeout(800);
  const despues = await altura('correa-techo:440');
  probar('Techo apilado: el borde corrido a mano no se mueve', antes !== null && Math.abs(antes - despues) < 0.001, `${antes?.toFixed(3)} → ${despues?.toFixed(3)}`);
  probar('Sin errores en la página (4)', errores.length === 0, errores.join(' | '));
  await pg.close();
}

// 5. Varias elegidas: apoyar las correas sobre las vigas (v1.198).
{
  const { pg, errores } = await abrir();
  const correas = (await pg.evaluate(() => window.__piezas3D())).filter((x) => x.tipo === 'correa-techo').map((x) => x.id);
  await pg.evaluate((ids) => window.__elegirVarias3D(ids), correas);
  await pg.waitForTimeout(600);
  await pg.getByRole('button', { name: '⤓ Apoyar sobre lo de abajo' }).first().click();
  await pg.waitForTimeout(800);
  const aviso = await pg.locator('small[role=status]').first().innerText();
  probar('Apoyar: las correas apoyan en las vigas', /apoyada|ya apoyaban/.test(aviso), aviso.slice(0, 80));
  probar('Sin errores en la página (5)', errores.length === 0, errores.join(' | '));
  await pg.close();
}

await navegador.close();
console.log(fallas ? `\n✗ ${fallas} prueba(s) fallaron` : '\n✓ Todas bien');
process.exit(fallas ? 1 : 0);
