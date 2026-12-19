import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Calendar, Clock, DollarSign, ShoppingBag, CreditCard } from 'lucide-react';
import { Venta } from '../types';

interface VentaDetalleModalProps {
  venta: Venta | null;
  onClose: () => void;
}

const VentaDetalleModal: React.FC<VentaDetalleModalProps> = ({ venta, onClose }) => {
  if (!venta) return null;

  const getMetodoPagoIcon = (metodo: string) => {
    return metodo === 'efectivo' ? '💵' : '🏦';
  };

  const getTipoIcon = (tipo: string) => {
    return tipo === 'mesa' ? '🍽️' : '📦';
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-2 sm:p-4 z-50"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="card max-w-2xl w-full max-h-[95vh] sm:max-h-[90vh] overflow-hidden modal-mobile"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-blue-600 rounded-lg">
                <ShoppingBag className="h-6 w-6 text-white" />
              </div>
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-slate-100">
                  Detalle de Venta
                </h2>
                <p className="text-slate-300 text-sm">
                  {getTipoIcon(venta.tipo)} {venta.tipo === 'mesa' ? 'Mesa' : 'Para Llevar'}
                  {venta.mesaId && ` - Mesa ${venta.mesaId.split('-')[1]}`}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-slate-700 rounded-lg transition-colors text-slate-400 hover:text-slate-200"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          {/* Información de la venta */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            <div className="flex items-center space-x-3 p-3 bg-slate-700 rounded-lg">
              <Calendar className="h-5 w-5 text-blue-400" />
              <div>
                <p className="text-slate-300 text-sm">Fecha</p>
                <p className="text-slate-100 font-medium">
                  {new Date(venta.hora).toLocaleDateString('es-ES', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-3 p-3 bg-slate-700 rounded-lg">
              <Clock className="h-5 w-5 text-green-400" />
              <div>
                <p className="text-slate-300 text-sm">Hora</p>
                <p className="text-slate-100 font-medium">
                  {new Date(venta.hora).toLocaleTimeString('es-ES', {
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-3 p-3 bg-slate-700 rounded-lg">
              <DollarSign className="h-5 w-5 text-emerald-400" />
              <div>
                <p className="text-slate-300 text-sm">Total</p>
                <p className="text-emerald-400 font-bold text-xl">
                  ${venta.total.toFixed(2)}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-3 p-3 bg-slate-700 rounded-lg">
              <CreditCard className="h-5 w-5 text-purple-400" />
              <div>
                <p className="text-slate-300 text-sm">Método de Pago</p>
                <p className="text-slate-100 font-medium">
                  {getMetodoPagoIcon(venta.metodoPago)} {venta.metodoPago === 'efectivo' ? 'Efectivo' : 'Transferencia'}
                </p>
              </div>
            </div>
          </div>

          {/* Lista de productos */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-slate-200 mb-4">
              📋 Productos Vendidos ({venta.detalles.length})
            </h3>
            
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {venta.detalles.map((producto, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-center justify-between p-4 bg-slate-700 rounded-lg border border-slate-600"
                >
                  <div className="flex-1">
                    <h4 className="font-semibold text-slate-100 text-lg">
                      {producto.nombre}
                    </h4>
                    <p className="text-slate-300 text-sm">
                      💰 ${producto.precioUnitario.toFixed(2)} x {producto.cantidad}
                    </p>
                  </div>
                  
                  <div className="text-right">
                    <p className="text-emerald-400 font-bold text-xl">
                      ${producto.total.toFixed(2)}
                    </p>
                    <p className="text-slate-400 text-sm">
                      Cantidad: {producto.cantidad}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Resumen */}
          <div className="border-t border-slate-600 pt-4">
            <div className="flex items-center justify-between">
              <span className="text-lg font-semibold text-slate-200">Total de la Venta:</span>
              <span className="text-3xl font-bold text-emerald-400">
                ${venta.total.toFixed(2)}
              </span>
            </div>
            
            <div className="modal-buttons-mobile">
              <div className="flex justify-end">
                <button
                  onClick={onClose}
                  className="btn-primary px-6 py-3"
                >
                  ✅ Cerrar
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default VentaDetalleModal;
