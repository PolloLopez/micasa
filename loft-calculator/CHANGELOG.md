# Changelog

## [1.223.0] - 2026-12-26
### Agregado
- **"🤝 Lo pagó otro por mí (y se lo debo)"** (Leandro: los fenólicos de los dos pisos los pagó su papá; "no encontré
  cómo cargar"). Arriba de "Materiales por proveedor", en Finanzas, una frase: "Lo pagó [Papá] $ … el día … a
  [proveedor] por […]". Si la persona o el rubro del proveedor no existen, se crean (sin duplicar: "papa" = "Papá").
  El pago suma a lo pagado de ese proveedor y queda como deuda con esa persona en Acreedores. Antes eran cuatro pasos en
  tres lugares, y el "¿quién lo pagó?" ni aparecía hasta crear el acreedor.
## [1.222.0] - 2026-12-26
### Cambiado
- **Los materiales pasan a 💰 Finanzas** (Leandro: "en avance y contratistas tengo materiales comprados… conviene
  moverlos a finanzas"). Avance y contratistas queda con los trabajos (la gente); Finanzas arranca con "Materiales por
  proveedor": cada proveedor con lo contratado, lo pagado (sus compras de Obra → Compras) y lo que falta. Un proveedor no
  tiene "% hecho" ni fechas de contrato o de fin: dice "Pagado" o "Falta pagar $ …". Los totales de cada lado son los de
  sus rubros (los trabajos sin las compras; los materiales con todas): entre los dos, lo mismo que antes.
## [1.221.0] - 2026-12-26
### Corregido
- **Por la puerta del Frente no entraba el sol** (Leandro: "por las aberturas no ingresa sol"): el panel de la pared se
  dibujaba entero, sin el hueco de la puerta. Al armar los pedazos del panel, las puntas de cada hueco se redondean a
  5 decimales y la tolerancia era de 0,000001 m: con el panel corrido 0,040125 m (su espesor), la punta 4,310125 quedaba
  en 4,31013 y la puerta se salía de su propio tramo. Tolerancia nueva: 0,1 mm. Puede pasar con cualquier abertura
  según dónde caigan sus puntas; ahora entra el sol por todas.
### Para las pruebas
- `window.__rigidez()` (firmeza y refuerzos que traban, huecos de cada pared), `window.__faltaPoner()` (el hierro sin marcar
  como puesto) y `window.__queTapaElSol(puntos)` (qué pieza tapa el sol desde cada punto).
## [1.220.0] - 2026-12-26
### Agregado
- **Verificar medidas: distancias a columnas y bordes de piso** (Leandro: "con las distancias también a las columnas y
  bordes de piso"): cada vertical de una pared dice cuánto libre tiene hasta la columna de cada lado (cara a cara) y
  cada pieza cuánto está sobre el borde de piso (el del piso 2 en la planta alta).
- **Correas del techo desde la pared alta** (Leandro: "a la pared más alta, ahí empieza la primera, y luego las
  distancias de las otras; la última está en la parte más baja de las vigas"): numeradas desde Vecino (1ª, 2ª…), incluidos
  los bordes de techo del Frente y del alero. La 1ª se mide desde la cara de afuera de Vecino; las otras, desde la
  anterior (borde a borde, sobre la viga). Al cargar el archivo, cada correa se corre a lo medido sobre las vigas, y las
  que siguen la acompañan.
- Lo que sale al alero se dice "en el alero, 0,50 m afuera del Frente" (no "a -0,50 m").
## [1.219.0] - 2026-12-26
### Agregado
- **De costado / parado también en los C verticales** (Leandro: "en el Sostén vertical de Perfil C no puedo cambiar de
  costado - parado"): sostenes, columnas y jambas de Perfil C. Parado (como venía): 4 cm a lo ancho de la pared y 8 de
  fondo. De costado: la cara lisa hacia la chapa, 8 cm a lo ancho y 4 de fondo. Las cuentas (cara a cara, sostenes,
  apoyos) usan la medida elegida.
### Corregido
- Las piezas agregadas a mano en Patio y Calle se dibujaban con el fondo cruzado (8 cm a lo largo de la pared en vez de
  hacia adentro): ahora toman la orientación de su pared.
## [1.218.0] - 2026-12-26
### Corregido
- **"Corridas de su medida" en el techo** (Leandro: "entiendo que es un error de la app"): una pieza corrida a mano que
  está verificada en obra y sigue donde la verificaste ya no se avisa: lo corrido es lo de la obra. Con tu archivo del
  26/12: de 11 a 1 (el travesaño del tragaluz de Calle, que se corrió 4 cm desde que lo verificaste).
## [1.217.0] - 2026-12-26
### Corregido
- **Chapa simple, no sándwich** (Leandro: "mis paneles no son sándwich, todo el revestimiento es ch - ch"; "todavía no
  fueron colocadas las chapas"): en Paneles atornillados, "Qué se atornilla" elige entre chapa simple (de fábrica) y panel
  sándwich. En una chapa simple, en el VALLE la chapa apoya plana en la faja (el tornillo trabaja apretado) y en la CRESTA
  le queda la cresta hueca en el aire (se dobla). Se saca el espesor de espuma, que era de los sándwich.
  Con tu archivo: terminada con chapas en la cresta 33 % (50 mm); en el valle 95 % (17 mm; el límite es 16).
## [1.216.0] - 2026-12-26
### Corregido
- **La columna 1.9a (Frente y Calle) "no se podía soldar"**: termina contra la cara de abajo de la solera de Calle, que
  va inclinada siguiendo el techo, y está soldada ahí. La regla "al ras de una cara" ahora mira también las piezas poco
  inclinadas y las dos caras (al costado o por encima). Con tu archivo del 26/12: 0 sin soldar.
- **Firmeza con los paneles, en términos reales** (Leandro: "es imposible que con esta estructura y las chapas
  atornilladas cada 1,15 m siga siendo 24 % de firme"): el panel sándwich apoya su chapa de adentro, plana, sobre cada
  perfil; el tornillo trabaja apretado (unos 2000 N/mm), no doblado en el aire como en una chapa simple (unos 50 N/mm).
  Con tus 4 tornillos por metro en cada perfil: la obra terminada con paneles pasa de 26 % a 95 % (17 mm con viento
  fuerte; el límite es 16). Nueva casilla "Panel sándwich" en Paneles atornillados (para chapa simple, se destilda).
- **El indicador de arriba cuenta los paneles** si las paredes los llevan (el detalle "Hoy / Terminada / con paneles"
  sigue en el panel).
## [1.215.0] - 2026-12-25
### Cambiado
- **El cajón de 2 C se compra con tu Perfil C** (Leandro: "no hay un proveedor para poner el precio del cajón"; "la
  cuenta es por todos los perfiles C de la construcción"): cada pieza en cajón son dos barras del C de la lista con sus
  mismas medidas (C 80x40x15x1.6). Se cortan, se cuentan y se cotizan junto con los demás C, con sus barras de 12 m, su
  precio y sus proveedores. Con tu archivo: el renglón aparte "6 barras de 5 m de Cajón" desaparece y el Perfil C pasa
  de 19 a 22 barras de 12 m. El renglón dice "· en cajón de 2 C".
## [1.214.0] - 2026-12-25
### Agregado
- **La app de verificación, en la web** (Leandro: "no tengo espacio en el teléfono y prefiero que sea web"): la misma
  mini app funciona como página privada de claude.ai. Cada medida se guarda en la base de la página (no en el
  teléfono), así que queda aunque cierres y se ve igual desde la compu. "📤 Guardar el archivo de medidas" lo baja
  con la descarga de claude.ai. Bajada como archivo sigue andando como antes.
- **El cajón de 2 C suma dos perfiles C** en la leyenda de perfiles: "3 piezas · 15 m = 6 perfiles C · 30 m de C"
  (la compra y los cortes ya contaban las dos barras).
## [1.213.0] - 2026-12-25
### Agregado
- **📐 en cada renglón de la app del celular** (Leandro: "al tocar 1.7b, que me muestre ese plano y el perfil
  resaltado, y se cierre esa ventana"): abre el plano de esa pared (mirándola desde afuera) o del techo/piso (en
  planta), con todos sus perfiles y el elegido en rojo con su código. Se cierra con ✕ o tocando afuera.
- **De costado / parado para cualquier perfil C acostado** (Leandro: "¿puedo seleccionar varios perfiles C y poner Va
  de costado? Siempre la cara lisa va para arriba"): con una pieza elegida, "▭ De costado ✓ / ▯ Parado ✓" la cambia;
  con varias, "▭ De costado (N)" y "▯ Parados". De costado = cara lisa arriba, 4 cm de alto y 8 de ancho. Las fajas
  siguen de costado sin tocar nada.
### Cambiado
- **Las diagonales se miden por el lado más largo** (Leandro: "las diagonales siempre las voy a medir desde el lado más
  largo"): en la app del celular y en "Cargar a mano" se pide y se muestra el lado largo; la app lo pasa al eje sola.
## [1.212.0] - 2026-12-25
### Corregido
- **La chapa en centímetros no se cargaba** (Leandro guardó "475"): la mini app y "📥 Cargar el archivo de medidas"
  aceptan metros (4,75), centímetros (475) o milímetros (4750) y lo pasan a metros. Su archivo ya guardado ahora carga
  las 4 chapas.
- **Las columnas de las esquinas (1.7a, 1.8a, 1.9a, 1.10a) "no llegaban" al borde de techo**: terminan al ras de la
  cara de arriba de la solera que va entre ellas y están soldadas ahí; lo de arriba apoya en las vigas. Ya no salen
  como sin soldar.
### Cambiado
- **Las fajas de Perfil C van de costado** (Leandro: "ocupan 4 cm de alto y los 8 cm de ancho. En todos"): se dibujan y
  se cuentan con 4 cm de alto y 8 cm hacia adentro de la pared (antes al revés).
### Agregado
- **"🔥 Pegar las N que no llegan por poco"** en la lista de puntas sin soldar: pega juntas las que les faltan hasta
  3 cm (los sostenes recortados con la cuenta vieja de 8 cm), un solo Ctrl+Z.
- **Pago a un contratista como frase**: "Pagué $ … el día … a … por … en …", y arriba lo que ya le cargaste (fechas,
  montos y total) para no cargar dos veces.
## [1.211.0] - 2026-12-25
### Agregado
- **App para verificar las medidas en la obra** (Leandro: "decímelas enumeradas, ej. 1.5b pared Frente planta baja…
  si lo completo desde el teléfono y vas por orden de paneles y alturas sería más fácil"; "sería una app de verificación
  de medidas sobre la estructura ya implementada"). En Obra → Armado → "📏 Verificar medidas en la obra":
  "📱 App para verificar en la obra" baja un solo archivo HTML que se abre en el celular, sin internet. Trae TODOS los
  perfiles (columnas, soleras, fajas, jambas, jabalcones, sostenes, pisos, vigas y correas), con su código (1.5b),
  ordenados pared por pared (Frente, Patio, Vecino, Calle), planta baja → de piso a techo → planta alta, y de abajo hacia
  arriba. Cada renglón dice dónde está ("a 1,64 m de la esquina de Patio · de 1,20 a 2,33 m de alto", "cara de arriba
  a 1,23 m de alto · de esquina a esquina", "pie … → cabeza …"). Se carga el largo medido o se toca "✓ igual"; en el
  techo, la altura de cada punta; arriba, la chapa de cada pared. Lo escrito queda guardado en el celular aunque se
  cierre. "📤 Guardar el archivo de medidas" lo comparte (WhatsApp, Drive, mail) como `micasa-medidas-AAAA-MM-DD.json`.
- **"📥 Cargar el archivo de medidas"**: en la app de la compu se elige ese archivo y se aplica todo de una vez (medida
  real, ✓ verificada, puntas del techo, chapa), con un resumen. Ctrl+Z lo deshace entero.
## [1.210.0] - 2026-12-25
### Agregado
- **Medidas que faltan: hoja para la obra y carga fácil** (Leandro: "decime cómo puedo llevarme todas las medidas que me
  faltan y cargarlas de forma sencilla"). En Obra → Armado, arriba de todo: "⬇ Hoja para la obra" baja un archivo que
  se abre en el celular o se imprime, todo numerado. Tiene la chapa de cada pared, la cara de arriba de cada pieza del
  techo en sus dos puntas (desde abajo del borde de piso, como la chapa) y las piezas puestas sin medida ✓. "✍ Cargar
  lo que mediste" muestra la misma lista con los mismos números y cada medida se guarda al escribirla. En el techo, cada
  punta sube o baja sola. Con tu archivo: 64 renglones.
- **Las que llegan a una pieza la siguen cuando la movés** (Leandro: "le doy la verdadera distancia al tirante del
  entrepiso y no se acomodan las transversales"). Al mover una pieza (Editar, Ubicarla desde un perfil, arrastrarla, la
  altura), las que llegan con una punta a ella corren esa punta: se alargan o se acortan (y su medida real, si tenían).
  Con tu archivo: corrés el tirante 5 cm hacia Vecino y la transversal de 3,21 m pasa a 3,26 m.
### Arreglado
- "Colocar entre perfiles" sumaba dos avisos de la misma pieza hacia el mismo lado (una correa arriba de la chapa de
  Patio y de la de Calle bajaba 8,8 + 8,8 cm). Ahora alcanza con el mayor.
- El indicador cuenta piezas fuera de la chapa, no avisos (una correa sobre dos chapas es una).

## [1.209.0] - 2026-12-25
### Agregado
- **Eliminar varias de una vez** (Leandro: "cuando selecciono varias piezas no me permite eliminarlas"). En Varias:
  "🗑 Eliminar las N" (se toca dos veces para confirmar). Las agregadas se borran, las de la app van a "eliminadas" y los
  sostenes quedan uno menos en su faja. Todo en un solo Ctrl+Z.
- **"⤓ Apoyar cada punta"** (Leandro: "la solera de Calle no la puedo apoyar como corresponde en sus dos columnas"):
  una pieza inclinada (solera de los costados, viga) apoya cada punta en lo que tiene debajo de esa mitad, la columna de
  su esquina. Queda con la caída que le dan sus apoyos. También en Varias ("⤓ Cada punta"). Con tu archivo: la
  solera de Calle baja 4,5 cm en la punta de Vecino (estaba en el aire sobre su columna) y la de Patio ya apoya (0,5 cm).
### Arreglado
- Subir o bajar dos puntas seguidas pisaba la primera (la segunda partía de los datos viejos): ahora va todo en un paso.

## [1.208.0] - 2026-12-25 — Etapa 1 de 3
### Agregado
- **Puesta, "no recuerdo el día"** (Leandro: "las vigas ya están todas instaladas, pero no tengo fechas"). En la pieza,
  al lado del día, la casilla "no recuerdo". En Varias, "✓ Puestas (no recuerdo el día)". En el Armado, "No recuerdo el
  día" para las puestas sin día. Esas piezas ya no aparecen en "puestas sin día".
- **Siempre a la vista si te salís de las medidas o queda algo sin soldar**: en el indicador de arriba ahora están
  "🔥 N sin soldar", "📐 N corridas" y "⚠ N fuera de la chapa" (tocás y las ves en el 3D), o "✓ en medida" si no hay nada.
  Con la chapa medida (Paredes → "Lo que cubre la chapa"), avisa las piezas que quedan arriba o abajo de la chapa.
- **Medidas de una pieza inclinada, una por punta** (Leandro: "en vigas de techo las medidas son 510 y 475, no me deja
  ingresarlas"). "Punta baja" y "Punta alta": cada una sube o baja solo esa punta (cambia la inclinación). Se puede medir
  hasta la cara de arriba de la pieza o "hasta arriba de la correa que va encima". Lo del techo se mide desde la planta
  baja. Probado con la viga 370: desde abajo del borde hasta arriba de la correa quedó en 4,75 y 5,10 m.
- **"⤓ Apoyar sobre…"**: elegís en el 3D sobre qué pieza se apoya (y se suelda), aunque la app no la tome como apoyo.
  Sube o baja entera (respeta la inclinación). En Varias: "⤓ Sobre la que toque…".
- **"⎸ A plomo con…"**: la elegida (o las de Varias) se corre de costado al plano de la pieza que tocás.

## [1.207.0] - 2026-12-25
### Arreglado
- **Sostenes de una faja de la planta alta que bajaban hasta la planta baja** (Leandro: "al agregarle sostenes verticales
  debajo me los agregás desde planta baja cuando están en el panel de la planta alta"). La faja de abajo (agr:16~2) está
  verificada con su medida real (4,31 m), pero la app buscaba la de abajo antes de aplicarle esa medida: la veía corta
  (1,42 m) y el sostén de agr:26 bajaba hasta la faja de 1,62 m (2,56 m de largo). Ahora la busca con la medida real: va de
  3,48 a 4,21 m (0,72 m). Y un sostén de la planta alta nunca cruza el entrepiso: si abajo solo hay planta baja, no se
  pone y avisa por qué. Los demás sostenes quedan donde estaban.
### Auditoría
- Chapa ch-ch contra la estructura con tus medidas de las 4 paredes: en PENDIENTES (sin arreglar).

## [1.206.0] - 2026-12-25
### Agregado
- **Una pieza también del techo** (Leandro: "la solera también es borde de techo: debería poder seleccionarlas como del
  panel techo, además de las paredes"). En el panel de la pieza ("Pared: … Cambiar…") y en "Varias" hay
  "＋ Techo (también es del techo)" y "− Techo". Queda en su pared Y en el techo (se guarda en `paredesAMano`).
### Arreglado
- **Las vigas de techo no se apoyaban sobre la solera superior ni sobre el borde de techo** ("⤓ Apoyar sobre lo de
  abajo"). Una viga dibujada un poco metida en la solera no la tomaba como apoyo (miraba solo que el eje estuviera más
  abajo), y a veces tomaba una correa, que va encima. Ahora el techo tiene un orden de apilado: columnas → solera / borde
  de techo → vigas → correas. Con tu obra, la viga 370 ahora se apoya en la solera del Frente y en los dos bordes de techo
  (sube 11,8 cm), y las vigas agregadas ya no se apoyan sobre una correa.

## [1.205.0] - 2026-12-23
### Arreglado
- **Al cambiar una medida aparecían jabalcones y diagonales que habías sacado** (Leandro: "cambié medidas y aparecieron
  diagonales que no existían; es muy molesto, está MAL"). Los que arma la app se llaman por su lugar (ej. a 2,81 m de
  alto): al cambiar una altura cambiaba el nombre y los sacados o editados volvían como nuevos. Ahora, antes de aplicar
  una medida que corre la estructura (alturas, pendiente, largo, ancho, elevación, separaciones, techo apilado), se fijan
  como están (como "📌 Fijarlos como están") y avisa cuántos. Con tu obra: 40 fijados, 0 nuevos.

## [1.204.0] - 2026-12-23
### Agregado
- **"Lo que cubre la chapa, medido"** en cada pared (Leandro: "tengo el dato certero: adelante necesito cubrir 4,75 m,
  desde arriba de la correa de techo hasta abajo del borde de piso"). Si se carga, manda esa medida para las tiras de esa
  pared; el desglose dice "medido en obra" y cuánto darían las piezas del 3D. En una pared inclinada, una por punta.
- **Techo apilado: hasta dónde llega la medida, en cada lado** (Frente y Vecino por separado) y una opción más: "hasta
  la cara de arriba de la correa" (lo que cubre la chapa).
### Cambiado
- Al cambiar las alturas del techo apilado, quedan quietas **las piezas puestas o verificadas en obra**; las otras que
  corriste a mano siguen a Estructura. Antes quedaban quietas todas, y un borde corrido y nunca medido subía la chapa.

## [1.203.0] - 2026-12-23
Los 🟡 y 🟢 de la auditoría del 22/12.
### Agregado
- **Juntar dos rubros repetidos** (punto 8): en cada rubro de Obra → Avance y contratistas, "Es el mismo trabajo que
  — juntarlo con… —". Pasan los pagos, el renglón del presupuesto y las partes de la obra; el cierre que se pagaba en
  el que se va pasa al otro.
- **🕘 Qué cambió** (punto 14), al lado de ↶ ↷: lo que cambió en cada paso desde que abriste el proyecto (ej. "Paredes ·
  C · Se monta: de izquierda a derecha → de derecha a izquierda").
- **Pruebas en el navegador en el repo** (punto 13): `tests/e2e/` con una copia de la obra sin plata ni datos
  personales; `npm run e2e` (ver tests/e2e/LEEME.md).
### Cambiado
- **Un solo "desde dónde medís"** (punto 9): la cara del borde de piso que elegís en "Medidas para la obra" es la misma
  en Techo → Techo apilado (y se elige en los dos lugares).
- **"＋ Perfil nuevo" es un solo formulario** (punto 10) en las piezas elegidas, Pieza nueva y la fila "Caño:".
- **La fila "Caño:" se ve también con el panel de la pieza compacto** (punto 11).
- **"Apoyar" con el mismo nombre en los dos lugares** (punto 7): "Apoyada encima" en Cómo termina (queda así aunque
  cambies medidas) y "⤓ Apoyar sobre lo de abajo" (la corre una sola vez); cada uno dice la diferencia.
- **Los números fijos de las herramientas, con nombre, en `motor/reglasDeObra.js`** (punto 15).
- **El historial de deshacer en su hook** (`hooks/useHistorial.js`, punto 12: primer tema que sale de App.jsx).

## [1.202.0] - 2026-12-23
### Arreglado
- **Las placas de los pisos se calculan con los tirantes reales** (auditoría del 22/12, punto 5): los de la app que
  quedan y los agregados a mano. Antes, con los de la app aunque los hubieras sacado. Si quedan más de 80 cm entre dos
  tirantes, avisa: casi siempre son tirantes que están en la obra pero sacados en la app. En tu archivo: el entrepiso
  tiene 1,80 m sin tirantes (los de cada 60 cm están sacados en la app, aunque los marcaste puestos el 17/12).
- **Los dos paneles de la escalera daban escalones distintos** (punto 4): "Armar la escalera" tenía la altura escrita a
  mano (2,45 m) y "como está en obra" usa la de piso terminado a piso terminado (2,34 m). Ahora avisa y con "Usar 2,34 m
  en los dos" quedan iguales (14 alzadas de 16,7 cm en los dos).

## [1.201.0] - 2026-12-23
### Arreglado
- **Lo pagado de un revestimiento no contaba en lo pagado de la obra** (auditoría del 22/12, punto 3). En "Lo que ya
  compraste" aparece "Anotarlo en Compras hechas" (con el proveedor): crea la compra en Obra → Compras hechas y desde ahí
  cuenta. Con tu chapa ($ 3.417.475), lo pagado de la obra pasa de $ 8,8 M a $ 12,3 M. Si después cambiás el monto, avisa.

## [1.200.0] - 2026-12-23
### Agregado
- **📏 Medidas que no cierran** (auditoría del 22/12, punto 1: "lo medido en obra y el 3D no coinciden, y la app no
  avisa"). En Estructura → Planta y altura: las piezas marcadas "medida ✓" que se corrieron desde que las verificaste, y
  las soleras, bordes, vigas y correas del techo corridas a mano para arriba o abajo (no siguen Estructura). Cada una con
  cuánto, "Ver" y "Volver a donde la verificaste" o "Llevarla a la altura de Estructura".
- **De dónde sale el alto de la chapa de cada pared** (punto 6). En Paredes, debajo de "El revestimiento exterior":
  estructura (eje a eje) + lo que baja + lo que sube por una pieza (y cuál, si la corriste a mano) + lo que sube hasta la
  chapa del techo, en cada punta si la pared es inclinada. Con tu archivo: Vecino 5,18 = 4,97 + 7,5 (una columna que
  corriste) + 6,4 (la viga de techo que corriste) + 7,6 hasta la chapa del techo.

## [1.199.1] - 2026-12-23
### Documentación
- PENDIENTES: auditoría de lo hecho el 22/12 (v1.188 a v1.199), 16 puntos en 🔴🟡🟢, sin arreglar.

## [1.199.0] - 2026-12-22
### Cambiado
- **Esquinas dichas como en obra** (Leandro, con la foto de una esquina: "debo poder seleccionar cuál va encima de cuál
  y cuál va al costado"): entre una pieza acostada y una parada, las opciones de cada punta dicen "Encima de la
  columna", "Al costado de la columna", "Debajo de la solera (la solera va encima)" o, abajo, "Encima del borde de piso".
- **Medidas para la obra en piezas inclinadas** (Leandro: "a una viga le pongo antepecho y en el frente queda a distinta
  medida que en Vecino"): una viga de techo o una solera de costado muestra la altura en sus dos puntas y se escribe la
  de la punta que medís. Antes se tomaba siempre la misma punta (y en las vigas de techo no aparecía).
### Arreglado
- **"Desde qué piso" se mide queda elegido** (Leandro: "en las correas de techo se reestablece la forma de medir"):
  antes volvía a cambiar en cada pieza.

## [1.198.0] - 2026-12-22
### Agregado
- **"⤓ Apoyar sobre lo de abajo"** en una pieza y en varias elegidas (Leandro: "seleccionar todas las correas de techo y
  apoyarlas sobre las vigas"; "que la solera se apoye sobre la columna"): cada una sube o baja hasta que su cara de abajo
  toque lo más alto que tiene DEBAJO (lo que la cruza en planta, o la punta de una columna). Avisa cuánto se movió y
  dónde queda hueco (si los apoyos no están parejos). Lo que va encima (ej. las vigas sobre la solera) no cuenta.
- **Techo apilado: "Las medidas llegan hasta"** la cara de arriba del apoyo o la de la viga (Leandro: "solo debe sumar
  la correa, la viga de techo ya está contada en la medida").
### Arreglado
- **El espesor de un caño o un perfil C ya no se muestra en pulgadas** (Leandro: "al poner el espesor en mm lo
  transforma a pulgadas, desconfío"): 1,6 mm aparecía como 1/16" (que es 1,59 mm). En pulgadas, solo los perfiles que se
  venden así (ángulos, planchuelas, macizos, tirantes).

## [1.197.0] - 2026-12-22
### Agregado
- **Techo apilado** (Leandro: "las vigas van apoyadas y soldadas sobre el borde de techo y las correas apoyadas sobre
  las vigas; necesito calcular realmente las chapas"). En Techo, con correas apoyadas: el borde de techo va en el apoyo
  (en el lado alto hace de solera), las vigas encima (en el lado bajo, sobre la solera), las correas encima de las vigas y
  la chapa en la cara de arriba de las correas, cada uno con el alto de SU perfil. Las chapas del techo y las de las
  paredes que suben hasta el techo salen de ahí.
- **Las alturas como se miden en obra**: con el techo apilado, "cara de arriba de la solera" (lado bajo) y "cara de
  arriba del borde de techo" (lado alto), desde la cara de abajo del borde de piso. La app las pasa a eje a eje y la
  pendiente sale de las dos.
- Al apilar o cambiar esas alturas, las piezas del techo que corriste a mano **quedan donde están** (se recalcula su
  "subir"); las agregadas a mano no se tocan.

## [1.196.0] - 2026-12-22
### Cambiado
- **Escalera en obra: se elige de un toque** (Leandro: "la UX de la escalera la sigo notando tediosa"; "no quiero
  escalones altos incómodos, la mayoría de escalones, todos iguales"). En vez de leer cuentas y probar alzadas, la app
  muestra las escaleras CÓMODAS que se pueden hacer con la zanca, de más escalones a menos: cada una con la alzada, la
  pisada, lo que hay que hacer en obra ("con la zanca como está" o "correr el pie N cm") y cuánto mide la zanca así.
  La recomendada es la de más escalones que pide correr el pie 25 cm o menos. Un toque deja la alzada, la pisada y la
  corrida nueva. Se sacaron los textos de "con esta zanca es cómoda con…" y la explicación del ángulo (quedan en las
  tarjetas).

## [1.195.0] - 2026-12-22
### Agregado
- **"＋ Perfil nuevo (cajón, otra medida…)"** en la fila "Caño:" de una pieza (Leandro: "en la viga de techo no puedo
  cambiarla a cajón de perfiles enfrentados"): arranca del perfil que tiene, se cambia el tipo o las medidas y se le pone.
- **Pagado y falta pagar en el cierre** (Leandro: "debería ver y/o tildar cuánto está pago y cuánto falta"): el resumen
  dice pagado y falta de toda la obra; cada segmento de mano de obra elige en qué rubro del seguimiento se paga
  ("Se paga en", ej. Albañil · Jose), muestra lo pagado y, tildado, carga un pago por lo que falta.
- **Pasar una capa de otro revestimiento** (Leandro: "en Qué lleva por dentro no me deja poner celulosa"): en el paso 4,
  "⇢ Pasar 'celulosa' (hoy en Durlok) a este".
- **Correr los empalmes con botones** (◀ 10 · ◀ 1 · 1 ▶ · 10 ▶ cm) en cada unión (Leandro: "mover las soldaduras /
  empalmes entre los fierros").
- **"＋ Proveedor nuevo…" en la lista de compras** (Leandro: "ya lo compré en Mercedes Madera y no me permite agregar
  proveedor"): lo crea y se lo asigna al renglón.
### Arreglado
- **Escalera en obra: al elegir una opción cómoda la zanca cambiaba de ángulo** (37,1° → 39,2°, pisada 25,8 → 23,9): sin
  corrida y subida cargadas se tomaban las de la escalera planeada, que cambian con la alzada. Ahora se fijan las de ese
  momento. Y se explica por qué la alzada elegida no entra con ese ángulo (y a qué ángulo entraría).

## [1.194.0] - 2026-12-22
### Agregado
- **"Usar en toda la obra"** en cada revestimiento en tiras (Leandro: "quiero poder ingresar que ahora es todo ch-ch con
  celulosa proyectada, veo duplicados"): lo pone de revestimiento exterior en las 4 paredes y el techo, sin tramos con
  otro panel. **"Quitar los N que no se usan"** saca los que quedaron sin uso (lo que llevaban por dentro pasa a este).
### Arreglado
- **Una ventana que tapa la tira justo de borde a borde no la partía** con "costado mínimo" 0 (Leandro: "la tira se pide
  de 5,02 m: hay que descontarle el 1,33 de la ventana"): ahora se pide en dos pedazos.
- **El Durlok decía "sin uso"** aunque lo usan la mesada y los tabiques: ahora cuentan (y no se lo puede quitar sin querer).

## [1.193.0] - 2026-12-22
### Agregado
- **Revestimiento por metro lineal** (Materiales → Revestimientos → Cómo te lo cobran: "Por metro lineal de tira")
  (Leandro: "agregué una chapa y quiero colocar el precio por metro"). Cuenta los metros de tira (no m²) y el precio de
  cada proveedor va por metro. Una nota dice dónde se carga el precio (en cada proveedor).
- **Lo que ya compraste** (paso 3b de un revestimiento en tiras) (Leandro: "compré 8 tiras de 450 cm y 24 de 500 cm, lo
  pagué $ 3.417.475: que me calcule en base a lo que compré, cuánto sobra, y optimice los cortes"): las tiras compradas
  (largo × cantidad) y lo pagado. La app acomoda los pedazos de la obra en esas tiras (el más largo primero, en la que
  calza más justo), dice qué cortar de cada una, cuánto sobra (tiras sin abrir y recortes), qué falta, cuánto salió el
  metro, y deja usar lo pagado en el presupuesto.

## [1.192.0] - 2026-12-22
### Agregado
- **Ctrl + arrastrar mueve una pieza** y **Alt + arrastrar estira o acorta la punta más cercana** (Leandro: "para mover
  una pieza, seleccionándola y manteniendo Ctrl apretado puede funcionar sencillo y sin riesgo… cambiar el largo con
  otra tecla"), sin prender "✥ Mover". Con Ctrl, si la pieza no estaba elegida, se elige.
- **Eliminar un solo tramo** de una pieza agregada ("Eliminar este tramo"), y "Eliminar la pieza entera" aparte.
### Arreglado
- **No se podía sacar el pedazo de la faja agr:59 que atraviesa la ventana #6 “hab frente patio”** (Leandro): la caja de
  la ventana se llevaba el clic (ahora, con un hierro a menos de 30 cm detrás, se elige el hierro), y eliminar un tramo
  de una agregada borraba la pieza entera.
- **Lo editado en un tramo de una pieza agregada se perdía** (recortarlo, correrlo, su perfil, y por eso estirar sus
  puntas no hacía nada): ahora se aplica después de que sus cruces la cortan.

## [1.191.0] - 2026-12-21
### Agregado
- **＋ Pieza (2 puntos)** (⋯ Más → Herramientas; reemplaza "＋ Jabalcón (2 puntos)") (Leandro: "en herramientas debería
  poder agregar y ahí seleccionar material, tipo de material, espesor, desde dónde hasta dónde y qué paneles va a
  conformar"): antes de tocar se elige Parte → Pieza, dónde (la pared, la abertura del contramarco o "la de los dos
  puntos") y el perfil (el de su tipo, de tu lista o uno nuevo con material, tipo, medidas y pulgadas). Los dos toques son
  desde dónde y hasta dónde: de cara a cara, cortada en ángulo si va cruzada, a nivel (acostadas), a plomo (paradas) y
  en el plano de su pared.
### Arreglado
- **Apoyar una ventana movía el travesaño que ya estaba puesto** (Leandro: "al apoyarla, mueve: Travesaño de abertura ·
  4,30 m · … · editada"): las piezas de una abertura acomodadas a mano (corridas, recortadas o con medida real) quedan
  donde están cuando se corre la abertura.
- **"⤓ Apoyarla sobre horizontal (faja)" salía dos veces**: dos perfiles a la misma altura dan un solo botón, con un
  aviso (en Calle, agr:17 y agr:27 están a la misma altura: ¿una está repetida?).

## [1.190.0] - 2026-12-21
### Cambiado
- **"Qué pieza es (agregada a mano)" en dos pasos** (Leandro: "me falta contramarco de ventana y creo que se podría
  unificar con el mismo criterio que el armado de los caños y perfiles, como de las aberturas"): **Parte** (Pared,
  Contramarco de abertura, Piso, Piso 2 y entrepiso, Techo, Escalera) y **Pieza** dentro de esa parte, en vez de una
  lista de 27 tipos. Dónde va se pide solo cuando hace falta: la pared, o la abertura del contramarco.
### Agregado
- **Contramarco de abertura**: jamba (costado), dintel (arriba), antepecho (abajo) y travesaño, y **de qué abertura es**
  ("#4 Ventana “cocina patio”"): la pieza va en la pared de esa abertura. Las de "Contramarco a mano" ya la anotan; las de
  antes se reconocen por la abertura más cerca en su pared.

## [1.189.0] - 2026-12-21
### Agregado
- **De qué perfil son las piezas elegidas** (☑ Varias) (Leandro: "seleccionar varias piezas y que muestren el tipo de
  pieza 'C 80 x 40 x 15 - 1.6 mm' y poder 'Pasar todas las piezas a:'"): un renglón por perfil con cuántas piezas,
  cuántos metros y de qué tipo son ("3 correa de techo"), y **solo estas** para quedarte con las de ese perfil.
- **"Pasar las N a"**: los botones de caño de siempre y **＋ Perfil nuevo…**, con los mismos campos que la lista de
  perfiles (tipo, material, medidas, pulgadas, largo de barra). Arranca copiando el perfil de las elegidas. Si ya hay uno
  igual en la lista se usa ese (con sus precios); si no, se agrega sin precio. Avisa si hay uno igual con otra barra.
### Cambiado
- Los campos de un perfil salen de un solo componente (`CamposDePerfil`), que usan la lista y el perfil nuevo.

## [1.188.0] - 2026-12-21
### Agregado
- **Perfiles nuevos en la lista** (Materiales → Perfiles y cortes) (Leandro: "tipo: U, C, T, caño redondo, caño
  cuadrado, macizo, de construcción…" y "me falta el caño para el techo de perfiles enfrentados"): **Perfil T**,
  **Cajón: dos C enfrentados**, **Macizo redondo**, **Macizo cuadrado**, **Hierro de construcción** (aletado) y **Tirante
  o tabla de madera**, cada uno con sus medidas, nombre y peso.
- **El cajón de dos C** se carga con las medidas de UN C (precio y largo de barra de un C): en el 3D y en las uniones mide
  2 alas × el alto (80×80 con dos C 80×40), dobla como dos C y en el presupuesto **cada pieza pide dos barras**.
- **Material** de cada perfil: hierro, galvanizado, perfilería Durlok, zinguería o madera. Cambia el nombre ("…
  galvanizado") y el peso (la madera pesa ≈ 13 veces menos).
- **Medidas en pulgadas**: al lado del espesor (y de las medidas de ángulos, planchuelas, macizos y tirantes) se elige la
  medida en pulgadas de una lista (1/16" … 6"); se guarda en mm. La ficha del pedido dice las pulgadas de macizos,
  planchuelas y tirantes (no la de un caño de 1,6 mm, que no se pide así).

## [1.187.0] - 2026-12-21
### Agregado
- **Carpintería de las aberturas** (Paredes → cada abertura → "🪟 Carpintería") (Leandro: "en el 3D son vidrios
  prácticamente: hay de dos hojas, cuatro, en 6 bloques, tragaluces, con bisagras, corredizas, paño fijo; debo ingresar
  cantidad de hojas, paño fijo, ciega, vidrio repartido y combinaciones"). Cada abertura es una grilla de filas (de
  abajo hacia arriba) y bloques (de izquierda a derecha, vista desde afuera); cada bloque: paño fijo, corrediza, de
  abrir (con bisagras a la izquierda o a la derecha), tragaluz/proyectante, banderola o ciega, con su cantidad de hojas y
  su vidrio repartido (columnas × filas). Alto de cada fila y ancho de cada bloque en m (0 = reparte). Modelos para
  arrancar (corrediza de 2 y de 4 hojas, de abrir de 1 y 2, tragaluz, 6 bloques, con paño fijo arriba, puertas ciega,
  con vidrio repartido y con banderola), color, el dibujo con cómo abre cada hoja y un resumen (hojas que abren y m² de
  vidrio).
- **El 3D dibuja la carpintería**: marco, perfiles entre bloques, hojas (las corredizas, una adelante y otra atrás),
  vidrios, repartidores, ciegas y manijas. Sin cargar nada, las ventanas salen corredizas de 2 hojas y las puertas ciegas.

## [1.186.3] - 2026-12-21
### Agregado
- **Vigas extra del techo** (Techo) (Leandro: "tengo que agregar 3 vigas de techo hechas con dos perfiles C 80x40x1.6
  enfrentados, que quedan a 1,38 m de las otras"). Además de las de la separación: dónde va cada una (m desde la esquina
  de Calle, sobre la pared baja), "Cada una con dos perfiles C enfrentados (cajón)" (dos piezas pegadas que se cortan y
  se compran como dos barras) y su perfil. "Proponer cada 1,38 m desde la viga de 4,42" las pone a los dos lados sin
  pisar los bordes: 1,66 · 3,04 · 5,80, y quedan de eje a eje 1,66 · 1,38 · 1,38 · 1,38 · 1,60.
- **"Ponerla en su lugar (sin lo corrido)"** en las piezas sacadas del techo que habías corrido a mano (Leandro: "al final
  del alero pondría la 5ta correa"): la del alero vuelve a la punta del alero, no 50 cm adentro.

## [1.186.2] - 2026-12-21
### Agregado
- **Tornillos de la chapa contados por fila, y la distancia entre apoyos** (Leandro: "¿los tornillos los está calculando
  poniendo una fila por perfil / caño estructural? Distancia mínima y máxima entre 1 m y 1,25 m"). Antes la Tornillería
  se estimaba por m² de panel (6 por m²). Ahora (Paredes, arriba de todo) se cuenta una fila en cada perfil acostado que
  cruza la chapa: bordes de piso, fajas, soleras, dinteles, alféizares y el borde del techo que va en el plano de la
  pared; en el techo, las correas y los bordes. Con los tornillos por metro de "Paneles atornillados". Y se revisa la
  distancia entre filas seguidas: más de 1,25 m, falta un perfil; menos de 1 m, se avisa.
- "Calcularla con este conteo": la Tornillería del presupuesto pasa a salir de ese conteo (cajas de 100). En los
  proyectos nuevos ya viene así.
- Con tu obra: 742 tornillos (8 cajas); en Patio´ y en Calle hay un tramo arriba con más de 1,25 m sin perfil (1,35 y
  1,79 m) y 8 tramos con menos de 1 m.

## [1.186.1] - 2026-12-21
### Corregido
- **Las chapas de las paredes suben hasta la chapa del techo** (Leandro, con una foto: "las chapas de las paredes deberían
  subir hasta la chapa de techo"). Antes subían parejo hasta la cara de arriba de la pieza más alta de la pared y entre
  la solera y el techo quedaban las vigas a la vista. Ahora cada punta llega al panel del techo; las de los costados
  siguen la pendiente. Con tu obra: Vecino sube 14 cm más, Frente 7 cm y los costados hasta el techo en cada punta. Los
  m² de chapa de las paredes suben en lo mismo.

## [1.186.0] - 2026-12-20
### Agregado
- **🪜 Escalera como está en obra** (Estructura → Escalera, arriba de todo) (Leandro: "no me parece práctico el motor de la
  escalera; quiero poner cómo está realmente la zanca, la alzada y la pisada, y que la app calcule los escalones"). Se
  carga la zanca puesta: del tope a la cara de la viga de cierre (en planta), hierro a hierro, su largo real, la alzada
  que querés, la madera y el piso flotante. La app saca el ángulo de la zanca (su cara de abajo apoya en la arista de la
  viga), la cantidad de alzadas (manda la alzada) y la pisada que da ese ángulo, si es cómoda y con cuántas sí lo es, y
  cuánto le falta a la zanca para llegar a la viga. Para cada ángulo: altura de la madera y del ángulo desde el piso
  terminado y desde el hierro (lo que se mide hoy: suma los 18 mm de fenólico + el piso flotante), y su medida sobre la
  zanca desde la punta de abajo. "Pasar al 3D" y "🖨 Imprimir la tabla".
- Con tu obra (3,32 m y 2,385 m): zanca a 36,8°; 14 alzadas de 17 cm dan pisada de 22,8 cm (no es cómoda); 13 de 18,4 cm
  dan 24,5 cm (61,2 cm, cómoda). El primer ángulo con 17 cm y madera de 4,5: 12,5 cm del piso terminado, 15,3 del hierro.

## [1.185.3] - 2026-12-20
### Corregido
- **Espesor del revestimiento desde 0,1 mm y con decimales** (Leandro: "para colocar chapa trapezoidal el mínimo es de
  1 mm y la cincalum viene de 0,25"). La chapa común y la trapezoidal que se agregan desde el selector vienen con 0,5 mm.

## [1.185.2] - 2026-12-20
### Corregido (Leandro: "no la pude pegar sola… moviéndola es estirar o acortar; mover sería mover la pieza entera como
está; tampoco me deja que llegue hasta el próximo perfil")
- **Mover una pieza agregada la mueve entera.** Las agregadas con "hasta la cara" en sus puntas se volvían a enganchar
  solas a la cara de lo que cruzan al armar la obra: moverlas las estiraba o acortaba, y una punta no pasaba de la primera
  pieza. Ahora, si la movés, se sueltan las dos puntas; si cambiás el largo de una punta, se suelta esa. La pieza queda
  como se veía (no salta) y donde la dejás.
- **"Pegar" en esas piezas** prueba también soltando las puntas: la columna de 2,41 m de Vecino sube 2 cm entera hasta el
  borde de techo.
- **"No llegan por poco" contaba mal los perfiles C acostados**: una columna que llega desde abajo cuenta el ALTO de la
  pieza de arriba (8 cm), no su vista (4 cm). Daba "le faltan 2 cm" a 5 piezas que ya tocaban: en tu obra quedan 4.
- **Cuando no se puede pegar una pieza con medida real**, dice cuánto falta y las tres salidas posibles (la medida, la
  otra pieza o donde apoya la otra punta), en vez del aviso genérico.

## [1.185.1] - 2026-12-20
### Agregado
- **Medir desde una columna** (Leandro: "la medida real es 3,32 del tope a la columna del entrepiso; en la app no lo estoy
  pudiendo modificar"): en "Ubicarla midiendo desde otro perfil", una pieza acostada (el tope) ahora lista las columnas
  que pasan por su altura, aunque no las tenga enfrente, hasta 6 m. Se mide en planta, perpendicular a la pieza. Y al
  revés: la columna se puede ubicar midiendo desde el tope.

## [1.185.0] - 2026-12-20
### Agregado (con tu archivo del 20/12)
- **Piezas que "no llegan por poco"**: una columna, sostén o jamba cuya punta queda entre 0,5 y 12 cm de la pieza
  acostada que la tiene que sostener, aunque de costado toque otra cosa (la zanca, un jabalcón). Salen en la lista de
  puntas sin soldar ("le faltan 4,5 cm") con **Pegar**. Si la pieza tiene medida real, "Pegar" la corre entera sin
  cambiarle el largo. En tu obra aparecen 9; la columna del entrepiso (1.22b) sube 4,5 cm y queda soldada a la viga de
  cierre (1.11a), con sus 2,80 m.
- **Piso 2: llevar los bordes a "Altura del piso 2"**: el aviso de bordes corridos ahora tiene las dos salidas: bajarlos a
  la altura de Estructura (manda la medida de Estructura) o pasar su altura a Estructura. Tus bordes estaban 4 cm arriba
  de 2,385.
- **🪜 Llevar el pie de la escalera contra el tope** (en Editar del tope): el tope queda donde lo mediste y la pisada
  cambia con tus alzadas. Si no queda cómoda, no cambia nada y dice las opciones (regla de comodidad).
- **Techo: "Repartir las correas desde"** la pared baja o la alta (con "Medida"; lo que sobra queda del otro lado).
- **Piezas sacadas del techo: "Eliminar definitivamente"**: dejan de aparecer en el aviso; se recuperan desde
  "Eliminadas para siempre".
- **Chapa común y chapa trapezoidal desde el selector**: en el techo y en cada pared, si no están en Materiales, se
  agregan desde el mismo selector (con precio 0 para cargarlo) y quedan elegidas.
### Corregido
- **Jabalcones hechos con dos toques**: al recortarlos, moverlos o cargarles la medida real, cada cara se corre con su
  punta. Antes el 3D los dibujaba rectos y el lado largo no se recalculaba.
### Código (auditoría 19/12, punto 14, primera parte)
- El dibujo del 3D (materiales, paneles, barras con cortes, modelo, cotas, cámara) pasó a `src/tresD/dibujo.js`:
  LoftCanvas.jsx baja de 4327 a unas 2930 líneas y queda con la interacción y las tarjetas.
- `medidasDeCortes` vive en `motor/cortesEnAngulo.js`.

## [1.184.3] - 2026-12-19
### Corregido (auditoría 19/12, puntos 7, 8, 10, 13 y 16)
- **Medida real de la zanca en todas las escaleras** (L, U, espiral): cambia la pisada y los apoyos la siguen (antes, en
  esas formas, el pie se corría a lo largo de la zanca y atravesaba el piso).
- **Las alturas del piso 2 dicen qué miden**: "Altura del piso 2 (eje del borde de abajo al eje del borde del piso 2)" y,
  en Pisos, las tres juntas: eje a eje, hierro a hierro y piso terminado a piso terminado.
- **Una sola regla de "horizontal"** (las puntas a menos de 2 cm de alto) para nivelar, medir, apoyar y jabalcones.
- **Formatos en un solo lugar** (`motor/formato.js`): plata, centímetros y metros en 21 archivos.
- **Linter sin avisos**: dependencias del 3D estables, imports sin usar, y contextos y ayudantes en sus propios archivos.
### Agregado
- **Dónde apoya la zanca** (Leandro: "dice que apoya de costado en la columna del entrepiso; debe apoyar sobre la viga de
  cierre"): en "Cómo termina cada punta", si una punta toca varias piezas se dice primero la que la sostiene (arriba,
  la viga de cierre o el borde del piso 2; abajo, el piso) y las demás como "también toca".
- **⇥ Pegar el tope contra el pie de la escalera** (Leandro): en Editar del tope, lo corre sobre la bajada hasta donde
  la cara de arriba de los largueros toca el piso.
- **Aviso de bordes del piso 2 corridos a mano** (Leandro: "las columnas del entrepiso no hacen contacto con la viga de
  cierre"): las columnas y la escalera se arman con "Altura del piso 2"; el botón pasa la altura de los bordes ahí.

## [1.184.2] - 2026-12-19
### Corregido (auditoría 19/12, puntos 11, 6, 9 y 15)
- **La firmeza se recalcula al cambiar "Vigas y correas"** (faltaba esa dependencia) y se arma una sola vez por cambio
  (antes, 4).
- **El último cambio de largo manda**: en una pieza con medida real, "Hasta la cara", los recortes o arrastrar las puntas
  ahora sí la cambian. La medida real pasa a la edición (como recorte de la punta que había corrido) y se saca, así la
  pieza no salta.
- **La medida real corre la punta libre** (la que no toca otro perfil); la soldada queda donde está. Si las dos tocan,
  una vertical crece para arriba. Con tu archivo cambia una sola: la solera de Patio´.
- **"Arriba al ras" (Pisos, cómo se arma) hace lo mismo que Nivelar**: también acomoda lo corrido a mano y lo
  agregado. Antes solo movía las piezas de la app y parecía no hacer nada.

## [1.184.1] - 2026-12-19
### Corregido (auditoría 19/12, puntos 3, 4 y 5)
- **El larguero se mide igual en todos lados**: "Tu larguero mide" y la "Medida real" de la zanca usan el largo de punta
  a punta por la cara más larga (lo que se mide en la barra). Con 3,734 m los dos dicen lo mismo. La tarjeta de la zanca
  muestra los dos largos (de eje y de punta a punta).
- **Una sola regla de comodidad**: los avisos de la escalera ("huella corta", "contrahuella alta") usan los mismos
  límites que la regla (pisada desde 22 cm, alzada hasta 20). Antes decían "huella corta" por debajo de 25 en una
  escalera cómoda.
- **El piso ve los bordes corridos a mano**: si los bordes de un piso tienen "Subir" en Editar, el piso terminado (y la
  escalera, los muebles y los tabiques) apoyan en el más alto. Con tu archivo, el altillo sube 4 cm (tus bordes del piso 2
  están corridos 4 cm).

## [1.184.0] - 2026-12-19
### Corregido (auditoría 19/12, puntos 1, 2 y 12)
- **Un solo piso terminado para todo** (Leandro: "el piso se debe tomar desde el borde de piso, no desde la tierra,
  incluyendo la altura del pilotín"). `motor/pisos.js` lo arma desde el borde de piso: su cara de arriba, más los
  tirantes apoyados, más la placa (o el grosor a mano), más el piso flotante. Lo usan la escalera, los muebles, las
  mesadas, los tabiques, las personas y el recorrido. Con tu archivo: antes los muebles de planta baja flotaban 3,2 cm
  y los del altillo estaban 9,5 cm hundidos en el piso; ahora todos apoyan en 0,508 y 2,935 (igual que la escalera).
  En Pisos y entrepiso se ve el piso terminado de los dos niveles, contado desde la cara de arriba del borde de planta
  baja (+1,8 cm abajo; 2,445 m arriba = borde 2,300 + tirantes 12,7 + placa 1,8).
- **El 3D dibuja cada perfil con su medida** (ancho y alto del catálogo, el mismo que usan las cuentas, y el perfil
  elegido en la pieza o en su pared). Antes eran grosores fijos por tipo (bordes 12 cm, transversales 9): lo que
  estaba al ras se veía desfasado y un C 80×40 se veía como caño de 12. Las secciones son rectangulares (el alto del
  perfil para arriba).
- Los avisos de nivelar dicen las alturas desde la cara de arriba del borde de planta baja (no "del suelo").

## [1.183.7] - 2026-12-19
### Agregado
- **Nivelar la planta baja al ras de los bordes** (Leandro: "en el piso de abajo también tengo que poder nivelar todos
  al ras de los bordes"). En Pisos y entrepiso → Planta baja: "⎯ Nivelar todo el piso de planta baja al ras de los
  bordes". La altura no cambia (la da la elevación); bordes, estructura de hierro y transversales, de la app y agregados
  (también los corridos a mano), quedan con la cara de arriba en la de los bordes. Con tu archivo: un tirante y dos
  transversales agregados suben 2 cm y una solera agregada baja 2,5 cm.
### Corregido
- Nivelar (los dos pisos) ya no falla con piezas agregadas que estaban corridas mucho a mano ("se puede mover hasta
  5 m por eje"): a las agregadas se les corren sus puntas.

## [1.183.6] - 2026-12-19
### Agregado
- **Piso 2 hierro a hierro y nivelar** (Leandro: "que la cara de arriba quede a 2385 mm de la cara superior del piso de
  planta baja, y poder nivelar transversales, estructura y bordes del piso 2: hoy los perfiles quedan por encima").
  En Pisos y entrepiso: la medida de la cara de arriba del borde de planta baja a la de los bordes del piso 2 (hoy
  2340 mm con tu archivo) y "⎯ Nivelar todo el piso 2". Deja bordes, vigas de cierre, estructura de hierro y
  transversales con la cara de arriba a esa altura (los de la app y los agregados a mano, también los corridos), al ras.
  Los tirantes de madera van encima. Avisa las fajas de pared que estaban a esa altura (no las toca).
### Cambiado
- **La regla de comodidad respeta tu alzada** (Leandro: "13 alzadas de 18,7 cm me parece alto, yo ingresé 17 cm").
  Si con tu cantidad de alzadas el pie (o el larguero) no da una escalera cómoda, ya no cambia los escalones solo: te
  muestra las dos salidas para elegir, correr el pie con tus alzadas o cambiar la cantidad de escalones.

## [1.183.5] - 2026-12-19
### Cambiado
- **En la escalera manda la regla de comodidad** (Leandro: "nunca debo perder la regla de comodidad, es lo que manda"):
  2 alzadas + 1 pisada entre 60 y 65 cm, alzada de hasta 20 cm, pisada desde 22 cm. Una sola regla para toda la app
  (`motor/comodidad.js`).
  - Correr el pie, cargar la medida real de la zanca o "llevar el pie hasta donde llega tu larguero" siempre dejan una
    escalera cómoda. Si hace falta, cambian la cantidad de escalones (con tu altura: 13 alzadas de 18,7 cm en vez de 14
    de 17,3). Si no hay ninguna cómoda, no cambian nada y proponen la más cercana ("Llevarlo a la cómoda más cercana").
  - Si la escalera de ahora no la cumple, se marca en rojo con "Hacerla cómoda" (sin mover el pie si se puede). Con tu
    archivo: hoy da 58,7 cm; "Hacerla cómoda" la deja en 13 alzadas de 18,7 y pisadas de 26 cm (63,3 cm), mismo pie.
  - "¿Cuánto lugar tenés en el piso?": "Usar esta" solo en las cómodas.
  - Con la zanca de 3,734 m: 13 alzadas de 18,7 cm y pisadas de 24 cm (61,3 cm, cómoda).

## [1.183.4] - 2026-12-19
### Corregido
- **La zanca ya no se corre entera ni queda flotando** (Leandro: "si muevo la zanca desde el borde de piso se mueve la
  parte del segundo piso y no debería: eso debe hacer variar el largo"; "me quedan los apoyos de escalón en el aire";
  "Medida real: si la cambio hace lo mismo y quedan los largueros flotando").
  - Medir desde un borde que la zanca tiene enfrente o detrás mueve su **pie** sobre el piso: arriba queda fija, cambia
    la pisada, la zanca se alarga o acorta y los apoyos de escalón la siguen. De costado no la mueve (lo dice).
  - La **medida real** de una zanca hace lo mismo: busca la pisada con la que mide eso (con 3,734 m: pisada de 22,2 cm).
    Ya no se guarda como medida real que estira la pieza.
  - Si un larguero quedó **corrido a mano** o con una **medida real vieja**, la tarjeta lo avisa: "Volver a su lugar" o
    "Llevar el pie hasta esa medida".

## [1.183.3] - 2026-12-19
### Agregado
- **"📐 Medir desde borde" en la tarjeta de cualquier pieza** (Leandro: "no encuentro cómo medir la zanca a borde de
  piso"). Abre Editar justo en "Ubicarla midiendo desde otro perfil". Primero aparecen los bordes de piso de planta baja;
  cada uno dice la medida desde su cara interior.
- **"🪜 Mover el pie" en la tarjeta de la zanca** (Leandro: "mover la punta contra el piso y que me muestre la distancia
  al borde de piso + el largo de la zanca"). El pie se corre sobre el piso (acercar / alejar de a 1 o 5 cm, o escribiendo
  la distancia). A la vista: la distancia a la cara interior y exterior de cada borde, lo que mide esa pieza y el largo
  que tiene que tener el larguero (y cuánto le falta al tuyo). Arriba la escalera no se mueve: cambia la pisada.

## [1.183.2] - 2026-12-18
### Cambiado
- **Lista de puntas sin soldar más chica** (Leandro: "también tapan y molestan"). Al abrirla queda plegada: solo el
  título con la cantidad. Tocándolo se despliega, una línea por punta con Ver y Pegar; el detalle va en el cartelito al
  pasar el mouse. Más angosta (280 px) y más baja.

## [1.183.1] - 2026-12-18
### Agregado
- **Pie de la escalera** (Leandro: "agarrar la base de la escalera y moverla mientras me dice la distancia al borde de
  piso que elegí, y que recalcule los apoyos de escalón con la pisada y alzada"). En Escalera (recta): elegís el borde de
  piso (Calle, Patio´…) y su cara interior o exterior, y escribís la distancia a la primera contrahuella, o la corrés de
  a 1 o 5 cm. Cambia la pisada (la alzada la manda la altura) y la escalera vuelve a ubicar los apoyos de escalón.
- **Largo real del larguero** (Leandro: "la zanca figura de 4,03 m y realmente es de 3734 mm"): escribís cuánto mide el
  tuyo y dice cuánto le falta o sobra con la madera elegida. "Llevar el pie hasta donde llega tu larguero" busca la
  pisada con la que alcanza justo (si no hay ninguna entre 20 y 40 cm, te dice que le agregues un pedazo).
- **Piso flotante a futuro** (Leandro: "y agregar 8 mm de piso flotante a futuro"): en Grosor de los pisos, se suma en
  los dos pisos. La escalera va de piso terminado a piso terminado, y la última alzada llega al piso del altillo.
- **Ubicar una pieza midiendo desde otro perfil, mejorado** (foto de Leandro: el ángulo va soldado encima del borde de
  piso). Se mide en planta desde la **cara interior** o **exterior** del borde de piso, hasta la cara de la pieza que
  elijas (hacia adentro o hacia afuera de la casa). Da negativo si queda encima del caño. Ahora sirve también para una
  zanca (inclinada) o una columna, y para una pieza que llega de punta. Están todos los bordes de piso de la casa,
  nombrados por pared. Una zanca soldada a la viga de cierre se mide hasta su punta de abajo.
- **⤓ Apoyarla encima** (Leandro: "no lo puedo apoyar sobre el piso"): la sube o la baja hasta la cara de arriba de lo
  que tiene debajo (el borde de piso, la estructura del piso).
- **Altura sobre el piso**: desde la cara de arriba del borde de piso hasta lo más bajo de la pieza, editable (mueve la
  pieza).
### Cambiado
- **Barra del 3D más chica** (Leandro: "es muy grande y molesta, agrupala y reducila"). Quedan solo íconos: girar,
  frente, terreno, realista, adentro, avance, solo hierro, medir, ir a pieza y ayuda. El resto (sol, soldaduras, varias,
  solo paneles, sin gente, por perfil, recorrer, jabalcón) va en "⋯ Más", que se marca si algo de adentro está prendido.

## [1.183.0] - 2026-12-18
### Agregado
- **Compras hechas: materiales escritos a mano** (Leandro: "no puedo agregar manualmente materiales, ladrillos, mallas,
  viguetas Plasticor"). "Otro, escrito a mano" ahora lleva cantidad y unidad (u, m², bolsas…), además del nombre y lo
  pagado. Descuenta solo la plata (no está en la lista del presupuesto).
- **Pozo, cámara y pilar "Ya está hecho"** (Leandro: "ya tengo el pozo hecho, y la cámara séptica que no la tengo en el
  plano"). En Terreno, cada uno tiene la casilla: sigue en el plano y en "Lo que lleva" (marcado "ya hecho"), pero sus
  materiales no van al presupuesto. La cámara se agrega con "+ Cámara séptica".
- **Tope de escalera (ángulo)**: un tipo nuevo de pieza en "Qué pieza es" (va al renglón de Apoyos de escalón).
- **Ubicar una pieza midiendo desde otro perfil** (Leandro: "esa medida la tengo que poder tener desde el interior y el
  exterior del borde de piso"). En Editar: el perfil paralelo, desde qué cara (adentro, afuera, eje) y la medida. Se corre
  la pieza (edición "mover"); nunca se toca la de enfrente. Muestra siempre las dos medidas para el metro.

## [1.182.1] - 2026-12-18
### Corregido
- **Volver a poner las piezas del techo sin duplicar soleras** (Leandro: "si las vuelvo a poner me duplica las soleras
  superiores de los bordes (patio y frente)"). Las sacadas se listan de a una, con su botón. Los bordes de techo en la
  pendiente que irían encima de la solera de Patio´ o de Calle dicen "esa solera ya hace de borde: no hace falta" y no se
  ofrecen. La que habías corrido a mano avisa que vuelve corrida.
### Agregado
- **Correa en el borde del alero, de un toque** (Leandro: "las medidas son las reales, trabajá y mejorá la seguridad en
  base a eso"): "＋ Agregar una correa en el borde del alero" pone una correa nueva con su cara al ras del borde del panel
  y dice cómo queda (con tu archivo: vuela 0,02 m; después hay 1,58 m hasta la próxima → volver a poner la de arriba de la
  pared).
- **Correas que no tocan el panel**: con las medidas cargadas, avisa las correas que quedan más bajas que la cara de arriba
  de lo que cruzan (con tu archivo: 1,3 cm bajo las soleras 80×80 de Patio´ y Calle). En la obra tienen que ir apoyadas
  encima. No mueve nada.

## [1.182.0] - 2026-12-18
### Agregado
- **Dónde apoya el panel del techo y cuánto vuela** (Leandro: "tampoco tiene en cuenta el alero: me quedarían las chapas
  a 4 cm … ¿es seguro?"). En Estructura → Techo: en qué correas y bordes apoya el panel (sobre la pendiente, desde la
  pared baja), cuánto vuela del lado bajo (con el alero) y del lado alto, y la luz más grande entre correas. Avisa si
  vuela más de 0,30 m o hay más de 1,50 m entre correas (orientativo; manda el fabricante del panel). Con tu archivo:
  del lado alto vuela 4 cm (bien); del lado bajo, 1,60 m sin correa (sacaste la de la pared baja y la del borde del
  alero): ⚠.
### Cambiado
- La cantidad de correas dice "de pared a pared (contando los 2 bordes de techo)" cuando el techo lleva borde
  (Leandro: "me cuenta un borde de techo").

## [1.181.2] - 2026-12-18
### Corregido
- **Jabalcones en la puerta** (Leandro: "Vista previa: jabalcones cortos en todas las columnas (Frente) · 3 piezas
  nuevas: me está creando jabalcones en la puerta de ingreso"). Un jabalcón que pasa por el vano de una puerta o ventana
  ya no cuenta para la firmeza (el marco lo corta), igual que las diagonales. Y la sugerencia "jabalcones en todas las
  columnas" saca los que pasan por una abertura: en Frente quedan 2 (y sigue dando 🟢 216 %).

## [1.181.1] - 2026-12-18
### Corregido
- **Cambiar desde dónde se mide el antepecho ya no hace aparecer piezas** (Leandro: "modifiqué a la cara de arriba del
  borde de piso y se agregaron varias: Jabalcón · 1,09 m · Vecino"). Las ventanas subieron 4 cm (eso está bien: es lo que
  mediste) y la de Vecino pasó a cortar la faja horiz:C:3, que tenías sacada. Al cortarla, sus pedazos (horiz:C:3:1,
  horiz:C:3:2) tenían nombre nuevo y volvían, y con ellos 8 jabalcones en sus uniones. Ahora un pedazo de una pieza
  sacada sigue sacado. Con tu archivo: al pasar a "cara de arriba" no aparece ninguna pieza nueva.

## [1.181.0] - 2026-12-18
### Cambiado
- **Sugerencias de firmeza: solo jabalcones cortos** (Leandro: "quiero evitar diagonales largas; estoy buscando
  sugerencias de jabalcones cortos que le den firmeza"). En "Cómo va la obra" → Para mejorar, la casilla "Solo jabalcones
  cortos" (tildada de fábrica) saca las diagonales largas, las cruces de columna a columna y las diagonales por planta.
  El "vano por vano" dice dónde entran jabalcones cortos (en vez de una diagonal).
### Agregado
- Sugerencia nueva: **jabalcones cortos abajo y arriba en todas las columnas** (las del medio, a los dos lados), no solo
  en las esquinas. Con tu archivo, Frente pasa de 🟡 133 % a 🟢 216 %.

## [1.180.1] - 2026-12-18
### Corregido
- **Manda la medida de Estructura** (Leandro: "lo que siempre debe respetar es la medida ingresada en estructura"). Las
  correas de la app ya no se suben sobre la solera o viga más alta: quedan a la altura que sale de Estructura (altura,
  pendiente, caída). Solo una correa agregada a mano (sin editar) se acomoda a esa misma altura, si quedó metida o
  flotando hasta 5 cm. Con tu archivo: las correas de la app quedan donde estaban; agr:51 sube de 5,270 a 5,342 m.

## [1.180.0] - 2026-12-18
### Agregado
- **Correas encima de las vigas** (Leandro: "las correas del techo no las puedo unir, debería poder apoyarlas sobre las
  vigas"). Con "Vigas y correas: apoyadas" (Estructura → Techo), cada correa (también las agregadas a mano o corridas)
  queda apoyada encima de la viga, borde o solera más alta que cruza. Si estaba metida en la viga, sube; si flotaba un
  poco (hasta 5 cm), baja. Más arriba que eso se deja (es a propósito).
- **Correas del medio parejas o a mano** (Leandro: "distribuirlas parejas por cantidad o ingresando distancia"). En
  Estructura → Techo, "Correas del medio": parejas (separación o cantidad, como siempre) o a mano, escribiendo la
  distancia de cada una sobre la viga desde la pared baja (ej. 1,10; 2,20; 3,30).
- **Hasta la cara de enfrente** (Leandro: "cuando muevo una pieza y llega a la cara de otro perfil se achica, cuando
  debería soldarse"). En Editar de una pieza, un botón por punta: "estirar 1,5 cm hasta solera superior" (o acortar, si
  quedó metida), y "Las dos puntas". Abajo, las medidas para controlar con el metro: el largo, de cara de afuera a cara
  de afuera de los dos perfiles que une y, en las verticales, a cuánto queda la punta de arriba del borde de piso.
- **Apoyar una ventana sobre un horizontal** (Leandro: "las ventanas deberían poder apoyarse sobre los horizontales"):
  en la tarjeta de la ventana, "⤓ Apoyarla sobre horizontal (faja) (baja 1 cm)".
### Cambiado
- **Ubicar una abertura, más claro** (Leandro: "tengo Dist. a esquina y Distancia hasta el costado de la abertura: es
  confuso"). El campo dice "Desde la esquina derecha hasta el costado de la abertura" y la otra forma está bajo el
  título "📏 Ubicarla desde un perfil (lo que medís en obra; cambia lo de arriba)".

## [1.179.0] - 2026-12-17
### Cambiado
- **La ficha de un revestimiento, más clara** (Leandro: "mejorá el tipo de revestimiento para que sea más claro"). Ahora
  va en 5 pasos numerados: 1 Qué es · 2 Medidas (las del catálogo) · 3 Cuánto sale · 4 Qué lleva por dentro · 5 Cómo se
  coloca y se corta (plegado, lo que se toca poco). "Se cobra" y "Cómo lo pagás" se juntaron en uno solo: "Cómo te lo
  cobran" (por m², por tira entera o un total presupuestado), y abajo aparece solo lo que corresponde (el largo de la
  tira, el múltiplo o el total). El encabezado dice "en tiras · 30 mm · por m²" y las paredes una sola vez (sin repetir
  "Frente (un tramo)").

## [1.178.0] - 2026-12-17
### Agregado
- **Chapa común + poliuretano proyectado** (Leandro: "el costo de las chapas con aislante es elevado, estoy evaluando
  revestirlo en chapa común y aplicarle poliuretano proyectado"). En Materiales → Revestimientos, el botón "+ Chapa común
  + poliuretano proyectado" agrega la chapa y una capa "Poliuretano proyectado" que se calcula sola con los m² netos de
  las paredes donde va la chapa.
- **Por m² o total presupuestado** (Leandro: "me debe pedir por metro, o el total presupuestado"). Cada revestimiento y
  cada material de "Otros materiales" tiene "Cómo lo pagás": por m² (o unidad, con el precio de cada proveedor) o "Total
  presupuestado" (un monto por todo). Con el total, la app muestra cuánto sale el m² en esta obra; el presupuesto, la
  comparativa y el total lo suman igual, y en la lista de compras va como "presupuestado aparte" (sin proveedor).

## [1.177.0] - 2026-12-16
### Agregado
- **La pared de una pieza, en su tarjeta** (Leandro: "hay otras piezas así que no puedo agregar a otro grupo, como el
  borde de techo en pared Vecino"). Al elegir una sola pieza, debajo del nombre: "Pared: Vecino" y "Cambiar…" para
  sumarla a otra pared, sacarla de una o volver a como la arma la app. Antes solo se podía desde "Varias". Se ve también
  con la tarjeta achicada.
### Corregido
- **Piezas de piso agregadas a la altura del entrepiso** (Leandro: "los pisos los veo unificados y en el segundo piso no
  pude poner: Transversal de piso · 0,55 m · Perfil C"): una transversal, tirante o borde de piso copiado de la planta
  baja y subido al entrepiso pasa solo a ser del piso 2 ("Transversal de piso 2", grupo Piso 2, su renglón), y sigue de
  hierro.
- **"Es de madera" cuando no lo es** (Leandro: "al figurar que es de madera (no es así) me lo quita"): con tirantes de
  madera en el piso 2, una pieza de piso con perfil elegido a mano, pasada a otro renglón o traída de la planta baja ya
  no se marca de madera (antes se dibujaba de madera y "Solo hierro" la sacaba).

## [1.176.0] - 2026-12-16
### Agregado
- **La tarjeta de una pieza dice de qué pared también es** (Leandro: "Borde de piso 2 · 4,30 m … también es parte de
  la pared Patio"). Un borde anotado en el piso (o piso 2, o una viga de cierre) que va en el plano de una pared ya
  contaba como de esa pared (firmeza, plano de la pared, elegir por pared), pero la tarjeta solo decía "Piso 2". Ahora
  dice "Piso 2 · también de Patio´".

## [1.175.0] - 2026-12-16
### Agregado
- **El proveedor cobra en múltiplos de 0,5 m** (Leandro: "el proveedor me cobra múltiplo de 0.5 metro"). En Materiales →
  el panel → "El proveedor cobra el largo en múltiplos de": cada pedazo se pide redondeado hacia arriba (4,57 → 5,00 m)
  en las tablas de cada pared, en el plano de cada panel y en el pedido. Lo de más cuenta como desperdicio.
- **Total del pedido de paneles** (Leandro: "también necesito el cálculo del total"): metros lineales, m² y, si el panel
  tiene precio con el proveedor elegido, el total en pesos.
- **Adónde va lo que sobra de una tira cortada a lo largo** (Leandro: "esa tira cortada me genera mucho desperdicio"):
  la tira que da su retazo dice "♻ lo que sobra (0,60 m) va a Calle, tira 5 (0,40 m); quedan 0,20 m", en la tabla y en
  el plano de cada panel.
- **"Montala al revés"**: si montando una pared (o el techo) desde el otro lado se compra menos, la tabla de paneles lo
  sugiere con un botón que lo cambia.
- **Desde "Ver antes" a la tira** (Leandro: "tampoco lo veo fácil para llegar desde imprimir / exportar"): tocar una
  tira o un panel en la vista previa cierra la vista previa, va a Planos, abre esa pared (dibujo y paneles), baja
  hasta ella y la marca en el 3D.
### Corregido
- Las cuentas de cada pared con retazos entre paredes: la tira que sale de un retazo ya no se cuenta como comprada, y
  lo que se usa del retazo ya no se cuenta como tirado ("se tiran X m²" ahora es lo que de verdad se tira).

## [1.174.0] - 2026-12-16
### Agregado
- **Ver antes de imprimir o mandar** (Leandro: "quiero verlo para chequear antes de enviar / exportar"). En Imprimir /
  Exportar, el botón "👁 Ver antes" muestra en pantalla las hojas tal cual salen (como hojas A4 blancas), con una barra
  arriba: "Cambiar qué sale", "Excel", "Imprimir / PDF" y ✕ (o Esc) para volver.
- **Tocar un panel en Planos lo marca en el 3D** (Leandro: "y al editar, que me marque sobre el 3D en qué panel estoy
  editando"): tocando una tira en el dibujo de la pared, o un panel en "Plano de cada panel", el 3D la marca y abre su
  tarjeta (tipo, tira n de N, medidas, cortes). Si los paneles estaban apagados, se prenden.

## [1.173.0] - 2026-12-16
### Agregado
- **Pedido de paneles con cantidades** (Leandro: "¿cómo puedo exportar solo los paneles de revestimiento y sus planos?…
  detallando cantidades"). En Imprimir / Exportar → "Para quien cotiza paneles" (y en Planos con "Para el proveedor de
  paneles"), antes de los planos de cada paño sale el pedido por tipo de panel: cuántas tiras de cada largo, sus m², el
  total, si se cobra por tira entera cuántas tiras enteras, y qué no se compra (sale de retazos o de recortes).
### Cambiado
- **Lo angosto sale de recortes** (Leandro: "muchos paneles tienen un lado fino de 8 cm, que es la parte que va el caño
  estructural; eso lo puedo hacer con recortes"): una tira cortada a lo largo o un relleno al costado de una abertura
  más angosto que 15 cm no se compra: dice "de recortes". Se cambia en Materiales → el panel → "Tira o relleno más
  angosto que esto" (0 = se compra todo). Baja el pedido y el presupuesto.

## [1.172.0] - 2026-12-13
### Agregado
- **Plano de replanteo** (Leandro: "falta el plano con las cotas de dónde empieza la escalera, la mesada y el baño"). En
  Planos → la planta baja (y la del piso 2), el dibujo trae la escalera (escalones, compensados y descansos, con el
  escalón 1 en verde) y, en verde, las cotas de cada cosa a la cara de adentro de la pared más cercana, a lo largo y a lo
  ancho: escalera, mesadas, tabiques (el baño) y muebles apoyados en el piso (inodoro, ducha, heladera…). Abajo, la
  parte "Replanteo: dónde va cada cosa" lo pone en una tabla para llevar a la obra. También sale al imprimir.
### Notas
- planos.js: escaleraEnPlanta, cotasDeReplanteo (a la pared más cercana en x y en y, desde la cara de adentro =
  medio ancho de columna); vista de planta con `escalera` y `replanteo`. Planos.jsx: TablaReplanteo.

## [1.171.0] - 2026-12-13
### Cambiado
- **"Calcular por la base" pasa a ser "¿Cuánto lugar tenés en el piso?"** (Leandro: "esto no es claro: base, largo del
  larguero, piso de abajo, piso de arriba…"): una sola medida, el lugar en el piso desde el borde del piso 2; la altura
  es la de "Termina" (arriba). La tabla dice alzada, pisada y si es cómoda; "Usar esta" cambia la alzada y la pisada.
- En "Armar la escalera", el **espesor de la madera** y una nota: la alzada va de arriba de una madera a arriba de la
  siguiente, la madera no la cambia (baja los hierros y cambia el largo del larguero) (Leandro: "¿en la alzada ya
  calcula el alto de la madera?").
### Arreglado
- **La tabla "Largo de los largueros según la madera"** (Leandro: "al seleccionar distintos no los cambia"): tocar una
  fila elige esa madera.
- **El cartel de avance y firmeza tapaba lo de abajo del panel** (Leandro: "me queda tapado por el indicador, creo que
  también tapa otras funciones"): el panel deja lugar abajo para que lo último se pueda subir por encima del cartel.

## [1.170.0] - 2026-12-13
### Cambiado
- **Armar la escalera, simple** (Leandro: "la escalera me deja poner muchos datos… es confuso y no se arma como quiero.
  Debe ser más sencillo ingresar alto de alzada y largo de pisada, y dónde termina (piso 2, pegada al borde o
  ingresando altura), para qué lado baja, y si no entra la app me avisa y pregunta cuántos dobleces: 1 en L, 2 en U,
  3 en espiral"). Arriba de la tarjeta: alzada, pisada, termina (pegada al borde del piso 2 o a una altura que se
  escribe), baja hacia y dobleces; abajo, cuántas alzadas y pisadas salen, si es cómoda y si entra. Si no entra: "se
  pasa X m de la pared …" y "Probar con dobleces" arma la escalera con 1, 2 y 3 dobleces y dice cuál entra (y si
  queda poco paso libre); un toque la elige. Lo demás (ubicación exacta, descansos, estructura, madera, compensada,
  calcular por la base) quedó en "Más opciones", cerrado. El dibujo de la planta va arriba.
- "Huella" y "Contrahuella objetivo" pasan a llamarse **Pisada** y **Alzada**.
### Arreglado
- **Mover la escalera acortaba un solo larguero** (Leandro: "cuando selecciono mover la escalera, solo acorta un
  larguero"): con 2 largueros, lo hecho a mano en uno (correrlo, recortarlo, su medida real) vale también para el otro,
  salvo que el otro tenga lo suyo.
### Notas
- escalera.cuantoSeSale (resumen.entra; 2 cm de margen); estructura: gemeloDeLarguero, conLarguerosGemelos,
  medidasRealesGemelas. App pasa probarEscalera(cambios) al panel.

## [1.169.0] - 2026-12-13
### Agregado
- **Escalera compensada, decidida en el plano** (Leandro: "si es necesario los primeros se deben doblar", con la foto de
  una escalera compensada; "cuántos, hacia dónde y el lado angosto lo debo decidir en el plano"). Arriba del dibujo de
  la planta: "Doblar los primeros escalones", hacia qué pared de costado, cuántos (− / ＋) y el lado angosto de cada uno.
  Los compensados se reparten como lo hace el herrero: el lado angosto parejo del lado del giro, el de afuera parejo
  dando la vuelta a la esquina, y una línea de una marca a la otra. Muestra la pisada en el medio (por donde se camina),
  el lado de afuera y a cuánto queda el primer escalón de la pared; avisa si se pasa de la pared o la pisada queda
  incómoda. En la planta y en el 3D se ven las maderas en abanico; el larguero recto termina donde empiezan.
  La estructura de los compensados (dónde apoya cada uno) queda para después.
### Arreglado
- **Los bordes son también de su pared** (Leandro: "el borde de piso también es parte de la pared del patio… eso pasa en
  varias paredes, al igual que los pisos / techo"): el borde de piso, el del piso 2, la viga de cierre, el borde del
  techo y la viga o correa de la punta se eligen con la pared contra la que van (y siguen en su piso o techo); la solera
  de cada pared también es del techo.
- **Piezas anotadas en la pared equivocada** (Leandro: "tengo horizontales (fajas) en la pared del frente y me figuran
  como que son de la pared del vecino"): una pieza que está en el plano de otra pared pasa a ser de esa pared en todo
  (nombre, elegir por pared, firmeza, planos). En su proyecto: agr:9, agr:16, agr:26, agr:32 y los sostenes de agr:16 y
  agr:26 (anotados en Vecino, están en el Frente) y agr:14 (de Frente a Patio´).

## [1.168.0] - 2026-12-13
### Agregado
- **Escalera con soportes a lo largo de la pisada** (Leandro: "los soportes de los peldaños los soldaré sobre el larguero
  con la profundidad de la pisada; el peldaño apoya sobre todo el lateral. Yo debo ingresar el espesor de la madera,
  alzada y pisada; el sistema calcula el largo del larguero (desde la estructura del piso) y dónde inicia el larguero",
  "desde una pared"; con fotos de una escalera de 2 largueros de caño y tablones). Con 2 largueros, "Los peldaños van" →
  "entre los largueros, sobre soportes a lo largo (de la pisada)":
  - cada escalón apoya en 2 soportes horizontales de la profundidad de la pisada, uno contra la cara de adentro de cada
    larguero, que lo cruza por el medio; la cara de arriba del soporte queda justo debajo de la madera;
  - el larguero apoya abajo sobre la ESTRUCTURA del piso (sin la placa), con corte horizontal, y arriba termina a plomo
    contra la cara de la viga de cierre;
  - "El larguero (con soportes a lo largo)": se escribe espesor de la madera, alzada y pisada; muestra las alzadas reales
    (la altura repartida en partes iguales), el largo por la cara de arriba (punta larga), por abajo y por el eje, el
    ángulo, y dónde arranca: a cuánto de la viga de cierre y de la cara de adentro de la pared hacia la que baja.
    Avisa si no entra recta o si queda poco lugar al pie.
### Notas
- escalera.js: peldanos 'soportes', medidasDelLarguero; estructura.js: estructuraDePiso y medidas apoyo/medioColumna.
- Pendiente: escalera compensada (los primeros escalones doblados), como la foto de Leandro.

## [1.167.0] - 2026-12-10
### Cambiado
- **Los paneles atornillados se cuentan con sus tornillos** (Leandro: "¿está calculando bien la resistencia de los paneles
  atornillados?" · "estoy totalmente en desacuerdo que los paneles no le den más resistencia" · con la ficha del Cover LS:
  tornillos en cada perfil que cruzan, una cresta sí y una no, sin costura, 30 mm · "los tornillos en la parte baja (no
  cresta) sujetan mejor: en la cresta tendrían movimiento en ese espacio sin nada"). Antes era un número fijo (300 N/mm
  por metro de pared). Ahora:
  - cada tornillo es un resorte según lo que queda "en el aire": en el valle atraviesa 30 mm de espuma con la cabeza
    apretada; en la cresta, 68 mm con la cabeza apoyada en la cresta hueca (como un voladizo): unas 20 veces más blando;
  - cada panel (1 m) es una chapa que, cuando la planta se tuerce, hace correr sus tornillos sobre los perfiles (bordes de
    piso, fajas, solera, dintel, alféizar, también la solera inclinada); las aberturas lo cortan; con costura, los
    paneles de al lado trabajan juntos;
  - planta por planta, sumado a la estructura de esa planta, y las plantas en serie.
- En Paredes → "¿Qué tan firme queda?" → **Paneles atornillados**: cómo van (cresta o valle, tornillos por metro,
  costura, espesor, alto de cresta, o el dato del fabricante) y una tabla por pared comparando "como los cargaste", "en
  el valle" y "en el valle y con costura". "Terminada con paneles" del cartel usa esto y dice cómo van.
### Notas
- motor/panelesAtornillados.js (rigidezDeTornillo, rigidezDePanelesEnPlanta, filasDeTornillos); rigidezDeLaObra acepta
  `{ paneles }` (sin eso, el número por metro de antes). params.panelesAtornillados.

## [1.166.0] - 2026-12-10
### Agregado
- **Piso 2 "Igual que la planta baja"** (Leandro: "el piso del segundo piso me quedó de madera con tirantes y será igual
  que el de abajo"). En Estructura → Pisos y entrepiso, si el piso 2 no es como el de abajo, un aviso dice en qué difiere
  y un botón lo iguala de un toque: tirantes (hierro/madera), separación de tirantes y de transversales, cubierta y su
  espesor, cómo se arma (qué queda entero, al ras o eje, borde con tirantes) y el perfil de tirantes y transversales.
  No toca la altura del piso 2, dónde apoya ni sus columnas.
### Notas
- motor/piso2Igual.js (piso2IgualAlDeAbajo: cambios de params + perfiles del catálogo, solo lo distinto).

## [1.165.0] - 2026-12-10
### Agregado
- **Las sugerencias de firmeza dicen qué agregar y dónde** (Leandro: "no veo claro qué debería agregar, ni vertical, ni
  horizontal ni jabalcón"). Debajo de cada opción, pieza por pieza: "＋ Jabalcón (diagonal corta) de 1,19 m · de 3,29 a
  4,06 m de la esquina izquierda · de 0,20 a 1,11 m de alto" (medido como las aberturas: mirando la pared desde afuera).
- **La planta floja, vano por vano** (entre columnas): qué tiene cada vano (abertura, ya trabado, libre) y qué se puede
  hacer: "de 0,00 a 1,03 m está libre: con una vertical en 1,03 m queda un vano donde entra una diagonal", "arriba de
  la abertura quedan 1,28 m: entran jabalcones cortos", o si la pared no tiene columnas en el medio.
- **Lo que más ayudaría pero no entra**, con contra qué choca ("pasa por la abertura de 1,03 a 4,03 m") y "Ver".
- Una nota de por qué: lo que traba es lo que va en diagonal; verticales y horizontales sirven para hacerle lugar.
### Notas
- motor/refuerzosEnPalabras.js (marcoDePared, lugarEnLaPared, describirTraba, trabasNuevas, refuerzoEnPalabras,
  vanosDeLaPlanta). sugerenciasDeFirmeza recibe las piezas de hoy y estructura.paredes; App devuelve piezasVariante.

## [1.164.1] - 2026-12-10
### Arreglado
- **Mover un sostén vertical no se guardaba** (Leandro: "al mover un Sostén vertical · 0,65 m · Perfil C… no lo guarda
  como lo moví"). Los sostenes se arman después de lo hecho a mano y su edición se guardaba pero no se aplicaba (tampoco
  el perfil ni sacarlo). Ahora se aplica y se listan en Piezas a mano. Ojo: lo que guardaste mientras no andaba aparece
  de golpe (en tu proyecto, `sost:horiz:C:1:1` queda 1 m corrido hacia adentro).

## [1.164.0] - 2026-12-10
### Agregado
- **Elegir varias piezas y dejarlas como "Pared Frente"** (Leandro: "algunas van a coincidir en dos o más"; eligió que
  cuente para todo y que se sumen). En la barra de las piezas elegidas: "Están en: Frente 4 · Calle 1" y "Pared de las
  N…" con ＋ Sumar a una pared (quedan también en las suyas), − Sacar de una pared y ↺ Volver a como las arma la app.
  Cuenta para "Elegir todas las de…", la firmeza de cada pared, los planos de cada pared, el resaltado y las eliminadas
  por pared. El revestimiento no cambia (sale de dónde están las piezas). Se ve y se deshace en Piezas a mano →
  "Cruces, empalmes y paredes elegidos".
### Notas
- motor/paredesAMano.js (params.paredesAMano = { idBase: { suma, saca } }; conParedesAMano, cambiarParedesAMano), se
  aplica al final de generarEstructura. gruposDeObra.paredesDePieza y planos.esDeLaPared respetan paredManual/paredSacada.

## [1.163.0] - 2026-12-10
### Agregado
- **Desde dónde se mide el antepecho** (Leandro: "las ventanas están medidas desde la cara inferior del borde de piso,
  para calcular revestimiento"). En Paredes, arriba de todo: "El antepecho de las ventanas se mide desde" la cara de
  abajo del borde, el eje (como hasta ahora) o la cara de arriba. Lo escrito no se toca: la app lo cuenta desde el eje
  solo para armar la obra (3D, huecos de los paneles, revestimiento). Las tablas e impresiones muestran el número medido;
  el campo dice desde dónde ("Antepecho (desde la cara de abajo del borde)"). Las puertas no cambian.
- **"Medidas para la obra" de una horizontal, desde la cara del borde que elijas** (Leandro: "los marcos de ventanas
  están a 115 cm de la cara superior del borde de piso"): cara de arriba (queda elegida), eje o cara de abajo.
- **Eliminadas por pared** (Leandro: "no veo cuál es la que eliminé; debería poder ver por pared las piezas
  eliminadas"). En Piezas a mano las eliminadas van plegadas por Frente, Patio´, Vecino, Calle, Planta baja, Entrepiso,
  Techo, Escalera…, con cuántas son y "Restaurar las N de …". Los bordes del piso 2 van en la pared contra la que están;
  las que ya no existen, en la pared de su nombre.
- **"🔥 Soldar" en "Cómo termina cada punta"** (Leandro: "debería poder seleccionar 'soldar' o algo similar… Punta
  arriba: No toca otra pieza"). Si la punta apoya de costado en otra, lo dice ("va soldada ahí"); si le faltan o sobran
  cm hasta una pieza que cruza su línea, botón "🔥 Soldar a la …"; si no, qué tiene más cerca y a cuántos cm. En un
  jabalcón de la app, ahí mismo "📌 Fijar los jabalcones como están" (antes solo estaba en Estructura → Planta y altura).
### Notas
- motor/antepecho.js (corrimientoAntepecho, aberturasParaLaObra con `cruda` y `antepechoMedido`, aberturaCruda);
  App usa `aberturasObra` para todo lo que arma la obra y guarda siempre la abertura cruda.
- motor/gruposDeObra.js: grupoParaListar. motor/puntasSueltas.js: comoSoldarPunta.

## [1.162.0] - 2026-12-10
### Agregado
- **Qué es cada cosa en los dibujos** (Leandro: "en planos, al poner el cursor arriba debería marcar qué panel es…
  nombre y medidas", y lo mismo en el resto de la app). Pasando el cursor (o tocando, en el celular) se resalta y abajo
  del dibujo sale su nombre y medidas: cada tira de panel de las paredes y del techo (y los pedazos), las aberturas, cada
  figura de "Plano de cada panel", las placas de OSB/fenólico del piso, pilotines, mesadas y muebles de las plantas, los
  escalones y descansos de la escalera, y el lote, la casa y lo que hay en la implantación.
- **Las tarjetas de planos por partes desplegables** (Leandro: "cada card plano debe tener sus distintas partes
  desplegables"; en todas, arrancando cerradas): Dibujo, Piezas, Aberturas, Revestimiento, Paneles, Plano de cada panel;
  en las plantas, el despiece de placas, la implantación y cada instalación. Se acuerda cómo quedó cada una. Al imprimir
  salen todas abiertas.

## [1.161.0] - 2026-12-10
### Arreglado
- **La firmeza ya no cuenta jabalcones que no están unidos** (Leandro: "hay jabalcones en la pared del frente que no se
  unen a la solera superior y creo que eso me hace calcular mal la firmeza"). Un jabalcón, diagonal o riostra con una
  punta suelta no traba nada: se saca de la cuenta y el panel de firmeza avisa cuántos y de qué paredes ("Pegalos en
  ⚠ sin soldar del 3D y la firmeza sube").
### Cambiado
- **En el celular se puede seleccionar el texto de la tarjeta** (Leandro: "al ser móvil no puedo seleccionar lo que
  tiene escrito"): la tarjeta se arrastra solo desde la manija ⠿ (doble toque: a su lugar).
- **"✓ Puesta" con el día ahí mismo** (Leandro: "debería dejarme cambiar la fecha ahí, más sencillo"): en la tarjeta de
  una pieza, una abertura o un mueble, el día se cambia en el mismo botón; ✕ le saca "puesta" (antes, tocar el botón
  la sacaba sin querer).
### Agregado
- **Al arrastrar un perfil, la distancia a la cara del de al lado** (Leandro: "debería decirme la distancia a la cara
  más próxima del siguiente perfil"): en el cartel, "a 12,5 cm de columna" (o "pisa…" si se superponen).
- **"↔ Que pase entera (sin cortes)"** en la tarjeta de una pieza cortada en tramos (Leandro: "no me deja editarla y quedó
  con un corte que no corresponde"): queda una sola pieza que se estira y se mueve.
- **"⚠ Sobresale X cm del techo/de la pared"** en la tarjeta de la pieza (Leandro: "una columna editada sobresale del
  techo"), con "Meterla adentro".

## [1.160.0] - 2026-12-10
### Agregado
- **Peldaños entre los largueros** (Leandro: "quiero los largueros al lateral de la escalera y los peldaños internos a
  los largueros"). Con 2 largueros, "Los peldaños van: entre los largueros (adentro) / encima". Entre: los largueros
  van por afuera del ancho (el ancho pasa a ser el libre entre ellos), a la altura de la madera (su eje por el medio de
  la madera) y cada apoyo va de un larguero al otro. La calculadora (base ↔ largo del larguero) y la tabla por madera
  lo tienen en cuenta.
### Cambiado
- "Medida desde la pared" cuenta hasta la cara de afuera del larguero (con los peldaños entre los largueros).
- El aviso de la unión con la viga de cierre sale una sola vez aunque haya 2 largueros.

## [1.159.0] - 2026-12-10
### Cambiado
- **Firmeza: mensajes más simples y con sugerencias** (Leandro: "no entiendo: cuando dice floja 50 %, ¿hay que agregar
  diagonales o quitar? Mejorá los mensajes, más sencillos de interpretar y que den sugerencias de mejora"). Arriba, qué
  es el %: cuánto aguanta de lo que hace falta (100 % o más = bien) y que para subirlo siempre se AGREGA. Cada pared en
  3 renglones: estado y cuánto le falta ("le falta 29 %", "aguanta solo 46 %: necesita 2,2 veces más"); qué pasa y
  dónde (qué planta); qué hacer, numerado, con lo que lograría cada cosa ("→ 🟡 103 % (alcanza)") y Ver/Aplicar. Si
  ninguna opción alcanza, dice qué sumar (correr una faja o ventana para una diagonal, paneles atornillados con su %).
### Agregado
- Entre las sugerencias, **un caño más grueso en las columnas** de esa pared (los 2 más grandes de la lista de perfiles
  que superen al de hoy), con lo que lograría.

## [1.158.0] - 2026-12-09
### Agregado
- **"Pegar" con un tramo de unión** (Leandro: "no me permite unir a los hierros que lo rodean"). Si alargar la pieza no
  alcanza (la vuelve a cortar una abertura o un cruce), "Pegar" agrega un tramo del mismo perfil desde la punta hasta la
  cara de la otra pieza (como pieza agregada, que no se corta sola). En su obra: la faja de Frente (12,5 cm hasta la
  columna) y el transversal del piso (27 cm) quedan unidos.
- **Sin arreglo, dice qué tiene más cerca**: "no toca nada: lo más cerca es la solera, a 6,2 cm arriba (hay que
  suplementarla o correr una de las dos)", en vez de "no hay con qué soldarla cerca".
- **Escalones que vuelan más allá de los largueros** (Leandro, con una foto: "esta forma quiero que tengan los
  escalones"): con 2 largueros, "La madera pasa de cada larguero (volado)": los largueros van más adentro y la madera
  apoya encima y sobresale.
- **"Que la escalera se arme sola otra vez"** (Leandro: "me sigue moviendo solo una zanca… la otra no la mueve, ni cuando
  cambio la escalera"; "cuando cambio el tipo de escalera no se actualiza la columna y los largueros"). Si hay hierros de
  la escalera agregados a mano, editados o con medida real (no se mueven con ella), la tarjeta lo avisa con un botón
  que los saca, y otro que además pasa a 2 largueros parejos. Ctrl+Z lo vuelve.

## [1.157.0] - 2026-12-09
### Agregado
- **1 zanca al centro o 2 largueros a los costados** (Leandro: "poniendo el largo total del larguero se mueve uno solo").
  En Escalera → Estructura, "Largueros (zancas)". Con 2, la app arma los dos (con sus parantes y su unión a la viga de
  cierre) y se mueven juntos con cualquier cambio. Antes el segundo era una pieza agregada a mano: no seguía al otro.
- **Calcular desde el largo del larguero**: en "Calcular por la base", "…o el largo del larguero": la app saca la base
  (Pitágoras, con la madera y los 10 cm debajo de los escalones) y arma la escalera con la opción más cómoda.
- **Grosor de los pisos a mano** (Leandro: "debería descontar el grosor de piso (lo debo ingresar a mano)"): en Escalera,
  "Grosor de los pisos (sobre la estructura)", abajo y arriba (placa, carpeta, cerámica…). Si no se escribe, el de la
  placa elegida.
### Arreglado
- **La medida real de un larguero ya no lo despega del entrepiso** (Leandro: "se despega del borde de piso del segundo
  piso y cambia las medidas; tampoco me permite que termine en la cara"). Con la medida real se corre su pie; la punta de
  arriba queda contra la cara de la viga de cierre y los escalones no cambian.

## [1.156.0] - 2026-12-09
### Agregado
- **Medir una abertura desde la cara de un perfil** (Leandro: "las aberturas también debo medirlas desde el exterior
  del perfil que seleccione, para calcular bien los paños"). En la tarjeta de la abertura (siempre a la vista, también
  achicada): lo que mide hoy a los perfiles más cercanos de cada lado ("a la izquierda columna 6 cm · a la derecha
  jamba 2 cm · abajo… · arriba…"), y "Medir desde": elegís el perfil (columna, jamba, faja, borde de piso…), su cara (la
  que mira a la abertura, el eje o la de atrás) y escribís la distancia: la abertura se corre a ese lugar (de costado
  o de alto). Así el antepecho se puede medir desde la cara de arriba del borde de piso. No cuentan mesadas ni tabiques.

## [1.155.0] - 2026-12-09
### Agregado
- **Ubicar la escalera midiendo desde una pared** (Leandro: "tampoco tengo para ingresar la medida desde bordes (y
  elegir cuál); la escalera la tengo"). En Estructura → Escalera, debajo de la ubicación: elegís la pared (las dos de
  las puntas del borde del entrepiso, desde su cara de adentro), si medís hasta el costado o el centro de la escalera, y
  escribís la distancia; la app la pasa a "Posición sobre el borde". Muestra cómo está hoy desde las dos paredes.
### Cambiado
- **El piso terminado sale de lo que tiene cada piso** (Leandro: "el piso de arriba no lleva tirantes de madera, es un
  fenólico de 18 mm"). La escalera ya no usa 9 cm fijos: suma medio borde de piso (los de adentro van al ras), los
  tirantes si van apoyados encima (de madera o de hierro) y la placa (OSB 18 mm o fenólico con su espesor). Con su
  proyecto del 8/12 (tirantes de madera en el piso 2) la escalera subía 2,43 m; con hierro y fenólico de 18, 2,38 m.

## [1.154.0] - 2026-12-09
### Arreglado
- **Todos los escalones iguales, también el primero** (Leandro: "no puedo seleccionar que los escalones midan todos lo
  mismo, no es funcional si son distintos"). La escalera arrancaba en el eje de la estructura del piso de abajo (la
  elevación), no en el piso terminado: el primer escalón quedaba ~9 cm más bajo que los demás. Ahora va de PISO
  TERMINADO a PISO TERMINADO (9 cm sobre la estructura en los dos pisos, el mismo valor que usan muebles y tabiques):
  la altura automática es la del piso 2 y todas las alzadas son iguales. El resumen lo dice ("todas iguales, la primera
  y la última también").
### Agregado
- **La calculadora con las alturas de los pisos** (Leandro: "debería ingresar distancia de larguero, altura del piso de
  abajo, altura final del piso superior y que me muestre cuántos escalones y qué alzada y pisada tendrían"). En
  "Calcular por la base": la base, el piso de abajo terminado y el piso de arriba terminado (medidos desde la misma
  referencia). Muestra la altura a subir y, al cambiar cualquiera, arma la escalera con la opción más cómoda (cuántos
  escalones, alzada, pisada y larguero). Si tu medida no coincide con el piso 2 del modelo, lo dice y usa la tuya.

## [1.153.0] - 2026-12-09
### Cambiado
- **Escribir la base cambia la escalera** (Leandro: "Base: del arranque a la cara de afuera del borde del piso 2 — no
  cambia la escalera"). Antes la base solo llenaba la tabla y había que tocar "Usar esta". Ahora, al escribirla, la
  escalera se arma sola con la opción más cómoda (★) y dice cómo quedó ("13 alzadas de 18,3 cm y 12 pisadas de 25 cm,
  larguero 3,69 m"). Si ninguna opción entra (pisada fuera de 20 a 40 cm), avisa y no cambia nada. "Usar esta" sigue
  para elegir otra.

## [1.152.0] - 2026-12-09
### Cambiado
- **Tocar una pieza solo la elige** (Leandro: "al tocar muevo piezas sin querer"). Para moverla o estirar sus puntas
  hay que prender "✥ Mover" (ahora arriba, en la tarjeta, junto a "Marcar puesta"); se apaga solo al elegir otra pieza.
  Las bolitas naranjas de las puntas aparecen solo con "Mover" prendido.
- **La zanca de la escalera termina contra la viga de cierre** (Leandro: "falta la unión entre zanca de escalera y viga
  de cierre de entrepiso"). Bajando perpendicular al borde, la última contrahuella va al ras de la cara de afuera de la
  viga de cierre (antes, en su eje: la zanca se metía adentro de la viga) y ahí se suelda: con "🔥 Soldaduras" se ve el
  cubito. Si la zanca la toca menos de 1,5 cm en alto, la escalera avisa que hace falta un taco o una chapa.
### Agregado
- **Calcular la escalera por la base** (Leandro: "ingresando la base de la escalera con la distancia al exterior del
  borde de piso, que me dé el largo de los largueros y cómo cambia la medida de pisada y alzada"). En Estructura →
  Escalera: escribís la base (del arranque a la cara de afuera del borde del piso 2) y ves, para 2 escalones menos a 2
  más, la alzada, la pisada, la regla de comodidad (✓/✗), el largo del larguero y su ángulo; ★ la más cómoda; "Usar
  esta" la aplica.
- **Volver a poner los tramos sacados** (Leandro: "me faltan horizontales donde saqué tramos… la solera me llega hasta
  la mitad, no puedo cambiar el tamaño de la existente"). Si a la pieza elegida le sacaste un tramo, la tarjeta lo dice
  ("✂ Le sacaste un tramo: por eso no llega hasta el final") con "↩ Volver a ponerlo". Estirarla no pasa del corte.
### Arreglado
- Eliminar una pieza ya eliminada la anotaba repetida en la lista (había tramos anotados 4 veces).

## [1.151.0] - 2026-12-09
### Agregado
- **Madera del peldaño y largo de los largueros** (Leandro: "necesito sacar el largo total de los largueros teniendo
  en cuenta que no sé el alto de la madera del peldaño"). En Estructura → Escalera: el espesor de la madera (con
  botones 1", 1 1/2", 2", 2 1/2" y 3") y la tabla "Largo de los largueros según la madera", con cada larguero, el
  total y el ángulo del corte contra el piso. Un larguero agregado a mano paralelo al de la app cuenta como "igual".
  Si el larguero tiene medida real cargada, la tabla igual muestra la del cálculo (y avisa la medida real).
### Cambiado
- La altura de cada pisada es la de ARRIBA de la madera: la estructura (apoyos, zancas, marco del descanso) baja el
  espesor de la madera. Así todas las contrahuellas quedan iguales con cualquier madera (antes la madera iba encima y
  el primer escalón quedaba 5 cm más alto que los demás). El larguero que arranca en el piso se acorta 1/seno(pendiente)
  por cada cm de madera (con su escalera: 1,7 cm por cm).

## [1.150.0] - 2026-12-09
### Agregado
- **Puntas sin soldar** (Leandro, con una captura: "¿qué hay de perfiles que no los veo soldados a otros? Como por
  ejemplo: Jabalcón · 0,72 m · … · Calle · editada"). La app revisa cada punta de cada perfil: si no toca ningún otro
  (no hay dónde soldarla), aparece el botón "⚠ N sin soldar" en el 3D; tocándolo, la lista (qué pieza, qué punta y
  cuánto le falta hasta qué) con "Ver" y "Pegar", y una bola roja en cada punta (también con "🔥 Soldaduras"). En la
  tarjeta de la pieza elegida se avisa lo mismo. "Pegar" prueba armar la obra con el arreglo (subir el jabalcón por su
  columna hasta la cara de la viga o solera, alargar la punta, o volver a poner el tramo que se había sacado) y solo lo
  aplica si de verdad queda soldada; si no, explica qué hacer a mano. No se revisan muebles, tabiques, tirantes de
  madera, piezas apoyadas (correas sobre vigas), aleros ni la escalera sin tocar.
- En su obra (archivo del 8/12) encontró 5: el jabalcón de arriba de Patio´ (le faltan 16,9 cm hasta la solera
  inclinada), uno de columna bajo el entrepiso (8,5 cm), un transversal del piso (27 cm hasta un tirante corrido) y dos
  fajas que terminan en el borde de una abertura sin jamba (Frente y Calle). Los dos jabalcones se pegan solos.

## [1.149.0] - 2026-12-09
### Agregado
- **Elegir de un toque por pared, piso, techo…** (Leandro: "seleccionar varias piezas para agrupar por pared Frente y
  poder alinearlas todas… por pared, clasificando por grupos, como así también pisos y techo; las columnas de esquina
  son parte de dos paredes"). En Varias: "Elegir todas las de…" (Frente, Patio´, Vecino, Calle, Planta baja, Entrepiso,
  Techo, Escalera, Tabiques, Mesadas, con cuántas piezas tiene cada uno) y "solo columnas / horizontales / jabalcones /
  jambas y sostenes"; "＋ Sumar" agrega otro grupo. La pared de una pieza sale de dónde está de verdad: la columna de
  esquina es de las dos y una agregada mal anotada va a la pared en la que está.
- **📐 Alinear** las elegidas ("todo lo posible, pero ordenado y simple"): dice antes cuánto hay que corregir ("6 fuera de
  plomo, hasta 1,9 cm · 2 filas con desnivel, hasta 2,2 cm") y "✓ Alinear todo" pone cada pieza de pared en el plano
  de su pared y cada fila de horizontales a nivel. Las piezas que arma la app sin tocar son el diseño y marcan la
  altura; se corrigen las agregadas y las editadas. Con "y marcarlas puestas" quedan puestas ese día y con medida ✓.
  "Solo plomo" / "Solo nivel" por separado; "Todas a una misma altura" quedó plegado debajo.
### Cambiado
- **Los ángulos, como se venden y en mm** (Leandro: "los ángulos se venden: ÁNGULO 1 1/4 X 1/8; la calculadora debe
  mostrarlo en pulgadas y en mm"): "Ángulo 1 1/4" x 1/8" (31.75 x 3.2 mm)". En los botones cortos: "Áng. 1 1/4" x 1/8"".
### Arreglado
- Una agregada partida en tramos (agr:9~1, agr:9~2) se corría el doble al "Colocar entre perfiles" o nivelar.
- Un sostén colgado de una faja que también se corre ya no se corre aparte (quedaba corrido el doble).

## [1.148.0] - 2026-12-09
### Cambiado
- **La tarjeta de la pieza elegida tapa mucho menos** (Leandro: "class=seleccion sigue siendo molesto y tapa bastante").
  De entrada es compacta: el título y lo de todos los días (puesta, medida ok, nivelar, imán). "⋯" muestra el resto
  (caño, editar, medidas) y se acuerda. Se arrastra desde el título a donde moleste menos (se acuerda; doble clic en el
  título la vuelve a su lugar). Sin el mouse encima es más transparente. Vale para piezas, aberturas y muebles.
- **"↔ Alinear a…" pasa a "⎯ Nivelar arriba"** (Leandro: "no veo útil lo de alinear, podría mejorarse para seleccionar
  varias y poder alinear la parte superior para registrar que están puestas a nivel"). En Varias: cuánta diferencia hay
  hoy entre las caras de arriba, "A la más alta", "A la más baja", "A la que toque…" o "a esta altura", y la casilla
  "y marcarlas puestas a nivel" (quedan puestas ese día y con medida ✓). Todo en un solo cambio (Ctrl+Z lo vuelve).
  En la tarjeta de una horizontal: "⎯ Nivelar con…". Solo suben o bajan; las que no son horizontales no se tocan.

## [1.147.0] - 2026-12-09
### Agregado
- **Filtro de compras por parte de la obra y por corralón** (Leandro: "me falta un filtro de materiales por obra, el
  pozero me pidió materiales que compré en otro corralón, quiero agregarlos y diferenciarlos, como los de los pilotines y
  la estructura"). En Obra → Compras hechas: botones "Para qué" (Todo / Estructura / Pozo séptico / Pilotines…) con lo
  gastado en cada uno, y "Dónde" para elegir el corralón. Muestra solo esas compras con su total; si una compra mezcla
  partes, dice cuánto es de la parte elegida. "+ Compra para Pozo séptico" ya la crea con esa parte (y el corralón, si
  está elegido). Agrupa sin importar mayúsculas ni espacios.

## [1.146.0] - 2026-12-09
### Agregado
- **Registrar puestas las aberturas, muebles, sanitarios y demás** (Leandro: "tampoco puedo registrar que instalé
  aberturas, también debo poder ingresar cuando llevé muebles e instalé sanitarios, y demás"). En la tarjeta de una
  ventana o puerta y en la de un mueble: "○ Marcar puesta" (queda hoy; el día se cambia). En Obra → Armado, arriba:
  aberturas, sanitarios, electrodomésticos, muebles, mesadas y tabiques, cada grupo con "puestos/total", su lista con
  casilla y día, y "Marcar las que faltan puestas hoy". Se guarda aparte del avance de los fierros (params.avanceObra).

## [1.145.0] - 2026-12-09
### Agregado
- **"↔ Alinear a…"** (Leandro: "los transversales del piso quedan desalineados, debo poder seleccionar 'alinear a:' y
  seleccionar a cuál se alinean"). En la tarjeta de una pieza y en la barra de Varias: tocás "Alinear a…" y después la
  pieza guía; las elegidas quedan en su misma línea (se corren de costado, el largo no cambia). Las que no van paralelas
  a la guía quedan como estaban (el aviso lo dice).
- **Altura de varias juntas** (Leandro: "seleccionar varios perfiles y estructurales e ingresar a qué altura están
  todos"). En la barra de Varias: "Altura de todas (cara de arriba)", desde el piso o el piso 2; cada horizontal sube o
  baja para que su cara de arriba quede ahí. Las verticales no se tocan.

## [1.144.0] - 2026-12-09
### Arreglado
- **Al cambiar el Largo aparecían jabalcones** (Leandro: "estuve tomando medidas reales, cuando cambio Largo (lados A y
  C) se agregan jabalcones"). Los que arma la app se llaman por su lugar: al correrse las columnas, los sacados o
  editados volvían como nuevos (en tu obra, 29 de más al pasar de 7,40 a 7,35). En Estructura → Planta y altura, si hay
  jabalcones de la app, un aviso con **"📌 Fijarlos como están"**: pasan a ser piezas tuyas tal como están (con sus
  cortes en ángulo, su caño y si están puestos) y no cambian más al tocar medidas.
- Un jabalcón achicado hacia su esquina (recortado en obra) cuenta como "ese jabalcón" en la lista de la columna.
### Agregado
- **"📐 ＋ Jabalcón (2 puntos)"** en la barra del 3D (Leandro: "al crearlo debo marcar los dos puntos y luego ingresar
  medidas reales"): tocás el primer punto (la columna) y el segundo (la viga, el piso o la faja). Queda de cara a cara,
  cortado en ángulo (la tarjeta dice los grados y el lado largo), y queda elegido para cargarle la medida real.
- **"＋ Jabalcón"** arriba en la tarjeta de una columna: abre la lista de jabalcones que entran en esa columna.

## [1.143.0] - 2026-12-08
### Agregado
- **"🚷 Sin gente ni muebles"** en la barra del 3D (Leandro: "debo poder desactivar la capa de personas y muebles, que
  queden estructura y aberturas"). Un toque saca personas, perros y muebles; queda la obra con sus aberturas. Se acuerda.
  En Capas → Interiores también está la casilla "Personas y animales".
### Arreglado
- **Con "Solo hierro" se elegían personas y perros invisibles** (Leandro: "clickeo sobre humanos o animales y es
  tedioso"). Las personas se ocultaban, pero el clic las seguía encontrando (el rayo del 3D mira cada malla, no si su
  grupo está oculto). Ahora, ocultas, no se pueden tocar.

## [1.142.0] - 2026-12-08
### Agregado
- **La firmeza sugiere jabalcones donde entran** (Leandro: "o que sugiera jabalcones"). Nueva sugerencia por pared:
  "Jabalcones en las columnas donde entran sin chocar (N)", con las fajas, el piso y las vigas: ni pegados a una ventana,
  ni cruzando otra pieza, ni encima de uno que ya está. En tu obra: Patio´ 71 % → 103 % (🟡) con 3; Calle 46 % → 54 %
  con 5. Con "Ver" se ven en rosa y "Aplicar" los suma (quedan en "Jabalcones de esta columna" de cada columna).
### Arreglado
- **Mover piezas en el 3D** (Leandro: "tampoco mueve las piezas que quiero mover"). Con 🧲 imán la pieza solo podía
  deslizar por UN apoyo (una faja, solo subir o bajar por la columna): arrastrada de costado no se movía. Ahora se
  desliza por el apoyo que va para donde arrastrás (la columna, el piso, la faja) y, si ninguno va para ese lado, se
  mueve libre.

## [1.141.0] - 2026-12-08
### Arreglado
- **Diagonales que cruzaban fajas y jabalcones** (Leandro: "me pide hacer una diagonal larga por arriba de un
  horizontal"). La sugerencia "Diagonales por planta" de la Calle proponía una de 3,15 m que cruzaba la faja nueva y dos
  jabalcones de las uniones (la revisión anterior no veía los que se ponían en la misma pasada). Ahora una diagonal por
  planta no cruza NINGUNA pieza de la pared (fajas, montantes, sostenes, jabalcones); solo puede tocarlas en sus puntas.
- Cuando no hay lugar para una diagonal, la sugerencia dice qué planta es la floja (Calle: la de arriba, 2,75 a 5,29 m,
  donde la ventana de 3 m ocupa casi todo; Patio´: la de abajo) y qué la puede ayudar.

## [1.140.0] - 2026-12-08
### Agregado
- **"＋ Igual en el vano de al lado"** (Leandro: "no me deja hacer el otro horizontal"). En la tarjeta de una horizontal de
  pared: un botón que pone una igual (misma altura y perfil) del otro lado de la columna, de cara a cara hasta la
  siguiente columna. En la Calle: la faja de 1,60 m del vano derecho (2,12 m). Antes no había forma fácil: el tramo
  derecho estaba eliminado y quedó oculto en Piezas a mano por el plano congelado, y duplicar y arrastrar con imán
  solo deja subir o bajar la pieza por la columna.
- **"☁ Subir ESTA versión al link igual"** (cartel rojo "Se guardó en este navegador, pero NO en el link… alguien guardó
  otra versión antes"). Pasa cuando otro dispositivo guardó en el link antes. El botón lee qué versión tiene la nube y
  guarda la de esta compu encima (lo del otro dispositivo sigue en ese dispositivo).

## [1.139.0] - 2026-12-07
### Arreglado
- **Refuerzos pegados a las ventanas** (Leandro, antes de aplicar "Diagonales por planta" en el Patio´). Las 2 diagonales
  que proponía pasaban con su eje a 1 cm de la ventana de la cocina y a 3,7 cm de la del baño: con el caño (4 cm a cada
  lado) y el contramarco, las atravesaban. La app solo miraba que el EJE no entrara al vano. Ahora:
  - los jabalcones de las uniones y las diagonales por planta no se ponen a menos de 10 cm de un vano (medio caño +
    contramarco + aire), ni cruzando un jabalcón que ya está;
  - las sugerencias de firmeza no ofrecen nada que quede pegado a una ventana o que la cruce (así salieron también las
    "Diagonales largas en las 2 esquinas" del Vecino y del Fondo);
  - el panel de firmeza avisa si alguna traba ya puesta pasa pegada a una ventana.
  En el Patio´ no hay lugar seguro para diagonales: lo que lo lleva de 🔴 35 % a 🟡 140 % son los jabalcones en las uniones.

## [1.138.0] - 2026-12-07
### Arreglado
- **Arrastrar una punta** (Leandro: "cuando arrastro una punta de un perfil no lo mueve, tampoco se acorta"). Desde la
  1.136, apretar sobre el caño (no justo en la bolita naranja) movía la pieza entera por su apoyo y el imán la volvía a
  dejar igual: parecía que no pasaba nada. Ahora, a menos de 28 px de una bolita en la pantalla, se agarra esa punta.
### Cambiado
- **Puesta, medida e imán arriba de la tarjeta** (Leandro: "el selector de instalada está lejos, debe estar más
  sencillo"). Lo primero de la tarjeta de una pieza: "○ Marcar puesta" / "✓ Puesta 07/12", "📏 Medida ok" y "🧲 Imán", de
  un toque. El día de puesta y la medida real siguen más abajo.

## [1.137.0] - 2026-12-07
### Cambiado
- **Vos elegís qué lleva jabalcón** (Leandro: "los sostenes verticales se agregan con jabalcones, yo debo poder
  seleccionar qué tiene jabalcón y qué no"). Los sostenes (de 80×80) contaban como columnas para "Jabalcones en todas las
  uniones" y recibían jabalcones solos: ya no. Y en la tarjeta de cualquier columna, montante o sostén, "Jabalcones de
  esta columna" lista TODOS los que entran, tildados los que ya están (automáticos, de la pared o agregados, con la
  marca de cuál es): destildar saca ese jabalcón (el de la app queda en Piezas a mano y se vuelve a poner tildándolo);
  tildar lo agrega.

## [1.136.0] - 2026-12-07
### Agregado
- **Arrastrar piezas sobre los perfiles** (Leandro: "las piezas debería poder moverlas en los perfiles, arrastrándolas").
  La pieza elegida se arrastra directo en el 3D, sin apretar antes "Mover" (un clic sigue siendo un clic: se mueve recién
  si corrés el mouse). Con 🧲 imán se desliza a lo largo del perfil donde apoya (un jabalcón sube o baja por su columna,
  un sostén corre por la faja, una faja por las columnas) y al soltarla sus puntas vuelven a apoyar. Sin imán se mueve
  libre y conserva el largo.
- **Contramarco a mano** (Leandro: "los contramarcos los pongo yo a mano… agregar jambas, moverlas y verificar las
  medidas"). En la tarjeta de una ventana o puerta: "＋ Contramarco a mano" agrega dintel, travesaño de antepecho y dos
  jambas del alto del vano (donde hay una columna pegada, esa hace de jamba) como piezas tuyas: se arrastran, se recortan,
  se marcan puestas y se verifican como las demás.
- **Aviso cuando la firmeza cambia de nivel** (Leandro: "siempre debe ir actualizando la rigidez… y alertar cuando cambia
  de nivel"). Si "terminada" u "hoy" pasa a otro color en alguna dirección del viento, arriba aparece unos segundos
  "⬆/⬇ Firmeza … de 🔴 floja a 🟡 aceptable (90 % → 120 %)".
### Arreglado
- **Lo viejo de ventanas borradas** (Leandro: "eliminá todo lo viejo"): las piezas eliminadas o editadas de ventanas que
  ya no existen quedaban para siempre en Piezas a mano como "ya no existe". Ahora se borran al borrar la ventana, y para
  las de antes, Piezas a mano tiene "Sacarlas de la lista".

## [1.135.0] - 2026-12-07
### Arreglado
- **Jabalcones repetidos** (Leandro: "hay jabalcones duplicados, no puede pasar eso"). Con "Jabalcones en todas las
  uniones" prendido, si recortabas, movías o ponías a mano un jabalcón, la app agregaba otro automático en el mismo lugar
  (buscaba uno con las puntas exactamente iguales). Ahora no pone uno donde ya hay otro ocupando ese lugar. Y un aviso
  "⚠ N repetidos" (abajo a la derecha) lista los que se pisan, con "ver" y "Sacar el de más": se queda el que ya está
  puesto en obra (o el que pusiste vos).
- **Sostén sobre una faja que tiene una mesada abajo** (Leandro: "no me deja agregar un sostén… no entra"). El fondo de la
  mesada (a 1,51 m) se tomaba como "la pieza de abajo" y quedaba pegado a la faja de 1,60 m. Ahora el sostén pasa la
  mesada y apoya en la pieza de la pared que sigue abajo; si de verdad no entra, el aviso dice cuál pieza y a qué altura.
- **Ctrl+C copia el texto marcado** (Leandro: "no me deja copiar los textos"): con una pieza elegida, Ctrl+C copiaba la
  pieza aunque hubieras marcado texto. Ahora, si hay texto marcado, se copia el texto.
- **Columnas que no volvían** (Leandro: "eliminé una columna… al volver a ingresar 3 columnas no aparece"). Al cambiar la
  cantidad o separación de columnas de una pared, las columnas de esa pared sacadas a mano vuelven. Además, la pared dice
  "N columnas sacadas a mano" con "Volver a ponerlas".
- **La barra de "Varias" molestaba**: ahora va abajo a la izquierda (no tapa la obra ni la leyenda) y se pliega a una línea.
### Agregado
- **Jabalcón en cualquier columna** (Leandro: "tengo que poder agregar jabalcones en cualquier columna, las paredes del
  baño"). En la tarjeta de una columna o montante: "➕ Jabalcón en esta columna", con los que entran (encima o debajo de
  cada horizontal que la toca, hacia cada lado). Van de cara a cara, con las medidas del jabalcón.
- **La firmeza cuenta las paredes de adentro**: las que tienen jabalcones o diagonales (el baño) suman a la dirección del
  viento que traban, y aparecen en la tabla como "Adentro (z = …)". Los jabalcones agregados a mano también cuentan en
  las paredes de una planta (antes solo los "abajo"/"arriba" de la lista de la pared).

## [1.134.0] - 2026-12-07
### Arreglado
- **Los jabalcones "se borraban una parte" al editarlos** (Leandro). No se borraban: los tapaban los paneles de la pared y
  el piso, y solo se veían las bolitas naranjas. Ahora la pieza elegida se dibuja encima de todo (un poco transparente),
  así se ve entera mientras la recortás, le cambiás el caño o la movés.
### Agregado
- **La leyenda de colores por perfil se pliega** (Leandro: "no se oculta y molesta en la pantalla"). Tocando "▾ Perfiles"
  queda solo "▸ Perfiles"; se acuerda aunque recargues.

## [1.133.0] - 2026-12-07
### Agregado
- **El caño, de un toque** (Leandro: "es complicado cambiar el tipo de caño"). Arriba de la tarjeta de cada pieza: "Caño:"
  con un botón por cada caño que más usás en la obra (el que tiene, marcado), "otro…" y "↶ el de su tipo". Al lado, "Lo
  mismo en las otras N" (las del mismo tipo en esa pared). Los mismos botones en la barra "Varias".
- **Mover una pieza arrastrándola** (Leandro: "deberían moverse como los electrodomésticos, y tener opción de imán o que
  conserven el largo"). En la tarjeta, "✥ Mover": se arrastra en el plano de su pared (o en horizontal), de a 1 cm, con un
  cartel de cuánto se corrió. "🧲 Imán": al soltarla cada punta se pega a la cara de lo que cruza (a menos de 30 cm) y el
  largo se adapta; sin imán conserva el largo.
- **Supr / Delete** elimina la pieza elegida (Leandro: "el botón Delete debe eliminar la pieza"); Ctrl+Z la vuelve.

## [1.132.0] - 2026-12-06
### Agregado
- **Jabalcones medidos con el formato viejo, a volver a medir** (Leandro: "con los ya instalados reemplazalos por el nuevo
  formato de jabalcones y ponelos para que verifique las medidas"). En Obra → Armado, un aviso lista los jabalcones con
  medida verificada o medida real de antes de la v1.126 (de eje a eje), con su lado largo y sus cortes; "Pasarlos al
  formato nuevo y volver a medirlos" les saca la medida ✓ y la medida real vieja: siguen puestos (con su día) y pasan a
  "sin medida ✓". Aparece una sola vez.
### Arreglado
- **Un jabalcón acortado quedaba flotando** (Leandro: "no se vuelve a apoyar en la columna o viga"): al recortarlo (en el
  formulario, arrastrando su punta o con la medida real) ahora se achica hacia la esquina que forman la columna y el piso o
  la viga: mismo ángulo y sigue tocando las dos caras, con sus cortes en ángulo.

## [1.131.0] - 2026-12-06
### Agregado
- **Arrastrar las puntas de un fierro en el 3D** (Leandro: "tampoco puedo mover los fierros, debería poder arrastrar las
  puntas y terminar decidiendo dónde empieza y dónde termina"). Al elegir una pieza aparece una bolita naranja en cada
  punta: se arrastra a lo largo de la pieza, con un cartel con el largo, y se engancha (a menos de 5 cm) a la cara o al eje
  de lo que cruza ("cara de columna"); si no, de a 1 cm. Al soltar queda como pieza editada (se deshace con Ctrl+Z o en
  Piezas a mano) y la punta queda donde se soltó. Si la sacás más allá de un cruce que "corta", la unión la vuelve a cortar
  ahí: para que pase, elegí "pasa entera" en ese cruce.

## [1.130.0] - 2026-12-06
### Agregado
- **Jabalcón sobre la faja** (Leandro: "cruzan con horizontales C y no debería ser así: serían más cortos y arrancan desde
  arriba de esos horizontales… la app sola calcula el largo"). Al tocar un jabalcón que cruza una faja: "Arranca sobre la
  faja de X m y termina en el estructural" (y "Lo mismo en los N jabalcones que cruzan una faja"). Queda más corto, en la
  misma línea, con sus cortes en grados y el lado largo.
- **Listas con casillas y Shift** (Leandro: "¿podría seleccionar varias manteniendo Shift y elegir el día?"; "no los estoy
  encontrando fácilmente"). En Obra → Armado, "Puestas a las que les falta algo" abre de entrada; en "sin medida ✓" y en "sin
  día" se tildan varias (Shift tilda de una a otra) y se aplica Medida ✓ o el día a las elegidas. En el 3D, con 🏗 Avance:
  "Elegir las N puestas sin medida ✓", "Elegir las N puestas sin día" (barra Varias) y "ver el listado".
- **Piezas del techo sacadas a mano** (Leandro: "dice que tengo 5 correas, pero muestra las 3 internas"): en Techo, aviso
  con las que sacaste, "ver dónde iban" y "Volver a ponerlas". En tu obra: la correa del frente, el borde del alero y los
  dos bordes laterales.
### Arreglado
- El perfil (y lo movido o recortado) de los jabalcones de "todas las uniones de 80×80" no se aplicaba: se generan después
  de lo hecho a mano. Ahora sí. La barra "Varias" muestra el perfil que tienen ahora las elegidas.
- El link ☁: si lo rechaza por otra versión guardada antes, ya no queda "subiendo…" para siempre ni dice "cuando haya
  internet"; explica qué hacer. Se reintenta solo si falló por la conexión, y nunca dos subidas a la vez.
- Al editar un jabalcón conserva sus cortes en ángulo (y el lado largo se ajusta si se recorta).

## [1.129.0] - 2026-12-06
### Agregado
- **"Ver" antes de "Aplicar"** en las sugerencias de firmeza (Leandro: "me da la opción Aplicar, no Ver cómo quedaría
  puesta"): el refuerzo aparece en el 3D en rosa transparente, con un cartel "Vista previa… · Aplicar · Salir".
- **Puestas a las que les falta algo** (Leandro: "un listado de las que ya fueron instaladas y no tienen medida
  verificada, como así también las piezas instaladas sin fecha"). En Obra → Armado: la lista de las puestas sin medida ✓
  (con su casilla y "ver") y la de las puestas sin día, con "Ponerles a todas el día… Aplicar a las N" o una por una.
### Cambiado
- **Las marcas de avance sin pieza, explicadas** (Leandro: "no entiendo qué es"). Agrupadas por qué quedaron solas: de
  antes de la v1.114 (de otras medidas de la obra), de piezas eliminadas, repetidas, y 🔴 las que no se encontraron.
  "Borrar las que sobran" borra las tres primeras; las no encontradas, aparte.

## [1.128.0] - 2026-12-06
### Agregado
- **La app abre sin internet** (Leandro: "quiero llevar la compu a la obra para verificar medidas, y no tengo internet").
  Un service worker (public/sw.js) guarda una copia de la app la primera vez que se abre con internet; en la obra abre
  igual, con todo lo tuyo (los datos siempre estuvieron en el navegador). Arriba dice "📴 Sin internet".
- **El link ☁ se pone al día solo**: si guardás sin internet, queda en Mis proyectos y el link queda marcado; cuando
  vuelve internet se guarda de nuevo y sube ("☁ subiendo al link…"). Si falla al subir, también se reintenta.

## [1.127.0] - 2026-12-06
### Agregado
- **Placas fenólicas en el piso** (Leandro: "las placas van a ser de fenólico, el mm lo elijo desde la app"). En
  Estructura → Pisos y entrepiso, "Cubierta": OSB, **fenólico** o machimbre, en cada piso; con fenólico aparece
  "Espesor del fenólico" (mm, de 4 a 40). Mismo despiece que el OSB (placas de 1,22 x 2,44, juntas sobre tirantes), un
  renglón por piso en el presupuesto ("Fenólico 15 mm 2,44 x 1,22", con su precio en la lista) y color propio en el 3D.

## [1.126.0] - 2026-12-06
### Arreglado
- **Jabalcones de cara a cara, con las puntas en ángulo** (Leandro: "terminan recto y no es así el corte, al ir
  prácticamente a 45º; en la app se meten en la columna, tal vez le esté dando un falso dato de firmeza"). Ahora tocan
  la cara de la columna y la de arriba del piso (o la de abajo de la viga); "alto" y "horizontal" se miden desde la esquina
  de esas caras, como con el metro. En el 3D las puntas van cortadas a ras. La tarjeta dice "cortes a 50° (columna) y 40°
  (piso o viga), lado largo 1,27 m". La firmeza no estaba inflada: depende de cuánto sube el jabalcón por la columna, y
  ahora sube 4 cm más arriba (de la cara del piso, no de su eje): en tu obra Frente pasa de 102 % a 111 %.
- La casilla "Jabalcones en todas las uniones de 80×80" ocupa todo el ancho (estaba apretada).

## [1.125.0] - 2026-12-06
### Agregado
- **Peso sobre los pisos y refuerzos** (Leandro: "necesito saber los refuerzos a poner donde va a haber más peso:
  heladera, copero, lavarropas; segundo piso, cama"). En Estructura → Pisos y entrepiso: cómo queda cada piso vacío con el
  uso normal de una casa (200 kg/m²) y, para cada cosa pesada (muebles y electrodomésticos de los huecos de la mesada),
  cuántos kg, qué tirantes la llevan ("ver" los pinta), cuánto se usan y qué refuerzo la deja bien (un apoyo en el medio
  de los tirantes o doblarlos en cajón), con su %. Los pilotines que hay debajo de un tirante cuentan como apoyo.
- **Peso cargado** en la ficha de cada mueble (de fábrica: heladera 120 kg, copero 150, lavarropas 150, cama 2 plazas
  260 con dos personas…).
### Cambiado
- **Cada etapa de obra civil con lo suyo** (Leandro: "el pozo séptico, tapial, pilar de la luz y pilotines los hacemos en
  distintas etapas y tal vez distintos contratistas. Separalo"). En Obra → Partes y extras, cada parte de obra civil
  (pilotines y zapatas, tapial, pilar de luz, pozo) muestra SU cemento, arena, piedra, hierro y ladrillos con lo que
  salen (antes, una línea común de "obra civil"). Las zapatas van con los pilotines (antes salían dos veces).

## [1.124.0] - 2026-12-06
### Agregado
- **Jabalcones en todas las uniones de 80×80** (Leandro: "sí, y calculando jabalcones cortos en todas las uniones de
  80×80"). En cada pared, la casilla "Jabalcones en todas las uniones de 80×80": donde una columna de 80×80 se encuentra
  con una viga, solera o borde de piso de 80×80, un jabalcón abajo y/o arriba hacia cada lado, si entra y no pasa por una
  ventana o puerta. Se calculan con las piezas reales de la pared (las agregadas y movidas también).
- **Diagonales por planta** ("Diagonales por planta": en las puntas / en todos los vanos sin ventanas): de lo alto de una
  columna al pie de la de al lado, en cada planta (≈ 3,4 m en vez de 5,5 m). Vanos de más de 4 m, no.
- **Firmeza por planta**: con una viga de 80×80 a media altura que cubre al menos la mitad de la pared (el entrepiso), cada
  planta se calcula aparte y los movimientos se suman. Una columna cortada en la viga sigue contando en las dos plantas.
- Las sugerencias de firmeza ofrecen las dos cosas nuevas (reemplazan a "jabalcones en todas las columnas" de la v1.123).
### Cambiado
- Para la firmeza, las piezas de una pared se reconocen por DÓNDE están (no por su grupo): en tu obra, piezas de Vecino
  movidas a Frente y los bordes de piso (grupo "piso") ahora cuentan en su pared. Con eso tus paredes dan más firmes que
  antes (Frente 19 % → 102 %).

## [1.123.1] - 2026-12-06
### Arreglado
- **"⚠ asoman" de más** (con el proyecto de Leandro: 20 avisos, 18 eran tirantes del piso 2 en Patio "asomando 2 cm").
  A una pieza que llega DE FRENTE a la pared (tirante, viga) se le sumaba media sección a la punta, como si fuera una faja
  acostada a lo largo de la pared. Ahora la media sección cuenta según el ángulo: de frente, solo la punta. Con su
  proyecto queda 1 aviso real (la solera superior de Patio pasa 2 cm el panel de Vecino en su punta).

## [1.123.0] - 2026-12-06
### Agregado
- **Cortar una pieza en 3 o más partes** (Leandro: "sigo sin poder cortar en 3 partes la Solera superior"). En "⛓ Empalmes"
  de cualquier pieza: botones **"En partes iguales: 2 · 3 · 4"** o escribís varias uniones separadas por espacio (m desde
  la punta, ej. "0,97 1,94"). Muestra los tramos ("3 partes: 0,97 m + 0,97 m + 0,97 m") y la hoja de corte usa esos.
- **Partes propias: el pozo séptico** (Leandro: "no puedo agregar los materiales y cuánto voy pagando por el pozo
  séptico"). En Obra → Partes y extras, "+ Agregar una parte (ej. Pozo séptico)": aparece abierta, con nombre editable,
  "+ Material para…", "+ Trabajo (mano de obra) para…" y **"Compras para Pozo séptico $…"**: suma lo de Compras hechas
  con "Para qué" = el nombre de la parte (sin importar tildes ni mayúsculas). En "Para qué" ya figuran las partes.
- **Diagonales cortas** (Leandro: "quiero evitar diagonales largas, podría poner más diagonales cortas"). Las sugerencias
  de firmeza prueban también jabalcones abajo y arriba en todas las columnas (sacando los que pasarían por una ventana o
  puerta) y cruces en todos los vanos sin ventanas. A igual resultado, las cortas van antes que las largas (↕ = larga).
### Cambiado
- **La firmeza en palabras** (Leandro: "no entiendo el 999 % y qué es lo que se mueve, si está quedando floja o firme"):
  "Frente 🔴 floja: con viento fuerte, lo alto de la pared se correría 44 mm (lo tolerable es 17 mm). Hoy aguanta el 38 %
  de lo necesario" y cada sugerencia "→ quedaría 🟢 firme: se correría 7,6 mm, aguanta 2,2 veces lo necesario". Nada de
  "+999 %": "aguanta más de 10 veces lo necesario (sobrada)".
### Arreglado
- **"ver" en ⚠ asoman** (Leandro: "al clickear en VER no me los muestra"): cierra el panel, elige la pieza (amarilla, con
  su tarjeta) y corre la cámara hasta ella; en el celular pasa al 3D.
- **Celular** (Leandro: "hay cosas en mobile que no las veo"): el cartel de hierro / firmeza / ⚠ asoman no se veía en la
  vista 3D (solo en Datos): ahora está, abajo a la derecha. La leyenda de perfiles quedaba tapada por "Capas": sube un poco.

## [1.122.0] - 2026-12-05
### Agregado
- **La altura (antepecho) se escribe** (Leandro: "al duplicar una pieza la mueve y manejo con movimientos de pieza, no con
  medidas de antepecho; también debe ser antepecho de segunda planta"). En "Medidas para la obra" de una horizontal:
  "Desde el piso (planta baja)" o "Desde el piso 2 (planta alta)" y **"Altura de la cara de arriba (antepecho)"**: escribís
  la medida y la pieza sube o baja a esa altura (una agregada, en su lugar; una de la app, con su edición). Abajo dice la
  altura al eje.
- **"Mover adentro de la estructura"** (Leandro: "con los paneles en vista, al seleccionar Horizontal (faja) no tengo la
  opción de mover adentro de la estructura y sigue sobresaliendo del panel"): si una pieza de pared quedó corrida de su
  plano (una copia, un movimiento a mano), el panel dice "Está corrida X cm hacia afuera de su pared (asoma del
  revestimiento)" y el botón la vuelve al plano de la pared.
### Arreglado
- En "Pasar otras agregadas a…", pasar el mouse por cada botón pinta esas piezas en el 3D (Leandro: "no me las sombrea,
  estoy decidiendo sin mirar").

## [1.121.0] - 2026-12-05
### Agregado
- **"Va apoyada sobre"** (Leandro: "al seleccionar Correa de techo debería darme la opción: Va apoyada sobre: Viga de
  techo"). Al tocar una pieza acostada (correa, tirante, transversal…), si cruza otras acostadas se agrupan por tipo:
  "vigas de techo (0 de 7 cruces) · Apoyarla sobre las 7 vigas de techo" (y "Como la regla general" para volver). Apoyada
  = encima, sin cortar ninguna. Con las correas apoyadas por regla del techo, lo dice. "Pasa por arriba" ahora también
  vale contra piezas con pendiente (las vigas del techo).
- **"Colocar entre perfiles"** (Leandro: "en ⚠ 34 perfiles asoman quiero poder seleccionar 'Colocar entre perfiles' y
  que las medidas se adapten, y cualquier cosa corrijo lo que la app no entienda"). En la lista de "⚠ asoman": por pieza o
  "Colocar todas". Si asoma de costado (una faja corrida) se corre hacia adentro lo justo; si asoma solo por una punta
  (una viga que llega a la pared, una columna que sube al techo) se le recorta esa punta. Queda como pieza editada (se
  deshace en Piezas a mano o con Ctrl+Z) y los largos se adaptan con las uniones.
- **Revestimiento por pared** (pendiente de la v1.120): en cada pared, "El revestimiento exterior": tapa todo, no baja
  (zócalo), no sube (hasta la solera) o de eje a eje como antes.
- **Muecas en el revestimiento interior** (pendiente de la v1.120): el de adentro va de piso a techo de la estructura y
  lleva su mueca donde lo atraviesa una viga o el borde del entrepiso.
### Arreglado
- **Diagonales que cruzan una ventana o puerta** (Leandro: "revisá la resistencia de las diagonales largas, cuando ya se
  instalen las ventanas y sus marcos"). Se contaban enteras aunque pasaran por el vano: con el marco quedan cortadas en dos
  y no traban. Ahora no se cuentan (en "Terminada" también las aberturas a futuro; en "Hoy", las que ya están) y se avisa
  en la firmeza y en el rincón. En el ejemplo, una diagonal larga en el frente pasaba por la puerta: de +999 % a 38 %.

## [1.120.0] - 2026-12-04
### Cambiado
- **El revestimiento de las paredes tapa toda la estructura** (Leandro: "los paneles van atornillados al exterior de los
  perfiles. Los cubren por completo para abajo y para arriba, haciéndole la mueca de donde sale el soporte para el alero en
  el frente, como así también donde van las ventanas"). Antes cada pared iba del eje del borde de piso al eje de la solera
  y se veía media pieza abajo y arriba. Ahora baja hasta la cara de abajo de su pieza más baja y sube hasta tapar lo más
  alto (con el techo), y tiene una **mueca** (5 mm de luz) donde sale cada viga o soporte del alero. Las ventanas y puertas
  siguen recortadas en su lugar. Cambia la superficie (y el material) del revestimiento; la rigidez sigue con la altura de
  la estructura. Las muecas no parten las tiras ni descuentan material. `motor/revestimientoParedes.js`
  (`params.revestirTodo: false` = como antes).
- **Lo que monta entre las chapas casi no se ve** (Leandro: "lo que monta entre las chapas es muy visible"): las franjas
  naranja y verde del encimado y el encastre solo aparecen con "Solo paneles" (donde está su leyenda) y más suaves; en la
  vista normal quedan las juntas finas.
### Agregado
- **Sostenes donde quieras** (Leandro: "Sostenes verticales debajo, no me deja ingresar la ubicación y distancia entre
  laterales"): "Dónde (m desde la punta …, al eje)" con varias medidas ("0,60 1,20") y debajo las distancias **libres**
  (cara a cara): de la punta al primero, entre ellos y hasta la otra punta. Avisa si una medida queda fuera de la faja.

## [1.119.0] - 2026-12-04
### Arreglado
- **El panel del techo apoya en la estructura** (Leandro: "veo que hay perfiles que se ven arriba del revestimiento"). El
  panel del techo iba a una altura fija (9 cm sobre el eje de las vigas, o 13 con las correas apoyadas), sin mirar el
  perfil: los bordes de 80×80 lo atravesaban 3 cm y las correas 1 cm. Ahora se apoya en lo más alto de vigas, correas y
  bordes (`techo.panelSubido` dice cuánto se corrió). `apoyarPanelDelTecho`.
### Agregado
- **Aviso de perfiles que asoman del revestimiento** (Leandro: "eso debería verificarse y alertarme cuáles están mal
  instalados"). Se revisa cada pieza contra la cara de adentro del panel del techo y del exterior de cada pared (6 cm del
  eje, como en el 3D; tolerancia 5 mm). Si alguna asoma, en el rincón aparece **⚠ N asoman**; al tocarlo, la lista con
  cuánto asoma cada una, "ver" (la resalta en el 3D) y "Ver todas en el 3D". `motor/asomanDelRevestimiento.js`.

## [1.118.0] - 2026-12-04
### Agregado
- **Correas encima del marco del techo** (Leandro: "me dice Correas (con las puntas) = 5 pero me resalta 3 perfiles C y el
  Borde de techo… no veo los 5 C que debería ver sobre los bordes"). Con marco perimetral, las correas de las puntas se
  convertían en el borde (caño 80×80): 5 = 3 C + 2 bordes. Ahora en Estructura → Techo, "Las correas de las puntas":
  **Son el borde** (como antes) o **Todas las correas apoyadas ENCIMA del marco** (las 5 C arriba del borde y las vigas,
  enteras; el borde queda abajo, aparte; el panel sube). `params.correasSobreMarco`.
- **"Pasa por arriba"** (Leandro: "también debería darme la posibilidad de 'pasa por arriba de…'"): en cada punta y cada
  cruce del medio entre dos horizontales (piso, techo), una tarjeta más: apoyada encima de la otra, sin cortar (sube hasta
  tocarla). En "Otra forma", también "pasa por debajo".
- **Perfil para varias piezas** (Leandro, de la correa C 80×40: "el perfil"): en ☑ Varias, "Perfil: cambiar a…" le pone el
  mismo perfil de tu lista a todas las elegidas (o "el de su tipo"). Para todas las correas a la vez sigue estando
  Estructura → Techo → Perfiles del techo → Correas.
- 🔎 en el panel de la pieza (al lado de ◀ ▶): el panel tapa la barra del 3D donde está "Ir a pieza".

## [1.117.0] - 2026-12-04
### Agregado
- **Sostenes verticales debajo de las fajas** (Leandro: "en los horizontales debo agregar verticales de sostén… debajo de
  las fajas, y cortes entre las mismas"). Al tocar una faja (u otra horizontal de pared): "Sostenes verticales debajo"
  con − / + (repartidos parejo) o "cada 60 cm". Van desde la pieza de abajo (otra faja, la solera o el borde del piso)
  hasta la faja, **cortados contra las dos** (cara a cara, menos la luz). Donde ya hay una columna, un montante o una
  jamba no se ponen (y se avisa). Se dibujan, se cotizan con el renglón y el perfil de los montantes, entran en los
  cortes, en el avance y en "Piezas a mano" (y en "Volver a la de la app"). Tocar un sostén lleva a su faja; "Eliminar"
  deja uno menos. `motor/sostenes.js`, tipo de pieza `sosten`.
- **Qué pieza es una agregada** (Leandro: "los estructurales 80×80 figuran como Solera superior · Perfil C… deberían ser
  Estructura de piso · Caño 80×80 · Piso"). Las copias heredan el tipo y la pared de la pieza que se duplicó. Ahora, en
  una agregada: "Es" (Estructura de piso, Columna, Faja…: cambia el nombre y el renglón del presupuesto) y "Va en"
  (Piso, Piso 2, una pared, el techo), y "Pasar otras agregadas a esto" para corregir todas las copias de un toque.
  El perfil (caño 80×80) sigue en Editar → Perfil.
### Arreglado
- En "Piezas a mano", un cruce elegido "a la mitad" ahora dice qué es; el contador suma también puntas y sostenes.

## [1.116.0] - 2026-12-04
### Arreglado
- **Un trabajo puede ser de varias partes de la obra** (Leandro: "no me permite darle más de un trabajo a un contratista,
  José hace pilotines y pilar de luz, Zopapa estructura y revestimiento"). Cada trabajo tenía UNA parte: una vez unido a
  Pilotines, el de José ya no aparecía para unirlo al Pilar de luz. Ahora:
  - en la ficha del trabajo, "Partes de la obra de este trabajo" con casillas (se tildan varias);
  - en Obra → Partes, "Unir un trabajo" ofrece también los que ya están en otra parte ("ya en: Pilotines") y cada parte
    dice "también: …"; "Separar de esta parte" lo saca solo de esa;
  - el avance que sale del Armado junta las zonas de todas sus partes (Zopapa: paredes + techo, por ejemplo);
  - elegir un presupuesto de mano de obra de otra parte la suma al trabajo, no le saca la anterior.
  También se puede, como siempre, darle varios trabajos a un contratista ("+ Trabajo para José" o el pago rápido).
  `partesObra` (lista) en cada trabajo; `parteObra` queda como la primera (los proyectos de antes siguen igual).

## [1.115.0] - 2026-12-04
### Agregado
- **El día que se puso cada pieza** (Leandro: "quisiera seleccionar las piezas y elegir el día que fueron instaladas").
  Al marcar "Instalada" queda el día de hoy y se cambia ahí mismo ("el día [fecha]"). Con **☑ Varias**: elegís las piezas,
  el **Día** y "✓ Marcar puestas el dd/mm" (a las que ya tenían su día no se les cambia; "Poner este día a las ya
  puestas" para corregir). En Obra → Armado cada pieza puesta muestra su día y hay un **Puesto por día** (piezas y metros
  de cada día, con "ver" que las busca). El día viaja con la marca si la pieza cambia de id. `instaladasPorDia`.
- **🔎 Ir a pieza** (revisión del flujo): en la barra del 3D, escribís el código de corte ("5.13f"), el tipo, la pared o
  la medida ("columna 4,90") y elegís; Enter va a la primera. `motor/irAPieza.js`.
- **◀ anterior · siguiente ▶** en el panel de la pieza: recorre la pared (o el piso, el techo…) de izquierda a derecha y de
  abajo hacia arriba ("2 de 58 en Frente").
- **Lo hecho a mano, más a mano**: en Mis proyectos, "Versión del plano" con "📌 Guardar copia y congelar el plano" y "Ver
  los cambios a mano"; en Uniones, "✋ Hay N cambios a mano que mandan sobre esta regla · Verlos".
### Cambiado
- **Orden del panel de la pieza**, como se trabaja en la obra: medidas → cómo termina cada punta → empalme → puesta /
  verificada / medida real → editar. Los cruces del medio quedan plegados si son más de 2.

## [1.114.0] - 2026-12-03
### Arreglado
- **Las marcas de avance ya no se pierden al cambiar una unión o una medida** (el 🔴 de la revisión del flujo; Leandro:
  "sí, arrancá"). El avance se guarda por el id de la pieza, y el id cambia cuando una pieza queda en tramos o se corre.
  Ahora cada marca guarda también **dónde estaba la pieza** y, en el mismo cambio (así Ctrl+Z deshace las dos cosas):
  - si la pieza quedó en tramos, la marca pasa a todos sus tramos (y si los tramos vuelven a ser una pieza, a la pieza);
  - si cambió una medida y la pieza se corrió unos cm, pasa a la del mismo tipo más cercana y parecida (hasta 35 cm);
  - las marcas viejas (sin "dónde") se buscan por el id de la pieza entera.
  La medida real no se copia a varios tramos. Lo que no se encuentra aparece en **Obra → Armado** ("N marcas de avance sin
  pieza") con "Buscar de nuevo" y "Borrar esas marcas". `motor/reubicarAvance.js`.

## [1.113.0] - 2026-12-03
### Arreglado
- **Las estructurales ya no se cortan para que pase un perfil** (Leandro: "me corta algunos estructurales al cruzar un
  perfil y queda cortado, genera que se rompa la estructura"). Una columna o un caño (cuadrado, rectangular, redondo) que
  **pasa de largo** por un cruce no se corta por una pieza que no es caño (perfil C, U, ángulo…): se corta la otra. Manda
  sobre la regla de Uniones, sobre "entera" y sobre lo elegido en el cruce (y en los cruces de las agregadas). Donde la
  estructural TERMINA (una columna contra la solera) sí se corta, como siempre. En el panel, la opción que la cortaría
  aparece con 🔒 y el motivo. Se puede apagar en Estructura → Uniones ("Cuidar las estructurales", de fábrica prendido).
### Agregado
- PENDIENTES: revisión del flujo de trabajo (🔴 cambiar una unión borra marcas de avance; 🔴 la página online va atrás).

## [1.112.0] - 2026-12-03
### Agregado
- **Medidas para la obra** (Leandro: "las medidas de los horizontales no me dice antepecho, o medida del perfil anterior").
  Al tocar una pieza horizontal: la altura desde el piso (en un alféizar, el **antepecho**: su cara de arriba) y la pieza
  de **arriba** y la de **abajo**; en una vertical, la de **cada costado** en la misma pared. De cada una, la medida
  **libre** (cara a cara, la que se mide con el metro) y entre ejes. Tocar el nombre elige esa pieza (para recorrer la
  pared). `motor/vecinosDePieza.js`, `MedidasDeLaPieza.jsx`.
- **Empalme en cualquier pieza** (Leandro: "debo poder ingresar qué medida es hasta la unión de los empalmes"). Antes solo
  en las piezas más largas que la barra. Ahora "⛓ Tiene un empalme" → "Desde la punta … hasta la unión" y muestra los dos
  tramos; la hoja de corte los corta así aunque la pieza entre en una barra (armada con retazos). `EmpalmeDePieza.jsx`.
### Cambiado
- **Uniones: se elige tocando el dibujo** (Leandro: "la forma de seleccionar cómo está unido o entera en los cruces no es
  tan intuitiva, mejorala"). Cada punta y cada cruce del medio muestra tarjetas con el dibujo de cada forma (la elegida
  con "✓ así está"): en las puntas, pasa hasta afuera / a la mitad / se corta contra la otra (con los cm); en el medio,
  **esta pasa entera** / **esta se corta** (y "sin cortar" con una agregada); lo raro en "Otra forma". Las columnas y
  montantes se dibujan parados. Botones "Que pase entera en todos", "Que se corte en todos", "Todos como la regla".
### Arreglado
- **"Entera en sus cruces" no hacía nada si había cruces elegidos uno por uno** (Leandro: "si pongo que es entera en sus
  cruces me conserva las uniones"): lo elegido en cada cruce mandaba. Ahora, al marcarla, se borra lo elegido en sus
  cruces (queda el tipo de soldadura) y el panel dice que está así por esa marca.

## [1.111.0] - 2026-12-03
### Arreglado
- **Las piezas agregadas a mano ahora ven lo que las atraviesa** (Leandro, con foto: "me dice que no cruza y realmente
  cruza, no puedo seleccionar que está cortada y soldada desde el interior con el perfil que le atraviesa"). Las agregadas
  no entran en las uniones, así que la app decía "esta pieza no se cruza con otras". Ahora se buscan sus cruces con todas
  las piezas y, al tocar la agregada, "La atraviesa N piezas" (abierto) deja elegir en cada uno:
  - Se cruzan sin cortar (como estaba, lo de siempre si no elegís nada)
  - **Esta se corta contra la otra y se suelda (queda en dos)**: se le saca el ancho de la otra y la luz para soldar
  - Esta pasa entera (la otra se corta contra ella)
  El largo de corte dice en cuántos pedazos quedó ("2,90 m en 2 pedazos (0,95 + 1,95)"). La pieza que la cruza también
  muestra ese cruce. Con 🔥 Soldaduras, el corte lleva su cubito. Eliminar un pedazo saca la agregada entera.
  `motor/crucesAgregadas.js` (se guarda en `crucesElegidos`, igual que los demás cruces).
- La lista de "Piezas a mano" ya no se rompe si una agregada quedó en pedazos.
- En "Cómo termina cada punta" las opciones ya no se salen del panel en pantallas angostas, y en una agregada dice
  "como se agregó" (no "la regla general").

## [1.110.0] - 2026-12-02
### Cambiado
- **Cómo termina cada punta, en palabras** (Leandro: "no es tan intuitivo los cortes y uniones… demasiados controles,
  no veo cómo queda la unión, no veo cuántos cm descuenta, hay muchos símbolos. Necesito: finaliza del lado exterior del
  otro perfil, o se une a la mitad del otro perfil que cruza"). Al tocar una pieza, en lugar de la lista de cruces con
  botones, símbolos y dos listas por cruce, ahora hay **una caja por punta**: con qué choca, un **dibujo del encuentro**
  (la otra en gris, esta en celeste, la soldadura en naranja) y **tres opciones**, cada una con los cm que suma o resta:
  - Llega al lado de afuera de la otra (la otra se corta) · +media medida de la otra
  - Llega a la mitad de la otra (eje a eje) · sin cambio  ← **nuevo** para las piezas de la app
  - Se corta en el lado de adentro de la otra · −media medida (y la luz)
  Arriba, el **largo de corte** (y el de eje a eje). Abajo dice si es la regla general o algo elegido para esta pieza,
  con "volver a la regla general". En una esquina (dos piezas en la misma punta) lo elegido va para las dos.
  Igual para las piezas de la app y las agregadas a mano (antes cada una hablaba distinto).
- Los cruces del medio quedan plegados, con **una sola lista** por cruce. "Entera en sus cruces", la soldadura y la lista
  vieja con todas las opciones pasan a "Más opciones".
- Estructura → Uniones aclara que es la regla de toda la obra y que una pieza sola se cambia tocándola en el 3D.
### Agregado
- `crucesElegidos` admite `{ forma: 'eje' }` (las dos a la mitad: ninguna se alarga ni se corta en ese cruce); en el 3D,
  ese cruce se ve en ámbar y lleva soldadura. `motor/comoTermina.js`, `componentes/ComoTerminaLaPieza.jsx`.

## [1.109.0] - 2026-12-01
### Agregado
- **Dónde llega cada punta de una pieza agregada** (Leandro: "debería poder seleccionar que llega al lado interno de la
  pieza que cruza, como las soldaduras; en las que agregué a mano"). Las agregadas no entran en las uniones (iban de eje
  a eje). Ahora, al tocar una, "Dónde llega cada punta" dice con qué pieza choca cada punta y se elige: **✂ hasta la cara
  de adentro** (se acorta medio perfil del que cruza, 4 cm con el 80×80, y la luz para soldar), **┼ hasta el eje** (como
  antes) o **━ hasta la cara de afuera**. Con 🔥 Soldaduras, esas puntas también llevan su cubito.
  `params.puntasAgregadas`, `motor/puntasAgregadas.js`.
- **Guardar el plano y limpiar lo hecho a mano** (Leandro: "guardar el plano como lo tengo, así limpio lo que se eliminó y
  editó a mano… para tener trazabilidad"). En Estructura → Piezas a mano, dos botones, y los dos guardan antes una copia
  con fecha (archivo .json y Mis proyectos, "… — plano del 01-12-2026"):
  - **📌 Congelar el plano**: la obra queda igual; lo hecho a mano hasta hoy pasa a ser la base y deja de listarse
    (se puede ver con "Verlos en la lista"); lo que hagas después se lista solo.
  - **↺ Volver a la de la app**: se borra todo lo hecho a mano (agregadas, eliminadas, editadas, cruces, empalmes y
    puntas) y la estructura vuelve a la que calcula la app; el avance de obra se queda.
  `params.planoCongelado`, `motor/limpiarProyecto.js`.

## [1.108.0] - 2026-11-30
### Cambiado
- **Cómo está soldada cada pieza, más claro** (Leandro: "las soldaduras no las veo claras, quiero que sea más claro cómo
  están soldadas, y poder elegir en una barra dónde se une o dónde está entera en el cruce"):
  - al tocar una pieza, "Dónde se une" queda abierto (antes "Sus cruces (6)" plegado) con un **esquema de la barra**: cada
    cruce en su lugar con su ícono (✂ se corta y se suelda a la otra, ━ pasa entera, ⤓ va debajo); tocar un punto marca
    su fila;
  - en cada cruce, tres botones: **✂ Se corta acá**, **━ Pasa entera**, **⤓ Va debajo** (lo demás en "Más…"), cómo se
    suelda donde se corta, e "igual en sus N cruces con …";
  - en el 3D, los puntos de los cruces de la pieza llevan el mismo ícono encima;
  - botón **🔥 Soldaduras** en el visor: un cubito naranja en cada unión de la obra donde una pieza se corta y se suelda.

## [1.107.0] - 2026-11-29
### Agregado
- **Tocar el indicador muestra cómo va la obra y qué mejorar** (Leandro: "al hacer clic debe mostrar las sugerencias
  para mejorar; tener en cuenta lo que falta instalar, qué firmeza quedaría incluyendo paneles y demás perfiles"):
  - la firmeza en **% de lo necesario** (100 % = justo en el límite alto/300) en tres momentos: **hoy** (solo lo marcado
    como puesto en el Armado), **terminada** (todo lo cargado) y **terminada con paneles** (atornillados, aproximado:
    300 N/mm por metro de pared sin aberturas, el doble con revestimiento interior);
  - para cada pared que no queda 🟢, los refuerzos que la mejoran y cuánto quedaría (diagonales largas en las esquinas,
    jabalcones abajo y arriba, riostras en cruz), con **Aplicar**. `motor/sugerenciasFirmeza.js`.
- La rigidez cuenta **toda vertical de piso a solera** de la pared (jambas largas, piezas agregadas…), no solo columnas
  y montantes.
### Arreglado
- **La leyenda del Avance del 3D no coincidía con el indicador**: decía el % de piezas (con madera, mesadas y tabiques) y
  el indicador el % de metros de hierro. Ahora las dos dicen "Estructura de hierro: N % puesta".

## [1.106.0] - 2026-11-29
### Agregado
- **Avance y firmeza siempre a la vista** (Leandro: "la firmeza y el avance de obra deberían verse permanentemente en
  un rincón"). Un cartelito fijo (abajo a la derecha en la compu; en el celular, abajo a la izquierda, arriba de las
  pestañas), en cualquier pestaña: "🔩 Hierro 39 %" (la estructura de hierro puesta, con su barrita) y el semáforo de la
  firmeza ("🔴 floja 579 mm", la peor dirección del viento). Tocar cada uno lleva a Obra → Armado o a Paredes → ¿Qué tan
  firme queda?; ◂ lo achica a los dos íconos (se recuerda). `componentes/IndicadorObra.jsx`.

## [1.105.0] - 2026-11-29
### Arreglado
- **Los jabalcones no se veían en el 3D** (Leandro: "tampoco veo que aparezcan los jabalcones"): entraban al presupuesto,
  al armado y a la rigidez, pero el 3D solo dibuja los tipos de pieza que tienen estilo y el jabalcón no tenía. Ahora se
  dibujan con el grosor de su caño, como las columnas.
### Agregado
- **Diagonales largas** (Leandro, con la foto de la obra: "jabalcones son diagonales chicas, implementá también
  diagonales largas"). En cada pared, "Jabalcones y diagonales" suma "Larga ←" y "Larga →" por columna: de lo alto de la
  columna (la solera) al piso, hasta la columna de al lado (la diagonal del vano) o a la distancia elegida en "¿Qué tan
  firme queda?". Atajo "Diagonales largas en las 2 esquinas". Van al mismo renglón ("Jabalcones y diagonales") y en la
  rigidez cuentan como una riostra: con una por esquina, las 4 paredes pasan de 🔴 a 🟢.

## [1.104.0] - 2026-11-29
### Agregado
- **Registrar un pago a un contratista, en un paso** (Leandro: "quiero ingresar de forma sencilla que le pagué a un
  contratista por un cierto trabajo hecho"). Arriba de Obra → Seguimiento: a quién (de la lista u otro, escribiendo el
  nombre), por qué trabajo (uno suyo u otro nuevo), cuánto, cuándo, cómo y una nota. Si el contratista o el trabajo no
  existen, se crean ("José" y "jose" son el mismo). `motor/pagoRapido.js`.
- **OSB del piso: cómo se colocan y qué pedir cortado** (Leandro: "faltan las placas de OSB del piso, para armar el
  esquema de cómo se instalan y pedirlas cortadas a la maderera"). En Planos, por cada piso con OSB (planta baja y
  entrepiso): el dibujo con cada placa numerada (cruzando los tirantes, cada punta sobre un tirante, filas trabadas;
  enteras en verde, cortadas en amarillo, a recortar por la escalera en naranja), la lista de cortes (largo × ancho,
  cuántas y cuáles) y "Copiar el pedido para la maderera". El presupuesto cuenta las placas del despiece (antes m² + 10 %).
  Avisa si una junta queda sin tirante abajo. `motor/despieceOsb.js`.
### Cambiado
- **El avance dice que es de la estructura de hierro** (Leandro: "los avances de obra deberían aclarar sobre la
  estructura de hierro"): la sub-pestaña es "Armado (hierro)", su título "Estructura de hierro: N de M piezas puestas", y
  un trabajo cuyo avance sale del armado dice "estructura de hierro 23 % puesta" (no "23 % hecho").

## [1.103.0] - 2026-11-28
### Agregado
- **Jabalcones** (Leandro: "en las esquinas estoy poniendo un 80×80 que mide 1,20, llega a 91 cm de altura y queda a
  70 y pico en el piso"). En Paredes, cada pared tiene "Jabalcones": por columna, abajo (columna → piso) y/o arriba
  (columna → viga), hacia la izquierda o la derecha (vista desde afuera); atajo "En las 2 esquinas, abajo". Las medidas
  son de la obra (0,91 m en la columna y 0,77 m de alejamiento de fábrica = 1,19 m). Se dibujan en el 3D, entran al
  Armado, a los planos y al presupuesto en su renglón "Jabalcones" (en un proyecto de antes, del caño de las columnas).
  `motor/jabalcones.js`.
- **¿Qué tan firme queda?** (Leandro: "el sistema debe decir qué tan rígida está quedando la estructura"). Arriba de
  Paredes: un semáforo por pared y el total en las dos direcciones del viento: cuánto se movería arriba con viento
  fuerte (editable, 1 kN/m² de fábrica) contando columnas (6·E·I/h³), cruces (E·A·cos²θ/L) y jabalcones (acortan lo
  que se dobla), contra alto/500 (🟢) y alto/300 (🟡). Y cuánto daría con jabalcones abajo y arriba en todas. No cuenta
  paneles, entrepiso ni soldaduras: orientativo, para comparar. `motor/rigidez.js`.
### Cambiado
- **La tira elegida se ve** (Leandro: "no muestra bien cuál es el seleccionado… 3D, listas y planos"): en el 3D, celeste,
  encima de todo y con borde blanco (antes amarilla a medias, como las juntas, y tapada por el panel); en Planos, la
  misma tira marcada en el plano de su pared ("la del 3D"); en Materiales → Revestimientos, cada uno dice dónde se usa
  ("✓ Frente, Calle, Techo" o "sin uso").
- **Avisos de los campos más claros** (Leandro: "explicalo mejor"): si al cambiar un dato (ej. el ancho) lo que deja de
  entrar es otra cosa (la escalera), el aviso lo dice y explica qué hacer ("La escalera quedaría fuera del entrepiso:
  está a 4,12 m sobre su borde, y con estas medidas tiene que ir entre 0,38 y 3,23 m. Corréla primero en Estructura →
  Escalera → Posición. No se cambió: sigue en 4,80 m"). Y los campos muestran coma decimal (4,50), como el resto.

## [1.102.0] - 2026-11-26
### Agregado
- **Revestimiento por capas** (Leandro: "chapa trapezoidal sin aislante, manta de lana de vidrio de 5 cm y placas de
  fenólico; que incluya lana de vidrio, maderas y tacos para sostenerla, así comparo, y también la mano de obra").
  Cada revestimiento puede tener:
  - **"Por dentro va con"**: su interior (el fenólico). Las paredes sin interior elegido lo llevan solo.
  - **Capas**: materiales estimados con SUS m² (nueva base "m² de <revestimiento>"): lana de vidrio (rollo de 14,4 m²
    + 5 %), membrana hidrófuga, listones de madera 2"×1" cada 60 cm y tacos cada 40 cm. Precio por proveedor como
    cualquier material; si ese revestimiento no se usa, no cuentan.
  - **Mano de obra de colocarlo** ($ por m² de pared).
  Botón "+ Sistema por capas: chapa + lana + fenólico" (Materiales → Revestimientos) que lo arma de fábrica, sin precios.
  **Comparar revestimientos** muestra las capas con su plata, la mano de obra (m² × $/m²), el total con ella, y la
  diferencia ya la incluye; el fenólico (solo interior) no se prueba por fuera. `motor/sistemaPorCapas.js`.

## [1.101.0] - 2026-11-26
### Agregado
- **Perfiles: usados, en el lote y por comprar** (Leandro: "me falta ver cuántos perfiles usé y cuántos me faltan,
  para comparar con la realidad y verificar si es cierto"). En Obra → Armado, una tabla por perfil: barras que lleva la
  obra, compradas, **empezadas** (con algún corte ya puesto, según la hoja de corte), **enteras que deberían estar en el
  lote** (compradas − empezadas, más los sobrantes), las que faltan comprar (o sobran) y las piezas y metros puestos.
  En el celular, una ficha por perfil. `motor/usoDePerfiles.js`.

## [1.100.0] - 2026-11-26
### Cambiado
- **El total dicho entero** (auditoría 26/11; Leandro: "me dice 34 millones y estoy lejísimos de eso"). Arriba del
  Presupuesto, cuatro cuadros: **Obra completa** ($ 34,3 M = materiales 22,4 M + mano de obra y cierre 11,9 M), **Ya
  pagado** (6,2 M), **Falta** (29,1 M = materiales 18,8 M + mano de obra 10,3 M) y **Sin precio** (27 materiales que no
  están en ningún número). La pestaña dice "falta $ 29,1 M" (antes "$ 34,3 M", el precio de toda la obra) y, con el
  mouse encima, todo. Se saca la línea "Ya gastado · falta comprar" (quedaba repetida). `motor/totalDeLaObra.js`.
- **"A futuro" en un solo lugar**: Obra → Partes, cada parte con su tilde "A futuro" (el mismo que el del tapial en
  Fundación y "Toda esta parte a futuro" en la Lista: tocás uno y cambian los tres). Sus materiales, extras e
  instalaciones salen del total, del plan de compra, de "Falta comprar" (Compras hechas) y de la Lista (los tres dan lo
  mismo), y se ven aparte: "⏳ A futuro (no suma): $ … · Tapial" con un atajo a Obra → Partes. La obra civil del tapial a
  futuro se estima con el precio por unidad de cada material. Con un solo proveedor también se resta (antes, solo con
  el plan de compra). `seguimiento.aFuturo` (el tapial sigue en `obraCivil.tapial.aFuturo`).
### Arreglado
- **Sol: con "Adentro", el techo no daba sombra** (Leandro: "al mover la hora me toma que el techo no está y al mediodía
  tengo 100 % de sol adentro"). three.js decide qué tira sombra con las capas de la cámara, no las de la luz: lo que
  "Adentro" oculta (el techo y las paredes de adelante) dejaba de dar sombra. Ahora, con el sol prendido, las sombras se
  calculan antes en un cuadro de 1×1 con la cámara viendo también lo oculto (`dibujarConSombras`). El sol entra solo
  por las aberturas.

## [1.99.0] - 2026-11-26
### Agregado
- **De qué lado se monta el revestimiento, en cada pared y en el techo** (Leandro: "en el frente monto de izquierda a
  derecha, y la pared de atrás en sentido inverso, para que me coincidan los tipos de paneles"). En Paredes, cada pared
  tiene "Se monta (vista desde afuera)": de izquierda a derecha o de derecha a izquierda; en Techo, lo mismo. Al
  invertirlo, la tira angosta (la cortada a lo largo) pasa al otro lado y el costado que monta sobre la anterior también:
  cambian las tiras, sus cortes, el 3D, los planos ("se colocan de derecha a izquierda") y el presupuesto.
  `tipoEnPano` (revestimientos.js) lo aplica a cada paño; `paredes[lado].sentidoPanel`, `sentidoPanelTecho`.

## [1.98.0] - 2026-11-26
### Arreglado
- **El avance del herrero no se veía** (Leandro: "el herrero ya realizó tareas (perfiles instalados) y no se le ve en
  el avance de su obra"). Había que encontrar y tildar "El avance sale del Armado" dentro del trabajo. Ahora, si hay
  fierros puestos y el trabajo no lo usa, arriba aparece "En Obra → Armado ya hay fierros puestos de … (N %) · Usar
  ese avance". Y el % es el de **su parte de la obra** (el trabajo de Zopapa es de "Piso (planta baja)": 93 %), no el
  de todo el hierro (`ZONAS_DE_PARTE`, `porcentajeDeHierros(…, parte)`).
### Documentación
- PENDIENTES: auditoría de UX/UI y cálculos del 26/11.

## [1.97.0] - 2026-11-25
### Agregado
- **Cambiar el panel desde la tira tocada en el 3D** (Leandro: "quiero editar desde la selección también"). En el
  panel de la tira (pared o techo): "Esta tira (de X a Y m) va con…" y, si es parte de un tramo, "Todo su tramo va
  con…". Escribe los tramos de la pared o del techo (los mismos de Paredes → "Otro panel en una parte") y los deja
  mínimos: las tiras de al lado se juntan, y volver al panel de la pared achica o borra el tramo
  (`tramosConPanel`).

## [1.96.0] - 2026-11-25
### Agregado
- **Otro panel en una parte de la pared o del techo** (Leandro: "algunos van a ser un modelo distinto, sin
  revestimiento interior, chapa-foil en cocina y baño (después revisto), y chapa-chapa en el resto"). En Paredes, cada
  pared tiene "Otro panel en una parte": desde, hasta (m desde la esquina izquierda, como las aberturas) y el panel; lo
  demás lleva el de la pared. En Techo, lo mismo a lo largo del techo (con los aleros, desde la punta que dice). Cada
  tramo es un paño aparte en el presupuesto (sus tiras y su precio), el 3D (con su color, sus juntas y sus T; tocarlo
  dice el tramo), los planos (una tabla y un despiece por tramo) y el Excel. `tramosPanel.js` (segmentosDePanel,
  panosDeLaPared, panosDelTecho); `params.paredes[lado].tramosPanel` y `params.tramosPanelTecho`.
- **Duplicar un revestimiento** (Materiales → Revestimientos): otro modelo igual (medidas y precios) para hacer el
  chapa-foil a partir del chapa-chapa.

## [1.95.0] - 2026-11-25
### Agregado
- **Los dos altos medidos en obra** (Leandro: "necesito poner el alto de las paredes manualmente, al igual que la
  inclinación del techo"). En Estructura → Planta: "Altura (lado bajo)" y **"Altura (lado alto)"**; la pendiente del
  techo sale sola. Cambiar un alto deja el otro como estaba. Abajo dice la pendiente en % y en grados (y en Techo, el
  campo de la pendiente también los grados). `pendienteParaAltos` y `gradosDePendiente` en geometria.js.

## [1.94.0] - 2026-11-25
### Arreglado
- **La leyenda "Por perfil" contaba tramos, no piezas** (Leandro: "ni en pedo tengo 34 piezas de 80x80 ni 92 de
  80x40"). Una transversal de piso cortada por 12 tirantes eran 13 "piezas". Ahora dice las piezas enteras y, aparte,
  en cuántos pedazos quedan al cortarlas en los cruces: con su archivo del 25/11, 80×80 "27 piezas (34 cortadas en
  los cruces) · 140,4 m" y C 80×40 "41 piezas (92 cortadas en los cruces) · 165,9 m" (las 4 transversales de piso
  van en 13 pedazos cada una). Las barras a comprar no cambian: 30 de 80×80 (6 m) y 19 de C (12 m).
### Notas (revisión de su archivo, para decidir)
- Las piezas agregadas tienen coordenadas fijas: al pasar el ancho de 4,50 a 4,80 m, agr:7 y agr:8 (soleras de 7,58 m
  en el Vecino) quedaron 15 cm adentro de la pared, y agr:10 y agr:11 (tirantes 80×80) siguen de 4,41 m. Ver PENDIENTES.
- La ventana nueva del Frente (ref:1795630235522) tiene el travesaño de antepecho a 1,65 m, en el mismo lugar que la
  faja: 1,78 m de C contados dos veces.

## [1.93.0] - 2026-11-25
### Agregado
- **El avance de un trabajo puede salir del Armado** (Leandro: "Zopapa me dice 0 % hecho, cuando ya registré caños
  instalados, que fueron por él"). En Obra → Avance y contratistas, cada trabajo tiene "El avance sale del Armado
  (fierros puestos: hoy N %)": el % hecho es el de los metros de hierro puestos (sin madera, mesadas ni tabiques) y se
  pone al día al marcar fierros (`porcentajeDeHierros`, `conAvanceDelArmado`).
- **A futuro** (Leandro: "los ladrillos y varillas para el tapial son una idea, no será un gasto próximo; las placas
  fenólicas sí serán próximas"):
  - Fundación → Tapial: "A futuro" saca sus materiales (cemento, arena, piedra, varillas, ladrillos) y el portón del
    presupuesto y los muestra aparte; "…pero las placas fenólicas se compran ya" las deja (con sus tirantes). En su
    proyecto: de 101 a 16 bolsas de cemento, $ 33,3 M → $ 31,9 M.
  - Presupuesto → Mano de obra por segmento: columna "A futuro" (no suma; se lista abajo del precio). Con el tapial:
    $ 31,9 M → $ 25,9 M.
  - Lista de compras: "Se lo compro a… → A futuro" en cada renglón, y "Toda esta parte a futuro" en cada parte. No
    entra en el total ni en lo que falta; arriba, "A futuro (no suma)" con lo que costaría.

## [1.92.0] - 2026-11-25
### Arreglado
- **La lista de compras no sumaba lo comprado por material** (Leandro: "cargué 12 perfiles que compré, debería
  recalcular en los que cargué y los necesarios para ver si realmente siguen faltando"). Lo comprado contaba solo en el
  renglón donde se marcó. En su proyecto, los 12 C 80×40 estaban anotados en "Marcos de aberturas", un renglón que ya no
  existe, y no contaban en ninguno. Ahora lo comprado es del material: primero cubre su renglón y lo que sobra cubre los
  demás de ese perfil (`repartirPorMaterial`). La fila dice "N de compras de otro renglón del mismo material".
### Agregado
- Arriba de la lista de compras, **Por material**: lo que lleva la obra, lo comprado y lo que falta o sobra
  (`resumenPorMaterial`). En su proyecto: 80×80 lleva 27, comprado 12, faltan 15; C 80×40 (barra de 12 m) lleva 13,
  comprado 12, falta 1.

## [1.91.0] - 2026-11-24
### Agregado
- **Para el proveedor de paneles, los 5 paños a revestir** (Leandro: "no necesito mostrarle la estructura de hierros,
  solo los 5 paneles para revestir"; "el selector tiene juntos piso, entrepiso y techo, y el techo lo debe
  presupuestar, piso y entrepiso no"). En Planos, "Para el proveedor de paneles" muestra las 4 paredes y **el techo
  como un paño más** (largo × faldón, con el alero, sus tiras y el plano de cada una), sin implantación, plantas ni
  instalaciones. En Imprimir hay una opción aparte, **"Techo: el panel con sus tiras"**, y el botón "Para quien cotiza
  paneles" la prende (sin "Piso, entrepiso y techo", que es la estructura). `vistaDelTecho` en planos.js.
- **Con o sin los cortes de las aberturas** (Leandro: "poder seleccionar si agrega los cortes de abertura, o no"): en
  Planos (para el proveedor) y en Imprimir, "Tiras enteras (las aberturas se cortan en obra)". Las tiras salen sin el
  recorte de la ventana ("entera (la abertura se corta en obra)"); el dibujo de la pared igual muestra dónde va.
  Solo cambia lo que se le muestra al proveedor: el presupuesto sigue con lo cargado en el panel.

## [1.90.0] - 2026-11-24
### Agregado
- **El techo en "Solo paneles"** (Leandro: "la solera superior es el mismo borde del techo que es el alero… debería
  poder seleccionar esos cambios y reutilizaciones de tiras"): cada pedazo del techo dice de qué tira sale (T1, T2…), y
  tocándolo se ve su tira, como en las paredes. Con "🏠 Adentro" prendido, el techo se oculta al mirarlo de arriba.
- **Elegir de qué tira sale un pedazo, tocándolo en el 3D**: en el panel de la tira tocada (pared o techo), "Pedazo de
  5,03 m: sale de la tira T5" con la lista de tiras (qué lleva cada una y cuánto sobra) o "que la elija la app". Sirve
  para mandar un pedazo del techo al sobrante de una pared y al revés. `destinosDeTiras` y `cambiarTiraManual` pasan al
  motor (los usan la hoja de corte y el 3D); `tiraDeCadaPedazo` devuelve también `tirasPorPared`.
### Notas
- La solera de arriba ya es el borde del techo: en su proyecto "techo con borde" está apagado, así que no hay un
  borde de techo aparte (no se cuenta dos veces el hierro) y los paneles de pared llegan hasta la solera.
- "Reusar el corte en diagonal" (B y D en pendiente) quedó en PENDIENTES: para que un corte en diagonal sirva a dos
  tiras, una va dada vuelta 180°, y eso pone el encastre del lado equivocado. Ahorra ≈ 10 cm de tira por par.

## [1.89.0] - 2026-11-24
### Agregado
- **Elegir varias piezas y marcarlas puestas de una vez** (Leandro: "seleccionar varias para registrar como
  instaladas, más rápido… manteniendo apretado Shift"). En el 3D, **Shift + clic** suma o saca una pieza (se ve
  blanca y celeste); en el celular, el botón **☑ Varias** hace lo mismo con cada toque. Arriba aparece "N piezas
  elegidas · metros · cuántas ya puestas" con **✓ Marcar puestas**, Medida ✓, Sacar "puesta" y Soltar (o Esc).
### Notas
- Pregunta de Leandro: "¿en los cruces está descontando la barra entera?". No: en cada corte se saca el ancho de la
  otra pieza (4 cm el C 80×40 de canto) más la luz de Uniones (5 mm de cada lado). Ej.: la transversal de 7,50 m
  cortada por 12 tirantes y los 2 bordes queda en 13 tramos que suman 6,81 m.

## [1.88.0] - 2026-11-24
### Agregado
- **Cada cruce, uno por uno** (Leandro: "debería poder ingresar dónde se une y dónde no, en cada cruce, no en general.
  También para poder ponerlo debajo del otro fierro. Me pasa en Transversal de piso"). Tocando un hierro en el 3D,
  **Sus cruces (N)**: con qué pieza y a cuántos metros, qué pasa hoy y para elegir: se corta esta o la otra, **una va
  debajo de la otra** (las dos enteras; la que se mueve baja o sube lo que miden las dos / 2) y cómo se une ese cruce
  (soldada, cubrejunta, chapa). "a todas" lo copia a sus cruces con ese tipo de pieza. En el 3D, un punto por cruce
  (rojo, verde, violeta): tocarlo marca su fila. `params.crucesElegidos` (`crucesElegidos.js`), lo aplica
  `aplicarUniones` (y `ponerDebajo`); cada pieza trae `cortesCon` y la estructura `crucesDePiezas`.
### Arreglado
- **Las piezas agregadas que se movían o editaban desaparecían del presupuesto y de la hoja de corte** (Leandro: "Borde
  de piso 7,58 m… no está unida"): al editarla, la pieza se armaba de cero y perdía su renglón (`insumo`). En su proyecto,
  12 de las 13 agregadas (soleras de 7,58 m, horizontales, tirantes 80×80, la zanca…) no se compraban: ahora suman
  6 barras de 80×80 y 1 de C 80×40. También se conservan madera, esquina, nivel, etc. (`aplicarEdicion`).
- Una agregada con un perfil de la lista elegido a mano va con ese perfil (antes, con el de su renglón): `compraDePieza`,
  `perfilDePieza` (planos) y el presupuesto.
### Notas
- "No está unida": en la versión que tenía abierta (v1.86) el borde era C 80×40 y el C tiene barra de 12 m en
  Materiales, así que entraba entero. En la v1.87 es 80×80 (barra de 6 m) y sale empalmado (1.1a + 1.27c).

## [1.87.1] - 2026-11-24
### Cambiado
- **Piezas a mano → Editadas: si le cambiaste el perfil, la fila lo dice** ("C 80×40 → 80×80") y los detalles muestran
  el perfil con el que queda (antes, el de antes de editarla, y parecía que no se había aplicado). Leandro: "edité
  perfiles que ahora son de 80×80 y no se actualizaron los colores". Con su archivo, en la v1.87.0 los bordes de piso
  A, B y D ya salen en 80×80 (color, precio y lista); en la v1.86.0 seguían como C 80×40: si los ve del color viejo,
  el navegador tiene la versión anterior (mirar la versión arriba, al lado del nombre, y recargar).
- `abreviarPerfil(nombre)` en coloresPerfil.js (antes, dentro de `nombreCorto` de PerfilesDeLasPartes).

## [1.87.0] - 2026-11-24
### Arreglado
- **El perfil elegido a mano en una pieza no se aplicaba si su pared tenía un perfil propio** (Leandro: "tampoco
  actualiza el color de mi pieza editada"): el perfil de la pared (Paredes → soleras, columnas, fajas, montantes) lo
  pisaba después, y la pieza seguía con el perfil, el precio y el color de antes. En su proyecto, dos soleras agregadas
  elegidas en 80×80 seguían como C 80×40. Ahora lo elegido en la pieza manda (`marcarPerfilesDePared`).
### Cambiado
- **Editar una pieza → Perfil**: botones con los perfiles de trabajo (80×80, C 80×40), "El de su tipo o pared" (con
  cuál es) y "otro…" para el resto de la lista (antes, un desplegable con los 17 perfiles). Leandro: "quiero elegir
  entre los materiales".

## [1.86.0] - 2026-11-24
### Agregado
- **Cruces y empalmes pieza por pieza** (Leandro: "seleccionar cuáles son enteras y cuáles quedan unidas en los cruces,
  como así también dónde están empalmados los hierros"). Tocando un hierro en el 3D:
  - **Entera en sus cruces**: pasa de largo y las que cruza se cortan contra ella (manda sobre la regla de su tipo,
    dentro de su red; si las dos están marcadas, decide la regla). `params.piezasEnteras`; `relacion` en uniones.js.
  - **Donde se corta, va**: soldada a tope (la de siempre), con **cubrejunta** o con **chapa**: las dos últimas suman
    al presupuesto una por cada cruce donde se corta (`params.unionesPieza`; renglones Cubrejuntas y Chapas de unión).
  - **Empalme**: dónde está (tramos y si cae sobre un apoyo), **moverlo** (a cuántos metros de una punta) y **"Ya
    está hecho así"**; "↶ automático" vuelve a la cuenta de la app. Si un tramo no entra en la barra, avisa y sigue la
    automática. `params.empalmesPieza`; `empalmeElegido` en el optimizador de cortes.
  - En el 3D, cada empalme con una marca (naranja: lo eligió la app; celeste: elegido a mano).
- En **Estructura → Piezas a mano**, "Cruces y empalmes elegidos" con "Deshacer" (y entra en el buscador).
### Arreglado
- Si la pieza elegida en el 3D cambia de id (un tramo que, al quedar entero, pasa a ser la pieza entera), la ficha
  sigue mostrándola (antes se cerraba).

## [1.85.0] - 2026-11-24
### Arreglado
- **Los colores "Por perfil" cambiaban solos** (Leandro: "no actualiza los colores de las piezas"): el color de cada
  perfil salía de su lugar entre los perfiles EN USO, así que al dejar de usar uno (ej. pasar los tirantes a 80x80) los
  demás se corrían de color. Ahora sale de su lugar en la lista de perfiles (Materiales), que no cambia.
- Dos perfiles en uso ya no comparten color (la lista de Leandro tiene 17 perfiles y la paleta 12: el 80x80 y el
  Montante PGC salían los dos rojos).
### Agregado
- **Elegir el color de cada perfil**: tocando su cuadradito en la leyenda del 3D (se recuerda en este navegador).
- En **Capas → Estructura**, con "Por perfil" prendido, un aviso: el color de los hierros lo da su perfil (por eso
  cambiar el color de Columnas o Vigas no se ve), se cambia en la leyenda o apagando "Por perfil".

## [1.84.0] - 2026-11-24
### Agregado
- **Buscador** (pedido de Leandro: "en piezas eliminadas y editadas necesito un buscador, y fijate dónde más sirve"):
  palabras sueltas, en cualquier orden, sin importar mayúsculas ni tildes, y medidas con coma o punto ("columna frente
  4,33"); dice cuántas quedan ("17 de 166"). Está en:
  - **Estructura → Piezas a mano** (agregadas, editadas y eliminadas juntas);
  - **Obra → Armado** (pared, tipo, medida, código de corte y estado: "falta techo", "puesta", "verificada");
  - **Obra → Lista de compras** (material, parte de la obra o proveedor);
  - **Presupuesto → Precios y detalle** (nombre, perfil o para qué es);
  - la **ficha de cada proveedor** (sus materiales).
  (`motor/buscar.js`: coincide, filtrarPor; `componentes/Buscador.jsx`.)
### Cambiado
- Con una búsqueda escrita, "Deshacer todas las ediciones" y "Restaurar todas" no se muestran (para no deshacer lo que
  no se ve).

## [1.83.0] - 2026-11-23
### Agregado
- **Armado en obra** (Leandro ya empezó a construir: "marcar qué fierros fueron ya instalados y confirmar medidas"):
  - **Obra → Armado**: los fierros por zona (cada pared, piso, entrepiso, techo, escalera…) y por tipo, con
    **Puesta** y **Medida ✓** en cada pieza, **✓ Todo puesto** por tipo o por zona entera, el avance (piezas, metros y %)
    y "Ver solo lo que falta poner".
  - **Medida real**: si lo medido en obra no coincide, se carga y la pieza queda de esa medida en el 3D, los planos y
    los cortes (el motor la aplica al final, después de las uniones; la punta del inicio queda fija). "↶ la del plano"
    vuelve a la calculada.
  - En el 3D, al tocar una pieza: **Instalada**, **Medida verificada** y **Medida real**. Botón **🏗 Avance**: lo
    puesto en verde y lo que falta en gris, con un cartel de cuánto va.
  - Se guarda con el proyecto (`params.avancePiezas`; motor/armado.js).
- **Alargar piezas**: en "Editar", cada punta se acorta o se alarga (número negativo, hasta 3 m); las verticales se
  pueden subir o bajar más allá de la original. Para agregar una pieza: Duplicar una parecida y ajustarla.
- **Qué perfil lleva cada parte del piso** (Estructura → Pisos y entrepiso): una fila por parte (borde, tirantes,
  transversales, columnas del entrepiso, vigas de cierre…) con sus piezas y metros, un botón por cada uno de los dos
  perfiles de trabajo (los más usados por la estructura: 80×80 y C 80×40) y "otro…". Avisa las piezas de esa parte con
  otro perfil elegido a mano (ej. los 7 bordes que iban como Columnas) y las pasa al de la fila con un botón.

## [1.82.2] - 2026-11-20
### Arreglado
- **El plano de cada pared muestra las tiras igual que el 3D**: con el panel por tira entera, dibuja cada pedazo (también
  los de arriba y abajo de una ventana) con la tira de donde sale (T1, T2…), los mismos números que el 3D ("Solo
  paneles") y la hoja de corte. Antes numeraba las columnas de tiras (1 a 8), que no es lo mismo. Las tres pantallas
  usan la misma cuenta (`tiraDeCadaPedazo` en revestimientos.js).
- En el plano, las juntas de los paneles ya no cruzan las ventanas (como en el 3D).

## [1.82.1] - 2026-11-20
### Agregado
- **En "Comparar" se elige**: cada casillero es un botón; tocarlo usa esa forma (sin recortes, recortes en la misma
  pared o en cualquier pared; descontando aberturas o todo entero) en el presupuesto, la hoja de corte y el 3D
  (`revestimiento.recortes`: 'pared' | 'entreParedes' | 'ninguno'). La diferencia es contra lo elegido.
- **"Usar el sobrante en…"** en cada tira con sobrante que sirve (Presupuesto → Cortes): lista los pedazos de cualquier
  pared que entran y los pasa a esa tira. Así se elige en qué pared va cada recorte.
- Con "recortes en cualquier pared", la hoja de corte junta todas las paredes y cada pedazo dice de qué pared es.
### Arreglado
- La comparación no tomaba en cuenta lo elegido a mano (ahora compara las formas automáticas).

## [1.82.0] - 2026-11-20
### Agregado
- **Comparar cómo cortar las tiras enteras** (en la ficha del panel): una tira por pedazo (sin usar recortes, con
  todo el desperdicio), usando los recortes en la misma pared (lo que calcula el presupuesto) o entre paredes; cada
  una descontando aberturas o todo entero, con las tiras y la plata y la diferencia (`comparativaDeTiras`).
- **Mover los recortes**: en Presupuesto → Cortes, cada pedazo tiene **"sale de…"** para elegir de qué tira cortarlo
  (de su pared, de otra o una tira nueva); los que quedan en "solo" los acomoda la app en lo que sobra. Si no entra,
  avisa. "Volver a lo automático" borra lo elegido (`tirasManuales` en el revestimiento; `pedazosConLugar`).
- En **"Solo paneles"** cada pedazo dice de qué tira sale (T1, T2…; en celeste, los elegidos a mano).
- **Cuál queda arriba de cuál** (`encimadosDePano`), en el 3D (con "Juntas") y en el plano de cada pared:
  - en **naranja**, el empalme vertical: el tramo de arriba va por fuera del de abajo, con los cm que se encima;
  - en **verde**, el encastre: el costado de la tira que monta sobre la de al lado (ancho total − ancho útil; hace
    falta cargar el ancho total del panel).
  - Con "Solo paneles", un cartel explica los colores.
### Cambiado
- Las juntas horizontales de un panel por tira entera van donde termina la tira (antes, en el largo máximo).
- En la hoja de corte de las tiras: "se usa entera" (sin sobrante), "sobra X (sirve)" o "(se tira)".
- **El tapial arranca apagado en el 3D** (tapaba la casa): se prende en Capas → Terreno → Tapial.

## [1.81.0] - 2026-11-20
### Agregado
- **Proveedores que cotizan en dólares** (ALPANEL): en su ficha, "Cotiza en: Dólares" y el **dólar** (pesos por US$ 1,
  a mano). Sus precios se cargan en US$ (con centavos: "300,50") y debajo dice cuánto da en pesos; el presupuesto, el
  plan de compra y la lista de compras usan los pesos. El flete sigue en pesos. Los de antes quedan en pesos.
  (`precioEn` convierte, `enDolares`, `aPesos`, `leerPrecio` en proveedores.js.)
- **Revestimiento cobrado por tira entera** de largo fijo (Materiales → Revestimientos → "Se cobra: por tira entera"):
  los pedazos de cada pared se acomodan en tiras enteras (como las barras de hierro) con los recortes en la misma pared;
  el precio va por tira. Si compartiendo los recortes entre paredes se compraría menos, el renglón lo dice. En
  Presupuesto → Cortes, cada tira con los pedazos que salen de ella y lo que sobra, pared por pared (`tirasEnteras`).
- **Vista "Solo paneles"** en el 3D: los revestimientos con sus juntas (dónde termina cada tira y cada tramo) y las
  aberturas, sin hierros, OSB, muebles, terreno ni personas.
### Cambiado
- En "Precios y detalle", el precio de un proveedor en dólares no se edita (se ve en pesos): se carga en US$ en Materiales.

## [1.80.0] - 2026-11-20
### Agregado
- **Tapial encadenado** (Estructura → Fundación, obra civil y terreno → Obra civil): un **pilotín bajo cada columna**
  (ø 0,20 x 1,50 m de fábrica, editables) unidos por la viga de fundación, columnas cada X m, encadenado y el muro.
- **Ladrillo a elegir** para el tapial: hueco 8, 12 o 18, común o bloque de hormigón (cambia cuántos van por m² y el
  mortero; cada uno con su renglón en el presupuesto).
- **Encofrado con placas fenólicas propias**: las placas (1,22 x 2,44, 18 mm, +15 % de cortes) y los metros de tirante de
  pino 2" x 3" para encofrar N tramos entre columnas a la vez (de fábrica 2; se reusan). O "no lo cuento" si es prestado.
- **"Según el albañil"**: al lado de lo calculado del tapial (cemento, arena, piedra, hierro, ladrillos, fenólicos,
  tirantes) se carga lo que dijo él; manda en el presupuesto, la lista de compras y el pedido para cotizar, y el
  renglón lo dice ("el tapial, según el albañil"). 0 = vuelve a lo calculado.
- **Dosificación "como la dice el albañil"**: 1:2:3, 1:2:2, 1:3:3 o 1:3:4 para el hormigón y 1:4, 1:3 o 1:5 para el
  mortero; elegirla completa los kg y m³ (valores aproximados, a validar).
- **Portón corredizo** en el tapial: lado, distancia desde la esquina, ancho y alto. El hueco no lleva muro ni encadenado
  (la viga de fundación sigue, el riel va encima; una columna más). Lleva el **bastidor de caño 40x40** con su hoja de
  corte (marco, travesaño y un montante por metro), la **chapa o el metal desplegado** (a elegir), el **riel** y los
  **herrajes** (ruedas, guía con rodillos, topes, cerradura). Va en la parte "Tapial" de la obra. Se ve en el 3D (la
  hoja gris) y en el plano de implantación.
- **Capa "Tapial"** en el 3D (Capas → Terreno): se apaga aparte (antes iba con "Construcciones").
### Cambiado
- El pedido para cotizar dice el largo de las barras ("4 barras de 6 m").
- Los tapiales que ya estaban cargados suman los pilotines y el encofrado de fábrica (se destildan en la tarjeta).

## [1.79.1] - 2026-11-20
### Agregado
- **"📋 Copiar pedido para cotizar"** en cada parte de la obra (Obra → Partes de la obra): copia lo que lleva esa parte
  en texto, sin precios, para mandárselo por WhatsApp a cada corralón y comparar con la misma lista. Junta sus
  materiales (incluidos los agregados), lo de obra civil ya pasado a lo que se compra (bolsas de cemento, m³ de arena
  y piedra, varillas, ladrillos) y los extras de antes. La excavación no va (es trabajo). `textoParaCotizar` en
  motor/partesObra.js, con su test.
### Cambiado
- `BotonCopiar` pasó a su propio archivo (componentes/BotonCopiar.jsx) para usarlo en el Presupuesto y en Obra.

## [1.79.0] - 2026-11-20
### Agregado
- **Comparar presupuestos por parte de la obra** (Obra → Partes de la obra, en cada parte):
  - **Materiales con precio por proveedor**: "+ Material para <parte>" (ej. Ladrillo hueco 8 para el Tapial), con
    cantidad, unidad y el precio de cada corralón. Son accesorios con `parte` (se guarda con el proyecto) y entran al
    presupuesto, al plan de compra y a la lista de compras como cualquier material.
  - **Presupuestos de mano de obra**: "+ Presupuesto de mano de obra" (quién y cuánto cobra el total), con "el más
    barato" marcado. **Elegir** uno lo pasa al cierre (el segmento de esa parte, como monto total) y al seguimiento
    (el trabajo con quién lo hace). Cambiar el monto del elegido lo actualiza en los dos.
  - `motor/manoDeObraPartes.js` (cotizaciones en `seguimiento.cotizaciones`, validadas).
- **Desperdicio de placas editable**: Estructura → Pisos, "Recortes de placas (los 2 pisos)" en % (0 a 50; de fábrica
  10 %, los proyectos de antes también). Cambia las placas de OSB y los m² de machimbre (`params.desperdicioPlacas`).
- **Notas de ayuda en una línea** (`NotaPlegable`): las notas grises largas muestran la primera línea y "más ▾" para
  verlas enteras (84 notas de las tarjetas; los diálogos, los planos y el manual quedan como estaban). Al imprimir
  salen enteras.
### Cambiado
- **La lista de compras está solo en Obra** (estaba dos veces): el Presupuesto tiene el botón "🛒 Lista de compras (en
  Obra)" que lleva a esa sub-pestaña.
- **Las etiquetas del terreno arrancan apagadas** en el 3D (línea municipal, calle, pozo, pilar de luz): tapaban la
  casa. Se prenden en Capas.
- Los materiales que se agregaban por parte con precio único ("+ Agregar a…") se reemplazan por los de arriba; los ya
  cargados siguen, bajo "Extras con precio único (cargados antes)".
### Arreglado
- **Las tablas angostas se salían de costado** (`tabla-segmentos`: mano de obra, obra civil, instalaciones, equipos,
  comparativa de revestimientos y contratistas): con el panel de menos de 600 px cada renglón es una ficha con el
  nombre arriba y cada dato con su título.
- Elegir un presupuesto reconoce el segmento aunque lo hayas renombrado ("Pozo séptico-Jose", "Pilotines+Pilar"): antes
  creaba otro y esa mano de obra se sumaba dos veces.

## [Sin versión] - 2026-11-19
### Documentación
- PENDIENTES.md ordenado y limpio: solo lo abierto (de 588 a 140 líneas), agrupado por tema y prioridad, con "Lo que
  sigue" y "De tu lado"; se sacaron los ya resueltos que seguían abiertos (tabiques, aleros, norte, links de la nube,
  accesorios calculados, total a la vista) y se juntaron los repetidos. Lo resuelto y el detalle de cada pedido quedó
  tal cual en HISTORIAL-PENDIENTES.md (nada se perdió).

## [1.78.0] - 2026-11-18
### Cambiado
- **El aviso de lo que no tiene precio es una sola línea** ("⚠ 12 materiales sin precio en ningún proveedor · no están
  en el total · tocá para cargarlos"); antes la lista entera ocupaba media pantalla en el celular. Al abrirla, un
  botón por material (uno por material aunque lo usen varios renglones). También sale con un solo proveedor.
### Agregado
- **Cada material del aviso lleva a cargarle el precio**: cambia a Materiales, a la sub-pestaña que corresponde
  (Perfiles y cortes, Otros materiales o Revestimientos) y abre la ficha del material, a la vista y marcada. Usa el
  mismo foco que el 3D (`irAPrecio` en App; `plan.sinVendedor`; ListaPerfiles se abre con el foco).
- Lo que se trae a la vista ya no queda tapado por las pestañas y sub-pestañas pegadas arriba (`scroll-margin-top`).
- Cambiar de pestaña a mano suelta lo que quedó abierto desde el aviso o el 3D.

## [1.77.1] - 2026-11-18
### Arreglado
- **Los materiales que la app agrega a un proyecto que ya tiene proveedores quedan sin precio** (soleras PGU,
  tornillos, cinta, masilla, y antes cemento, arena, piedra…). Hasta ahora recibían su precio de ejemplo en el primer
  proveedor, como si fuera real (`conProveedores`: solo un proyecto sin proveedores, el de fábrica o de antes de v1.25,
  arranca con los de ejemplo).
### Agregado
- **Aviso de precios de ejemplo ya guardados**: en la ficha del proveedor, "⚠ N precios de ejemplo" con la lista y
  "Borrar los de ejemplo"; cada renglón y cada material lo marcan (`esPrecioDeEjemplo`, `preciosDeEjemplo`: mismo
  número que el de fábrica, sin precio con tarjeta y ningún otro proveedor lo tiene).
- En el proyecto de Leandro: 7 precios de ejemplo en centrosider.com.ar (tirantes de madera, cemento, arena, piedra,
  hierro ø8, ladrillo común, excavación). Borrándolos, el total pasa de $ 15.984.530 a $ 15.119.480.

## [1.77.0] - 2026-11-18
### Agregado
- **Precio por kilo**: cada hierro se puede cotizar en $/kg en cada proveedor (columna "o $/kg"); la barra sale de
  $/kg × kg/m × largo. Por barra y por kilo se excluyen (cargar uno borra el otro). En la ficha del proveedor, "¿Te
  cotiza el hierro por kilo?" pone el mismo $/kg a todos sus hierros. `precioBarraPorKg`, `conPrecioCambiado`.
- **Tirantes de madera por largo comercial**: en tablas de 3,05 / 3,66 / 4,27 / 4,88 m con el optimizador de cortes
  (antes, los metros justos). El renglón dice cuántas de cada largo y cuánto sobra (motor/maderaComercial.js).
- Hoja "Preguntas para el herrero y el durlero — Loft amueblado" (Claude Docs) con los valores del proyecto de Leandro.

## [1.76.0] - 2026-11-18
### Agregado
- **Compartir sin la parte de plata** (de fábrica): el link no lleva los trabajos y sus pagos, las compras, los
  contratistas ni las finanzas (créditos, acreedores). Medidas, materiales, precios y partes terminadas sí. Los links
  cortos de la nube recuerdan la elección y cada "Guardar" sube igual; al abrir tu propio link en tu compu se conserva la
  plata guardada ahí (proyecto/sinPlata.js: `sinLaPlata`, `conLaPlataDe`).
- **Tabiques de Durlock completos**: las soleras y el dintel van a "Soleras de tabiques" (PGU, perfil propio) y los
  montantes quedan en "Estructura de tabiques" (PGC). Renglones nuevos: tornillos T1 (por montante), T2, cinta y masilla
  (por m² de placa). Rendimientos editables en Paredes → Tabiques → "Tornillos, cinta y masilla" (de fábrica: 20 T2/m²,
  4 T1 por montante, 1,5 m de cinta y 0,9 kg de masilla por m²; a validar con el durlero). motor/durlock.js.
- **El OSB (o machimbre) del piso 2 descuenta el hueco de la escalera** cuando sube por adentro del entrepiso (las
  pisadas o descansos debajo del entrepiso sin los 2 m de paso libre). `huecoEnElEntrepiso` en escalera.js.
### Seguridad
- `npm audit fix`: vite 8.3.8 y source-map-js 1.2.3 (dos vulnerabilidades altas del servidor de desarrollo). 0 vulnerabilidades.

## [1.75.0] - 2026-11-18
### Cambiado
- **El 3D se dibuja solo cuando algo cambia** (antes, 60 veces por segundo siempre, aunque estuviera quieto u oculto:
  gastaba batería). El bucle sigue moviendo personas, perros, puertas y la cámara, pero dibuja solo si:
  React cambió algo del visor, se usó el mouse, la rueda o el teclado, cambió el tamaño, o se movió la cámara (girar,
  la inercia al soltar, primera persona) o alguien de la escena (personas, perros, puertas). Con "Ocultar 3D" o el
  celular en Datos no dibuja nada.
- Medido: con el proyecto de ejemplo quieto, 0 cuadros en 2 s (antes ~120); al soltar después de girar, la inercia
  dibuja unos 5 s y para. Con perros que deambulan (proyecto de Leandro) dibuja solo mientras se mueven (~12 por segundo en la prueba).

## [1.74.1] - 2026-11-18
### Arreglado (de la auditoría del 18/11)
- **Escribir en la pestaña Obra ya no recalcula toda la obra.** La causa de fondo: `conPanelesExistentes` armaba
  siempre un `paredes` nuevo, y eso anulaba `useSinCambiosSalvo` (v1.47): cada letra en una nota o un pago volvía a
  generar la estructura, el presupuesto, ~20 presupuestos de la comparación, los planos y el 3D. Ahora devuelve el
  mismo objeto si no hay nada que corregir (pasó a motor/presupuesto.js, con test). Además `aberturasValidas` depende
  de `paramsObra` (no de `params`).
- **Lista de compras**: el catálogo se resuelve una vez (`materialPorId`), no por cada renglón × proveedor.
- **Desplegables de perfil**: el texto de cada perfil se arma una vez (WeakMap) y Materiales guarda su catálogo con
  precios (`useMemo`): eran lo más lento del panel.
- **Comparación de proveedores**: se calcula diferida (`useDeferredValue`): al cambiar una medida primero se ve el
  cambio y la comparación se pone al día enseguida.
- **Comparación de proveedores y de revestimientos**: ahora dependen también del disco, el retazo y los empalmes
  (faltaban; no se notaba porque la obra se recalculaba de más por el error de arriba).
### Medido (proyecto real, 3D oculto, Chromium sin GPU)
- Una letra en Obra: ~250 ms → ~90 ms. Un cambio de medida: ~260 ms → ~150 ms. Con el 3D visible suma lo que tarda
  en dibujar un cuadro (en una compu con placa de video, mucho menos que en la prueba).

## [1.74.0] - 2026-11-18
### Agregado
- **Precios con fecha**: cada proveedor guarda cuándo se cargaron sus precios (se pone sola al cambiar uno). En su ficha
  dice "precios del 12/11 (hace 6 días)" y, si pasaron más de 30 días, ⚠ y el Presupuesto avisa arriba con qué
  proveedores. "Siguen iguales hoy" pone la fecha de hoy sin tocar los precios (`preciosAl`, motor/resumenPrecios.js).
- **↶ Deshacer** en la lista de compras: borra la última marca (Retirado / Pagado) de ese renglón; una compra cargada a
  mano no se toca (`ultimaDesdeLista`, `deshacerMarca`).
- **Mano de obra de cada parte**: en el seguimiento, cada trabajo elige su "Parte de la obra" (ej. Pilotines ↔ el trabajo
  de José). La parte muestra sus trabajos (quién, % hecho, pagado) y, si está terminada y el trabajo no llegó al 100 %,
  "Marcar el trabajo terminado". También se une o se separa desde la parte (`rubro.parteObra`, `trabajosDeLaParte`).
- **Compras en el PDF y el Excel**: la lista de compras por proveedor (con casilla para tildar a mano) y las compras
  hechas; opción "solo lo que falta comprar" para llevarla al corralón. Hoja "Compras" en el Excel (`informeDeCompras`).
- **Auditoría** de deuda técnica, rendimiento, UX/UI y seguridad en PENDIENTES.md (sin arreglos aplicados).
### Cambiado
- La barra de sub-pestañas queda **pegada debajo de las pestañas** al bajar (en la compu; en el celular no, para no tapar).
- Estructura: "**Fundación, obra civil y terreno**", con la Fundación primero.

## [1.73.0] - 2026-11-17
### Agregado
- **Sub-pestañas** dentro de cada pestaña (se ve una parte a la vez y se recuerda la última de cada una):
  - Estructura: Planta · Pisos y entrepiso · Escalera · Techo · Fundación y terreno (con la obra civil) · Piezas a mano.
  - Paredes: Paredes y aberturas · Mesadas · Tabiques · Muebles · Personas.
  - Materiales: Proveedores · Perfiles y cortes · Otros materiales (y los que agregás) · Revestimientos · Uniones.
  - Instalaciones: Instalaciones · Equipos.
  - Obra: Lista de compras · Compras hechas · Partes y extras · Avance y contratistas · Finanzas.
  Con un número al lado cuando tiene cosas (piezas a mano, mesadas, compras…). Lo elegido en el 3D pasa solo a su
  sub-pestaña (una pared → Paredes y aberturas; un piso → Pisos). componentes/SubPestanas.jsx (useSubPestana,
  subDeTarjeta, BarraSubPestanas, PanelSub).
### Cambiado
- **Una sola barra de sub-pestañas** para todo (también la del Presupuesto): chips en un renglón que pasan abajo si no
  entran (antes en el Presupuesto quedaba "Precios y detalle" sola en un segundo renglón).
- **Desplegables y campos con estilo oscuro en toda la app** (antes los que no estaban dentro de un formulario salían
  blancos del navegador: "Se lo compro a…", "+ Precio en otro proveedor", pagos…).
- **Lista de compras en el panel angosto o el celular**: cada renglón es una ficha (material y cantidad, estado, proveedor
  y los botones a lo ancho); antes "Marcar" quedaba afuera de la pantalla.
- Materiales: cuando un apartado es lo único de su sub-pestaña (Proveedores, Revestimientos) no repite el título ni se pliega.

## [1.72.0] - 2026-11-17
### Agregado
- **Lista de compras** (Presupuesto → sub-pestaña, y en Obra): cada material por proveedor y por parte de la obra, con su
  cantidad y estado (falta · retirado sin pagar · comprado y pagado · parte terminada). Se pone cuánto se retiró
  (puede ser una parte) y "Retirado" (queda como deuda) o "Pagado": la compra se anota sola en Compras hechas. "Pagar lo
  retirado" salda la deuda. Filtro: todo / lo que falta / retirado sin pagar. motor/listaCompras.js,
  componentes/ListaDeCompras.jsx.
- **"Se lo compro a…"** en cada renglón: otro proveedor o ninguno (lo consigo yo / ya lo tengo). El plan de compra y el
  total lo respetan (`planDeCompra(…, asignaciones)`, `NINGUNO`).
- **Proveedor nuevo desde el precio de un material** ("+ Precio en otro proveedor… → + Proveedor nuevo…").
### Cambiado
- **Precios de un proveedor** (su ficha): de fábrica solo lo que tiene precio ahí; "Ver también lo que no tiene precio" para
  cargar nuevos (antes el tilde era al revés).
- **Precios de un material**: solo los proveedores que lo tienen; los demás se suman desde "+ Precio en otro proveedor".
- **Perfil de una pieza** (editarla en el 3D): la lista de perfiles (Caño 80x80x2.0…), no los renglones donde se usa
  (`perfilLista` en la edición: la pieza se cotiza con ese perfil en un renglón "(editada a mano)").
- **Pieza elegida en el 3D**: primero el tipo, el largo y el perfil ("Solera superior · 7,58 m · Caño 80x80x2.0"), sin
  "Seleccionada:".
- El lint revisa variables sin definir (no-undef, con los globales del navegador).

## [1.71.0] - 2026-11-17
### Agregado
- **Revestimientos: "Descontar las aberturas"** (de fábrica sí). Sin tildar se piden tiras (o placas) enteras y los huecos
  se cortan en obra: sin rellenos ni sugerencias para correr ventanas. Cada revestimiento dice cuánto se ahorra
  descontándolas ("pedís 143,12 m² en vez de 145,07: te ahorrás 1,95 m² ≈ $ …"): lo que se arriesga si un hueco viene
  mal cortado. `costadoEfectivo` y `ahorroPorAberturas` en motor/revestimientos.js.

## [1.70.0] - 2026-11-17
### Agregado
- **Descartar un proveedor** (Materiales → Proveedores): no aparece más en el presupuesto, en "el más barato", en las
  listas de precios ni en el plan de compra. Queda abajo en "Descartados" con sus precios ("Volver a usar" o "Borrar
  del todo"). Si el presupuesto calculaba con uno descartado, pasa al primero que queda.
- **Partes de la obra** (Obra): Pilotines y zapatas, Piso, Paredes, Entrepiso, Cubierta, Escalera, Techo,
  Revestimiento, Mesadas, Tabiques, cada parte de obra civil (tapial, pilar, cámara, pozo) y cada instalación.
  "Terminada": sus materiales ya no faltan (la obra civil se recalcula sin esa parte). "+ Agregar a…": extras de
  la parte (ej. manguera de riego para el nivel, tanza) que suman al presupuesto y a la lista de materiales.
  motor/partesObra.js, componentes/PanelPartesObra.jsx.
### Cambiado
- "Falta comprar" usa el precio del plan de compra (donde conviene) cuando hay varios proveedores.
- La lista de materiales dice "✓ parte terminada" o lo que falta también sin compras cargadas.

## [1.69.0] - 2026-11-17
### Agregado
- **Compras hechas** (Obra): fecha, proveedor y renglones. Un renglón es un material de la lista del presupuesto
  (ej. 12 bolsas de cemento para Pilotines: descuenta cantidad y plata) o un ticket suelto (descuenta solo la plata).
  Queda pagada entera; si no, se marca cuánto falta. motor/compras.js, componentes/PanelCompras.jsx.
- **Presupuesto**: arriba "Ya gastado · falta comprar · debés"; la lista de materiales dice lo comprado de cada uno
  ("✓ todo" o "10 · faltan 12") y "Copiar lo que falta".
- **Contratistas**: una lista (nombre, oficio, teléfono); cada trabajo elige el suyo y abajo cada contratista agrupa sus
  trabajos con lo contratado, lo pagado y lo que falta, con "+ Trabajo para…". Los proyectos de antes arman la lista
  con los nombres de "Quién".
- **Marcar pagado todo** en cada trabajo (carga lo que falta como un pago de hoy).
### Cambiado
- Un rubro de materiales suma lo pagado en las compras hechas a ese proveedor (mismo nombre); las compras a otros
  proveedores suman aparte en el resumen de la obra.

## [1.68.0] - 2026-11-17
### Agregado
- **Hoja de corte**: cada barra numerada (Barra 2.3 = grupo 2, barra 3) y cada pieza con su letra. El mismo código (2.3b)
  sale al tocar la pieza en el 3D y, con "Número de corte en cada pieza", en los planos. Con el mouse sobre una barra
  (o su 👁) se pintan sus piezas en el 3D. motor/hojaDeCorte.js.
- **Empalmes sobre un apoyo**: una pieza más larga que la barra se une donde cruza otra (viga, transversal, columna) y
  el optimizador prueba las formas posibles y se queda con la que gasta menos barras. Se puede apagar ("donde rinda
  más"). motor/empalmes.js.
- **Disco y retazo editables** (Materiales → Qué perfil va en cada parte): mm por corte (antes 3 fijos) y desde qué
  largo un sobrante se guarda (antes 30 cm fijos).
- **Revestimientos**: ancho total y encastre (el ancho útil sale solo: total − encastre, ej. 1000 − 50 = 950 mm);
  costado mínimo al lado de una abertura (antes 30 cm fijos); dónde va la tira angosta (derecha, izquierda o repartida).
- **Rellenos de recortes**: cada relleno al costado de una abertura sale del recorte de otra tira (dice de cuál) o del
  sobrante de una angosta; si no hay, se compra (entra en la cuenta).
- Las juntas de los rellenos se ven en el 3D.
### Cambiado
- **Pisos**: cada piso con sus preguntas: cómo se cruzan tirantes y transversales (mismo plano o apoyados), qué queda
  entero, la altura y **borde y tirantes** (ahora por piso; antes uno para los dos). Se sacaron de Materiales → Uniones
  (estaban repetidos), igual que vigas y correas (quedan en Techo). componentes/ArmadoPiso.jsx.
- El optimizador recuerda los últimos resultados (el presupuesto con cada proveedor no se vuelve a calcular).

## [1.67.0] - 2026-11-16
### Agregado
- **Plano de cada panel** (Planos, debajo de cada pared, y en el PDF): un dibujo por pedazo a pedir con su ancho y largo,
  el corte inclinado, los recortes de las aberturas (rayados, con su medida y lugar) y, en verde, **el costado que
  superpone** sobre la tira de al lado. Nuevo dato del revestimiento: "Lado que superpone" (izquierdo de fábrica: se
  coloca de izquierda a derecha). `pedazosDeLaTira` en motor/cortesPaneles.js.
- El cartel de lo elegido en el 3D se achica a su título con ▴ (y se recuerda).
### Cambiado
- **Paneles partidos por una abertura**: si al costado de una ventana o puerta quedan menos de 30 cm de la tira (como la
  tira 7 del Frente de Leandro, con 10 cm), la tira ya no se pide entera para recortarla: va en dos pedazos (abajo y
  arriba) y el costado angosto es un **relleno** de un retazo. Descuenta el alto de la abertura de lo que se compra.
  (`COSTADO_MINIMO`, `parteLaTira`, `intervalosDeTira`, `rellenosDeTira` en motor/revestimientos.js.)
- El cartel de lo elegido en el 3D es más angosto (360 px), más chico de letra y con un alto máximo.

## [1.66.0] - 2026-11-16
### Arreglado
- **Planos de pared**: el borde del entrepiso apoyado sobre una pared (ej. el Frente) no salía en el plano de esa pared
  porque es del grupo "piso 2". Ahora toda pieza del entrepiso que queda en el plano de la pared se dibuja, va a su
  lista de piezas y su altura se acota como una faja. La viga de cierre (adentro) sigue solo en la planta.

## [1.65.0] - 2026-11-16
### Agregado
- **Tocar un panel en el 3D**: un clic en una pared revestida pinta esa tira (o placa) y muestra su número (igual que en
  Planos), ancho, largo a pedir (o los pedazos) y sus cortes. `tiraEnPunto` en motor/cortesPaneles.js.
- **Materiales**: cada proveedor trae adentro la lista de **todos los precios de la obra** en él (con "ver solo los que
  faltan"): se carga la lista de un corralón de una vez. "+ Agregar material" en "Materiales que agregás vos".
### Cambiado
- **Materiales**: cada apartado se pliega y cada proveedor, material, accesorio y revestimiento es una ficha plegable con
  su precio en el encabezado: el del proveedor elegido y, si no lo vende o hay otro más barato, desde cuánto y dónde
  (motor/resumenPrecios.js). Con su proyecto, la pestaña pasó de ≈ 15.500 px de alto a ≈ 6.600.
- Un perfil arranca desplegado solo si no tiene precio en **ningún** proveedor (antes, en el elegido: con uno que no
  vende hierro se abrían todos).
- Las fichas plegables (también las de equipos, mesadas y muebles) ya no heredan el estilo del encabezado de la app
  (tenían un recuadro de más).
- Precios de más de mil millones marcados con ⚠ (error de tipeo).

## [1.64.0] - 2026-11-16
### Agregado
- **Piezas agregadas, eliminadas y editadas**: cada renglón muestra sus características (perfil, largo, vertical /
  horizontal / inclinada y a qué altura) y un 👁. Con el mouse encima la pieza se pinta en el 3D; una **eliminada** se
  dibuja como fantasma rosa en su lugar, para verla antes de restaurarla. Nuevo criterio de resaltado `{ tipo: 'pieza' }`
  (incluye sus tramos `id~n`).
### Cambiado
- **Ver estructura de hierro** también oculta los tabiques (el baño de montantes PGC) y sus etiquetas.

## [1.63.1] - 2026-11-16
### Cambiado
- Ficha del revestimiento: "Ancho útil" y "Solape" parecían lo mismo. Ahora dicen qué es cada uno: **Ancho útil (lo que
  cubre cada tira, sin el encastre)** es a lo ancho; el solape pasa a **"Tiras en tramos encimados"**, que es a lo
  largo y solo cuenta si la pared es más alta que el largo máximo de una tira.

## [1.63.0] - 2026-11-16
### Agregado
- **Tamaños y cortes de los paneles** (Planos, en cada pared; también en el PDF y el Excel): cada tira de izquierda a
  derecha con su ancho, lo que se pide y qué cortarle (a lo largo la angosta, inclinado arriba, el recorte de una
  abertura que la toma en parte, con su medida y posición), y cuánto se compra, se usa y se tira. Las juntas de los
  paneles se ven punteadas en el plano de la pared, con el número de cada tira.
- **Retazos de paneles entre paredes**: la tira angosta de una pared sale de lo que sobra a lo ancho de la de otra (si
  no es más alta): se compra una menos. Se puede apagar en la ficha del revestimiento ("Aprovechar retazos").
- **Ventanas en base a los paneles**: en cada abertura, "💡 Corriéndola N cm…": cuánto correrla para que su borde caiga
  en una junta y cuántos m² de panel se ahorran, con un botón para correrla.
- **Cortes de hierro**: se prueban varias formas de acomodar las piezas (primer y mejor ajuste, llenar cada barra con
  la mejor combinación, vaciar las barras menos usadas y órdenes mezclados) y se queda con la de menos barras y
  sobrantes más largos. Los sobrantes desde 30 cm son **retazos** (se guardan); en Cortes, el total de barras, metros
  usados, retazos y lo que se tira, y la lista de retazos.
### Cambiado
- **Barra del 3D en tres grupos** (cámara · qué se ve · herramientas), con ícono y nombre corto (solo íconos si el 3D
  es angosto); la ayuda de cómo moverse va en "?" (y sola al medir o recorrer). Capas con el mismo estilo.

## [1.62.0] - 2026-11-16
### Cambiado
- **Un color por cada hierro, de fábrica** (pedido de Leandro: el mismo 80x80x2 se veía de dos colores): "🎨 Color por
  perfil" arranca prendido (también si estaba guardado apagado). El mismo caño se reconoce aunque esté cargado distinto
  (rectangular 80x80 = cuadrado 80x80, "2" = "2.0", con o sin espacios, o elegido solo con su texto).
- **"Ver estructura de hierro" también saca las personas, los perros, las mesadas y las instalaciones.**
- **Pestañas nuevas**: una barra en un renglón con ícono y nombre corto (con el panel ancho, el nombre completo); el
  total del presupuesto y lo pagado en pocas letras ("$ 16,4 M"; el número entero, al pasar el mouse).
### Agregado
- **Ancho del 3D regulable** (en la compu): se arrastra el borde entre el 3D y el panel (o con ← →); doble clic vuelve
  al de fábrica. Se acuerda en el navegador.

## [1.61.0] - 2026-11-16
### Agregado
- **Techo en el mismo plano con marco perimetral**: el marco (borde del techo) queda entero y las vigas y las correas
  terminan contra su cara; en las esquinas, las puntas van entre los bordes. Todo al ras de las vigas.
- **Nadie se encima**: personas y perros ocupan su lugar. El que camina, si el siguiente paso lo mete en otro,
  espera; si sigue trabado, busca otro camino esquivándolo. Si adonde iba ya hay alguien, se queda al lado. Los que
  quedaron encimados quietos se separan solos.
- **Sillón por cuerpos** (de fábrica 3; en su ficha, de 1 a 5, y el ancho acompaña): en el 3D se ven los almohadones
  de cada cuerpo y cada cuerpo es un lugar para sentarse. **La cama de 2 plazas tiene 2 lugares.** Dos personas van a
  lugares distintos; si está lleno, avisa "está ocupado".
- **Los perros se suben al sillón y a la cama**: tocando el perro y después el mueble, o solos: a veces, al salir a dar
  una vuelta, se suben a un lugar libre y se echan un rato.

## [1.60.0] - 2026-11-16
### Arreglado
- **La app se caía al cambiar "Tirantes y transversales"** (proyecto de Leandro): una pieza editada a mano (ej. un
  tirante recortado) quedaba cortada en tramos por las uniones al cambiar la forma, la lista de "Editadas" no la
  encontraba y la pantalla se rompía. Ahora suma sus tramos ("en 2 tramos"). También: al cerrarse, el 3D no liberaba
  los materiales del color por perfil (otro error), y el piso 2 armaba sus transversales con la forma de planta baja.
- Los planos de pared emparejaban mal los huecos cuando había una abertura "a futuro".
### Agregado
- **Paredes para el proveedor de paneles**: solo el contorno, las aberturas a cortar y sus cotas (desde la esquina y
  desde el piso), sin la estructura, sus medidas ni las piezas; las aberturas "a futuro" no salen (la pared va entera).
  En Planos (casilla) y al imprimir o exportar (opción nueva; el atajo "Para quien cotiza paneles" la usa).
- **Perfiles C al ras del borde**: los tirantes y transversales de cada piso van con la cara de arriba al ras del
  borde (antes eje con eje: si el borde era más alto, quedaban más abajo). Con tirantes apoyados, los transversales
  al ras y los tirantes arriba. Se elige en planta baja y en el piso 2 ("Eje con eje" deja todo como antes).
- **Techo como los pisos** (tarjeta Techo y Uniones): correas apoyadas sobre las vigas (como siempre) o en el mismo
  plano, con las vigas enteras o las correas enteras (se cortan y se sueldan), al ras de las vigas o eje con eje.

## [1.59.0] - 2026-11-12
### Agregado
- **🔩 Ver estructura de hierro** (barra del 3D): oculta maderas (tirantes, escalones, machimbre), revestimientos,
  OSB, aberturas y muebles; quedan los marcos, montantes y perfiles C. Al apagarlo vuelve todo como estaba (no toca
  las casillas de Capas).
- **Abertura a futuro** (ficha de cada abertura): se arma su marco (dintel, jambas, alféizar) pero la pared va
  **revestida entera**, para cortarla y colocar la abertura el día de mañana. En el 3D se ve naranja casi
  transparente con "(a futuro)"; en la lista de aberturas dice "A FUTURO: solo el marco".
- **Comparar revestimientos** (pestaña Presupuesto, abajo): la obra con cada tipo de panel en las 4 paredes, con su
  espesor, lo que hace falta, el total y la diferencia con el de ahora; "Usar en las 4 paredes" lo elige. Para comparar
  uno nuevo (ej. 10 mm contra 50 mm), se agrega en Materiales → Revestimientos.

## [1.58.0] - 2026-11-12
### Agregado
- **Equipos** (pestaña Instalaciones, abajo):
  - **Aires acondicionados**: el split adentro en la pared y la condensadora afuera (en el 3D), con las **frigorías**:
    ≈ 50 por m³ del ambiente (sus m² o toda la planta) por un factor (sol de la tarde, mucho vidrio). Dice si alcanza
    y, si no, qué equipo poner. Lleva el kit: caño de cobre, ménsula, desagüe y cable.
  - **Salamandra** con su **caño de salida** (5" o 6", por el techo o por la pared y para arriba): metros, codos,
    sombrerete, babeta o pasamuro y placa ignífuga; si calienta la casa (≈ 45 kcal/h por m³) y aviso si el caño
    atraviesa el entrepiso.
  - **Paneles solares y termotanque solar**: cuántos paneles de 450 W pide el consumo (kWh por mes y horas de sol), lo
    que generan, la superficie que ocupan contra la del techo y el peso (con el termotanque lleno), con aviso para
    reforzar las correas o apoyarlo sobre las vigas.
  - Lo que hay que comprar, con precios editables: va al presupuesto (renglón "Equipos"), al PDF y al Excel.

## [1.57.0] - 2026-11-12
### Agregado
- **Pestaña Instalaciones**: eléctrica, agua, desagües y gas, un sistema a la vez.
  - **Puntos** (tablero, tomas, interruptores, lámparas, cajas de paso; canillas, pileta, lavamanos, ducha, inodoro,
    lavarropas, termotanque, cisterna, bomba presurizadora, entrada de agua; desagües de inodoro, ducha, lavamanos,
    pileta, cámara de inspección y ventilación; garrafa y cocina): en una pared, a una distancia de su esquina
    izquierda (vista desde afuera), a una altura y, si hace falta, hacia adentro (la lámpara del techo).
  - **Tramos** que trazás vos, de un punto a otro: van **por afuera, atornillados a la estructura** (salen, atraviesan
    la pared, suben o bajan a la altura del recorrido y dan la vuelta por el lado más corto). Dice el largo y las curvas.
  - **Canalización eléctrica elegible por tramo**: bandeja portacables, caño rígido de PVC, caño semipesado o
    cablecanal, con el cable (1,5 a 6 mm², 3 conductores). Agua en termofusión ø20 o ø25; desagües en PVC ø40 a ø110;
    gas en epoxi ½" o ¾". Lo que va afuera de la casa (hasta la cámara o la garrafa) como "largo extra".
  - **Lista de materiales** por sistema: lo de cada punto (cajas, tomas, grifería, termotanque, garrafa…) y lo de cada
    tramo (barras, cuplas, curvas, grampas, conectores o terminales, cable), con precios editables. El total de cada
    sistema va al presupuesto como un renglón y cada material a la lista para pedir.
- **Cada instalación se prende y se apaga**: en el 3D (Capas → Instalaciones), en Planos (una casilla por sistema) y al
  exportar (PDF: una hoja por sistema con su plano desde arriba, los tramos y los materiales; Excel: hoja "Instalaciones").
- En la pestaña Obra, "Armar desde el presupuesto" agrega un rubro por cada instalación.

## [1.56.0] - 2026-11-12
### Agregado
- **Obra civil (hormigón y ladrillos)** (pestaña Estructura, debajo del Terreno): cemento, arena, piedra, hierro (ø8,
  ø6 y ø4,2 de estribos), ladrillos y excavación de:
  - **Pilotines hormigonados en obra** (opcional): en vez del pilotín comprado y el hormigón elaborado de las zapatas,
    sus materiales (4 ø8 con estribos; profundidad bajo el terreno editable).
  - **Tapial del cerramiento**: ladrillo hueco 12x18x33 con columnas (cada X m), viga de fundación y encadenado. Con
    terreno se eligen los lados del lote (se ve en el 3D y en la implantación); sin terreno, un largo a mano.
  - **Pilar de luz** (nuevo elemento del terreno): ladrillo común con una columna de hormigón adentro y su base, más
    un renglón de accesorios (caja de medidor, caño, jabalina, tablero).
  - **Cámara séptica** (paredes de ladrillo, fondo y tapa de hormigón) y **pozo absorbente** (calzado de ladrillo en
    panal y tapa de hormigón armado), con la profundidad de cada uno.
- **Dosificación editable**: kg de cemento y m³ de arena y piedra por m³ de hormigón (de fábrica ≈ 1:2:3) y de
  mortero; kilos por bolsa. La tabla "Lo que lleva" muestra cada parte y abajo lo que hay que comprar.
- Los materiales nuevos van al catálogo (Materiales) con precios de ejemplo y a la lista de materiales.

## [1.55.0] - 2026-11-12
### Agregado
- **🎨 Color por perfil** (botón en la barra del 3D, pedido de Leandro): cada pieza se pinta del color de su caño o
  perfil, en vez de por función (columna, viga, tirante…). El mismo 80x80x2 se ve del mismo color en toda la obra.
  Abajo a la derecha, la leyenda: cada perfil con su color, cuántas piezas y cuántos metros. El perfil es el mismo con
  el que se compra (el elegido a mano, el de su pared o el de su tipo), así coincide con la lista de materiales. El
  color sigue al nombre del perfil: no cambia al agregar piezas. Se acuerda prendido o apagado en este navegador.

## [1.54.0] - 2026-11-12
### Agregado
- **Checklist de cada rubro** (pestaña Obra): la etapa sale sola del **avance** (cuánto está hecho, en %, a mano) y de
  lo pagado: Presupuestado → En proceso (con % hecho y % pagado) → Finalizado, falta pagar → Finalizado y pagado; y
  Pagado sin finalizar. Reemplaza el estado que se elegía a mano (los de antes: "terminado" pasa a 100 % hecho).
- **Cuotas** en cualquier rubro ("Pagar en cuotas"): cantidad, monto, mes de la primera y los meses en que la cuota es
  doble (de fábrica junio y diciembre). Dice cuántas están pagas, si debés alguna vencida y cuál es la próxima. Cada
  pago elige a qué cuota va (o se aplica en orden).
- **Por proveedor o contratista**: cuánto es de cada uno, lo pagado y lo que falta (agrupa por "Quién").
- **Terreno, créditos y acreedores** (pestaña Obra, abajo): compras en cuotas (el terreno) y créditos, cada uno en su
  moneda (pesos o dólares, sin convertir ni sumar entre sí), con anticipo y cuotas. Acreedores: si alguien pagó una
  cuota o un gasto por vos, en ese pago elegís "Lo pagó…" y queda lo que le debés (menos lo que le devolviste).
- Todo eso sale en el PDF y en la hoja "Seguimiento" del Excel.
- **Deploy automático** (GitHub Actions): cada push a main corre los tests, arma la página y la publica en gh-pages.

## [1.53.0] - 2026-11-12
### Agregado
- **Mano de obra por segmento** (Presupuesto → "Mano de obra, imprevistos, ganancia e IVA"): una tabla que ya trae
  Pilotines, Estructura, Revestimiento, Tabiques, Tapial, Pozo séptico, Electricista y Plomero (se agregan y se quitan).
  Cada uno se cobra como un monto total, por m² cubierto, por m² de revestimiento, por metro de tabique, por pilotín, por
  kg de hierro o como % de los materiales, y muestra lo que da con las medidas de la obra. En 0 no suma. Todos van al
  costo directo (y después los imprevistos, la ganancia y el IVA). La mano de obra de antes queda como "general".
- En la pestaña **Obra**, "Armar desde el presupuesto" crea un rubro por cada segmento con monto, para cargarle los
  pagos y ver lo que falta.

## [1.52.0] - 2026-11-12
### Cambiado
- **Las paredes se llaman como su etiqueta en toda la app** (pedido de Leandro): si a una pared le pusiste "Vecino" o
  "Patio" en su tarjeta (Paredes y aberturas → texto de la etiqueta), ese nombre aparece en las tarjetas, los
  desplegables (tabiques, mesadas, aberturas), los planos (títulos y alrededor de cada planta), las vistas del PDF, la
  descripción de las piezas, los aleros, el resumen y el Excel. Sin etiqueta, el nombre automático de siempre
  (Frente, Lateral derecho…). La letra (A, B, C, D) queda entre paréntesis donde ya estaba.

## [1.51.2] - 2026-11-12
### Agregado
- **Lugar libre para pasar, por puerta** (ficha del tabique → "Lugar libre a cada lado para pasar"): lo que hace falta
  libre de cada lado para que las personas pasen. De fábrica 0,50 m la de abrir y 0,35 m la corrediza (no barre el
  piso); "volver al de fábrica" lo restablece. El aviso de la puerta trabada usa ese valor.

## [1.51.1] - 2026-11-12
### Cambiado
- **El aviso de la puerta trabada es explícito**: dice qué la traba, de qué lado (cara A o B y hacia dónde mira), a
  cuánto queda de la puerta, cuánto hace falta (0,50 m libres de cada lado) y cuánto correrlo. Si algo está metido en
  el hueco de la puerta, lo dice así. Ej.: "Del lado B (hacia la esquina derecha, vista desde afuera), Inodoro queda a
  0,22 m de la puerta: hacen falta 0,50 m libres para pasar (correlo 0,28 m o corré la puerta)."
- El aviso de la persona: "No puede llegar a Inodoro. Se quedó a 1,34 m. No pasa por la puerta de Baño-Antebaño. …".
### Agregado
- **Puerta abierta o cerrada**: casilla "Mostrarla abierta en el 3D" en la ficha del tabique (cerrada, se abre sola
  cuando pasa alguien). La puerta de abrir muestra en el piso su **barrido** (celeste; rojo si algo la traba).

## [1.51.0] - 2026-11-12
### Agregado
- **Sentido de las puertas de los tabiques**: "De izquierda a derecha" o "De derecha a izquierda" (mirando el tabique
  desde su cara A). En la de abrir cambia de qué lado está la bisagra; en la corrediza, hacia dónde corre (el riel va
  para ese lado). La de abrir ahora también elige hacia qué cara abre.
- **Tabiques: desde dónde se mide**, como los muebles: la puerta desde el arranque o desde la punta del tabique; el
  tabique paralelo, desde su pared o desde la de enfrente; la esquina, izquierda o derecha. Al cambiar la referencia el
  número se pasa a la otra medida (el tabique no se mueve). La ficha muestra las otras distancias calculadas.

## [1.50.0] - 2026-11-11
### Corregido
- **"No hay por dónde llegar ahí"**: si no hay camino, la persona va lo más cerca que puede y el aviso dice cuánto le
  faltó y **por qué**: "La puerta de Tabique 1 está tapada por Mesada 1". La ficha del tabique también avisa
  "⚠ La puerta queda tapada por …" (mesada, mueble, la pared o una puerta muy angosta).
### Agregado
- **Seguimiento de la obra en el PDF y el Excel** (Imprimir / Exportar → Datos → "Seguimiento de la obra"): el resumen
  (presupuestado, contratado, pagado, falta) y cada rubro con su estado y sus pagos (fecha, monto, medio y nota). En el
  Excel, una hoja "Seguimiento".
- **Las plantas muestran los interiores y la fundación**: pilotines y zapatas (punteados), tabiques con el hueco de su
  puerta, mesadas y muebles con su nombre (los colgados o sobre la mesada, punteados). Con "Interiores" apagado en la
  exportación, las plantas salen sin tabiques, mesadas ni muebles.

## [1.49.0] - 2026-11-11
### Corregido
- **El sol con "Ver adentro"**: las paredes que se ocultan siguen dando sombra (pasan a una capa que la cámara no
  dibuja pero el sol sí), así la luz entra solo por las aberturas. Las aberturas de una pared oculta quedan a la vista.
- **Muebles afuera de la casa**: arrastrándolos o con las flechas se frenan en la pared; cargando distancias, la ficha y
  el cartelito del 3D avisan "⚠ Se sale por el lateral izquierdo 0,80 m · choca con Mesa" y el contorno se ve rojo.
### Agregado
- **Mover aberturas desde el 3D** (como los muebles): tocás la abertura → "✥ Mover" → arrastrás por la pared o flechas
  (← → por la pared vista desde afuera, ↑ ↓ el antepecho; 1 cm, Shift 10 cm). No se sale de la pared.
- **Apoyado sobre la mesada**: los electrodomésticos chicos (cafetera, horno de aire, máquina de pan) suben o bajan
  solos a la mesada o el mueble que tengan abajo al moverlos; se puede tildar en cualquier mueble.
- **Personas que se sientan y se acuestan**: tocás la cama (se acuesta), el sillón, una silla o el inodoro (se sienta);
  el plato de ducha se pisa. Se levantan con la próxima orden o con el teclado.

## [1.48.0] - 2026-11-11
### Agregado
- **Consumibles estimados solos** (Materiales → Accesorios y consumibles): cada accesorio puede ser "estimada sola"
  (medida de la obra x un coeficiente que se cambia, redondeado hacia arriba) o "a mano" (como antes). De fábrica:
  electrodos por kg de hierro (1 kg cada 80 kg), tornillería por m² de panel (6 autoperforantes por m², cajas de 100),
  sellador por m² de panel (1 cartucho cada 12 m²) y **antióxido** (nuevo) por m² de hierro (2 manos, 12 m²/l). La
  superficie del hierro sale del peso y el espesor de cada perfil. Coeficientes orientativos: validar con el herrero.
  Los proyectos de antes: los de fábrica en 0 pasan a estimados; los que tenían cantidad cargada quedan a mano.
- **Electrodomésticos aparte de los muebles**: la lista para agregar y las fichas se separan en Muebles,
  Electrodomésticos y Baño. Nuevos: **televisor** (colgado a 1 m), **cafetera**, **horno de aire** y **máquina de pan**
  (apoyados a 0,95 m, la altura de una mesada), cada uno con su forma en el 3D.
### Cambiado
- Un consumible estimado sin precio se ve en la lista (para saber cuánto comprar) pero no se avisa como "nadie lo vende".

## [1.47.1] - 2026-11-11
### Agregado
- **Perros** (Personas y perros → "+ Perro"): nombre, tamaño (chico, mediano, grande, con su altura a la cruz), piso y
  color del pelaje. Caminan solos por la casa y olfatean; también se eligen y se mandan como las personas, y se puede
  "ver con sus ojos". Las puertas no las abren: esperan a que pase alguien.
- **Las personas abren las puertas** de los tabiques: antes de cruzar una cerrada estiran el brazo, la puerta se abre
  (la de abrir gira sobre su bisagra; la granero corre por su riel) y se cierra sola cuando se van.
### Corregido
- **Por debajo de la escalera** ahora se pasa (agachándose) donde el escalón queda a más del 80 % de la altura de la
  persona más alta de ese piso; antes se cortaba todo lo que estaba a menos de 2 m. No se podía entrar al antebaño.
- **Baño chico**: el cuerpo ocupa 15 cm para cada lado (antes 20): se pasa entre el vanitory y el tabique.
- **El plato de ducha se pisa** (lo que mide menos de 15 cm de alto no corta el paso): se puede entrar a la ducha.
- "Ver adentro" oculta el techo también mirando justo desde arriba.

## [1.47.0] - 2026-11-11
### Agregado
- **Pestaña "Obra" (seguimiento)**: lo contratado, lo pagado y lo terminado, por rubro.
  - "Armar desde el presupuesto" agrega un rubro por proveedor (o uno de materiales) y la mano de obra del cierre; lo
    presupuestado de esos rubros se actualiza solo si cambian las medidas o los precios. También rubros a mano
    (electricista, plomero, flete…).
  - Cada rubro: quién lo hace, estado (pendiente, contratado, en curso, terminado), monto contratado (si se cerró
    distinto de lo presupuestado), fecha de contrato y de fin, detalle y **pagos parciales** (fecha, monto, medio y
    nota). Muestra lo pagado, lo que falta y si se pagó de más.
  - Arriba, el resumen de la obra: presupuestado, contratado, pagado, falta pagar y rubros terminados. La pestaña
    muestra cuánto va pagado.

## [1.46.0] - 2026-11-11
### Agregado
- **Cierre del presupuesto** (Presupuesto → "Mano de obra, imprevistos, ganancia e IVA"): de los materiales al precio
  de la obra, en el orden de siempre: materiales + mano de obra = costo directo; + imprevistos % = costo total;
  + ganancia % = precio sin IVA; + IVA (10,5 % vivienda, 21 % o 27 %) = **precio de la obra**.
  La mano de obra se carga como un monto, por m² cubierto (planta baja + entrepiso), por kg de hierro o como % de
  los materiales. El precio sale arriba, en la pestaña, en el PDF y en el Excel. De fábrica todo en 0 (nada cambia).

## [1.45.1] - 2026-11-11
### Agregado
- **Capas → Estructura → "Lo enterrado"**: apagada, el 3D se corta a nivel del suelo y no se ven los pilotines ni las
  zapatas por debajo de la tierra (también en las fotos del PDF). Prendida de fábrica, como hasta ahora.

## [1.45.0] - 2026-11-11
### Agregado
- **Personas** (Paredes y aberturas → Personas): nombre, sexo, altura, piso y color de la ropa. En el 3D se toca una
  persona y después el piso (camina hasta ahí esquivando paredes, muebles, mesadas, tabiques y la escalera; por los
  tabiques pasa por la puerta) o algo (va a buscarlo: se agacha si está abajo, estira el brazo si está a la altura del
  pecho, se estira si está arriba).
- **Manejar con el teclado**: W A S D o flechas (según hacia dónde mira la cámara), Shift corre, C se agacha. La cámara
  la acompaña.
- **👁 Primera persona**: la cámara a la altura de los ojos de la persona elegida (o de un visitante de 1,70 m si no hay
  ninguna). Arrastrás para mirar, W A S D para caminar; Esc vuelve a la vista de antes.
- **🏠 Ver adentro** (prendido de fábrica): las paredes que quedan entre la cámara y la casa se ocultan solas mientras
  girás (como en Los Sims), y el techo cuando mirás desde arriba. Las fotos del PDF salen con todas las paredes.
### Cambiado
- **Tocar un mueble ya no lo mueve**: abre su ficha. Para correrlo con el mouse o las flechas hay que apretar
  "✥ Mover" en el cartelito; al soltarlo (o con Esc) queda quieto otra vez.

## [1.44.0] - 2026-11-11
### Agregado
- **Mover y girar muebles desde el 3D**: tocás un mueble y lo arrastrás por el piso (de a 1 cm), o lo corrés con las
  flechas (1 cm; con Shift, 10 cm). Con R (o los botones "↺/↻ Girar 90°") gira sobre su centro. La ficha se actualiza
  sola con las distancias a las paredes. Esc lo suelta.
- **Modo "✨ Realista"** en el 3D: luz de cielo y sol con sombras, reflejos suaves, hierros con brillo metálico,
  paneles macizos y sin cotas, juntas ni etiquetas. Se apaga y vuelve a la vista de trabajo.
- **Exportar "por partes"** (Imprimir → 3D): planta baja y entrepiso vistos desde arriba, y el adentro visto desde cada
  lado (frente, lateral derecho, fondo, lateral izquierdo) sacando la pared desde donde se mira.
### Cambiado
- Las piezas de mesadas y tabiques saben en qué nivel están, así al ocultar el piso 2 se ocultan también.

## [1.43.2] - 2026-11-11
### Agregado
- **La puerta abierta avisa si choca** con otro mueble, una mesada o un tabique (además de la pared): "⚠ La puerta
  abierta choca con Mesada 1". Se mira el lugar real de cada hoja (el cuarto de círculo) y la altura, así una alacena
  colgada no molesta a la puerta de un lavarropas de abajo. En el 3D, el lugar de la puerta que choca se pinta de rojo.
- Lo mismo para los **cajones de la cama**: avisa si abiertos dan contra un mueble, una mesada o un tabique, y se ven
  en rojo.

## [1.43.1] - 2026-11-10
### Cambiado
- **La planta baja y el entrepiso se arman cada uno a su manera**: "Tirantes y transversales" ahora es por piso (por
  ejemplo, planta baja todo perfil C en el mismo plano y el altillo con tirantes de madera apoyados sobre los C). Al
  pasar los tirantes de un piso a madera, ese piso pasa solo a "apoyados" (se puede cambiar); el otro no se toca.
- **Borde del piso 2 con su propio perfil** ("Bordes de piso 2"): antes compartía el de planta baja. Los catálogos de
  antes lo arrancan con el mismo perfil y precio que tenía el borde de planta baja.
- Los tirantes de madera apoyados suben según su propio alto (5", unos 12,7 cm).

## [1.43.0] - 2026-11-10
### Agregado
- **Lugar que necesita la puerta** de cada mueble: elegís cómo abre (una hoja con bisagra a la izquierda o a la
  derecha, dos hojas, rebatible hacia abajo como el horno, corrediza o sin puerta). La puerta abierta se ve sombreada
  en el 3D, la ficha dice cuánto necesita adelante y avisa si choca con la pared. Heladera, lavarropas, cocina, placard
  y vanitory arrancan con la suya; también los electrodomésticos de los huecos de la mesada.
- **Copero y alacena** (tipos nuevos). Todo mueble tiene **altura desde el piso**: la alacena arranca colgada a 1,45 m.
- **Pisos con tirantes de madera y machimbre**: en cada piso (planta baja y entrepiso/altillo) elegís tirantes de
  hierro o de madera (las transversales y el borde siguen de perfil C) y cubierta de OSB o machimbre clavado. La madera
  va al presupuesto por metro ("Tirantes de madera") y el machimbre por m², y se ven de madera en el 3D.
- **Fichas plegables**: cada mesada, tabique y mueble se pliega tocando su título (la recién agregada arranca abierta).
- **Del 3D a su tarjeta**: al tocar un hierro, una abertura o un mueble en el 3D, se va a la pestaña donde se edita, se
  abre su tarjeta (y la pared, mesada, tabique o mueble) y queda a la vista, marcada. Al soltarlo, vuelve a cerrarse
  lo que estaba cerrado.

## [1.42.0] - 2026-11-10
### Agregado
- **Exportar solo los planos**: en "Imprimir / Exportar", el atajo **Solo planos** deja las paredes, las plantas y sus
  listas (sin 3D ni presupuesto). Ya no sale una hoja con el título solo: el nombre va arriba de la primera hoja que sale.
- **Caños y perfiles** con los planos (PDF y Excel, hoja "Caños"): cuántas barras de cada perfil (tipo, medidas,
  espesor, largo de barra y peso) y dónde va cada uno (piezas y metros).
- **Aberturas** con los planos (PDF y Excel, hoja "Aberturas"): número, tipo, pared, ancho, alto, antepecho y a qué
  distancia de qué esquina está.
- **Partes de la obra** para elegir qué va en los planos y en los caños: piso, entrepiso (altillo) y escalera, techo,
  divisiones interiores. Las paredes con la estructura de las aberturas van siempre. Atajo **Para quien cotiza
  paneles**: solo paredes, caños de las paredes y aberturas. Sacando partes, las barras se vuelven a calcular solo con
  lo que queda.

## [1.41.1] - 2026-11-05
### Corregido
- **La mesada ya no tiene que atravesar el tabique del baño.** Los botones de la mesada ahora llevan cada punta hasta lo
  que la limita en esa pared: la esquina o la cara de un tabique ("⇤ Hasta Tabique 1", "↔ Entre la esquina y Tabique 1",
  "Hasta la esquina ⇥"). Si la mesada atraviesa un tabique, avisa.
- Al correr una punta, los huecos y las bachas quedan en el mismo lugar (antes el ajuste se rechazaba sin avisar porque
  una bacha dejaba de entrar). Si un ajuste no se puede guardar, ahora dice por qué.

## [1.41.0] - 2026-11-04
### Agregado
- **Tabiques de Durlock** (Paredes y aberturas → Tabiques), para el baño, el antebaño y el cerramiento de la ducha:
  desde una pared, saliendo de ella (perpendicular) o al lado (paralelo, a X m), a una distancia de la esquina como las
  aberturas; largo y alto hasta el techo (sigue la pendiente), hasta el piso 2 o una medida. Estructura con un perfil
  de tu lista (soleras, montantes cada X, jambas, dintel y montantes cortos sobre la puerta), placa POR CARA de tus
  revestimientos y **puerta de abrir o corrediza tipo granero** (con riel, del lado que elijas). Va al 3D (capas
  "Estructura de tabiques" y "Placas y puertas de tabiques"), al presupuesto (estructura en barras con cortes, placas
  y las puertas) y se puede editar pieza por pieza.
- **Cajones de la cama** a la izquierda, a la derecha y a los pies (mirando desde los pies), con cuánto salen
  abiertos: se ven sombreados en el 3D y avisa si chocan con una pared.
- **3D**: doble clic sobre algo = girar alrededor de ese punto; la rueda acerca hacia donde está el mouse.
### Cambiado
- **Mesada en L o U con el largo que quieras**: ya no se pega sí o sí a la pared entera; se ubica con la distancia a la
  esquina (botones "Pegar a la esquina izquierda/derecha") y los tramos que siguen salen derechos desde las puntas
  aunque no haya pared (el límite puede ser un tabique). Si un tramo queda suelto, su lomo se puede revestir. Las L/U
  guardadas no se mueven.
### Corregido
- Los estantes ahora también van en el esquinero de la L/U.

## [1.40.0] - 2026-11-04
### Agregado
- **Mesada en L o en U**: en "Forma" elegís recta, L (sigue por la pared de la izquierda o de la derecha) o U. El
  tramo principal llega hasta la esquina (en U ocupa toda la pared) y cada tramo que sigue tiene su largo, medido
  desde la cara de adentro de la pared principal. Misma altura, profundidad, perfil y revestimiento; la esquina es del
  tramo principal y su frente tapado no lleva placa.
- **Huecos con o sin tapa, sobre zócalo y con el electrodoméstico adentro**: cada hueco elige en qué tramo va, qué
  lleva (heladera, cocina, lavarropas u otro), si la tapa sigue por arriba (lavarropas de carga frontal) o se corta
  (cocina con hornallas, heladera: ahí no hay estructura y los costados se revisten) y si la base del zócalo sigue
  por debajo. El electrodoméstico se dibuja en el hueco y avisa si no entra bajo la tapa.
- **Bachas de cocina** en la mesada (simple o doble, posición y medida): cortan la tapa (menos m²) y suman los
  renglones "Bachas simples" / "Bachas dobles" al presupuesto. No pueden caer sobre un hueco sin tapa.

## [1.39.0] - 2026-11-04
### Agregado
- **Muebles: desde qué pared se mide**. Elegís lateral izquierdo o derecho y frente o fondo; la distancia va de la
  cara de adentro de esa pared al borde del mueble. Debajo se calculan solas las **distancias a las otras dos
  paredes** y lo **libre arriba** (hasta la estructura del techo, o hasta los tirantes del piso 2 si el mueble está
  debajo del entrepiso), con aviso si no entra de alto.
- **Lavarropas de carga frontal** (puerta redonda al frente) o superior (tapa redonda arriba).
- **Cocina con hornallas** arriba y la puerta del horno.
- **Vanitory** (tipo nuevo): mueble con su bacha y el grifo.
### Cambiado
- Los muebles se miden desde la cara de adentro de las paredes (antes desde el eje). Los guardados se convierten
  solos y quedan en el mismo lugar.

## [1.38.2] - 2026-11-01
### Agregado
- **Color propio por mueble** (al lado del material; ↺ vuelve al del material) y **color de tapa y de estantes por
  mesada** (↺ vuelve al de la capa).
- Un solo selector de color para toda la app (`SelectorColor`): el mismo cuadradito en la leyenda, los muebles y las
  mesadas. En la leyenda, ↺ vuelve cada capa a su color de fábrica.
### Cambiado
- **Capas más chicas**: ahora es un recuadro abajo a la izquierda con pestañas (Estructura, Superficies, Interiores,
  Ayudas, Etiquetas, Opacidad, Partes) y se ve una sección a la vez (antes ocupaba todo el ancho y tapaba el 3D).
  Recuerda la última sección abierta.

## [1.38.1] - 2026-11-01
### Agregado
- **Etiquetas de mesadas y muebles** en el 3D, como las de paredes y aberturas: el nombre es el cartel. Cada mesada y
  cada mueble tiene su casilla "Etiqueta en el 3D", y en Capas → Etiquetas hay "Mesadas" y "Muebles" (con todo/nada,
  para sacarlas todas juntas). Los proyectos de la v1.38.0 quedan con las etiquetas prendidas.

## [1.38.0] - 2026-11-01
### Agregado
- **Mesadas** (Paredes y aberturas → Mesadas): contra una pared, medidas como las aberturas (desde la esquina vista
  desde afuera); largo, profundidad, alto y espesor de tapa. **Estructura** con el perfil que elijas de tu lista
  (fondo al piso, frente, travesaños, montantes cada X), **revestimiento** de tu lista al frente y a los costados
  (cada costado se puede dejar sin placa si da contra una pared), **estantes**, **zócalo para el pie** (retirado, con
  patas) y **huecos bajo mesada** (heladera, lavarropas: sin estructura ni placa al frente). Va al 3D (capas
  "Estructura de mesadas" y "Tapas, placas y estantes"), al presupuesto (estructura en barras con cortes, tapa y
  estantes en m², placas con los paños de siempre) y se puede editar pieza por pieza.
- **Muebles y electrodomésticos** (módulo): cama, mesa, silla, sillón, escritorio, placard, heladera, cocina,
  lavarropas, inodoro, plato de ducha u otro, con las medidas que cargues, material (madera, blanco, acero, tela,
  negro), distancia al lateral izquierdo y al frente, giro de a 90° y nivel. Avisa si se sale de la planta. No suman al
  presupuesto.
### Cambiado
- **Sol más fuerte**: la luz del sol arranca al 150 % y se regula de 50 % a 300 % en el panel ☀ Sol.

## [1.37.0] - 2026-10-31
### Agregado
- **Sol** (módulo nuevo, botón "☀ Sol" en el 3D): luz del sol del día y la hora que elijas, con **sombras**;
  atajos Invierno / Verano / Equinoccio y **▶ Día** (la hora avanza de la salida a la puesta). Muestra la altura y de
  dónde viene el sol, a qué hora sale y se pone, y **por qué aberturas entra**. Las aberturas dejan pasar la luz
  (se ve la mancha de sol adentro). El norte sale del terreno (o, sin terreno, se elige en el mismo panel); el lugar
  de fábrica es Mercedes (latitud, longitud y huso guardados en el proyecto). Cálculo de la NOAA, sin librerías.
### Cambiado
- **Pilotines con la modulación**: ya no van obligados en cada cruce (sobredimensiona). Se elige en Fundación: con su
  propia grilla (de fábrica), cada 2 módulos, o en cada cruce. "Un pilotín bajo cada columna" sigue siendo opcional.

## [1.36.0] - 2026-10-31
### Agregado
- **Forma y medida de los pilotines** (Fundación): redondo (diámetro) o cuadrado (lado). Se dibuja así en el 3D y el
  presupuesto lo dice ("Pilotín de hormigón ø 30 cm" / "40 x 40 cm").
- **Ejes, para que las cargas bajen derecho**:
  - **Modulación única** (Planta y altura): una medida (ej. 1,25 m) arma una grilla desde la esquina; las columnas
    van en sus líneas (alineadas frente con fondo), las vigas de techo y los tirantes también (parejos adentro de cada
    módulo, a no más de su separación) y los pilotines en los cruces.
  - Sin módulo: **vigas sobre las columnas** del lado bajo (Techo) y **un pilotín bajo cada columna** (Fundación; la
    grilla de siempre completa el resto sin repetir cerca).

## [1.35.1] - 2026-10-28
### Agregado
- **Aleros por lado** (Techo → Aleros): cuánto sale el techo en el frente, el fondo y cada lateral (sin tildar,
  sin alero). Por separado, si las **vigas** y las **correas** llegan al borde del alero o terminan en la
  estructura (el alero lo hace el panel solo). Con vigas al alero también hay correas en el alero; el marco
  perimetral va por el borde de afuera. El revestimiento del techo siempre cubre los aleros (más m² en el
  presupuesto).

## [1.35.0] - 2026-10-28
### Agregado
- **Tirantes y transversales del piso, 3 formas** (en Pisos y en Materiales → Uniones):
  tirantes enteros con transversales entre ellos (como hasta ahora) · transversales enteros de borde a borde con
  los tirantes cortados · **tirantes apoyados sobre los transversales** (dos niveles: nada se corta, los tirantes
  suben y llegan a la cara de afuera de los bordes).
- **Zapatas** (Fundación → "Pilotines con zapata"): lado, alto y profundidad (del terreno al fondo de la zapata).
  Se dibujan bajo tierra (capa "Zapatas"), el pilotín arranca arriba de la zapata y el presupuesto suma
  **hormigón** (m³) y **excavación** (m³) con precios de ejemplo para cargar los tuyos. El resumen de la obra
  suma la fundación.

## [1.34.3] - 2026-10-27
### Agregado
- **Capas del terreno por partes**: grupo **Terreno** en "Capas y colores" con Lote, Calle y línea municipal,
  Retiros, Pozo y cámara, Árboles, Construcciones, Accesos y veredas, y Norte (con "todo / nada"). Solo aparece
  si la obra tiene terreno.
- **Opacidad del terreno** (en Opacidad, de fábrica 90 %): el lote, la calle y lo que hay en el terreno se pueden
  ver a través para mirar la casa. Los carteles siempre se leen.

## [1.34.2] - 2026-10-27
### Cambiado
- **"Capas y colores" arranca cerrado** (en la compu arrancaba abierto y tapaba el 3D). Recuerda cómo lo dejaste en
  este navegador y **Esc** lo cierra.

## [1.34.1] - 2026-10-27
### Corregido
- **El terreno (y cualquier cambio) se perdía al volver a abrir el link**: si el proyecto venía de un link de la
  nube (sobre todo el de ver, que no se puede actualizar), al abrir el link de nuevo se cargaba la versión vieja
  del link sin preguntar. Ahora, si lo que guardaste es igual o más nuevo que el link, se abre tu versión; si el
  link es más nuevo, pregunta y avisa si perdés cambios sin guardar.
- **Al borrar una columna, la solera (o la faja) que cortaba quedaba con el hueco**: ahora lo borrado o editado a
  mano sobre piezas enteras se aplica antes de armar la red, así lo que cruzaba esa columna vuelve a quedar entero.
  (Lo hecho sobre un tramo ya cortado, "…~2", se sigue aplicando después.)

## [1.34.0] - 2026-10-27
### Agregado
- **Elegir qué queda entero** (Materiales → Uniones), por obra, en cada par: soleras ↔ columnas, columnas ↔ fajas,
  montantes ↔ fajas, bordes ↔ tirantes. Y **en cada abertura** (Paredes): jambas enteras, o dintel y alféizar
  enteros con las jambas cortadas.
### Cambiado
- Las uniones distinguen el tipo de cruce: **X** (las dos pasan: la que pierde queda en dos), **T** (una termina
  contra la otra: se corta la que termina, salvo en los pares que se pueden invertir) y **esquina** (la entera
  llega hasta la cara de afuera de la otra). Por eso los lados largos de soleras, marcos y bordes ahora se
  alargan hasta la cara de afuera de la esquina (antes quedaban eje a eje).
- En el proyecto de Leandro: de fábrica $ 7.544.950; con columnas enteras baja a $ 7.457.450; con fajas enteras
  sube a $ 8.157.450 (las fajas de 7,5 m enteras no se acomodan bien en las barras).

## [1.33.1] - 2026-10-27
### Agregado
- **Se pueden sacar todas las etiquetas del 3D**: en "Capas" hay un grupo **Etiquetas** (Paredes, Aberturas,
  Terreno) con "todo / nada". Terreno saca línea municipal, calle, la N y los nombres del pozo, árboles, etc.
  (la flecha del norte queda). Sirve para fotos limpias y para el PDF (sale como se ve).

## [1.33.0] - 2026-10-27
### Corregido
- **Las fajas ya no cruzan las puertas y ventanas**: se cortan en el marco de cada vano que está a su altura
  (en el proyecto de Leandro: una barra menos de Perfil C 80x40). Dintel, alféizar y travesaños llegan hasta la
  columna cuando una columna hace de jamba.
### Agregado
- **Uniones en red** (Materiales → "Uniones"): en cada cruce una pieza queda entera y la otra se corta contra sus
  caras; se le descuenta la mitad del perfil entero en cada punta (con su medida real de la lista de perfiles) y,
  si lo cruza por el medio, queda en dos tramos. Se recalculan cortes, barras, planos y 3D.
  Jerarquía (decisión de Leandro): paredes — soleras y marcos de piso (largos enteros) › columnas y jambas ›
  dinteles y alféizares › montantes › fajas y travesaños; pisos — bordes (largos enteros) › tirantes ›
  transversales. Techo, riostras y escalera, igual que antes.
- **Luz para soldar** configurable (mm por punta). Opción "Eje a eje (como antes)".
- **Perfil propio del marco de cada abertura** (o el general de "Marcos de aberturas"): sale en un renglón aparte,
  ej. "Marcos de aberturas (abertura #1)".
### Ojo
- Las fajas partidas cambian de id: si habías editado o borrado a mano una faja que ahora queda en tramos, hay que
  volver a hacerlo en el tramo.

## [1.32.0] - 2026-10-27
### Agregado
- **Terreno e implantación** (pestaña Estructura, tarjeta nueva): lote frente × fondo, la casa ubicada por su
  distancia a la línea municipal y al lateral izquierdo (las otras dos salen solas), hacia dónde mira la calle
  (rumbo o grados exactos). Retiros y distancias mínimas del pozo **los carga el diseñador** (cambian según el
  municipio); sin tildar, no se controlan.
- **En el terreno**: pozo séptico, cámara séptica, árboles, otras construcciones, accesos y veredas, cada uno con
  nombre, ubicación y medidas. El pozo muestra su distancia a la casa y a cada medianera.
- **Avisos**: la casa no entra, invade un retiro, algo queda fuera del lote o encima de la casa, el pozo no
  respeta los mínimos.
- **3D**: lote, calle, línea municipal, retiros punteados, los elementos con su altura y la flecha del norte;
  botón "Ver terreno" y capa "Terreno" para prenderlo y apagarlo. Con terreno, la grilla se apaga.
- **Módulos** (`src/modulos.js`): las funciones grandes se pueden apagar por instalación (quien publica decide;
  también al compilar con `VITE_MODULOS_APAGADOS=terreno`). Apagado, no se ve nada del módulo y los datos del
  proyecto se conservan. Terreno es el primero; en esta publicación va **prendido**.
- **Plano de implantación** (Planos y PDF): lote acotado, la casa con sus 4 distancias, retiros, elementos y el
  norte, con la calle abajo. El resumen de la obra (PDF y Excel) suma lote, ubicación, retiros y elementos.

## [1.31.0] - 2026-10-27
### Cambiado
- **Presupuesto reordenado**: arriba siempre el **TOTAL DE LA OBRA**, los kilos de hierro, cuántos proveedores y la
  forma de pago. Debajo, cuatro sub-pestañas (se recuerda la última; flechas del teclado para moverse):
  **Lista de materiales** · **Por proveedor** · **Cortes** · **Precios y detalle**.
- Las medidas a cortar de los paneles y "dónde va" cada material quedan plegados (▸): la lista se lee de un vistazo
  y en el celular se puede ver dónde va cada cosa (antes era solo pasar el mouse).
- Estados vacíos claros: sin proveedores, sin barras para cortar, sin materiales.
### Agregado
- **Lista de materiales de la obra, sin proveedor**: cantidad ("21 barras de 12 m"), material, tipo, medidas,
  espesor y kilos; botón **Copiar lista** (sin precios). También al principio del PDF y del Excel.

## [1.30.4] - 2026-10-27
### Cambiado
- **El pedido a cada proveedor dice qué barra es**: primero cantidad y largo ("21 barras de 12 m · Perfil C
  80x40x1.6"), abajo la ficha con cada medida con su nombre y el espesor ("Alto 80 mm · Ala 40 mm · Espesor 1.6 mm")
  y los kilos. Los ángulos también en pulgadas; los paneles con espesor, ancho útil y medidas a cortar.
  Igual en "Copiar pedido", el PDF y el Excel.

## [1.30.3] - 2026-10-27
### Cambiado
- **Plan de compra por material, no por dónde se usa**: cada proveedor muestra su lista (ej. "Perfil C 80x40x1.6 ·
  barra de 12 m: 21 barras" en vez de soleras, bordes, piso... por separado). Los paneles llevan las medidas a cortar.
  El uso queda en el globito al pasar el mouse. Igual en el PDF y el Excel.
### Agregado
- **"Copiar pedido"** en cada proveedor: la lista en texto (sin precios) para mandarla por WhatsApp o mail.

## [1.30.2] - 2026-10-27
### Corregido
- **El total no contaba lo que el proveedor elegido no vende** (ej. los paneles de Vastek): la pestaña decía
  $ 2.847.520 con $ 5.483.750 de paneles en otro proveedor. Ahora, con más de un proveedor, la pestaña y el
  **TOTAL DE LA OBRA** son el del plan de compra (cada material donde conviene, con flete); abajo queda, chico,
  "Con <proveedor> (sin lo que no vende: …)" para comparar. Igual en el PDF y el Excel.
- Al abrir un link corto por primera vez, la ventana "Proyecto compartido" ya no queda encima de la ayuda de bienvenida.

## [1.30.1] - 2026-10-25
### Cambiado
- **Links cortos activados**: la app ya apunta al proyecto de Firebase `pollo-calculator` (`src/proyecto/configNube.js`).
  "Compartir → Crear links cortos" sube el proyecto y da los links de ver y de editar.

## [1.30.0] - 2026-10-25
### Agregado
- **Links cortos que guardan los cambios** (con Firebase, ver `firebase/COMO-CONFIGURAR.md`): "Compartir" sube el
  proyecto y da dos links — **para ver** (`#p=<id>`, para el cliente) y **para editar** (`#e=<id>.<clave>`, para vos
  o el herrero). Con el de editar, "Guardar" guarda también en el link; quien abra cualquiera de los dos ve la última
  versión. Si dos guardan a la vez, el segundo recibe un aviso y no pisa nada.
- Reglas de seguridad de Firestore (`firebase/firestore.rules`): la clave nunca queda legible en la base (solo su
  huella sha256); sin la clave no se puede guardar; no se pueden listar los proyectos. Script de prueba con el
  emulador: `firebase/probarReglas.mjs`.
- El link de editar se guarda en Mis proyectos de tu navegador (no viaja en el .json ni en el link de ver).
### Cambiado
- El link sin nube ahora lleva solo lo que cambia respecto de lo de fábrica: **la mitad de largo** (tu casa: de
  4.550 a ~2.080 letras; el ejemplo: ~730). Los links viejos se siguen abriendo.
- "Compartir" abre una ventana (links cortos o, si la nube no está configurada, el link de siempre).

## [1.29.0] - 2026-10-24
### Agregado
- **Flete por proveedor** (en Materiales → Proveedores): monto por pedido y, opcional, "gratis desde $X" de compra.
  Se suma una vez a cada proveedor al que se le compra algo y aparece como renglón en el presupuesto.
- **Plan de compra** (en Presupuesto, con 2 o más proveedores): la combinación más barata **contando el flete**,
  con lo que hay que comprarle a cada uno, su subtotal y su flete. Si un proveedor ahorra menos que su flete, no se
  usa. También sale en el PDF y en el Excel.
- En cada renglón del presupuesto: "más barato en <proveedor>: $X" cuando otro lo vende más barato.
- **Accesorios** (en Materiales): tornillería, electrodos y selladores ya cargados, y "+ Agregar accesorio" para
  otros (nombre, descripción, cantidad, unidad y precio en cada proveedor). La cantidad se carga a mano; con 0 no
  entra al presupuesto.
### Cambiado
- Un material sin precio en un proveedor ahora se lee como "no lo vende" (antes "⚠ faltan" / "sin precio").
  La comparación muestra "no vende N" y los totales de cada proveedor incluyen su flete.

## [1.28.1] - 2026-10-24
### Cambiado
- La pestaña Presupuesto muestra el total completo ("$ 9.483.620") en vez del redondeado ("$ 9,4 M"); en el
  celular, con letra un poco más chica para que entre.

## [1.28.0] - 2026-10-24
### Agregado
- **Imprimir / Exportar** (un solo botón): ventana para elegir qué sale — vista 3D actual (con lo resaltado y lo
  seleccionado), vistas fijas (frente, lateral y desde arriba), cotas generales, medidas fijadas, datos de la obra,
  presupuesto, cómo cortar cada barra, paredes, plantas y (opcional) todos los formularios. Lo elegido se recuerda.
- **PDF en 3 hojas** (antes 20 en el ejemplo): 1) 3D + vistas fijas + medidas + datos de la obra; 2) presupuesto +
  piso, entrepiso y techo; 3) las 4 paredes acotadas en 2 x 2; 4) cortes, solo si se piden (barras iguales juntas:
  "16 × 6.06"). Las fotos del 3D salen recortadas al dibujo.
- **Excel en 4 hojas** (antes 9): Obra (datos, medidas y presupuesto), Paredes (las 4), Plantas (las 3) y Cortes,
  según lo elegido.
- **Cotas generales en el 3D** (capa en Ayudas): largo del frente y del lateral, altos en las esquinas y elevación.
- **Medidas fijadas**: después de medir con 📏, "📌 Fijar" la deja dibujada (M1, M2…); se quitan de a una o todas.
- **Bordes de pisos y techo con perfil propio** (pedido de Leandro: bordes 80x80, interior C 80x40):
  - "Bordes de piso" (marco de planta baja y entrepiso) separado de "Soleras" (arriba de las paredes).
  - Techo con **marco perimetral** opcional: las correas de los dos bordes + una pieza en cada punta forman
    "Bordes de techo"; vigas y correas del interior aparte. Cada sentido con su perfil.
  - Los perfiles de borde e interior se eligen también en las tarjetas Pisos y Techo (mismo dato que Materiales).
- **Piso 2 (entrepiso)**: altura elegible (antes fija en 2.30 m; la escalera la sigue); las columnas que lo
  sostienen tienen renglón propio ("Columnas del entrepiso", con su perfil), pueden terminar en el piso 2 en vez de
  subir al techo, y se puede agregar una **fila de columnas en el medio con viga de apoyo** aunque no haya borde
  libre (misma separación o cantidad que las del borde libre).
- **Travesaños de abertura**: casilla en cada abertura para poner una pieza horizontal a la altura del dintel y del
  antepecho, de la abertura hasta la columna de cada lado (renglón Marcos de aberturas).
### Cambiado
- Los proyectos de antes se abren sin marco de techo y con "Bordes de piso" con el mismo perfil que tenían los
  marcos: el total no cambia (casa de Leandro: $8.599.920).
- "Marco de piso" pasa a llamarse "Borde de piso" en listas y planos.

## [1.27.0] - 2026-10-24
### Agregado
- **Por medida o por cantidad**: cada separación (columnas, fajas y montantes de cada pared; tirantes y transversales de
  piso y entrepiso; columnas del borde libre; vigas y correas del techo) tiene un selector **Medida | Cantidad**.
  Por medida se muestra cuántas piezas salen ("= 4 columnas"); por cantidad, cada cuánto quedan ("una cada 2.50 m"),
  repartidas parejo. Al cambiar de modo se pasa el valor, así la estructura no salta.
  - Columnas de una pared: la cantidad es el **total de la pared, con las esquinas**.
  - Montantes: cantidad **por vano** entre cada par de columnas.
  - Fajas: se reparten en el alto mayor de la pared (en una pared inclinada las de arriba son más cortas).
- **Resaltar en el 3D**: al pasar el mouse por un perfil de la lista, un renglón de Materiales o del Presupuesto, una
  pared o las tarjetas Pisos, Techo, Escalera, Grada y Montaje, sus piezas se pintan de rosa y se ven a través de
  todo. Arriba del 3D un cartel dice qué es y cuántas piezas son. El botón **👁** lo deja fijo (otro toque o Esc lo
  suelta); en el celular además pasa a la vista 3D.
### Cambiado
- Los botones de borrar dicen **"Eliminar"** (antes ✕, que parecía "cerrar"): aberturas, revestimientos,
  proveedores, componentes del montaje y Mis proyectos.
- Carteles de pieza y abertura seleccionada en el 3D: **✕ para cerrar arriba a la derecha** y las acciones (Editar,
  Duplicar, Eliminar) en el pie, con Eliminar aparte a la derecha. En la lista de aberturas y de revestimientos,
  Duplicar/Eliminar también pasan al pie de cada una.

## [1.26.0] - 2026-10-23
### Agregado
- **Pestaña Planos**: cada pared vista desde afuera, dibujada y acotada (columnas, jambas, fajas, montantes, riostras,
  marcos y aberturas), con la cadena de cotas entre columnas y jambas, las alturas de las fajas, el largo y el alto.
  Debajo: la **lista de piezas para cortar** (pieza, perfil, largo y cantidad), las aberturas con su posición y el
  **revestimiento** de esa pared (tiras o placas, con las aberturas descontadas). También las plantas de **piso**,
  **entrepiso** y **techo** vistas desde arriba, con sus piezas.
- **Imprimir / PDF**: los planos salen al final, una hoja por plano.
- **Exportar Excel** (botón en el encabezado y en Planos): hoja de Presupuesto (con proveedor y forma de pago), una
  hoja por pared (cotas, piezas, aberturas, revestimiento), una por planta y la hoja de Cortes (cómo cortar cada
  barra). Se arma sin librerías nuevas.
### Cambiado
- En el celular las 6 pestañas entran en la barra de abajo ("Estruct.", "Presup.").

## [1.25.0] - 2026-10-23
### Agregado
- **Proveedores** en Materiales: nombre, recargo con tarjeta (%) y una nota (teléfono, dirección…).
- **Precio de cada material en cada proveedor**, en efectivo y con tarjeta: perfiles de la lista (por barra),
  revestimientos (por m² o por placa) y los demás materiales (OSB, pilotines, escalones, madera, chapas…).
  Con tarjeta, si no se carga, es el efectivo + el recargo del proveedor ("auto $…").
- **Presupuesto**: elegir proveedor y forma de pago, y una tabla para **comparar** los totales de cada proveedor en
  efectivo y con tarjeta. Avisa los materiales que un proveedor no tiene cargados ("⚠ faltan N"). Tocar una fila
  calcula con ese proveedor.
- **"Lo más barato de cada material"**: el presupuesto comprando cada cosa donde está más barata, y dónde.
### Cambiado
- Proyectos guardados: el precio de cada material pasa a "Mi proveedor" en efectivo (el total no cambia).
- El precio que se cambia en el Presupuesto se guarda en el proveedor y la forma de pago elegidos.

## [1.24.0] - 2026-10-20
### Agregado
- **Paneles con los huecos de las aberturas** en el 3D: las puertas y ventanas se ven (antes quedaban tapadas por el
  panel) y se pueden tocar. Las juntas de los paneles ya no cruzan los huecos.
- **Descontar aberturas** de los revestimientos, como en obra:
  - a medida: la tira que cae ENTERA dentro del ancho de una abertura se pide en pedazos (abajo del antepecho y
    arriba del dintel); las que la abertura corta solo en parte se piden enteras y se recortan;
  - placa fija: la placa que cae entera dentro de un hueco no se compra.
- **Opacidad de las juntas** en la leyenda (Opacidad → Juntas). Para apagarlas del todo sigue la casilla
  Ayudas → "Juntas de paneles".

## [1.23.0] - 2026-10-20
### Agregado
- **Precio de cada revestimiento en Materiales**, al lado de "Cómo se vende": "Precio por m²" (a medida) o "Precio por
  placa" (placa fija). Es el mismo precio del Presupuesto: se cambia en cualquiera de los dos lados.

## [1.22.1] - 2026-10-20
### Corregido
- Proyectos de antes de v1.21: el renglón nuevo "Columnas de esquina" (copia de Columnas) contaba como un precio más
  al armar la lista de perfiles y le daba ventaja al precio de Columnas. Ahora no vota; la esquina toma el perfil de
  Columnas después. (Probado con "pollo casa c/ aberturas".)
- El aviso "revisá el precio" se ve aunque el perfil esté plegado (al abrir otro proyecto la lista recordaba lo
  plegado y el aviso quedaba escondido). Dice también "o el más alto si empataban".

## [1.22.0] - 2026-10-20
### Agregado
- **Perfiles de cada pared**: en cada pared, "Perfiles de esta pared" con Columnas, Horizontales (fajas), Montantes y
  Marco de piso y solera. Por defecto dicen "General (…)"; se cambia solo en la pared que es distinta.
- **Patrón alternado** (ej. 80x80 cada 2 m y 60x60 entre medio): columnas cada 2 m con un perfil + montantes cada
  1 m con otro, eligiéndolos en la pared (decisión de Leandro: con montantes, sin campos nuevos).
- **Columnas de esquina** con renglón propio en Materiales (son de dos paredes). En proyectos guardados arranca con el
  mismo perfil que sus Columnas.
- En el presupuesto, las piezas de una pared con perfil propio salen en su renglón, justo debajo del general:
  "Columnas (lado B)", "Montantes (lados B, D)"… Comparten barras con las demás partes de ese perfil.
- Aviso en la lista cuando hay dos perfiles iguales (ej. uno agregado a mano y el mismo que usa la grada).
- Editor de pieza: dice si la pieza usa el perfil de su pared o es columna de esquina.
### Cambiado
- Desplegables de perfil más cortos ("Caño 80x80x2.0 · 6 m · $ 30.000").

## [1.21.0] - 2026-10-20
### Agregado
- **Lista de perfiles** en Materiales: cada hierro se carga una vez con su **tipo** (caño cuadrado, rectangular,
  redondo, perfil C, perfil U, ángulo, planchuela u otro), sus **medidas en mm**, el **largo de barra** y el
  **precio**. El nombre se arma solo ("Caño estructural 80x80x2.0", 'Ángulo 1 1/2" x 3/16"') y el **peso** (kg/m)
  sale de las medidas. Cada perfil se pliega en una línea y muestra en qué partes se usa.
- **Qué perfil va en cada parte**: Columnas, Zanca, Horizontales… (y los caños de la grada) eligen un perfil de la
  lista en vez de escribirlo. Las partes con el mismo perfil comparten barras y precio siempre.
- **Peso del hierro a comprar** (kg) debajo del total del presupuesto.
### Cambiado
- El precio de una barra es del perfil: cambiarlo (en Materiales o en el Presupuesto) lo cambia en todas sus partes.
  Desaparece el aviso de "precios distintos" de la v1.20.1.
- **Proyectos guardados**: al abrirlos se arma la lista sola con los perfiles que tenían escritos ("80x80x2" y
  "80x80x2.0" quedan como uno). Si el mismo perfil tenía precios distintos, toma el más usado (si empatan, el más
  alto) y avisa una vez para que lo revises.

## [1.20.1] - 2026-10-20
### Cambiado
- **Precios distintos del mismo perfil**: en vez de un aviso largo en cada renglón, ahora hay uno solo por perfil
  en Materiales, con cada precio, quién lo usa y un botón **"Usar $X en todos"** para igualarlos y que compartan
  barras. (Al cambiar el perfil de un renglón, su precio no cambia solo: por eso quedaban distintos.)
- "Comparte barras con otros N renglones del mismo perfil" cuando son más de dos (antes, una lista eterna).

## [1.20.0] - 2026-10-20
### Agregado
- **Cortes compartidos**: los renglones que usan el mismo hierro (mismo perfil, largo de barra y precio) cortan de
  las mismas barras, como en el taller: las piezas chicas de uno entran en los sobrantes del otro. Las barras se
  reparten entre los renglones según los metros que usa cada uno, así el total da justo.
- El perfil se reconoce aunque esté escrito distinto: "80x80x2" = "80 x 80 x 2.0" = "80×80×2,0".
- Diagrama de cortes por grupo: cada pieza con el color de su renglón y cuántas barras se ahorran.
- En Materiales, debajo de cada perfil: "Comparte barras con…", o un aviso si el mismo perfil tiene otro precio.
- Casilla en Materiales para apagarlo y comparar (viene prendida).
### Cambiado
- Los presupuestos guardados pueden bajar algunas barras al abrirlos (en el loft de ejemplo, 2 barras).

## [1.19.0] - 2026-10-20
### Cambiado
- **Casillas en vez de "0 = sin"**: "☑ Lleva transversales" + "cada 1.50 m", y lo mismo en entrepiso (y entrepiso
  parcial), columnas del borde libre, montantes, altura de la escalera, solape de revestimientos, patas y travesaños
  de montaje y parantes de grada. Al volver a tildar recupera el último valor. Los proyectos guardados se abren igual.
- **Diálogos propios** en lugar de los cuadros grises del navegador: Guardar como, Renombrar, ¿Borrar?, cambios sin
  guardar ("Volver" / "Seguir sin guardar") y abrir un proyecto compartido.
- **Leyenda del 3D agrupada**: Estructura · Superficies · Ayudas · Opacidad · Partes, cada grupo con "todo / nada".
- **Texto más legible**: los textos chicos pasan a 0,75 rem como mínimo y el gris es más claro.
- Sin entrepiso se ocultan sus campos (apoyado en, piso 2, transversales del piso 2).
### Agregado
- **Ayuda "?"** en el encabezado (o la tecla ?): primeros pasos y atajos de teclado.
- **Bienvenida** la primera vez que se abre la app, con los 3 pasos para armar un presupuesto.

## [1.18.1] - 2026-10-19
### Cambiado
- **Valor inválido**: al salir del campo ya no vuelve solo al valor anterior. Queda lo escrito, marcado en rojo, con
  el aviso "se sigue usando 7.50 (Esc para volver)". Esc descarta lo escrito.
- **Aviso al cerrar**: si el proyecto abierto tiene cambios sin guardar, el navegador pregunta antes de cerrar o
  recargar la pestaña.
- **Celular**: el encabezado entra en un renglón (🐤, nombre, ● sin guardar, ↶ ↷, Guardar y ⋯). La versión pasa
  al menú ⋯.

## [1.18.0] - 2026-10-19
### Agregado
- **Pestañas** en el panel: Estructura · Paredes y aberturas · Materiales · Presupuesto (con el total a la vista).
  Se ve una sección a la vez (el panel pasó de ~7.400 px de alto a ~2.200). Se recuerda la última por navegador.
  Al imprimir salen todas.
- **Deshacer / rehacer** todo el proyecto (medidas, paredes, aberturas, piezas, materiales y precios): botones ↶ ↷
  en el encabezado y Ctrl+Z / Ctrl+Y (o Ctrl+Shift+Z), hasta 50 pasos. Lo que se escribe seguido en un campo se
  deshace junto. Abrir otro proyecto arranca el historial de cero.
- **Celular**: barra de pestañas fija abajo con una pestaña más, **3D**: o se ve el modelo o se ven los datos.
  Encabezado más corto con un menú **⋯** para lo secundario. Botones y campos de 44 px para tocar con el dedo.
- Foco de teclado visible en todos los botones; ← y → pasan de una pestaña a otra.

## [1.17.0] - 2026-10-19
### Agregado
- **Aberturas dentro de cada pared**: cada pared muestra sus puertas y ventanas con "+ Puerta" / "+ Ventana" (van al
  primer lugar libre). Ya no hay una tarjeta Aberturas aparte. Para pasar una abertura a otra pared se cambia "Pared".
- **Etiqueta de cada abertura** (ej. "Ventana cocina") con mostrar/ocultar, igual que las paredes; en el 3D se ve
  "#2 Ventana cocina".
- **Montantes**: verticales livianos entre columnas, cada X m por pared (0 = sin), con renglón propio. En una abertura
  se parten en **montante de dintel** (arriba) y **montante de antepecho** (abajo de la ventana).
- **Riostras en cruz en las paredes**: sin, en las puntas o en todos los vanos entre columnas (los vanos con una
  abertura no llevan). Van al renglón de riostras.
### Cambiado
- **Jambas de piso a solera** (antes solo del alto del vano). Cambia el largo de los marcos de aberturas.
- Glosario unificado con Leandro: "Alféizar" pasa a **Travesaño de antepecho**; "Horizontal de pared" a
  **Horizontal (faja)**; "Sep. verticales" a **Sep. columnas**.

## [1.16.0] - 2026-10-18
### Agregado
- **📏 Medir** en el 3D: tocás dos hierros o dos puntos y muestra la distancia (total, horizontal y vertical). Entre
  dos columnas mide de eje a eje, aunque las toques a distinta altura. Esc para salir.
- **Aberturas desde el 3D**: un clic en una puerta o ventana la selecciona y abre sus datos para editarla,
  duplicarla o quitarla. Cada abertura muestra su **número** (#1, #2…, el mismo de la lista).
- **Copiar y pegar** (Ctrl+C / Ctrl+V) la abertura o la pieza seleccionada; la copia aparece al lado.
- **Duplicar una pieza** (botón o Ctrl+V): la copia se corre 50 cm (una columna, hacia el centro de su pared;
  una horizontal, más arriba), se cotiza en el mismo renglón y se puede editar o quitar. Quedan listadas en la
  tarjeta "Piezas agregadas, eliminadas y editadas".
- **Juntas de paneles** en el 3D (capa nueva): dónde termina cada tira o placa, para acomodar las aberturas y
  desperdiciar menos.
- **Planta de la escalera** vista desde arriba en su tarjeta: escalón 1 (el más bajo) en verde, el último (llega
  al entrepiso) en amarillo y una flecha que sube.
- **Versión** de la app al lado del título (sale sola de package.json).
### Cambiado
- Editor de piezas verticales: "Arranca a / Termina a" (altura desde el piso del loft) en lugar de "acortar la punta".
- "Baja hacia" de la escalera ahora dice "(lado del escalón 1)".

## [1.15.0] - 2026-10-16
### Agregado
- Tarjeta **Materiales**: qué es cada material (perfil, largo de barra, excedente de las barras) y los
  **revestimientos** (paneles, chapas, placas), que reemplazan a "Tipos de panel".
- Cada revestimiento dice **cómo se vende**:
  - **A medida**: ancho útil, largo máximo y solape. Se cuentan tiras enteras del alto de cada pared (en una pared
    inclinada, cada tira con su alto mayor) y, si pasan el largo máximo, en tramos. El presupuesto muestra la lista
    para pedir ("8 × 4.95 m + …") y los m² que se pagan.
  - **Placa fija** (OSB, fenólico, durlock, chapa de medida fija): ancho × largo; se cuentan placas enteras por
    paño (parada o acostada, la que use menos).
- **Ubicación** del revestimiento, que elige el herrero: sobre los perfiles (tapa la estructura, como se ve ahora en
  el 3D) o embutido entre perfiles. Y su **espesor**.
- **Revestimiento interior** en cada pared (ej. durlock en cocina y baño), con su propio renglón y dibujado por dentro.
- **Duplicar** una abertura: la copia queda al lado si entra en la pared y no pisa otra.
### Cambiado
- El **Presupuesto** queda con cantidades y precios; el perfil y el largo de barra se cargan en Materiales.
- Los paneles ya no se cuentan por m² netos sino por **tiras enteras** (más real para comprar: incluye el
  recorte). Los proyectos guardados pasan a "a medida" con 1 m de ancho útil y 12 m de largo máximo: revisá esos
  datos con tu proveedor.

## [1.14.1] - 2026-10-16
### Cambiado
- **Marcos de aberturas** (dintel, jambas y alféizar) en su propio renglón del presupuesto; "Columnas y vanos" pasa a
  llamarse "Columnas". Arranca con el mismo perfil para que el herrero ponga el suyo.
- Cada **pared se pliega** desde su título (se recuerda por navegador).
- Editor de piezas: "Acortar la punta de abajo / de arriba" (y para una vertical dice de qué altura a qué altura va),
  "Perfil de esta pieza" en vez de "Se cotiza en el renglón". "Eliminar pieza" queda aparte, a la derecha y con
  borde, para no tocarlo sin querer en vez de "Cerrar".
### Arreglado
- Un proyecto llamado "Pollo casa" se descargaba como `pollo-pollo-casa-….json`.

## [1.14.0] - 2026-10-15
### Agregado
- **Entrepiso parcial**: el piso 2 puede ocupar solo una parte de la pared donde se apoya (ej. un altillo).
  Se carga con **largo × profundidad** y desde qué esquina arranca (vista desde afuera, como las aberturas).
  Largo 0 = toda la pared, como hasta ahora.
- **Viga de cierre** en los bordes del entrepiso que no tocan una pared, con su propio renglón en el presupuesto
  ("Viga de cierre del entrepiso") para que el herrero elija el perfil. Se puede pasar a otro perfil desde el editor
  de piezas.
- **Columnas del borde libre cada X m** (0 = solo en las puntas). Si un borde libre termina contra una pared, en esa
  punta va una columna sobre la pared.
### Cambiado
- El campo "Ancho" del entrepiso se llama **Profundidad**.
- En los proyectos con entrepiso que no llega a la pared de enfrente, ese borde pasa del renglón "Marcos" al de
  "Viga de cierre" (mismo perfil y precio de arranque, mismo total). Las columnas no cambian: los proyectos guardados
  toman la separación de las verticales de la pared donde se apoya el entrepiso, que era la regla de antes.
- El encabezado dice **🐤 Pollo Calculator**.

## [1.13.1] - 2026-10-14
### Cambiado
- La app se llama **Pollo Calculator** (título de la pestaña, encabezado y README). Los archivos descargados empiezan
  con "pollo-". La dirección, el formato de los archivos (.json) y lo guardado en el navegador no cambian.

## [1.13.0] - 2026-10-14
### Agregado
- Grada: **unión de parantes** con un caño bajo en cada pórtico (de adelante hacia atrás) y a lo largo (uniendo los
  pórticos), a la altura que se elija.
- Grada: **respaldo**, tabla de ancho elegible arriba de cada contrahuella (renglón "Tablón de respaldo", por metro).
- Grada: **elegir el caño** de cada parte (zancas, parantes, apoyos, vigas, uniones, riostras) de una lista de caños
  comunes. Escribe el perfil del renglón del presupuesto y el 3D dibuja la barra con ese grosor (también en escalera
  y montaje).
- Grada **desmontable**: en módulos a lo largo que se atornillan entre sí (pórticos en las puntas de cada módulo,
  junta de 2 cm, bulones en cada unión) y filas atornillables (tornillos por tablón en cada pórtico).
### Cambiado
- Las gradas guardadas antes se abren con unión de parantes y respaldo (se pueden destildar).
- Con módulos, las riostras "en los extremos" van en las puntas de cada módulo (cada uno se sostiene solo).

## [1.12.0] - 2026-10-14
### Agregado
- **Opacidad** regulable en la leyenda del 3D: Paneles, OSB y Hierros (de "se ve a través" a sólido), para ver cómo
  queda la construcción cerrada. Se recuerda por navegador.
- Tipos de panel con **color exterior e interior**: cada cara de las paredes y del techo se pinta con el suyo.
- **Compartir**: botón que copia un link con el proyecto adentro (medidas, aberturas, perfiles, precios y colores).
  Quien lo abre ve ese proyecto y puede guardarlo con "Guardar como…". No usa servidor: los datos van en el link.
- **PDF con la imagen del 3D**: al imprimir, arriba sale la vista actual (fondo blanco) con el nombre y la fecha.
### Cambiado
- Los tipos de panel guardados antes toman gris claro como color interior.

## [1.11.0] - 2026-10-14
### Agregado
- Proyecto de **montaje industrial** ("+ Montaje nuevo" y "Ejemplo: montaje" en Mis proyectos): varios componentes
  paramétricos en un mismo proyecto, cada uno con nombre, posición (x, z) y giro (0° o 90°).
  - **Mesa / bastidor**: largo, ancho, alto, patas en las esquinas e intermedias, marco superior e inferior,
    travesaños bajo la tapa, riostras en cruz (cabeceras o todos los lados) y tapa de chapa, madera o sin tapa.
  - **Tanque cilíndrico**: vertical (sobre patas) u horizontal (sobre cunas), diámetro, largo, espesor de chapa y
    tapas planas. Calcula chapas (anillos de envolvente + tapas), metros de soldadura, peso de chapa y litros.
- Presupuesto del montaje: patas y cunas, marcos y travesaños, riostras, chapa para tanques, chapa para tapas de mesa,
  tapas de madera (m²) y soldadura de chapa (m).
- 3D: tanques de chapa semitransparentes, tapas de mesa, capas "Estructura" y "Chapa", y "Mostrar" por componente.

## [1.10.0] - 2026-10-14
### Agregado
- Grada: campo "Tablones" con tres opciones: asiento y pie separados (como antes), asiento y pie del mismo tablón
  (un solo renglón "Tablones de grada" con los metros sumados) o un solo tipo de tablón por fila (N tablones iguales
  repartidos de adelante hacia atrás, con su ancho y cantidad).

## [1.9.0] - 2026-10-14
### Agregado
- Proyecto de **grada para espectadores** ("+ Grada nueva" y "Ejemplo: grada" en Mis proyectos): filas (cantidad,
  largo, profundidad, altura), tablón de asiento y de pie, pórticos (zanca inclinada + apoyo por fila + parantes cada
  N filas), vigas longitudinales y riostras en cruz atrás (sin, extremos o todos los vanos). Resumen con altura,
  profundidad, pórticos y capacidad aproximada; avisos de comodidad, baranda y falta de parantes. Presupuesto propio
  (perfiles por optimizador de cortes, tablones por metro). Las piezas se seleccionan, editan y eliminan igual.
- Escalera: hasta 12 parantes bajo la zanca por tramo y riostras en cruz entre parantes (renglón "Riostras en cruz",
  solo si se usan).
### Cambiado
- "Columnas bajo la zanca" pasa a llamarse "Parantes bajo la zanca"; la capa "Escalones" pasa a "Escalones y tablones".
- Cada tipo de proyecto muestra solo sus tarjetas, capas y renglones del presupuesto.

## [1.8.1] - 2026-10-14
### Cambiado
- Presupuesto: la nota del excedente de las barras aclara que depende del proveedor y que hay que cargar el de cada uno.
- PENDIENTES.md ordenado por tema; lo resuelto antes de la v1.7 queda en este CHANGELOG.

## [1.8.0] - 2026-10-14
### Agregado
- Escaleras en U (2 descansos) y de 3/4 de vuelta (3 descansos, tipo caracol): cada giro es de 90° para el mismo
  lado y cada descanso es un cuadrado plano. Un campo por descanso (en qué contrahuella va); al elegir la forma se
  reparten parejo.
- Aviso de paso libre (2 m): si un tramo pasa por debajo de otro o por debajo del entrepiso.
- Editar una pieza seleccionada en el 3D (además de eliminarla): recortar desde cada extremo, moverla (hacia las
  paredes o subirla) y cotizarla con otro perfil del catálogo. Atajo "Que termine en el piso 2" para columnas.
  Las ediciones se guardan con el proyecto y se pueden deshacer de a una o todas.
- Etiquetas de las paredes en el 3D: texto propio (ej. "Cocina") y opción de ocultar cada una.
### Cambiado
- La tarjeta "Piezas eliminadas" pasa a "Piezas eliminadas y editadas".
- "Escalera debajo del entrepiso" deja de ser aviso por sí solo: ahora se controla el paso libre.
- Una L guardada con la v1.7 se convierte sola (el descanso pasa a la lista de descansos).
### Corregido
- Al elegir forma con descansos o cambiar hacia dónde baja, el giro del 2º tramo se acomoda solo si quedaba imposible
  (antes no dejaba cambiar la forma).
- Las piezas de la escalera se describían con el nombre de una pared; ahora dicen "Escalera".

## [1.7.0] - 2026-10-13
### Agregado
- Escaleras (panel "Escalera"): llegan al borde libre del entrepiso y bajan hacia la pared elegida
  (paralela al borde o perpendicular). Forma recta o en L con descanso (contrahuellas hasta el descanso y
  hacia dónde baja el 2º tramo).
- Medidas: ancho, huella, contrahuella objetivo y altura total (0 = automática, piso 2 + espesor del piso).
  Todas las contrahuellas salen iguales; resumen con cantidad y medida de escalones y regla de comodidad
  (2 contrahuellas + huella entre 60 y 65 cm). Avisos si es incómoda, empinada o se sale de la planta.
- Estructura: zanca central por tramo, apoyos de escalón (2 ángulos o 1 recorte de caño central, editables),
  columnas bajo la zanca y 1/2/4 columnas en el descanso. Todo se puede seleccionar y eliminar en el 3D.
- Presupuesto: zanca y marco de descanso, apoyos, columnas de escalera, escalones de madera (u) y piso del descanso (m²).
- Capas "Escalera" y "Escalones" con color propio y "Mostrar: Escalera".
- Tarjetas del panel plegables (tocando el título); cada una recuerda si estaba abierta. Al imprimir sale todo.
- Leyenda de capas del 3D plegable ("Capas y colores"); en el celular arranca plegada.
- Botón "Ocultar 3D / Ver 3D": sin el visor, el panel de datos usa todo el ancho (cómodo para cargar en el celular).
### Cambiado
- Los proyectos y datos guardados con versiones anteriores se abren sin escalera.
- Los colores guardados se conservan al agregar capas nuevas (antes se hubieran reseteado).

## [1.6.0] - 2026-10-09
### Agregado
- "Mis proyectos": lista de proyectos guardados en el navegador. Guardar, Guardar como… (con el nombre que se
  quiera), Abrir, Duplicar, Renombrar y Borrar. Indicador "✓ Guardado / ● Cambios sin guardar" al lado del nombre
  y aviso antes de perder cambios.
- Exportar un respaldo de todos los proyectos e importarlo en otro navegador (no pisa los existentes y saltea
  proyectos rotos avisando cuáles).
### Cambiado
- El encabezado queda con "Mis proyectos", "Guardar" y "Guardar como…". Nuevo, Ejemplo y los archivos .json
  (descargar / abrir) pasan a la ventana "Mis proyectos".

## [1.5.0] - 2026-10-09
### Agregado
- Seleccionar un hierro con un clic en el 3D (se resalta en amarillo) y eliminarlo. Las piezas eliminadas
  salen del dibujo y del presupuesto, se guardan con el proyecto y se pueden restaurar desde una lista.
- "Mostrar:" en la leyenda del 3D: ocultar una pared, el techo, el piso o el piso 2 oculta su panel y sus hierros.
- Los refuerzos de las aberturas (dintel, jambas y alféizar) se dibujan en el 3D.
### Corregido
- Una columna que caía dentro de un vano se contaba entera: ahora se corta (tramo bajo el antepecho y sobre el dintel).
- Una jamba que coincidía con una columna se contaba dos veces: ahora la columna hace de jamba.

## [1.4.0] - 2026-10-02
### Cambiado
- "Nuevo" borra todos los datos: caja mínima de 3 x 3 x 2,40 m, sin aberturas, sin entrepiso ni transversales,
  techo plano, precios en $0, perfiles vacíos y un solo tipo de panel genérico.
### Agregado
- Botón "Ejemplo" que carga el loft de referencia.
- Capa "Paneles" del 3D: interruptor general y uno por cada pared (frente, laterales, fondo) y el techo.

## [1.3.0] - 2026-10-02
### Agregado
- Tipos de panel (nombre, descripción, precio por m², color): cada pared y el techo eligen el suyo.
  El presupuesto suma los m² por tipo y el 3D pinta cada superficie con el color de su panel.
- Separación de transversales por piso (planta baja y piso 2), con renglones separados en el presupuesto.
- "Excedente de las barras" (%): el optimizador corta sobre el largo real de la barra (nominal + excedente).
### Cambiado
- Archivo de proyecto: formato versión 3. Los archivos de la v1.2 (versión 2) se siguen abriendo y se convierten solos.
- Los datos guardados en el navegador con la v1.2 se convierten solos (no se resetean).
### Corregido
- Estructura de piso 2 con 50 % de desperdicio: dos piezas de 3,00 m ahora entran en una barra (6,06 m reales).

## [1.2.0] - 2026-10-01
### Agregado
- Guardar proyecto como archivo `.json` (con nombre) y abrirlo después; botón "Nuevo".
  Al abrir se valida todo y un archivo roto no reemplaza el proyecto actual.
- Color editable por capa desde la leyenda del 3D (columnas, marcos, pisos, aberturas, paneles, etc.).
- Capa "Aberturas" que se puede ocultar.
### Corregido
- Las transversales no se veían: quedaban tapadas por la placa OSB. Ahora el OSB es semitransparente
  y las transversales son un poco más gruesas que la estructura de piso.

## [1.1.0] - 2026-10-01
### Agregado
- Frente seleccionable entre los 4 lados (A, B, C, D): nombres de paredes, carteles en el 3D y cámara se reacomodan.
- Configuración por pared: separación de verticales (eje X) y horizontales (eje Y).
- Entrepiso apoyado contra el lado que se elija.
- Techo a una agua: lado de caída, pendiente %, vigas y correas de techo (cálculo, presupuesto y 3D).
- Transversales entre la estructura de los pisos, con separación editable (0 = sin).
- Aberturas editables directamente en la lista; perfil/material editable en cada renglón del presupuesto.
- Botón "Ver frente" y capas nuevas en el 3D (piso, piso 2, transversales, techo).
### Cambiado
- "Tirantes" pasa a "Estructura de piso" y "Estructura de piso 2", en renglones separados.
- La estructura de cada piso cruza la luz más corta.
- Paneles: renglón separado para muros y techo; el techo se mide sobre la pendiente.
- Datos guardados en el navegador: prefijo `micasa.v2.` (los de v1 se descartan una vez).

## [1.0.0] - 2026-09-30
### Recuperado
- UI completa desde el commit `273301f` (el `94696eb` la había borrado).
### Agregado
- Motor de cálculo en `src/motor/` con 25 tests (Vitest).
- Optimizador de cortes con merma y empalmes; diagrama de cortes por perfil.
- Validación de parámetros y aberturas.
- Capas visibles en el 3D, guardado en el navegador, botón Restablecer.
### Corregido
- Barras subestimadas ~22 %; cuelgue con paso 0; 3D y presupuesto desalineados;
  fuga de contextos WebGL; inputs que se reformateaban al tipear; scroll horizontal en celular.
### Quitado
- `jspdf` (sin uso), alta de insumos libres, CSS y assets de plantilla.
