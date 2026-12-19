import { PedidoItem, Producto } from '../../types';

/** Suma 1 unidad del producto al pedido (o lo agrega). No muta el array. */
export const agregarAlPedido = (pedido: PedidoItem[], producto: Producto): PedidoItem[] => {
  const existente = pedido.find(item => item.productoId === producto.id);
  if (existente) {
    return pedido.map(item =>
      item.productoId === producto.id
        ? { ...item, cantidad: item.cantidad + 1, total: (item.cantidad + 1) * item.precioUnitario }
        : item
    );
  }
  return [
    ...pedido,
    {
      productoId: producto.id,
      nombre: producto.nombre,
      precioUnitario: producto.precio,
      cantidad: 1,
      total: producto.precio
    }
  ];
};

/** Cambia la cantidad; con 0 o menos quita el producto. */
export const cambiarCantidadPedido = (pedido: PedidoItem[], productoId: string, cantidad: number): PedidoItem[] => {
  if (cantidad <= 0) return pedido.filter(item => item.productoId !== productoId);
  return pedido.map(item =>
    item.productoId === productoId ? { ...item, cantidad, total: cantidad * item.precioUnitario } : item
  );
};

/** Cambia el precio unitario (solo valores positivos). */
export const cambiarPrecioPedido = (pedido: PedidoItem[], productoId: string, precio: number): PedidoItem[] => {
  if (!(precio > 0)) return pedido;
  return pedido.map(item =>
    item.productoId === productoId ? { ...item, precioUnitario: precio, total: item.cantidad * precio } : item
  );
};

export const totalPedido = (pedido: PedidoItem[]): number =>
  pedido.reduce((sum, item) => sum + (Number(item.total) || 0), 0);

export const unidadesPedido = (pedido: PedidoItem[]): number =>
  pedido.reduce((sum, item) => sum + (Number(item.cantidad) || 0), 0);

/** Búsqueda sin distinguir mayúsculas ni tildes ("cafe" encuentra "Café"). */
export const normalizarTexto = (texto: string): string =>
  texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

export const filtrarProductos = (productos: Producto[], busqueda: string, categoria: string | null): Producto[] => {
  const q = normalizarTexto(busqueda);
  return productos.filter(p => {
    if (categoria && (p.categoria || 'Otros') !== categoria) return false;
    return !q || normalizarTexto(p.nombre).includes(q);
  });
};

/** Categorías presentes en los productos, en un orden fijo y amigable. */
const ORDEN_CATEGORIAS: string[] = ['Infusiones', 'Bebidas', 'Meriendas', 'Masas dulces', 'Comidas saladas', 'Otros'];
export const categoriasDisponibles = (productos: Producto[]): string[] => {
  const presentes = new Set<string>(productos.map(p => p.categoria || 'Otros'));
  const conocidas = ORDEN_CATEGORIAS.filter(c => presentes.has(c));
  const extra = [...presentes].filter(c => !ORDEN_CATEGORIAS.includes(c)).sort();
  return [...conocidas, ...extra];
};

export const formatoPesos = (n: number): string => `$${(Number(n) || 0).toFixed(2)}`;
