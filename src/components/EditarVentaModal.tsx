import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { X, Plus, Minus, Save, Trash2 } from 'lucide-react';
import { Venta, PedidoItem } from '../types';

interface EditarVentaModalProps {
  venta: Venta;
  onSave: (ventaEditada: Venta) => void;
  onClose: () => void;
}

const EditarVentaModal: React.FC<EditarVentaModalProps> = ({ venta, onSave, onClose }) => {
  const [detalles, setDetalles] = useState<PedidoItem[]>([]);
  const [metodoPago, setMetodoPago] = useState<'efectivo' | 'transferencia'>('efectivo');

  useEffect(() => {
    console.log('🔄 EditarVentaModal: Inicializando con venta:', venta);
    console.log('📋 Detalles de la venta:', venta.detalles);
    
    if (venta.detalles) {
      console.log('✅ Inicializando detalles:', venta.detalles.length, 'productos');
      setDetalles([...venta.detalles]);
    } else {
      console.warn('⚠️ Venta sin detalles');
      setDetalles([]);
    }
    
    if (venta.metodoPago) {
      console.log('💳 Método de pago:', venta.metodoPago);
      setMetodoPago(venta.metodoPago);
    }
  }, [venta]);

  const cambiarCantidad = (productoId: string, nuevaCantidad: number) => {
    if (nuevaCantidad <= 0) {
      setDetalles(detalles.filter(item => item.productoId !== productoId));
    } else {
      setDetalles(detalles.map(item =>
        item.productoId === productoId
          ? { ...item, cantidad: nuevaCantidad, total: nuevaCantidad * item.precioUnitario }
          : item
      ));
    }
  };

  const cambiarPrecio = (productoId: string, nuevoPrecio: number) => {
    if (nuevoPrecio > 0) {
      setDetalles(detalles.map(item =>
        item.productoId === productoId
          ? { ...item, precioUnitario: nuevoPrecio, total: item.cantidad * nuevoPrecio }
          : item
      ));
    }
  };

  const eliminarProducto = (productoId: string) => {
    if (confirm('¿Estás seguro de que quieres eliminar este producto de la venta?')) {
      setDetalles(detalles.filter(item => item.productoId !== productoId));
    }
  };

  const total = detalles.reduce((sum, item) => sum + item.total, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('🔄 EditarVentaModal: handleSubmit ejecutado');
    console.log('📋 Detalles actuales:', detalles);
    console.log('💰 Total calculado:', total);
    console.log('💳 Método de pago:', metodoPago);
    
    if (detalles.length === 0) {
      console.log('⚠️ Venta sin productos, pero continuando para debugging...');
      // Temporalmente comentado para debugging
      // alert('La venta debe tener al menos un producto');
      // return;
    }

    const ventaEditada: Venta = {
      ...venta,
      detalles,
      total,
      metodoPago
    };

    console.log('💾 Venta editada a guardar:', ventaEditada);
    console.log('🔄 Llamando onSave...');
    onSave(ventaEditada);
  };

  const getTipoVentaText = () => {
    if (venta.tipo === 'mesa') {
      return `🍽️ Mesa ${venta.mesaId?.split('-')[1] || 'N/A'}`;
    }
    return '📦 Para Llevar';
  };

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
        className="card max-w-2xl w-full max-h-[95vh] overflow-y-auto"
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-4 sm:mb-6">
          <div className="flex-1 min-w-0">
            <h2 className="text-lg sm:text-2xl font-bold text-slate-100 truncate">
              ✏️ Editar Venta
            </h2>
            <div className="text-slate-300 text-xs sm:text-sm mt-1 space-y-1">
              <p className="truncate">📅 {new Date(venta.hora).toLocaleDateString('es-ES')} - {new Date(venta.hora).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}</p>
              <p className="truncate">🏷️ {getTipoVentaText()}</p>
              <p className="text-slate-400 text-xs">
                💡 Modifica las cantidades o elimina productos de esta venta
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-700 rounded-lg transition-colors text-slate-400 hover:text-slate-200 ml-2 flex-shrink-0"
          >
            <X className="h-5 w-5 sm:h-6 sm:w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
          {/* Lista de productos de la venta */}
          <div>
            <h3 className="text-base sm:text-lg font-semibold text-slate-200 mb-3 sm:mb-4">
              🛒 Productos en la Venta
            </h3>
            <div className="mb-3 p-2 bg-blue-800 bg-opacity-20 border border-blue-600 rounded-lg">
              <p className="text-blue-200 text-xs sm:text-sm">
                💡 <strong>Tip:</strong> Haz clic en el precio para modificarlo. Usa números enteros (ej: 1500, 2000). 
                Al tocar el campo se selecciona todo el texto para editar fácilmente.
              </p>
            </div>
            
            {detalles.length === 0 ? (
              <div className="text-center py-6 sm:py-8 text-slate-400">
                <div className="text-3xl sm:text-4xl mb-2">🛒</div>
                <p className="text-sm sm:text-base">No hay productos en la venta</p>
              </div>
            ) : (
              <div className="space-y-2 sm:space-y-3 max-h-48 sm:max-h-64 overflow-y-auto pr-2">
                {detalles.map((item) => {
                  const itemOriginal = venta.detalles.find(orig => orig.productoId === item.productoId);
                  const cantidadOriginal = itemOriginal ? itemOriginal.cantidad : 0;
                  const diferencia = item.cantidad - cantidadOriginal;
                  
                  return (
                    <motion.div
                      key={item.productoId}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className={`flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-3 p-2 sm:p-3 rounded-lg border ${
                        diferencia > 0 
                          ? 'bg-blue-700 border-blue-600' 
                          : diferencia < 0 
                            ? 'bg-orange-700 border-orange-600' 
                            : 'bg-slate-700 border-slate-600'
                      }`}
                    >
                      <div className="flex-1 min-w-0 w-full sm:w-auto">
                        <div className="flex items-center space-x-2">
                          <h4 className="font-medium text-slate-100 text-sm sm:text-base truncate">{item.nombre}</h4>
                          {diferencia !== 0 && (
                            <span className={`text-xs px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full flex-shrink-0 ${
                              diferencia > 0 
                                ? 'bg-blue-500 text-white' 
                                : 'bg-orange-500 text-white'
                            }`}>
                              {diferencia > 0 ? `+${diferencia}` : diferencia}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-slate-300 text-xs sm:text-sm">💰 $</span>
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
                            className="bg-slate-600 border border-slate-500 rounded px-2 py-1 text-xs sm:text-sm text-slate-100 w-16 focus:border-blue-500 focus:outline-none text-center"
                            title="Modificar precio (números enteros)"
                          />
                          <span className="text-slate-300 text-xs sm:text-sm">c/u</span>
                        </div>
                        <div className="text-slate-400 text-xs">
                          <p>Cantidad original: {cantidadOriginal}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between sm:justify-end gap-2 sm:gap-3 w-full sm:w-auto">
                        <span className="text-emerald-400 font-bold text-base sm:text-lg">
                          ${item.total.toFixed(2)}
                        </span>
                        
                        <div className="flex items-center space-x-1 sm:space-x-2">
                          <button
                            type="button"
                            onClick={() => cambiarCantidad(item.productoId, item.cantidad - 1)}
                            className="p-1 bg-red-600 hover:bg-red-500 rounded-lg transition-colors"
                          >
                            <Minus className="h-3 w-3 sm:h-4 sm:w-4 text-white" />
                          </button>
                          
                          <span className="text-slate-100 font-medium min-w-[1.5rem] sm:min-w-[2rem] text-center text-sm sm:text-base">
                            {item.cantidad}
                          </span>
                          
                          <button
                            type="button"
                            onClick={() => cambiarCantidad(item.productoId, item.cantidad + 1)}
                            className="p-1 bg-green-600 hover:bg-green-500 rounded-lg transition-colors"
                          >
                            <Plus className="h-3 w-3 sm:h-4 sm:w-4 text-white" />
                          </button>
                        </div>
                        
                        <button
                          type="button"
                          onClick={() => eliminarProducto(item.productoId)}
                          className="p-1.5 sm:p-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
                          title="Eliminar producto"
                        >
                          <Trash2 className="h-3 w-3 sm:h-4 sm:w-4" />
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Comparación de totales */}
          {detalles.length > 0 && (
            <div className="border-t border-slate-600 pt-3 sm:pt-4">
              <div className="bg-slate-800 bg-opacity-50 rounded-lg p-3 sm:p-4 mb-3 sm:mb-4">
                <h4 className="text-slate-200 font-medium mb-2 sm:mb-3 text-sm sm:text-base">📊 Comparación de Totales</h4>
                <div className="space-y-2 text-xs sm:text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-300">Total original:</span>
                    <span className="text-slate-300">${venta.total.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-300">Total nuevo:</span>
                    <span className="text-emerald-400 font-bold">${total.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between border-t border-slate-600 pt-2">
                    <span className="text-slate-200 font-medium">Diferencia:</span>
                    <span className={`font-bold ${
                      total - venta.total > 0 ? 'text-green-400' : 
                      total - venta.total < 0 ? 'text-red-400' : 'text-slate-300'
                    }`}>
                      {total - venta.total > 0 ? '+' : ''}${(total - venta.total).toFixed(2)}
                    </span>
                  </div>
                </div>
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
            </div>
          )}

          {/* Botones */}
          <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary flex-1 text-sm sm:text-base py-2 sm:py-3"
            >
              ❌ Cancelar
            </button>
            <button
              type="submit"
              className="btn-primary flex-1 flex items-center justify-center space-x-2 text-sm sm:text-base py-2 sm:py-3"
              disabled={false}
            >
              <Save className="h-3 w-3 sm:h-4 sm:w-4" />
              <span>💾 Guardar Cambios</span>
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
};

export default EditarVentaModal;