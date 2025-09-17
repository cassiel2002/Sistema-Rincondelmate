import React from 'react';
import { motion } from 'framer-motion';
import { Unlock, Key, Trash2 } from 'lucide-react';
import { Mesa } from '../../types';

interface TableCardProps {
  mesa: Mesa;
  onLiberar: (mesaId: string) => void;
  onDelete: (mesa: Mesa) => void;
  index: number;
}

const TableCard = React.memo<TableCardProps>(
  ({ mesa, onLiberar, onDelete, index }) => {
    const getTableColor = (estado: string) => {
      return estado === 'disponible' 
        ? 'bg-slate-700/50 border-slate-600/30' 
        : 'bg-slate-600/50 border-slate-500/30';
    };

    const getStatusColor = (estado: string) => {
      return estado === 'disponible' 
        ? 'bg-green-500 text-white' 
        : 'bg-red-500 text-white';
    };



    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.8, y: 30, rotateY: -15 }}
        animate={{ opacity: 1, scale: 1, y: 0, rotateY: 0 }}
        transition={{ 
          delay: index * 0.15,
          type: "spring",
          damping: 25,
          stiffness: 200,
          duration: 0.6
        }}
        whileHover={{ 
          scale: 1.03,
          y: -8,
          rotateY: 2,
          transition: { 
            type: "spring",
            damping: 15,
            stiffness: 300
          }
        }}
        whileTap={{ 
          scale: 0.98,
          transition: { duration: 0.1 }
        }}
        className={`${getTableColor(mesa.estado)} rounded-lg p-6 shadow-xl border border-slate-600/30 hover:shadow-2xl transition-all duration-300 backdrop-blur-sm transform-gpu`}
      >
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-center space-x-3">
            <div>
              <h3 className="text-xl font-bold text-white">Mesa {mesa.numero}</h3>
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.15 + 0.1 }}
                className="text-sm font-mono text-slate-300 mt-1"
              >
                Código: {mesa.codigo || 'Sin código'}
              </motion.div>
            </div>
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ 
                delay: index * 0.15 + 0.2,
                type: "spring",
                damping: 15,
                stiffness: 200
              }}
              whileHover={{ 
                scale: 1.2,
                rotate: [0, -10, 10, 0],
                transition: { duration: 0.3 }
              }}
              className="text-2xl"
            >
              🍽️
            </motion.div>
          </div>
          <div>
            <p className="text-slate-300">Capacidad: {mesa.capacidad || 4} personas</p>
          </div>
          <motion.span 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: index * 0.15 + 0.3 }}
            className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(mesa.estado)}`}
          >
            {mesa.estado === 'disponible' ? 'Disponible' : 'Ocupada'}
          </motion.span>
        </div>
        
        {/* Información adicional */}
        <div className="mt-4 space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-300">Capacidad:</span>
            <span className="font-medium text-white">{mesa.capacidad || 4} personas</span>
          </div>
          
          <motion.div 
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: index * 0.15 + 0.4 }}
            className="bg-slate-500/50 rounded-lg p-3 flex items-center space-x-2 border border-slate-400/30"
          >
            <Key className="w-5 h-5 text-slate-300" />
            <span className="text-base font-mono text-white font-bold">
              Código: {mesa.codigo || 'Sin código'}
            </span>
          </motion.div>
          

        </div>
        
        {/* Botones de acción */}
        <div className="mt-4 space-y-2">
          {mesa.estado === 'ocupada' && (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onLiberar(mesa.id)}
              className="w-full bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center space-x-2"
              aria-label={`Liberar mesa ${mesa.numero}`}
            >
              <Unlock className="w-4 h-4" />
              <span>Liberar Mesa</span>
            </motion.button>
          )}
          

          
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onDelete(mesa)}
            className="w-full bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center space-x-2"
            aria-label={`Eliminar mesa ${mesa.numero}`}
          >
            <Trash2 className="w-4 h-4" />
            <span>Eliminar Mesa</span>
          </motion.button>
        </div>
      </motion.div>
    );
  },
  (prevProps, nextProps) => {
    // Optimización: Solo re-renderizar si cambian las props relevantes
    return (
      prevProps.mesa.id === nextProps.mesa.id &&
      prevProps.mesa.estado === nextProps.mesa.estado &&
      prevProps.mesa.codigo === nextProps.mesa.codigo &&
      prevProps.mesa.ultimaActividad === nextProps.mesa.ultimaActividad &&
      prevProps.index === nextProps.index
    );
  }
);

TableCard.displayName = 'TableCard';

export default TableCard; 