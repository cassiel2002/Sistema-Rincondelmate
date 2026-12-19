import { create } from 'zustand';
import { AppState, Mesa, Producto, Venta, PedidoParaLlevar, User } from '../types';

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
    mesas: [...state.mesas, mesa]
  })),
  
  updateMesa: (mesa) => set((state) => ({
    mesas: state.mesas.map(m => m.id === mesa.id ? mesa : m)
  })),
  
  deleteMesa: (id) => set((state) => ({
    mesas: state.mesas.filter(m => m.id !== id)
  })),
  
  setProductos: (productos) => set({ productos }),
  
  addProducto: (producto) => set((state) => ({
    productos: [...state.productos, producto]
  })),
  
  updateProducto: (producto) => set((state) => ({
    productos: state.productos.map(p => p.id === producto.id ? producto : p)
  })),
  
  deleteProducto: (id) => set((state) => ({
    productos: state.productos.filter(p => p.id !== id)
  })),
  
  setVentas: (ventas) => {
    set({ ventas });
    get().updateTotales();
  },
  
  addVenta: (venta) => {
    // Validar que la venta tenga una fecha válida
    if (!venta.hora || isNaN(new Date(venta.hora).getTime())) {
      console.error('❌ Intento de agregar venta con fecha inválida:', venta);
      return;
    }
    
    console.log('✅ Agregando venta al store:', venta);
    set((state) => ({ ventas: [...state.ventas, venta] }));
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
    const { ventas } = get();
    
    // Obtener la fecha de hoy en formato local
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
    const todayEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
    
    console.log('📊 Calculando totales del día:', {
      todayStart: todayStart.toISOString(),
      todayEnd: todayEnd.toISOString(),
      totalVentas: ventas.length
    });
    
    const ventasHoy = ventas.filter(v => {
      // Asegurarse de que v.hora sea un objeto Date válido
      let ventaDate: Date;
      
      if (v.hora instanceof Date) {
        ventaDate = v.hora;
      } else if (typeof v.hora === 'string') {
        ventaDate = new Date(v.hora);
      } else if (v.hora && typeof v.hora === 'object' && 'toDate' in v.hora) {
        // Es un Timestamp de Firestore
        ventaDate = (v.hora as any).toDate();
      } else if (v.hora && typeof v.hora === 'object' && 'seconds' in v.hora) {
        // Es un objeto con seconds (formato Firestore serializado)
        ventaDate = new Date((v.hora as any).seconds * 1000);
      } else {
        console.warn('⚠️ Formato de fecha no reconocido:', v.hora);
        return false;
      }
      
      // Verificar que la fecha sea válida
      if (isNaN(ventaDate.getTime())) {
        console.warn('⚠️ Fecha inválida para venta:', v.id, v.hora);
        return false;
      }
      
      const isToday = ventaDate >= todayStart && ventaDate <= todayEnd;
      
      return isToday;
    });
    
    console.log('📊 Ventas de hoy encontradas:', ventasHoy.length);
    
    const totalVendidoHoy = ventasHoy.reduce((sum, v) => sum + (v.total || 0), 0);
    const totalEfectivo = ventasHoy
      .filter(v => v.metodoPago === 'efectivo')
      .reduce((sum, v) => sum + (v.total || 0), 0);
    const totalTransferencia = ventasHoy
      .filter(v => v.metodoPago === 'transferencia')
      .reduce((sum, v) => sum + (v.total || 0), 0);
    
    console.log('💰 Totales calculados:', { totalVendidoHoy, totalEfectivo, totalTransferencia });
    
    set({ totalVendidoHoy, totalEfectivo, totalTransferencia });
  }
}));