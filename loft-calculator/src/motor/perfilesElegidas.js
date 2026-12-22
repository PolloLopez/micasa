// ==========================================================
// Perfiles de las piezas elegidas (v1.189)
// ----------------------------------------------------------
// Leandro (21/12): "seleccionar varias piezas y que muestren el tipo de pieza
// 'C 80 x 40 x 15 - 1.6 mm' y poder 'Pasar todas las piezas a:'".
// Agrupa las elegidas en el 3D por el perfil con el que se compran, y dice de
// qué tipo es cada una (Correa de techo, Columna…). Funciones puras.
// ==========================================================

import { compraDePieza } from './resaltado.js';
import { nombrePerfil } from './perfiles.js';
import { NOMBRE_TIPO_PIEZA } from './estructura.js';

const SIN_PERFIL = '';

/**
 * @param piezas    las elegidas (piezas de listarPiezas)
 * @param catalogo  el de la obra (con la lista de perfiles)
 * @returns {{ perfilId: string, nombre: string, piezas: number, metros: number, ids: string[],
 *            tipos: { nombre: string, cantidad: number }[] }[]}  de la que más metros tiene a la que menos
 */
export function perfilesDeLasElegidas(piezas, catalogo) {
  const grupos = new Map();
  piezas.forEach((p) => {
    const { renglon, perfil } = compraDePieza(p, catalogo);
    const deLista = perfil ? catalogo.find((i) => i.categoria === 'hierro' && i.id === perfil) : null;
    // Un tirante de madera no es un perfil de la lista: va aparte, con su nombre.
    const clave = p.madera ? 'madera' : (deLista ? deLista.id : SIN_PERFIL);
    if (!grupos.has(clave)) {
      const uso = catalogo.find((i) => i.id === renglon);
      const nombre = p.madera ? 'Tirante de madera' : deLista ? nombrePerfil(deLista) : (uso?.perfil || 'sin perfil elegido');
      grupos.set(clave, { perfilId: clave, nombre, piezas: 0, metros: 0, ids: [], tipos: new Map() });
    }
    const g = grupos.get(clave);
    g.piezas += 1;
    g.metros += p.largo ?? 0;
    g.ids.push(p.id);
    const tipo = NOMBRE_TIPO_PIEZA[p.tipo] ?? p.tipo;
    g.tipos.set(tipo, (g.tipos.get(tipo) ?? 0) + 1);
  });
  return [...grupos.values()]
    .map((g) => ({ ...g, metros: Number(g.metros.toFixed(3)), tipos: [...g.tipos].map(([nombre, cantidad]) => ({ nombre, cantidad })) }))
    .sort((a, b) => b.metros - a.metros);
}

/**
 * ¿Ya está en la lista un perfil igual (mismo nombre y largo de barra)? Así "perfil nuevo" no lo repite.
 * @returns el perfil de la lista o null
 */
export function perfilIgualEnLaLista(catalogo, perfil) {
  const nombre = nombrePerfil(perfil).toLowerCase();
  return catalogo.find((i) => i.categoria === 'hierro' && nombrePerfil(i).toLowerCase() === nombre && i.largoBarra === perfil.largoBarra) ?? null;
}

/** El próximo id libre de la lista ("perfil-17"). */
export function idDePerfilNuevo(catalogo) {
  const usados = new Set(catalogo.map((i) => i.id));
  let n = 1;
  while (usados.has(`perfil-${n}`)) n++;
  return `perfil-${n}`;
}

/**
 * v1.203: un perfil nuevo para cargar, copiando las medidas de `base` (o el de fábrica): sin id, precios ni aviso de
 * precio. Lo usan los tres lugares con "＋ Perfil nuevo" (componentes/PerfilNuevo.jsx).
 */
export function perfilNuevoDesde(base, deFabrica) {
  const medidas = Object.fromEntries(Object.entries(base ?? deFabrica).filter(([k]) => !['id', 'precios', 'revisarPrecio', 'precio', 'sinPrecio', 'proveedorDelPrecio', 'idProveedorDelPrecio'].includes(k)));
  return { ...deFabrica, ...medidas };
}

