// ==========================================================
// PRESUPUESTO
// ----------------------------------------------------------
// Convierte la estructura (piezas y superficies) en cantidades a
// comprar, usando el catálogo (largo comercial y precio de cada insumo).
//
// El catálogo tiene dos partes:
//   - Insumos FIJOS (perfiles, OSB, pilotines): IDs fijos porque el
//     cálculo sabe qué pieza va con cada uno.
//   - TIPOS DE PANEL (categoria 'panel'): lista libre; cada pared y el
//     techo eligen uno. Se pueden agregar o quitar.
// ==========================================================

import { panosDeLaPared, panosDelTecho } from './tramosPanel.js'; // v1.96
import { armarListaDePerfiles, resolverCatalogo, nombrePerfil, kgPorMetro, BARRAS_POR_PIEZA, cDelCajon } from './perfiles.js';
import { conProveedores, aplicarProveedor, renglonesDeFlete } from './proveedores.js';
import { compartirCortes } from './cortesCompartidos.js';
import { optimizarCortes } from './optimizadorCortes.js';
import { apoyosDePieza } from './empalmes.js';
import { listarPiezas } from './estructura.js';
import { textoPilotin } from './ejes.js';
import { INSUMO, PLACA_OSB, DESPERDICIO_PLACAS, LADOS } from './constantes.js';
import { cuentaRevestimiento, REVESTIMIENTO_POR_DEFECTO, unidadDeCompra } from './revestimientos.js';
import { medidasParaConsumibles, cantidadDeConsumible } from './consumibles.js';
import { despiecesDeLaObra } from './despieceOsb.js';
import { tablasDeMadera } from './maderaComercial.js';
import { unionesConMaterial } from './armado.js'; // v1.86

/** Insumos fijos. El perfil y el precio se editan desde la pantalla. */
export const CATALOGO_FIJO = [
  { id: INSUMO.COLUMNA, categoria: 'perfil', nombre: 'Columnas', perfil: 'Caño estructural 100x100x1.6', unidad: 'barra', largoBarra: 6, precio: 38000 },
  // v1.22: las columnas de esquina son de dos paredes: renglón propio (arranca igual que Columnas).
  { id: INSUMO.COLUMNA_ESQUINA, categoria: 'perfil', nombre: 'Columnas de esquina', perfil: 'Caño estructural 100x100x1.6', unidad: 'barra', largoBarra: 6, precio: 38000 },
  // v1.28: las columnas que sostienen el entrepiso (borde libre y fila del medio), con su perfil.
  { id: INSUMO.COLUMNA_ENTREPISO, categoria: 'perfil', nombre: 'Columnas del entrepiso', perfil: 'Caño estructural 100x100x1.6', unidad: 'barra', largoBarra: 6, precio: 38000 },
  // v1.17: montantes (verticales livianos entre columnas) y montantes de dintel / de antepecho.
  { id: INSUMO.MONTANTE, categoria: 'perfil', nombre: 'Montantes', perfil: 'Caño estructural 50x50x1.6', unidad: 'barra', largoBarra: 6, precio: 18000 },
  // v1.14.1: dintel, jambas y alféizar de las aberturas en su propio renglón (antes iban con las columnas).
  // Arranca con el mismo perfil que las columnas; el herrero pone el que use.
  { id: INSUMO.MARCO_ABERTURA, categoria: 'perfil', nombre: 'Marcos de aberturas', perfil: 'Caño estructural 100x100x1.6', unidad: 'barra', largoBarra: 6, precio: 38000 },
  { id: INSUMO.MARCO, categoria: 'perfil', nombre: 'Soleras', perfil: 'Perfil C 120x50x2.0', unidad: 'barra', largoBarra: 6, precio: 35000 },
  // v1.28: el borde de los pisos con perfil propio (antes iba con las soleras).
  { id: INSUMO.BORDE_PISO, categoria: 'perfil', nombre: 'Bordes de piso', perfil: 'Perfil C 120x50x2.0', unidad: 'barra', largoBarra: 6, precio: 35000 },
  // v1.14: borde libre del entrepiso. Arranca igual que los marcos; el perfil lo elige el herrero.
  { id: INSUMO.VIGA_CIERRE, categoria: 'perfil', nombre: 'Vigas del entrepiso (cierre y apoyo)', perfil: 'Perfil C 120x50x2.0', unidad: 'barra', largoBarra: 6, precio: 35000 },
  { id: INSUMO.PISO, categoria: 'perfil', nombre: 'Estructura de piso', perfil: 'Perfil C 100x45x2.0', unidad: 'barra', largoBarra: 6, precio: 26000 },
  { id: INSUMO.TRANSVERSAL_PISO, categoria: 'perfil', nombre: 'Transversales de piso', perfil: 'Perfil C 80x40x1.6', unidad: 'barra', largoBarra: 6, precio: 22000 },
  { id: INSUMO.PISO_2, categoria: 'perfil', nombre: 'Estructura de piso 2', perfil: 'Perfil C 100x45x2.0', unidad: 'barra', largoBarra: 6, precio: 26000 },
  { id: INSUMO.TRANSVERSAL_PISO_2, categoria: 'perfil', nombre: 'Transversales de piso 2', perfil: 'Perfil C 80x40x1.6', unidad: 'barra', largoBarra: 6, precio: 22000 },
  { id: INSUMO.CORREA, categoria: 'perfil', nombre: 'Horizontales de pared', perfil: 'Perfil C 80x40x1.6', unidad: 'barra', largoBarra: 6, precio: 22000 },
  { id: INSUMO.VIGA_TECHO, categoria: 'perfil', nombre: 'Vigas de techo', perfil: 'Perfil C 120x50x2.0', unidad: 'barra', largoBarra: 6, precio: 35000 },
  { id: INSUMO.CORREA_TECHO, categoria: 'perfil', nombre: 'Correas de techo', perfil: 'Perfil C 80x40x1.6', unidad: 'barra', largoBarra: 6, precio: 22000 },
  // v1.28: marco perimetral del techo (si se elige "Marco perimetral").
  { id: INSUMO.BORDE_TECHO, categoria: 'perfil', nombre: 'Bordes de techo', perfil: 'Perfil C 120x50x2.0', unidad: 'barra', largoBarra: 6, precio: 35000 },
  { id: INSUMO.OSB, categoria: 'placa', nombre: 'Placas OSB', perfil: 'OSB 18 mm 2.44x1.22', unidad: 'placa', largoBarra: null, precio: 28000 },
  { id: INSUMO.PILOTIN, categoria: 'unidad', nombre: 'Pilotines', perfil: 'Pilotín de hormigón', unidad: 'u', largoBarra: null, precio: 15000 },
  // v1.35: zapatas de los pilotines (solo si se tilda "Pilotines con zapata"). Precios de ejemplo: cargá los tuyos.
  { id: INSUMO.HORMIGON_ZAPATA, categoria: 'unidad', nombre: 'Hormigón de zapatas', perfil: 'Hormigón H-21', unidad: 'm³', largoBarra: null, precio: 180000 },
  { id: INSUMO.EXCAVACION, categoria: 'unidad', nombre: 'Excavación de zapatas', perfil: 'Pozos a mano o con máquina', unidad: 'm³', largoBarra: null, precio: 30000 },
  // Escalera
  { id: INSUMO.ZANCA, categoria: 'perfil', nombre: 'Zanca y marco de descanso', perfil: 'Caño estructural 120x60x2.0', unidad: 'barra', largoBarra: 6, precio: 42000 },
  { id: INSUMO.APOYO_ESCALON, categoria: 'perfil', nombre: 'Apoyos de escalón', perfil: 'Ángulo 1 1/2" x 3/16"', unidad: 'barra', largoBarra: 6, precio: 18000 },
  { id: INSUMO.COLUMNA_ESCALERA, categoria: 'perfil', nombre: 'Columnas de escalera', perfil: 'Caño estructural 80x80x2.0', unidad: 'barra', largoBarra: 6, precio: 30000 },
  { id: INSUMO.ESCALON, categoria: 'unidad', nombre: 'Escalones de madera', perfil: 'Tablón 2" (ancho x huella)', unidad: 'u', largoBarra: null, precio: 20000 },
  { id: INSUMO.PISO_DESCANSO, categoria: 'placa', nombre: 'Piso del descanso', perfil: 'Madera 2"', unidad: 'm²', largoBarra: null, precio: 60000 },
  // Riostras (cruces de San Andrés): escalera y grada
  { id: INSUMO.RIOSTRA, categoria: 'perfil', nombre: 'Riostras en cruz', perfil: 'Ángulo 1 1/4" x 1/8"', unidad: 'barra', largoBarra: 6, precio: 12000 },
  // v1.103: jabalcones (diagonales cortas de columna a piso o viga); en un proyecto de antes copian el perfil de las columnas.
  { id: INSUMO.JABALCON, categoria: 'perfil', nombre: 'Jabalcones y diagonales', perfil: 'Caño estructural 100x100x1.6', unidad: 'barra', largoBarra: 6, precio: 38000 },
  // Grada
  { id: INSUMO.GRADA_ZANCA, categoria: 'perfil', nombre: 'Zancas de grada', perfil: 'Caño estructural 100x50x2.0', unidad: 'barra', largoBarra: 6, precio: 34000 },
  { id: INSUMO.GRADA_PARANTE, categoria: 'perfil', nombre: 'Parantes de grada', perfil: 'Caño estructural 60x60x2.0', unidad: 'barra', largoBarra: 6, precio: 25000 },
  { id: INSUMO.GRADA_APOYO, categoria: 'perfil', nombre: 'Apoyos de fila', perfil: 'Caño estructural 60x40x1.6', unidad: 'barra', largoBarra: 6, precio: 19000 },
  { id: INSUMO.GRADA_VIGA, categoria: 'perfil', nombre: 'Vigas longitudinales', perfil: 'Caño estructural 80x40x2.0', unidad: 'barra', largoBarra: 6, precio: 27000 },
  { id: INSUMO.GRADA_ASIENTO, categoria: 'metro', nombre: 'Tablón de asiento', perfil: 'Madera 2" x 12"', unidad: 'm', largoBarra: null, precio: 9000 },
  { id: INSUMO.GRADA_PIE, categoria: 'metro', nombre: 'Tablón de pie', perfil: 'Madera 2" x 12"', unidad: 'm', largoBarra: null, precio: 9000 },
  // Montaje industrial
  { id: INSUMO.MONTAJE_PATA, categoria: 'perfil', nombre: 'Patas y cunas', perfil: 'Caño estructural 50x50x2.0', unidad: 'barra', largoBarra: 6, precio: 21000 },
  { id: INSUMO.MONTAJE_MARCO, categoria: 'perfil', nombre: 'Marcos y travesaños', perfil: 'Caño estructural 40x40x1.6', unidad: 'barra', largoBarra: 6, precio: 15000 },
  { id: INSUMO.MONTAJE_CHAPA_TANQUE, categoria: 'unidad', nombre: 'Chapa para tanques', perfil: 'Chapa lisa 3 mm 2.44 x 1.22', unidad: 'chapas', largoBarra: null, precio: 95000 },
  { id: INSUMO.MONTAJE_CHAPA_MESA, categoria: 'unidad', nombre: 'Chapa para tapas de mesa', perfil: 'Chapa lisa 2 mm 2.44 x 1.22', unidad: 'chapas', largoBarra: null, precio: 65000 },
  { id: INSUMO.MONTAJE_MADERA, categoria: 'placa', nombre: 'Tapas de madera', perfil: 'Fenólico 18 mm', unidad: 'm²', largoBarra: null, precio: 25000 },
  { id: INSUMO.MONTAJE_SOLDADURA, categoria: 'metro', nombre: 'Soldadura de chapa', perfil: 'Cordón continuo', unidad: 'm', largoBarra: null, precio: 2500 },
  { id: INSUMO.GRADA_UNION, categoria: 'perfil', nombre: 'Uniones de parantes', perfil: 'Caño estructural 40x40x1.6', unidad: 'barra', largoBarra: 6, precio: 15000 },
  { id: INSUMO.GRADA_RESPALDO, categoria: 'metro', nombre: 'Tablón de respaldo', perfil: 'Madera 1" x 6"', unidad: 'm', largoBarra: null, precio: 5000 },
  { id: INSUMO.GRADA_BULON, categoria: 'unidad', nombre: 'Bulones de unión de módulos', perfil: 'Bulón 3/8" x 2 1/2" c/tuerca y arandela', unidad: 'u', largoBarra: null, precio: 900 },
  { id: INSUMO.GRADA_TORNILLO, categoria: 'unidad', nombre: 'Tornillos de tablones', perfil: 'Bulón carrocero 5/16" x 3"', unidad: 'u', largoBarra: null, precio: 600 },
  { id: INSUMO.GRADA_TABLON, categoria: 'metro', nombre: 'Tablones de grada', perfil: 'Madera 2" x 10"', unidad: 'm', largoBarra: null, precio: 8000 },
  // v1.38: mesadas al final, así los perfiles de fábrica conservan su número (renglones solo si la obra tiene alguna).
  { id: INSUMO.ESTRUCTURA_MESADA, categoria: 'perfil', nombre: 'Estructura de mesadas', perfil: 'Caño estructural 40x40x1.6', unidad: 'barra', largoBarra: 6, precio: 15000 },
  { id: INSUMO.TAPA_MESADA, categoria: 'placa', nombre: 'Tapas de mesada', perfil: 'Granito 2 cm', unidad: 'm²', largoBarra: null, precio: 150000 },
  { id: INSUMO.ESTANTE_MESADA, categoria: 'placa', nombre: 'Estantes bajo mesada', perfil: 'Melamina 18 mm', unidad: 'm²', largoBarra: null, precio: 30000 },
  // v1.40: bachas de cocina (renglones solo si hay).
  { id: INSUMO.BACHA_SIMPLE, categoria: 'unidad', nombre: 'Bachas simples', perfil: 'Bacha de acero inoxidable 52 x 37 cm', unidad: 'u', largoBarra: null, precio: 60000 },
  // v1.41: tabiques (renglones solo si hay).
  { id: INSUMO.ESTRUCTURA_TABIQUE, categoria: 'perfil', nombre: 'Estructura de tabiques', perfil: 'Montante PGC 70 x 0.9', unidad: 'barra', largoBarra: 2.6, precio: 9000 },
  { id: INSUMO.PUERTA_PLACA, categoria: 'unidad', nombre: 'Puertas de abrir', perfil: 'Puerta placa con marco', unidad: 'u', largoBarra: null, precio: 120000 },
  { id: INSUMO.PUERTA_GRANERO, categoria: 'unidad', nombre: 'Puertas granero', perfil: 'Puerta corrediza tipo granero con riel', unidad: 'u', largoBarra: null, precio: 220000 },
  // v1.42.1: pisos de madera (renglones solo si hay).
  { id: INSUMO.TIRANTE_MADERA, categoria: 'metro', nombre: 'Tirantes de madera (planta baja)', perfil: 'Tirante de pino 2" x 6"', unidad: 'm', largoBarra: null, precio: 6000 },
  { id: INSUMO.TIRANTE_MADERA_2, categoria: 'metro', nombre: 'Tirantes de madera (entrepiso)', perfil: 'Tirante de pino 2" x 5"', unidad: 'm', largoBarra: null, precio: 5000 },
  { id: INSUMO.MACHIMBRE, categoria: 'placa', nombre: 'Machimbre', perfil: 'Machimbre de pino 1/2"', unidad: 'm²', largoBarra: null, precio: 18000 },
  // v1.127 (Leandro: "las placas van a ser de fenólico, el mm lo elijo desde la app"): el espesor se elige en cada piso.
  { id: INSUMO.FENOLICO_PISO, categoria: 'placa', nombre: 'Placas fenólicas del piso', perfil: 'Fenólico 18 mm 2.44x1.22', unidad: 'placa', largoBarra: null, precio: 45000 },
  { id: INSUMO.FENOLICO_PISO_2, categoria: 'placa', nombre: 'Placas fenólicas del entrepiso', perfil: 'Fenólico 18 mm 2.44x1.22', unidad: 'placa', largoBarra: null, precio: 45000 },
  // v1.43.1: borde del entrepiso aparte del de planta baja (al final: no cambia la numeración de los perfiles).
  { id: INSUMO.BORDE_PISO_2, categoria: 'perfil', nombre: 'Bordes de piso 2', perfil: 'Perfil C 120x50x2.0', unidad: 'barra', largoBarra: 6, precio: 35000 },
  { id: INSUMO.BACHA_DOBLE, categoria: 'unidad', nombre: 'Bachas dobles', perfil: 'Bacha doble de acero inoxidable 76 x 37 cm', unidad: 'u', largoBarra: null, precio: 110000 },
  // v1.56: obra civil (solo aparecen si la obra los usa). Precios de ejemplo: cargá los tuyos.
  { id: INSUMO.CEMENTO, categoria: 'unidad', nombre: 'Cemento', perfil: 'Cemento portland bolsa 50 kg', unidad: 'bolsas', largoBarra: null, precio: 12000 },
  { id: INSUMO.ARENA, categoria: 'unidad', nombre: 'Arena', perfil: 'Arena gruesa', unidad: 'm³', largoBarra: null, precio: 45000 },
  { id: INSUMO.PIEDRA, categoria: 'unidad', nombre: 'Piedra', perfil: 'Piedra partida 6-20', unidad: 'm³', largoBarra: null, precio: 65000 },
  { id: INSUMO.HIERRO_8, categoria: 'unidad', nombre: 'Hierro ø8', perfil: 'Varilla aletada ø8 x 12 m', unidad: 'varillas', largoBarra: null, precio: 9000 },
  { id: INSUMO.HIERRO_6, categoria: 'unidad', nombre: 'Hierro ø6', perfil: 'Varilla aletada ø6 x 12 m', unidad: 'varillas', largoBarra: null, precio: 5500 },
  { id: INSUMO.HIERRO_42, categoria: 'unidad', nombre: 'Hierro ø4,2 (estribos)', perfil: 'Varilla ø4,2 x 12 m', unidad: 'varillas', largoBarra: null, precio: 3000 },
  { id: INSUMO.LADRILLO_HUECO, categoria: 'unidad', nombre: 'Ladrillo hueco', perfil: 'Ladrillo hueco 12x18x33', unidad: 'u', largoBarra: null, precio: 650 },
  { id: INSUMO.LADRILLO_COMUN, categoria: 'unidad', nombre: 'Ladrillo común', perfil: 'Ladrillo común 25x12x5,5', unidad: 'u', largoBarra: null, precio: 180 },
  { id: INSUMO.EXCAVACION_OBRA, categoria: 'unidad', nombre: 'Excavación (obra civil)', perfil: 'Pozos y zanjas a mano o con máquina', unidad: 'm³', largoBarra: null, precio: 30000 },
  { id: INSUMO.KIT_PILAR, categoria: 'unidad', nombre: 'Accesorios del pilar de luz', perfil: 'Caja de medidor, caño, jabalina y tablero de pilar', unidad: 'u', largoBarra: null, precio: 120000 },
  // v1.76: Durlock de los tabiques (al final: no cambia la numeración de los perfiles). Precios de ejemplo.
  { id: INSUMO.SOLERA_TABIQUE, categoria: 'perfil', nombre: 'Soleras de tabiques', perfil: 'Solera PGU 70 x 0.9', unidad: 'barra', largoBarra: 2.6, precio: 8000 },
  { id: INSUMO.TORNILLO_T1, categoria: 'unidad', nombre: 'Tornillos T1 (perfil con perfil)', perfil: 'Tornillo T1 punta aguja', unidad: 'u', largoBarra: null, precio: 20 },
  { id: INSUMO.TORNILLO_T2, categoria: 'unidad', nombre: 'Tornillos T2 (placa con perfil)', perfil: 'Tornillo T2 punta aguja', unidad: 'u', largoBarra: null, precio: 15 },
  { id: INSUMO.CINTA_JUNTAS, categoria: 'unidad', nombre: 'Cinta para juntas', perfil: 'Cinta de papel microperforada', unidad: 'm', largoBarra: null, precio: 40 },
  { id: INSUMO.MASILLA_JUNTAS, categoria: 'unidad', nombre: 'Masilla para juntas', perfil: 'Masilla lista para usar', unidad: 'kg', largoBarra: null, precio: 2500 },
  // v1.80: tapial (ladrillos a elegir y encofrado fenólico) y portón corredizo (al final: no cambia la numeración).
  { id: INSUMO.LADRILLO_HUECO_8, categoria: 'unidad', nombre: 'Ladrillo hueco 8', perfil: 'Ladrillo hueco 8x18x33', unidad: 'u', largoBarra: null, precio: 550 },
  { id: INSUMO.LADRILLO_HUECO_18, categoria: 'unidad', nombre: 'Ladrillo hueco 18', perfil: 'Ladrillo hueco 18x18x33', unidad: 'u', largoBarra: null, precio: 900 },
  { id: INSUMO.BLOQUE_HORMIGON, categoria: 'unidad', nombre: 'Bloque de hormigón', perfil: 'Bloque de hormigón 19x19x39', unidad: 'u', largoBarra: null, precio: 1100 },
  { id: INSUMO.FENOLICO, categoria: 'unidad', nombre: 'Placas fenólicas (encofrado)', perfil: 'Placa fenólica 18 mm 1,22 x 2,44 m', unidad: 'placa', largoBarra: null, precio: 45000 },
  { id: INSUMO.TIRANTE_ENCOFRADO, categoria: 'unidad', nombre: 'Tirantes de encofrado', perfil: 'Tirante de pino 2" x 3"', unidad: 'm', largoBarra: null, precio: 2500 },
  { id: INSUMO.PORTON_BASTIDOR, categoria: 'perfil', nombre: 'Bastidor del portón', perfil: 'Caño estructural 40x40x1.6', unidad: 'barra', largoBarra: 6, precio: 15000 },
  { id: INSUMO.PORTON_CHAPA, categoria: 'unidad', nombre: 'Chapa del portón', perfil: 'Chapa lisa o trapezoidal (hoja del portón)', unidad: 'm²', largoBarra: null, precio: 18000 },
  { id: INSUMO.PORTON_MALLA, categoria: 'unidad', nombre: 'Metal desplegado del portón', perfil: 'Metal desplegado o malla (hoja del portón)', unidad: 'm²', largoBarra: null, precio: 14000 },
  { id: INSUMO.PORTON_RIEL, categoria: 'unidad', nombre: 'Riel del portón', perfil: 'Riel de portón corredizo (ángulo invertido)', unidad: 'm', largoBarra: null, precio: 8000 },
  { id: INSUMO.PORTON_KIT, categoria: 'unidad', nombre: 'Herrajes del portón corredizo', perfil: '2 ruedas, guía superior con rodillos, topes y cerradura', unidad: 'u', largoBarra: null, precio: 90000 },
  // v1.86: las uniones de los cruces que Leandro elige con cubrejunta o chapa (una por cruce).
  { id: INSUMO.CUBREJUNTA, categoria: 'unidad', nombre: 'Cubrejuntas', perfil: 'Planchuela para unir en un cruce', unidad: 'u', largoBarra: null, precio: 3000 },
  { id: INSUMO.CHAPA_UNION, categoria: 'unidad', nombre: 'Chapas de unión', perfil: 'Chapa (cartela) para unir en un cruce', unidad: 'u', largoBarra: null, precio: 6000 },
];

/** Renglones que solo se usan en un proyecto de grada. */
export const INSUMOS_GRADA = [
  INSUMO.GRADA_ZANCA, INSUMO.GRADA_PARANTE, INSUMO.GRADA_APOYO, INSUMO.GRADA_VIGA, INSUMO.GRADA_ASIENTO, INSUMO.GRADA_PIE,
  INSUMO.GRADA_TABLON, INSUMO.GRADA_UNION, INSUMO.GRADA_RESPALDO, INSUMO.GRADA_BULON, INSUMO.GRADA_TORNILLO,
];

/** Renglones que solo se usan en un proyecto de montaje. */
export const INSUMOS_MONTAJE = [
  INSUMO.MONTAJE_PATA, INSUMO.MONTAJE_MARCO, INSUMO.MONTAJE_CHAPA_TANQUE, INSUMO.MONTAJE_CHAPA_MESA,
  INSUMO.MONTAJE_MADERA, INSUMO.MONTAJE_SOLDADURA,
];

/** Tipos de panel iniciales: uno para paredes y otro para el techo. */
export const TIPOS_PANEL_INICIALES = [
  // color = cara exterior; colorInterior = cara de adentro (los paneles PUR suelen ser blancos por dentro).
  // v1.15: cada tipo dice cómo se vende (a medida / estándar) y dónde va (ver motor/revestimientos.js).
  { id: 'panelMuros', categoria: 'panel', nombre: 'Panel de pared', perfil: 'Panel PUR 50 mm', unidad: 'm²', largoBarra: null, precio: 35000, color: '#10b981', colorInterior: '#e5e7eb', ...REVESTIMIENTO_POR_DEFECTO },
  { id: 'panelTecho', categoria: 'panel', nombre: 'Panel de techo', perfil: 'Panel PUR techo 50 mm', unidad: 'm²', largoBarra: null, precio: 38000, color: '#14b8a6', colorInterior: '#e5e7eb', ...REVESTIMIENTO_POR_DEFECTO },
];

/**
 * Accesorios (v1.29): lo que no sale de la estructura y se compra igual (tornillería, electrodos,
 * selladores…). La cantidad la carga el herrero; el precio, por proveedor como todo. Se pueden agregar más.
 *   { id, categoria: 'accesorio', nombre, perfil (descripción), unidad, cantidad, precios }
 */
export const ACCESORIOS_INICIALES = [
  // v1.48: estimados de fábrica (modo 'estimado': cantidad = medida de la obra x coeficiente, ver consumibles.js).
  { id: 'acc-tornilleria', categoria: 'accesorio', nombre: 'Tornillería', perfil: 'Autoperforantes / bulones', unidad: 'caja', cantidad: 0, largoBarra: null, precio: 0, precios: {}, modo: 'estimado', base: 'tornillosChapa', coeficiente: 0.01 }, // v1.186.2: contados por fila
  { id: 'acc-electrodos', categoria: 'accesorio', nombre: 'Electrodos', perfil: 'Electrodos 2.5 mm', unidad: 'kg', cantidad: 0, largoBarra: null, precio: 0, precios: {}, modo: 'estimado', base: 'kgHierro', coeficiente: 0.0125 },
  { id: 'acc-selladores', categoria: 'accesorio', nombre: 'Selladores', perfil: 'Sellador poliuretánico', unidad: 'cartucho', cantidad: 0, largoBarra: null, precio: 0, precios: {}, modo: 'estimado', base: 'm2Paneles', coeficiente: 0.08 },
  { id: 'acc-antioxido', categoria: 'accesorio', nombre: 'Antióxido', perfil: 'Convertidor de óxido / antióxido', unidad: 'litro', cantidad: 0, largoBarra: null, precio: 0, precios: {}, modo: 'estimado', base: 'm2Hierro', coeficiente: 0.17 },
];
export const LIMITES_ACCESORIO = { cantidad: { min: 0, max: 1000000 } };

/**
 * Catálogo de fábrica (v1.21): los usos apuntan a una lista de perfiles armada con
 * los perfiles de arriba (los que se repiten, como el C 80x40x1.6, quedan como UNO).
 */
const fabrica = armarListaDePerfiles(CATALOGO_FIJO.filter((i) => i.categoria === 'perfil'));
export const PERFILES_INICIALES = fabrica.perfiles;
// v1.25: con "Mi proveedor" y el precio de cada material en efectivo ahí.
export const CATALOGO_INICIAL = conProveedores([
  ...CATALOGO_FIJO.map((i) => fabrica.usos.find((u) => u.id === i.id) ?? i),
  ...TIPOS_PANEL_INICIALES,
  ...PERFILES_INICIALES,
  ...ACCESORIOS_INICIALES,
]);

/** Tipos de panel del catálogo. */
export const tiposDePanel = (catalogo) => catalogo.filter((p) => p.categoria === 'panel');

/**
 * Red de seguridad: si una pared o el techo apunta a un tipo de panel
 * que ya no está en el catálogo, usa el primero disponible.
 */
export function conPanelesExistentes(params, catalogo) {
  const ids = tiposDePanel(catalogo).map((p) => p.id);
  const ok = (id) => (ids.includes(id) ? id : ids[0]);
  // v1.74.1: si todo apunta a paneles que existen (lo normal), devuelve el MISMO objeto. Antes armaba siempre un
  // `paredes` nuevo, y eso rompía useSinCambiosSalvo: cada letra en la pestaña Obra recalculaba toda la obra.
  const techoBien = ok(params.panelTecho) === params.panelTecho;
  // v1.96: un tramo con un panel que ya no existe cuenta como uno que no está (se queda el de la pared).
  const tramosBien = (lista) => (lista ?? []).every((t) => ids.includes(t.panel));
  const sinMalos = (lista) => (lista ?? []).filter((t) => ids.includes(t.panel));
  const paredesBien = LADOS.every((l) => ok(params.paredes[l].panel) === params.paredes[l].panel && tramosBien(params.paredes[l].tramosPanel));
  if (techoBien && paredesBien && tramosBien(params.tramosPanelTecho)) return params;
  return {
    ...params,
    panelTecho: ok(params.panelTecho),
    tramosPanelTecho: sinMalos(params.tramosPanelTecho),
    paredes: paredesBien ? params.paredes
      : Object.fromEntries(LADOS.map((l) => {
        const pared = params.paredes[l];
        return [l, ok(pared.panel) === pared.panel && tramosBien(pared.tramosPanel) ? pared
          : { ...pared, panel: ok(pared.panel), tramosPanel: sinMalos(pared.tramosPanel) }];
      })),
  };
}

const buscar = (catalogo, id) => catalogo.find((p) => p.id === id);

/**
 * Ítem de perfil: la cantidad de barras sale del optimizador de cortes.
 * Las barras vienen un `excedente` % más largas que su largo nominal,
 * y el optimizador corta sobre ese largo real.
 */
function itemPerfil(producto, piezasObra, excedente, corte = {}, todas = []) {
  const largoReal = producto.largoBarra * (1 + excedente / 100);
  // v1.68: cada pieza con su id (hoja de corte y 3D) y, si es más larga que la barra, dónde se apoya (empalmes).
  // v1.188: un cajón de dos C enfrentados: cada pieza son dos barras de C (se cortan las dos).
  const veces = producto.barrasPorPieza > 1 ? producto.barrasPorPieza : 1;
  const piezasCorte = piezasObra.flatMap((p) => Array(veces).fill(p)).map((p) => ({
    largo: p.largo, id: p.id ?? null,
    apoyos: corte.sobreApoyo !== false && p.largo > largoReal && p.desde && p.hasta ? apoyosDePieza(p, todas) : null,
    // v1.86: dónde lo empalma Leandro; v1.112: también en piezas más cortas que la barra (empalmadas con retazos).
    ...(p.empalmeFijo?.length ? { empalmeFijo: p.empalmeFijo } : {}),
  }));
  const piezas = piezasCorte.map((p) => p.largo);
  const cortes = optimizarCortes(piezasCorte, largoReal, corte);
  const detalle = piezas.length === 0
    ? 'no lleva'
    : `${piezas.length} piezas · desperdicio ${cortes.porcentajeDesperdicio.toFixed(1)} %` +
      (cortes.piezasEmpalmadas > 0 ? ` · ${cortes.piezasEmpalmadas} empalmadas` : '');
  // largosPiezas: para volver a optimizar junto con otros renglones del mismo perfil (cortesCompartidos.js).
  return { ...producto, cantidad: cortes.totalBarras, detalle, cortes, largoReal, largosPiezas: piezas, piezasCorte, opcionesCorte: corte };
}

/**
 * v1.178 (Leandro: "me debe pedir por metro, o el total presupuestado"): un renglón con un total presupuestado (ej. el
 * aplicador del poliuretano cobra un monto por todo) vale eso, sea cual sea el proveedor: su precio por unidad es el
 * total repartido en la cantidad (así la lista de compras, la comparativa y el total lo suman igual).
 */
export function conTotalPresupuestado(item) {
  if (item.precioComo !== 'total') return item;
  const total = Number(item.totalPresupuestado) || 0;
  const precio = item.cantidad > 0 ? total / item.cantidad : 0;
  return { ...item, precio, precioDesdeTotal: true, sinPrecio: !(total > 0), sinPrecioCargado: !(total > 0), proveedorDelPrecio: total > 0 ? 'presupuestado aparte' : null, detalle: `${item.detalle ?? ''}${total > 0 ? ` · total presupuestado $ ${Math.round(total).toLocaleString('es-AR')}` : ' · falta el total presupuestado'}` };
}

/** Ítem simple: cantidad ya calculada. */
function itemSimple(producto, cantidad, detalle) {
  return { ...producto, cantidad, detalle, cortes: null };
}

/**
 * Paños que usa cada tipo de revestimiento: cada pared por fuera (y por
 * dentro si lleva revestimiento interior) y el techo.
 * @returns {Object<string, object[]>} id del tipo => paños (ver revestimientos.js)
 */
export function panosPorRevestimiento(estructura) {
  const panos = {};
  const sumar = (id, pano) => {
    if (!id) return;
    (panos[id] ??= []).push(pano);
  };
  estructura.paredes.forEach((p) => {
    const pano = { largo: p.largo, h1: p.alturas[0], h2: p.alturas[1], neto: p.superficieNeta, huecos: p.huecos ?? [] };
    // v1.96: el exterior, en tramos si tiene otro panel en una parte ("lado A · 2").
    panosDeLaPared(p).forEach(({ panel, largo, h1, h2, neto, huecos, donde, sentido }) => sumar(panel, { largo, h1, h2, neto, huecos, donde, sentido }));
    sumar(p.panelInterior, { ...pano, donde: `lado ${p.lado} (interior)` });
  });
  // v1.38: frente, costados y zócalo de cada mesada, con el revestimiento elegido para esa mesada.
  (estructura.mesadas ?? []).forEach((m) => m.panos.forEach((pano) => sumar(m.panel, pano)));
  // v1.41: cada cara de cada tabique con su revestimiento.
  (estructura.tabiques ?? []).forEach((t) => t.panos.forEach(({ panel, ...pano }) => sumar(panel, pano)));
  // v1.96: el techo, en tramos si tiene otro panel en una parte ("techo · 2").
  panosDelTecho(estructura.techo).forEach(({ panel, largo, h1, h2, neto, huecos, donde, sentido }) => sumar(panel, { largo, h1, h2, neto, huecos, donde, sentido }));
  return panos;
}

/**
 * @param {object} estructura - resultado de generarEstructura()
 * @param {object[]} catalogo - insumos fijos + tipos de panel
 * @param {{ excedenteBarras?: number, compartir?: boolean, proveedor?: string, pago?: string }} opciones
 *   excedenteBarras: % extra de largo de las barras;
 *   compartir (v1.19.1): renglones del mismo perfil comparten barras (por defecto sí);
 *   proveedor, pago (v1.25): con qué precios se calcula (id de proveedor o MAS_BARATO; 'efectivo' | 'tarjeta').
 *     Sin `proveedor` se usa el `precio` que ya tiene cada material (lo usan los tests).
 * @returns {{items: object[], total: number, gruposCortes: object[]}}
 */
export function calcularPresupuesto(estructura, catalogo, { excedenteBarras = 0, compartir = true, proveedor, pago, mermaCorte, retazoMinimo, empalmesSobreApoyo = true } = {}) {
  const conPrecios = proveedor === undefined ? catalogo : aplicarProveedor(catalogo, proveedor, pago);
  // v1.68: el disco (mm) y desde qué largo un sobrante es retazo, del herrero (sin ellos, los de fábrica).
  const corte = {
    ...(Number.isFinite(mermaCorte) ? { merma: mermaCorte / 1000 } : {}),
    ...(Number.isFinite(retazoMinimo) ? { retazoUtil: retazoMinimo } : {}),
    sobreApoyo: empalmesSobreApoyo !== false, // v1.68: las uniones de las empalmadas sobre un apoyo (o donde rinda más)
  };
  // v1.21: cada uso toma nombre, largo de barra y precio de su perfil de la lista.
  const r = calcularRenglones(estructura, resolverCatalogo(conPrecios), excedenteBarras, corte).map(conTotalPresupuestado);
  // v1.29: el flete de cada proveedor al que se le compra algo, como un renglón más (cuenta en el total).
  const fletes = proveedor === undefined ? [] : renglonesDeFlete(r, conPrecios);
  return conCortesCompartidos([...r, ...fletes], compartir);
}

/**
 * Cortes compartidos entre renglones del mismo perfil y subtotales.
 * Sin compartir, cada renglón es su propio grupo en el diagrama.
 */
function conCortesCompartidos(items, compartir) {
  if (compartir) {
    const r = compartirCortes(items);
    return { ...conSubtotales(r.items), gruposCortes: r.grupos };
  }
  const gruposCortes = items.filter((i) => i.cortes && i.cortes.totalBarras > 0).map((i) => ({
    id: i.id, perfil: i.perfil, largoBarra: i.largoBarra, largoReal: i.largoReal,
    renglones: [{ id: i.id, nombre: i.nombre }], cortes: i.cortes, barrasSeparadas: i.cortes.totalBarras, compartido: false,
  }));
  return { ...conSubtotales(items), gruposCortes };
}

/** Renglones del presupuesto, cada perfil con sus barras calculadas por separado. */
function calcularRenglones(estructura, catalogo, excedenteBarras, corte = {}) {
  const e = estructura;
  const todas = listarPiezas(e); // v1.68: para buscar los apoyos de las piezas que van empalmadas
  const s = e.superficies;
  const insumo = (id) => buscar(catalogo, id);
  // Piezas editadas a mano con otro perfil (`pieza.insumo`) salen de su renglón
  // y se suman al renglón elegido.
  const reasignadas = listarPiezas(e).filter((p) => p.insumo);
  const propias = (piezas) => piezas.filter((p) => !p.insumo);

  // v1.22: piezas de una pared con perfil propio (`perfilPared`) salen de su renglón y van a un
  // renglón aparte con ese perfil, ej. "Columnas (lado B)" con Caño 60x60. Se guardan acá y se
  // insertan justo debajo de su renglón al final.
  const derivados = new Map();
  const perfilDeLista = (id) => catalogo.find((i) => i.categoria === 'hierro' && i.id === id);
  const perfil = (id, piezas) => {
    const producto = insumo(id);
    // v1.88: las que vienen de otro renglón (agregadas, o con el renglón elegido a mano) también van con el perfil elegido
    // a mano en la pieza (antes, una agregada con "80×80" elegido se cotizaba con el perfil de su renglón).
    const deEsteRenglon = [...propias(piezas), ...reasignadas.filter((p) => p.insumo === id)];
    const otroPerfil = (p) => (!p.insumo || p.ladoPared === 'editada a mano')
      && p.perfilPared && p.perfilPared !== producto.perfilId && perfilDeLista(p.perfilPared);
    const porPerfil = new Map();
    deEsteRenglon.filter(otroPerfil).forEach((p) => {
      if (!porPerfil.has(p.perfilPared)) porPerfil.set(p.perfilPared, []);
      porPerfil.get(p.perfilPared).push(p);
    });
    derivados.set(id, [...porPerfil.entries()].map(([perfilId, ps]) => itemPerfil(
      renglonDePared(producto, perfilDeLista(perfilId), ps, catalogo), ps, excedenteBarras, corte, todas)));
    const resto = deEsteRenglon.filter((p) => !otroPerfil(p));
    return itemPerfil(producto, resto, excedenteBarras, corte, todas);
  };
  // Cada renglón seguido de sus renglones por pared (si hay).
  const conDerivados = (lista) => lista.flatMap((i) => [i, ...(derivados.get(i.id) ?? [])]);

  if (e.grada) return presupuestoGrada(e.grada, insumo, perfil);
  if (e.montaje) return presupuestoMontaje(e.montaje, insumo, perfil);

  const items = [
    perfil(INSUMO.COLUMNA, e.columnas.filter((p) => !p.esquina && p.tipo !== 'columna-entrepiso')),
    perfil(INSUMO.COLUMNA_ESQUINA, e.columnas.filter((p) => p.esquina)), // v1.22
    perfil(INSUMO.MARCO, e.marcos.filter((p) => p.tipo === 'solera')),
    perfil(INSUMO.BORDE_PISO, e.marcos.filter((p) => p.tipo === 'marco-piso')), // v1.28
    perfil(INSUMO.PISO, e.piso.tirantes.filter((p) => !p.madera)), // v1.42.1: los de madera van aparte (por metro)
    perfil(INSUMO.TRANSVERSAL_PISO, e.piso.transversales),
    perfil(INSUMO.PISO_2, e.piso2.tirantes.filter((p) => !p.madera)),
    perfil(INSUMO.TRANSVERSAL_PISO_2, e.piso2.transversales),
    perfil(INSUMO.CORREA, e.correas),
    perfil(INSUMO.VIGA_TECHO, e.techo.vigas),
    perfil(INSUMO.CORREA_TECHO, e.techo.correas),
  ];

  // v1.43.1: bordes del piso 2 con su perfil (renglón solo si hay entrepiso), justo después de los de planta baja.
  const bordes2 = e.marcos.filter((p) => p.tipo === 'marco-piso2');
  if (bordes2.length > 0 || reasignadas.some((p) => p.insumo === INSUMO.BORDE_PISO_2)) {
    items.splice(items.findIndex((i) => i.id === INSUMO.BORDE_PISO) + 1, 0, perfil(INSUMO.BORDE_PISO_2, bordes2));
  }
  // Columnas del entrepiso (v1.28): renglón solo si las hay. Va después de las columnas de esquina.
  const columnasEntrepiso = e.columnas.filter((p) => p.tipo === 'columna-entrepiso');
  if (columnasEntrepiso.length > 0 || reasignadas.some((p) => p.insumo === INSUMO.COLUMNA_ENTREPISO)) {
    items.splice(2, 0, perfil(INSUMO.COLUMNA_ENTREPISO, columnasEntrepiso));
  }

  // Bordes de techo (v1.28): renglón solo si el techo lleva marco perimetral. Va después de las correas.
  const bordesTecho = e.techo.bordes ?? [];
  if (bordesTecho.length > 0 || reasignadas.some((p) => p.insumo === INSUMO.BORDE_TECHO)) {
    items.push(perfil(INSUMO.BORDE_TECHO, bordesTecho));
  }

  // Montantes (v1.17): renglón solo si la obra lleva.
  const montantes = e.montantes ?? [];
  if (montantes.length > 0 || reasignadas.some((p) => p.insumo === INSUMO.MONTANTE)) {
    items.splice(1, 0, perfil(INSUMO.MONTANTE, montantes));
  }

  // Marcos de aberturas (dintel, jambas, alféizar): renglón solo si hay aberturas.
  if (e.refuerzosAberturas.length > 0 || reasignadas.some((p) => p.insumo === INSUMO.MARCO_ABERTURA)) {
    items.splice(1, 0, perfil(INSUMO.MARCO_ABERTURA, e.refuerzosAberturas));
  }

  // Viga de cierre del entrepiso: el renglón aparece solo si hay borde libre
  // (entrepiso que no llega a la pared de enfrente o que no ocupa todo el lado).
  const vigasCierre = e.marcos.filter((p) => p.tipo === 'viga-cierre' || p.tipo === 'viga-apoyo'); // v1.28: + la de apoyo
  if (vigasCierre.length > 0 || reasignadas.some((p) => p.insumo === INSUMO.VIGA_CIERRE)) {
    items.splice(2, 0, perfil(INSUMO.VIGA_CIERRE, vigasCierre));
  }

  // Placas OSB: superficie / placa, + desperdicio de recortes. v1.42.1: solo los pisos con OSB (el resto, machimbre).
  const areaPlaca = PLACA_OSB.largo * PLACA_OSB.ancho;
  // v1.79: el % de recortes lo elige Leandro (Estructura → Piso); sin dato, el 10 % de siempre.
  const recortes = Number.isFinite(e.desperdicioPlacas) ? e.desperdicioPlacas / 100 : DESPERDICIO_PLACAS;
  const textoRecortes = `${Math.round(recortes * 1000) / 10} % recortes`;
  // v1.76: el piso 2 sin el hueco por donde sube la escalera (si sube por adentro del entrepiso).
  const hueco = Math.min(s.piso2 ?? 0, e.escalera?.huecoEntrepiso?.m2 ?? 0);
  const conOsb = [['piso', e.cubiertas?.piso ?? 'osb', s.piso], [hueco > 0 ? `piso 2 sin el hueco de la escalera (${hueco.toFixed(2)} m²)` : 'piso 2', e.cubiertas?.piso2 ?? 'osb', (s.piso2 ?? 0) - hueco]];
  const areaOsb = conOsb.filter(([, c]) => c === 'osb').reduce((a, [, , m2]) => a + m2, 0);
  const nombresOsb = conOsb.filter(([, c, m2]) => c === 'osb' && m2 > 0).map(([n]) => n).join(' + ') || 'sin OSB';
  // v1.105: con el despiece (cada junta sobre un tirante, filas trabadas) se compran las placas que salen de él;
  // sin rectángulo de piso (proyectos sueltos), por m² + recortes como antes.
  const todosDespieces = despiecesDeLaObra(e);
  const despieces = todosDespieces.filter((x) => x.material === 'osb');
  const porDespiece = despieces.reduce((a, x) => a + x.d.compradas, 0);
  // v1.127: las placas fenólicas, un renglón por piso (cada uno con su espesor), según su despiece.
  todosDespieces.filter((x) => x.material === 'fenolico').forEach((x) => {
    const id = x.clave === 'piso2' ? INSUMO.FENOLICO_PISO_2 : INSUMO.FENOLICO_PISO;
    items.push({ ...itemSimple(insumo(id), x.d.compradas, `${x.nombre} · según el despiece (Planos → placas del piso)`),
      perfil: `Fenólico ${x.espesor} mm 2,44 x 1,22` });
  });
  items.push(
    despieces.length > 0 || todosDespieces.length > 0
      ? itemSimple(insumo(INSUMO.OSB), porDespiece, `${areaOsb.toFixed(2)} m² (${nombresOsb}) · según el despiece (Planos → OSB del piso)`)
      : itemSimple(insumo(INSUMO.OSB), Math.max(0, Math.ceil((areaOsb * (1 + recortes)) / areaPlaca - 1e-9)),
        areaOsb > 0 ? `${areaOsb.toFixed(2)} m² (${nombresOsb}) + ${textoRecortes}` : 'no lleva')
  );
  // v1.42.1: machimbre (m² + recortes) y tirantes de madera (metros), solo si algún piso los lleva.
  const areaMachimbre = conOsb.filter(([, c]) => c === 'machimbre').reduce((a, [, , m2]) => a + m2, 0);
  if (areaMachimbre > 0) {
    items.push(itemSimple(insumo(INSUMO.MACHIMBRE), Math.ceil(areaMachimbre * (1 + recortes) * 100 - 1e-9) / 100,
      `${areaMachimbre.toFixed(2)} m² + ${textoRecortes}`));
  }
  [[INSUMO.TIRANTE_MADERA, e.piso.tirantes], [INSUMO.TIRANTE_MADERA_2, e.piso2.tirantes]].forEach(([id, tirantes]) => {
    const madera = tirantes.filter((p) => p.madera);
    if (!madera.length) return;
    // v1.77: en tablas de largo comercial (3,05 / 3,66 / 4,27 / 4,88 m), no los metros justos: ver maderaComercial.js.
    const { metros, tablas, detalle } = tablasDeMadera(madera.map((p) => p.largo));
    items.push({ ...itemSimple(insumo(id), metros, detalle), tablas });
  });

  // Paneles: un renglón por tipo, con los m² de las paredes y el techo que lo usan.
  // Revestimientos: según cómo se vende cada tipo (a medida = m² de tiras; estándar = placas).
  const panos = panosPorRevestimiento(e);
  tiposDePanel(catalogo).forEach((tipo) => {
    const uso = panos[tipo.id];
    if (!uso) {
      items.push({ ...itemSimple(tipo, 0, 'sin uso'), unidad: unidadDeCompra(tipo) });
      return;
    }
    const cuenta = cuentaRevestimiento(tipo, uso);
    items.push({ ...itemSimple(tipo, cuenta.cantidad, cuenta.detalle), unidad: cuenta.unidad, piezasRevestimiento: cuenta.piezas,
      piezasRealesRevestimiento: cuenta.piezasReales ?? cuenta.piezas, // v1.193: para cortarlas de lo que ya se compró
      ...(cuenta.tirasPorPared ? { tirasPorPared: cuenta.tirasPorPared, largoTira: cuenta.largoTira, avisosTiras: cuenta.avisosTiras } : {}) }); // v1.81: cómo cortar cada tira entera
  });

  // v1.36: el pilotín dice su forma y medida ("Pilotín de hormigón ø 30 cm").
  // v1.56: hormigonados en obra, el pilotín y el hormigón de las zapatas se compran como cemento, arena y piedra (abajo).
  const enObra = Boolean(e.obraCivil?.hormigonEnObra);
  const pilotin = insumo(INSUMO.PILOTIN);
  const medidaPilotin = e.pilotin ? textoPilotin(e.pilotin) : null;
  if (!enObra) items.push(itemSimple(medidaPilotin && !pilotin.perfil.includes(medidaPilotin) ? { ...pilotin, perfil: `${pilotin.perfil} ${medidaPilotin}`.trim() } : pilotin,
    e.pilotines.length, e.pilotines.some((p) => p.bajoColumna) ? 'uno bajo cada columna + grilla' : 'grilla de fundación'));
  // v1.35: zapatas: hormigón (lado x lado x alto) y excavación (lado x lado x profundidad), por pilotín.
  if (e.zapata) {
    const { lado, alto, profundidad } = e.zapata;
    const n = e.pilotines.length;
    const m3 = (v) => Math.round(v * 100) / 100;
    if (!enObra) items.push(itemSimple(insumo(INSUMO.HORMIGON_ZAPATA), m3(n * lado * lado * alto),
      `${n} zapatas de ${lado.toFixed(2)} x ${lado.toFixed(2)} x ${alto.toFixed(2)} m`));
    items.push(itemSimple(insumo(INSUMO.EXCAVACION), m3(n * lado * lado * profundidad),
      `${n} pozos de ${lado.toFixed(2)} x ${lado.toFixed(2)} m, ${profundidad.toFixed(2)} m de profundidad`));
  }
  // v1.56: obra civil: cemento, arena, piedra, hierro, ladrillos y excavación de pilotines, tapial, pilar, cámara y pozo.
  const oc = e.obraCivil;
  if (oc && oc.partes.length > 0) {
    const m = oc.materiales;
    const de = (campo) => oc.partes.filter((x) => !x.hecho && x[campo] > 0).map((x) => x.nombre.toLowerCase()).join(', ');
    const texto = (n, d = 2) => n.toLocaleString('es-AR', { maximumFractionDigits: d });
    const renglones = [
      [INSUMO.CEMENTO, m.bolsas, `${texto(m.cemento, 0)} kg (${texto(oc.total.hormigon)} m³ de hormigón + ${texto(oc.total.mortero)} m³ de mortero): ${de('hormigon') || de('mortero')}`],
      [INSUMO.ARENA, m.arena, de('hormigon') || de('mortero')],
      [INSUMO.PIEDRA, m.piedra, `${texto(oc.total.hormigon)} m³ de hormigón: ${de('hormigon')}`],
      [INSUMO.HIERRO_8, m.varillas8, `${texto(oc.total.hierro8, 0)} m + 10 % empalmes: ${de('hierro8')}`],
      [INSUMO.HIERRO_6, m.varillas6, `${texto(oc.total.hierro6, 0)} m + 10 %: ${de('hierro6')}`],
      [INSUMO.HIERRO_42, m.varillas42, `${texto(oc.total.hierro42, 0)} m de estribos + 10 %: ${de('hierro42')}`],
      [INSUMO.LADRILLO_HUECO, m.ladrilloHueco, de('ladrilloHueco')],
      [INSUMO.LADRILLO_COMUN, m.ladrilloComun, de('ladrilloComun')],
      // v1.80: el tapial (el ladrillo elegido y el encofrado fenólico)
      [INSUMO.LADRILLO_HUECO_8, m.ladrilloHueco8, de('ladrilloHueco8')],
      [INSUMO.LADRILLO_HUECO_18, m.ladrilloHueco18, de('ladrilloHueco18')],
      [INSUMO.BLOQUE_HORMIGON, m.bloqueHormigon, de('bloqueHormigon')],
      [INSUMO.FENOLICO, m.fenolicos, 'se reusan tramo por tramo (una placa aguanta unos 10 usos)'],
      [INSUMO.TIRANTE_ENCOFRADO, m.tirantesEncofrado, 'refuerzos y puntales del encofrado'],
      [INSUMO.EXCAVACION_OBRA, m.excavacion, de('excavacion')],
    ];
    // v1.80: lo que se cargó "según el albañil" lo dice (así no se confunde con lo calculado).
    if (oc.tapial?.conAlbanil) {
      const deAlbanil = new Set(Object.keys(oc.tapial.final).filter((k) => oc.tapial.final[k] !== oc.tapial.calculado[k]));
      const campoDe = { [INSUMO.CEMENTO]: 'bolsas', [INSUMO.ARENA]: 'arena', [INSUMO.PIEDRA]: 'piedra', [INSUMO.HIERRO_8]: 'varillas8',
        [INSUMO.HIERRO_42]: 'varillas42', [INSUMO.FENOLICO]: 'fenolicos', [INSUMO.TIRANTE_ENCOFRADO]: 'tirantesEncofrado',
        [INSUMO.LADRILLO_HUECO]: 'ladrilloHueco', [INSUMO.LADRILLO_HUECO_8]: 'ladrilloHueco8', [INSUMO.LADRILLO_HUECO_18]: 'ladrilloHueco18',
        [INSUMO.BLOQUE_HORMIGON]: 'bloqueHormigon', [INSUMO.LADRILLO_COMUN]: 'ladrilloComun' };
      renglones.forEach((r) => { if (deAlbanil.has(campoDe[r[0]])) r[2] = `${r[2]} · el tapial, según el albañil`; });
    }
    renglones.filter(([, cantidad]) => cantidad > 0).forEach(([id, cantidad, detalle]) => items.push(itemSimple(insumo(id), cantidad, detalle)));
    const pilares = oc.partes.filter((x) => !x.hecho && x.clave.startsWith('pilar:')).length; // v1.183: sin los ya hechos
    if (pilares > 0) items.push(itemSimple(insumo(INSUMO.KIT_PILAR), pilares, 'caja de medidor, caño, jabalina y tablero (según la distribuidora)'));
  }
  // v1.86: las uniones de los cruces con cubrejunta o chapa (las soldadas a tope no llevan material aparte).
  const uniones = unionesConMaterial(listarPiezas(e), e.unionesPieza ?? {}, e.crucesElegidos ?? {});
  if (uniones.cubrejunta > 0) items.push(itemSimple(insumo(INSUMO.CUBREJUNTA), uniones.cubrejunta, 'una por cada cruce donde se corta una pieza unida con cubrejunta'));
  if (uniones.chapa > 0) items.push(itemSimple(insumo(INSUMO.CHAPA_UNION), uniones.chapa, 'una por cada cruce donde se corta una pieza unida con chapa'));
  // v1.80: el portón corredizo del tapial (lo hace Leandro de hierro): bastidor en barras (con hoja de corte), la hoja,
  // el riel y los herrajes.
  const porton = e.obraCivil?.porton;
  if (porton) {
    const bastidor = perfil(INSUMO.PORTON_BASTIDOR, porton.piezas);
    items.push({ ...bastidor, detalle: `${porton.detalle} · ${bastidor.detalle}` });
    items.push(itemSimple(insumo(porton.relleno === 'malla' ? INSUMO.PORTON_MALLA : INSUMO.PORTON_CHAPA), porton.rellenoM2, porton.detalle));
    items.push(itemSimple(insumo(INSUMO.PORTON_RIEL), porton.riel, 'lo que tapa la hoja + lo que corre'));
    items.push(itemSimple(insumo(INSUMO.PORTON_KIT), 1, 'portón corredizo'));
  }
  // v1.38: mesadas: estructura (barras con cortes, o un renglón por perfil elegido), tapa y estantes en m².
  const mesadas = e.mesadas ?? [];
  if (mesadas.length > 0 || reasignadas.some((p) => p.insumo === INSUMO.ESTRUCTURA_MESADA)) {
    const m2 = (v) => (v > 0 ? Math.ceil(v * 100 - 1e-9) / 100 : 0); // hacia arriba al 0,01 m²
    const nombres = mesadas.map((m) => m.nombre).join(', ');
    items.push(perfil(INSUMO.ESTRUCTURA_MESADA, mesadas.flatMap((m) => m.piezas)));
    const tapa = mesadas.reduce((acc, m) => acc + m.tapa.m2, 0);
    // v1.40: la tapa ya descuenta el hueco de las bachas y los huecos sin tapa (cocina, heladera).
    items.push(itemSimple(insumo(INSUMO.TAPA_MESADA), m2(tapa), tapa ? `${nombres}: ${mesadas.map((m) => `${m.tapa.m2.toFixed(2)} m²${m.tapa.tramos > 1 ? ` en ${m.tapa.tramos} piezas` : ''}`).join(' + ')}` : 'no lleva'));
    const estantes = mesadas.reduce((acc, m) => acc + m.estantesM2, 0);
    if (estantes > 0) items.push(itemSimple(insumo(INSUMO.ESTANTE_MESADA), m2(estantes), `${estantes.toFixed(2)} m² de estantes`));
    const simples = mesadas.reduce((acc, m) => acc + m.bachas.simples, 0);
    const dobles = mesadas.reduce((acc, m) => acc + m.bachas.dobles, 0);
    if (simples > 0) items.push(itemSimple(insumo(INSUMO.BACHA_SIMPLE), simples, 'en las mesadas'));
    if (dobles > 0) items.push(itemSimple(insumo(INSUMO.BACHA_DOBLE), dobles, 'en las mesadas'));
  }
  // v1.41: tabiques: estructura en barras (o un renglón por perfil elegido) y puertas.
  const tabiques = e.tabiques ?? [];
  if (tabiques.length > 0 || reasignadas.some((p) => p.insumo === INSUMO.ESTRUCTURA_TABIQUE)) {
    items.push(perfil(INSUMO.ESTRUCTURA_TABIQUE, tabiques.flatMap((t) => t.piezas)));
    // v1.76: las soleras y el dintel (pieza.insumo = soleraTabique) van a su renglón PGU.
    items.push(perfil(INSUMO.SOLERA_TABIQUE, []));
    // v1.76: tornillos, cinta y masilla por m² de placa y por montante (rendimientos en Paredes → Tabiques).
    const d = e.durlock;
    if (d) {
      const por = (v, texto) => `${texto} (${v.toLocaleString('es-AR', { maximumFractionDigits: 2 })})`;
      if (d.t1 > 0) items.push(itemSimple(insumo(INSUMO.TORNILLO_T1), d.t1, por(d.montantes, 'montantes')));
      if (d.t2 > 0) items.push(itemSimple(insumo(INSUMO.TORNILLO_T2), d.t2, por(d.m2Placa, 'm² de placa')));
      if (d.cinta > 0) items.push(itemSimple(insumo(INSUMO.CINTA_JUNTAS), d.cinta, por(d.m2Placa, 'm² de placa')));
      if (d.masilla > 0) items.push(itemSimple(insumo(INSUMO.MASILLA_JUNTAS), d.masilla, por(d.m2Placa, 'm² de placa')));
    }
    const puertas = (tipo) => tabiques.filter((t) => t.puerta === tipo);
    if (puertas('abatir').length) items.push(itemSimple(insumo(INSUMO.PUERTA_PLACA), puertas('abatir').length, puertas('abatir').map((t) => t.nombre).join(', ')));
    if (puertas('granero').length) items.push(itemSimple(insumo(INSUMO.PUERTA_GRANERO), puertas('granero').length, puertas('granero').map((t) => t.nombre).join(', ')));
  }

  // Escalera (si no hay, los renglones quedan en 0 con "no lleva").
  const escalera = e.escalera;
  const piezasEsc = (...tipos) => (escalera?.piezas ?? []).filter((p) => tipos.includes(p.tipo));
  items.push(
    perfil(INSUMO.ZANCA, piezasEsc('zanca', 'marco-descanso')),
    perfil(INSUMO.APOYO_ESCALON, piezasEsc('apoyo-escalon')),
    perfil(INSUMO.COLUMNA_ESCALERA, piezasEsc('columna-escalera'))
  );
  // Riostras de la escalera: el renglón aparece solo si se usan (para no llenar la tabla).
  // Riostras de la escalera y de las paredes (v1.17) van al mismo renglón.
  const riostras = [...piezasEsc('riostra'), ...(e.riostrasParedes ?? [])];
  if (riostras.length > 0 || reasignadas.some((p) => p.insumo === INSUMO.RIOSTRA)) items.push(perfil(INSUMO.RIOSTRA, riostras));
  // v1.103: jabalcones de las paredes (su renglón aparece solo si hay). v1.105: también las diagonales largas.
  if ((e.jabalcones ?? []).length > 0 || reasignadas.some((p) => p.insumo === INSUMO.JABALCON)) items.push(perfil(INSUMO.JABALCON, e.jabalcones ?? []));
  const pisadas = escalera?.escalones.length ?? 0;
  items.push(itemSimple(insumo(INSUMO.ESCALON), pisadas,
    pisadas ? `${pisadas} pisadas de ${(escalera.resumen.huella * 100).toFixed(0)} cm` : 'no lleva'));
  const m2Descanso = (escalera?.descansos ?? []).reduce((acc, d) => acc + d.superficie, 0);
  // Redondeo hacia arriba al cm² sin arrastrar el error de coma flotante (0,8 x 0,8 = 0,6400000000000001).
  items.push(itemSimple(insumo(INSUMO.PISO_DESCANSO), m2Descanso > 0 ? Math.ceil(m2Descanso * 100 - 1e-9) / 100 : 0,
    m2Descanso ? `${m2Descanso.toFixed(2)} m²` : 'no lleva'));

  // v1.29: accesorios (tornillería, electrodos, selladores…). v1.48: a mano o estimados con las medidas de la obra
  // (kilos y superficie de hierro, m² de paneles); van al final porque necesitan todos los perfiles ya contados.
  const todos = conDerivados(items);
  // v1.102: + los m² (netos) de cada revestimiento, para las capas que van con él (lana, listones, tacos…).
  const m2PorRevestimiento = Object.fromEntries(Object.entries(panos).map(([id, lista]) =>
    [id, lista.reduce((a, p) => a + (Number.isFinite(p.neto) ? p.neto : (p.largo * (p.h1 + p.h2)) / 2), 0)]));
  const medidas = medidasParaConsumibles(todos, catalogo, s, m2PorRevestimiento, estructura.tornillosChapa?.total ?? 0); // v1.186.2
  catalogo.filter((i) => i.categoria === 'accesorio').forEach((a) => {
    const { cantidad, detalle } = cantidadDeConsumible(a, medidas);
    // Un estimado sin precio en ningún proveedor se muestra (para saber cuánto comprar) pero no se avisa como
    // "nadie lo vende": todavía no cargaste su precio.
    const conAlgunPrecio = Object.values(a.precios ?? {}).some((p) => p && (p.efectivo > 0 || p.tarjeta > 0)) || a.precio > 0;
    if (cantidad > 0) todos.push({ ...itemSimple(a, cantidad, detalle), sinPrecioCargado: !conAlgunPrecio });
  });
  return todos;
}

/**
 * Renglón para las piezas de una o más paredes con perfil propio (v1.22):
 * mismo renglón de origen, pero con el nombre de las paredes y el perfil elegido.
 * `perfilId` apunta al perfil: cambiar su precio en el presupuesto cambia el del perfil.
 */
function renglonDePared(producto, perfilPedido, piezas, catalogo = []) {
  // v1.215: un cajón de dos C se compra con el C de la lista (dos barras por pieza).
  const delCajon = cDelCajon(perfilPedido, catalogo);
  const perfilElegido = delCajon ?? perfilPedido;
  const lados = [...new Set(piezas.map((p) => p.ladoPared).filter(Boolean))].sort();
  return {
    ...producto,
    id: `${producto.id}@${perfilElegido.id}`,
    // v1.33: el marco propio de una abertura dice de cuál es ("abertura #3"), no "lado".
    nombre: (lados.some((l) => l.length > 1)
      ? `${producto.nombre} (${lados.join(', ')})`
      : `${producto.nombre} (${lados.length > 1 ? 'lados' : 'lado'} ${lados.join(', ')})`) + (delCajon ? ' · en cajón de 2 C' : ''),
    perfilId: perfilElegido.id,
    perfil: nombrePerfil(perfilElegido),
    largoBarra: perfilElegido.largoBarra,
    precio: perfilElegido.precio,
    sinPrecio: perfilElegido.sinPrecio,
    proveedorDelPrecio: perfilElegido.proveedorDelPrecio,
    idProveedorDelPrecio: perfilElegido.idProveedorDelPrecio,
    kgm: kgPorMetro(perfilElegido),
    barrasPorPieza: BARRAS_POR_PIEZA(perfilPedido), // v1.188: el cajón de dos C (v1.215: dos barras de su C)
    derivadoDe: producto.id,
  };
}

/** Subtotal por renglón y total. */
function conSubtotales(items) {
  items.forEach((item) => {
    item.subtotal = item.cantidad * (item.precio || 0);
  });
  const total = items.reduce((acc, item) => acc + item.subtotal, 0);
  return { items, total };
}

/** Renglones de un montaje: perfiles por el optimizador; chapas, madera y soldadura por cantidad. */
function presupuestoMontaje(montaje, insumo, perfil) {
  const de = (...tipos) => montaje.piezas.filter((p) => tipos.includes(p.tipo));
  const { chapasMesa, chapasTanque, m2Madera, soldadura } = montaje.cantidades;
  const arriba = (n, paso) => (n > 0 ? Math.ceil(n / paso - 1e-9) * paso : 0); // redondeo hacia arriba (m² al 0,01; m al 0,1)
  const items = [
    perfil(INSUMO.MONTAJE_PATA, de('mont-pata')),
    perfil(INSUMO.MONTAJE_MARCO, de('mont-marco', 'mont-travesano')),
  ];
  const riostras = de('riostra');
  if (riostras.length > 0) items.push(perfil(INSUMO.RIOSTRA, riostras));
  items.push(
    itemSimple(insumo(INSUMO.MONTAJE_CHAPA_TANQUE), chapasTanque, chapasTanque ? 'envolventes y tapas' : 'no lleva'),
    itemSimple(insumo(INSUMO.MONTAJE_CHAPA_MESA), chapasMesa, chapasMesa ? 'tapas de mesa' : 'no lleva'),
    itemSimple(insumo(INSUMO.MONTAJE_MADERA), Number(arriba(m2Madera, 0.01).toFixed(2)), m2Madera ? `${m2Madera.toFixed(2)} m²` : 'no lleva'),
    itemSimple(insumo(INSUMO.MONTAJE_SOLDADURA), Number(arriba(soldadura, 0.1).toFixed(1)), soldadura ? 'costuras de chapa (tanques)' : 'no lleva'),
  );
  return items;
}

/** Renglones de una grada: perfiles por el optimizador y tablones por metro. */
function presupuestoGrada(grada, insumo, perfil) {
  const de = (tipo) => grada.piezas.filter((p) => p.tipo === tipo);
  const metros = (...tipos) => grada.tablones.filter((t) => tipos.includes(t.tipo)).reduce((acc, t) => acc + t.largo, 0);
  // Metros de tablón hacia arriba al decímetro (sin arrastrar error de coma flotante).
  const redondear = (m) => (m > 0 ? Math.ceil(m * 10 - 1e-9) / 10 : 0);
  const { filas } = grada.resumen;
  const largo = grada.medidas.largo.toFixed(2);
  const tablon = (id, tipos, detalle) => {
    const m = metros(...tipos);
    return itemSimple(insumo(id), redondear(m), m ? detalle : 'no lleva');
  };
  const items = [
    perfil(INSUMO.GRADA_ZANCA, de('grada-zanca')),
    perfil(INSUMO.GRADA_PARANTE, de('grada-parante')),
    perfil(INSUMO.GRADA_APOYO, de('grada-apoyo')),
    perfil(INSUMO.GRADA_VIGA, de('grada-viga')),
    perfil(INSUMO.GRADA_UNION, de('grada-union')),
    perfil(INSUMO.RIOSTRA, de('riostra')),
  ];
  // Tablones: dos renglones si asiento y pie son distintos; uno solo si son el mismo tablón.
  if (grada.tipoTablones === 'separados') {
    items.push(
      tablon(INSUMO.GRADA_ASIENTO, ['asiento'], `${filas} filas de ${largo} m`),
      tablon(INSUMO.GRADA_PIE, ['pie'], `${filas} filas de ${largo} m`),
    );
  } else {
    const porFila = grada.tablones.filter((t) => t.tipo !== 'respaldo').length / filas / grada.resumen.modulos; // por fila y por módulo
    items.push(tablon(INSUMO.GRADA_TABLON, ['asiento', 'pie', 'tablon'], `${porFila} por fila x ${filas} filas de ${largo} m`));
  }
  items.push(tablon(INSUMO.GRADA_RESPALDO, ['respaldo'], `${Math.max(filas - 1, 0)} contrahuellas de ${largo} m`));
  // Fijaciones: solo aparecen si la grada es desmontable (módulos o filas atornillables).
  const { bulonesModulos, tornillosTablones } = grada.fijaciones;
  if (bulonesModulos > 0) {
    items.push(itemSimple(insumo(INSUMO.GRADA_BULON), bulonesModulos, `${grada.resumen.modulos - 1} uniones entre módulos`));
  }
  if (tornillosTablones > 0) {
    items.push(itemSimple(insumo(INSUMO.GRADA_TORNILLO), tornillosTablones, '2 por tablón en cada pórtico'));
  }
  return items;
}
