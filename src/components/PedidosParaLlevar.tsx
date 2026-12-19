import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Minus, ShoppingCart, Search, X } from 'lucide-react';
import { useStore } from '../store/useStore';
import { Producto, PedidoItem } from '../types';
import { addVenta } from '../services/firebase';
import RemitoModal from './RemitoModal';

const PedidosParaLlevar: React.FC = () => {
  const { productos, addVenta: addVentaStore } = useStore();
  const [pedido, setPedido] = useState<PedidoItem[]>([]);
  const [metodoPago, setMetodoPago] = useState<'efectivo' | 'transferencia'>('efectivo');
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [showRemito, setShowRemito] = useState(false);

  // Filtrar productos por término de búsqueda
  const productosFiltrados = useMemo(() => {
    if (!searchTerm.trim()) return productos;
    
    return productos.filter(producto =>
      producto.nombre.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [productos, searchTerm]);

  const agregarProducto = async (producto: Producto) => {
    // Protección contra clicks múltiples
    if (isAddingProduct) return;
    
    setIsAddingProduct(true);
    
    try {
      const itemExistente = pedido.find(item => item.productoId === producto.id);
      const cantidadActual = itemExistente ? itemExistente.cantidad : 0;
      const nuevaCantidad = cantidadActual + 1;
      
      if (itemExistente) {
        setPedido(pedido.map(item =>
          item.productoId === producto.id
            ? { ...item, cantidad: nuevaCantidad, total: nuevaCantidad * item.precioUnitario }
            : item
        ));
      } else {
        setPedido([...pedido, {
          productoId: producto.id,
          nombre: producto.nombre,
          precioUnitario: producto.precio,
          cantidad: 1,
          total: producto.precio
        }]);
      }
      
      // Delay de protección (300ms)
      await new Promise(resolve => setTimeout(resolve, 300));
    } finally {
      setIsAddingProduct(false);
    }
  };

  const cambiarCantidad = (productoId: string, nuevaCantidad: number) => {
    if (nuevaCantidad <= 0) {
      setPedido(pedido.filter(item => item.productoId !== productoId));
    } else {
      setPedido(pedido.map(item =>
        item.productoId === productoId
          ? { ...item, cantidad: nuevaCantidad, total: nuevaCantidad * item.precioUnitario }
          : item
      ));
    }
  };

  const cambiarPrecio = (productoId: string, nuevoPrecio: number) => {
    if (nuevoPrecio > 0) {
      setPedido(pedido.map(item =>
        item.productoId === productoId
          ? { ...item, precioUnitario: nuevoPrecio, total: item.cantidad * nuevoPrecio }
          : item
      ));
    }
  };

  const total = pedido.reduce((sum, item) => sum + item.total, 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pedido.length === 0) {
      alert('Agrega al menos un producto al pedido');
      return;
    }

    try {
      // Descontar stock de productos
      console.log('📦 Descontando stock de productos...');
      const { updateProductoStock } = await import('../services/firebase');
      
      for (const item of pedido) {
        try {
          await updateProductoStock(item.productoId, item.cantidad);
          console.log(`✅ Stock actualizado para ${item.nombre}: -${item.cantidad}`);
        } catch (error) {
          console.warn(`⚠️ Error actualizando stock para ${item.nombre}:`, error);
        }
      }

      // Crear venta directamente (no pedido para llevar)
      const ventaData = {
        tipo: 'para_llevar' as const,
        detalles: pedido,
        total,
        metodoPago,
        hora: new Date()
      };

      console.log('📝 Creando venta para llevar:', ventaData);

      // Guardar como venta directamente
      const docRef = await addVenta(ventaData);
      const ventaCompleta = { id: docRef.id, ...ventaData };
      
      console.log('💾 Guardando en store:', ventaCompleta);
      addVentaStore(ventaCompleta);
      
      console.log('✅ Venta para llevar creada directamente:', docRef.id);
      
      // Limpiar el pedido
      setPedido([]);
      setMetodoPago('efectivo');
      alert('✅ Pedido completado exitosamente y registrado en ventas');
    } catch (error) {
      console.error('Error saving pedido:', error);
      alert('Error al guardar el pedido');
    }
  };

  const limpiarPedido = () => {
    setPedido([]);
    setMetodoPago('efectivo');
    setSearchTerm('');
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <ShoppingCart className="h-8 w-8 text-blue-400" />
          <h1 className="text-3xl font-bold text-slate-100">📦 Pedidos Para Llevar</h1>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Panel de Productos */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="card"
        >
          <h2 className="text-xl font-bold text-slate-100 mb-6">
            🍽️ Productos Disponibles
          </h2>
          
          {/* Barra de Búsqueda */}
          <div className="relative mb-6">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="🔍 Buscar productos por nombre..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field w-full pl-10 pr-4"
            />
          </div>

          {/* Lista de Productos */}
          <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
            {productosFiltrados.length === 0 ? (
              <div className="text-center py-12 text-slate-400">
                {searchTerm ? '🔍 No se encontraron productos' : '📦 No hay productos disponibles'}
              </div>
            ) : (
              productosFiltrados.map((producto) => (
                <motion.button
                  key={producto.id}
                  whileHover={{ scale: 1.02, x: 4 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => agregarProducto(producto)}
                  className="w-full p-4 bg-slate-700 hover:bg-slate-600 rounded-xl border border-slate-600 hover:border-slate-500 transition-all duration-200 text-left group"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-slate-100 group-hover:text-white transition-colors text-lg">
                        {producto.nombre}
                      </h3>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-slate-300 text-base">
                          💰 ${producto.precio.toFixed(2)}
                        </span>
                        {producto.stock !== undefined && (
                          <span className="text-emerald-400 text-sm">
                            📦 Stock: {producto.stock}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="ml-4 p-3 bg-blue-600 hover:bg-blue-500 rounded-xl transition-colors">
                      <Plus className="h-5 w-5 text-white" />
                    </div>
                  </div>
                </motion.button>
              ))
            )}
          </div>
        </motion.div>

        {/* Panel del Pedido */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="card"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-slate-100">
              🛒 Pedido Actual
            </h2>
            {pedido.length > 0 && (
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setShowRemito(true)}
                  className="flex items-center space-x-2 px-3 py-2 bg-slate-600 hover:bg-slate-500 text-white rounded-lg transition-colors text-sm"
                >
                  <span>🧾</span>
                  <span>Remito</span>
                </button>
                <button
                  onClick={limpiarPedido}
                  className="flex items-center space-x-2 px-3 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors text-sm"
                >
                  <X className="h-4 w-4" />
                  <span>Limpiar</span>
                </button>
              </div>
            )}
          </div>
          
          {pedido.length === 0 ? (
            <div className="text-center py-16 text-slate-400">
              <div className="text-6xl mb-4">🛒</div>
              <p className="text-lg mb-2">No hay productos en el pedido</p>
              <p className="text-sm">Selecciona productos del panel izquierdo</p>
            </div>
          ) : (
            <>
              {/* Lista de Productos del Pedido */}
              <div className="space-y-4 mb-6 max-h-80 overflow-y-auto">
                {pedido.map((item) => (
                  <motion.div
                    key={item.productoId}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 p-4 bg-slate-700 rounded-xl border border-slate-600"
                  >
                    <div className="flex-1">
                      <h3 className="font-semibold text-slate-100 text-lg">{item.nombre}</h3>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-slate-300 text-sm">💰 $</span>
                        <input
                          type="number"
                          step="1"
                          min="1"
                          value={Math.round(item.precioUnitario)}
                          onChange={(e) => {
                            const nuevoPrecio = parseInt(e.target.value);
                            if (!isNaN(nuevoPrecio) && nuevoPrecio > 0) {
                              cambiarPrecio(item.productoId, nuevoPrecio);
                            }
                          }}
                          onFocus={(e) => e.target.select()}
                          className="bg-slate-600 border border-slate-500 rounded px-2 py-1 text-sm text-slate-100 w-20 focus:border-blue-500 focus:outline-none text-center"
                          title="Modificar precio (números enteros)"
                        />
                        <span className="text-slate-300 text-sm">c/u x {item.cantidad}</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-3">
                      <span className="text-emerald-400 font-bold text-xl">
                        ${(item.total || 0).toFixed(2)}
                      </span>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => cambiarCantidad(item.productoId, item.cantidad - 1)}
                          className="p-2 bg-red-600 hover:bg-red-500 rounded-lg transition-colors"
                        >
                          <Minus className="h-4 w-4 text-white" />
                        </button>
                        <span className="text-slate-100 font-bold text-lg min-w-[2.5rem] text-center">
                          {item.cantidad}
                        </span>
                        <button
                          onClick={() => cambiarCantidad(item.productoId, item.cantidad + 1)}
                          className="p-2 bg-green-600 hover:bg-green-500 rounded-lg transition-colors"
                        >
                          <Plus className="h-4 w-4 text-white" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Total y Método de Pago */}
              <div className="border-t border-slate-600 pt-6">
                <div className="flex items-center justify-between mb-6">
                  <span className="text-xl font-semibold text-slate-200">Total:</span>
                  <span className="text-3xl font-bold text-emerald-400">
                    ${total.toFixed(2)}
                  </span>
                </div>
                
                <div className="mb-6">
                  <label className="block text-slate-300 text-sm font-medium mb-3">
                    💳 Método de Pago
                  </label>
                  <div className="flex space-x-6">
                    <label className="flex items-center space-x-3 cursor-pointer">
                      <input
                        type="radio"
                        value="efectivo"
                        checked={metodoPago === 'efectivo'}
                        onChange={(e) => setMetodoPago(e.target.value as 'efectivo' | 'transferencia')}
                        className="text-blue-600 h-4 w-4"
                      />
                      <span className="text-slate-200 text-lg">💵 Efectivo</span>
                    </label>
                    <label className="flex items-center space-x-3 cursor-pointer">
                      <input
                        type="radio"
                        value="transferencia"
                        checked={metodoPago === 'transferencia'}
                        onChange={(e) => setMetodoPago(e.target.value as 'efectivo' | 'transferencia')}
                        className="text-blue-600 h-4 w-4"
                      />
                      <span className="text-slate-200 text-lg">🏦 Transferencia</span>
                    </label>
                  </div>
                </div>
                
                <div className="modal-buttons-mobile">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleSubmit}
                    className="w-full btn-primary py-4 text-lg font-semibold"
                  >
                    💾 Guardar Pedido Para Llevar
                  </motion.button>
                </div>
              </div>
            </>
          )}
        </motion.div>
      </div>

      {/* Modal de Remito */}
      <AnimatePresence>
        {showRemito && pedido.length > 0 && (
          <RemitoModal
            titulo="Pedido Para Llevar"
            pedido={pedido}
            total={total}
            metodoPago={metodoPago}
            hora={new Date()}
            onClose={() => setShowRemito(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default PedidosParaLlevar;