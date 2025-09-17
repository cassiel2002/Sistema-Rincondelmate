import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { 
  BarChart3, 
  ShoppingBag, 
  Users, 
  TrendingUp,
  Clock,
  DollarSign,
  Coffee,
  Calendar,
  BrainCircuit,
  Trash2,
  RefreshCw,
  Eye,
  X
} from 'lucide-react';
import toast from 'react-hot-toast'; // ✅ AGREGAR ESTA IMPORTACIÓN
import AdminLayout from '../Layout/AdminLayout';
import { getPedidos, getVentasByMes } from '../../services/firebaseService';
import { DashboardStats, Pedido, Venta } from '../../types';
import AIAnalysisWidget from './AIAnalysisWidget';
import Logo from '../Logo';

interface DashboardProps {
  onNavigate: (section: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentView, setCurrentView] = useState<string>('dashboard');
  const [loadingSection, setLoadingSection] = useState<string | null>(null);


  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        setLoading(true);
        const now = new Date();
        const currentYear = now.getFullYear();
        const currentMonth = now.getMonth() + 1;
        
        // CORRECCIÓN: Formatear como string "YYYY-MM"
        const monthString = `${currentYear}-${currentMonth.toString().padStart(2, '0')}`;
        
        console.log('Cargando datos del dashboard para mes:', monthString);
        
        const [pedidos, ventas] = await Promise.all([
          getPedidos(),
          getVentasByMes(monthString) // Usar string formateado
        ]);
        
        console.log('Pedidos cargados:', pedidos?.length || 0);
        console.log('Ventas cargadas:', ventas?.length || 0);

        // Calcular estadísticas con validación
        const today = new Date().toDateString();
        const ventasDelDia = (ventas || []).filter(v => {
          try {
            return v.fecha.toDateString() === today;
          } catch (error) {
            console.warn('Error al procesar fecha de venta:', error);
            return false;
          }
        });
        
        const ventasDelMes = (ventas || []).reduce((sum, venta) => sum + (venta.total || 0), 0);
        const ventasDelDiaTotal = (ventasDelDia || []).reduce((sum, venta) => sum + (venta.total || 0), 0);
        
        const pedidosPendientes = (pedidos || []).filter(p => p.estado === 'pendiente' || p.estado === 'preparando').length;
        
        // Productos más vendidos con validación
        const productosVendidos: { [key: string]: { nombre: string; cantidad: number } } = {};
        (ventas || []).forEach(venta => {
          try {
            (venta.items || []).forEach(item => {
              if (productosVendidos[item.productoId]) {
                productosVendidos[item.productoId].cantidad += (item.cantidad || 0);
              } else {
                productosVendidos[item.productoId] = {
                  nombre: item.nombre || 'Producto desconocido',
                  cantidad: item.cantidad || 0
                };
              }
            });
          } catch (error) {
            console.warn('Error al procesar items de venta:', error);
          }
        });

        console.log('Productos vendidos (acumulado):', productosVendidos);

        const productoMasVendido = Object.values(productosVendidos).reduce(
          (max, producto) => producto.cantidad > max.cantidad ? producto : max,
          { nombre: 'Ninguno', cantidad: 0 }
        );

        console.log('Producto más vendido:', productoMasVendido);

        // Ventas por admin con validación
        const ventasPorAdmin: { [key: string]: { nombre: string; total: number; ventas: number } } = {};
        (ventas || []).forEach(venta => {
          try {
            if (ventasPorAdmin[venta.adminId]) {
              ventasPorAdmin[venta.adminId].total += (venta.total || 0);
              ventasPorAdmin[venta.adminId].ventas += 1;
            } else {
              ventasPorAdmin[venta.adminId] = {
                nombre: venta.adminNombre || 'Admin desconocido',
                total: venta.total || 0,
                ventas: 1
              };
            }
          } catch (error) {
            console.warn('Error al procesar venta por admin:', error);
          }
        });

        setStats({
          ventasDelMes,
          ventasDelDia: ventasDelDiaTotal,
          pedidosPendientes,
          mesasOcupadas: 0, // Se calculará en tiempo real
          productoMasVendido,
          ventasPorAdmin
        });
        
        console.log('Dashboard cargado exitosamente');
      } catch (error) {
        console.error('Error detallado al cargar datos del dashboard:', error);
        // Eliminado el mensaje de error para evitar confusión
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();
  }, []);

  const handleNavigateWithDelay = (section: string) => {
    setLoadingSection(section);
    
    // Simular un pequeño retraso para mostrar el feedback visual
    setTimeout(() => {
      onNavigate(section);
      setLoadingSection(null);
    }, 800); // 800ms de retraso para dar tiempo a ver el feedback
  };





  const menuItems = [
    {
      title: 'Gestión de Mesas',
      description: 'Ver estado y liberar mesas',
      icon: Users,
      color: 'bg-blue-500',
      section: 'mesas',
      action: () => handleNavigateWithDelay('mesas')
    },
    {
      title: 'Pedidos',
      description: 'Gestionar pedidos activos',
      icon: ShoppingBag,
      color: 'bg-green-500',
      section: 'pedidos',
      action: () => handleNavigateWithDelay('pedidos')
    },
    {
      title: 'Productos',
      description: 'Administrar catálogo',
      icon: Coffee,
      color: 'bg-orange-500',
      section: 'productos',
      action: () => handleNavigateWithDelay('productos')
    },
    {
      title: 'Ventas',
      description: 'Reportes y estadísticas',
      icon: BarChart3,
      color: 'bg-purple-500',
      section: 'ventas',
      action: () => handleNavigateWithDelay('ventas')
    },
    {
      title: 'Análisis IA',
      description: 'Análisis de consumo y promociones',
      icon: BrainCircuit,
      color: 'bg-indigo-500',
      section: 'ai-analysis',
      action: () => handleNavigateWithDelay('ai-analysis')
    }
  ];

  if (loading) {
    return (
      <AdminLayout title="Cebando el mate...">
        <div className="flex items-center justify-center py-12">
          <div className="bg-white bg-opacity-95 rounded-xl p-8 shadow-2xl">
            <div className="flex flex-col items-center space-y-4">
              {/* Logo del mate animado */}
              <Logo size="md" animated={true} showText={false} />
              
              <motion.div 
                className="loading-spinner"
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              />
              
              <div className="text-center">
                <motion.h3 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="text-lg font-bold text-mate-900 mb-2"
                >
                  Panel de Administración
                </motion.h3>
                
                <motion.p 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="text-mate-700 text-base font-medium"
                >
                  Cebando el mate... 🧉
                </motion.p>
                
                <motion.div 
                  className="flex justify-center space-x-1 mt-4"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.6 }}
                >
                  {[0, 1, 2].map((i) => (
                    <motion.div
                      key={i}
                      className="w-2 h-2 bg-mate-400 rounded-full"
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
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title={currentView === 'dashboard' ? "Dashboard" : "Análisis de IA"}>
      {currentView === 'dashboard' ? (
        <div className="max-w-7xl mx-auto">
          {/* Estadísticas principales */}
          {stats && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <motion.div 
                initial={{ opacity: 0, y: 20, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ 
                  delay: 0.1, 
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
                className="bg-mate-50 bg-opacity-95 rounded-lg p-6 shadow-lg border border-mate-200 backdrop-blur-sm"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-mate-600">Ventas del Mes</p>
                    <p className="text-2xl font-bold text-mate-800">${stats.ventasDelMes.toLocaleString()}</p>
                  </div>
                  <div className="p-3 bg-green-100 rounded-full">
                    <TrendingUp className="w-6 h-6 text-green-600" />
                  </div>
                </div>
              </motion.div>

              <motion.div 
                initial={{ opacity: 0, y: 20, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ 
                  delay: 0.2, 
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
                className="bg-mate-50 bg-opacity-95 rounded-lg p-6 shadow-lg border border-mate-200 backdrop-blur-sm"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-mate-600">Ventas de Hoy</p>
                    <p className="text-2xl font-bold text-mate-800">${stats.ventasDelDia.toLocaleString()}</p>
                  </div>
                  <div className="p-3 bg-blue-100 rounded-full">
                    <DollarSign className="w-6 h-6 text-blue-600" />
                  </div>
                </div>
              </motion.div>

              <motion.div 
                initial={{ opacity: 0, y: 20, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ 
                  delay: 0.3, 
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
                className="bg-mate-50 bg-opacity-95 rounded-lg p-6 shadow-lg border border-mate-200 backdrop-blur-sm"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-mate-600">Pedidos Pendientes</p>
                    <p className="text-2xl font-bold text-mate-800">{stats.pedidosPendientes}</p>
                  </div>
                  <div className="p-3 bg-yellow-100 rounded-full">
                    <Clock className="w-6 h-6 text-yellow-600" />
                  </div>
                </div>
              </motion.div>

              <motion.div 
                initial={{ opacity: 0, y: 20, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ 
                  delay: 0.4, 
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
                className="bg-mate-50 bg-opacity-95 rounded-lg p-6 shadow-lg border border-mate-200 backdrop-blur-sm"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-mate-600">Producto Top</p>
                    <p className="text-lg font-bold text-mate-800 truncate">{stats.productoMasVendido.nombre}</p>
                    <p className="text-sm text-mate-600">{stats.productoMasVendido.cantidad} vendidos</p>
                  </div>
                  <div className="p-3 bg-orange-100 rounded-full">
                    <Coffee className="w-6 h-6 text-orange-600" />
                  </div>
                </div>
              </motion.div>
            </div>
          )}

          {/* Menu de navegación */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {menuItems.map((item, index) => {
              const Icon = item.icon;
              const isLoading = loadingSection === item.section;
              
              return (
                <motion.div
                  key={item.section}
                  initial={{ opacity: 0, y: 30, scale: 0.9, rotateX: -15 }}
                  animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
                  transition={{ 
                    delay: 0.5 + index * 0.1, 
                    duration: 0.8,
                    ease: [0.25, 0.46, 0.45, 0.94],
                    type: "spring",
                    stiffness: 100,
                    damping: 15
                  }}
                  whileHover={{ 
                    scale: 1.05, 
                    y: -5,
                    rotateY: 2,
                    transition: { 
                      duration: 0.3,
                      ease: [0.25, 0.46, 0.45, 0.94]
                    }
                  }}
                  whileTap={{ 
                    scale: 0.98,
                    transition: { duration: 0.1 }
                  }}
                  className="bg-mate-50 bg-opacity-95 hover:bg-mate-100 hover:bg-opacity-95 rounded-lg shadow-lg transition-all duration-300 hover:shadow-xl transform cursor-pointer overflow-hidden border border-mate-200 backdrop-blur-sm"
                  onClick={item.action}
                >
                  <div className="p-6 relative">
                    {isLoading && (
                      <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-mate-50 bg-opacity-90 flex items-center justify-center rounded-lg backdrop-blur-sm"
                      >
                        <div className="flex flex-col items-center space-y-2">
                          {/* Mate emoji animado */}
                          <motion.div
                            animate={{ 
                              rotate: [0, 8, -8, 0],
                              scale: [1, 1.1, 1]
                            }}
                            transition={{ 
                              duration: 2, 
                              repeat: Infinity, 
                              ease: [0.25, 0.46, 0.45, 0.94]
                            }}
                            className="text-3xl"
                          >
                            🧉
                          </motion.div>
                          
                          {/* Spinner tradicional */}
                          <motion.div 
                            className="loading-spinner"
                            animate={{ rotate: 360 }}
                            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                          />
                          
                          <span className="text-mate-800 font-medium text-sm">Cebando el mate...</span>
                          
                          {/* Puntos animados */}
                          <motion.div 
                            className="flex justify-center space-x-1"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                          >
                            {[0, 1, 2].map((i) => (
                              <motion.div
                                key={i}
                                className="w-1 h-1 bg-mate-400 rounded-full"
                                animate={{
                                  scale: [1, 1.5, 1],
                                  opacity: [0.5, 1, 0.5]
                                }}
                                transition={{
                                  duration: 1.5,
                                  repeat: Infinity,
                                  delay: i * 0.2,
                                  ease: [0.25, 0.46, 0.45, 0.94]
                                }}
                              />
                            ))}
                          </motion.div>
                        </div>
                      </motion.div>
                    )}
                    
                    <div className="flex items-center space-x-4">
                      <motion.div 
                        className={`p-3 rounded-full ${item.color} text-white`}
                        whileHover={{ 
                          scale: 1.1,
                          rotate: 5,
                          transition: { duration: 0.2 }
                        }}
                      >
                        <Icon className="w-6 h-6" />
                      </motion.div>
                      
                      <div className="flex-1">
                        <motion.h3 
                          className="text-lg font-bold text-mate-800 mb-1"
                          whileHover={{ 
                            color: "#8B4513",
                            transition: { duration: 0.2 }
                          }}
                        >
                          {item.title}
                        </motion.h3>
                        <p className="text-mate-600 text-sm">{item.description}</p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>



          {/* Ventas por administrador */}
          {stats && Object.keys(stats.ventasPorAdmin).length > 0 && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 }}
              className="mt-8 bg-mate-50 bg-opacity-95 rounded-lg shadow-lg p-6 border border-mate-200"
            >
              <h3 className="text-xl font-bold text-mate-800 mb-4">Ventas por Administrador</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {Object.entries(stats.ventasPorAdmin).map(([adminId, data]) => (
                  <div key={adminId} className="bg-mate-100 rounded-lg p-4 border border-mate-300">
                    <h4 className="font-bold text-mate-800">{data.nombre}</h4>
                    <p className="text-mate-600">
                      {data.ventas} ventas • ${data.total.toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            </motion.div>
          )}


        </div>
      ) : (
        <AIAnalysisWidget onBack={() => setCurrentView('dashboard')} />
      )}
    </AdminLayout>
  );
};

export default Dashboard;