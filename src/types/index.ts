export interface Mesa {
  id: string;
  numero: number;
  estado: 'disponible' | 'ocupada';
  capacidad?: number;
  codigo: string;              // ✨ Código único de mesa (4 dígitos)
  sesionActiva?: string | null; // ✨ ID de sesión activa
  ultimaActividad?: Date | null; // ✨ Última actividad
  activa: boolean;             // ✨ Mesa activa/inactiva
  ubicacion?: string;          // ✨ Descripción de ubicación
}

// ✨ NUEVO: Interface para credenciales de mesa
export interface MesaCredencial {
  id: string;
  mesaId: string;
  numeroMesa: number;
  codigoUnico: string;         // ✨ Código único de 4 dígitos
  credencial: string;          // ✨ Credencial alfanumérica de 8 caracteres
  fechaCreacion: Date;
  activa: boolean;
  ubicacion?: string;
}

// ✨ NUEVO: Interface para sesiones
export interface SesionMesa {
  id: string;
  mesaId: string;
  codigo: string;
  inicioSesion: Date;
  ultimaActividad: Date;
  estado: 'activa' | 'finalizada' | 'expirada';
  pedidos: string[]; // Array de IDs de pedidos
  clienteInfo?: {
    ip?: string;
    userAgent?: string;
  };
}

export interface Categoria {
  id: string;
  nombre: string;
  descripcion?: string;
  orden: number;
}

export interface Producto {
  id: string;
  nombre: string;
  descripcion: string;
  precio: number;
  imagen: string;
  categoriaId: string;
  activo: boolean;
  stock?: number;
}

export interface ItemPedido {
  id?: string;
  productoId: string;
  nombre: string;
  precio: number;
  cantidad: number;
  subtotal: number;
}

export interface Pedido {
  id: string;
  mesaId: string;
  numeroMesa: number;
  items: ItemPedido[];
  total: number;
  metodoPago: 'efectivo' | 'transferencia' | 'mercadopago';
  estado: 'pendiente' | 'preparando' | 'listo' | 'entregado' | 'cancelado';
  fechaCreacion: Date;
  fechaActualizacion?: Date;
  observaciones?: string;
  itemsCount?: number;
}

export interface Venta {
  id: string;
  pedidoId: string;
  adminId: string;
  adminNombre: string;
  mesaId: string;
  numeroMesa: number;
  items: ItemPedido[];
  total: number;
  metodoPago: string;
  fecha: Date;
  mes: string; // formato: "2024-01"
  año: number;
  itemsCount?: number;
}

export interface Usuario {
  id: string;
  email: string;
  nombre: string;
  rol: 'admin' | 'cliente';
  activo: boolean;
}

export interface DashboardStats {
  ventasDelMes: number;
  ventasDelDia: number;
  pedidosPendientes: number;
  mesasOcupadas: number;
  productoMasVendido: {
    nombre: string;
    cantidad: number;
  };
  ventasPorAdmin: {
    [adminId: string]: {
      nombre: string;
      total: number;
      ventas: number;
    };
  };
}