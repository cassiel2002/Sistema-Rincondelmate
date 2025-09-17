import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, Coffee, RotateCcw } from 'lucide-react';
import { useTables } from '../../hooks/useTables';
import ClientLayout from '../Layout/ClientLayout';

interface OrderConfirmationProps {
  onNewOrder: () => void;
  onViewMenu: () => void;
}

const OrderConfirmation: React.FC<OrderConfirmationProps> = ({ onNewOrder, onViewMenu }) => {
  const { mesaSeleccionada } = useTables();

  return (
    <ClientLayout title="¡Pedido Confirmado!">
      <div className="max-w-md mx-auto text-center">
        <motion.div 
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white bg-opacity-95 rounded-lg p-8 shadow-lg"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
          >
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          </motion.div>
          
          <h2 className="text-2xl font-bold text-mate-800 mb-2">
            ¡Pedido Confirmado!
          </h2>
          
          <p className="text-mate-600 mb-6">
            Tu pedido para la {mesaSeleccionada ? `Mesa ${mesaSeleccionada.numero}` : 'mesa'} ha sido enviado a cocina.
            Te avisaremos cuando esté listo.
          </p>

          <div className="bg-mate-50 rounded-lg p-4 mb-6 text-left">
            <h3 className="font-bold text-mate-800 mb-2">Resumen del Pedido:</h3>
            <div className="space-y-1 text-sm text-mate-600">
              <p>Mesa: {mesaSeleccionada ? mesaSeleccionada.numero : 'No especificada'}</p>
              <p>Estado: Pendiente</p>
              <p>Tiempo estimado: 15-20 minutos</p>
            </div>
          </div>

          <div className="space-y-3">
            <button
              onClick={onNewOrder}
              className="w-full bg-yerba-500 hover:bg-yerba-600 text-white font-bold py-3 px-6 rounded-lg transition-colors duration-200 flex items-center justify-center space-x-2"
            >
              <RotateCcw className="w-5 h-5" />
              <span>Realizar Nuevo Pedido</span>
            </button>
            
            <button
              onClick={onViewMenu}
              className="w-full bg-mate-200 hover:bg-mate-300 text-mate-800 font-bold py-3 px-6 rounded-lg transition-colors duration-200 flex items-center justify-center space-x-2"
            >
              <Coffee className="w-5 h-5" />
              <span>Ver Menú</span>
            </button>
          </div>
        </motion.div>
      </div>
    </ClientLayout>
  );
};

export default OrderConfirmation;