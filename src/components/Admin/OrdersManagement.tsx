import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Clock, CheckCircle, XCircle, Edit3, Trash2, Eye } from 'lucide-react';
import { Pedido } from '../../types';
import { getPedidos, updatePedido, deletePedido, subscribeToPedidos } from '../../services/firebaseService';
import AdminLayout from '../Layout/AdminLayout';
import toast from 'react-hot-toast';

interface OrdersManagementProps {
  onBack: () => void;
}

const OrdersManagement: React.FC<OrdersManagementProps> = ({ onBack }) => {
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPedido, setSelectedPedido] = useState<Pedido | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');

  useEffect(() => {
    // Cargar pedidos iniciales
    const loadPedidos = async () => {
      try {
        const pedidosData = await getPedidos();
        setPedidos(pedidosData);
      } catch (error) {
        console.error('Error al cargar pedidos:', error);
        toast.error('Error al cargar los pedidos');
      } finally {
        setLoading(false);
      }
    };

    loadPedidos();

    // Suscribirse a cambios en tiempo real
    const unsubscribe = subscribeToPedidos((pedidosData) => {
      setPedidos(pedidosData);
    });

    return () => unsubscribe();
  }, []);

  const handleUpdateEstado = async (pedidoId: string, nuevoEstado: Pedido['estado']) => {
    try {
      await updatePedido(pedidoId, { estado: nuevoEstado });
      toast.success('Estado del pedido actualizado');
    } catch (error) {
      console.error('Error al actualizar pedido:', error);
      toast.error('Error al actualizar el pedido');
    }
  };

  const handleDeletePedido = async (pedidoId: string) => {
    if (!confirm('¿Estás seguro de que deseas eliminar este pedido?')) return;
    
    try {
      await deletePedido(pedidoId);
      toast.success('Pedido eliminado correctamente');
    } catch (error) {
      console.error('Error al eliminar pedido:', error);
      toast.error('Error al eliminar el pedido');
    }
  };

  const getStatusColor = (estado: string) => {
    switch (estado) {
      case 'pendiente':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'preparando':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'listo':
        return 'bg-green-100 text-green-800 border-green-300';
      case 'entregado':
        return 'bg-gray-100 text-gray-800 border-gray-300';
      case 'cancelado':
        return 'bg-red-100 text-red-800 border-red-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getStatusIcon = (estado: string) => {
    switch (estado) {
      case 'pendiente':
        return <Clock className="w-4 h-4" />;
      case 'preparando':
        return <Clock className="w-4 h-4 text-blue-600" />;
      case 'listo':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'entregado':
        return <CheckCircle className="w-4 h-4 text-gray-600" />;
      case 'cancelado':
        return <XCircle className="w-4 h-4 text-red-600" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  const filteredPedidos = filterStatus === 'all' 
    ? pedidos 
    : pedidos.filter(p => p.estado === filterStatus);

  const estados = [
    { value: 'all', label: 'Todos', count: pedidos?.length || 0 },
    { value: 'pendiente', label: 'Pendientes', count: pedidos?.filter(p => p.estado === 'pendiente').length || 0 },
    { value: 'preparando', label: 'Preparando', count: pedidos?.filter(p => p.estado === 'preparando').length || 0 },
    { value: 'listo', label: 'Listos', count: pedidos?.filter(p => p.estado === 'listo').length || 0 },
    { value: 'entregado', label: 'Entregados', count: pedidos?.filter(p => p.estado === 'entregado').length || 0 }
  ];

  if (loading) {
    return (
      <AdminLayout showBackButton onBack={onBack} title="Gestión de Pedidos">
        <div className="text-center py-12">
          <div className="text-white text-lg">Cargando pedidos...</div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout showBackButton onBack={onBack} title="Gestión de Pedidos">
      <div className="max-w-7xl mx-auto">
        {/* Filtros */}
        <motion.div 
          initial={{ opacity: 0, y: -20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ 
            duration: 0.6,
            ease: [0.25, 0.46, 0.45, 0.94],
            type: "spring",
            stiffness: 100,
            damping: 15
          }}
          className="mb-8"
        >
          <div className="bg-white bg-opacity-95 rounded-lg p-4 shadow-lg backdrop-blur-sm">
            <div className="flex flex-wrap gap-2">
              {estados.map((estado, index) => (
                <motion.button
                  key={estado.value}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ 
                    delay: 0.1 + index * 0.05,
                    duration: 0.4,
                    ease: [0.25, 0.46, 0.45, 0.94]
                  }}
                  whileHover={{ 
                    scale: 1.05,
                    transition: { duration: 0.2 }
                  }}
                  whileTap={{ 
                    scale: 0.95,
                    transition: { duration: 0.1 }
                  }}
                  onClick={() => setFilterStatus(estado.value)}
                  className={`px-4 py-2 rounded-full transition-all duration-300 flex items-center space-x-2 ${
                    filterStatus === estado.value
                      ? 'bg-mate-600 text-white shadow-lg'
                      : 'bg-mate-100 text-mate-700 hover:bg-mate-200 hover:shadow-md'
                  }`}
                >
                  <span>{estado.label}</span>
                  <motion.span 
                    className="bg-black bg-opacity-20 px-2 py-1 rounded-full text-xs"
                    whileHover={{ scale: 1.1 }}
                    transition={{ duration: 0.2 }}
                  >
                    {estado.count}
                  </motion.span>
                </motion.button>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Lista de Pedidos */}
        <div className="space-y-4">
          {filteredPedidos?.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-12 bg-white bg-opacity-95 rounded-lg shadow-lg"
            >
              <div className="text-6xl mb-4">📋</div>
              <h3 className="text-xl font-bold text-mate-800 mb-2">No hay pedidos</h3>
              <p className="text-mate-600">
                {filterStatus === 'all' ? 'No hay pedidos registrados' : `No hay pedidos con estado "${filterStatus}"`}
              </p>
            </motion.div>
          ) : (
            filteredPedidos.map((pedido, index) => (
              <motion.div
                key={pedido.id}
                initial={{ opacity: 0, y: 30, scale: 0.95, rotateX: -10 }}
                animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
                transition={{ 
                  delay: 0.2 + index * 0.1, 
                  duration: 0.6,
                  ease: [0.25, 0.46, 0.45, 0.94],
                  type: "spring",
                  stiffness: 100,
                  damping: 15
                }}
                whileHover={{ 
                  scale: 1.02,
                  y: -2,
                  transition: { duration: 0.2 }
                }}
                className="bg-white bg-opacity-95 rounded-lg shadow-lg p-6 backdrop-blur-sm hover:shadow-xl transition-all duration-300"
              >
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
                  {/* Información del pedido */}
                  <div className="flex-1">
                    <div className="flex items-center space-x-4 mb-3">
                      <h3 className="text-lg font-bold text-mate-800">
                        Mesa {pedido.numeroMesa}
                      </h3>
                      <div className={`inline-flex items-center space-x-1 px-3 py-1 rounded-full border ${getStatusColor(pedido.estado)}`}>
                        {getStatusIcon(pedido.estado)}
                        <span className="text-sm font-medium capitalize">{pedido.estado}</span>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                      <div>
                        <p className="text-sm text-mate-600">
                          <strong>Fecha:</strong> {pedido.fechaCreacion?.toLocaleDateString() || 'Fecha no disponible'} {pedido.fechaCreacion?.toLocaleTimeString() || ''}
                        </p>
                        <p className="text-sm text-mate-600">
                          <strong>Método de Pago:</strong> {pedido.metodoPago}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-mate-600">
                          <strong>Total:</strong> <span className="text-lg font-bold text-yerba-600">${pedido.total?.toLocaleString() || '0'}</span>
                        </p>
                        <p className="text-sm text-mate-600">
                          <strong>Items:</strong> {pedido.items?.length || 0} productos
                        </p>
                      </div>
                    </div>

                    {/* Items del pedido */}
                    <div className="bg-mate-50 rounded-lg p-3">
                      <div className="space-y-1">
                        {pedido.items?.map((item, itemIndex) => (
                          <div key={itemIndex} className="flex justify-between text-sm">
                            <span>{item.cantidad}x {item.nombre}</span>
                            <span className="font-medium">${item.subtotal?.toLocaleString() || '0'}</span>
                          </div>
                        )) || <p className="text-sm text-mate-500">No hay items disponibles</p>}
                      </div>
                    </div>
                  </div>

                  {/* Acciones */}
                  <div className="flex flex-col space-y-2 lg:ml-6">
                    {/* Cambiar estado */}
                    <div className="flex flex-wrap gap-2">
                      {pedido.estado === 'pendiente' && (
                        <button
                          onClick={() => handleUpdateEstado(pedido.id, 'preparando')}
                          className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded text-sm transition-colors duration-200"
                        >
                          Preparar
                        </button>
                      )}
                      {pedido.estado === 'preparando' && (
                        <button
                          onClick={() => handleUpdateEstado(pedido.id, 'listo')}
                          className="bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded text-sm transition-colors duration-200"
                        >
                          Marcar Listo
                        </button>
                      )}
                      {pedido.estado === 'listo' && (
                        <button
                          onClick={() => handleUpdateEstado(pedido.id, 'entregado')}
                          className="bg-gray-500 hover:bg-gray-600 text-white px-3 py-1 rounded text-sm transition-colors duration-200"
                        >
                          Entregado
                        </button>
                      )}
                      {(pedido.estado === 'pendiente' || pedido.estado === 'preparando') && (
                        <button
                          onClick={() => handleUpdateEstado(pedido.id, 'cancelado')}
                          className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded text-sm transition-colors duration-200"
                        >
                          Cancelar
                        </button>
                      )}
                    </div>

                    {/* Acciones adicionales */}
                    <div className="flex space-x-2">
                      <button
                        onClick={() => setSelectedPedido(pedido)}
                        className="bg-mate-500 hover:bg-mate-600 text-white p-2 rounded transition-colors duration-200"
                        title="Ver detalles"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeletePedido(pedido.id)}
                        className="bg-red-500 hover:bg-red-600 text-white p-2 rounded transition-colors duration-200"
                        title="Eliminar pedido"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </AdminLayout>
  );
};

export default OrdersManagement;