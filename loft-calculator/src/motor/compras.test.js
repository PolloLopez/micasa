// Tests de las compras hechas y los contratistas (v1.69). Correr con: npm test
import { describe, it, expect } from 'vitest';
import { seguimientoDe, esParteDeMateriales, partesDeCompras, comprasFiltradas, proveedoresDeCompras, SIN_PARTE, compraNueva, renglonNuevo, cuentasDeCompra, resumenDeCompras, trabajosPorContratista,
  contratistasDesdeQuien, errorDeCompra, contratistaNuevo } from './compras.js';
import { completarSeguimiento, validarSeguimiento, cuentasDelRubro, resumenSeguimiento } from './seguimiento.js';

const lista = [
  { clave: 'cemento', nombre: 'Cemento', cantidad: 20, unidad: 'bolsas', precio: 12000, subtotal: 240000 },
  { clave: 'perfil-1', nombre: 'Caño 80x80x2.0', cantidad: 22, unidad: 'barra', precio: 90000, subtotal: 1980000 },
];

describe('compras hechas', () => {
  it('una compra por material descuenta cantidad y plata de lo que falta', () => {
    const c = { ...compraNueva([], '2026-11-01'), proveedor: 'Corralón', renglones: [
      { ...renglonNuevo([], lista[0]), cantidad: 12, monto: 150000, para: 'Pilotines' },
    ] };
    const r = resumenDeCompras(lista, [c], 2220000);
    expect(r.gastado).toBe(150000);
    expect(r.materiales[0]).toMatchObject({ comprado: 12, faltaCantidad: 8, faltaMonto: 96000 });
    expect(r.falta).toBe(2220000 - 12 * 12000); // lo comprado se descuenta a precio del presupuesto
  });
  it('un ticket suelto descuenta plata del total; lo de más no resta de otros materiales', () => {
    const ticket = { ...compraNueva([]), renglones: [{ ...renglonNuevo([]), nombre: 'Fierros varios', monto: 500000 }] };
    const deMas = { ...compraNueva([ticket]), renglones: [{ ...renglonNuevo([], lista[1]), cantidad: 30, monto: 2700000 }] };
    const r = resumenDeCompras(lista, [ticket, deMas], 2220000);
    expect(r.materiales[1].faltaCantidad).toBe(0);
    expect(r.falta).toBe(Math.max(0, 2220000 - 1980000 - 500000));
  });
  it('pagada entera de fábrica; si no, lo que falta pagar', () => {
    const c = { ...compraNueva([]), renglones: [{ ...renglonNuevo([]), monto: 1000 }] };
    expect(cuentasDeCompra(c)).toEqual({ total: 1000, pagado: 1000, falta: 0 });
    expect(cuentasDeCompra({ ...c, pagada: false, faltaPagar: 400 })).toEqual({ total: 1000, pagado: 600, falta: 400 });
    expect(errorDeCompra({ ...c, fecha: 'ayer' })).toBe('Fecha inválida');
    expect(errorDeCompra(c)).toBeNull();
  });
});

describe('contratistas', () => {
  const rubros = [
    { id: 1, nombre: 'Pilotines', origen: '', quien: 'Jose', pagos: [{ id: 1, fecha: '2026-11-01', monto: 300, medio: 'efectivo', nota: '' }], presupuestado: 900, contratado: null },
    { id: 2, nombre: 'Pilar de luz', origen: '', quien: 'jose ', pagos: [], presupuestado: 100, contratado: null },
    { id: 3, nombre: 'Materiales — Centro', origen: 'proveedor:prov-1', quien: 'Centro', pagos: [], presupuestado: 0, contratado: null },
    { id: 4, nombre: 'Electricidad', origen: '', quien: '', pagos: [], presupuestado: 50, contratado: null },
  ];
  it('los proyectos de antes arman la lista con los nombres de "Quién" (no los proveedores de materiales)', () => {
    const { contratistas, rubros: r } = contratistasDesdeQuien(rubros);
    expect(contratistas.map((c) => c.nombre)).toEqual(['Jose']);
    expect(r.map((x) => x.contratista)).toEqual([1, 1, null, null]);
    const s = completarSeguimiento({ rubros });
    expect(s.contratistas).toHaveLength(1);
    expect(validarSeguimiento(s)).toEqual({});
  });
  it('los trabajos agrupados por contratista con lo contratado, pagado y lo que falta', () => {
    const s = completarSeguimiento({ rubros });
    const grupos = trabajosPorContratista(s, (r) => cuentasDelRubro(r, []));
    expect(grupos.map((g) => [g.contratista?.nombre ?? 'Sin asignar', g.trabajos.length, g.contratado, g.pagado, g.falta]))
      .toEqual([['Jose', 2, 1000, 300, 700], ['Sin asignar', 1, 50, 0, 50]]);
    expect(contratistaNuevo(s.contratistas).id).toBe(2);
  });
});

describe('v1.70: proveedores descartados', () => {
  it('no cuentan para el presupuesto ni el más barato; se guardan con sus precios', async () => {
    const { proveedoresDe, todosLosProveedores, aplicarProveedor, MAS_BARATO, conProveedores } = await import('./proveedores.js');
    const catalogo = conProveedores([{ id: 'cemento', categoria: 'unidad', nombre: 'Cemento', precios: { a: { efectivo: 100 }, b: { efectivo: 50 } } }],
      [{ id: 'a', categoria: 'proveedor', nombre: 'Centro' }, { id: 'b', categoria: 'proveedor', nombre: 'Vastek', descartado: true },
        { id: 'cemento', precios: { a: { efectivo: 100 }, b: { efectivo: 50 } } }]);
    expect(proveedoresDe(catalogo).map((p) => p.nombre)).toEqual(['Centro']);
    expect(todosLosProveedores(catalogo)).toHaveLength(2);
    // El más barato no mira al descartado (que lo tenía a 50); el elegido descartado pasa al primero que queda.
    expect(aplicarProveedor(catalogo, MAS_BARATO).find((i) => i.id === 'cemento').precio).toBe(100);
    expect(aplicarProveedor(catalogo, 'b').find((i) => i.id === 'cemento').precio).toBe(100);
    expect(catalogo.find((i) => i.id === 'cemento').precios.b.efectivo).toBe(50); // sus precios siguen guardados
  });
});

describe('v1.147: compras por parte de la obra y por proveedor', () => {
  const compras = [
    { id: 1, fecha: '2026-11-20', proveedor: 'Rionda', renglones: [{ id: 1, para: 'Estructura', monto: 1000 }, { id: 2, para: 'Pilotines', monto: 300 }] },
    { id: 2, fecha: '2026-12-08', proveedor: 'Gowland Corralón', renglones: [{ id: 1, para: 'Pozo séptico', monto: 500 }, { id: 2, para: 'pozo séptico ', monto: 200 }] },
    { id: 3, fecha: '2026-12-09', proveedor: '', renglones: [{ id: 1, para: '', monto: 50 }] },
  ];
  it('las partes con lo gastado (sin importar mayúsculas ni espacios), de mayor a menor', () => {
    expect(partesDeCompras(compras).map((g) => [g.para, g.total, g.proveedores])).toEqual([
      ['Estructura', 1000, ['Rionda']], ['Pozo séptico', 700, ['Gowland Corralón']], ['Pilotines', 300, ['Rionda']], [SIN_PARTE, 50, []]]);
  });
  it('filtrar por parte y por proveedor: solo los renglones de esa parte, con su total', () => {
    const pozo = comprasFiltradas(compras, 'Pozo séptico');
    expect(pozo.map((x) => [x.compra.id, x.totalParte])).toEqual([[2, 700]]);
    expect(comprasFiltradas(compras, null, 'Rionda').map((x) => x.compra.id)).toEqual([1]);
    expect(comprasFiltradas(compras, 'Pilotines', 'Gowland Corralón')).toEqual([]);
    expect(comprasFiltradas(compras, SIN_PARTE).map((x) => x.compra.id)).toEqual([3]);
    expect(proveedoresDeCompras(compras)).toEqual(['Gowland Corralón', 'Rionda']);
  });
});

describe('v1.222: trabajos en Avance y contratistas, materiales en Finanzas', () => {
  const rubro = (id, origen, pagos = []) => ({ ...completarSeguimiento({ rubros: [{ id, nombre: `r${id}`, origen, quien: id === 2 ? 'SEF' : '', pagos }] }).rubros[0] });
  const seguimiento = {
    rubros: [rubro(1, '', [{ id: 1, fecha: '2026-12-04', monto: 800000, medio: 'transferencia', nota: '' }]), rubro(2, 'proveedor:prov-5'), rubro(3, 'manoDeObra:8'), rubro(4, 'instalacion:electrica')],
    compras: [{ id: 1, fecha: '2026-12-22', proveedor: 'SEF', nota: '', pagada: true, faltaPagar: 0, renglones: [{ id: 1, material: '', nombre: 'Discos', cantidad: 1, unidad: 'u', monto: 25000, para: '' }] }],
    contratistas: [],
  };
  it('separa los rubros: los de proveedor e instalación son materiales', () => {
    expect(seguimientoDe(seguimiento, 'trabajos').rubros.map((r) => r.id)).toEqual([1, 3]);
    expect(seguimientoDe(seguimiento, 'materiales').rubros.map((r) => r.id)).toEqual([2, 4]);
  });
  it('los trabajos no suman compras; los materiales sí; entre los dos, lo mismo que todo junto', () => {
    const pagado = (s) => resumenSeguimiento(s, []).pagado;
    expect(pagado(seguimientoDe(seguimiento, 'trabajos'))).toBe(800000);
    expect(pagado(seguimientoDe(seguimiento, 'materiales'))).toBe(25000);
    expect(pagado(seguimiento)).toBe(825000);
  });
  it('las partes del presupuesto se separan igual', () => {
    expect(['materiales', 'proveedor:prov-3', 'instalacion:agua', 'manoDeObra:1', 'manoDeObra'].map((o) => esParteDeMateriales({ origen: o })))
      .toEqual([true, true, true, false, false]);
  });
});
