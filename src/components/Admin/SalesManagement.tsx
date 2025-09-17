import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Download, Calendar, DollarSign, Package, User, Trash2 } from 'lucide-react';
// import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Venta } from '../../types';
import { getVentasByMes, deleteVenta } from '../../services/firebaseService';
import AdminLayout from '../Layout/AdminLayout';
import toast from 'react-hot-toast';

interface SalesManagementProps {
  onBack: () => void;
}

const SalesManagement: React.FC<SalesManagementProps> = ({ onBack }) => {
  const [ventas, setVentas] = useState<Venta[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletingSale, setDeletingSale] = useState<Venta | null>(null);

  useEffect(() => {
    loadVentas();
  }, [selectedMonth, selectedYear]);

  const loadVentas = async () => {
    setLoading(true);
    try {
      const mes = `${selectedYear}-${selectedMonth.toString().padStart(2, '0')}`;
      const ventasData = await getVentasByMes(mes);
      setVentas(ventasData);
    } catch (error) {
      console.error('Error al cargar ventas:', error);
      toast.error('Error al cargar las ventas');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = (venta: Venta) => {
    setDeletingSale(venta);
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    if (deletingSale) {
      try {
        await deleteVenta(deletingSale.id);
        toast.success('Venta eliminada correctamente');
        setShowDeleteModal(false);
        setDeletingSale(null);
        loadVentas();
      } catch (error) {
        console.error('Error al eliminar venta:', error);
        toast.error('Error al eliminar la venta');
      }
    }
  };

  // Calcular estadísticas
  const totalVentas = (ventas || []).reduce((sum, venta) => sum + (venta.total || 0), 0);
  const totalPedidos = ventas?.length || 0;
  const promedioVenta = totalPedidos > 0 ? totalVentas / totalPedidos : 0;

  // Productos más vendidos
  const productosVendidos: { [key: string]: { nombre: string; cantidad: number; total: number } } = {};
  (ventas || []).forEach(venta => {
    (venta.items || []).forEach(item => {
      if (productosVendidos[item.productoId]) {
        productosVendidos[item.productoId].cantidad += item.cantidad;
        productosVendidos[item.productoId].total += item.subtotal;
      } else {
        productosVendidos[item.productoId] = {
          nombre: item.nombre,
          cantidad: item.cantidad,
          total: item.subtotal
        };
      }
    });
  });

  const topProductos = Object.values(productosVendidos)
    .sort((a, b) => b.cantidad - a.cantidad)
    .slice(0, 5);

  // Ventas por administrador
  const ventasPorAdmin: { [key: string]: { nombre: string; total: number; ventas: number } } = {};
  (ventas || []).forEach(venta => {
    if (ventasPorAdmin[venta.adminId]) {
      ventasPorAdmin[venta.adminId].total += venta.total;
      ventasPorAdmin[venta.adminId].ventas += 1;
    } else {
      ventasPorAdmin[venta.adminId] = {
        nombre: venta.adminNombre,
        total: venta.total,
        ventas: 1
      };
    }
  });

  // Datos para gráficos
  const ventasPorDia = (ventas || []).reduce((acc: { [key: string]: number }, venta) => {
    const dia = venta.fecha.getDate().toString();
    acc[dia] = (acc[dia] || 0) + (venta.total || 0);
    return acc;
  }, {});

  const chartData = Object.entries(ventasPorDia).map(([dia, total]) => ({
    dia: `Día ${dia}`,
    total
  })).sort((a, b) => parseInt(a.dia.split(' ')[1]) - parseInt(b.dia.split(' ')[1]));

  // Exportar a CSV
  const exportToCSV = () => {
    const headers = ['Fecha', 'Mesa', 'Admin', 'Total', 'Método de Pago', 'Items'];
    const rows = ventas.map(venta => [
      venta.fecha.toLocaleDateString(),
      venta.numeroMesa.toString(),
      venta.adminNombre,
      venta.total.toString(),
      venta.metodoPago,
      venta.items.map(item => `${item.cantidad}x ${item.nombre}`).join('; ')
    ]);

    const csvContent = [headers, ...rows]
      .map(row => row.map(field => `"${field}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `ventas_${selectedYear}_${selectedMonth.toString().padStart(2, '0')}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast.success('Archivo CSV descargado correctamente');
  };

  const months = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ];

  const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i);

  if (loading) {
    return (
      <AdminLayout showBackButton onBack={onBack} title="Gestión de Ventas">
        <div className="text-center py-12">
          <div className="text-white text-lg">Cargando ventas...</div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout showBackButton onBack={onBack} title="Gestión de Ventas">
      <div className="bg-gradient-to-br from-slate-800 via-slate-900 to-slate-800 p-6">
        {/* Controles superiores */}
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
          <div className="bg-mate-50 bg-opacity-95 rounded-lg p-4 shadow-lg border border-mate-200 backdrop-blur-sm">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
              {/* Filtros de fecha */}
              <div className="flex flex-wrap gap-4">
                <div className="flex items-center space-x-2">
                  <Calendar className="w-5 h-5 text-mate-600" />
                  <motion.select
                    whileHover={{ scale: 1.02 }}
                    whileFocus={{ scale: 1.05 }}
                    transition={{ duration: 0.2 }}
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(Number(e.target.value))}
                    className="px-3 py-2 border border-mate-300 rounded-lg focus:ring-2 focus:ring-yerba-500 focus:border-transparent transition-all duration-200"
                  >
                    {months.map((month, index) => (
                      <option key={index} value={index + 1}>
                        {month}
                      </option>
                    ))}
                  </motion.select>
                </div>
                
                <motion.select
                  whileHover={{ scale: 1.02 }}
                  whileFocus={{ scale: 1.05 }}
                  transition={{ duration: 0.2 }}
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(Number(e.target.value))}
                  className="px-3 py-2 border border-mate-300 rounded-lg focus:ring-2 focus:ring-yerba-500 focus:border-transparent transition-all duration-200"
                >
                  {years.map(year => (
                    <option key={year} value={year}>
                      {year}
                    </option>
                  ))}
                </motion.select>
              </div>

              {/* Botón exportar */}
              <div className="flex items-center space-x-2">
                <motion.button
                  whileHover={{ 
                    scale: 1.05,
                    transition: { duration: 0.2 }
                  }}
                  whileTap={{ 
                    scale: 0.95,
                    transition: { duration: 0.1 }
                  }}
                  onClick={exportToCSV}
                  disabled={ventas?.length === 0}
                  className="bg-green-500 hover:bg-green-600 disabled:bg-gray-300 text-white px-4 py-2 rounded-lg transition-all duration-300 flex items-center space-x-2 shadow-lg hover:shadow-xl"
                >
                  <Download className="w-5 h-5" />
                  <span>Exportar CSV</span>
                </motion.button>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Estadísticas principales */}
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
                <p className="text-sm font-medium text-mate-600">Total Ventas</p>
                <p className="text-2xl font-bold text-mate-800">
                  ${totalVentas.toLocaleString()}
                </p>
              </div>
              <div className="p-3 bg-green-100 rounded-full">
                <DollarSign className="w-6 h-6 text-green-600" />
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
                <p className="text-sm font-medium text-mate-600">Total Pedidos</p>
                <p className="text-2xl font-bold text-mate-800">{totalPedidos}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-full">
                <Package className="w-6 h-6 text-blue-600" />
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
                <p className="text-sm font-medium text-mate-600">Promedio por Venta</p>
                <p className="text-2xl font-bold text-mate-800">
                  ${promedioVenta.toLocaleString()}
                </p>
              </div>
              <div className="p-3 bg-purple-100 rounded-full">
                <TrendingUp className="w-6 h-6 text-purple-600" />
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
                <p className="text-sm font-medium text-mate-600">Administradores</p>
                <p className="text-2xl font-bold text-mate-800">
                                      {Object.keys(ventasPorAdmin || {}).length}
                </p>
              </div>
              <div className="p-3 bg-orange-100 rounded-full">
                <User className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </motion.div>
        </div>

        {/* Gráfico de Ventas por Día - Versión Simplificada */}
        {chartData?.length > 0 && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-mate-50 bg-opacity-95 rounded-lg p-6 shadow-lg mb-8 border border-mate-200"
          >
            <h3 className="text-xl font-bold text-mate-800 mb-4">
              Ventas por Día - {months[selectedMonth - 1]} {selectedYear}
            </h3>
            <div className="space-y-4">
              {chartData.map((item, index) => (
                <div key={index} className="flex items-center space-x-4">
                  <div className="w-20 text-sm font-medium text-mate-600">
                    {item.dia}
                  </div>
                  <div className="flex-1 bg-mate-200 rounded-full h-8 relative">
                    <div 
                      className="bg-yerba-500 h-8 rounded-full transition-all duration-300"
                      style={{ 
                        width: `${Math.min((item.total / Math.max(...chartData.map(d => d.total))) * 100, 100)}%` 
                      }}
                    />
                    <div className="absolute inset-0 flex items-center justify-center text-sm font-medium text-mate-800">
                      ${item.total.toLocaleString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Productos más vendidos */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-mate-50 bg-opacity-95 rounded-lg p-6 shadow-lg border border-mate-200"
          >
            <h3 className="text-xl font-bold text-mate-800 mb-4 flex items-center space-x-2">
              <Package className="w-5 h-5 text-mate-600" />
              <span>Productos Más Vendidos del Mes</span>
            </h3>
                            {topProductos?.length > 0 ? (
              <div className="space-y-3">
                {topProductos.map((producto, index) => (
                  <div key={index} className="flex items-center justify-between bg-mate-100 rounded-lg p-3 border border-mate-300">
                    <div className="flex items-center space-x-3">
                      <div className="bg-yerba-500 text-white rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">
                        {index + 1}
                      </div>
                      <div>
                        <h4 className="font-bold text-mate-800">{producto.nombre}</h4>
                        <p className="text-sm text-mate-600">{producto.cantidad} unidades</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-yerba-600">${producto.total.toLocaleString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-mate-600 text-center py-8">No hay datos de productos</p>
            )}
          </motion.div>

          {/* Ventas por administrador */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.6 }}
            className="bg-mate-50 bg-opacity-95 rounded-lg p-6 shadow-lg border border-mate-200"
          >
            <h3 className="text-xl font-bold text-mate-800 mb-4">Ventas por Administrador</h3>
            <ul className="space-y-3">
              {Object.values(ventasPorAdmin).sort((a, b) => b.total - a.total).map((admin, index) => (
                <li key={index} className="flex items-center justify-between text-mate-700">
                  <span className="font-medium">{admin.nombre}</span>
                  <span className="text-mate-600">{admin.ventas} ventas</span>
                  <span className="font-bold text-yerba-600">${admin.total.toLocaleString()}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        </div>

        {/* Lista de Ventas */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="mt-8 bg-mate-50 bg-opacity-95 rounded-lg shadow-lg overflow-x-auto border border-mate-200"
        >
          <div className="p-6">
            <h3 className="text-xl font-bold text-mate-800 mb-4">Detalle de Ventas</h3>
          </div>
                      {ventas?.length === 0 ? (
            <p className="text-mate-600 text-center py-8">No hay ventas registradas para este período.</p>
          ) : (
            <table className="min-w-full divide-y divide-mate-200">
              <thead className="bg-mate-100">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-mate-600 uppercase tracking-wider">Fecha</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-mate-600 uppercase tracking-wider">Mesa</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-mate-600 uppercase tracking-wider">Admin</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-mate-600 uppercase tracking-wider">Total</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-mate-600 uppercase tracking-wider">Método de Pago</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-mate-600 uppercase tracking-wider">Items</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-mate-600 uppercase tracking-wider">Acciones</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-mate-200">
                {ventas.map(venta => (
                  <tr key={venta.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-mate-900">
                      {venta.fecha.toLocaleDateString()} {venta.fecha.toLocaleTimeString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-mate-900">
                      {venta.numeroMesa}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-mate-900">
                      {venta.adminNombre}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-mate-900">
                      ${venta.total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-mate-900">
                      {venta.metodoPago}
                    </td>
                    <td className="px-6 py-4 text-sm text-mate-900 max-w-xs truncate">
                      {venta.items.map(item => `${item.cantidad}x ${item.nombre}`).join(', ')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button
                        onClick={() => handleDeleteClick(venta)}
                        className="text-red-600 hover:text-red-900 ml-4"
                        title="Eliminar venta"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </motion.div>

        {/* Modal de Confirmación de Eliminación */}
        {showDeleteModal && deletingSale && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-lg p-6 shadow-xl max-w-sm w-full text-center"
            >
              <h2 className="text-xl font-bold text-mate-800 mb-4">Confirmar Eliminación de Venta</h2>
              <p className="text-mate-700 mb-6">
                ¿Estás seguro de que quieres eliminar la venta del **{deletingSale.fecha.toLocaleDateString()}** con total de **${deletingSale.total.toLocaleString()}**?
                Esta acción es irreversible.
              </p>
              <div className="flex justify-center space-x-4">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold py-2 px-4 rounded transition-colors duration-200"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleConfirmDelete}
                  className="bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded transition-colors duration-200"
                >
                  Eliminar
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default SalesManagement;