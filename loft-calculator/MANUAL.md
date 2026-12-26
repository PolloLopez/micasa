# Manual de Pollo Calculator (v1.63.0)

Guía corta para usar el sistema y chequear que todo ande. Cada parte termina con **✔ Chequeá**: lo que tenés que ver.

Página: https://pollolopez.github.io/micasa/

---

## 1. Lo básico

- Arriba están las pestañas (con su ícono): **Estructura · Paredes y aberturas · Materiales · Presupuesto · Instalaciones · Planos · Obra**.
- **Buscador 🔍** en las listas largas (Piezas a mano, Obra → Armado, Lista de compras, Precios y detalle, la ficha de cada proveedor): escribí palabras sueltas ("columna frente 4,33", "falta techo", "cemento"); dice cuántas quedan.
- **Dentro de cada pestaña hay sub-pestañas** (ej. Estructura: Planta · Pisos · Escalera · Techo · Fundación y terreno · Piezas a mano). Se ve una a la vez y recuerda la última. Si tocás algo en el 3D, se abre sola la que corresponde.
- **El borde entre el 3D y el panel se arrastra** para darle más lugar a uno o al otro (doble clic: vuelve como estaba).
- A la izquierda (o con **Ocultar 3D**) está el modelo 3D.
- **Guardar** guarda en este navegador. **Compartir** copia un link para otra persona (de fábrica, **sin la parte de plata**: pagos, compras, contratistas y finanzas quedan solo en tu navegador; destildalo si querés mandarla). **Mis proyectos** abre los guardados.
- **Ctrl+Z** deshace, **Ctrl+Y** rehace. **?** abre la ayuda.

✔ Chequeá: cambiás el largo en Estructura y el 3D y el total del Presupuesto cambian solos.

---

## 2. Estructura

Medidas de la planta, alturas, pisos (perfil C o tirantes de madera), entrepiso, escalera, techo, pilotines y zapatas.
En **Pisos**, **Recortes de placas** es el % que se suma al OSB y al machimbre (de fábrica 10 %).
En **Pisos**, **Qué perfil lleva cada parte**: una fila por parte con un botón por tus dos perfiles (80×80 y C 80×40)
y "otro…". Si alguna pieza tiene otro perfil elegido a mano, la fila lo avisa y la podés pasar al de la fila.

**Cruces y empalmes** (tocá un hierro en el 3D): **Entera en sus cruces** (pasa de largo y las otras se cortan contra
ella), **Donde se corta, va** soldada, con cubrejunta o con chapa (las dos últimas suman material), y si está empalmado,
**dónde** (moverlo a cuántos metros de la punta, **Ya está hecho así**, ↶ automático). En el 3D cada empalme tiene una
marca (naranja: lo eligió la app; celeste: vos). Todo lo elegido está en Piezas a mano, con Deshacer.

**Sentido de montaje** (v1.99): en Paredes → la pared → "Se monta (vista desde afuera)" (y en Techo): de izquierda a
derecha o al revés. Cambia de qué lado queda la tira angosta y qué costado monta sobre la anterior.

**Desde el 3D** (v1.97): tocá una tira (en Solo paneles) y elegí "Esta tira va con…" o "Todo su tramo va con…".

**Paneles por tramos** (v1.96): en Materiales → Revestimientos, **Duplicar** el panel y cambiarle el nombre (ej.
"Chapa-foil"). Después, en Paredes → la pared → **Otro panel en una parte**: + Tramo, desde y hasta (desde la esquina
izquierda vista desde afuera) y el panel. En Techo, lo mismo a lo largo del techo. Cada tramo se cuenta, se dibuja y se
cotiza con su panel.

**Los altos** (v1.95): en Planta cargás la **altura del lado bajo** y la **del lado alto** (lo que mediste en obra);
la pendiente del techo sale sola, en % y en grados. Hacia dónde cae se elige en Techo.

**Cortar en partes** (v1.123): tocá la pieza → "⛓ Empalmes" → "En partes iguales: 3" o escribí las uniones ("0,97 1,94").

**Pozo séptico u otra parte tuya** (v1.123): Obra → Partes y extras → "+ Agregar una parte". En Compras hechas poné
"Para qué: Pozo séptico" y en la parte ves cuánto vas pagando.

**Caño, mover y borrar** (v1.133): en la tarjeta de la pieza, "Caño:" cambia el caño de un toque ("Lo mismo en las otras").

**Pieza elegida y leyenda** (v1.134): la pieza que elegís se ve siempre entera, aunque esté detrás de un panel. La lista de colores por perfil (abajo a la derecha) se oculta tocando "▾ Perfiles".

**Jabalcón en cualquier columna** (v1.135): elegí una columna o montante (también los del baño) y abrí "➕ Jabalcón en esta columna": tildá los que quieras. Cuentan en la firmeza; las paredes de adentro aparecen en la tabla de "¿Qué tan firme queda?" como "Adentro". Si dos jabalcones quedan uno encima del otro, abajo a la derecha aparece "⚠ repetidos" con "Sacar el de más". Si sacaste columnas de una pared, la pared lo dice con "Volver a ponerlas" (y vuelven solas al cambiar su cantidad de columnas).

**Mover piezas y contramarcos** (v1.136): elegí una pieza y arrastrala en el 3D. Con 🧲 imán se desliza por el perfil donde apoya y queda apoyada al soltarla; sin imán se mueve libre. En una ventana o puerta, "＋ Contramarco a mano" agrega dintel, travesaño de antepecho y jambas del alto del vano, que podés mover, recortar, marcar puestas y verificar. Si la firmeza cambia de color, arriba aparece un aviso unos segundos.

**Qué lleva jabalcón** (v1.137): en la tarjeta de una columna, montante o sostén, "Jabalcones de esta columna" muestra los que entran; los tildados ya están (dice si los puso la app). Destildá para sacar uno, tildá para ponerlo. Los sostenes ya no reciben jabalcones automáticos.

**Marcar puesta de un toque** (v1.138): arriba de la tarjeta de la pieza están "Marcar puesta", "Medida ok" y "Imán". Para acortar o alargar, agarrá la punta (la bolita naranja o muy cerca de ella) y arrastrala.

**La misma faja del otro lado** (v1.140): en la tarjeta de una horizontal, "＋ Igual en el vano de al lado" pone una igual del otro lado de la columna. Si aparece "NO en el link… otra versión antes", el botón "☁ Subir ESTA versión al link igual" sube lo de esta compu.

**Jabalcones sugeridos y mover con imán** (v1.142): en "Cómo va la obra", si una pared está floja, la app sugiere los jabalcones que entran en sus columnas sin chocar ("Ver" / "Aplicar"). Al arrastrar una pieza con imán, se desliza por el perfil que va para donde la llevás; si ninguno va para ese lado, se mueve libre.

**Sin gente ni muebles** (v1.143): el botón 🚷 de la barra del 3D saca personas, perros y muebles para trabajar con la estructura y las aberturas; con "Solo hierro" tampoco se pueden tocar.

**Jabalcones fijos y por dos puntos** (v1.144): antes de medir lo real, en Estructura → Planta y altura tocá "📌 Fijarlos como están" (así no cambian al tocar medidas). Para agregar uno: "📐 ＋ Pieza (2 puntos)" en la barra del 3D (⋯ Más → Herramientas), tocá la columna y después la viga o la faja; queda cortado en ángulo y elegido para cargar la medida real.

**Atajos para mover y estirar** (v1.192): **Ctrl + arrastrar** una pieza la mueve entera (sin prender "✥ Mover");
**Alt + arrastrar** sobre la pieza elegida estira o acorta la punta más cercana. Un tramo de una pieza agregada se puede
eliminar solo ("Eliminar este tramo") o con toda la pieza ("Eliminar la pieza entera").

**＋ Pieza (2 puntos)** (v1.191): sirve para cualquier pieza, no solo jabalcones. Antes de tocar elegí **Parte → Pieza**
(ej. Pared → Horizontal (faja), Contramarco → Jamba de "#4 cocina patio", Techo → Correa), **dónde** (la pared, o "la de
los dos puntos") y el **perfil**: el de su tipo, uno de tu lista o **＋ Perfil nuevo…** (material, tipo, medidas y
espesor en mm o pulgadas). Después tocá **desde dónde** y **hasta dónde** (dos hierros): las puntas llegan a la cara de
cada uno. Las acostadas quedan a nivel, las paradas a plomo y las de pared, en el plano de su pared.

**Mover una pieza** (v1.152): tocarla solo la elige. Para moverla, prendé "✥ Mover" en su tarjeta y arrastrala (o
arrastrá las bolitas naranjas de sus puntas para alargarla o acortarla). Si le sacaste un tramo, la tarjeta lo avisa con
"↩ Volver a ponerlo": sin eso, estirarla no pasa del corte.

**Calcular la escalera por la base** (v1.152): en Estructura → Escalera, "Calcular por la base": escribí cuánto mide
del arranque a la cara de afuera del borde del piso 2. Ves con cada cantidad de escalones la alzada, la pisada, si es
cómoda y el largo del larguero. Al escribirla, la escalera se arma sola con la más cómoda (★); "Usar esta" elige otra.
También podés escribir la altura del piso de abajo y la del de arriba (terminados, medidos desde la misma referencia):
la escalera sube exactamente esa diferencia, con todos los escalones iguales (v1.154). Sin escribirlas, la app calcula
cada piso terminado con lo que tiene: borde, tirantes apoyados y placa (v1.155).

**Antepecho** (v1.163): en Paredes, arriba de todo, elegí desde dónde mediste el antepecho de las ventanas (cara de
abajo del borde de piso, eje o cara de arriba). Los números que escribiste no cambian: la ventana se ubica sola.
En la tarjeta de una horizontal, "Medidas para la obra" te deja elegir también desde qué cara del borde medís.

**Piezas eliminadas por pared** (v1.163): en Estructura → Piezas a mano, las eliminadas están plegadas por pared y
por piso/techo. Si tenés un plano congelado, tildá "Verlos en la lista" para ver también las de antes.

**Correas del techo** (v1.180.1): manda lo que pusiste en Estructura (altura, pendiente). Con "Vigas y correas:
apoyadas", una correa que agregás a mano se acomoda sola a la altura de las demás. En "Correas del medio" elegís parejas o a mano (distancias sobre la viga desde la pared baja).
**Hasta la cara** (v1.180): en Editar de una pieza, "↦ Punta …: estirar X cm hasta …" la deja justo en la cara del perfil
de enfrente para soldar; abajo tenés las medidas para controlar con el metro.
**Ubicarla midiendo desde otro perfil** (v1.183; v1.183.1): en Editar, elegí el perfil (los bordes de piso de cada pared
están siempre), desde qué cara (interior, exterior o eje), hasta qué cara de la pieza (hacia adentro o hacia afuera de
la casa) y escribí la medida: la pieza se corre hasta ahí. Muestra las dos medidas, desde la cara interior y la
exterior; negativa = queda más afuera que esa cara (encima del caño). Sirve también para una zanca o una columna.
**⤓ Apoyarla encima** la deja sobre la cara de arriba de lo que tiene debajo; **Altura sobre el piso** es desde la
cara de arriba del borde de piso.
**Medida real y edición** (v1.184.2): la medida real estira la punta libre. Si después cambiás el largo (recortes, Hasta la
cara, arrastrar), manda el último cambio. "Arriba al ras" en cómo se arma el piso nivela todo (como el botón).
**Piso terminado** (v1.184): uno solo para todo (escalera, muebles, mesadas, tabiques), armado desde el borde de piso:
cara de arriba + tirantes apoyados + placa + flotante. En Pisos y entrepiso se ve el de cada nivel, desde la cara de arriba
del borde de planta baja. El 3D dibuja cada perfil con su ancho y alto reales.
**Nivelar la planta baja** (v1.183.7): en Pisos y entrepiso → Planta baja, "⎯ Nivelar todo el piso de planta baja al ras de los
bordes" deja todo con la cara de arriba en la de los bordes (la altura no cambia).
**Piso 2 hierro a hierro** (v1.183.6): en Pisos y entrepiso, escribí la medida de la cara de arriba del borde de planta baja
a la cara de arriba del borde del piso 2 y tocá "⎯ Nivelar todo el piso 2": bordes, vigas de cierre, estructura y
transversales quedan al ras a esa altura (la madera encima).
**Regla de comodidad** (v1.183.5): manda. Primero con tu alzada; si con esa no entra, te deja elegir: correr el pie o cambiar la
cantidad de escalones (v1.183.6). 2 alzadas + 1 pisada de 60 a 65 cm. Todo lo que mueve la escalera la respeta
(cambiando la cantidad de escalones si hace falta); si la tuya no la cumple, se marca en rojo con "Hacerla cómoda". Las
alzadas se miden de arriba de la madera a arriba de la madera (y del piso terminado al piso terminado): el espesor del
peldaño baja la estructura, no cambia la alzada.
**La zanca** (v1.183.4): medirla desde un borde que tiene enfrente o detrás, o cargarle la medida real, corre su pie sobre
el piso (cambia la pisada): arriba no se mueve y los apoyos la siguen. Si quedó corrida a mano, la tarjeta ofrece "Volver a su lugar".
**Desde la tarjeta de la pieza** (v1.183.3): **📐 Medir desde borde** abre ese bloque; en una zanca, **🪜 Mover el pie** muestra
el pie de la escalera ahí mismo (distancia a los bordes, largo de la pieza y del larguero).
**🪜 Escalera como está en obra** (v1.186, arriba de todo en Escalera): si la zanca ya está puesta (el pie contra el tope y
arriba apoyada en la viga de cierre), cargá del tope a la cara de la viga (en planta), hierro a hierro, el largo real de la
zanca, la alzada que querés, la madera y el piso flotante. Con la zanca fija manda la alzada: la app redondea a una
cantidad entera de escalones y la pisada sale del ángulo de la zanca (si no es cómoda, te ofrece con cuántas alzadas sí).
La tabla dice, para cada ángulo, a qué altura va (desde el piso terminado y desde el hierro, que es lo que medís hoy) y a
cuánto queda sobre la zanca desde su punta de abajo. "Pasar al 3D" deja el dibujo igual y "🖨 Imprimir la tabla" la saca
para llevar a la obra.
**Pie de la escalera** (v1.183.1, escalera recta): en Escalera, elegí el borde de piso y su cara, y escribí la distancia
hasta la primera contrahuella (o "← acercar / alejar →" de a 1 o 5 cm). Cambia la pisada y se vuelven a armar los
apoyos de escalón. Abajo, **Tu larguero mide**: con tu medida real dice cuánto le falta o sobra, y "Llevar el pie hasta
donde llega tu larguero" busca la pisada que alcanza justo. El **piso flotante a futuro** se carga en Grosor de los pisos.
**Barra del 3D** (v1.183.1): solo íconos; lo que se usa menos está en **⋯ Más**. La lista de **puntas sin soldar** (⚠)
arranca plegada: tocá su título para verlas (v1.183.2).
**Tope de escalera (ángulo)** (v1.183): duplicá una pieza del piso, en "Qué pieza es" elegí Parte **Escalera** y Pieza **Tope de escalera (ángulo)**
(v1.190: va solo en el piso); el perfil se elige en Editar → Perfil y va al renglón de Apoyos de escalón. Ubicalo con el bloque de
arriba, midiendo desde el borde de piso. Si el tope ya está puesto en obra, **🪜 Llevar el pie de la escalera contra el
tope** (v1.185) deja el tope donde está y cambia la pisada con tus alzadas (si no queda cómoda, no cambia y te dice qué
opciones hay). Si es al revés, **⇥ Pegarlo contra el pie de la escalera** corre el tope. También se mide **desde una
columna** (v1.185.1): en "Medir desde" aparecen las columnas que pasan por la altura de la pieza (por ejemplo, del tope
a la columna del entrepiso), y la columna se puede ubicar midiendo desde el tope.
**Apoyar una ventana** (v1.180): en su tarjeta, "⤓ Apoyarla sobre horizontal" la baja (o sube) hasta la faja de abajo.
**Piso 2 igual que el de abajo**: Estructura → Pisos y entrepiso, debajo de los campos del entrepiso: "Igual que la planta
baja" (aparece mientras sean distintos).

**La ficha de un revestimiento** (v1.179), en 5 pasos: **1 Qué es** (nombre, si viene en tiras o en placas, espesor,
sobre o entre perfiles) · **2 Medidas** (las del catálogo: ancho total, encastre, largo máximo) · **3 Cuánto sale**
(por m², por tira entera o un total presupuestado; los precios de cada proveedor y la mano de obra) · **4 Qué lleva por
dentro** (el interior y las capas, ej. poliuretano) · **5 Cómo se coloca y se corta** (plegado: lado que superpone, tira
angosta, recortes, retazos y aberturas).

**Chapa común + poliuretano proyectado** (v1.178): Materiales → Revestimientos → "+ Chapa común + poliuretano
proyectado". Elegí esa chapa en cada pared (Paredes). El poliuretano se calcula solo con los m² de esas paredes. En
la chapa y en el poliuretano, "Cómo lo pagás": por m² (cargás el precio en cada proveedor) o "Total presupuestado"
(lo que te cobra el aplicador por todo): la app te dice a cuánto sale el m². Si el techo también va en chapa común con poliuretano,
elegí esa misma chapa en el techo: el poliuretano suma solo los m² del techo. Ojo: el poliuretano no puede quedar a la
vista adentro (se prende fuego y larga humo tóxico): elegí el fenólico o Durlock en "Por dentro va con".

**Pared de una pieza** (v1.177): al elegir una pieza, debajo del nombre dice en qué pared está y "Cambiar…" la suma a
otra, la saca o la vuelve a como la arma la app (para varias a la vez, sigue estando en "Varias").
**Piezas de piso en el entrepiso** (v1.177): si copiás una transversal de la planta baja y la subís al entrepiso, pasa
sola a "Transversal de piso 2". Una pieza con perfil de hierro elegido a mano no se marca de madera.

**También de una pared** (v1.176): si elegís un borde de piso, de piso 2 o una viga de cierre que va contra una pared,
la tarjeta dice "también de Patio´" (o la que sea): cuenta en esa pared para la firmeza, su plano y "elegir por pared".
Si no querés que cuente, en "Varias" → "− Patio´".

**Ver antes** (v1.174): en Imprimir / Exportar, "👁 Ver antes" te muestra las hojas como van a salir. Desde ahí
imprimís, sacás el Excel o volvés a elegir qué sale. En Planos, tocar una tira o un panel lo marca en el 3D.

**Pedido de paneles** (v1.173): Imprimir / Exportar → "Para quien cotiza paneles" → Imprimir / PDF. Sale primero el
pedido (cuántas tiras de cada largo y los m²) y después cada pared y el techo con sus tiras y el plano de cada panel.
Las tiras o rellenos de menos de 15 cm (el lado fino del caño) no se piden: salen de recortes (se cambia en Materiales).
Si el proveedor cobra el largo en múltiplos (ej. de 0,50 m), cargalo en Materiales → el panel → "El proveedor cobra el
largo en múltiplos de": todos los largos se piden redondeados para arriba y el pedido muestra el total (metros, m² y
pesos si el panel tiene precio). En la tabla de cada pared, "♻" te dice adónde va lo que sobra de una tira cortada a lo
largo, y "💡 Montando esta pared al revés…" aparece cuando montarla desde el otro lado gasta menos (con un botón).
En "Ver antes", tocar una tira te lleva a esa pared en Planos y la marca en el 3D.

**Replanteo** (v1.172): en Planos, la planta baja tiene la escalera dibujada (escalón 1 en verde) y, en verde, a cuánto
está cada cosa (escalera, mesada, tabiques del baño, muebles) de la cara de adentro de la pared más cercana. Abajo,
"Replanteo: dónde va cada cosa", en tabla para llevar a la obra.

**Escalera simple** (v1.170): en Escalera, arriba: alzada, pisada, dónde termina (pegada al borde del piso 2 o a una
altura que escribís), hacia dónde baja y cuántos dobleces. Si no entra, te avisa cuánto se pasa y con "Probar con
dobleces" te muestra cuál entra. Lo demás está en "Más opciones".

**Escalera compensada** (v1.169): en Escalera, arriba del dibujo de la planta, tildá "Doblar los primeros escalones" y
probá hacia qué pared, cuántos y el lado angosto mirando el dibujo. Abajo te dice la pisada en el medio y si entra.

**Escalera con soportes** (v1.168): con 2 largueros, en "Los peldaños van" elegí "sobre soportes a lo largo". En "El
larguero" escribís la madera, la alzada y la pisada, y te da el largo para cortar (por arriba, por abajo y por el eje),
el ángulo y dónde arranca: a cuánto de la viga de cierre y de la pared.

**Paneles atornillados** (v1.167): en Paredes → "¿Qué tan firme queda?" → Paneles atornillados, cargá cómo van los
tornillos (cresta o valle, cuántos por metro en cada perfil, si los solapes llevan costura). La tabla compara cuánto
traba cada pared como lo cargaste, atornillando en el valle y con costura. "Terminada con paneles" usa eso.

**Piso 2 igual que el de abajo** (v1.166): en Estructura → Pisos y entrepiso, "Igual que la planta baja" copia al piso 2
los tirantes, separaciones, cubierta, cómo se arma y el perfil del piso de abajo.

**Qué agregar para que quede firme** (v1.165): tocá el semáforo (🔴/🟡) abajo a la derecha. Cada sugerencia lista las
piezas que agrega con su lugar (desde la esquina izquierda mirando la pared desde afuera, y la altura desde el borde de
piso). "La planta … vano por vano" te dice en cada tramo entre columnas si hay una abertura, si ya está trabado o si
está libre, y qué vertical poner para hacerle lugar a una diagonal.

**Paredes de varias piezas** (v1.164): elegí varias (☑ Varias o Shift + clic) y en la barra de abajo usá "Pared de
las N…": ＋ sumarlas a una pared (quedan en las dos), − sacarlas de una o ↺ volver a como las arma la app. Cuenta para
elegir por pared, la firmeza y los planos de esa pared.

**Soldar una punta** (v1.163): en la tarjeta de la pieza, "Cómo termina cada punta" te dice si la punta apoya en otra
(va soldada) o te ofrece "🔥 Soldar a la …" (la alarga o la sube hasta la cara). En los jabalcones de la app, ahí
mismo está "📌 Fijar los jabalcones como están".

**Planos** (v1.162): cada tarjeta tiene sus partes plegadas (Dibujo, Piezas, Aberturas, Paneles, Plano de cada panel…):
tocá el título para abrirla; se acuerda. En los dibujos, pasá el cursor (o tocá) una tira, placa, pilotín, mueble o
escalón y abajo sale qué es y sus medidas.

**Tarjeta de la pieza** (v1.161): se arrastra desde la manija ⠿ (el resto se puede seleccionar, también en el celular).
"✓ Puesta" tiene el día al lado para cambiarlo y ✕ para sacarla. Si la pieza está cortada en tramos: "↔ Que pase entera";
si sobresale del techo o de la pared: "Meterla adentro". Al arrastrarla con "Mover", el cartel dice a cuánto queda de la
cara del perfil de al lado. La firmeza no cuenta los jabalcones con una punta suelta (pegalos y sube).

**Peldaños entre los largueros** (v1.160): en Escalera → Estructura, con "2 a los costados", elegí "Los peldaños van:
entre los largueros". El ancho es el libre entre los largueros; cada apoyo va de uno al otro y los largueros quedan a la
altura de la madera.

**La firmeza en palabras** (v1.159): el % es cuánto aguanta cada pared de lo que hace falta con viento fuerte: 100 % o
más está bien. Si es menos, hay que AGREGAR (diagonales, jabalcones, caño más grueso, paneles): sacar no ayuda. Tocá el
indicador de abajo a la derecha: cada pared dice cuánto le falta, qué planta es la floja y qué hacer, con Ver/Aplicar.

**Escalera que no se mueve entera** (v1.158): si un larguero o una columna de la escalera la agregaste a mano, la
editaste o le cargaste medida real, ya no sigue a la escalera. En Escalera aparece el aviso con "Que se arme sola otra
vez" (o "… y con 2 largueros"). Para escalones como los de la foto: 2 largueros, "Recorte de caño" con 1 apoyo por
escalón, la madera de 2" o más y el volado que quieras. "Pegar" en las puntas sin soldar ahora puede agregar un tramo
del mismo perfil cuando la pieza no se puede alargar.

**Largueros de la escalera** (v1.157): en Escalera → Estructura, "Largueros (zancas)": 1 al centro o 2 a los costados
(se mueven juntos). Si el larguero ya está hecho, escribí su largo en "Calcular por la base → …o el largo del larguero":
la escalera se acomoda a él. La medida real de un larguero corre su pie (arriba sigue contra la viga de cierre). El
grosor de cada piso sobre la estructura se puede escribir a mano en "Grosor de los pisos".

**Medir una abertura desde un perfil** (v1.156): tocá la abertura en el 3D. Arriba ves cuánto mide hoy a los perfiles
de cada lado. En "Medir desde" elegí el perfil (columna, jamba, faja, borde de piso…) y su cara, y escribí la distancia
que mediste en la obra: la abertura se corre ahí. Sirve también para el antepecho (desde la cara de arriba del borde).

**Ubicar la escalera desde una pared** (v1.155): en Escalera, elegí la pared (Frente, Vecino…, desde su cara de adentro),
si medís al costado o al centro de la escalera, y escribí la distancia: la escalera se corre a ese lugar. La zanca termina contra la viga de cierre y ahí se suelda.

**Madera del peldaño y largueros** (v1.151): en Estructura → Escalera, "Madera del peldaño": elegí el espesor (1",
1 1/2", 2"…) o escribilo. Si todavía no lo sabés, mirá la tabla "Largo de los largueros según la madera": el largo de
cada larguero y el total con cada espesor. Las pisadas no cambian (todas las contrahuellas iguales): la madera se mide
para abajo y la estructura baja con ella.

**Puntas sin soldar** (v1.150): si alguna punta de un perfil no toca ningún otro, en el 3D aparece "⚠ N sin soldar".
Tocalo: la lista dice qué pieza, qué punta y cuánto le falta; "Ver" la muestra y "Pegar" la arregla (sube el jabalcón
hasta la viga o solera, alarga la punta, o vuelve a poner el tramo que sacaste), solo si de verdad queda soldada. Si no
se puede sola (la corta una abertura o un cruce), te dice qué hacer a mano. Las puntas sueltas se ven como bolas rojas.
**No llegan por poco** (v1.185): en la misma lista salen las piezas paradas (columnas, sostenes, jambas) a las que les
faltan entre 0,5 y 12 cm para llegar a la pieza de arriba o de abajo que las sostiene, aunque de costado toquen otra.
"Pegar" la alarga; si tiene medida real, la corre entera (no le cambia el largo).
**Mover una pieza agregada** (v1.185.2): con "✥ Mover" o con Subir/Mover en Editar, la pieza se mueve entera. Si tenía
"hasta la cara" en sus puntas (Cómo termina cada punta), al moverla se suelta de esa cara y queda donde la dejaste; si
arrastrás una sola punta, se suelta esa.

**Elegir por pared o piso y alinear** (v1.149): con Varias abierta, "Elegir todas las de…" → Frente, Calle, Planta baja,
Techo… (y si querés "solo columnas", "solo horizontales"…). Las columnas de esquina son de las dos paredes. En "📐 Alinear"
ves cuánto hay fuera de plomo y cuántas filas con desnivel; "✓ Alinear todo" pone cada pieza en el plano de su pared y
cada fila a nivel (manda el diseño de la app; se corrigen las que agregaste o editaste). Con "y marcarlas puestas"
quedan puestas ese día y con medida ✓. Ctrl+Z vuelve todo.

**Todas a una misma altura** (v1.148, plegado debajo de Alinear): elegí varias horizontales y ves cuánto difieren hoy sus
caras de arriba; tocá "A la más alta" (lo normal: se suplementa lo bajo), "A la más baja", "A la que toque…" (y tocá la
que ya está a nivel) o escribí la altura. Con "y marcarlas puestas a nivel" quedan puestas ese día y con medida ✓. En
la tarjeta de una sola horizontal: "⎯ Nivelar con…". (Reemplaza al "Alinear a…" de costado de la v1.145.)

**La tarjeta de la pieza elegida** (v1.148): compacta (título + lo de todos los días); "⋯" muestra todo, "▴" la deja
en solo el título. Arrastrala desde el título a donde no moleste; doble clic en el título la vuelve a su lugar.

**Aberturas, muebles y sanitarios puestos** (v1.146): en la tarjeta de una ventana o de un mueble, "○ Marcar puesta". En Obra → Armado, arriba de los fierros, cada grupo (aberturas, sanitarios, electrodomésticos, muebles, mesadas, tabiques) con cuántos van puestos y su lista.
"✥ Mover" y arrastrala; con 🧲 Imán sus puntas se pegan a lo que cruza, sin imán conserva el largo. Supr la elimina.

**Arrastrar una punta** (v1.131): elegí la pieza en el 3D y arrastrá la bolita naranja de una punta. Se engancha a la cara o
al eje de lo que cruza.

**Lo que falta de lo puesto** (v1.129): Obra → Armado → "Puestas a las que les falta algo": sin medida ✓ y sin día.
En las sugerencias de firmeza, "Ver" muestra el refuerzo antes de aplicarlo.

**En la obra sin internet** (v1.128): abrí la app una vez con internet en esa compu y en ese navegador. Después abre sin
señal, con tus datos. Guardá como siempre; el link compartido se actualiza solo cuando vuelva internet.

**Fenólico en el piso** (v1.127): Estructura → Pisos y entrepiso → Cubierta: "Placas fenólicas" y su espesor en mm.

**Peso sobre los pisos** (v1.125): Estructura → Pisos y entrepiso, abajo. Cambiá el peso de cada mueble en su ficha.
Cada etapa de obra civil (pozo, tapial, pilar, pilotines) tiene su lista en Obra → Partes y extras.

**Jabalcones en uniones y diagonales por planta** (v1.124): en cada pared (Paredes), "Jabalcones en todas las uniones de
80×80" y "Diagonales por planta". O desde el cartel de firmeza, "Aplicar". Saltan las ventanas y puertas solas.

**Firmeza** (v1.123): "se correría X mm" es cuánto se movería de costado lo alto de la pared con viento fuerte; "lo
tolerable" es alto/300. Las sugerencias con diagonales cortas van primero.

**Antepecho y plano de la pared** (v1.122): en una horizontal, elegí "desde el piso" o "desde el piso 2" y escribí la
altura de su cara de arriba: la pieza va a esa altura. Si quedó corrida de su pared, "Mover adentro de la estructura".

**Va apoyada sobre** (v1.121): tocá una correa (o un tirante): si cruza vigas, "Apoyarla sobre las N vigas de techo".

**Colocar entre perfiles** (v1.121): en "⚠ asoman", por pieza o todas: la app la corre o le recorta la punta lo justo para
que quede adentro del revestimiento. Después corregí a mano lo que haga falta.

**Diagonales y ventanas** (v1.121): una diagonal que pasa por una ventana o puerta (también a futuro) no cuenta en la
firmeza: con el marco queda cortada. Movela a un vano sin aberturas.

**Revestimiento que tapa todo** (v1.120): las chapas de las paredes van por fuera de los perfiles, de la cara de abajo del borde
de piso hasta tapar el techo, con el corte donde salen las vigas del alero y donde van las ventanas. Desde la v1.186.1 suben hasta la chapa del techo (en las paredes de los costados, siguiendo la pendiente).

**Sostenes en un lugar** (v1.120): en la faja, "Dónde": escribí los metros desde la punta (ej. 0,60 1,20). Abajo ves las
distancias libres entre cada uno.

**Perfiles que asoman** (v1.119): si una pieza queda más afuera o más arriba que el revestimiento, en el rincón aparece
"⚠ N asoman". Tocalo para ver cuáles y cuánto, y "ver" para encontrarlas en el 3D.

**Correas encima del marco** (v1.118): en Estructura → Techo, "Las correas de las puntas" → "Todas apoyadas encima del
marco" si en tu obra las C van arriba del borde de 80×80.

**Pasa por arriba** (v1.118): en un cruce entre piezas del piso o del techo, la tarjeta "Pasa por arriba" la apoya encima
de la otra sin cortar.

**Perfil de varias piezas** (v1.118; v1.189): ☑ Varias y elegí las piezas. La barra dice **de qué perfil son**
(un renglón por perfil, con cuántas, cuántos metros y de qué tipo: "Perfil C 80×40×15×1.6 · 3 piezas · 22,20 m · 3 correa
de techo"); **solo estas** te deja elegidas nada más las de ese perfil. **Pasar las N a**: tocá un caño, elegí "otro…"
de tu lista o **＋ Perfil nuevo…** (los mismos campos que en Materiales → Perfiles: tipo, material, medidas, pulgadas,
barra). Si ya tenés uno igual, usa ese; si no, lo agrega a tu lista sin precio.

**Sostenes debajo de una faja** (v1.117): tocá la faja y en "Sostenes verticales debajo" usá + / − o "cada 60 cm". Van de la
pieza de abajo a la faja, cortados cara a cara.

**Qué es una pieza que agregaste** (v1.117; v1.190): tocala y en "Qué pieza es" elegí en dos pasos, como un perfil:
**Parte** (Pared, **Contramarco de abertura**, Piso, Piso 2 y entrepiso, Techo, Escalera) y **Pieza** dentro de esa
parte (en el contramarco: Jamba, Dintel, Antepecho, Travesaño). Dónde va se pide solo si hace falta: en Pared, la pared;
en Contramarco, **de qué abertura** (va en su pared). Ej.: si duplicaste una solera para el piso 2, Parte "Piso 2 y
entrepiso" y Pieza "Estructura de piso 2"; y pasá las demás copias de un toque. El perfil, en Editar → Perfil.

**Un trabajo de varias partes** (v1.116): en Obra → Avance y contratistas, en la ficha del trabajo tildá todas sus partes
(ej. José: Pilotines y Pilar de luz). O en Obra → Partes, en cada parte, "Unir un trabajo".

**El día que se puso** (v1.115): al tildar "Instalada" queda hoy; cambialo al lado. Para varias: ☑ Varias, tocá las
piezas, elegí el Día y "Marcar puestas". En Obra → Armado ves lo puesto por día.

**Ir a una pieza** (v1.115): 🔎 Ir a pieza (en la barra del 3D) y escribí el código de corte, el tipo o la medida. Con una
pieza elegida, ◀ ▶ pasan a la anterior y la siguiente de la misma pared.

**El avance no se pierde** (v1.114): si cambiás una unión o una medida, las piezas que marcaste como puestas o verificadas
siguen marcadas (pasan a sus tramos o a la pieza que quedó en su lugar). Si alguna no se encuentra, en Obra → Armado aparece
el aviso con "Buscar de nuevo" o "Borrar esas marcas".

**Las estructurales no se cortan** (v1.113): una columna o un caño que pasa de largo por un cruce no se corta para que pase
un perfil; se corta el perfil. Las opciones que la cortarían aparecen con 🔒. Se apaga en Estructura → Uniones.

**Medidas para la obra** (v1.112): tocá una pieza. Si es horizontal, ves su altura desde el piso (en un alféizar, el
antepecho) y a qué distancia están la de arriba y la de abajo; si es vertical, la de cada costado. "Libre" es cara a cara,
lo que medís con el metro.

**Uniones tocando el dibujo** (v1.112): en cada punta y en cada cruce tocá el dibujo que se parece a tu obra (pasa entera,
se corta y se suelda, a la mitad). La elegida dice "✓ así está".

**Empalmes** (v1.112): en cualquier pieza, "⛓ Tiene un empalme" y cargás la medida desde una punta hasta la unión.

**Lo que atraviesa una pieza agregada** (v1.111): tocá la pieza que agregaste. En "La atraviesa…" ves cada perfil que la
cruza y elegís si se cruzan sin cortar, si tu pieza se corta contra ese perfil y se suelda (queda en dos pedazos) o si tu
pieza pasa entera y se corta el otro. Arriba dice el largo total y en cuántos pedazos quedó.

**Cómo termina cada punta** (v1.110): tocá cualquier pieza. Para cada punta ves con qué choca, un dibujo del encuentro y
tres opciones: llega al lado de afuera de la otra (la otra se corta), llega a la mitad (eje a eje) o se corta en el lado de
adentro. Al lado de cada una, cuántos cm suma o resta; arriba, el largo de corte. "Volver a la regla general" deshace lo
elegido. Los cruces del medio y las opciones avanzadas (soldadura, entera en todo) están plegados abajo.

**Puntas de las piezas agregadas** (v1.109): tocá una pieza que agregaste: "Dónde llega cada punta" dice con qué choca cada
punta y elegís hasta la cara de adentro (−medio perfil), el eje o la cara de afuera.

**Guardar el plano y limpiar** (v1.109): en Estructura → Piezas a mano, "📌 Guardar copia y congelar el plano" (la obra queda
igual y la lista queda limpia) o "↺ Guardar copia y volver a la de la app" (se borra lo hecho a mano). Las dos guardan antes
una copia con fecha en un archivo y en Mis proyectos.

**Soldaduras y dónde se une** (v1.108): en el 3D, **🔥 Soldaduras** muestra un cubito naranja en cada unión soldada. Tocá una
pieza: "Dónde se une" dibuja la barra con cada cruce (✂ se corta acá, ━ pasa entera, ⤓ va debajo) y en cada uno elegís con
un botón; "igual en sus N cruces" lo repite con las de ese tipo.

**Cómo va la obra** (v1.107): tocá el cartelito del rincón: la firmeza **hoy** (con lo puesto), **terminada** y **con
paneles**, en % de lo necesario, y para cada pared floja qué sumar (diagonales, jabalcones, cruces) con **Aplicar**.

**Avance y firmeza en el rincón** (v1.106): abajo (a la derecha en la compu) se ve siempre "🔩 Hierro N %" y el semáforo de
la firmeza. Tocalos para ir al Armado o a "¿Qué tan firme queda?"; ◂ los achica.

**Diagonales largas** (v1.105): en Paredes → la pared → "Jabalcones y diagonales", "Larga ←" o "Larga →" en una columna pone
una diagonal de lo alto de la columna al piso (hasta la columna de al lado, o a la distancia que pongas en "¿Qué tan firme
queda?"). "Diagonales largas en las 2 esquinas" las pone en las puntas de la pared.

**Pago rápido** (v1.104): en Obra → Seguimiento, arriba, "💸 Registrar un pago a un contratista": elegís a quién, por qué
trabajo (o escribís uno nuevo), cuánto, la fecha y cómo, y "Registrar el pago". Queda en ese trabajo, abajo.

**OSB del piso** (v1.104): en Planos, al final, "OSB del piso": cada placa numerada sobre los tirantes (las
puntas siempre sobre un tirante, filas trabadas), la lista de cortes y "Copiar el pedido para la maderera".

**Jabalcones y qué tan firme queda** (v1.103): en Paredes, cada pared tiene **Jabalcones**: tildá en qué columna van,
abajo (columna → piso) o arriba (columna → viga) y hacia qué lado (← → vistos desde afuera). Arriba de Paredes,
**"¿Qué tan firme queda?"** dice, con viento fuerte, cuánto se movería arriba cada pared (🟢 firme, 🟡 aceptable, 🔴 floja)
y cuánto daría con jabalcones en todas sus columnas. Es orientativo: no cuenta los paneles atornillados (que ayudan mucho)
ni reemplaza a un ingeniero; sirve para ver qué se gana con cada refuerzo. Ahí también se cargan las medidas del jabalcón.

**🪟 Carpintería de una abertura** (v1.187, Paredes → la abertura): elegí un modelo para arrancar o armala: filas (de abajo
hacia arriba) y, en cada una, bloques (de izquierda a derecha vista desde afuera). Cada bloque es paño fijo, corrediza,
de abrir (bisagras a la izquierda o a la derecha), tragaluz, banderola o ciega, con sus hojas y su vidrio repartido
(columnas × filas). Altos y anchos en m (0 = se reparte). El dibujo muestra cómo abre cada hoja y el 3D la dibuja igual.

**Vigas extra del techo** (v1.186.3, en Techo): además de las de la separación, escribí dónde va cada una (m desde la esquina
de la pared de inicio, sobre la pared baja) o usá "Proponer cada X m desde la viga de…". Marcá "dos perfiles C
enfrentados (cajón)" si van así: se cortan y se compran como dos barras. Debajo dice cuánto quedan de eje a eje.
**Correas desde la pared alta**: con "Medida" 1,10 y "Repartir las correas desde: la pared alta", la primera va en la pared
alta y las demás cada 1,10. La del alero: en el aviso de las sacadas, "Ponerla en su lugar (sin lo corrido)".

**Tornillos de la chapa y apoyos** (v1.186.2, Paredes, arriba de todo): cuenta una fila de tornillos en cada perfil
acostado que cruza la chapa (y en el techo, en cada correa y borde), con los tornillos por metro de Paneles atornillados.
Dice por pared la distancia entre filas seguidas: con más de 1,25 m falta un perfil; con menos de 1 m, te avisa. Con
"Calcularla con este conteo", la Tornillería del presupuesto sale de ahí (cajas de 100).

**Chapa común o trapezoidal, sola** (v1.185): en el selector de revestimiento del techo o de cualquier pared, si
todavía no la cargaste aparecen "+ Agregar chapa común (sinusoidal)" y "+ Agregar chapa trapezoidal": se agrega a
Materiales → Revestimientos (1,10 m de ancho total, 1,00 m útil, 0,5 mm, a medida, por m², precio 0 para que lo
cargues) y queda elegida. El espesor acepta decimales desde 0,1 mm (la cincalum de 0,25, por ejemplo).

**Techo: repartir las correas desde** (v1.185, con "Medida"): desde la pared baja (lo que sobra queda arriba) o desde la
alta (lo que sobra queda abajo). Las **piezas que sacaste del techo** se pueden **eliminar definitivamente** (dejan de
aparecer en el aviso y se recuperan desde "Eliminadas para siempre").

**Revestimiento por capas** (v1.102): en Materiales → Revestimientos, **"+ Sistema por capas: chapa + lana +
fenólico"** agrega la chapa trapezoidal (por fuera) que "por dentro va con" el fenólico, y sus capas: lana de vidrio,
membrana, listones de madera y tacos (cada una con cuánto lleva por m²; se cambian). Cargá sus precios y la **mano de
obra de colocarlo ($ por m²)**, también en el panel sándwich. En Presupuesto → **Comparar revestimientos** ves los dos
sistemas en las 4 paredes con todo (capas, interior y mano de obra) y "Usar en las 4 paredes" lo elige.

**Perfiles usados y en el lote** (v1.101): en Obra → Armado, arriba, la tabla "Perfiles: usados, en el lote y por
comprar". Por cada perfil: cuántas barras lleva la obra, cuántas compraste, cuántas ya están **empezadas** (algún corte
de esa barra está puesto) y cuántas **enteras deberían quedar en el lote**. Contá las del lote y compará: si no da, falta
marcar piezas puestas o cargar (o borrar) una compra.

**A futuro y avance del herrero** (v1.93, v1.100): lo que todavía no se compra se marca **a futuro**. El lugar es
**Obra → Partes**: cada parte tiene el tilde "A futuro" (el mismo que "A futuro" del tapial en Fundación y que "Toda
esta parte a futuro" en la Lista de compras: tocás uno y cambian los tres). Sus materiales no suman al total ni a lo que
falta (en el Presupuesto, en Compras hechas y en la Lista dan lo mismo) y se ven aparte: "⏳ A futuro (no suma)". Un
renglón suelto se pone a futuro en la Lista ("Se lo compro a…"), y la mano de obra en Presupuesto → Mano de obra. En un trabajo, "El avance sale del Armado" toma el %
de fierros puestos.

**Lista de compras por material** (v1.92): lo comprado cuenta para el material (el mismo perfil), no solo para el
renglón donde lo marcaste; arriba, "Por material" dice cuánto lleva la obra, cuánto compraste y cuánto falta.

**Para el proveedor de paneles** (v1.91): en **Planos** tildá "Para el proveedor de paneles" y quedan los 5 paños a
revestir (las 4 paredes y el techo) sin la estructura; elegí **con los cortes de las aberturas** o **tiras enteras** (las
aberturas se cortan en obra). Para mandarlo: **Imprimir o exportar… → Para quien cotiza paneles → Imprimir / PDF** y
"Guardar como PDF". El techo sale con la opción "Techo: el panel con sus tiras" (no hace falta "Piso, entrepiso y techo").

**El techo en Solo paneles** (v1.90): apagá **🏠 Adentro** para verlo de arriba. Cada pedazo (pared o techo) dice de
qué tira entera sale (T1, T2…); tocá la tira y en su panel elegí **sale de la tira…** (qué lleva cada una y cuánto sobra)
o "que la elija la app": así mandás un pedazo del techo al sobrante de una pared, o al revés.

**Varias de una vez** (v1.89): en el 3D, **Shift + clic** en cada pieza (en el celular, prendé **☑ Varias** y tocá) y
arriba aparece cuántas elegiste, con **✓ Marcar puestas**, Medida ✓, Sacar "puesta" y Soltar (Esc también suelta).

**Sus cruces, uno por uno** (v1.88): abajo de la pieza tocada, **Sus cruces (N)**: una fila por cruce (con qué pieza y a
cuántos metros de la punta) con lo que pasa hoy (✂ se corta · pasa entera · ⤓ va debajo) y para elegir: **se corta esta /
pasa entera esta**, o **una va debajo de la otra** (y cuál se mueve: baja la de abajo o sube la de arriba; las dos quedan
enteras en ese cruce), y **cómo se une** ese cruce (soldada, cubrejunta o chapa). **a todas** copia lo elegido a todos sus
cruces con ese tipo de pieza (ej. la transversal debajo de todos los tirantes). En el 3D, cada cruce de la pieza tocada es
un punto (rojo: se corta · verde: entera · violeta: debajo); tocarlo marca su fila. Lo elegido manda sobre la regla
general y sobre "Entera en sus cruces". Hace falta Uniones "en red" (con "eje a eje" no hay cruces).

**Editar una pieza** (tocala en el 3D → Editar): cada punta se **acorta o alarga** (negativo = alarga, hasta 3 m). El **perfil** se elige con botones (80×80, C 80×40, el de su tipo o pared, u otro…) y manda sobre el de su pared.
Para agregar una pieza, **Duplicá** una parecida y ajustala.

Las notas grises largas muestran una línea: tocá **más ▾** para leerlas enteras.

**Obra civil (hormigón y ladrillos)** (debajo de Terreno): la dosificación (cemento, arena y piedra por m³), los
pilotines **hormigonados en obra**, el **tapial** (los lados del lote, el alto y cada cuánto van las columnas) y la
profundidad del pilar, la cámara y el pozo. El pilar de luz, la cámara y el pozo se agregan en **Terreno** (+ Pilar de
luz, + Cámara séptica, + Pozo séptico). Abajo, "Lo que lleva" cada parte y lo que hay que comprar.
**Ya está hecho** (v1.183): en el pozo, la cámara o el pilar, tildalo y sigue en el plano, pero sus materiales salen del
presupuesto (en "Lo que lleva" dice "ya hecho").

- **Mezcla**: elegí **"como lo dice el albañil"** (1:2:3 = 1 balde de cemento, 2 de arena y 3 de piedra). Si no sabés,
  dejá la de fábrica.
- **Tapial encadenado**: un **pilotín bajo cada columna** (diámetro y profundidad), la viga de fundación que los une, las
  columnas cada X m y el encadenado. Elegí el **ladrillo** (hueco 8, 12 o 18, común o bloque).
- **Encofrado**: con **placas fenólicas propias** calcula las placas y los tirantes para los tramos que encofrás a la
  vez (se reusan en los siguientes).
- **Portón corredizo**: tildá "Dejar el hueco…", elegí el lado, desde dónde, el ancho y el alto, y con qué cerrás la hoja
  (chapa o metal desplegado). Suma el bastidor de caño (con su hoja de corte), la chapa, el riel y los herrajes.
- **Según el albañil**: lo que él te dijo que lleva el tapial (ej. 25 bolsas de cemento) manda sobre lo calculado. 0 =
  vuelve a lo calculado.

En **Pisos**, cada piso: **Tirantes y transversales** (en el mismo plano o los tirantes apoyados encima); en el mismo
plano, **Queda entero** (el tirante o el transversal) y la **Altura** (al ras del borde o eje con eje); y **Borde y
tirantes** (cuál queda entero). Ya no están repetidos en Materiales → Uniones. Los **tirantes de madera** se piden en tablas de largo comercial (3,05 / 3,66 / 4,27 / 4,88 m): el renglón dice cuántas de cada una.
En **Techo**: "Vigas y correas" (apoyadas o en el mismo plano) y su altura.

**Piezas agregadas, eliminadas y editadas**: cada renglón dice el perfil, el largo, si es vertical u horizontal y a qué
altura. Pasá el mouse por encima (o tocá el 👁) y la pieza se pinta de rosa en el 3D; si está **eliminada** aparece
como fantasma en su lugar, así ves cuál es antes de tocar **Restaurar**.

✔ Chequeá:
- Con "Arriba al ras del borde", los perfiles C del piso quedan con la cara de arriba pareja con el borde.
- Pasando el mouse por una pieza eliminada, aparece rosa en el 3D y el cartel dice "1 pieza".
- Cambiar "Tirantes y transversales" ya no traba la app (aunque tengas piezas editadas a mano).
- Si la escalera no entra, su tarjeta avisa "La escalera se sale de la planta".
- Con terreno, tildá "Lateral izquierdo" y "Fondo" en el tapial: en el 3D aparece el muro y el largo es la suma de esos
  lados. Subí el cemento de la dosificación: suben las bolsas.
- Con "Hormigonados en obra", el renglón "Pilotines" sale del presupuesto y aparecen cemento, arena, piedra y hierro.

---

## 3. Paredes y aberturas

**Las piezas que acomodaste no se corren con la abertura** (v1.191): si moviste, recortaste o le cargaste medida real a
un travesaño, dintel o jamba de una abertura, al correr la abertura (o "⤓ Apoyarla sobre…") esa pieza queda donde está.
Si hay dos perfiles a la misma altura debajo de la ventana, sale un solo botón y un aviso (¿uno está repetido?).

- **Paredes**: columnas, fajas, revestimiento y sus puertas y ventanas. El **texto de la etiqueta** de cada pared
  (por ejemplo "Vecino" o "Patio") pasa a ser su nombre en toda la app: tarjetas, listas, planos, PDF y Excel.
- **Mesadas**: recta, en L o en U, con huecos, bachas y electrodomésticos adentro.
- **Tabiques**: divisiones de Durlock con puerta de abrir o granero. Elegís desde dónde medís (la esquina izquierda o
  derecha; si es paralelo, su pared o la de enfrente; la puerta, desde el arranque o la punta) y el **sentido** de la
  puerta (de izquierda a derecha o al revés: la bisagra o hacia dónde corre).
- **Tornillos, cinta y masilla** (abajo de los tabiques): las soleras y el dintel van como PGU en su renglón; T1 por montante, T2, cinta y masilla por m² de placa. Los rendimientos se cambian ahí (validalos con el durlero).
- **Muebles y electrodomésticos**: elegí en "Mueble a agregar" (separado en Muebles, Electrodomésticos y Baño) y
  **+ Agregar**. Nuevos: televisor, cafetera, horno de aire, máquina de pan.
  - Los chicos (cafetera, horno de aire, máquina de pan) se **apoyan solos** sobre la mesada o el mueble de abajo.
- **Personas y perros**: **+ Persona** (nombre, sexo, altura) y **+ Perro** (tamaño, pelaje).
- Si por la puerta de un tabique no se puede pasar, su ficha avisa **"⚠ Por esta puerta no se puede pasar"** y dice qué la
  traba, de qué lado, a cuánto queda y cuánto correrlo. Lo que hace falta libre se cambia en **"Lugar libre a cada lado
  para pasar"** (de fábrica 0,50 m la de abrir y 0,35 m la corrediza).
- **"Mostrarla abierta en el 3D"**: la puerta queda abierta; si no, está cerrada y se abre sola cuando pasa alguien. La de
  abrir muestra en el piso hacia dónde abre (celeste; rojo si algo la traba).

- **A futuro** (en cada abertura): arma su marco pero la pared va revestida entera (se corta después).
- **💡 Corriéndola N cm…** (en cada abertura, si conviene): su borde cae en una junta de los paneles y ahorrás panel.
  **Correrla** la mueve.

✔ Chequeá:
- Tildá "A futuro" en una ventana: en el 3D queda naranja transparente y el revestimiento no se descuenta.
- Poné un sillón con "Distancia al lateral" negativa: la ficha dice **"⚠ Se sale por el lateral…"** y en el 3D se ve
  con **contorno rojo**.
- Dos muebles encimados: dice **"choca con …"**.

---

## 4. El 3D

La barra está en tres grupos: **cámara** (Girar, Frente, Terreno), **qué se ve** (Realista, Sol, Adentro, **🏗 Avance** (lo puesto en verde), **Solo paneles** (las tiras con sus juntas, para ver los cortes), Solo hierro,
Por perfil) y **herramientas** (Recorrer, Medir, **?** = cómo moverse). Con el 3D angosto quedan los íconos.

| Botón | Qué hace |
|---|---|
| ▶ Girar | Gira solo |
| Ver frente | Vuelve a la vista de frente |
| ☀ Sol | Sol del día y la hora que elijas, con sombras |
| ✨ Realista | Paneles sólidos, reflejos, sin ayudas de dibujo |
| 🔩 Ver estructura de hierro | Oculta maderas, revestimientos, aberturas, muebles, mesadas, instalaciones, tabiques (el baño de montantes), personas y perros: quedan marcos, montantes y perfiles C |
| 🎨 Color por perfil | (Prendido de fábrica) cada pieza del color de su caño: el mismo perfil, el mismo color, con leyenda de piezas y metros |
| 🏠 Ver adentro | Oculta las paredes (y el techo) que te tapan mientras girás |
| 👁 Primera persona | Ves a la altura de los ojos (arrastrás para mirar, W A S D para caminar, Esc sale) |
| 📏 Medir | Tocás dos puntos y te da la medida |
| Por perfil | Cada hierro del color de su caño o perfil (la leyenda abajo a la derecha dice cuántas piezas y metros). **Tocá el color de un perfil en la leyenda para cambiarlo.** Con Por perfil prendido, los colores de Capas no se usan para los hierros |
| ▸ Capas | Prender y apagar partes (por ejemplo **Lo enterrado**, para no ver pilotines bajo tierra). Las **etiquetas del terreno** (línea municipal, calle, pozo, pilar) arrancan apagadas: se prenden acá. El **tapial** arranca apagado: se prende en **Terreno → Tapial** |

**Tocar un panel**: un clic en una pared revestida (donde no hay un hierro) pinta de amarillo esa **tira** y un cartel
dice cuál es (tira 4 de 8, de izquierda a derecha vista desde afuera, igual que en Planos), su ancho, de qué largo se
pide (o en cuántos pedazos) y qué cortarle (a lo largo, inclinado arriba, el hueco de una ventana). En placa fija dice
la columna y la fila. Esc o ✕ lo suelta.

**Mover un mueble o una abertura**: tocalo → en el cartelito **✥ Mover** → arrastralo o usá las flechas
(1 cm; con Shift, 10 cm). **R** gira el mueble. Esc termina. Sin "✥ Mover" no se mueve (así no se corre sin querer).

**Personas**: tocá una persona y después:
- el **piso** → camina hasta ahí (esquiva todo, pasa por las puertas y por debajo de la escalera agachándose);
- **algo** → va y se agacha, estira el brazo o se estira según la altura;
- la **cama** → se acuesta; el **sillón, una silla o el inodoro** → se sienta; el **plato de ducha** → se mete.
- **🎮 Manejar con el teclado**: W A S D, Shift corre, C se agacha. **👁 Ver con sus ojos**.

Los perros caminan solos, olfatean y a veces se suben al sillón o a la cama. Tocando un perro y después el sillón o la
cama, se sube y se echa. Nadie se encima: el que encuentra a otro en el camino espera o lo rodea. El sillón tiene un
lugar por cuerpo (en su ficha: **Cuerpos**) y la cama de 2 plazas, dos; lleno, avisa "está ocupado". Las puertas de los
tabiques se abren cuando pasa una persona.

✔ Chequeá:
- Con **🎨 Color por perfil**, las columnas y las vigas que son del mismo caño quedan del mismo color, y la leyenda
  dice cuántos metros hay de cada perfil.
- Un mueble arrastrado contra la pared **se frena** (no queda medio afuera).
- Una ventana con ✥ Mover y → se corre por su pared; ↑ sube el antepecho.
- (v1.223) **🤝 Lo pagó otro por mí**: en Finanzas, arriba de todo. "Lo pagó Papá $ 650.000 el día … a Maderas Itati por fenólicos" → queda en ese proveedor como pagado y en Acreedores como deuda con Papá. Para el terreno en dólares: "+ Compra en cuotas (terreno)" y, en cada pago, "Lo pagó Papá".
- (v1.222) **Materiales por proveedor** está en Obra → 💰 Finanzas (antes, mezclado con los contratistas). Ahí también se
  carga lo que te pagó otra persona: en el pago, "Lo pagó … (se lo debo)", y queda en Acreedores.
- (v1.221) Si por una abertura no entra el sol, revisá que en el 3D se vea el hueco recortado en la pared: hasta la v1.220, según sus medidas, alguna (como la puerta del Frente) quedaba tapada por el panel.
- **☀ Sol + 🏠 Ver adentro**: la luz entra **solo por las ventanas y puertas** (no por la pared ni el techo que se
  ocultaron; hasta la v1.99 lo oculto no daba sombra y al mediodía entraba sol por todos lados).
- La persona se **sienta** en el sillón y se **acuesta** en la cama; se levanta al darle otra orden.
- Mandá a dos personas al sillón: se sientan en cuerpos distintos. Dos que se cruzan no se atraviesan.
- Pasando por un tabique con puerta, la puerta **se abre** y después se cierra sola.

---

## 5. Materiales

Perfiles de tu lista, largo de barra, revestimientos, proveedores y precios.

**Tipos de perfil** (v1.188): C, U, T, caño cuadrado, rectangular y redondo, ángulo, planchuela, **cajón de dos C
enfrentados**, macizo redondo y cuadrado, hierro de construcción, tirante de madera u "otro" (texto libre). Cada uno
pide sus medidas en mm; al lado del espesor (y de las medidas de ángulos, planchuelas, macizos y tirantes) podés
**elegirla en pulgadas** (1/8", 3/16"…) y la app la pasa a mm. **Material**: hierro, galvanizado, perfilería Durlok,
zinguería o madera (cambia el nombre y el peso). **El cajón** se carga con las medidas, el precio y el largo de barra de
UN perfil C: en el 3D mide dos alas de ancho, y el presupuesto pide dos barras por cada pieza.

Cada apartado (Proveedores, Perfiles, Qué perfil va en cada parte, Otros materiales, Materiales que agregás vos,
Revestimientos) se pliega tocando su título, y cada material o proveedor es una ficha plegable. Plegada, cada ficha
dice lo importante: el material, su precio en el proveedor elegido en el Presupuesto y, si ese no lo vende o hay uno
más barato, **desde cuánto y dónde**. Arriba avisa cuántos materiales no tienen precio en ningún proveedor.

**Proveedor en dólares** (ej. ALPANEL): en su ficha, **Cotiza en: Dólares** y cargá el **dólar** del día. Sus precios se
cargan en US$ (con centavos, "300,50") y debajo ves cuánto da en pesos. El flete va en pesos.

**Por metro lineal** (v1.193): en el revestimiento, paso 3 **Cómo te lo cobran: por metro lineal de tira** (la chapa
cortada a medida); el precio de cada proveedor va por metro.

**Correas del techo** (v1.220): en la app de verificación van numeradas desde la pared más alta (Vecino). La 1ª: desde la
cara de afuera de Vecino hasta el borde de la correa. Las otras: desde la correa anterior, borde a borde del mismo lado,
midiendo sobre la viga. Al cargar el archivo, cada correa se corre a lo medido.

**Firmeza con chapas** (v1.217): Paredes → firmeza → Paneles atornillados. "Qué se atornilla": chapa simple (de fábrica) o
panel sándwich. "Dónde va el tornillo": en el valle la chapa apoya plana en la faja y traba mucho más que en la cresta. El
indicador de arriba ya cuenta las chapas.

**Verificar desde la web** (v1.214): abrí la página "Verificar medidas · Pollo Calculator" en claude.ai, desde el teléfono
(navegador o app de Claude). Lo que escribís se guarda solo en la web. Al terminar, desde la compu, abrí la misma página →
"📤 Guardar el archivo de medidas" → en Pollo Calculator, Obra → Armado → "📥 Cargar el archivo de medidas".
Para subir una versión nueva a GitHub: doble clic en `subir-micasa.bat` (carpeta loft-calculator).

**Ver el perfil en el plano** (v1.213): en la app del celular, el botón 📐 de cada renglón abre el plano de esa pared
(o del techo o piso) con el perfil en rojo. ✕ o tocar afuera lo cierra.

**Diagonales** (v1.213): se miden por el lado más largo. La app pide ese largo y lo pasa al eje sola.

**De costado o parado** (v1.213; v1.219 también los verticales): elegí uno o varios perfiles C → "▭ De costado" o "▯ Parado".
Acostados: de costado = cara lisa arriba, 4 cm de alto (las fajas ya vienen así). Verticales: de costado = cara lisa hacia la
chapa, 8 cm a lo ancho de la pared; parado = 4 cm a lo ancho.

**Medidas en cm** (v1.212): en la app de verificación podés escribir 4,75, 475 o 4750: todo se toma como 4,75 m.

**Fajas de C** (v1.212): las horizontales de Perfil C 80x40 van de costado: 4 cm de alto y 8 cm hacia adentro.

**Pegar varias juntas** (v1.212): en "⚠ puntas sin soldar", "🔥 Pegar las N que no llegan por poco" pega todas las que les
faltan hasta 3 cm. Ctrl+Z las vuelve.

**Registrar un pago** (v1.212): Obra → 👷 Avance y contratistas → "💸 Registrar un pago a un contratista": Pagué $ … el día
… a … por … en … → "Registrar el pago". Abajo del formulario ves lo que ya le cargaste a esa persona.

**Verificar medidas en la obra** (v1.211): Obra → Armado → "📏 Verificar medidas en la obra".
1. "📱 App para verificar en la obra" baja `verificar-medidas-<fecha>.html`. Pasalo al celular (WhatsApp, Drive o cable) y abrilo.
2. Recorré pared por pared, de abajo hacia arriba. Cada perfil tiene su código (ej. 1.5b) y dónde está. Escribí el largo
   que mediste, o tocá "✓ igual" si da lo mismo que la app. En el techo, la altura de cada punta desde abajo del borde de
   piso. Lo que escribís queda guardado en el celular aunque lo cierres.
3. "📤 Guardar el archivo de medidas" → mandalo a la compu.
4. En la app: "📥 Cargar el archivo de medidas" y elegilo. Se aplica todo junto; Ctrl+Z lo deshace.
"✍ Cargar a mano" muestra la misma lista con los mismos números, para cargar directo en la compu.

**Medidas que faltan** (v1.210): Obra → Armado → "📏 Medidas que faltan". "⬇ Hoja para la obra" baja la lista
numerada (abrila en el celular o imprimila). Medí y anotá. Después "✍ Cargar lo que mediste" y escribí cada medida en su
número. En el techo se mide la cara de arriba de cada pieza en cada punta, desde abajo del borde de piso (igual que la chapa).

**Mover una pieza con las que llegan a ella** (v1.210): si corrés una pieza, las que llegan con una punta (ej. las
transversales del entrepiso al tirante) se estiran o se acortan con ella. Ctrl+Z lo vuelve todo.

**Eliminar varias** (v1.209): en Varias, "🗑 Eliminar las N" y tocá de nuevo para confirmar (Ctrl+Z las vuelve).

**Apoyar cada punta** (v1.209): en una pieza inclinada (la solera de los costados, una viga), "⤓ Apoyar cada punta":
cada punta baja o sube hasta la columna de su esquina.

**Puesta sin día** (v1.208): si no te acordás cuándo la pusiste, tildá "no recuerdo" al lado del día (o en Varias,
"✓ Puestas (no recuerdo el día)").

**Medir una viga inclinada** (v1.208): elegí "desde la cara de abajo del borde" y "hasta arriba de la correa que va
encima", y cargá la punta baja (ej. 4,75) y la alta (ej. 5,10). Cada una mueve solo su punta.

**Apoyar sobre una pieza que elegís** (v1.208): "⤓ Apoyar sobre…" y tocá la pieza de abajo. "⎸ A plomo con…" y tocá la
que está a plomo.

**El indicador de arriba** (v1.208): 🔥 sin soldar, 📐 corridas, ⚠ fuera de la chapa. Tocalo y te muestra cuáles.

**Sostenes en la planta alta** (v1.207): van hasta la faja de la planta alta que está abajo (con su medida real). Si abajo
solo hay planta baja, no se ponen y se avisa por qué.

**Una pieza también del techo** (v1.206): elegí la pieza (o varias), en "Pared: … Cambiar…" tocá **＋ Techo**. Queda en
su pared y en el techo (ej. la solera que hace de borde de techo). **− Techo** la saca.

**Apoyar las vigas de techo** (v1.206): "⤓ Apoyar sobre lo de abajo" respeta el orden del techo: la viga se apoya en la
solera y el borde de techo (aunque esté dibujada un poco metida), nunca en una correa.

**Cambiar una medida sin que reaparezcan jabalcones** (v1.205): la app fija los jabalcones como están antes de aplicar
la medida (avisa cuántos). Para cambiar solo la chapa, sin tocar la estructura, usá "Lo que cubre la chapa, medido".

**Lo que cubre la chapa, medido** (v1.204): en Paredes, cargá lo que tiene que cubrir la chapa (de abajo del borde de
piso a arriba de la correa). Manda para las tiras de esa pared. En una pared inclinada, una medida por punta.

**Juntar rubros repetidos** (v1.203): en Obra → Avance y contratistas, abrí el rubro repetido y elegí "juntarlo con…"
el otro.

**Qué cambió** (v1.203): el botón 🕘 al lado de ↶ ↷ muestra lo que cambió en cada paso desde que abriste el proyecto.

**Placas del piso** (v1.202): se cuentan con los tirantes que hay en el 3D (también los agregados a mano). Si avisa
"hay X m entre dos tirantes", revisá que no estén sacados en la app.

**Lo pagado de un revestimiento** (v1.201): en "Lo que ya compraste", tocá "Anotarlo en Compras hechas" (con el
proveedor) para que cuente en lo pagado de la obra.

**Medidas que no cierran** (v1.200): en Estructura → Planta y altura, la lista de piezas que no están donde las
verificaste o que corriste a mano lejos de la altura de Estructura. Tocá "Ver" para encontrarla en el 3D y elegí cuál
manda: la obra (cambiá Estructura) o Estructura (llevá la pieza a su altura).

**De dónde sale el alto de la chapa** (v1.200): en Paredes, debajo de "El revestimiento exterior", la cuenta del alto
de cada pared.

**Esquinas** (v1.199): elegí la columna (o la solera) y en "Cómo termina" tocá cómo va: encima, al costado o debajo de
la otra. La altura de una pieza se escribe en "Medidas para la obra", desde la cara de abajo del borde de piso hasta la
cara de arriba de la pieza (la app descuenta los perfiles); en una inclinada, elegí qué punta medís.

**Apoyar sobre lo de abajo** (v1.198): elegí una pieza (o varias, ej. todas las correas) y tocá "⤓ Apoyar sobre lo de
abajo". Cada una sube o baja hasta tocar lo más alto que tiene debajo; la app dice cuánto se movió y si en otro apoyo
queda hueco.

**Techo apilado** (v1.197): Estructura → Techo, con "Correas apoyadas sobre las vigas": tildá "Techo apilado". El borde
de techo queda abajo, las vigas apoyadas encima (del lado bajo, sobre la solera), las correas encima de las vigas y la
chapa arriba. Debajo cargá las dos medidas como en obra, desde la cara de abajo del borde de piso: la cara de arriba de
la solera del lado bajo y la cara de arriba del borde de techo del lado alto. La pendiente sale sola y lo que corriste
a mano en el techo no se mueve.

**Escalera en obra: elegir de un toque** (v1.196): debajo de las medidas de la zanca están las escaleras cómodas
posibles, de más escalones a menos. Cada tarjeta dice qué hacer en obra (nada o correr el pie) y cuánto mide la zanca.
La verde es la recomendada. Tocá una y queda elegida.

**Perfil nuevo para una pieza** (v1.195): en la fila "Caño:" de la pieza, "otro…" → **＋ Perfil nuevo**. Arranca con el
que tiene; para un cajón elegí "Cajón: dos C enfrentados" con las medidas de UN C y tocá "Usar este perfil en la pieza".

**Pagado en el cierre** (v1.195): en "Mano de obra, imprevistos, ganancia e IVA", cada segmento tiene "Se paga en" (el
rubro de Obra → Seguimiento) y lo pagado; tildarlo carga un pago por lo que falta.

**Una capa de otro revestimiento** (v1.195): en el paso 4 de la ficha, "⇢ Pasar … a este" (ej. la celulosa).

**Correr un empalme** (v1.195): en "⛓ Empalmes" de la pieza, ◀ / ▶ de 1 y 10 cm en cada unión.

**Todo con un mismo revestimiento** (v1.194): en la ficha del revestimiento, **Usar en toda la obra** lo pone en las 4
paredes y el techo (sin tramos con otro panel). Después, **Quitar los N que no se usan** saca los que quedaron sin uso.

**Lo que ya compraste** (v1.193): en un revestimiento en tiras, paso 3b, cargá las tiras que compraste (cantidad y
largo, ej. 8 de 4,50 m y 24 de 5,00 m) y lo que pagaste. La app te dice qué cortar de cada tira, cuánto sobra (tiras sin
abrir y recortes), qué falta y cuánto te salió el metro. "Usar lo que pagaste en el presupuesto" pone ese monto como el
total.

**Panel por tira entera**: en el revestimiento, paso 3 **Cómo te lo cobran: por tira entera** y el largo de la tira. La app acomoda los
pedazos de cada pared en tiras enteras (los recortes, en la misma pared) y el precio es por tira. En **Presupuesto →
Cortes** ves de qué tira sale cada pedazo. Si destildás "Pedirlo con las aberturas ya cortadas" (paso 5), pedís todo entero y los huecos los
cortás vos (la ficha dice cuántas tiras más son).

**Comparar y mover recortes** (panel por tira entera): en la ficha del panel, **Comparar** muestra cuántas tiras (y
cuánta plata) son sin usar recortes, usándolos en la misma pared o entre paredes, con o sin descontar aberturas. En
**Presupuesto → Cortes**, cada pedazo tiene **sale de…** para elegir de qué tira cortarlo (de otra pared o una tira
nueva) y cada tira con sobrante tiene **usar el sobrante en…** (elegís en qué pared va ese recorte). En **Comparar**
tocá la opción que querés usar. En el 3D, con **Solo paneles**, cada pedazo dice su tira (T3). En el 3D y en el plano de cada pared, en
**naranja** el empalme (el tramo de arriba va por fuera del de abajo) y en **verde** el encastre (el costado que
monta sobre la tira de al lado; cargá el ancho total del panel para verlo).

**Precios de un material**: se ven solo los proveedores que lo tienen. **+ Precio en otro proveedor…** suma otro, o
**+ Proveedor nuevo…** lo crea ahí mismo.

**Descartar un proveedor**: en su ficha, **Descartar**. No aparece más en el presupuesto ni en las listas; queda abajo en
"Descartados" para volver a usarlo o borrarlo del todo.

**Cargar los precios de un proveedor de una vez**: abrí el proveedor. Abajo de sus datos está **la lista de todos los
materiales de la obra** con su precio ahí (efectivo y tarjeta). De fábrica ves solo lo que tiene precio ahí; tildá "Ver también lo que no tiene precio" para
cargar lo que te pasó en su lista. Un precio absurdo (mil millones o más) sale marcado con ⚠ para revisar.

**Agregar un material**: en "Materiales que agregás vos", **+ Agregar material** (arranca abierto): nombre,
descripción, cantidad a mano o estimada, unidad y precio en cada proveedor. Entra al Presupuesto.

**Revestimiento**: cargá el **ancho total** de la tira y el **encastre** (lo que monta sobre la de al lado), como dice el
catálogo: el ancho útil sale solo (ej. 1000 − 50 = 950 mm). También: dónde va la tira angosta (derecha, izquierda o
repartida) y el **costado mínimo** al lado de una abertura (con menos, la tira se parte y el costado es un relleno).

**Pedirlo con las aberturas ya cortadas** (en cada revestimiento, paso 5): tildado, se pide cortado (el proveedor saca los huecos);
sin tildar, entero y los huecos se cortan en obra. Debajo dice cuánto te ahorrás descontándolas, en m² y en plata:
es lo que arriesgás si un hueco viene mal cortado.

**Cortes de hierro**: el ancho del disco, desde qué largo un sobrante se guarda y si los empalmes van con la unión sobre
un apoyo (en "Qué perfil va en cada parte").

**Accesorios y consumibles**: cada uno es **"Estimada sola"** (se calcula con los kilos de hierro, su superficie o los
m² de paneles por un coeficiente que podés cambiar) o **"A mano"**. Vienen: electrodos, tornillería, sellador y antióxido.

✔ Chequeá: abrí un proveedor, cargá un precio en su lista: el encabezado pasa de "2 de 30 precios" a "3 de 30" y el
material muestra ese precio.
✔ Chequeá: en cada consumible estimado aparece "≈ N unidades (medida x coeficiente)". Si cambiás el coeficiente,
cambia la cantidad y el presupuesto.

---

## 6. Presupuesto

- **Resumen del total** (v1.100): cuatro cuadros que no se confunden. **Obra completa** (materiales + mano de obra y
  cierre), **Ya pagado** (compras y pagos a contratistas), **Falta** (los materiales que falta comprar o pagar + la mano de
  obra que falta pagar) y **Sin precio** (cuántos materiales no están en ningún número: el total y lo que falta son más).
  Abajo, lo que quedó **a futuro**. La pestaña dice "falta $ …" cuando ya pagaste algo; dejando el mouse encima, todo.
- Arriba, el **total**. Debajo, **"Mano de obra, imprevistos, ganancia e IVA"**: con algo cargado, arriba pasa a decir
  **PRECIO DE LA OBRA** y abajo ves la cuenta (materiales + mano de obra = costo directo; + imprevistos; + ganancia;
  + IVA).
- **Mano de obra por segmento** (en el mismo bloque): pilotines, estructura, revestimiento, tabiques, tapial, pozo
  séptico, electricista, plomero (y los que agregues). Elegís cómo cobra cada uno (monto, por m², por metro de tabique,
  por pilotín, por kg…) y te muestra cuánto da.
- **Lo que no tiene precio**: arriba del Presupuesto, "⚠ N materiales sin precio". Tocalo y tocá un material: te lleva a su ficha en Materiales, abierta, para cargarle el precio.
- **Precios de ejemplo**: si la ficha de un proveedor dice "⚠ N precios de ejemplo", son números que puso la app (no los de ese proveedor): cargá los de verdad o tocá "Borrar los de ejemplo".
- **Precio por kilo**: si el corralón te cotiza el hierro en $/kg, cargalo en la columna "o $/kg" (en el proveedor o en el perfil): la barra sale de su peso. En la ficha del proveedor podés poner el mismo $/kg a todos sus hierros de una vez.
- **Precios viejos**: cada proveedor dice de qué fecha son sus precios; pasados 30 días el Presupuesto avisa. Si le preguntaste y no cambiaron, tocá "Siguen iguales hoy" en su ficha.
- **Lista de compras** (en Obra; desde acá, el botón **🛒 Lista de compras (en Obra)**): cada material por proveedor y por parte. Poné cuánto retiraste y
  tocá **Retirado** (queda como deuda) o **Pagado** (se anota solo en Compras hechas); **↶ Deshacer** borra la última marca si te equivocaste; **Pagar lo retirado** salda la
  deuda. En **Se lo compro a…** cambiás el proveedor de ese renglón, o "a nadie" si lo conseguís vos.
- Sub-pestañas: **Lista de materiales** (para pedir), **Por proveedor**, **Cortes** (la hoja de corte: Barra 2.3 = grupo 2,
  barra 3; cada pieza con su letra, 2.3b, igual que en el 3D y en los planos; ⛓ = tramo de un empalme),
  **Precios y detalle** (ahí también el total con cada proveedor).
- **Comparar revestimientos** (abajo): la obra con cada panel en las 4 paredes y la diferencia; "Usar en las 4 paredes".

✔ Chequeá: con mano de obra por m², 5 % de imprevistos, 15 % de ganancia e IVA 10,5 %, el precio de la obra es mayor
que los materiales y la pestaña "Presupuesto" muestra ese precio.

---

## 6b. Instalaciones

- Elegí el sistema arriba (**Eléctrica, Agua, Desagües, Gas**).
- **+ Punto**: elegí qué es (toma, canilla, garrafa…). En su ficha: la pared, la distancia desde la esquina izquierda
  (mirando la pared desde afuera), la altura y, si va en el medio del techo, cuánto hacia adentro.
- **+ Tramo**: de qué punto a qué punto, con qué caño o canalización (y el cable en la eléctrica), a qué altura corre por
  afuera y el largo extra si sigue afuera de la casa. Dice el largo y las curvas.
- Abajo, la **lista de materiales** con su precio (cargá los tuyos): su total va al presupuesto.
- **Equipos** (más abajo): **+ Aire** (frigorías, m² del ambiente, pared y altura), **+ Salamandra** (dónde va, caño y
  por dónde sale) y **Va con energía solar** (consumo por mes, paneles y termotanque solar).

✔ Chequeá:
- Un tablero en el frente y una toma en el lateral: el tramo dobla 1 esquina y la lista trae caños, cuplas, curvas,
  grampas, conectores, las cajas y el cable.
- En el 3D se ve el caño por afuera; en **Capas → Instalaciones** se apaga. En **Planos**, cada instalación tiene su
  casilla; al imprimir, una hoja por sistema.
- Un aire de 2.250 frigorías para 20 m² dice **"⚠ No alcanza"** y sugiere uno de 3.000.
- Con 300 kWh por mes salen 7 paneles; con un termotanque solar de 200 l, aviso de apoyarlo sobre las vigas.

---

## 7. Obra (seguimiento)

- **Armado** (ya construyendo): la lista de fierros por pared o zona y por tipo. Tildá **Puesta** cuando la pieza está
  soldada y **Medida ✓** cuando la mediste. Si no coincide, cargá la **medida real**: la pieza queda de esa medida en el
  3D, los planos y los cortes (**↶ la del plano** la vuelve atrás). **✓ Todo puesto** marca un tipo o una pared entera.
  En el 3D, tocando una pieza también se marca, y con **🏗 Avance** se ve en verde lo puesto.

- **Partes de la obra**: cada parte (Pilotines y zapatas, Paredes, Techo, el pozo…) con su casilla **Terminada**: lo
  que lleva ya no falta comprar.
- **Comparar presupuestos en una parte** (ej. el Tapial): **+ Material para Tapial** (Ladrillo hueco 8, 300 u) y en su
  ficha el precio de cada corralón: entra al presupuesto y a la lista de compras, comprando donde conviene. **+
  Presupuesto de mano de obra**: quién y cuánto te cobra en total (uno por albañil); el más barato sale marcado.
  **Elegir** pasa ese monto a la mano de obra del Presupuesto y crea el trabajo en el seguimiento con su nombre.
  **📋 Copiar pedido para cotizar** copia la lista de esa parte (sin precios) para pegarla en WhatsApp y pedirle precio
  a cada corralón. En **Mano de obra** ves el trabajo de esa parte (quién, % hecho,
  pagado); con la parte terminada, **Marcar el trabajo terminado** lo pone al 100 %. El trabajo se une desde la parte
  ("Unir un trabajo") o desde el seguimiento ("Parte de la obra").
- **Compras hechas**: **+ Compra** (fecha y proveedor) y en cada renglón el material de la lista (ej. Cemento · 12
  bolsas · $ 150.000 · para Pilotines) u "Otro, escrito a mano" para lo que no está en la lista (ladrillos, mallas,
  viguetas Plasticor, un flete), con cantidad y unidad (v1.183: quedan anotadas; descuenta solo la plata). Queda pagada; si dejaste seña, destildá "Pagada
  entera" y poné cuánto falta. El Presupuesto muestra **ya gastado** y **falta comprar**, y la lista de materiales lo
  comprado de cada uno ("Copiar lo que falta" para el próximo pedido).
  **Filtrar** (v1.147): arriba de la lista, "Para qué" (Todo / Estructura / Pozo séptico / Pilotines…) con lo gastado en
  cada parte, y "Dónde" (el corralón). Con una parte elegida, "+ Compra para …" ya la crea con esa parte. Ej. lo del
  pozero: elegí "Pozo séptico" (o escribilo en el "Para qué" de la primera compra), poné el otro corralón y listo.
- **Contratistas** (abajo del seguimiento): **+ Contratista** (nombre, oficio, teléfono). En cada trabajo elegís su
  contratista; cada uno agrupa sus trabajos con lo contratado, lo pagado y lo que falta. **Marcar pagado todo** carga lo
  que falta como un pago de hoy.
- **Armar desde el presupuesto**: crea un rubro por proveedor (o "Materiales") y uno por cada segmento de mano de obra.
- **+ Rubro a mano**: electricista, plomero, flete…
- En cada rubro: **Avance** (cuánto está hecho, en %), quién lo hace, monto contratado, fechas y **+ Pago** (fecha,
  monto, medio, nota). La etapa sale sola: **Presupuestado → En proceso → Finalizado, falta pagar → Finalizado y
  pagado** (o **Pagado sin finalizar**).
- **Pagar en cuotas**: cantidad, cada cuota, mes de la primera y los meses dobles (de fábrica junio y diciembre).
- **Por proveedor o contratista** (abajo): el total de cada uno, lo pagado y lo que falta.
- **Terreno, créditos y acreedores**: **+ Compra en cuotas (terreno)** (en dólares) o **+ Crédito**, con anticipo y
  cuotas. **+ Acreedor**: después, en el pago que hizo otro, elegís **"Lo pagó…"** y queda lo que le debés. Lo que le
  devolvés va en **+ Devolución**.

✔ Chequeá:
- Un rubro con 40 % de avance y un pago parcial dice "En proceso · 40 % hecho · N % pagado".
- El terreno con anticipo USD 5.000 y 12 cuotas de USD 400: total USD 10.600 (junio y diciembre se pagan doble).
- Si el anticipo lo pagó un acreedor, su ficha dice "le debés USD 5.000". Los dólares no se mezclan con los pesos.

---

## 8. Planos e Imprimir / Exportar

- En **Imprimir / Exportar → Datos**: "Lista de compras por proveedor y compras hechas" (en el PDF y en la hoja *Compras* del Excel). Con "solo lo que falta comprar" sale la lista para llevar al corralón, con una casilla para tildar a mano.

- **Planos**: cada pared y planta acotadas. Abajo de cada pared, la tabla de **tiras de panel** (ancho, qué pedir y qué
  cortar) y en el dibujo las juntas punteadas. Con **"Paredes para el proveedor de paneles"** quedan solo el contorno y las
  aberturas con sus cotas (sin la estructura). Al imprimir, el atajo **Para quien cotiza paneles** hace lo mismo.
- **Imprimir / Exportar**: elegís qué sale (PDF o Excel). Atajos: **Solo planos**, **Por partes** (cada piso desde
  arriba y el adentro desde cada lado, sin esa pared).

- Las **plantas** muestran pilotines y zapatas (punteados), tabiques con su puerta, mesadas y muebles.
- En el plano de una pared sale también el **borde del entrepiso** que apoya sobre ella (con su altura acotada).
- **Plano de cada panel** (debajo de la tabla de tiras): un dibujo por pedazo a pedir, con ancho, largo, recortes
  (rayados) y en verde el costado que **superpone** (se elige en Materiales → el revestimiento → paso 5, "Se coloca").
- Si una ventana o puerta deja menos de 30 cm de tira al costado, esa tira va en dos pedazos (abajo y arriba) y el
  costado se completa con un **relleno** de un retazo (la lista de rellenos está debajo de los planos).
- **Seguimiento de la obra** (en Datos): lo contratado, lo pagado y lo que falta, con los pagos de cada rubro.

✔ Chequeá: el PDF con "Por partes" trae la hoja "Vistas por partes"; si cargaste mano de obra, sale **Precio de la obra**;
con pagos cargados, sale **Seguimiento de la obra** (y en el Excel, la hoja "Seguimiento").

---

## Lo que todavía no hace (para no buscarlo)

- Subir o bajar la escalera caminando; salir al terreno.
- Abrir las puertas de los muebles (heladera, placard).
- Mover mesadas y tabiques desde el 3D (se editan en su ficha).
- Precios con fecha de actualización.
