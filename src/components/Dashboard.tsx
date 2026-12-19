import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Users, DollarSign, CreditCard, Banknote, Clock, CheckCircle, Utensils } from 'lucide-react';
import { useStore } from '../store/useStore';
import { Mesa, PedidoItem } from '../types';
import { updateMesa, addMesa, deleteMesa, registrarVentaYLiberarMesa, descontarStockPedido } from '../services/firebase';
import PedidoModal from './PedidoModal';
import EditarPedidoModal from './EditarPedidoModal';
import RemitoModal from './RemitoModal';
import { formatoEspera, minutosDesde } from '../utils/dates';

// Curva ease-out fuerte para entradas/salidas (respuesta inmediata)
const EASE_OUT = [0.23, 1, 0.32, 1] as const;

// Función para ordenar mesas por número
const ordenarMesas = (mesasArray: Mesa[]) => {
  return [...mesasArray].sort((a, b) => {
    // Si ambas tienen numeroMesa, ordenar por número
    if (a.numeroMesa !== undefined && b.numeroMesa !== undefined) {
      return a.numeroMesa - b.numeroMesa;
    }
    // Si solo una tiene numeroMesa, poner la que no tiene al final
    if (a.numeroMesa === undefined && b.numeroMesa !== undefined) {
      return 1;
    }
    if (a.numeroMesa !== undefined && b.numeroMesa === undefined) {
      return -1;
    }
    // Si ninguna tiene numeroMesa, mantener orden original
    return 0;
  });
};

const Dashboard: React.FC = () => {
  const { 
    mesas, 
    productos, 
    totalVendidoHoy, 
    totalEfectivo, 
    totalTransferencia,
    updateMesa: updateMesaStore,
    addVenta: addVentaStore,
    deleteMesa: deleteMesaStore,
    setProductoStock
  } = useStore();
  
  const [selectedMesa, setSelectedMesa] = useState<Mesa | null>(null);
  const [showPedidoModal, setShowPedidoModal] = useState(false);
  const [showEditarPedidoModal, setShowEditarPedidoModal] = useState(false);
  const [mesaRemito, setMesaRemito] = useState<Mesa | null>(null);
  const [localMesas, setLocalMesas] = useState<Mesa[]>(() => ordenarMesas(mesas));
  const [liberatingMesaId, setLiberatingMesaId] = useState<string | null>(null);
  const [liberatedMesaId, setLiberatedMesaId] = useState<string | null>(null);
  const [showNuevaMesaModal, setShowNuevaMesaModal] = useState(false);
  const [nuevoNumeroMesa, setNuevoNumeroMesa] = useState('');
  const [errorNumeroMesa, setErrorNumeroMesa] = useState('');
  const [creandoMesa, setCreandoMesa] = useState(false);
  // Reloj para el "hace X min" de las mesas ocupadas (se refresca cada 30 s)
  const [ahora, setAhora] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setAhora(new Date()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  // Sincronizar localMesas con el store global (que viene de Firebase)
  useEffect(() => {
    // Ordenar las mesas por numeroMesa antes de sincronizar
    const mesasOrdenadas = ordenarMesas(mesas);
    
    // Sincronizar con las mesas ordenadas
    setLocalMesas(mesasOrdenadas);
  }, [mesas]); // Solo depender de mesas del store

  // Asegurar que el modal se cierre cuando no hay mesa seleccionada
  useEffect(() => {
    if (!selectedMesa) {
      setShowPedidoModal(false);
      setShowEditarPedidoModal(false);
    }
  }, [selectedMesa]);

  const handleAddPedido = (mesa: Mesa) => {
    setSelectedMesa(mesa);
    setShowPedidoModal(true);
  };

  const handleEditarPedido = (mesa: Mesa) => {
    setSelectedMesa(mesa);
    setShowEditarPedidoModal(true);
  };

  const handleVerRemito = (mesa: Mesa) => {
    setMesaRemito(mesa);
  };

  const handleSaveEditedPedido = async (pedido: PedidoItem[], metodoPago: 'efectivo' | 'transferencia', nombreCliente?: string) => {
    if (!selectedMesa) return;

    console.log('🔄 Iniciando guardado de pedido editado...');

    const total = pedido.reduce((sum, item) => sum + item.total, 0);
    const updatedMesa: Mesa = {
      ...selectedMesa,
      nombreCliente: nombreCliente || selectedMesa.nombreCliente,
      estado: 'ocupada',
      pedido,
      total,
      metodoPago,
      hora: new Date()
    };

    // Cerrar modal INMEDIATAMENTE para mejor UX
    setShowEditarPedidoModal(false);
    setSelectedMesa(null);

    // Actualización optimista - actualizar el store local primero
    updateMesaStore(updatedMesa);

    try {
      // Luego actualizar en Firebase en segundo plano
      if (mesas.find(m => m.id === selectedMesa.id)) {
        console.log('📝 Actualizando mesa en Firebase...');
        await updateMesa(updatedMesa);
      } else {
        console.log('🆕 Creando nueva mesa en Firebase...');
        await addMesa(updatedMesa);
      }
      
      console.log('✅ Pedido editado guardado exitosamente');
      
    } catch (error) {
      console.error('❌ Error saving edited pedido:', error);
      alert('Error al guardar el pedido editado. Verifica la conexión a Firebase.');
      // El listener de Firebase revertirá el cambio si falla
    }
  };

  const handleSavePedido = async (pedido: PedidoItem[], metodoPago: 'efectivo' | 'transferencia', nombreCliente?: string) => {
    if (!selectedMesa) return;

    console.log('🔄 Iniciando guardado de pedido...');

    const total = pedido.reduce((sum, item) => sum + item.total, 0);
    const updatedMesa: Mesa = {
      ...selectedMesa,
      nombreCliente: nombreCliente || selectedMesa.nombreCliente,
      estado: 'ocupada',
      pedido,
      total,
      metodoPago,
      hora: new Date()
    };

    // Cerrar modal INMEDIATAMENTE para mejor UX
    setShowPedidoModal(false);
    setSelectedMesa(null);

    // Actualización optimista - actualizar el store local primero
    updateMesaStore(updatedMesa);

    try {
      // Luego actualizar en Firebase en segundo plano
      if (mesas.find(m => m.id === selectedMesa.id)) {
        console.log('📝 Actualizando mesa en Firebase...');
        await updateMesa(updatedMesa);
      } else {
        console.log('🆕 Creando nueva mesa en Firebase...');
        await addMesa(updatedMesa);
      }
      
      console.log('✅ Pedido guardado exitosamente');
      
    } catch (error) {
      console.error('❌ Error saving pedido:', error);
      alert('Error al guardar el pedido. Verifica la conexión a Firebase.');
      // El listener de Firebase revertirá el cambio si falla
    }
  };



  const handleLiberarMesa = async (mesa: Mesa) => {
    if (liberatingMesaId) return; // evita doble click mientras se guarda
    setLiberatingMesaId(mesa.id);

    try {
      if (mesa.pedido.length > 0 && mesa.metodoPago) {
        const venta = {
          tipo: 'mesa' as const,
          mesaId: mesa.id,
          numeroMesa: mesa.numeroMesa,
          detalles: mesa.pedido,
          total: mesa.total,
          metodoPago: mesa.metodoPago,
          hora: new Date()
        };

        // Venta + liberar mesa en una sola escritura atómica
        const ventaId = await registrarVentaYLiberarMesa(mesa, venta);
        addVentaStore({ id: ventaId, ...venta });

        // El stock se descuenta después: si falla, la venta ya quedó registrada
        const stocks = await descontarStockPedido(mesa.pedido);
        stocks.forEach(({ productoId, stock }) => setProductoStock(productoId, stock));
      } else {
        // Mesa sin pedido cobrable: solo se libera
        await updateMesa({
          ...mesa,
          nombreCliente: undefined,
          estado: 'libre',
          pedido: [],
          total: 0,
          metodoPago: undefined,
          hora: undefined
        });
      }

      setLiberatingMesaId(null);
      setLiberatedMesaId(mesa.id);
      setTimeout(() => setLiberatedMesaId(null), 1600);

      setShowPedidoModal(false);
      setSelectedMesa(null);
    } catch (error) {
      console.error('Error liberating mesa:', error);
      alert('Error al liberar la mesa. Verifica la conexión a Firebase.');
      setLiberatingMesaId(null);
    }
  };

  const handleDeleteMesa = async (mesa: Mesa) => {
    if (!confirm(`¿Estás seguro de que quieres eliminar la Mesa ${mesa.numeroMesa || 'N/A'}? Esta acción no se puede deshacer.`)) {
      return;
    }

    try {
      // Agregar animación de eliminación
      const mesaId = mesa.id;
      
      // Animar la eliminación
      setLocalMesas(prev => prev.map(m => 
        m.id === mesaId 
          ? { ...m, eliminando: true }
          : m
      ));
      
      // Esperar un poco para la animación
      await new Promise(resolve => setTimeout(resolve, 300));
      
      // Eliminar de Firebase (el store se sincronizará automáticamente)
      await deleteMesa(mesa.id);
      deleteMesaStore(mesa.id);
      
      console.log(`✅ Mesa ${mesa.id} eliminada exitosamente`);
    } catch (error) {
      console.error('Error deleting mesa:', error);
      alert('Error al eliminar la mesa. Verifica la conexión a Firebase.');
      
      // Si hay error, restaurar la mesa
      setLocalMesas(prev => prev.map(m => 
        m.id === mesa.id 
          ? { ...m, eliminando: false }
          : m
      ));
    }
  };

  const handleAddNewMesa = () => {
    setShowNuevaMesaModal(true);
    setNuevoNumeroMesa('');
    setErrorNumeroMesa('');
  };

  const handleCrearMesa = async () => {
    // Prevenir ejecución múltiple
    if (creandoMesa) {
      console.log('⏳ Ya se está creando una mesa, espera...');
      return;
    }
    
    // Validar que se haya ingresado un número
    if (!nuevoNumeroMesa.trim()) {
      setErrorNumeroMesa('Debes ingresar un número de mesa');
      return;
    }

    // Validar que sea un número válido
    const numero = parseInt(nuevoNumeroMesa.trim());
    if (isNaN(numero) || numero <= 0) {
      setErrorNumeroMesa('Debes ingresar un número válido mayor a 0');
      return;
    }

    // Validar que no sea un número muy alto (evitar problemas de UI)
    if (numero > 999) {
      setErrorNumeroMesa('El número de mesa no puede ser mayor a 999');
      return;
    }

    // Verificar que no exista una mesa con ese número en el store
    const mesaExistente = mesas.find(m => m.numeroMesa === numero);
    
    console.log('🔍 Verificando duplicados:', {
      numero,
      mesaExistente,
      totalMesas: mesas.length
    });
    
    if (mesaExistente) {
      setErrorNumeroMesa(`Ya existe una mesa con el número ${numero}`);
      return;
    }

    try {
      // Marcar como creando INMEDIATAMENTE
      setCreandoMesa(true);
      
      console.log('🆕 Creando nueva mesa...');
      
      const newMesa: Mesa = {
        id: '', // Firebase generará el ID
        numeroMesa: numero,
        estado: 'libre',
        pedido: [],
        total: 0,
        metodoPago: undefined,
        hora: undefined
      };

      // Crear en Firebase - Firebase generará un ID único
      const mesaRef = await addMesa(newMesa);
      
      console.log(`✅ Mesa creada en Firebase con ID: ${mesaRef.id}`);
      
      // NO llamar a addMesaStore aquí - el listener de Firebase lo hará automáticamente
      // Esto evita duplicados
      
      console.log(`✅ Nueva mesa ${numero} creada exitosamente`);
      
      // Cerrar modal y limpiar estado
      setShowNuevaMesaModal(false);
      setNuevoNumeroMesa('');
      setErrorNumeroMesa('');
      
    } catch (error) {
      console.error('❌ Error creating new mesa:', error);
      alert('Error al crear la nueva mesa. Verifica la conexión a Firebase.');
    } finally {
      // Siempre resetear el flag de creando
      setCreandoMesa(false);
    }
  };

  const handleCancelarNuevaMesa = () => {
    setShowNuevaMesaModal(false);
    setNuevoNumeroMesa('');
    setErrorNumeroMesa('');
  };

  const getMesaEstado = (mesa: Mesa) => {
    if (mesa.estado === 'ocupada') {
      // Si tiene pedido pero no método de pago, está pendiente
      if (mesa.pedido.length > 0 && !mesa.metodoPago) {
        return 'pendiente';
      }
      // Si tiene pedido y método de pago, está ocupada pero puede recibir más productos
      if (mesa.pedido.length > 0 && mesa.metodoPago) {
        return 'con_pedido';
      }
      return 'ocupada';
    }
    return 'libre';
  };

  const getMesaVisual = (estado: string) => {
    switch (estado) {
      case 'libre':
        return {
          emoji: '🪑',
          colorClasses: 'bg-emerald-800 border-emerald-700 text-emerald-50',
          border: 'border-emerald-700',
          shadow: 'shadow-lg shadow-emerald-900/30',
          text: 'Libre',
          description: 'Mesa disponible'
        };
      case 'ocupada':
        return {
          emoji: '🍽️',
          colorClasses: 'bg-red-700 border-red-600 text-red-50',
          border: 'border-red-600',
          shadow: 'shadow-lg shadow-red-900/30',
          text: 'Ocupada',
          description: 'Mesa en uso'
        };
      case 'pendiente':
        return {
          emoji: '⏰',
          colorClasses: 'bg-amber-700 border-amber-600 text-amber-50',
          border: 'border-amber-600',
          shadow: 'shadow-lg shadow-amber-900/30',
          text: 'Pendiente',
          description: 'Esperando pago'
        };
      case 'con_pedido':
        return {
          emoji: '🍽️',
          colorClasses: 'bg-blue-700 border-blue-600 text-blue-50',
          border: 'border-blue-600',
          shadow: 'shadow-lg shadow-blue-900/30',
          text: 'Con Pedido',
          description: 'Pedido activo'
        };
      default:
        return {
          emoji: '🪑',
          colorClasses: 'bg-emerald-800 border-emerald-700 text-emerald-50',
          border: 'border-emerald-700',
          shadow: 'shadow-lg shadow-emerald-900/30',
          text: 'Libre',
          description: 'Mesa disponible'
        };
    }
  };

  const getMesaIcon = (estado: string) => {
    switch (estado) {
      case 'libre':
        return <CheckCircle className="h-full w-full text-emerald-100" />;
      case 'ocupada':
        return <Utensils className="h-full w-full text-red-100" />;
      case 'pendiente':
        return <Clock className="h-full w-full text-amber-100" />;
      case 'con_pedido':
        return <Plus className="h-full w-full text-blue-100" />;
      default:
        return <Users className="h-full w-full text-slate-100" />;
    }
  };

  return (
    <div className="space-y-8 animate-fade-in-up">
      {/* Stats Cards */}
      <div className="grid grid-cols-3 gap-2 sm:gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card hover-lift stat-card"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-slate-300 text-[11px] sm:text-sm font-medium leading-tight">Total Vendido Hoy</p>
              <p className="text-sm sm:text-2xl font-bold text-blue-400 tabular-nums break-all">${totalVendidoHoy.toFixed(2)}</p>
            </div>
            <DollarSign className="hidden sm:block h-8 w-8 text-blue-400" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="card hover-lift stat-card"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-slate-300 text-[11px] sm:text-sm font-medium leading-tight">Efectivo</p>
              <p className="text-sm sm:text-2xl font-bold text-green-400 tabular-nums break-all">${totalEfectivo.toFixed(2)}</p>
            </div>
            <Banknote className="hidden sm:block h-8 w-8 text-green-400" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="card hover-lift stat-card"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-slate-300 text-[11px] sm:text-sm font-medium leading-tight">Transferencia</p>
              <p className="text-sm sm:text-2xl font-bold text-cyan-400 tabular-nums break-all">${totalTransferencia.toFixed(2)}</p>
            </div>
            <CreditCard className="hidden sm:block h-8 w-8 text-cyan-400" />
          </div>
        </motion.div>
      </div>

      {/* Mesas Grid */}
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-100 mb-4 sm:mb-6 animate-slide-in-left">
          Estado de Mesas ({localMesas.length})
        </h2>
        
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4 md:gap-6">
          <AnimatePresence mode="popLayout" initial={false}>
          {ordenarMesas(localMesas).map((mesa, index) => {
            const estado = getMesaEstado(mesa);
            const visual = getMesaVisual(estado);
            const icon = getMesaIcon(estado);
            
            return (
              <motion.div
                key={mesa.id}
                layout="position"
                initial={{ opacity: 0, y: 12, scale: 0.96 }}
                animate={{
                  opacity: mesa.eliminando ? 0 : 1,
                  scale: mesa.eliminando ? 0.94 : 1,
                  y: 0
                }}
                exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.18, ease: EASE_OUT } }}
                transition={{
                  // stagger corto y con tope para no frenar la carga de muchas mesas
                  delay: mesa.eliminando ? 0 : Math.min(index * 0.035, 0.3),
                  duration: mesa.eliminando ? 0.25 : 0.32,
                  ease: EASE_OUT,
                  layout: { type: 'spring', duration: 0.4, bounce: 0.15 }
                }}
                className={`mesa-card relative p-3 sm:p-4 md:p-6 rounded-lg sm:rounded-xl md:rounded-2xl border-2 ${visual.colorClasses} ${visual.border} backdrop-blur-md shadow-lg ${
                  liberatingMesaId === mesa.id ? 'mesa-card--busy ring-2 sm:ring-4 ring-yellow-400 ring-opacity-75' : ''
                } ${
                  liberatedMesaId === mesa.id ? 'ring-2 sm:ring-4 ring-green-400 ring-opacity-75' : ''
                } ${
                  mesa.eliminando ? 'ring-2 sm:ring-4 ring-red-400 ring-opacity-75' : ''
                }`}
              >
                {/* Emoji de mesa */}
                <div className="text-center mb-2 sm:mb-3">
                  <motion.div
                    className="text-2xl sm:text-3xl md:text-4xl mb-1 sm:mb-2"
                    key={estado}
                    initial={{ opacity: 0, scale: 0.85, filter: 'blur(2px)' }}
                    animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                    transition={{ duration: 0.25, ease: EASE_OUT }}
                  >
                    {visual.emoji}
                  </motion.div>
                  <h3 className="text-sm sm:text-base md:text-lg font-bold text-white">Mesa {mesa.numeroMesa || 'N/A'}</h3>
                </div>

                {/* Estado de la mesa */}
                <div className="text-center mb-2 sm:mb-3 md:mb-4">
                  <div className="flex items-center justify-center space-x-1 sm:space-x-2 mb-1">
                    <div className="h-3 w-3 sm:h-4 sm:w-4 md:h-5 md:w-5">
                      {icon}
                    </div>
                    <span className="text-white text-xs sm:text-sm font-medium">{visual.text}</span>
                  </div>
                  <p className="text-white text-xs opacity-80 hidden sm:block">{visual.description}</p>
                   
                  {mesa.total > 0 && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.2, ease: EASE_OUT }}
                      className="mt-2 p-1.5 sm:p-2 bg-white bg-opacity-20 rounded-lg"
                    >
                      <p className="text-white font-bold text-sm sm:text-base md:text-lg">${mesa.total.toFixed(2)}</p>
                      {mesa.nombreCliente && (
                        <p className="text-white text-xs sm:text-sm font-medium mt-1 bg-blue-600 bg-opacity-30 px-2 py-1 rounded">
                          👤 {mesa.nombreCliente}
                        </p>
                      )}
                      {mesa.pedido.length > 0 && (
                        <div className="text-white text-xs opacity-80">
                          <p className="mb-1">📦 {mesa.pedido.length} producto{mesa.pedido.length !== 1 ? 's' : ''}</p>
                          <div className="max-h-16 overflow-y-auto">
                            {mesa.pedido.slice(0, 3).map((item, idx) => (
                              <p key={idx} className="truncate text-xs">
                                • {item.nombre} x{item.cantidad}
                              </p>
                            ))}
                            {mesa.pedido.length > 3 && (
                              <p className="text-xs opacity-60">
                                +{mesa.pedido.length - 3} más...
                              </p>
                            )}
                          </div>
                        </div>
                      )}
                      {mesa.metodoPago && (
                        <p className="text-white text-xs opacity-80 mt-1">
                          💳 {mesa.metodoPago === 'efectivo' ? 'Efectivo' : 'Transferencia'}
                        </p>
                      )}
                      {mesa.hora && (
                        <p className="text-white text-xs opacity-70 mt-1 tabular-nums">
                          🕐 {mesa.hora.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })}
                          <span className={`block ${minutosDesde(mesa.hora, ahora) >= 60 ? 'text-amber-200 font-semibold' : ''}`}>
                            ⏳ {formatoEspera(mesa.hora, ahora)}
                          </span>
                        </p>
                      )}
                    </motion.div>
                  )}
                </div>

                {/* Botones de acción */}
                <div className="space-y-1.5 sm:space-y-2">
                  {estado === 'libre' ? (
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      transition={{ duration: 0.1 }}
                      onClick={() => handleAddPedido(mesa)}
                      className="w-full flex items-center justify-center space-x-1 sm:space-x-2 py-1.5 sm:py-2 md:py-3 px-2 sm:px-3 md:px-4 bg-white bg-opacity-20 hover:bg-opacity-30 text-white rounded-lg sm:rounded-xl transition-all hover:bg-white hover:text-emerald-600 font-medium border border-white border-opacity-30 text-xs sm:text-sm"
                    >
                      <Plus className="h-3 w-3 sm:h-4 sm:w-4" />
                      <span className="text-xs sm:text-sm">Agregar Pedido</span>
                    </motion.button>
                  ) : estado === 'con_pedido' ? (
                    <div className="space-y-1.5 sm:space-y-2">
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        transition={{ duration: 0.1 }}
                        onClick={() => handleEditarPedido(mesa)}
                        className="w-full flex items-center justify-center space-x-1 sm:space-x-2 py-1.5 sm:py-2 px-2 sm:px-3 md:px-4 bg-orange-600 hover:bg-orange-500 text-white rounded-lg transition-all font-medium border border-orange-500 hover:border-orange-600 text-xs sm:text-sm"
                      >
                        <span className="text-xs sm:text-sm">✏️ Editar Pedido</span>
                      </motion.button>

                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        transition={{ duration: 0.1 }}
                        onClick={() => handleVerRemito(mesa)}
                        className="w-full flex items-center justify-center space-x-1 sm:space-x-2 py-1.5 sm:py-2 px-2 sm:px-3 md:px-4 bg-slate-600 hover:bg-slate-500 text-white rounded-lg transition-all font-medium border border-slate-500 hover:border-slate-400 text-xs sm:text-sm"
                      >
                        <span className="text-xs sm:text-sm">🧾 Ver Remito</span>
                      </motion.button>

                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        transition={{ duration: 0.1 }}
                        onClick={() => handleLiberarMesa(mesa)}
                        disabled={liberatingMesaId === mesa.id}
                        className={`w-full py-1.5 sm:py-2 px-2 sm:px-3 md:px-4 transition-all text-xs sm:text-sm font-medium border rounded-lg ${
                          liberatingMesaId === mesa.id
                            ? 'bg-gray-400 text-gray-600 border-gray-400 cursor-not-allowed'
                            : 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-500 hover:border-emerald-600'
                        }`}
                      >
                        {liberatingMesaId === mesa.id ? (
                          <span className="flex items-center justify-center space-x-2">
                            <div className="animate-spin rounded-full h-3 w-3 sm:h-4 sm:w-4 border-b-2 border-gray-600"></div>
                            <span className="text-xs sm:text-sm">Liberando...</span>
                          </span>
                        ) : (
                          <span className="text-xs sm:text-sm">Liberar Mesa</span>
                        )}
                      </motion.button>
                      
  
                    </div>
                  ) : (
                    <div className="space-y-1.5 sm:space-y-2">
                      {mesa.pedido.length > 0 && (
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          transition={{ duration: 0.1 }}
                          onClick={() => handleVerRemito(mesa)}
                          className="w-full flex items-center justify-center space-x-1 sm:space-x-2 py-1.5 sm:py-2 px-2 sm:px-3 md:px-4 bg-slate-600 hover:bg-slate-500 text-white rounded-lg transition-all font-medium border border-slate-500 hover:border-slate-400 text-xs sm:text-sm"
                        >
                          <span className="text-xs sm:text-sm">🧾 Ver Remito</span>
                        </motion.button>
                      )}
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        transition={{ duration: 0.1 }}
                        onClick={() => handleLiberarMesa(mesa)}
                        disabled={liberatingMesaId === mesa.id}
                        className={`w-full py-2 sm:py-3 px-2 sm:px-3 md:px-4 transition-all text-xs sm:text-sm font-medium border rounded-lg sm:rounded-xl ${
                          liberatingMesaId === mesa.id
                            ? 'bg-yellow-600 text-yellow-100 border-yellow-500 cursor-not-allowed'
                            : 'bg-white bg-opacity-20 hover:bg-opacity-30 text-white hover:bg-white hover:text-red-600 border-white border-opacity-30'
                        }`}
                      >
                        {liberatingMesaId === mesa.id ? (
                          <span className="flex items-center justify-center">
                            <motion.div
                              className="w-3 h-3 sm:w-4 sm:h-4 border-2 border-yellow-200 border-t-transparent rounded-full mr-1 sm:mr-2"
                              animate={{ rotate: 360 }}
                              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                            />
                            <span className="text-xs sm:text-sm">Liberando...</span>
                          </span>
                        ) : (
                          <span className="text-xs sm:text-sm">Liberar Mesa</span>
                        )}
                      </motion.button>
                    </div>
                  )}
                  
                  {/* Botón de eliminar mesa */}
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ duration: 0.1 }}
                    onClick={() => handleDeleteMesa(mesa)}
                    className="w-full py-1.5 sm:py-2 px-2 sm:px-3 md:px-4 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-all text-xs font-medium border border-red-500 hover:border-red-600 shadow-lg"
                  >
                    🗑️ <span className="hidden sm:inline">Eliminar Mesa</span><span className="sm:hidden">Eliminar</span>
                  </motion.button>
                </div>

                {/* Indicador de estado animado */}
                {estado === 'pendiente' && (
                  <motion.div
                    className="absolute top-1 sm:top-2 right-1 sm:right-2 w-2 h-2 sm:w-3 sm:h-3 bg-yellow-400 rounded-full"
                    animate={{ scale: [1, 1.5, 1] }}
                    transition={{ duration: 1, repeat: Infinity }}
                  />
                )}

                {/* Indicador de eliminación */}
                {mesa.eliminando && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="absolute inset-0 bg-red-500 bg-opacity-90 rounded-xl sm:rounded-2xl flex items-center justify-center"
                  >
                    <div className="text-center text-white">
                      <motion.div
                        className="text-4xl sm:text-6xl mb-2"
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      >
                        🗑️
                      </motion.div>
                      <p className="text-sm sm:text-lg font-bold">Eliminando...</p>
                      <p className="text-xs sm:text-sm opacity-90">Mesa {mesa.numeroMesa || 'N/A'}</p>
                    </div>
                  </motion.div>
                )}

                {/* Overlay de éxito al liberar */}
                {liberatedMesaId === mesa.id && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.22, ease: EASE_OUT }}
                    className="absolute inset-0 bg-green-500 bg-opacity-90 rounded-xl sm:rounded-2xl flex items-center justify-center"
                  >
                    <div className="text-center text-white">
                      <motion.div
                        className="text-4xl sm:text-6xl mb-2"
                        initial={{ scale: 0.6, rotate: -12 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ type: 'spring', duration: 0.45, bounce: 0.35 }}
                      >
                        ✅
                      </motion.div>
                      <p className="text-lg font-bold">¡Mesa Liberada!</p>
                      <p className="text-sm opacity-90">Lista para nuevos pedidos</p>
                    </div>
                  </motion.div>
                )}
              </motion.div>
            );
          })}
          </AnimatePresence>
          
          {/* Botón para agregar nueva mesa */}
          <motion.div
            layout="position"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: Math.min(localMesas.length * 0.035, 0.3), duration: 0.32, ease: EASE_OUT }}
            className="mesa-card relative p-6 rounded-2xl border-2 border-dashed border-slate-400 border-opacity-50 bg-slate-800 bg-opacity-30 backdrop-blur-md shadow-lg hover:border-slate-300"
          >
            <div className="text-center">
              <motion.div
                className="text-4xl mb-4"
              >
                ➕
              </motion.div>
              <h3 className="text-lg font-bold text-slate-300 mb-2">Nueva Mesa</h3>
              <p className="text-slate-400 text-sm mb-4">Agregar mesa adicional</p>
              
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleAddNewMesa()}
                className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-all font-medium border border-blue-500 hover:border-blue-600 shadow-lg"
              >
                <Plus className="h-4 w-4 inline mr-2" />
                Agregar Mesa
              </motion.button>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Pedido Modal */}
      <AnimatePresence>
        {showPedidoModal && selectedMesa && (
          <PedidoModal
            mesa={selectedMesa}
            productos={productos}
            onSave={handleSavePedido}
            onClose={() => {
              setShowPedidoModal(false);
              setSelectedMesa(null);
            }}
          />
        )}
      </AnimatePresence>

      {/* Modal de Editar Pedido */}
      <AnimatePresence>
        {showEditarPedidoModal && selectedMesa && (
          <EditarPedidoModal
            mesa={selectedMesa}
            productos={productos}
            onSave={handleSaveEditedPedido}
            onClose={() => {
              setShowEditarPedidoModal(false);
              setSelectedMesa(null);
            }}
          />
        )}
      </AnimatePresence>

      {/* Modal de Remito */}
      {mesaRemito && (
        <RemitoModal
          titulo={`Mesa ${mesaRemito.numeroMesa || 'N/A'}`}
          subtitulo={mesaRemito.nombreCliente}
          pedido={mesaRemito.pedido}
          total={mesaRemito.total}
          metodoPago={mesaRemito.metodoPago}
          hora={mesaRemito.hora}
          onClose={() => setMesaRemito(null)}
        />
      )}

      {/* Modal Nueva Mesa */}
      <AnimatePresence>
        {showNuevaMesaModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="card max-w-md w-full modal-mobile"
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-blue-600 rounded-lg">
                    <span className="text-2xl">🪑</span>
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-slate-100">
                      Nueva Mesa
                    </h2>
                    <p className="text-slate-300 text-sm">
                      Ingresa el número de la nueva mesa
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleCancelarNuevaMesa}
                  className="p-2 hover:bg-slate-700 rounded-lg transition-colors text-slate-400 hover:text-slate-200"
                >
                  <span className="text-xl">✖️</span>
                </button>
              </div>

              {/* Formulario */}
              <div className="space-y-4">
                <div>
                  <label className="block text-slate-300 text-sm font-medium mb-2">
                    🪑 Número de Mesa
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={nuevoNumeroMesa}
                    onChange={(e) => {
                      setNuevoNumeroMesa(e.target.value);
                      setErrorNumeroMesa(''); // Limpiar error al escribir
                    }}
                    placeholder="Ej: 13"
                    className="input-field w-full text-center text-lg font-semibold"
                    autoFocus
                  />
                  {errorNumeroMesa && (
                    <p className="text-red-400 text-sm mt-2">
                      ⚠️ {errorNumeroMesa}
                    </p>
                  )}
                </div>

                {/* Información adicional */}
                <div className="p-3 bg-blue-900 bg-opacity-20 rounded-lg border border-blue-700">
                  <p className="text-blue-200 text-sm mb-2">
                    💡 <strong>Consejo:</strong> Puedes usar cualquier número que prefieras, 
                    siempre que no esté duplicado.
                  </p>
                  
                  {/* Mostrar números de mesa existentes */}
                  <div className="mt-3">
                    <p className="text-blue-200 text-xs mb-2">
                      📋 Mesas existentes: {localMesas.length > 0 ? 
                        ordenarMesas(localMesas)
                          .map(m => m.numeroMesa || 'N/A')
                          .filter(num => num !== 'N/A')
                          .join(', ') 
                        : 'Ninguna'
                      }
                    </p>
                  </div>
                </div>
              </div>

              {/* Botones */}
              <div className="modal-buttons-mobile">
                <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-3">
                  <button
                    onClick={handleCancelarNuevaMesa}
                    className="btn-secondary text-sm sm:text-base py-2 sm:py-3 flex-1 sm:flex-none"
                  >
                    ❌ Cancelar
                  </button>
                  <button
                    onClick={handleCrearMesa}
                    disabled={creandoMesa}
                    className={`btn-primary text-sm sm:text-base py-2 sm:py-3 flex-1 sm:flex-none ${
                      creandoMesa ? 'opacity-50 cursor-not-allowed' : ''
                    }`}
                  >
                    {creandoMesa ? '⏳ Creando...' : '🪑 Crear Mesa'}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Dashboard;