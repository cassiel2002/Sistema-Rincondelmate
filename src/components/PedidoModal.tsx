import React, { useState, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Minus, Search, Keyboard } from 'lucide-react';
import { Mesa, PedidoItem, Producto } from '../types';

interface PedidoModalProps {
  mesa: Mesa;
  productos: Producto[];
  onSave: (pedido: PedidoItem[], metodoPago: 'efectivo' | 'transferencia', nombreCliente?: string) => void;
  onClose: () => void;
}

const PedidoModal: React.FC<PedidoModalProps> = ({ mesa, productos, onSave, onClose }) => {
  const [pedido, setPedido] = useState<PedidoItem[]>([]);
  const [metodoPago, setMetodoPago] = useState<'efectivo' | 'transferencia'>('efectivo');
  const [nombreCliente, setNombreCliente] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [showKeyboardHelp, setShowKeyboardHelp] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Inicializar el pedido con los productos existentes de la mesa
  useEffect(() => {
    if (mesa.pedido && mesa.pedido.length > 0) {
      setPedido([...mesa.pedido]);
      if (mesa.metodoPago) {
        setMetodoPago(mesa.metodoPago);
      }
    }
    if (mesa.nombreCliente) {
      setNombreCliente(mesa.nombreCliente);
    }
  }, [mesa]);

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

  const total = pedido.reduce((sum, item) => sum + item.total, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pedido.length === 0) {
      alert('Agrega al menos un producto al pedido');
      return;
    }
    onSave(pedido, metodoPago, nombreCliente.trim() || undefined);
  };

  // Determinar si es un pedido nuevo o una modificación
  const esPedidoNuevo = mesa.pedido.length === 0;
  const tituloModal = esPedidoNuevo ? '🍽️ Nuevo Pedido' : '➕ Agregar al Pedido';
  const botonGuardar = esPedidoNuevo ? '💾 Guardar Pedido' : '💾 Actualizar Pedido';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-2 sm:p-4 z-50"
    >
              <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="card max-w-4xl w-full max-h-[95vh] sm:max-h-[90vh] overflow-hidden modal-mobile"
        >
        {/* Header */}
        <div className="flex items-center justify-between mb-4 sm:mb-6">
          <div className="flex-1 min-w-0">
            <h2 className="text-lg sm:text-2xl font-bold text-slate-100 truncate">
              {tituloModal} - Mesa {mesa.id.split('-')[1]}
            </h2>
            {!esPedidoNuevo && (
              <div className="text-slate-300 text-xs sm:text-sm mt-1 space-y-1">
                <p className="truncate">Pedido actual: ${mesa.total.toFixed(2)} • {mesa.pedido.length} productos</p>
                <p className="text-xs opacity-80 truncate">
                  Método de pago: {mesa.metodoPago === 'efectivo' ? '💵 Efectivo' : '🏦 Transferencia'}
                </p>
                {mesa.hora && (
                  <p className="text-xs opacity-80 truncate">
                    Hora: {mesa.hora.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                )}
              </div>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-700 rounded-lg transition-colors text-slate-400 hover:text-slate-200 ml-2 flex-shrink-0"
          >
            <X className="h-5 w-5 sm:h-6 sm:w-6" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          {/* Panel de Productos */}
          <div>
            <h3 className="text-base sm:text-lg font-semibold text-slate-200 mb-3 sm:mb-4">
              📦 Productos Disponibles
            </h3>
            
            {/* Barra de Búsqueda */}
            <div className="relative mb-3 sm:mb-4">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="🔍 Buscar productos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field w-full pl-10 pr-4 text-sm sm:text-base"
              />
            </div>

            {/* Lista de Productos */}
            <div className="space-y-2 max-h-64 sm:max-h-96 overflow-y-auto pr-2">
              {productosFiltrados.length === 0 ? (
                <div className="text-center py-6 sm:py-8 text-slate-400">
                  {searchTerm ? '🔍 No se encontraron productos' : '📦 No hay productos disponibles'}
                </div>
              ) : (
                productosFiltrados.map((producto) => {
                  const itemExistente = pedido.find(item => item.productoId === producto.id);
                  const cantidadActual = itemExistente ? itemExistente.cantidad : 0;
                  
                  return (
                    <motion.button
                      key={producto.id}
                      whileHover={{ scale: 1.02, x: 4 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => agregarProducto(producto)}
                      className="w-full p-2 sm:p-3 bg-slate-700 hover:bg-slate-600 rounded-lg border border-slate-600 hover:border-slate-500 transition-all duration-200 text-left group"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium text-slate-100 group-hover:text-white transition-colors text-sm sm:text-base truncate">
                            {producto.nombre}
                          </h4>
                          <div className="flex items-center justify-between mt-1">
                            <span className="text-slate-300 text-xs sm:text-sm">
                              💰 ${producto.precio.toFixed(2)}
                            </span>
                            {producto.stock !== undefined && producto.stock > 0 && (
                              <span className="text-emerald-400 text-xs">
                                📦 {producto.stock}
                              </span>
                            )}
                          </div>
                          {cantidadActual > 0 && (
                            <div className="mt-1">
                              <span className="text-blue-400 text-xs">
                                ➕ Ya en pedido: {cantidadActual}
                              </span>
                            </div>
                          )}
                        </div>
                        <div className="ml-2 sm:ml-3 p-1.5 sm:p-2 bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors flex-shrink-0">
                          <Plus className="h-3 w-3 sm:h-4 sm:w-4 text-white" />
                        </div>
                      </div>
                    </motion.button>
                  );
                })
              )}
            </div>
          </div>

          {/* Panel del Pedido */}
          <div>
            <h3 className="text-base sm:text-lg font-semibold text-slate-200 mb-3 sm:mb-4">
              🛒 Pedido {esPedidoNuevo ? 'Actual' : 'Completo'}
            </h3>
            
            {!esPedidoNuevo && (
              <div className="mb-3 sm:mb-4 p-2 sm:p-3 bg-blue-900 bg-opacity-20 rounded-lg border border-blue-700">
                <p className="text-blue-200 text-xs sm:text-sm">
                  💡 <strong>Editando pedido existente:</strong> Los productos existentes mantienen su color original. 
                  Los nuevos productos aparecen en verde y las cantidades aumentadas en azul.
                </p>
              </div>
            )}

            {pedido.length === 0 ? (
              <div className="text-center py-8 sm:py-12 text-slate-400">
                <div className="text-3xl sm:text-4xl mb-2">🛒</div>
                <p className="text-sm sm:text-base">No hay productos en el pedido</p>
                <p className="text-xs sm:text-sm">Selecciona productos del panel izquierdo</p>
              </div>
            ) : (
              <>
                {/* Lista de Productos del Pedido */}
                <div className="space-y-2 sm:space-y-3 mb-4 sm:mb-6 max-h-48 sm:max-h-64 overflow-y-auto">
                  {pedido.map((item) => {
                    const itemExistente = mesa.pedido.find(existente => existente.productoId === item.productoId);
                    const esNuevo = !itemExistente;
                    const cantidadAumentada = itemExistente ? item.cantidad - itemExistente.cantidad : 0;
                    
                    return (
                      <motion.div
                        key={item.productoId}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className={`flex items-center justify-between p-2 sm:p-3 rounded-lg border ${
                          esNuevo 
                            ? 'bg-green-700 border-green-600' 
                            : cantidadAumentada > 0 
                              ? 'bg-blue-700 border-blue-600' 
                              : 'bg-slate-700 border-slate-600'
                        }`}
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2">
                            <h4 className="font-medium text-slate-100 text-sm sm:text-base truncate">{item.nombre}</h4>
                            {esNuevo && (
                              <span className="text-xs bg-green-500 text-white px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full flex-shrink-0">
                                ✨ Nuevo
                              </span>
                            )}
                            {!esNuevo && cantidadAumentada > 0 && (
                              <span className="text-xs bg-blue-500 text-white px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full flex-shrink-0">
                                ➕ +{cantidadAumentada}
                              </span>
                            )}
                          </div>
                          <p className="text-slate-300 text-xs sm:text-sm">
                            💰 ${(item.precioUnitario || 0).toFixed(2)} x {item.cantidad}
                          </p>
                          {!esNuevo && itemExistente && (
                            <p className="text-slate-400 text-xs">
                              Cantidad anterior: {itemExistente.cantidad}
                            </p>
                          )}
                        </div>
                        
                        <div className="flex items-center space-x-2 ml-2 flex-shrink-0">
                          <span className="text-emerald-400 font-bold text-base sm:text-lg">
                            ${(item.total || 0).toFixed(2)}
                          </span>
                          <div className="flex items-center space-x-1">
                            <button
                              onClick={() => cambiarCantidad(item.productoId, item.cantidad - 1)}
                              className="p-1 bg-red-600 hover:bg-red-500 rounded-lg transition-colors"
                            >
                              <Minus className="h-3 w-3 text-white" />
                            </button>
                            <span className="text-slate-100 font-medium min-w-[1.5rem] sm:min-w-[2rem] text-center text-sm sm:text-base">
                              {item.cantidad}
                            </span>
                            <button
                              onClick={() => cambiarCantidad(item.productoId, item.cantidad + 1)}
                              className="p-1 bg-green-600 hover:bg-green-500 rounded-lg transition-colors"
                            >
                              <Plus className="h-3 w-3 text-white" />
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>

                {/* Total y Método de Pago */}
                <div className="border-t border-slate-600 pt-3 sm:pt-4">
                  {!esPedidoNuevo && (
                    <div className="mb-3 p-2 sm:p-3 bg-blue-900 bg-opacity-30 rounded-lg border border-blue-700">
                      <div className="flex items-center justify-between text-xs sm:text-sm">
                        <span className="text-blue-200">Pedido anterior:</span>
                        <span className="text-blue-300 font-medium">${mesa.total.toFixed(2)}</span>
                      </div>
                      <div className="flex items-center justify-between text-xs sm:text-sm mt-1">
                        <span className="text-blue-200">Nuevos productos:</span>
                        <span className="text-blue-300 font-medium">${(total - mesa.total).toFixed(2)}</span>
                      </div>
                      <div className="flex items-center justify-between text-xs sm:text-sm mt-1">
                        <span className="text-blue-200">Total nuevo:</span>
                        <span className="text-blue-300 font-medium">${total.toFixed(2)}</span>
                      </div>
                    </div>
                  )}
                  
                  <div className="flex items-center justify-between mb-3 sm:mb-4">
                    <span className="text-base sm:text-lg font-semibold text-slate-200">
                      {esPedidoNuevo ? 'Total:' : 'Total nuevo:'}
                    </span>
                    <span className="text-xl sm:text-2xl font-bold text-emerald-400">
                      ${total.toFixed(2)}
                    </span>
                  </div>
                  
                  <div className="mb-3 sm:mb-4">
                    <label className="block text-slate-300 text-xs sm:text-sm font-medium mb-2">
                      👤 Nombre del Cliente (Opcional)
                    </label>
                    <input
                      type="text"
                      value={nombreCliente}
                      onChange={(e) => setNombreCliente(e.target.value)}
                      placeholder="Ej: Juan Pérez"
                      className="input-field w-full text-sm sm:text-base"
                      maxLength={50}
                    />
                  </div>

                  <div className="mb-3 sm:mb-4">
                    <label className="block text-slate-300 text-xs sm:text-sm font-medium mb-2">
                      💳 Método de Pago
                    </label>
                    <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
                      <label className="flex items-center space-x-2 cursor-pointer">
                        <input
                          type="radio"
                          value="efectivo"
                          checked={metodoPago === 'efectivo'}
                          onChange={(e) => setMetodoPago(e.target.value as 'efectivo' | 'transferencia')}
                          className="text-blue-600"
                        />
                        <span className="text-slate-200 text-sm sm:text-base">💵 Efectivo</span>
                      </label>
                      <label className="flex items-center space-x-2 cursor-pointer">
                        <input
                          type="radio"
                          value="transferencia"
                          checked={metodoPago === 'transferencia'}
                          onChange={(e) => setMetodoPago(e.target.value as 'efectivo' | 'transferencia')}
                          className="text-blue-600"
                        />
                        <span className="text-slate-200 text-sm sm:text-base">🏦 Transferencia</span>
                      </label>
                    </div>
                  </div>
                  
                  <div className="modal-buttons-mobile">
                    <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-3">
                      <button
                        onClick={onClose}
                        className="btn-secondary text-sm sm:text-base py-2 sm:py-3 flex-1 sm:flex-none"
                      >
                        ❌ Cancelar
                      </button>
                      <button
                        onClick={handleSubmit}
                        className="btn-primary text-sm sm:text-base py-2 sm:py-3 flex-1 sm:flex-none"
                      >
                        {botonGuardar}
                      </button>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default PedidoModal;