// ==========================================================
// tresD/carpinteria3d.js (v1.187): la carpintería de una abertura en el 3D —
// marco, perfiles entre bloques, hojas (las corredizas, una adelante y otra
// atrás), vidrios, repartidores y las ciegas. Las medidas salen de
// motor/carpinteria.js (las mismas del dibujo de la ficha).
// ==========================================================

import * as THREE from 'three';
import { armarCarpinteria, completarCarpinteria, MARCO, VARILLA } from '../motor/carpinteria.js';
import { materialDeColor } from '../interiores3d.js';

const FONDO_MARCO = 0.07; // m: lo que mide el marco de adentro hacia afuera
const FONDO_HOJA = 0.035;
const CORRE = 0.018; // m: lo que se separan, en profundidad, las hojas de una corrediza

/** Un poco más claro, para la hoja ciega (que se distinga del marco). */
function aclarar(hex, k = 0.35) {
  const n = parseInt(hex.slice(1), 16);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(v + (255 - v) * k));
  return `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

/**
 * El grupo de la carpintería (en coordenadas de la abertura: x a lo largo de la pared, y para arriba, z hacia afuera;
 * centrado en el medio del hueco).
 * @param op         la abertura
 * @param vidrio     material del vidrio
 * @param resaltado  material para el marco si la abertura está elegida (o null)
 * @param espejo     true si el x de la escena va al revés que "de izquierda a derecha vista desde afuera"
 */
export function carpinteria3D(op, vidrio, resaltado = null, espejo = false) {
  const c = completarCarpinteria(op.carpinteria, op.tipo);
  const { bloques, parantes } = armarCarpinteria(c, op.ancho, op.alto);
  const grupo = new THREE.Group();
  const marco = resaltado ?? materialDeColor(c.color, { metal: 0.3, aspereza: 0.5 });
  const ciega = materialDeColor(aclarar(c.color), { metal: 0.1, aspereza: 0.6 });
  const X = (x) => (espejo ? op.ancho / 2 - x : x - op.ancho / 2);
  const Y = (y) => y - op.alto / 2;
  const caja = (x0, y0, x1, y1, fondo, z, material) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(Math.max(0.002, Math.abs(x1 - x0)), Math.max(0.002, y1 - y0), fondo), material);
    m.position.set((X(x0) + X(x1)) / 2, (Y(y0) + Y(y1)) / 2, z);
    m.userData.idAbertura = op.id;
    grupo.add(m);
    return m;
  };
  // Marco perimetral (4 lados) y los perfiles entre bloques.
  const [W, H] = [op.ancho, op.alto];
  caja(0, 0, W, MARCO, FONDO_MARCO, 0, marco);
  caja(0, H - MARCO, W, H, FONDO_MARCO, 0, marco);
  caja(0, MARCO, MARCO, H - MARCO, FONDO_MARCO, 0, marco);
  caja(W - MARCO, MARCO, W, H - MARCO, FONDO_MARCO, 0, marco);
  parantes.forEach(([x0, y0, x1, y1]) => caja(x0, y0, x1, y1, FONDO_MARCO, 0, marco));
  bloques.forEach((b) => {
    b.hojasDibujo.forEach((h) => {
      const z = b.tipo === 'corrediza' ? (h.adelante ? CORRE : -CORRE) : 0;
      // El marco de la hoja (no en un paño fijo: el vidrio va al marco).
      if (h.marco > 0) {
        caja(h.x0, h.y0, h.x1, h.y0 + h.marco, FONDO_HOJA, z, marco);
        caja(h.x0, h.y1 - h.marco, h.x1, h.y1, FONDO_HOJA, z, marco);
        caja(h.x0, h.y0 + h.marco, h.x0 + h.marco, h.y1 - h.marco, FONDO_HOJA, z, marco);
        caja(h.x1 - h.marco, h.y0 + h.marco, h.x1, h.y1 - h.marco, FONDO_HOJA, z, marco);
      }
      // El vidrio (o la placa de la ciega) y los repartidores entre los vidrios.
      h.vidrios.forEach(([x0, y0, x1, y1]) => caja(x0, y0, x1, y1, b.tipo === 'ciega' ? 0.03 : 0.006, z, b.tipo === 'ciega' ? ciega : vidrio));
      const columnas = new Set(h.vidrios.map(([x0]) => x0));
      const filas = new Set(h.vidrios.map(([, y0]) => y0));
      const [vx0, vy0] = [Math.min(...h.vidrios.map((v) => v[0])), Math.min(...h.vidrios.map((v) => v[1]))];
      const [vx1, vy1] = [Math.max(...h.vidrios.map((v) => v[2])), Math.max(...h.vidrios.map((v) => v[3]))];
      [...columnas].filter((x) => x > vx0 + 1e-6).forEach((x) => caja(x - VARILLA, vy0, x, vy1, 0.02, z, marco));
      [...filas].filter((y) => y > vy0 + 1e-6).forEach((y) => caja(vx0, y - VARILLA, vx1, y, 0.02, z, marco));
      // Una manija chica en las que abren (del lado contrario a las bisagras).
      if (['corrediza', 'batiente'].includes(b.tipo)) {
        const izq = b.tipo === 'batiente' ? (b.hojas === 1 ? b.abre === 'derecha' : h.x0 > (b.x0 + b.x1) / 2 - 1e-6) : !h.adelante;
        const xm = izq ? h.x0 + 0.06 : h.x1 - 0.06;
        caja(xm - 0.01, (h.y0 + h.y1) / 2 - 0.06, xm + 0.01, (h.y0 + h.y1) / 2 + 0.06, 0.05, z + 0.02, marco);
      }
    });
  });
  return grupo;
}
