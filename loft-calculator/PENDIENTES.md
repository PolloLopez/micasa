# PENDIENTES — loft-calculator

Última limpieza: **2026-11-19 (v1.78.0)**; actualizado 2026-11-26 (v1.100.0). Acá queda solo lo abierto, por tema y prioridad (🔴 importante ·
🟡 conviene · 🟢 detalle). Lo resuelto y el detalle de cada pedido viejo: `HISTORIAL-PENDIENTES.md`; lo hecho en cada
versión: `CHANGELOG.md`. Espejo en Trello: tablero "Desarrollo", tarjetas `[CALC]`.

**En GitHub: hasta v1.78.0 (19/11)**; el deploy a https://pollolopez.github.io/micasa/ es automático al pushear.
Manual: `MANUAL.md` y el doc "Pollo Calculator — Manual de usuario" (Claude Docs).

## 🗺️ Plan en 3 etapas (25/12)
- ✅ Etapa 1 (v1.208): no recuerdo el día, avisos siempre a la vista, medidas por punta, apoyar sobre…, a plomo con…
- ⏳ Etapa 2: el techo agrupado. Elegir varias y "Es: borde de techo / viga / correa"; la pieza sigue en su pared (una
  pieza puede ser de dos paneles: la solera de Patio es borde de techo y de la pared Patio). Vigas apoyadas en los bordes
  respetando la caída y niveladas entre ellas, correas apoyadas en las vigas. Correa del alero en la punta de las vigas,
  para atornillar las chapas. Un botón para llevar el techo a las medidas de la chapa.
- ⏳ Etapa 3: simplificar la pantalla (más agrupado en botones). Primero te propongo cómo, sin tocar nada.

## 🙋 De tu lado (26/12, v1.222): plata
- Cargar la deuda con tu papá: los fenólicos de los dos pisos (en Finanzas → Materiales → el proveedor de las maderas →
  + Pago → "Lo pagó Papá") y las cuotas del terreno en dólares (Finanzas → "+ Compra en cuotas (terreno)", moneda Dólares;
  en cada cuota que pagó él, "Lo pagó Papá"). Primero "+ Acreedor" → Papá.
- Gowland Corralón dice "falta pagar $ 150.880" (pagado $ 180.000 de $ 330.880): si está todo pago, cargá ese pago o
  bajá el contratado.
- Pilotines+Pilar (José): pagado $ 1.800.000 de $ 900.000. Puede haber pagos repetidos al juntar con "Albañil"
  (dos de $ 100.000 el 30/10): revisalos.

## 🔴 Firmeza: sugerencias (26/12, revisado en v1.221; sin tocar todavía)
- 🔴 Las sugerencias no ven los jabalcones agregados a mano (agr:71…90): proponen poner jabalcones donde ya hay uno
  (ej. Frente, esquina izquierda abajo = agr:72). Deben contar las piezas reales y proponer solo lugares libres.
- 🔴 Se calculan de una vez al abrir el panel (≈25 obras regeneradas): 3,5 s al abrir y 5 s al tocar "solo cortos", con la
  pantalla congelada. Mostrar "Calculando…" e ir pared por pared.
- 🟡 "+999 % (alcanza)" con jabalcones en todas las uniones: el tope de tramo libre (15 %) exagera. Poner un tope realista.
- Lo real: lo flojo es la planta alta de Patio y Calle (19 %): 2 columnas que trabajan de 2,79 a 5,38 m.

## 🙋 De tu lado (26/12): 2.12f "corrida"
- El travesaño del tragaluz (2.12f) está a plomo con 1.5a; el aviso es por altura: verificado a 4,00 m, en el plano a
  4,04 m. Al subir 4 cm el borde de piso, el tragaluz (su antepecho se mide desde ahí) subió con él. Si en la obra
  no se movió: en la abertura Tragaluz, antepecho 3,00 → 2,96 m. Si está a 4,04: volvé a marcar ✓ medida.

## 🙋 De tu lado (26/12)
- Para fijar esta versión: Mis proyectos → "Versión del plano" → "📌 Guardar copia y congelar el plano" (guarda antes una copia con fecha).
- Tu archivo del 26/12 no tiene cargadas las chapas: volvé a cargar `micasa-medidas-2026-12-25.json` (Obra → Armado → 📥) o
  escribilas en la página web de verificación.
- 🟡 Firmeza con chapas (todavía no colocadas): paredes atornilladas en el VALLE 95 %; en la CRESTA 33 %. En Paredes →
  firmeza → Paneles atornillados, elegí "en el valle" si las vas a poner así. Lo más flojo: Frente, planta alta. Cálculo
  conservador: sin costura, sin contar el techo ni el durlock de adentro.

## 🙋 De tu lado (25/12): compras de caño 80x80
- Hay cargadas 30 barras de Caño 80x80x2.0 y vos compraste 25 (24 Rionda + 1 Hierros Mercedes). Sobran dos compras del
  22/12 marcadas desde la lista: "4 barras · jabalcón · Rionda $394.700" y "1 barra · borde de techo · Rionda $98.675".
  Si no existieron, borralas en Obra → Compras.
- 🟡 La app pide 29 barras de 80x80 y en la obra alcanzaron 25: revisar en la hoja de corte qué piezas sobran o se
  cortaron de retazos (pendiente de auditar).

## 💡 Pedido (25/12): instalaciones marcadas en el 3D
- Elegir en el 3D hasta dónde llega cada mueble (plato de ducha, inodoro, vanitory, lavarropas, bacha de cocina), los
  desagües, los tomacorrientes y las luminarias. Primero ver lo que ya hay en Instalaciones y proponer cómo, sin tocar nada.

## 🙋 De tu lado (25/12, v1.212)
- Volvé a cargar `micasa-medidas-2026-12-25.json` (Obra → Armado → "📥 Cargar el archivo de medidas"): ahora entran las 4 chapas.
- Pagos a Zopapa: cargá 11/12 $400.000 y 23/12 $250.000 en "💸 Registrar un pago" (el 04/12 $800.000 y el 24/11 $700.000 ya
  están, en "Estructura"). El rubro "Mano de obra — Herrero - Zopapa" (pagado $0 de $3.500.000) repite a "Estructura": sacalo con ✕.
- 🟡 Pared Vecino tiene "perfil de las horizontales: Caño 80x80": la faja agr:30 se dibuja como caño. Si son C, cambialo en Paredes → Vecino.
- 🟡 Sostén vertical de Patio (sost:horiz:B:4:1, medida real 0,65 m): le faltan 2 cm hasta la faja. Volvé a medirlo.

## 🙋 De tu lado (25/12): verificar las medidas con el celular (v1.211)
- Abrí en el celular `verificar-medidas-2026-12-25.html` (o bajalo de nuevo: Obra → Armado → "📱 App para verificar en la
  obra"). Recorré pared por pared, de abajo hacia arriba: largo medido o "✓ igual". Al terminar, "📤 Guardar el archivo de
  medidas" y en la compu "📥 Cargar el archivo de medidas". Lo más importante es el techo: la cara de arriba de
  cada pieza en sus dos puntas. Con la chapa medida, la app ve el techo entre 7 y 12 cm más alto que en la obra. Hasta que
  cargues esas alturas va a seguir avisando "fuera de la chapa".
- Patio y Calle son iguales (las construyeron juntas): en la hoja anotá las mismas medidas en las dos.
- Sin soldar (5): el borde de techo del Frente (punta de Patio), el jabalcón agr:53 (le faltan 13,7 cm a la correa 440),
  y no llegan por poco la columna de la esquina Calle-Frente (8,3 cm al borde de techo), la agr:14 (4,8 cm) y la agr:20
  (1,9 cm). Si en la obra están soldadas, tocá "Pegar" en cada una (⚠ sin soldar → lista).

## 🙋 Para confirmar (25/12): Patio y Calle se armaron con la misma matriz
Las dos se levantaron juntas el 22/11. En la app no quedaron iguales: solera Patio 4,90 m (alero 44 cm) y Calle 5,00 m
(alero 58 cm). Columnas: Patio 5,01 (Frente) y 5,385 (Vecino); Calle 5,09 y 5,415 (medida real 4,92). Leandro: son iguales
(se construyeron juntas). ¿Cuál es la buena? Con eso armo "Igualar a…" (copiar largo, alero y caída de una a la otra, en espejo).

## 📷 Fotos de la obra contra la app (25/12) — sin arreglar, para confirmar
Fotos desde la esquina Calle-Frente y desde la Calle, contra el 3D (solo hierro) con el archivo del 25/12.
- 🔴 **Calle, columna del medio (a 2,20 m):** la app tiene 4 jabalcones cortos (2 al pie, 31–32 cm, y 2 debajo del
  entrepiso, 37–40 cm). En la foto desde la Calle la columna no tiene ninguno, y en la app no están marcados puestos.
  Si no van, sacalos (jabu:D:220:45:arriba p1/p2 y jabu:D:220:279:abajo p1/p2).
- 🟡 **Patio, ventana de arriba (hab frente patio):** está puesta (se ve el marco amarillo), pero su dintel (agr:47) y su
  jamba (agr:49) no están marcados puestos.
- 🟡 **Vecino:** 5 jabalcones de 1,09 m y 1 de 0,66 m sin marcar (desde las fotos no se ve esa pared): ¿están?
- 🟡 **Frente:** 3 jabalcones sin marcar en la columna de 4,40 m (al lado de la puerta) y en la esquina de Calle
  (0,23 m arriba), y la faja de 2,90 m de la izquierda (horiz:A:1:1). ¿Están?
- 🟡 **Entrepiso:** 2 transversales de 4,40 m sin marcar (fila 60 y 180).
- 🟢 Techo: las 11 piezas (4 vigas, 4 correas, 2 bordes y el tramo de la correa 100) están marcadas puestas, igual que
  en la foto. Desde la Calle se ven perfiles que salen unos 40 cm del lado Frente (el alero): coincide con la app.

## 📏 Comparación de la app con la chapa medida (25/12, archivo del 25/12) — sin arreglar, para decidir
De abajo del borde de piso a arriba de la última pieza del techo, la app da **7 a 9 cm de más** en las 4 paredes:
Frente 4,82 (4,75) · Vecino 5,17 (5,10) · Patio/Calle lado Frente 4,82 (4,75), lado Vecino 5,19 (5,10).
- 🔴 La viga 370 está 9 a 17 cm más alta que las otras (en Vecino, eje 5,66 contra 5,42–5,53): asoma arriba de la correa
  399. Se apoyó sobre la columna agr:20 y el jabalcón agr:53, que llegan a 5,26–5,31 m. Con la v1.208 ya la podés
  llevar a 4,75 / 5,10 con "Punta baja / Punta alta".
- 🔴 Error de la app: la solera del Frente y el borde de piso de Vecino tienen el renglón "Caño 80x80", pero se miden
  con el perfil de su pared (C 80x40: 4 cm en vez de 8). Arreglarlo puede mover un poco lo que va apoyado encima.
- 🟡 Pendientes distintas: vigas agregadas 6,6 %, viga 370 y soleras de los costados 8,4 %. Tus chapas dan 7,95 %.
- 🟡 El borde de techo −50 está subido 10,5 cm a mano y la correa 399 9,3 cm: son las que hacen la diferencia.

## 🧱 Auditoría de la chapa ch-ch contra la estructura (25/12, v1.207) — sin arreglar, para decidir
Con tus medidas: Frente 7,40 × 4,75 · Vecino 7,40 × 5,10 · Patio y Calle 4,40 × 4,75 a 5,10 (de abajo del borde de piso
a arriba de la correa). Con tu archivo del 22/12 (3): 0 piezas atraviesan la chapa sin aviso y 0 puntas sueltas en las
paredes. Lo que queda por fuera o no cierra:
- (25/12) Leandro: el alero lleva una correa de techo al final para atornillar las chapas (va en la etapa 2).
- 🔴 **Alero del Frente sin pieza que lo cierre:** 5 piezas salen por delante del Frente y sus puntas no se unen entre sí
  (no hay nada atravesado adelante). Además salen distinto: solera Patio 50 cm, solera Calle 62,7 cm, viga 370 58,2 cm,
  agr:56 50 cm, agr:57 60 cm (12,7 cm de diferencia). La chapa del Frente lleva 5 muescas donde pasan. Para decidir:
  ¿alero de verdad (igualar las puntas y cerrarlo con un perfil o una cenefa) o cortarlas al ras del Frente?
- 🔴 **Viga agr:56 atraviesa la chapa de Vecino:** llega 8,9 cm pasando el eje de Vecino (la chapa está a 6 cm), así que
  asoma unos 3 cm y la app le hace una muesca a la chapa. Todavía no está puesta: acortala 3 a 4 cm antes de soldarla.
- 🟡 **Correas más altas que la chapa en Patio y Calle:** con la línea recta de 4,75 a 5,10 m, la correa 299 queda 5,5 cm
  arriba y la 399 2,8 cm arriba; la 0, la 100 y la 199 entre 1 y 2 cm arriba. La 299 es la "corrida" (está más alta que
  la línea de las otras). Medí en obra la punta de la 299: si está así, la chapa de los costados no la tapa y la del techo
  hace panza ahí.
- 🟡 **Vecino: la app da 2,5 cm más que tu medida:** de abajo del borde de piso a arriba de la correa 399 da 5,125 m
  (vos mediste 5,10). Además la columna 70,-220 baja 3,5 cm más que el borde de piso, y por eso la chapa de Vecino
  arranca más abajo que las otras. Si esa columna baja hasta su base, es normal. Si no, corregila.
- 🟡 **Correas 299, 399 y borde 440 corridos 4 a 5 cm a lo largo:** en Patio llegan 5 cm pasando el eje, y en Calle les
  faltan 4 cm. No atraviesan la chapa, pero conviene centrarlas.
- 🟢 **Frente:** la correa queda 1 cm arriba de los 4,75. Es la tolerancia de la medida, no hay que tocar nada.
- 🟢 **Borde de techo 440 (atrás):** queda 11,7 cm debajo del borde de la chapa en las puntas. La chapa se atornilla a la
  correa 399, pero ese borde no la toma.
- 🟢 **agr:32 y agr:26~2 repetidas:** dos horizontales del Frente en el mismo lugar (4,23 m, a 1,9 cm una de otra), las dos
  marcadas puestas. Si es una sola en la obra, sacá una.

## 🧭 Auditoría de lo hecho el 22/12 (v1.188 a v1.199) — 23/12, sin arreglar, para decidir
Pedido de Leandro: "qué mejoras notás de todo lo que estuvimos haciendo y sobre la auditoría". Visto en el código y
con tu archivo del 22/12 (pollo-real-2026-12-22 (2).json); no se cambió nada.

### 🔴 Te pueden hacer comprar o cortar mal
1. 🔴 [x] (v1.200, hecho: "📏 Medidas que no cierran" en Planta y altura) **Lo medido en obra y el 3D no coinciden, y la app no avisa.** Frente: 16 cm (4,60 medido contra 4,76 de la
   solera verificada). Vecino: ≈10 cm entre la medida y la viga que ubicaste. Propuesta: un panel "Medidas que no
   cierran" que compare las piezas con "medida ✓" contra las alturas de Estructura y diga dónde y cuánto.
2. 🔴 [ ] **Lo corrido a mano se guarda relativo ("subir 17 cm") y se mueve si cambia Estructura.** Resuelto solo para el
   techo apilado (`edicionesQueQuedanQuietas`); en "Planta y altura", columnas y fajas corridas a mano se corren con
   todo. Arreglo: usar lo mismo al cambiar altura, pendiente, largo o ancho.
3. 🔴 [x] (v1.201, hecho: "Anotarlo en Compras hechas" en Lo que ya compraste) **La plata en tres lugares que no se suman.** Lo pagado de la chapa ($3.417.475, revestimiento → "Lo que ya
   compraste" → `pagado`), los pagos de Seguimiento y las Compras hechas. Revisar si el "pagado" del cierre y del
   resumen incluye el de la chapa (casi seguro que no). Arreglo: un solo lugar (que "Lo que ya compraste" cree la compra).
4. 🔴 [~] (v1.202, hecho en parte: avisa y las iguala de un toque; falta un solo panel) **Dos paneles de escalera con resultados distintos** (antes 🟡, v1.196): "como está en obra" sube 2,34 m y da
   14 × 16,7 cm; "Armar la escalera" sube 2,45 m y da 14 × 17,5 cm. Es la regla que manda: unificar en uno.
5. 🔴 [x] (v1.202, hecho: con los tirantes reales y aviso de tramos sin tirante) **Placas del entrepiso con los tirantes de la app** (antes 🟡, v1.196): usa los que sacaste, no los agregados
   a mano; marca 3 juntas sin apoyo. Coincidió en 5 placas de casualidad.
6. 🔴 [x] (v1.200, hecho: el desglose en Paredes) **La chapa de pared no explica su largo** (Vecino 5,18 m). Cada tira debería mostrar el desglose: lo que baja,
   borde, viga, correa y lo que sube por una pieza dibujada (`subir` en revestimientoParedes).

### 🟡 Lo mismo desde muchos lugares
7. 🟡 [x] (v1.203, hecho: el mismo nombre y cada uno dice la diferencia; juntar el código queda con el 12) **"Apoyar" de 4 formas**: ⤓ Apoyarla encima (cruce 'arriba', v1.118), ⤓ Apoyar sobre lo de abajo (v1.198),
   el techo apilado (v1.197) y `correasAlPlano`. Juntarlas en una.
8. 🟡 [x] (v1.203, hecho: "juntarlo con…" en cada rubro) **Rubros repetidos en Seguimiento** ("Albañil" y "Mano de obra — Pilotines+Pilar"; "Estructura" y "Mano de
   obra — Herrero - Zopapa"). "Se paga en" (v1.195) lo emparcha: falta "Juntar estos dos rubros".
9. 🟡 [x] (v1.203, hecho: la cara del borde de piso es la misma en Medidas y en Techo apilado) **Cada lugar mide desde otro punto**: Medidas para la obra (cara/eje del borde), techo apilado (cara de abajo
   del borde de piso), escalera (hierro a hierro), aberturas (cara de un perfil). Un solo "cómo mido yo" para la obra.
10. 🟡 [x] (v1.203, hecho: componentes/PerfilNuevo) **"＋ Perfil nuevo" en 3 lugares con código copiado** (PerfilesDeLasElegidas, PiezaNueva, BotonesPerfil):
    un componente.
11. 🟡 [x] (v1.203, hecho: la fila "Caño:" a la vista) **El panel compacto esconde cosas** (la fila "Caño:" no se ve hasta tocar ▲): revisar qué tiene que estar
    siempre a la vista.

### 🟢 Prolijidad
12. 🟢 [~] (v1.203, empezado: el historial en hooks/useHistorial.js; faltan escalera, pisos, compras, firmeza y techo) **App.jsx 3.188 líneas (era 2.882) y LoftCanvas 3.000**: el 14 de la auditoría del 19/12 (App.jsx en hooks
    por tema: escalera, pisos, compras, firmeza, techo) es cada vez más necesario.
13. 🟢 [x] (v1.203, hecho: tests/e2e y npm run e2e) **Las pruebas en el navegador no quedan en el repo** (scripts de Playwright de cada sesión): guardarlas en
    `tests/e2e/` con una copia del archivo de obra sin plata, para correrlas en cada versión.
14. 🟢 [x] (v1.203, hecho: 🕘 al lado de ↶ ↷) **No se ve qué cambió desde que abriste el proyecto** ("Se monta… no guarda" no se pudo reproducir): un
    historial visible de cambios (ya existe `proyecto/historial.js`).
15. 🟢 [x] (v1.203, hecho: motor/reglasDeObra.js) **Números fijos sin nombre**: 50/30 cm de "Apoyar", 25 cm de la escalera recomendada, medio cm de margen de la
    comodidad. Juntarlos con nombre y comentario.
16. 🟢 [~] (v1.203: la celulosa es dato tuyo; las cuotas de un proveedor se siguen con el plan de cuotas del rubro de Obra, falta en el presupuesto) **Datos de tu archivo**: la celulosa dice "espuma rígida de celda cerrada"; las cuotas de proveedores
    (Itatí, 3 × $342.000) siguen pendientes.

**Orden sugerido:** 1 y 6 (cuánta chapa falta de verdad), 3 (cuánto pagaste), 4 y 5; del 7 al 11 al partir App.jsx (12).

## 🧹 Auditoría de repeticiones y contradicciones (19/12, v1.183.7) — sin arreglar, para decidir
Pedido de Leandro: "la app creció mucho y hay muchas cosas que se repiten o se hacen desde distintos lugares y se
contradicen". Todo verificado en el código y con tu archivo del 18-12; no se cambió nada.

### 🔴 Se contradicen (dan números distintos para lo mismo)
1. 🔴 [x] (v1.184, hecho: `motor/pisos.js`, un solo piso terminado desde el borde para escalera, muebles, mesadas,
   tabiques y personas) **Tres alturas distintas para "el piso terminado".** La escalera la calcula de verdad (`pisoTerminado`: borde +
   tirantes apoyados + placa): planta baja 0,508 m, altillo 3,020 m (nivelado a 2385). Muebles, mesadas, tabiques y
   personas usan una constante fija de 9 cm sobre el eje (`ALTO_PISO_TERMINADO` en `interiores.js` y `tabiques.js`):
   planta baja 0,540 (3,2 cm en el aire) y altillo 2,925 (**9,5 cm hundidos en el piso**, por la madera de 12,7 cm).
   Arreglo: que todos usen `pisoTerminado` (uno solo).
2. 🔴 [x] (v1.184, hecho: `seccionDe` con medidaVista/medidaAlto y sección rectangular) **El 3D no dibuja los perfiles con su medida.** `seccionDe` (LoftCanvas) toma el grosor del texto del
   renglón o uno fijo por tipo (bordes 12 cm, transversales 9 cm, tirantes 8 cm) y no mira el perfil elegido en la pieza
   ni en la pared (`perfilLista`, `perfilPared`). Las cuentas usan `medidaVista`/`medidaAlto` del catálogo (80 mm).
   Resultado: algo al ras en las cuentas se ve 1 a 2 cm desfasado en el 3D, y una zanca de C 80×40 se ve como caño de
   12. Arreglo: el 3D con `medidaVista`/`medidaAlto` (y caras rectangulares, no cuadradas).
3. 🔴 [x] (v1.184.1, hecho: los dos de punta a punta por la cara más larga, `largoDelLarguero`) **El mismo larguero de 3,734 m da dos escaleras distintas.** "Tu larguero mide" (pie de la escalera) compara
   con la cara más larga (`larguero.largoArriba`); "Medida real" de la zanca compara con el largo de la pieza (eje).
   Con tu archivo: 13 alzadas y pisadas de 23,2 cm en un lado, y de 24 cm en el otro. Arreglo: decidir cuál se mide en
   obra (la barra, de punta a punta) y usar esa en los dos.
4. 🔴 [x] (v1.184.1, hecho: avisos y opciones con `comodidad.js`, pisada desde 22 cm) **La regla de comodidad dice dos cosas.** `comodidad.js` acepta pisadas desde 22 cm; los avisos de la escalera
   (`avisosEscalera`) dicen "Huella corta" por debajo de 25 cm. Una escalera "cómoda" aparece con aviso de huella
   corta. Arreglo: los avisos desde `comodidad.js` (y decidir 22 o 25).
5. 🔴 [x] (v1.184.1, hecho: `subidaDeLosBordes` en `pisos.js`) **La escalera no ve las ediciones de los bordes.** `pisoTerminado` usa la altura de Estructura sin el "Subir"
   de las piezas editadas: con los bordes del piso 2 corridos 4 cm (como tenías), la escalera llegaba 4 cm abajo.
   "Nivelar el piso 2" lo arregla sacando esas ediciones, pero cualquier "Subir" nuevo lo vuelve a romper.

### 🟡 Lo mismo se hace desde muchos lugares
6. 🟡 [x] (v1.184.2, hecho: el último cambio de largo manda —la medida real pasa a la edición—, y la medida real corre la
   punta libre, `medidaReal.js`) **Mover o alargar una pieza: 9 caminos** que no se conocen entre sí: Editar (recortes y Mover), ✥ Mover
   arrastrando, Hasta la cara, Medir desde borde, ⤓ Apoyarla encima, ⎯ Nivelar con…, Nivelar los pisos, Medida real
   y el imán. La medida real se aplica al final y gana siempre: en una pieza con medida real, "Hasta la cara" y los
   recortes parecen no hacer nada. Además estira siempre la punta "hasta", sea la libre o la soldada.
7. 🟡 [x] (v1.184.3, hecho: la medida real de la zanca cambia la pisada en todas las formas) **La escalera se cambia desde 7 lugares**: Armar (alzada y pisada), ¿Cuánto lugar tenés?, Dónde va (desde la
   pared), Pie de la escalera, 🪜 Mover el pie (tarjeta), Medir desde borde (zanca) y Medida real. La medida real de la
   zanca tiene dos versiones: en escalera recta mueve la pisada (App); en L/U/espiral, el motor corre el pie a lo
   largo de la zanca (atraviesa el piso) y los apoyos no la siguen.
8. 🟡 [x] (v1.184.3, hecho: cada una dice desde dónde mide, las tres juntas en Pisos) **Cuatro medidas para "la altura del piso 2"**, con nombres parecidos: "Altura del piso 2" (eje del borde de
   abajo al eje del de arriba), "hierro a hierro", lo que sube la escalera (piso terminado) y la de los muebles (+9 cm).
   Hoy "Altura del piso 2" y "hierro a hierro" dan 2,385 los dos solo porque los bordes son iguales (80 mm).
9. 🟡 [x] (v1.184.2, hecho: "Arriba al ras" de Uniones = Nivelar, también lo corrido y lo agregado) **"Al ras" tiene tres versiones**: la opción "al ras / eje a eje" de Uniones (que no mueve las piezas editadas
   ni las agregadas), "Nivelar con…" de la tarjeta y los botones "Nivelar el piso". Elegir "al ras" en Uniones
   parece no hacer nada si las piezas estaban corridas a mano.
10. 🟡 [x] (v1.184.3, hecho: `segmentos.esHorizontal`, 2 cm) **"¿Es horizontal?" con 6 tolerancias distintas** (de 5 mm a 5 cm según el archivo: `alinear`, `apoyoDePieza`,
    `jabalconesColumna`, `medirAbertura`, `nivelarPiso2`, `ubicarDesdePerfil`). Una pieza apenas inclinada se nivela
    en una herramienta y en otra no. Arreglo: una sola en `segmentos.js`.
11. 🟡 [x] (v1.184.2, hecho) **La firmeza no se recalcula al cambiar "vigas y correas"**: los cuatro `useMemo` de rigidez (App.jsx 539-565)
    usan `piezasQueTraban`, que depende de `uniones.enteras.vigasCorreas`, pero no la tienen en sus dependencias (el
    linter lo marca). Hasta otro cambio, el % de firmeza queda viejo.
12. 🟡 [x] (v1.184, con el 2) **El 3D no sigue el perfil de las piezas editadas** (parte de 2): una pieza pasada a 80×80 en Editar → Perfil
    se presupuesta como 80×80 y se dibuja con el grosor de su tipo.

### 🟢 Prolijidad (no cambia resultados, pero hace crecer las contradicciones)
13. 🟢 [x] (v1.184.3, hecho en parte: `motor/formato.js` con pesos, textoCm, metros2/3 en 21 archivos; los `cm` que redondean números quedan, hacen otra cosa) **Ayudantes copiados**: `pesos` en 19 archivos (uno con redondeo distinto), `cm` en 14, `m2` en 7, `r4` en 10,
    `punto`/`resta` en 25 y 10, `base(id)` en 8. Un `formato.js` y un `vectores.js` para todos.
14. 🟢 [~] **Archivos gigantes**: App.jsx 2882 líneas, LoftCanvas.jsx 4284 (ya estaba en Código). La lógica de escalera
    vive repartida entre App (zancaAMedida), LoftCanvas (pieDeLaZanca), PanelEscalera y el motor.
    (v1.185.0) Hecho: el dibujo del 3D a `tresD/dibujo.js` (LoftCanvas ~2930 líneas). Falta: App.jsx en hooks por tema
    (escalera, pisos, compras, firmeza) y las tarjetas del 3D en componentes.
15. 🟢 [x] (v1.184.2, con el 11) **La firmeza se calcula 4 veces por cambio** (`piezasQueTraban` con `listarPiezas` en cada `useMemo`):
    calcularla una vez y pasarla.
16. 🟢 [x] (v1.184.3, hecho: 0 avisos) **Linter**: 2 avisos de dependencias en LoftCanvas/App (el 11 y `avancePiezas` en LoftCanvas 2671), un
    parámetro sin usar (`cambiarEscalera` en PanelEscalera 301) y 8 archivos de componentes que además exportan
    funciones (el recargado en vivo de Vite no anda bien en esos).

**Orden sugerido:** 1 y 2 (lo que ves y lo que se compra no coinciden), 3 y 4 (escalera, la regla que manda), 11
(firmeza vieja), después 6–10 juntando caminos, y 13–16 cuando se parta App.jsx.

## 🔎 Auditoría UX/UI y cálculos (26/11, v1.98) — sin arreglar, para decidir
**Cálculos**
- 🔴 [x] (v1.100) El total no suma los materiales **sin precio** y no lo dice al lado (ladrillos, varillas, OSB, madera, portón,
  durlock, tornillería…): el número de la pestaña parece completo y no lo es. Mostrar "+ N materiales sin precio".
- 🔴 [ ] Datos (de tu lado): en el archivo del 25/11 "Panel de pared" se cobra **por m² a US$ 65** (antes, por tira entera
  a US$ 522 = US$ 46/m²); el C 80×40 tiene barra de 12 m; el caño 40×40 tiene un precio imposible. Revisar.
- 🔴 [ ] Piezas agregadas con coordenadas fijas: no siguen cambios de largo, ancho o alto (ya pasó con agr:7, 8, 10, 11).
- 🟡 [ ] Piezas superpuestas sin aviso (el antepecho de la ventana nueva del Frente = la faja; montantes de la mesada
  repetidos a 4 cm): avisar cuando dos piezas ocupan el mismo lugar.
- 🟡 [x] (v1.100) "A futuro" en la Lista de compras no baja el "Falta comprar" de Compras hechas (dos números distintos).
- 🟡 [ ] Obra civil: cemento, arena y piedra son un solo renglón para pilotines, tapial y pilar (parte "Otros"): no se
  puede ver ni comprar por parte.
- 🟡 [ ] El avance que sale del Armado se actualiza al marcar fierros; si se agregan piezas, no hasta el próximo marcado.
- 🟡 [ ] Cruces "debajo": la pieza se mueve entera (en otros cruces puede dejar de tocar).
- 🟢 [ ] Editor acortar/alargar va antes de las uniones; empalmes con más de una unión.

**UX/UI**
- 🔴 [x] (v1.100) La pestaña Presupuesto muestra el **total de toda la obra** y se lee como "lo que falta" (pasó el 25/11): mostrar
  total, pagado y falta (o una pantalla "Resumen de obra": gastado, falta, avance del armado, próximas compras).
- 🔴 [ ] Lo nuevo se esconde: avance del armado dentro de cada trabajo, Duplicar en la ficha del panel, "Mis proyectos"
  bajo "⋯" en el celular, "a futuro" en tres lugares distintos (Fundación, Presupuesto, Lista) — **hecho v1.100**: un tilde
  en Obra → Partes (el mismo en los tres lugares) y atajo desde el Presupuesto. Falta lo demás.
- 🟡 [ ] El panel de la pieza tocada en el 3D se hizo largo (puesta, medida real, perfil, cruces, empalmes, editar):
  partirlo en secciones plegables o pestañas chicas.
- 🟡 [ ] Información solo por color: puntos de los cruces (rojo/verde/violeta) sin leyenda; avance verde/gris.
- 🟡 [x] (v1.103) Números: los campos muestran "4.50" (punto) y los textos "4,50" (coma). (Falta: las cotas de los planos.)
- 🟡 [ ] En el celular la barra de abajo corta los nombres ("Estruc…", "Materi…").
- 🟢 [ ] Borrar una compra o un tramo no pide confirmación (se puede deshacer con ↶, pero no lo dice).
- 🟢 [ ] Código: App.jsx (≈2.000 líneas) y LoftCanvas.jsx (≈2.900) — partir por tema; 6 avisos del lint.

## 🧭 Revisión del flujo de trabajo (3/12, v1.113) — sin arreglar, para decidir
Cómo trabajás (visto en estas semanas): en la obra tocás una pieza en el 3D, mirás medidas, decidís cómo se une,
cargás empalmes, marcás puesta/verificada, y cada tanto cambiás medidas o uniones; probás en la página online y me
contás lo que falla mientras sigo trabajando; subís a GitHub cuando podés.
- ✅ (v1.114) ~~**Cambiar una unión borra marcas de avance**~~. Queda: cambiar una abertura no lo dispara solo (se arregla
  en el próximo cambio o con "Buscar de nuevo" en Obra → Armado).
- 🔴 **La página online va atrás de lo que probamos**: (4/12: ya subiste hasta la v1.113; mejoró).
  Varias cosas que me contaste ya estaban cambiadas. Propuesta: subir cada bundle apenas llega (son 3 comandos), o que
  te mande uno solo acumulado por día y lo subas a la noche.
- ✅ (v1.115) ~~El panel de la pieza es largo~~ — y lo de obra queda abajo. Orden propuesto: medidas (largo de corte, altura, vecinas)
  → cómo termina cada punta → avance (puesta / verificada / medida real) → cruces del medio y empalme plegados → editar.
- ✅ (v1.115) ~~Elegir piezas en el 3D cuesta~~ — (las finitas no se agarran). Ya podés saltar a la vecina desde "Medidas". Falta:
  un buscador "ir a pieza" (por código de corte "5.13f" o id) y flechas ◀ ▶ para recorrer la pared.
- ✅ (v1.115) ~~Lo hecho a mano está en 4 lugares~~ — (Uniones, Piezas a mano, cada pieza, "Congelar"). Propuesta: "Congelar el plano"
  también en "Guardar como…", y en Uniones un contador "N piezas con cambios a mano · ver".
- 🟡 **Editar un pedazo de una agregada cortada no se aplica** (anotado en v1.111).
- 🟢 Tocar "corte 5.13f" del panel y que abra la hoja de corte en esa barra.
- 🟢 Una "ficha de la pieza" para imprimir o mandar por WhatsApp al herrero (dibujo de cada punta + medidas + empalme).
- 🟢 En el celular, en la obra: probar el panel con pantalla al sol (contraste) y botones de 44 px.

## 📌 Lo que sigue (orden sugerido)
0. ✅ (v1.188) Etapa 1 del material unificado: perfiles T, cajón de dos C, macizos, de construcción y tirante; material (galvanizado, Durlok, zinguería, madera); medidas en pulgadas; el cajón pide 2 barras por pieza.
0. ✅ (v1.189) Etapa 2: "Varias" muestra el perfil de cada grupo (con el tipo de pieza), "solo estas" y **"Pasar las N a"** (también a un perfil nuevo).
0. ✅ (v1.190) "Qué pieza es" en dos pasos (Parte → Pieza) con Contramarco de abertura y de qué abertura es.
0. ✅ (v1.199) Esquinas con encima/al costado/debajo; altura de piezas inclinadas en cada punta; "desde qué piso" queda elegido.
0. ✅ (v1.198) "Apoyar sobre lo de abajo" (una o varias piezas); medidas del techo hasta la viga; espesor de caños y C solo en mm.
0. 🟡 (v1.198) "Apoyar" que también gire una viga para que apoye en sus dos puntas (hoy solo sube o baja; avisa el hueco).
0. ✅ (v1.197) Techo apilado (borde → viga → correa → chapa) y las alturas como se miden en obra.
0. 🟡 (v1.197) Lista de tiras del revestimiento con el nombre de la pared o del techo en cada una (hoy se ven por pared en la ficha, no en el resumen).
0. 🟡 (v1.196) Despiece de placas del entrepiso con los tirantes reales (los agregados a mano): hoy usa los de la app y marca 3 juntas sin apoyo.
0. ✅ (v1.196) Escalera en obra: tarjetas con las escaleras cómodas (de más escalones a menos, con lo que hay que hacer en obra).
0. 🟡 (v1.196) Escalera: hay dos paneles ("como está en obra" y "Escalera") con alzada y espesor repetidos y resultados distintos (2,34 vs 2,45 m de altura a subir). Unificar en uno.
0. ✅ (v1.195) Perfil nuevo (cajón) desde "Caño:"; pagado/falta en el cierre; pasar capa entre revestimientos; correr empalmes; proveedor nuevo en la lista de compras; la zanca en obra no cambia de ángulo al elegir alzada.
0. 🟡 (v1.195) Fenólicos: aprovechar retazos entre planta baja y entrepiso (hoy cada piso se despieza solo: 19 placas; juntas podrían salir 18).
0. 🟡 (v1.195) Revestimiento interior por tramos y por quién lo pone (Leandro: "OSB en distintos mm, PVC, Durlok; unos los hago yo, otros distintos contratistas").
0. 🟡 (v1.195) Correr un empalme arrastrándolo en el 3D (hoy con botones de 1 y 10 cm).
0. ✅ (v1.194) Usar un revestimiento en toda la obra y quitar los que no se usan; ventana de borde a borde parte la tira.
0. ✅ (v1.193) Revestimiento por metro lineal; lo que ya compraste (cortes desde tus tiras, sobra/falta).
0. 🟡 Formas de pago con cuotas en el proveedor (hoy: efectivo y tarjeta; ej. Itatí 3 × $ 342.000).
0. ✅ (v1.192) Ctrl/Alt + arrastrar; eliminar un tramo de una agregada; lo editado en tramos de agregadas ya se aplica.
0. ✅ (v1.191) ＋ Pieza (2 puntos): Parte → Pieza, dónde, perfil (o nuevo) y desde dónde hasta dónde. Lo acomodado a mano no se corre con la abertura.
0. 🟡 Etapa 3: un solo panel **Ubicar** (Mover entera / Estirar punta · Al comienzo de [pieza] [cara interior/exterior/eje] · A la misma altura que · A X m de) que reemplaza Mover X/Y/Z, Ubicarla desde perfil, Altura sobre el piso, Apoyarla encima, Nivelar con, Alinear y Hasta la cara; Duplicar deja la copia en el mismo lugar y abre Ubicar.
0. 🟡 Etapa 4: "Agregar material" único (Durlok y zinguería por barra, madera por metro, el uso = el material por defecto de cada tipo de pieza) y totales unificados.
0. 🟡 (v1.169) Escalera compensada: ya se decide en el plano (hacia dónde, cuántos, lado angosto). Falta la ESTRUCTURA de
   los compensados (dónde apoya cada uno: marco en L, soportes en los bordes de cada madera) y sus cortes.
0. ✅ (v1.162) Rótulo (nombre y medidas) al pasar el cursor en todos los dibujos; tarjetas de planos por partes desplegables.
0. ✅ (v1.161) Firmeza sin jabalcones sueltos; tarjeta seleccionable en el celular; fecha en Puesta; distancia al arrastrar; Que pase entera; Sobresale.
0. ✅ (v1.160) Peldaños entre los largueros (largueros por afuera, a la altura de la madera).
0. 🙋 (v1.160) Con tu piso 2 cargado con tirantes de madera, los largueros terminan arriba de la viga de cierre: pasá el piso 2 a lo real (v1.166: "Igual que la planta baja") y corré la escalera desde Vecino (hoy el larguero queda 9 cm metido en la pared).
0. ✅ (v1.159) Mensajes de firmeza más simples, con qué hacer y caño más grueso como opción.
0. 🟡 (v1.159) Calle (planta de arriba) sigue floja: ni el caño de 100×100 alcanza; hace falta lugar para una diagonal arriba o paneles atornillados.
0. ✅ (v1.158) Pegar con tramo de unión; qué tiene más cerca una punta suelta; volado de la madera; rearmar la escalera.
0. ✅ (v1.157) 1 o 2 largueros; calcular desde el largo del larguero; grosor de pisos a mano; la medida real del larguero no lo despega.
0. 🙋 (v1.158) En tu escalera: tocá "… y con 2 largueros" en el aviso de Escalera (saca agr:13 y las ediciones) y después corré la
   escalera con "Medida desde la pared" si hace falta.
0. ✅ (v1.156) Medir las aberturas desde la cara de un perfil (costados, antepecho y arriba).
0. ✅ (v1.155) Ubicar la escalera desde una pared; piso terminado calculado (borde + tirantes apoyados + placa).
0. ✅ (v1.154) Escalera de piso terminado a piso terminado (todos los escalones iguales) y calculadora con las alturas de los pisos.
0. 🙋 (v1.155 → v1.166) El piso 2 figura con tirantes de MADERA cada 0,2 m; Leandro (10/12): "será igual que el de abajo".
   Estructura → Pisos y entrepiso → "Igual que la planta baja" (hierro cada 0,6 m, transversales cada 1,2 m, al ras, mismo
   perfil). Si arriba va fenólico, cambiar solo "Cubierta del piso 2". La escalera toma sola la altura del piso terminado.
0. ✅ (v1.153) Escribir la base de la escalera la cambia sola (la opción más cómoda).
0. ✅ (v1.152) Mover solo con "✥ Mover"; volver a poner tramos sacados; calcular la escalera por la base; la zanca termina contra la viga de cierre.
0. ❓ (v1.152) Antepecho de las aberturas: el número guardado se cuenta desde el EJE del borde de piso. Desde la v1.156 se puede
   medir desde la cara de arriba (Medir desde → Borde de piso). Decidir si el campo "Antepecho" también cambia de referencia.
0. ✅ (v1.151) Espesor de la madera del peldaño y tabla del largo de los largueros por espesor.
0. ✅ (v1.150) Puntas sin soldar: aviso, lista, bolas rojas y "Pegar" (solo si de verdad queda soldada).
0. 🟡 (v1.150) En tu obra quedan 3 puntas que no se pegan solas: el transversal del piso de 0,35 m (le falta un tirante a 27 cm), y
   las fajas de Frente y Calle que terminan en el borde de una abertura sin jamba: decidir jamba o columna en ese lugar.
0. ✅ (v1.149) Elegir por pared/piso/techo y "📐 Alinear" (plomo + nivel por filas); ángulos en pulgadas y mm.
0. ✅ (v1.148) Tarjeta de selección compacta y arrastrable; "Nivelar arriba" (y marcar puestas a nivel) en vez de "Alinear a…".
0. ✅ (v1.147) Compras filtradas por parte de la obra (Pozo séptico, Pilotines, Estructura…) y por corralón.
0. ✅ (v1.114) El avance se pasa solo al cambiar medidas o uniones y las huérfanas se avisan. Para el archivo del 25/11
   (marcas viejas sin "dónde", en 4,50 vs 4,80): abrirlo y tocar "Buscar de nuevo"; si no las encuentra, marcarlas otra vez.
0. 🟡 Rigidez: los 300 N/mm por metro de los paneles, editable (y distinto por tipo de revestimiento).
0. 🟡 Test: todo tipo de pieza que genera la estructura tiene estilo en el 3D (así se coló que los jabalcones no se
   dibujaban, v1.103 → v1.105).
0. 🟡 Rigidez: opción para contar los paneles/chapa atornillados (hoy no cuentan y todo da 🔴 sin cruces); probar una cruz
   "qué pasa si" por pared; el entrepiso como apoyo intermedio de las columnas.
0. 🟡 Revestimiento por capas: la mano de obra por m² solo se usa en Comparar; si se elige un sistema, que el
   segmento "Revestimiento" de Mano de obra pueda tomarla. Y el 3D/planos no dibujan la lana ni los listones.
1. 🟡 **Lint de dependencias de los `useMemo`** (react-hooks en `.oxlintrc.json`): así se coló el error de la comparación.
2. 🟡 **Partir `App.jsx`** (1.800 líneas) en pocos hooks por tema (`useObra`, `useCompras`…), con su test.

## 🙋 De tu lado (Leandro)
- (v1.206) **Vigas de techo sobre la solera:** elegí las 3 vigas (viga-techo 370 y las agregadas 56 y 57) en Varias y tocá "⤓ Apoyar sobre lo de abajo" (suben entre 3 y 12 cm hasta la cara de arriba del borde de techo). Si querés, sumá la solera del Frente al techo con "＋ Techo".
- (v1.205) **Chapa pedida al proveedor (23/12):** 11 × 5,10 + 10 × 5,00 + 8 × 4,75 + 3 × 4,50 (32 tiras). Cubre todo: Vecino y puntas altas en las de 5,10; techo y 4,83/4,92 en las de 5,00; Frente en las de 4,75; los pedazos de al lado de las ventanas en las de 4,50. Cuando llegue, cargalas en "Lo que ya compraste".
- (v1.204) **Chapa de las paredes medida:** el Frente ya tiene 4,75 m. Faltan Vecino y, en Patio y Calle, la punta del lado del Frente (también 4,75) y la del lado de Vecino. Con eso la cuenta de "Lo que ya compraste" queda con medidas de obra.
- (v1.202) **Tirantes del entrepiso sacados en la app**: los de cada 60 cm (piso2:60, 120, 240, 300, 360, 420, en tramos ~1~2~3) están en "sacadas", aunque los marcaste puestos el 17/12. Con eso la app ve 1,80 m sin tirantes y pide 7 placas en vez de 5. Si están en la obra, devolvelos (Piezas a mano → sacadas).
- (v1.198) **Vecino: tus piezas del 3D dicen otra cosa que la medida.** La viga de techo que acomodaste (viga-techo:370, 5,00 m) tiene su cara de arriba a ≈5,07 m de la cara de abajo del borde de piso, y el borde de techo de Vecino a ≈4,98. Si los 4,97 m llegan a la cara de arriba de la viga, la viga del 3D está ≈10 cm alta. Mientras tanto la chapa de Vecino sigue pidiéndose de ≈5,18 m, porque sube hasta lo que dibujaste (lo editado a mano gana). Usá "⤓ Apoyar sobre lo de abajo" en la viga y en las correas para que queden donde están en obra.
- (v1.198) **"Se monta (vista desde afuera)"**: no lo pude reproducir (cambia, se guarda y al recargar sigue). Contame cómo recargás (F5, abrir el archivo .json, Mis proyectos) y en qué pared.
- (v1.197) **Frente: 16 cm de diferencia.** Mediste 4,60 m (cara de abajo del borde de piso → cara de arriba de la solera del Frente), pero la solera del Frente que marcaste verificada en la app está a 4,76 m con esa misma regla, y las columnas del Frente llegan a esa altura. En Vecino tu medida (4,97) coincide con el borde que acomodaste (4,98). Volvé a medir el Frente antes de cargarlo en Techo → "Techo apilado".
- (v1.197) Con tus medidas y todo en ch-ch, las tiras de Vecino salen de ≈5,18 m (no entran en las de 5 m) y las del Frente de ≈4,83 m (no entran en las de 4,50). Las del techo, ≈4,92 m (entran en las de 5 m).
- (v1.195) **Fenólicos**: la planta baja pide 14 placas (cada junta sobre un tirante, 32,6 m²). El entrepiso está cargado como **OSB** (5 placas): si va fenólico, cambialo en Estructura → Pisos (cubierta del piso 2) y quedan 14 + 5 = **19**; Itatí te cotizó 18. Ver abajo "retazos entre pisos".
- (v1.195) **Cierre**: elegí en "Se paga en" el rubro de cada segmento (Pilotines+Pilar → Albañil · Jose; Herrero → Estructura · Zopapa). Los rubros "Mano de obra — …" que armó el presupuesto quedaron sin pagos: podés quitarlos en Obra → Seguimiento.
- (v1.195) **Lo que hizo José** (excavación, accesorios del pilar): en la lista de compras, "No se lo compro a nadie (… lo pone el contratista)".
- (v1.194) **Alto de las chapas de Vecino**: la app las pide de 5,19 m = 4,97 m de estructura (altura 4,68 + la pendiente) + 7,5 cm que baja al borde de piso + 6,4 cm hasta la chapa del techo. Vos calculaste 5 m. Medí en obra desde dónde hasta dónde va la chapa y elegí en Paredes → "El revestimiento exterior" (Tapa todo / No baja / Baja pero hasta la solera / De eje a eje: 4,97 m). En el Frente pasa lo mismo: la app pide 4,86 m (4,68 + 4 + 14 cm) y vos contaste 4,50.
- (v1.194) Panel ch - ch y Ch - Fo tienen "costado mínimo" 0: con una ventana que deja menos de 30 cm de tira al costado, la tira igual se pide entera (y se recorta la ventana en obra). Si preferís que se parta, poné 0,30 en el revestimiento (cómo se coloca y se corta).
- (v1.193) Con las chapas que compraste (8 × 4,50 + 24 × 5,00) **faltan 13 pedazos de más de 5 m** (8 × 5,19 · 2 × 5,15 · 2 × 5,09 · 1 × 5,02, en las paredes más altas) y te quedan 13 tiras sin abrir: decidí si se empalman (con solape) o si el alto real es menor, y cargá en el revestimiento las tiras compradas para verlo.
- (v1.193) La "celulosa proyectada" (acc-5) está calculada sobre el Durlok (21,6 m²): si va con la chapa, cambiá su base al revestimiento de la chapa y su descripción (hoy dice "espuma rígida de celda cerrada"). Para pagarla por el total: en su ficha, "Cómo lo pagás → Total presupuestado".
- (v1.193) Fenólicos de Maderas Itatí (18 placas 18 mm): la app pide 14 para la planta baja + 5 para el entrepiso si es fenólico (hoy el entrepiso dice OSB). Cargá el proveedor "Maderas Itatí" con $ 51.111 por placa en efectivo y $ 54.111 con débito/transferencia/QR (o el total presupuestado $ 920.000).
- (v1.191) En Calle hay **dos fajas agregadas a la misma altura** (agr:17 de 4,41 m y agr:27 de 4,31 m, debajo de la ventana “ert”): fijate si una está repetida y eliminala.
- (v1.188) Para tus 3 vigas extra del techo: en Materiales → Perfiles agregá **Cajón: dos C enfrentados** 80 × 40 × 15 × 1,6 (con el precio de UN C y su largo de barra), y en Techo → Vigas extra elegilo con "doble" apagado (así es una sola pieza por viga y el presupuesto pide las 2 barras). Si preferís seguir con "doble", queda igual que antes.
- [x] (v1.184.3) Mandar el archivo exportado (llegó el del 20/12).
- 🔴 [ ] (v1.185.0) Pisos y entrepiso: en el aviso de bordes corridos tocar **"Llevarlos a Altura del piso 2 (2,385 m)"**
  (tus bordes del piso 2 están 4 cm arriba por una edición vieja).
- 🔴 [ ] (v1.185.2) Abrir ⚠ puntas sin soldar: quedan 4 que **no llegan por poco** (la columna del entrepiso 4,5 cm, la
  columna de Patio´ 4,8 cm, la columna de 2,41 m de Vecino 2 cm hasta el borde de techo y una jamba de Frente 2,5 cm).
  Revisar cada una con "Ver" y "Pegar" la que en obra esté soldada. Ojo con la de 2,41 m: con esa medida real no llega a
  las dos (si la pegás arriba, abajo quedan 2 cm): medila de nuevo o revisá la altura del borde de techo.
- 🔴 [ ] (v1.185.0) Tope de escalera: ubicarlo a 0,99 m de la cara exterior del borde de Calle (Editar → Ubicarla midiendo
  desde otro perfil) y después "🪜 Llevar el pie de la escalera contra el tope". Con 14 alzadas de 17 cm la pisada queda
  en 25,1 cm (2·17 + 25,1 = 59,1: no es cómoda). Cómodas: 13 alzadas de 18,3 cm con pisada de 27,2 (larguero de 4,11 m), o
  14 de 17 con pisada de 26 (el tope 11 cm más cerca de Calle, a unos 0,88 m). Además el modelo da 3,37 m del tope a la
  columna y vos mediste 3,32: revisar en obra dónde está la columna (o la viga) del entrepiso.
- 🔴 [ ] (v1.186.3) Techo: (1) Sep. correas en "Medida" 1,10 y "Repartir las correas desde: la pared alta (Vecino)";
  (2) en el aviso de las sacadas, en el Borde de techo del alero, "Ponerla en su lugar (sin lo corrido)"; (3) Vigas
  extra: "Proponer cada 1,38 desde la viga de 4,42", marcar "dos perfiles C enfrentados" y elegir el Perfil C 80x40x15x1.6.
  Revisar que las posiciones (1,66 · 3,04 · 5,80 m desde Calle) sean las que querés.
- 🟡 [ ] (v1.186.2) Paredes → "Tornillos de la chapa y apoyos": tocar "Calcularla con este conteo" y revisar Patio´ (de
  3,07 a 4,42 m sin perfil: 1,35 m) y Calle (de 3,03 a 4,82 m: 1,79 m): agregar una faja en el medio si va chapa ahí.
  Confirmar con el proveedor la separación de apoyos de la chapa que vas a usar (1 a 1,25 m).
- 🔴 [ ] (v1.186.0) Escalera → "Escalera como está en obra": cargar 3,32, el largo real de la zanca y el piso flotante de
  10 mm; elegir 13 alzadas (18,4 cm, pisada 24,5: cómoda) o quedarse con 14 de 17 (pisada 22,8: no es cómoda); imprimir
  la tabla. A la zanca de 3,734 le faltan ~41 cm para llegar a la viga.
- 🔴 [ ] (v1.185.1) Decidir qué está corrido en la app, el tope o la columna: con 0,99 desde Calle, la columna queda a
  3,37; con 3,32 hasta la columna, el tope queda a 1,04 de Calle. Si las dos medidas de obra son buenas, la que está mal
  es la columna (y seguramente la viga de cierre): ubicar la columna desde el tope a 3,32 y, si la viga también está
  5 cm más cerca de Calle, pasar "Ancho del entrepiso" de 3,00 a 3,05.
- 🔴 [ ] (v1.184.1) **Piso 2: "Tirantes del piso 2" está en "De madera"** (Pisos y entrepiso): por eso la app pone 21
  tirantes de madera de 12,7 cm encima de los hierros y el piso del altillo sube 14,5 cm (madera + placa). Si no llevás
  madera, pasalo a "De hierro (perfil)": el piso terminado baja y la escalera se recalcula (con la regla de comodidad).
- 🔴 [ ] (v1.183.6) Nivelar el piso 2 a 2385 mm hierro a hierro. Con la madera de 12,7 cm y el OSB encima, la escalera
  sube 2,512 m: con 15 alzadas de 16,7 cm (lo más cerca de tus 17) la cómoda pide el pie unos 35 cm más cerca de Calle
  y un larguero más largo; con 14 de 17,9 cm queda el pie donde está (pisadas de 25,8). Elegir en "🪜 Mover el pie".
  Revisar la faja de Calle (horiz:D:2), que estaba a la altura del borde y no se movió.
- 🟡 [ ] (v1.183.1) Escalera: cargar "Tu larguero mide" 3,734 m y decidir: llevar el pie hasta donde llega (cambia la
  pisada) o agregarle el pedazo que falta. Cargar el piso flotante de 8 mm. Revisar que el piso del altillo figure como
  fenólico de 18 mm (en el archivo del 18-12 dice OSB; las dos son 18 mm, la altura no cambia). Si corriste los largueros
  a mano, "Rearmar escalera".
- 🟢 [ ] (v1.183.1) Tope de la escalera: duplicar una pieza, "Tope de escalera (ángulo)", "⤓ Apoyarla encima" del borde
  de Calle y medirlo desde su cara interior o exterior.
- 🟡 [ ] (v1.183) Terreno: tildar "Ya está hecho" en el pozo y agregar la **cámara séptica** (+ Cámara séptica) con su
  ubicación real. Cargar en Compras hechas los ladrillos, mallas y viguetas Plasticor ("Otro, escrito a mano").
- 🟡 [ ] (v1.183) Tope de la escalera: duplicar una pieza del piso → "Tope de escalera (ángulo)" → ubicarlo midiendo
  desde la cara de adentro o de afuera del borde de piso, y elegir su ángulo en Editar → Perfil.
- 🔴 [ ] (v1.182.1) Techo, lado bajo: "＋ Agregar una correa en el borde del alero" y volver a poner correa-techo:0 (la de
  arriba de la pared de Frente; no duplica: va 10 cm arriba de la solera). Los bordes de techo de los costados NO (las
  soleras de Patio´ y Calle ya son el borde). Revisar en obra que las correas estén apoyadas encima de las soleras 80×80
  (en el modelo quedan 1,3 cm más bajas).
- 🔴 [ ] (v1.182) Techo, lado bajo (Frente, con alero de 0,50 m): el panel vuela 1,60 m sin correa. Sacaste
  correa-techo:0 (sobre la pared) y correa-techo:-50 (borde del alero). Volver a poner al menos la del borde del alero
  (Estructura → Techo → "Sacaste a mano … Volver a ponerlas", o agregar una) y confirmar con el fabricante del panel.
- 🟡 [ ] (v1.181.2) Patio´, planta de arriba: simulado con tu archivo del 18-12. Hoy 32 %. Dos columnas al costado
  de la ventana de arriba (de 2,79 a 5,3 m): 40 %. Esas dos columnas + 8 jabalcones cortos en las esquinas de los dos
  vanos de los costados: 76 % (la planta de arriba pasa de k 259 a 996 y ahí manda la de abajo, k 692). Solo jabalcones
  en las 2 esquinas de la pared, sin columnas: 58 %. Falta reforzar también la planta de abajo o atornillar en el valle.
- 🟡 [ ] (v1.181) Firmeza con solo jabalcones cortos: Frente queda 🟢 con "jabalcones en todas las columnas", pero
  Patio´ (32 %) y Calle (38 %) siguen 🔴: su planta de arriba (2,8 a 5,4 m) no tiene dónde trabar. Opciones: una vertical
  o faja nueva arriba que arme esquinas para jabalcones, atornillar los paneles en el valle (v1.167: Patio´ llegaba a
  106 %) o caño más grueso en sus columnas.
- 🟡 [ ] (v1.178) Chapa común + poliuretano: pedir 2 o 3 presupuestos con el mismo espesor (3–5 cm), densidad
  (~35–40 kg/m³) y celda cerrada con retardante de llama; cargarlos como total presupuestado y comparar en Presupuesto →
  Comparar revestimientos contra el panel. Elegir qué va por dentro (fenólico o Durlock).
- 🟡 [ ] (v1.175) Paneles: cargar en Materiales → "Panel Ch - Fo" → "cobra el largo en múltiplos de" = 0,50 (con tu
  archivo del 08-12 el pedido pasa de 150,59 a 158,00 m², +5 %), y su precio con el proveedor elegido para ver el total.
  La tira 1 de Patio´ (0,40) ya no es todo desperdicio: lo que le sobra (0,60) va a la tira 5 de Calle; quedan 0,20.
- 🟡 [ ] (v1.168) Escalera: elegir 2 largueros y "sobre soportes a lo largo". En tu archivo del 08-12 la zanca 1 tiene
  medida real (3,96) y una edición, y agr:13 es un larguero a mano: no se mueven con la escalera. "Rearmar escalera… con 2
  largueros" para que los dos sigan las medidas nuevas.
- 🟡 [ ] (v1.167) Paneles: con tu forma de hoy (cresta, 2,5 por m, sin costura) casi no traban (Calle 46 % → 47 %). En el
  valle: Calle 70 %, Patio´ 106 %. En el valle y con costura: todas 🟢 (optimista). Decidir cómo atornillar y, si se puede,
  pedirle a Arneg el dato de corte de la fijación (N/mm o kN por tornillo) y cargarlo en "Cada tornillo frena".
- 🔴 [ ] (v1.165) Calle, planta de arriba (46 %): no tiene columna en el medio y la ventana va de 1,03 a 4,03 m. Lo que
  dice la app: una vertical en 1,03 m (de piso 2 a la solera) arma un vano de 0 a 1,03 m donde entra una diagonal, y
  arriba de la ventana entran jabalcones cortos. Patio´ (71 %): "Agregar jabalcones…" (2) la deja en 103 %.
- 🟡 [ ] (v1.164.1) Revisar los sostenes editados: `sost:horiz:C:1:1` (Vecino) quedó 1 m corrido hacia adentro y
  `sost:agr:26:1`/`:2` recortados; eran intentos que no se veían. Piezas a mano → Editadas → Deshacer si no van.
- 🟡 [ ] (v1.163) Paredes → "El antepecho de las ventanas se mide desde": elegir **la cara de abajo del borde de piso**
  (así las mediste). Después mirar en el 3D/Planos que las ventanas queden donde están en la obra.
- 🟡 [ ] (v1.163) Piezas a mano → tildar "Verlos en la lista" (plano congelado): `marco-piso2:3` (Frente) y
  `marco-piso2:1` (Vecino) son los bordes del piso 2 que sacaste y reemplazaste por `agr:9` y `agr:8`.
- 🔴 [ ] `C:\Users\LLopez\loft-calculator\.git-token.txt` sigue ahí (1/12): borrarlo y revocar el token `claude-micasa`.
- 🟡 [ ] Revestimiento por capas (v1.102): cargar precios de chapa (por metro = por m²), lana, membrana, listones, tacos
  y fenólico, y la mano de obra por m² de cada sistema; mirar Presupuesto → Comparar revestimientos.
- 🔴 [ ] **Compras repetidas?** Hay 2 compras de 12 caños 80×80 (20/11 y 25/11) y 2 de 12 perfiles C (20/11 y 25/11):
  la app cuenta 24 de cada uno. Si es la misma compra cargada dos veces, borrar una (Obra → Compras hechas). Después
  contar las barras enteras en el lote y compararlas con Obra → Armado → "Enteras en el lote".
- 🔴 [ ] Con el ancho en 4,80 m: corregir las piezas agregadas que quedaron en las medidas viejas (agr:7 y agr:8, a 15 cm
  adentro del Vecino; agr:10 y agr:11, tirantes de 4,41 m) y borrar el antepecho de la ventana nueva del Frente o la faja
  que lo pisa (1,78 m de C repetidos).
- 🔴 [ ] **Recargar la página** (Ctrl+F5) si arriba no dice la última versión: el 24/11 la app todavía mostraba la v1.86
  (los bordes de piso que pasaste a 80×80 seguían en C 80×40).
- 🔴 [ ] Perfil C 80x40x15x1.6: en Materiales tiene **barra de 12 m**; si viene de 6 m, cambiarlo (las piezas de más de
  6 m, como el borde de 7,58 m y las transversales de 7,41 m, pasan a ir empalmadas).
- 🔴 [ ] ALPANEL: cargar el dólar del día en su ficha y el precio **por tira** en US$ del panel (el de antes, $ 68.000,
  era por m² en pesos: hay que reemplazarlo); confirmar el largo de la tira entera (hoy 11,90 m).
- 🔴 [ ] Borrar `C:\Users\LLopez\loft-calculator\.git-token.txt` y revocar el token `claude-micasa` en GitHub
  (Settings → Developer settings).
- 🔴 [ ] Llevar la hoja **"Preguntas para el herrero y el durlero — Loft amueblado"** (Claude Docs, 18/11) y cargar las
  respuestas en la app: es lo que más mueve el total.
- 🔴 [ ] En centrosider.com.ar, **borrar los 7 precios de ejemplo** ("Borrar los de ejemplo" en su ficha) y cargar los
  reales; cargar también los 12 materiales "sin precio" (el aviso del Presupuesto lleva a cada uno).
- 🟡 [ ] Datos: el caño 40x40x1.6 tiene $ 11.111.111.111.111 en centrosider (sale ⚠); Vastek tiene 2 de 30 precios
  (descartarlo si ya no se usa).
- 🟡 [ ] Decidir: en el Frente (A) la faja de 2,40 m queda a 10 cm del borde del entrepiso (2,30 m): ¿se unifican?
- 🟡 [ ] Decidir el empalme de fábrica: sobre apoyo (78 barras) o donde rinda más (77).
- 🟡 [ ] Probar en vivo los links de la nube (crear, guardar con el de editar desde otro navegador, que el de ver no
  guarde) y restringir la API key de Firebase a `pollolopez.github.io` y Firestore.
- 🟢 [ ] La carpeta `C:\Users\LLopez\loft-calculator` es una copia vieja del proyecto (septiembre) con ~100 bundles:
  dejar solo los bundles o moverla, para no confundirla con `C:\Users\LLopez\micasa`.

## 🔨 Validar en obra (herrero, durlero, albañil) — todo va en la hoja de preguntas
- 🔴 [ ] Perfiles de cada parte, ubicación de columnas, separaciones y uniones (red soldada, jerarquía, "medida vista").
- 🔴 [ ] Horizontales de pared: hoy NO se cortan en las aberturas (sobra material). Reglas de vanos: columna dentro del
  vano se corta; jamba a menos de 10 cm de una columna no se agrega.
- 🔴 [ ] Rendimientos de obra civil (`RENDIMIENTOS` en obraCivil.js): ladrillos, secciones, panal del pozo, empalmes.
- 🔴 [ ] v1.80 tapial: ø y profundidad de los pilotines, cuántos tramos encofra a la vez, tirante por m², la mezcla que usa
  (1:2:3…) y los ladrillos por m² del que elijas; el portón: caño del bastidor, montantes cada 1 m, riel y herrajes.
- 🟡 [ ] Excedente de las barras de SU proveedor (1 % de fábrica), disco, retazo y cómo empalma.
- 🟡 [ ] Consumibles (electrodos, autoperforantes, sellador, antióxido) y Durlock (T1, T2, cinta, masilla).
- 🟡 [ ] Escalera: zanca, ángulos de apoyo, espesor del piso 2 (8 cm), columnas; tirantes de madera (2" x 5" / 2" x 6").
- 🟡 [ ] Mesada (fondo al piso, patas del zócalo, travesaños; esquina de la L/U) y tabiques (montantes cortos sobre la
  puerta, dintel, barras de 2,60 m).

## 👀 Para mirar en pantalla (probado con tests, no visto)
- [ ] v1.164: una pieza sumada a otra pared cuenta en la firmeza de las dos (ej. un jabalcón de Frente sumado a Calle
  rigidiza Calle en la cuenta). Usarlo para piezas que de verdad trabajan en las dos (columnas de esquina, bordes).
- [ ] v1.163: con "cara de abajo", tus marcos de ventana (agregados a mano: agr:38, agr:41…) NO se mueven solos; solo el
  vano (huecos de paneles, ventana del 3D). Revisá con "Medidas para la obra" (cara de arriba) que estén a 1,15 m.
- [ ] 🟢 v1.130: si a un jabalcón se le cambia el perfil por uno de otro ancho, el "lado largo" sigue calculado con 80 mm.
- [ ] v1.130: el link ☁ dio "otra versión guardada antes": abrí el link de editar de nuevo (trae la de la nube) o creá uno
  nuevo desde Compartir. Tus cambios están en Mis proyectos.
- [ ] v1.128: la subida automática al link ☁ al volver internet no se probó contra Firebase de verdad (sí el modo sin
  internet). Probalo: guardá sin wifi, prendelo y fijate que diga "Guardado… y en el link ☁".
- [ ] 🔴 Planta alta (6/12, Leandro: "arriba no hay tirantes de madera, el piso es exactamente igual al de abajo"): en tu
  proyecto está cargada como madera cada 0,20 → cambiar en Estructura → Pisos y entrepiso → Planta alta: tirantes de hierro,
  cada 0,60, transversales cada 1,20. Así (C 80x40x1,6 de 3,04 m) da 243 % vacía con uso normal (baja 25 mm, tolera 10) y
  la cama 132 %. Opciones calculadas: doblar en cajón 121 % (no alcanza); C 120x50x15x2 67 %; viga de apoyo en el medio
  37 %, pero esa viga de 4,40 m en 80×80 sola no aguanta (534 MPa): necesita un poste en el medio (y ese poste, un apoyo
  abajo). Validar con un ingeniero antes de cargar el piso.
- [ ] v1.126: tu jabalcón real "mide 1,20": la app da 1,19 al eje y 1,27 de lado largo. Si tus 91 y 77 cm eran al lado
  largo (no al eje), ajustá "alto" y "horizontal" del jabalcón en Paredes. Las diagonales largas siguen de eje a eje.
- [ ] 🔴 v1.125: piso de planta baja: los tirantes C 80x40x1,6 de 4,31 m (cada 0,60) dan 692 % con el uso normal de una
  casa (bajarían ~10 cm). ¿Tienen algo debajo en el medio que la app no tiene? Si no: una viga de 80×80 de lado a lado
  sobre la fila del medio de pilotines (z = 0) los deja al 87 % y resuelve también heladera, copero y lavarropas.
- [ ] v1.125: el pozo se llama "Pozo absorbente" porque en Terreno su nombre está vacío: ponerle "Pozo séptico" ahí.
- [x] v1.123.1: "⚠ asoman" de más: eran 18 tirantes del piso 2 mal medidos por la app (arreglado; queda 1 real).
- [ ] v1.123.1: piso2:20, piso2:60 y piso2:140 quedaron recortados 2,45 cm a mano por ese aviso falso: deshacerlo en
  Piezas a mano si en obra están enteros.
- [x] v1.124: firmeza por planta, jabalcones en uniones de 80×80 y diagonales por planta.
- [x] v1.134: la pieza elegida se ve entera aunque la tapen los paneles; leyenda de perfiles plegable.
- [x] v1.135: jabalcones repetidos (aviso + no se generan), jabalcón en cualquier columna y firmeza con paredes de adentro, sostén sobre mesada, Ctrl+C, columnas que vuelven, barra Varias.
- [x] v1.136: arrastre directo y deslizando sobre el perfil, contramarco a mano, aviso de cambio de nivel de firmeza, limpieza de ventanas borradas.
- [x] v1.137: los sostenes no reciben jabalcones automáticos; en cada columna se tilda/destilda cada jabalcón (también los de la app).
- [x] v1.138: puntas fáciles de agarrar (28 px) y puesta/medida/imán arriba de la tarjeta.
- [x] v1.139: refuerzos y sugerencias respetan 10 cm a las ventanas (caño + contramarco); no cruzan jabalcones.
- [x] v1.140: horizontal en el vano de al lado; subir esta versión al link aunque otro haya guardado.
- [x] v1.141: las diagonales por planta no cruzan fajas ni jabalcones; la sugerencia dice qué planta es la floja.
- [x] v1.142: sugerencia de jabalcones donde entran sin chocar; el imán elige el apoyo según el arrastre (o libre).
- [x] v1.143: botón "Sin gente ni muebles" y capa de personas; ocultas no se eligen al tocar.
- [x] v1.144: fijar jabalcones; jabalcón por 2 puntos de cara a cara; ＋ Jabalcón en la tarjeta de la columna.
- [ ] En tu obra: antes de seguir cargando medidas reales, "📌 Fijarlos como están" (42 jabalcones).
- [x] v1.145: alinear a… y altura de varias.
- [x] v1.146: aberturas, muebles, sanitarios, electrodomésticos, mesadas y tabiques puestos (tarjetas y Obra → Armado).
- [ ] v1.142: en tu obra, "Ver" y "Aplicar" los jabalcones sugeridos del Patio´ (→ 🟡 103 %). Calle sigue floja arriba (54 %): falta decidir caño más grueso.
- [ ] Calle (🔴 46 %): la planta de arriba es la floja (ventana de 3 m). Pensar: caño más grueso en las 2 columnas de arriba, o jabalcones más largos bajo la solera; con paneles atornillados la obra pasa a 🟡 112 %.
- [ ] v1.140: Calle: usar "＋ Igual en el vano de al lado" en la faja de 1,60 m y marcarla puesta. Ojo: la otra mitad mide 2,00 m (queda 11 cm corta de la columna del medio: revisar en obra).
- [ ] v1.139: Patio´ (🔴 35 %): aplicar "Jabalcones cortos en todas las uniones" (→ 🟡 140 %); no hay lugar seguro para diagonales.
- [ ] v1.136: en tu obra: Piezas a mano → "Sacarlas de la lista" (32 de ventanas borradas). Los contramarcos viejos de la app siguen eliminados (a propósito): cargalos con "＋ Contramarco a mano" en cada ventana que ya está puesta (no en las 2 "a futuro").
- [ ] v1.135: en tu obra, revisá "⚠ repetidos" (abajo a la derecha) y sacá los de más. La firmeza "de frente" (34 %) la ayudan jabalcones en las paredes del baño que van de frente a fondo (x constante), no las de z constante.
- [ ] v1.124: en tu obra, "Jabalcones en todas las uniones" deja las 4 paredes 🟢 (29 jabalcones ≈ 35 m de 80×80). Ojo: con
  jabalcones en las dos puntas de una planta de 2,3 m, la columna queda libre solo ~0,5 m y la cuenta da "más de 10 veces":
  es optimista (no cuenta cuánto cede la soldadura ni la viga). Validar con el herrero cuáles poner de verdad.
- [ ] v1.123: en el celular, mirar el 3D con una pieza elegida: la tarjeta tapa la mitad de arriba del 3D (la cámara centra
  la pieza, pero puede quedar debajo de la tarjeta). 🟡 Si molesta: tarjeta plegable o abajo.
- [ ] v1.123: aplicar "Diagonales cortas en todas las columnas" en Frente y ver en el 3D que ninguna choque con un marco.
- [ ] v1.120: comparar el m² de revestimiento con lo que compraste (ahora es más: tapa toda la estructura). ✅ v1.121: se
  elige por pared (zócalo / hasta la solera). ✅ v1.121: el interior lleva sus muecas.
- [ ] v1.121: en tu proyecto, "⚠ asoman" daba 34: probar "Colocar todas entre perfiles" con Ctrl+Z a mano; si la mayoría
  son de un mismo tipo, puede que el plano del panel de pared (6 cm) no sea el de tu obra.
- [ ] v1.119: abrir tu proyecto y mirar "⚠ asoman": si marca piezas que en la obra están bien, el plano del panel de
  pared (6 cm del eje) no coincide con tu obra → hacerlo según el perfil más grueso de cada pared (como el techo).
- [ ] v1.117: sostenes en una faja con una ventana abajo (¿apoyan en el alféizar/dintel o saltan?) y en una pared inclinada.
- 🟡 [ ] v1.117: el id de un sostén es "sost:faja:n": si cambiás la cantidad, el avance de los sostenes se reubica por lugar
  (reubicarAvance), pero conviene probarlo en obra.
- 🟡 [ ] v1.111: editar (recortar/mover) un PEDAZO de una agregada cortada no se aplica (las ediciones van antes del corte);
  hoy hay que editar con la agregada sin cortar. La medida "a X m" del cruce en la pieza que la atraviesa se mide desde su
  tramo, no desde la pieza entera.
- [ ] v1.110: "Cómo termina cada punta" en el celular (el dibujo y las tres opciones) y en una pieza del techo o del piso.
- 🟡 [ ] v1.110: el dibujo del encuentro es siempre "acostado"; en una columna contra el borde de piso se lee girado. Ver si
  conviene dibujarlo vertical para las piezas paradas.
- 🟡 [ ] v1.86: marcas de empalme en el 3D (naranja/celeste) y una pieza con cubrejunta que sí se corta (sale en el
  presupuesto). Precio de cubrejunta y chapa de unión: de ejemplo.
- 🟡 [ ] v1.83: tocar una pieza en el 3D y marcar "Instalada" (la prueba automática no logró tocar una pieza; la lista de
  Obra → Armado sí se probó). Revisar con el 🏗 Avance que se vea en verde.
- 🟡 [ ] v1.82: cargar el **ancho total** del panel (ALPANEL: 1000 mm con 50 de encastre) para que se vea el encastre en
  verde; mover un recorte desde la hoja de corte y mirarlo en "Solo paneles".
- 🟡 [ ] v1.80: cargar el tapial (lados, ladrillo, portón en su lugar) y mirar el 3D y el plano de implantación.
- 🟡 [ ] v1.79: cargar los 2 albañiles del Tapial y los ladrillos con precio de cada corralón; elegir uno y ver que el
  precio de la obra y el seguimiento cambian (probado con tu archivo en el Pozo absorbente).
- 🟡 [ ] El sol con "Ver adentro" entra solo por las aberturas; personas sentadas y acostadas; puertas de tabiques que
  se abren al pasar; bisagra y riel del lado elegido.
- 🟡 [ ] Con "al ras", el OSB apoya parejo; con tirantes apoyados, subir también el OSB del 3D.
- 🟡 [ ] Baño de tu proyecto: si las personas siguen sin poder entrar, mirar el aviso "puerta tapada".
- 🟢 [ ] La leyenda "Por perfil" sigue listando los montantes PGC con "Ver estructura de hierro" prendido.

## Presupuesto, precios y compras
- 🟡 [ ] Empalmes: contar la unión (soldadura o cubrejunta) y mostrar cuántos hay; opcional, renglón de refuerzos.
- 🟡 [ ] Desperdicio que no se arregla compartiendo (columnas de ~4,70 m en barras de 6 m): sugerir largo de barra o
  usar los sobrantes en otro perfil compatible; retazos del taller y de otras obras.
- 🟡 [ ] Instalaciones: precios de ejemplo solo en caños y cables; precios por proveedor (hoy una lista propia).
- 🟢 [ ] PDF del presupuesto con número y "válido por N días"; hoja de corte imprimible aparte; PDF propio sin el navegador.
- 🟢 [ ] Largos de la madera configurables (hoy 3,05 / 3,66 / 4,27 / 4,88 m); separación de tirantes según la luz.
- 🟢 [ ] Una compra de hierro de un perfil que no está en la lista va como ticket; los accesorios generales no son de
  ninguna parte de la obra.
- 🟢 [ ] Flete por viaje (cada N barras o kg); proveedores compartidos entre proyectos; comparar "lo más barato" y el
  plan cuando dan igual (sobra una fila).
- 🟢 [ ] Bulonería, soldadura, pintura final, babetas y zinguería (hoy no se calculan).

## Estructura, cortes y planos
- 🟡 [ ] Escalera que atraviesa el entrepiso: el hueco con su marco en la estructura del piso 2 y dibujado en el 3D y el
  plano (el OSB ya lo descuenta, v1.76); que llegue a un borde lateral; baranda (escalera y borde del entrepiso);
  escalones compensados.
- 🟡 [ ] Perfil por pared de columnas y horizontales; patrón "cada N columnas, una de otro perfil"; acortar horizontales
  "desde / hasta" de la esquina; pegar una abertura en OTRA pared; "aplicar a todas las paredes".
- 🟡 [ ] Comparar perfiles (100x100 contra 80x80) y el techo; escenarios completos guardados.
- 🟢 [ ] Planos: escalera, pilotines y zapatas, mesadas y tabiques en la planta; cotas de interiores; escalonar cotas
  juntas; interiores en la hoja "Plantas" del Excel; DXF para CAD.
- 🟢 [ ] Riostras cortadas contra columnas (inglete); columnas del entrepiso contra las de pared; varias filas del medio
  en el entrepiso; columnas del borde libre por borde.
- 🟢 [ ] El 3D dibuja todo con el grosor de la lista; peso con tablas del fabricante; pieza editada con otro perfil
  dibujada con ese perfil.
- 🟢 [ ] Piezas eliminadas o editadas se reconocen por su posición: si una medida las mueve, el cambio deja de aplicarse.

## Paneles y revestimientos
- 🟡 [ ] Placas fijas (OSB, durlock): despiece de cada placa y aprovechar recortes.
- 🟡 [ ] Paneles por caras (chapa/chapa, chapa/madera, SIP), cielorraso (revestimiento interior del techo), precio por
  metro lineal para chapas a medida; colores por capa o por material.
- 🟢 [ ] Tocar un panel del techo en el 3D (hoy solo las paredes).

## Interiores (mesadas, tabiques, muebles)
- 🟢 [ ] Mesada: bacha bajo mesada o apoyada; anafe y horno empotrados como huecos.
- 🟢 [ ] Tabiques: unirlos en L; cerramiento de ducha de vidrio; puertas de abrir dibujadas entreabiertas con su barrido.
- 🟢 [ ] Mover y girar mesadas y tabiques desde el 3D; elegirlos por sus placas; frenar la escalera en la pared al moverla.
- 🟢 [ ] Muebles: foto del frente; muebles en el plano; apoyar un electrodoméstico chico sobre una mesada; más equipos
  (microondas, lavavajillas, termotanque, estufa); puertas de muebles que se abren.

## Instalaciones, equipos, terreno y sol
- 🟡 [ ] Tes y derivaciones (hoy cada tramo es punto a punto); cálculo de la correa que aguanta el solar.
- 🟡 [ ] Probar el terreno con un lote real (medidas, orientación, retiros de Mercedes).
- 🟢 [ ] Mover puntos de instalación desde el 3D; pendiente de los desagües; ambientes con nombre (para los aires).
- 🟢 [ ] Lugar del sol editable (hoy Mercedes); sombras en el PDF; vereda municipal y ochava.

## 3D y personas
- 🟡 [ ] Barra del 3D: agrupar en menús (fue creciendo); textos de ayuda largos → uno corto y un "?".
- 🟡 [ ] Seleccionar en el 3D con el dedo (margen de toque más grande o lista de piezas por pared); varias piezas a la vez.
- 🟢 [ ] Personas: subir y bajar la escalera, salir al terreno, esquivarse y darse paso en una puerta, usar sillas;
  que el perro siga a alguien.
- 🟢 [ ] Elegir qué vistas por partes van al PDF; ocultar los carteles en las vistas fijas; texturas en el modo realista;
  guardar las medidas fijadas en el proyecto; "perfiles de exportación" con nombre (Panelero, Herrero, Cliente).

## Obra, seguimiento y finanzas
- 🟡 [ ] Armado: al editar a mano la punta de una pieza que toca otra (columna con la solera), las uniones la vuelven a
  estirar; la **medida real** sí se respeta (va al final). Ver si "Acortar/alargar" también debería ir después de las uniones.
- 🟢 [ ] Armado: fecha en que se puso cada pieza; marcar desde la hoja de corte ("cortada"); fotos.
- 🟢 [ ] Cruces: el tipo de unión en el plano de la pared; empalmes con más de una unión (cruce por cruce: hecho en la v1.88)
- 🟡 [ ] Piezas agregadas: que sigan a su pared cuando cambia el largo, el ancho o el alto (hoy tienen coordenadas
  fijas y quedan corridas); y avisar cuando una pieza pisa a otra (mismo eje, mismo lugar).
- 🟢 [ ] Paneles en B y D (pendiente): reusar el corte en diagonal (una tira dada vuelta 180° usa la diagonal de la
  otra). Choca con el encastre (queda del lado equivocado); ahorra ≈ 10 cm de tira por par. Decidir con ALPANEL si se puede.
- 🟡 [ ] Cruces "debajo": la pieza que se corre de altura se mueve entera; si en otros cruces seguía al ras, ahí deja de tocar (mirar en el 3D y avisar en la fila)
  (hoy se mueve la primera).
- 🟢 [ ] Crédito con interés y sistema francés (hoy cuotas fijas); revoque e hidrófugo de la cámara; mano de obra del
  tapial por m²; medidas propias del tapial y el pozo; precios de mano de obra por contratista.
- 🟢 [ ] Comprobantes (foto o PDF del recibo): necesita dónde guardarlos (Firebase Storage o Django).

## Pantalla (UX / UI)
- 🟡 [ ] En el celular las sub-pestañas ocupan 2 o 3 renglones: nombres más cortos o un renglón deslizable.
- 🟡 [ ] Modo claro para usar a pleno sol; largo de barra y precios siempre en m y $ aunque la unidad sea cm/mm.
- 🟢 [ ] Pestañas cortadas en el celular ("Estruc…", "$ 90…"); nombre del proyecto cortado; el aviso verde de "archivo
  abierto" queda fijo hasta cerrarlo; el mismo estilo de botón para la misma acción; tooltips en campos poco obvios.

## Código, rendimiento y pruebas
- 🟡 [ ] Lint de hooks · partir `App.jsx` (ver "Lo que sigue"); partir `LoftCanvas.jsx` (2.500 líneas) por tema.
- 🟡 [ ] El panel entero se vuelve a dibujar en cada cambio (12.300 elementos): `memo` en los paneles pesados (con
  `cambiar` estable) y montar las hojas del PDF solo al imprimir.
- 🟡 [ ] Guardar en el repo (`e2e/`) los flujos de Playwright que se usan para probar y correrlos antes de cada deploy.
- 🟡 [ ] Respaldo: avisar si hace más de N días que el proyecto no se guarda en archivo o en la nube.
- 🟢 [ ] Un JS de 1,5 MB (420 KB comprimido): cargar Three.js y los planos aparte; geometrías compartidas en el 3D.
- 🟢 [ ] `pesos()` copiado en 16 archivos: un `formato.js` común; tests de componentes (testing-library).

## Seguridad
- 🟢 [ ] Limitar el tamaño al descomprimir un link (uno armado a propósito podría colgar la pestaña).
- 🟢 [ ] Historial de versiones del link de la nube (para volver atrás).

## Grada y montaje industrial (proyectos aparte)
- 🟢 [ ] Grada: baranda trasera y lateral, peso por módulo, planchuelas de unión, pasillo entre filas, riostras de
  adelante hacia atrás; validar perfiles y carga por pórtico.
- 🟢 [ ] Montaje: cinta transportadora, cilindro/cono/tolva de chapa, chapa por espesor, anclajes y bridas, giro libre,
  croquis en la tablet.

## A futuro (con servidor: Construcción Modular / Django)
- 🟢 [ ] Cuentas por herrero, catálogo compartido, varias obras y comprobantes; migrar el motor a Django (los tests
  sirven de especificación) y escribir el ADR "seguimiento en Pollo Calculator, Django cuando crezca".
- 🟢 [ ] Usuarios con login y módulos por usuario (Grada, Montaje y Nube como módulos); IA que lea la foto de un croquis.
