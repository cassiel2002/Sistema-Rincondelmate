import { describe, it, expect } from 'vitest';
import {
  agregarAlPedido,
  cambiarCantidadPedido,
  cambiarPrecioPedido,
  totalPedido,
  unidadesPedido,
  filtrarProductos,
  categoriasDisponibles,
} from '../pedidoUtils';
import { Producto } from '../../../types';

const cafe: Producto = { id: 'c', nombre: 'Café con leche', precio: 2000, categoria: 'Infusiones', stock: 10 };
const medialuna: Producto = { id: 'm', nombre: 'Medialuna', precio: 600, categoria: 'Masas dulces' };
const tostado: Producto = { id: 't', nombre: 'Tostado J&Q', precio: 4500, categoria: 'Comidas saladas' };

describe('pedido', () => {
  it('agrega y suma cantidades sin mutar', () => {
    const p0 = agregarAlPedido([], cafe);
    const p1 = agregarAlPedido(p0, cafe);
    const p2 = agregarAlPedido(p1, medialuna);
    expect(p0).toHaveLength(1);
    expect(p1[0]).toMatchObject({ cantidad: 2, total: 4000 });
    expect(totalPedido(p2)).toBe(4600);
    expect(unidadesPedido(p2)).toBe(3);
  });

  it('cantidad 0 quita el producto', () => {
    const p = agregarAlPedido([], cafe);
    expect(cambiarCantidadPedido(p, 'c', 0)).toEqual([]);
    expect(cambiarCantidadPedido(p, 'c', 3)[0].total).toBe(6000);
  });

  it('el precio solo acepta positivos y recalcula el total', () => {
    const p = cambiarCantidadPedido(agregarAlPedido([], cafe), 'c', 2);
    expect(cambiarPrecioPedido(p, 'c', 1500)[0].total).toBe(3000);
    expect(cambiarPrecioPedido(p, 'c', 0)).toBe(p);
    expect(cambiarPrecioPedido(p, 'c', NaN)).toBe(p);
  });
});

describe('búsqueda y categorías', () => {
  const productos = [cafe, medialuna, tostado, { id: 'x', nombre: 'Agua', precio: 1000 } as Producto];
  it('busca sin tildes ni mayúsculas', () => {
    expect(filtrarProductos(productos, 'CAFE', null).map(p => p.id)).toEqual(['c']);
    expect(filtrarProductos(productos, '  tost ', null).map(p => p.id)).toEqual(['t']);
  });
  it('filtra por categoría (sin categoría = Otros)', () => {
    expect(filtrarProductos(productos, '', 'Masas dulces').map(p => p.id)).toEqual(['m']);
    expect(filtrarProductos(productos, '', 'Otros').map(p => p.id)).toEqual(['x']);
  });
  it('ordena categorías de forma fija', () => {
    expect(categoriasDisponibles(productos)).toEqual(['Infusiones', 'Masas dulces', 'Comidas saladas', 'Otros']);
  });
});
