import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Settings } from 'lucide-react';
import { useTables } from '../../hooks/useTables';
import { Mesa } from '../../types';
import ClientLayout from '../Layout/ClientLayout';
import CodigoMesa from './CodigoMesa';
import Logo from '../Logo';


interface TableSelectionProps {
  onTableSelect: (mesa: Mesa) => void;
  onAdminClick: () => void;
}

const TableSelection: React.FC<TableSelectionProps> = ({ onTableSelect, onAdminClick }) => {
  const { mesas, loading, loadMesas } = useTables();
  
  // Cargar mesas al montar el componente solo si no están ya cargadas
  useEffect(() => {
    console.log('🪑 TableSelection montado, verificando mesas...', { 
      mesasCount: mesas.length, 
      loading,
      hasCachedMesas: localStorage.getItem('tableMesas') ? 'Sí' : 'No'
    });
    
    // Solo cargar si no hay mesas ya cargadas y no está cargando
    if (mesas.length === 0 && !loading) {
      console.log('🪑 Cargando mesas desde Firebase...');
      loadMesas();
    } else if (mesas.length > 0) {
      console.log('✅ Mesas ya cargadas desde cache:', mesas.length);
    }
  }, []); // Solo ejecutar al montar el componente
  const [localState, setLocalState] = useState({
    selectedMesa: null as Mesa | null,
    showCodigoMesa: false
  });
  const [hoveredTable, setHoveredTable] = useState<string | null>(null);

  const handleTableClick = (mesa: Mesa) => {
    if (mesa.estado === 'disponible') {
      // Agregar un pequeño delay para mostrar la animación de carga
      setLocalState(prev => ({
        ...prev,
        selectedMesa: mesa,
        showCodigoMesa: false // Primero mostrar loading
      }));
      
      // Simular carga antes de mostrar el código
      setTimeout(() => {
        setLocalState(prev => ({
          ...prev,
          showCodigoMesa: true
        }));
        // Actualizar URL para mantener consistencia
        window.history.pushState({}, '', `/mesa/${mesa.numero}/codigo`);
      }, 800);
    }
  };

  const handleCodigoValido = (mesa: Mesa) => {
    console.log('🎯 [TableSelection] handleCodigoValido llamado con mesa:', mesa);
    console.log('🎯 [TableSelection] Mesa completa:', mesa);
    onTableSelect(mesa);
  };

  const handleVolverAMesas = () => {
    // CORRECCIÓN: Resetear completamente el estado al volver
    setLocalState(prev => ({
      ...prev,
      selectedMesa: null,
      showCodigoMesa: false
    }));
    // Restaurar URL original
    window.history.pushState({}, '', '/mesas');
  };

  const getTableColor = (estado: string, isHovered: boolean) => {
    if (estado === 'disponible') {
      return isHovered 
        ? 'bg-gradient-to-br from-yerba-400 to-yerba-500 border-yerba-300 shadow-xl transform scale-105' 
        : 'bg-gradient-to-br from-yerba-300 to-yerba-400 border-yerba-200 hover:shadow-lg';
    }
    return 'bg-gradient-to-br from-red-400 to-red-500 border-red-300';
  };

  // Si está mostrando el código de mesa, renderizar CodigoMesa
  if (localState.showCodigoMesa && localState.selectedMesa) {
    return (
      <CodigoMesa
        mesa={localState.selectedMesa}
        onCodigoValido={handleCodigoValido}
        onVolver={handleVolverAMesas}
      />
    );
  }

  // Si hay una mesa seleccionada pero aún no se muestra el código, mostrar loading
  if (localState.selectedMesa && !localState.showCodigoMesa) {
    return (
      <ClientLayout title="Preparando Mesa">
        <div className="min-h-screen flex items-center justify-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="text-center"
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              className="w-16 h-16 border-4 border-mate-600 border-t-transparent rounded-full mx-auto mb-6"
            />
            <h2 className="text-2xl font-bold text-white mb-2">
              Preparando Mesa {localState.selectedMesa.numero}
            </h2>
            <p className="text-mate-100">
              Configurando tu experiencia...
            </p>
          </motion.div>
        </div>
      </ClientLayout>
    );
  }

  return (
    <ClientLayout title="Selecciona tu Mesa">
      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="max-w-4xl mx-auto"
      >
        {/* Logo y Botón Admin */}
        <motion.div 
          initial={{ opacity: 0, y: -15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="flex items-center justify-between mb-8"
        >
          <div className="flex items-center space-x-4">
            <Logo size="lg" animated={true} showText={true} />
            <div>
              <h1 className="text-3xl font-bold text-white text-shadow">Selecciona tu Mesa</h1>
              <p className="text-mate-100 text-shadow">Elige una mesa disponible para comenzar</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onAdminClick}
              className="flex items-center space-x-2 bg-white bg-opacity-20 hover:bg-opacity-30 text-white px-4 py-2 rounded-lg transition-all duration-200 backdrop-blur-sm border border-white border-opacity-30"
            >
              <Settings className="w-5 h-5" />
              <span className="font-medium">Admin</span>
            </motion.button>
            

          </div>
        </motion.div>

        {/* Estadísticas */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8"
        >
          <div className="bg-white bg-opacity-20 backdrop-blur-sm rounded-lg p-4 border border-white border-opacity-30">
            <div className="flex items-center space-x-3">
              <Users className="w-6 h-6 text-white" />
              <div>
                <p className="text-white text-shadow font-medium">Total Mesas</p>
                <p className="text-2xl font-bold text-white text-shadow">{mesas.length}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white bg-opacity-20 backdrop-blur-sm rounded-lg p-4 border border-white border-opacity-30">
            <div className="flex items-center space-x-3">
              <div className="w-6 h-6 bg-green-400 rounded-full"></div>
              <div>
                <p className="text-white text-shadow font-medium">Disponibles</p>
                <p className="text-2xl font-bold text-white text-shadow">
                  {mesas.filter(m => m.estado === 'disponible').length}
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white bg-opacity-20 backdrop-blur-sm rounded-lg p-4 border border-white border-opacity-30">
            <div className="flex items-center space-x-3">
              <div className="w-6 h-6 bg-red-400 rounded-full"></div>
              <div>
                <p className="text-white text-shadow font-medium">Ocupadas</p>
                <p className="text-2xl font-bold text-white text-shadow">
                  {mesas.filter(m => m.estado === 'ocupada').length}
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Loading */}
        {loading ? (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
            <p className="text-white text-shadow">Cargando mesas...</p>
          </motion.div>
        ) : mesas.length === 0 ? (
          /* Mensaje cuando no hay mesas */
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="text-center py-12"
          >
            <div className="bg-white bg-opacity-20 backdrop-blur-sm rounded-lg p-8 border border-white border-opacity-30">
              <div className="text-6xl mb-4">🪑</div>
              <h3 className="text-xl font-bold text-white mb-4">No hay mesas disponibles</h3>
              <p className="text-white text-opacity-90 mb-4">
                No se encontraron mesas en la base de datos.
              </p>
              <div className="text-sm text-white text-opacity-75">
                <p>Posibles causas:</p>
                <ul className="mt-2 space-y-1">
                  <li>• Firebase no está configurado correctamente</li>
                  <li>• No hay mesas creadas en la base de datos</li>
                  <li>• Problema de conexión con Firebase</li>
                </ul>
              </div>
              <button
                onClick={() => loadMesas()}
                className="mt-4 bg-mate-600 hover:bg-mate-700 text-white px-4 py-2 rounded-lg transition-colors duration-200"
              >
                Reintentar carga
              </button>
            </div>
          </motion.div>
        ) : (
          /* Grid de Mesas */
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4"
          >
            <AnimatePresence>
              {mesas.map((mesa, index) => (
                <motion.div
                  key={mesa.id}
                  initial={{ opacity: 0, scale: 0.8, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.8, y: -20 }}
                  transition={{ 
                    delay: 0.1 + (index * 0.05), 
                    duration: 0.5,
                    type: "spring",
                    stiffness: 100,
                    damping: 15
                  }}
                  whileHover={{ 
                    scale: 1.05,
                    transition: { duration: 0.2 }
                  }}
                  whileTap={{ 
                    scale: 0.95,
                    transition: { duration: 0.1 }
                  }}
                  onHoverStart={() => setHoveredTable(mesa.id)}
                  onHoverEnd={() => setHoveredTable(null)}
                  onClick={() => handleTableClick(mesa)}
                  className={`${getTableColor(mesa.estado, hoveredTable === mesa.id)} 
                    cursor-pointer rounded-xl p-6 border-2 transition-all duration-300 
                    ${mesa.estado === 'disponible' ? 'hover:shadow-2xl' : 'cursor-not-allowed opacity-75'}
                    transform-gpu`}
                >
                  <div className="text-center">
                    <div className="text-4xl mb-2">🪑</div>
                    <h3 className="text-xl font-bold text-white mb-2">Mesa {mesa.numero}</h3>
                    <p className="text-white text-opacity-90 text-sm mb-2">
                      {mesa.capacidad || 4} personas
                    </p>
                    {mesa.codigo && (
                      <div className="bg-white bg-opacity-20 rounded-lg p-2 mb-2 border border-white border-opacity-30">
                        <p className="text-white text-xs font-mono font-bold">
                          Código: {mesa.codigo}
                        </p>
                      </div>
                    )}
                    <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                      mesa.estado === 'disponible' 
                        ? 'bg-green-500 text-white' 
                        : 'bg-red-500 text-white'
                    }`}>
                      {mesa.estado === 'disponible' ? 'Disponible' : 'Ocupada'}
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}

        {/* Información adicional */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.6 }}
          className="mt-8 text-center"
        >
          <div className="bg-white bg-opacity-20 backdrop-blur-sm rounded-lg p-4 border border-white border-opacity-30">
            <p className="text-white text-shadow text-sm">
              <strong>Instrucciones:</strong> Toca una mesa disponible para ingresar el código de acceso. 
              El código se encuentra en la mesa física.
            </p>
          </div>
        </motion.div>
      </motion.div>
    </ClientLayout>
  );
};

export default TableSelection;