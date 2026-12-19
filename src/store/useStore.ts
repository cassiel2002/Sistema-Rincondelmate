import { create } from 'zustand';
import { AppState, Mesa, Producto, Venta, PedidoParaLlevar, User } from '../types';
import { getPeriodoRange, isWithinRange } from '../utils/dates';
import { calcularTotales, getFechaVenta } from '../utils/ventas';

interface StoreActions {
  setUser: (user: User | null) => void;
  setMesas: (mesas: Mesa[]) => void;
  addMesa: (mesa: Mesa) => void;
  updateMesa: (mesa: Mesa) => void;
  deleteMesa: (id: string) => void;
  setProductos: (productos: Producto[]) => void;
  addProducto: (producto: Producto) => void;
  updateProducto: (producto: Producto) => void;
  deleteProducto: (id: string) => void;
  setProductoStock: (id: string, stock: number) => void;
  setVentas: (ventas: Venta[]) => void;
  addVenta: (venta: Venta) => void;
  updateVenta: (venta: Venta) => void;
  deleteVenta: (id: string) => void;
  setPedidosParaLlevar: (pedidos: PedidoParaLlevar[]) => void;
  addPedidoParaLlevar: (pedido: PedidoParaLlevar) => void;
  updatePedidoParaLlevar: (pedido: PedidoParaLlevar) => void;
  deletePedidoParaLlevar: (id: string) => void;
  updateTotales: () => void;
}

export const useStore = create<AppState & StoreActions>((set, get) => ({
  user: null,
  mesas: [],
  productos: [],
  ventas: [],
  pedidosParaLlevar: [],
  totalVendidoHoy: 0,
  totalEfectivo: 0,
  totalTransferencia: 0,

  setUser: (user) => set({ user }),
  
  setMesas: (mesas) => set({ mesas }),
  
  addMesa: (mesa) => set((state) => ({
    mesas: state.mesas.some(m => m.id === mesa.id)
      ? state.mesas.map(m => m.id === mesa.id ? mesa : m)
      : [...state.mesas, mesa]
  })),
  
  updateMesa: (mesa) => set((state) => ({
    mesas: state.mesas.map(m => m.id === mesa.id ? mesa : m)
  })),
  
  deleteMesa: (id) => set((state) => ({
    mesas: state.mesas.filter(m => m.id !== id)
  })),
  
  setProductos: (productos) => set({ productos }),
  
  // Upsert: con las suscripciones en tiempo real el documento puede llegar
  // antes que la confirmación local, y no debe quedar duplicado.
  addProducto: (producto) => set((state) => ({
    productos: state.productos.some(p => p.id === producto.id)
      ? state.productos.map(p => p.id === producto.id ? producto : p)
      : [...state.productos, producto]
  })),
  
  updateProducto: (producto) => set((state) => ({
    productos: state.productos.map(p => p.id === producto.id ? producto : p)
  })),
  
  deleteProducto: (id) => set((state) => ({
    productos: state.productos.filter(p => p.id !== id)
  })),
  
  setProductoStock: (id, stock) => set((state) => ({
    productos: state.productos.map(p => p.id === id ? { ...p, stock } : p)
  })),

  setVentas: (ventas) => {
    set({ ventas });
    get().updateTotales();
  },
  
  addVenta: (venta) => {
    // Validar que la venta tenga una fecha válida
    if (!getFechaVenta(venta)) {
      console.error('Intento de agregar venta con fecha inválida:', venta);
      return;
    }
    set((state) => ({
      ventas: state.ventas.some(v => v.id === venta.id)
        ? state.ventas.map(v => v.id === venta.id ? venta : v)
        : [...state.ventas, venta]
    }));
    get().updateTotales();
  },
  
  updateVenta: (venta) => {
    set((state) => ({
      ventas: state.ventas.map(v => v.id === venta.id ? venta : v)
    }));
    get().updateTotales();
  },
  
  deleteVenta: (id) => {
    set((state) => ({
      ventas: state.ventas.filter(v => v.id !== id)
    }));
    get().updateTotales();
  },
  
  setPedidosParaLlevar: (pedidos) => {
    set({ pedidosParaLlevar: pedidos });
    get().updateTotales();
  },
  
  addPedidoParaLlevar: (pedido) => {
    set((state) => ({
      pedidosParaLlevar: [...state.pedidosParaLlevar, pedido]
    }));
    get().updateTotales();
  },

  updatePedidoParaLlevar: (pedido) => {
    set((state) => ({
      pedidosParaLlevar: state.pedidosParaLlevar.map(p => p.id === pedido.id ? pedido : p)
    }));
    get().updateTotales();
  },
  
  deletePedidoParaLlevar: (id) => {
    set((state) => ({
      pedidosParaLlevar: state.pedidosParaLlevar.filter(p => p.id !== id)
    }));
    get().updateTotales();
  },
  
  updateTotales: () => {
    // Totales del día en HORA LOCAL (00:00 a 23:59:59.999)
    const hoy = getPeriodoRange('dia');
    const ventasHoy = get().ventas.filter(v => {
      const fecha = getFechaVenta(v);
      return fecha !== null && isWithinRange(fecha, hoy);
    });
    const { total, efectivo, transferencia } = calcularTotales(ventasHoy);
    set({ totalVendidoHoy: total, totalEfectivo: efectivo, totalTransferencia: transferencia });
  }
}));