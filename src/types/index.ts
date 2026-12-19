export interface Mesa {
  id: string;
  numeroMesa: number; // Número de mesa para mostrar al usuario
  nombreCliente?: string; // Nombre opcional del cliente
  estado: 'libre' | 'ocupada';
  pedido: PedidoItem[];
  total: number;
  metodoPago?: 'efectivo' | 'transferencia';
  hora?: Date;
  eliminando?: boolean;
}

export interface PedidoItem {
  productoId: string;
  nombre: string;
  cantidad: number;
  precioUnitario: number;
  total: number;
}

export interface PedidoParaLlevar {
  id: string;
  pedido: PedidoItem[];
  total: number;
  metodoPago: 'efectivo' | 'transferencia';
  hora: Date;
}

export type ProductoCategoria = 'Meriendas' | 'Bebidas' | 'Infusiones' | 'Comidas saladas' | 'Masas dulces' | 'Otros';

export interface Producto {
  id: string;
  nombre: string;
  precio: number;
  stock?: number; // Stock es opcional
  categoria: ProductoCategoria;
}

export interface Venta {
  id: string;
  tipo: 'mesa' | 'para_llevar';
  detalles: PedidoItem[];
  total: number;
  metodoPago: 'efectivo' | 'transferencia';
  hora: Date;
  mesaId?: string;
  /** Número visible de la mesa al momento de la venta (ventas nuevas). */
  numeroMesa?: number;
}

export interface User {
  uid: string;
  email: string;
}

export interface AppState {
  user: User | null;
  mesas: Mesa[];
  productos: Producto[];
  ventas: Venta[];
  pedidosParaLlevar: PedidoParaLlevar[];
  totalVendidoHoy: number;
  totalEfectivo: number;
  totalTransferencia: number;
}