import React from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Printer } from 'lucide-react';
import { PedidoItem } from '../types';

interface RemitoModalProps {
  titulo: string; // Ej: "Mesa 5" o "Pedido Para Llevar"
  subtitulo?: string; // Ej: nombre del cliente
  pedido: PedidoItem[];
  total: number;
  metodoPago?: 'efectivo' | 'transferencia';
  hora?: Date;
  onClose: () => void;
}

const RemitoModal: React.FC<RemitoModalProps> = ({
  titulo,
  subtitulo,
  pedido,
  total,
  metodoPago,
  hora,
  onClose
}) => {
  const fechaHora = hora || new Date();

  const handleImprimir = () => {
    window.print();
  };

  // Contenido puro del remito, reutilizado tanto en pantalla como en el nodo de impresión
  const contenidoRemito = (
    <div className="text-slate-100 remito-contenido">
      <div className="text-center border-b border-slate-600 pb-3 mb-3">
        <h3 className="text-lg font-bold">Rincon del Mate</h3>
        <p className="text-xs text-slate-400">Comprobante no valido como factura</p>
      </div>

      <div className="mb-3 space-y-1">
        <p className="font-semibold">{titulo}</p>
        {subtitulo && <p className="text-sm text-slate-300">Cliente: {subtitulo}</p>}
        <p className="text-xs text-slate-400">
          {fechaHora.toLocaleDateString('es-ES', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
          })}{' '}
          -{' '}
          {fechaHora.toLocaleTimeString('es-ES', {
            hour: '2-digit',
            minute: '2-digit'
          })}
        </p>
      </div>

      <div className="border-t border-b border-slate-600 py-2 mb-3">
        <div className="flex justify-between text-xs text-slate-400 font-semibold mb-2">
          <span>Producto</span>
          <span>Subtotal</span>
        </div>
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {pedido.map((item, idx) => (
            <div key={idx} className="flex justify-between text-sm">
              <span className="flex-1 pr-2">
                {item.nombre}{' '}
                <span className="text-slate-400">x{item.cantidad}</span>
              </span>
              <span className="font-medium">${item.total.toFixed(2)}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-between items-center mb-2">
        <span className="font-semibold">Total:</span>
        <span className="text-xl font-bold text-emerald-400">
          ${total.toFixed(2)}
        </span>
      </div>

      {metodoPago && (
        <p className="text-sm text-slate-300 mb-3">
          Metodo de pago: {metodoPago === 'efectivo' ? 'Efectivo' : 'Transferencia'}
        </p>
      )}

      <p className="text-center text-xs text-slate-500 mt-4">
        Gracias por su visita
      </p>
    </div>
  );

  const printRootEl = typeof document !== 'undefined' ? document.getElementById('print-root') : null;

  return (
    <>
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
            className="card max-w-md w-full max-h-[95vh] sm:max-h-[90vh] overflow-y-auto modal-mobile"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg sm:text-xl font-bold text-slate-100">
                Remito
              </h2>
              <button
                onClick={onClose}
                className="p-2 hover:bg-slate-700 rounded-lg transition-colors text-slate-400 hover:text-slate-200"
              >
                <X className="h-5 w-5 sm:h-6 sm:w-6" />
              </button>
            </div>

            {/* Vista previa en pantalla */}
            {contenidoRemito}

            {/* Botones */}
            <div className="modal-buttons-mobile">
              <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-3 mt-4">
                <button
                  onClick={onClose}
                  className="btn-secondary flex-1 text-sm sm:text-base py-2 sm:py-3"
                >
                  ❌ Cerrar
                </button>
                <button
                  onClick={handleImprimir}
                  className="btn-primary flex-1 flex items-center justify-center space-x-2 text-sm sm:text-base py-2 sm:py-3"
                >
                  <Printer className="h-4 w-4" />
                  <span>Imprimir</span>
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </AnimatePresence>

      {/* Copia exclusiva para impresión, montada fuera del árbol de #root */}
      {printRootEl &&
        createPortal(
          <div className="remito-imprimible">{contenidoRemito}</div>,
          printRootEl
        )}
    </>
  );
};

export default RemitoModal;
