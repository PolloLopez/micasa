# Pruebas en el navegador (e2e)

Son las pruebas que se hacían a mano en cada versión, con una copia de la obra real **sin plata ni datos personales**
(`obra-de-prueba.json`: sin pagos, rubros, personas, ubicación ni precios; proveedores con nombres genéricos).

## Cómo se corren

1. Una vez: `npm i -D playwright` y `npx playwright install chromium` (baja el navegador, ~150 MB).
2. En una terminal: `npm run build` y después `npx vite preview --port 4210`.
3. En otra: `npm run e2e`.

Cada prueba dice ✓ o ✗. Si falla alguna, el comando termina con error (sirve para no subir una versión rota).

Variables opcionales: `BASE_URL` (otra dirección) y `PLAYWRIGHT_MODULE` (si Playwright está instalado en otro lado).

## Qué prueban

- Paredes: cada pared explica el alto de su chapa (v1.200).
- Estructura: "Medidas que no cierran" (v1.200).
- Escalera en obra: tarjetas cómodas y la recomendada queda cómoda (v1.196).
- Techo apilado: lo corrido a mano no se mueve (v1.197).
- Apoyar sobre lo de abajo con varias correas (v1.198).
