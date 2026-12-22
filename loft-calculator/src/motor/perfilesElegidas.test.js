// Tests de los perfiles de las piezas elegidas (v1.189). Correr con: npm test
import { describe, it, expect } from 'vitest';
import { generarEstructura, listarPiezas } from './estructura.js';
import { CATALOGO_INICIAL } from './presupuesto.js';
import { normalizarCatalogo } from './migracion.js';
import { PARAMS_INICIALES as P } from './parametrosIniciales.js';
import { perfilesDeLasElegidas, perfilIgualEnLaLista, idDePerfilNuevo } from './perfilesElegidas.js';
import { nombrePerfil } from './perfiles.js';

const catalogo = normalizarCatalogo(CATALOGO_INICIAL);
const piezas = listarPiezas(generarEstructura(P, []));

describe('perfilesDeLasElegidas', () => {
  it('agrupa por perfil, cuenta metros y dice el tipo de cada pieza', () => {
    const columnas = piezas.filter((p) => p.tipo === 'columna').slice(0, 2);
    const correas = piezas.filter((p) => p.tipo === 'correa-techo').slice(0, 3);
    const grupos = perfilesDeLasElegidas([...columnas, ...correas], catalogo);
    expect(grupos.reduce((a, g) => a + g.piezas, 0)).toBe(5);
    const deCorreas = grupos.find((g) => g.tipos.some((t) => /correa/i.test(t.nombre)));
    expect(deCorreas.nombre).toMatch(/Perfil C|Caño/);
    expect(deCorreas.ids).toEqual(expect.arrayContaining(correas.map((p) => p.id)));
    // de la que más metros tiene a la que menos
    expect(grupos[0].metros).toBeGreaterThanOrEqual(grupos.at(-1).metros);
  });

  it('el perfil cambiado a mano manda (perfilPared editada a mano)', () => {
    const otro = catalogo.find((i) => i.categoria === 'hierro' && nombrePerfil(i) === 'Caño estructural 80x80x2.0');
    const correa = { ...piezas.find((p) => p.tipo === 'correa-techo'), perfilPared: otro.id, ladoPared: 'editada a mano' };
    expect(perfilesDeLasElegidas([correa], catalogo)[0].nombre).toBe('Caño estructural 80x80x2.0');
  });
});

describe('perfil nuevo desde las elegidas', () => {
  it('no repite uno que ya está (mismo nombre y barra) y da un id libre', () => {
    const c80 = catalogo.find((i) => i.categoria === 'hierro' && nombrePerfil(i) === 'Caño estructural 80x80x2.0');
    expect(perfilIgualEnLaLista(catalogo, { tipo: 'cuadrado', a: 80, b: 80, espesor: 2, largoBarra: c80.largoBarra })?.id).toBe(c80.id);
    expect(perfilIgualEnLaLista(catalogo, { tipo: 'cajon', a: 80, b: 40, c: 15, espesor: 1.6, largoBarra: 6 })).toBeNull();
    const id = idDePerfilNuevo(catalogo);
    expect(catalogo.some((i) => i.id === id)).toBe(false);
  });
});
