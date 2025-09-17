import React, { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Plus, Key } from 'lucide-react';
import { Mesa } from '../../types';
import { 
  finalizeOrderAndCreateSale, 
  getActivePedidoByMesa,
  asignarCodigosAMesasExistentes
} from '../../services/firebaseService';
import { validateMesaData, generateCode } from '../../utils/validation';
import AdminLayout from '../Layout/AdminLayout';
import TableStats from './TableStats';
import TableCard from './TableCard';
import toast from 'react-hot-toast';
import { useTables } from '../../hooks/useTables';
import { useAuthContext } from '../../context/AuthContext';
import Logo from '../Logo';

interface TablesManagementProps {
  onBack: () => void;
}

const TablesManagement: React.FC<TablesManagementProps> = ({ onBack }) => {
  const { state: { usuario } } = useAuthContext();
  const { 
    mesas, 
    loading, 
    loadMesas, 
    subscribeToMesasUpdates, 
    createNewMesa, 
    removeMesa, 
    updateMesaState 
  } = useTables();
  
  const [showAddTableModal, setShowAddTableModal] = useState(false);
  const [newTableNumber, setNewTableNumber] = useState<number | ''>('');
  const [newTableCapacity, setNewTableCapacity] = useState<number | ''>('');
  const [isCreatingMesa, setIsCreatingMesa] = useState(false);
  const [showConfirmDeleteModal, setShowConfirmDeleteModal] = useState(false);
  const [mesaToDelete, setMesaToDelete] = useState<Mesa | null>(null);


  useEffect(() => {
    loadMesas();
    const unsubscribe = subscribeToMesasUpdates();
    return () => unsubscribe();
  }, [loadMesas, subscribeToMesasUpdates]);

  // Función para asignar códigos a mesas existentes
  const handleAsignarCodigos = async () => {
    try {
      await asignarCodigosAMesasExistentes();
      toast.success('Códigos asignados exitosamente a todas las mesas');
      loadMesas();
    } catch (error: any) {
      console.error('Error al asignar códigos:', error);
      toast.error('Error al asignar códigos a las mesas');
    }
  };

  const [showCebandoAnimation, setShowCebandoAnimation] = useState(false);
  const [cebandoMessage, setCebandoMessage] = useState('');

  const showCebandoMateAnimation = (message: string) => {
    setCebandoMessage(message);
    setShowCebandoAnimation(true);
    setTimeout(() => {
      setShowCebandoAnimation(false);
    }, 2000);
  };

  const handleLiberarMesa = async (mesaId: string) => {
    if (!usuario?.id || !usuario?.nombre) {
      toast.error("Usuario no identificado");
      return;
    }
    
    try {
      showCebandoMateAnimation('Liberando mesa...');
      
      console.log('Iniciando liberación de mesa:', mesaId);
      
      // Buscar pedido activo
      const pedidoActivo = await getActivePedidoByMesa(mesaId);
      console.log('Pedido activo encontrado:', pedidoActivo);
      
      if (pedidoActivo) {
        console.log('Procesando pedido activo:', pedidoActivo.id);
        await finalizeOrderAndCreateSale(pedidoActivo.id, usuario.id, usuario.nombre);
        toast.success("Mesa liberada y pedido procesado");
      } else {
        console.log('No hay pedido activo, liberando mesa directamente');
        // Si no hay pedido activo, solo liberar la mesa
        await updateMesaState(mesaId, { 
          estado: 'disponible',
          ultimaActividad: new Date()
        });
        toast.success("Mesa liberada correctamente");
      }
      
      console.log('Mesa liberada exitosamente');
      
    } catch (error: any) {
      console.error("Error detallado al liberar mesa:", error);
      console.error("Stack trace:", error.stack);
      
      // Mostrar mensaje de error más específico
      const errorMessage = error.message || "Error al liberar la mesa";
      toast.error(errorMessage);
      
      // Intentar liberar la mesa de forma básica si falla el proceso completo
      try {
        console.log('Intentando liberación básica de mesa...');
        await updateMesaState(mesaId, { 
          estado: 'disponible',
          ultimaActividad: new Date()
        });
        toast.success("Mesa liberada con liberación básica");
      } catch (basicError: any) {
        console.error("Error en liberación básica:", basicError);
        toast.error("Error crítico al liberar la mesa");
      }
    }
  };



  const handleAddMesa = async () => {
    if (newTableNumber === '' || newTableNumber <= 0) {
      toast.error('El número de mesa debe ser un número válido mayor que 0.');
      return;
    }
    if (mesas.some(m => m.numero === newTableNumber)) {
      toast.error(`Ya existe una mesa con el número ${newTableNumber}.`);
      return;
    }

    setIsCreatingMesa(true);
    showCebandoMateAnimation('Creando mesa...');
    try {
      const mesaData = validateMesaData({
        numero: newTableNumber,
        capacidad: newTableCapacity !== '' ? newTableCapacity : 4,
        codigo: generateCode()
      });
      
      await createNewMesa(mesaData);
      setShowAddTableModal(false);
      setNewTableNumber('');
      setNewTableCapacity('');
    } catch (error: any) {
      console.error('Error al crear mesa:', error);
      toast.error(error.message || 'Error al crear la mesa.');
    } finally {
      setIsCreatingMesa(false);
    }
  };

  const handleConfirmDeleteMesa = (mesa: Mesa) => {
    setMesaToDelete(mesa);
    setShowConfirmDeleteModal(true);
  };

  const handleDeleteMesa = async () => {
    if (mesaToDelete) {
      try {
        await removeMesa(mesaToDelete.id);
        setTimeout(() => {
          setShowConfirmDeleteModal(false);
          setMesaToDelete(null);
        }, 700);
      } catch (error) {
        console.error('Error al eliminar mesa:', error);
        toast.error('Error al eliminar la mesa.');
      }
    }
  };

  if (loading) {
    return (
      <AdminLayout showBackButton onBack={onBack}>
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-mate-600"></div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout showBackButton onBack={onBack}>
      <div className="bg-gradient-to-br from-slate-800 via-slate-900 to-slate-800 p-6">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center space-x-4 mb-4">
            <Logo size="md" animated={true} showText={false} />
            <div>
              <h1 className="text-4xl font-bold text-white mb-2">Gestión de Mesas</h1>
              <p className="text-slate-300">Administra las mesas del restaurante y sus códigos de acceso</p>
            </div>
          </div>
        </motion.div>

        {/* Estadísticas */}
        <TableStats />

        {/* Botones de acción */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 flex justify-end space-x-4"
        >
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleAsignarCodigos}
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white px-4 py-2 rounded-lg transition-colors duration-200 flex items-center space-x-2 shadow-lg"
          >
            <Key className="w-5 h-5" />
            <span>Asignar Códigos</span>
          </motion.button>
          
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowAddTableModal(true)}
            className="bg-slate-600 hover:bg-slate-700 text-white px-4 py-2 rounded-lg transition-colors duration-200 flex items-center space-x-2 shadow-lg"
          >
            <Plus className="w-5 h-5" />
            <span>Añadir Nueva Mesa</span>
          </motion.button>
        </motion.div>

        {/* Grid de Mesas */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {mesas.map((mesa, index) => (
            <TableCard
              key={mesa.id}
              mesa={mesa}
              onLiberar={handleLiberarMesa}
              onDelete={handleConfirmDeleteMesa}
              index={index}
            />
          ))}
        </div>

        {/* Modal para Añadir Mesa */}
        {showAddTableModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ y: -50, opacity: 0, scale: 0.9 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: -50, opacity: 0, scale: 0.9 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="bg-slate-800 rounded-xl p-8 shadow-2xl max-w-md w-full border border-slate-600/30"
            >
              <h2 className="text-2xl font-bold text-white mb-6">Añadir Nueva Mesa</h2>
              <div className="space-y-4">
                <div>
                  <label htmlFor="tableNumber" className="block text-sm font-medium text-slate-300 mb-2">
                    Número de Mesa
                  </label>
                  <input
                    type="number"
                    id="tableNumber"
                    value={newTableNumber}
                    onChange={(e) => setNewTableNumber(Number(e.target.value))}
                    min="1"
                    required
                    className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-white placeholder-slate-400"
                    placeholder="Ej: 5"
                  />
                </div>
                <div>
                  <label htmlFor="tableCapacity" className="block text-sm font-medium text-slate-300 mb-2">
                    Capacidad (personas)
                  </label>
                  <input
                    type="number"
                    id="tableCapacity"
                    value={newTableCapacity}
                    onChange={(e) => setNewTableCapacity(Number(e.target.value))}
                    min="1"
                    className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-white placeholder-slate-400"
                    placeholder="Ej: 4 (opcional)"
                  />
                </div>
              </div>
              <div className="mt-8 flex justify-end space-x-4">
                <button
                  onClick={() => setShowAddTableModal(false)}
                  className="px-4 py-2 rounded-lg text-slate-300 border border-slate-600 hover:bg-slate-700 transition-colors duration-200"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleAddMesa}
                  disabled={isCreatingMesa}
                  className="px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-700 text-white transition-colors duration-200 flex items-center space-x-2 disabled:bg-slate-600"
                >
                  {isCreatingMesa ? (
                    <>
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                        className="w-4 h-4 border-2 border-white border-t-transparent rounded-full"
                      />
                      <span>Creando...</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" />
                      <span>Crear Mesa</span>
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* Modal de Confirmación de Eliminación */}
        {showConfirmDeleteModal && mesaToDelete && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ y: -50, opacity: 0, scale: 0.9 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: -50, opacity: 0, scale: 0.9 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="bg-slate-800 rounded-xl p-8 shadow-2xl max-w-sm w-full border border-slate-600/30"
            >
              <div className="flex items-center space-x-4 mb-6">
                <div className="w-12 h-12 bg-red-500 rounded-full flex items-center justify-center">
                  <Plus className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white">Confirmar Eliminación</h2>
                  <p className="text-slate-300">Esta acción no se puede deshacer</p>
                </div>
              </div>
              
              <div className="bg-slate-700/50 rounded-lg p-4 mb-6">
                <p className="text-slate-300 mb-2">
                  ¿Estás seguro de que quieres eliminar la mesa <span className="font-bold text-white">Mesa {mesaToDelete.numero}</span>?
                </p>
                <p className="text-sm text-slate-400">
                  Se eliminarán todos los datos asociados a esta mesa.
                </p>
              </div>
              
              <div className="flex justify-end space-x-4">
                <button
                  onClick={() => setShowConfirmDeleteModal(false)}
                  className="px-4 py-2 rounded-lg text-slate-300 border border-slate-600 hover:bg-slate-700 transition-colors duration-200"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleDeleteMesa}
                  className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white transition-colors duration-200 flex items-center space-x-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>Eliminar Mesa</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* Animación de Cebando Mate */}
        {showCebandoAnimation && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-80 backdrop-blur-sm flex items-center justify-center z-50"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="bg-slate-800 rounded-xl p-8 shadow-2xl max-w-sm w-full mx-4 border border-slate-600/30"
            >
              <div className="flex flex-col items-center space-y-4">
                {/* Mate emoji animado */}
                <motion.div
                  animate={{ 
                    rotate: [0, 10, -10, 0],
                    scale: [1, 1.1, 1]
                  }}
                  transition={{ 
                    duration: 2, 
                    repeat: Infinity, 
                    ease: "easeInOut" 
                  }}
                  className="text-4xl"
                >
                  🧉
                </motion.div>
                
                {/* Spinner */}
                <motion.div 
                  className="w-8 h-8 border-4 border-slate-600 border-t-purple-500 rounded-full"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                />
                
                <div className="text-center">
                  <motion.h3 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="text-lg font-bold text-white mb-2"
                  >
                    Cebando el mate...
                  </motion.h3>
                  
                  <motion.p 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="text-slate-300 text-sm"
                  >
                    {cebandoMessage}
                  </motion.p>
                  
                  {/* Puntos animados */}
                  <motion.div 
                    className="flex justify-center space-x-1 mt-4"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.6 }}
                  >
                    {[0, 1, 2].map((i) => (
                      <motion.div
                        key={i}
                        className="w-2 h-2 bg-purple-400 rounded-full"
                        animate={{
                          scale: [1, 1.5, 1],
                          opacity: [0.5, 1, 0.5]
                        }}
                        transition={{
                          duration: 1.5,
                          repeat: Infinity,
                          delay: i * 0.2
                        }}
                      />
                    ))}
                  </motion.div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </div>
    </AdminLayout>
  );
};

export default TablesManagement;