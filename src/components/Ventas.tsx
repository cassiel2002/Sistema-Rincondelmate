import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { BarChart3, Download, Trash2, Filter, Eye, Edit } from 'lucide-react';
import { useStore } from '../store/useStore';
import { Venta } from '../types';
import { deleteVenta, updateVenta, updateProductoStock } from '../services/firebase';
import VentaDetalleModal from './VentaDetalleModal';
import EditarVentaModal from './EditarVentaModal';
import {
  Periodo,
  getPeriodoRange,
  isSameLocalDay,
  msUntilNextMidnight,
  toLocalDateKey,
} from '../utils/dates';
import {
  FiltroMetodo,
  FiltroTipo,
  calcularTotales,
  filtrarVentas,
  getFechaVenta,
  getMesaLabel,
  ordenarVentasValidas,
} from '../utils/ventas';
import { exportarVentasExcel } from '../utils/ventasExport';

const PERIODOS: Record<Periodo, { label: string; corto: string; texto: string; icono: string }> = {
  dia: { label: 'Día', corto: 'D', texto: 'Hoy', icono: '📅' },
  semana: { label: 'Semana', corto: 'S', texto: 'Esta Semana', icono: '📆' },
  mes: { label: 'Mes', corto: 'M', texto: 'Este Mes', icono: '🗓️' },
};

const Ventas: React.FC = () => {
  const {
    ventas,
    mesas,
    deleteVenta: deleteVentaStore,
    updateVenta: updateVentaStore
  } = useStore();
  const [filtroFecha, setFiltroFecha] = useState('');
  const [filtroMetodo, setFiltroMetodo] = useState<FiltroMetodo>('todos');
  const [filtroTipo, setFiltroTipo] = useState<FiltroTipo>('todos');
  const [selectedVenta, setSelectedVenta] = useState<Venta | null>(null);
  const [editingVenta, setEditingVenta] = useState<Venta | null>(null);
  const [selectedPeriodo, setSelectedPeriodo] = useState<Periodo>('dia');
  // Fecha de referencia para calcular el período. Se renueva a medianoche
  // para que "Hoy" no quede pegado en el día anterior si la app queda abierta.
  const [referencia, setReferencia] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setTimeout(() => setReferencia(new Date()), msUntilNextMidnight());
    return () => window.clearTimeout(timer);
  }, [referencia]);

  // Rango del período en HORA LOCAL (ver src/utils/dates.ts)
  const rangoPeriodo = useMemo(
    () => getPeriodoRange(selectedPeriodo, referencia),
    [selectedPeriodo, referencia]
  );
  const fechaInicio = toLocalDateKey(rangoPeriodo.inicio);
  const fechaFin = toLocalDateKey(rangoPeriodo.fin);

  const todasLasVentas = useMemo(() => ordenarVentasValidas(ventas), [ventas]);

  const ventasFiltradas = useMemo(
    () =>
      filtrarVentas(todasLasVentas, {
        fechaEspecifica: filtroFecha || undefined,
        rango: rangoPeriodo,
        metodo: filtroMetodo,
        tipo: filtroTipo,
      }),
    [todasLasVentas, filtroFecha, rangoPeriodo, filtroMetodo, filtroTipo]
  );

  const handleDelete = async (id: string) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar este registro?')) {
      try {
        await deleteVenta(id);
        deleteVentaStore(id);
      } catch (error) {
        console.error('Error deleting record:', error);
        alert('Error al eliminar el registro');
      }
    }
  };

  const handleEditVenta = (venta: Venta) => {
    setEditingVenta(venta);
  };

  const handleSaveEditedVenta = async (ventaEditada: Venta) => {
    const ventaOriginal = editingVenta;
    if (!ventaOriginal) return;

    try {
      // Diferencia de cantidades por producto (positivo = se vendió más)
      const diferenciasStock = new Map<string, number>();
      ventaOriginal.detalles.forEach(item => {
        diferenciasStock.set(item.productoId, (diferenciasStock.get(item.productoId) || 0) - item.cantidad);
      });
      ventaEditada.detalles.forEach(item => {
        diferenciasStock.set(item.productoId, (diferenciasStock.get(item.productoId) || 0) + item.cantidad);
      });

      // Primero se guarda la venta; si falla, el stock no se toca.
      await updateVenta(ventaEditada);
      updateVentaStore(ventaEditada);

      for (const [productoId, diferencia] of diferenciasStock) {
        if (diferencia === 0) continue;
        try {
          await updateProductoStock(productoId, diferencia);
        } catch (error) {
          console.warn(`No se pudo ajustar el stock del producto ${productoId}:`, error);
        }
      }

      setEditingVenta(null);
      alert('✅ Venta actualizada exitosamente');
    } catch (error) {
      console.error('Error updating venta:', error);
      alert('Error al actualizar la venta');
    }
  };

  const handlePeriodoChange = useCallback((periodo: Periodo) => {
    setSelectedPeriodo(periodo);
    setReferencia(new Date());
    setFiltroFecha(''); // Limpiar filtro de fecha manual
  }, []);

  const getPeriodoText = () => PERIODOS[selectedPeriodo].texto;
  const getPeriodoIcon = (periodo: Periodo = selectedPeriodo) => PERIODOS[periodo].icono;

  const fechaArchivo = () => toLocalDateKey(new Date());

  const exportToExcel = () => {
    if (ventasFiltradas.length === 0) {
      alert('No hay ventas para exportar con los filtros actuales');
      return;
    }
    const hora = new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' }).replace(':', '-');
    exportarVentasExcel({
      ventas: ventasFiltradas,
      mesas,
      tituloResumen: '📊 RESUMEN FINANCIERO',
      nombreHoja: '📊 Ventas',
      nombreArchivo: `📊 Ventas_${fechaArchivo()}_${hora}.xlsx`,
    });
  };

  // "Hoy" y "Mes" exportan SIEMPRE el día/mes actual completo, respetando
  // solo los filtros de método y tipo (antes dependían del período en pantalla).
  const ventasParaExportar = () =>
    filtrarVentas(todasLasVentas, { metodo: filtroMetodo, tipo: filtroTipo });

  const exportToExcelByDay = () => {
    const hoy = new Date();
    const ventasHoy = ventasParaExportar().filter(v => isSameLocalDay(getFechaVenta(v)!, hoy));

    if (ventasHoy.length === 0) {
      alert('No hay ventas para exportar del día de hoy');
      return;
    }

    exportarVentasExcel({
      ventas: ventasHoy,
      mesas,
      tituloResumen: '📊 RESUMEN FINANCIERO - HOY',
      nombreHoja: '📊 Ventas DIA',
      nombreArchivo: `📊 Ventas_HOY_${fechaArchivo()}.xlsx`,
    });
  };

  const exportToExcelByMonth = () => {
    const ventasMes = filtrarVentas(ventasParaExportar(), { rango: getPeriodoRange('mes') });

    if (ventasMes.length === 0) {
      alert('No hay ventas para exportar del mes actual');
      return;
    }

    exportarVentasExcel({
      ventas: ventasMes,
      mesas,
      tituloResumen: '📊 RESUMEN FINANCIERO - MES ACTUAL',
      nombreHoja: '📊 Ventas MES',
      nombreArchivo: `📊 Ventas_MES_${fechaArchivo().slice(0, 7)}.xlsx`,
    });
  };

  const totalVentas = useMemo(() => calcularTotales(ventasFiltradas).total, [ventasFiltradas]);

  return (
    <div className="space-y-6 sm:space-y-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <BarChart3 className="h-6 w-6 sm:h-8 sm:w-8 text-blue-400" />
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-100">Panel de Ventas</h1>
        </div>
        
        {/* Botones de Exportación */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3 w-full sm:w-auto">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.1 }}
            onClick={exportToExcelByDay}
            className="flex items-center justify-center space-x-2 px-3 sm:px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white rounded-lg transition-all duration-200 shadow-md hover:shadow-lg border border-blue-400 border-opacity-30 text-sm sm:text-base"
          >
            <Download className="h-4 w-4" />
            <span className="font-medium">📅 Hoy</span>
          </motion.button>
          
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.1 }}
            onClick={exportToExcelByMonth}
            className="flex items-center justify-center space-x-2 px-3 sm:px-4 py-2 bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-700 hover:to-purple-600 text-white rounded-lg transition-all duration-200 shadow-md hover:shadow-lg border border-purple-400 border-opacity-30 text-sm sm:text-base"
          >
            <Download className="h-4 w-4" />
            <span className="font-medium">📆 Mes</span>
          </motion.button>
          
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.1 }}
            onClick={exportToExcel}
            className="flex items-center justify-center space-x-2 sm:space-x-3 px-4 sm:px-6 py-2 sm:py-3 bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-700 hover:to-emerald-600 text-white rounded-lg sm:rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl border border-emerald-400 border-opacity-30 text-sm sm:text-base font-semibold"
          >
            <Download className="h-4 w-4 sm:h-5 sm:w-5" />
            <span>📊 Filtrado</span>
          </motion.button>
        </div>
      </div>

      {/* Filtros */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card"
      >
        <div className="flex items-center space-x-3 mb-4">
          <Filter className="h-4 w-4 sm:h-5 sm:w-5 text-blue-400" />
          <h2 className="text-base sm:text-lg font-semibold text-slate-100">Filtros</h2>
        </div>
        
        {/* Selector de Períodos */}
        <div className="mb-4 sm:mb-6">
          <label className="block text-slate-300 text-sm font-medium mb-2 sm:mb-3">
            📊 Período de Análisis
          </label>
          
          {/* Pestañas de Períodos */}
          <div className="flex space-x-1 bg-slate-800 bg-opacity-30 rounded-lg p-1 mb-3 sm:mb-4">
            {(['dia', 'semana', 'mes'] as const).map((periodo) => (
              <button
                key={periodo}
                onClick={() => handlePeriodoChange(periodo)}
                className={`px-2 sm:px-4 py-1.5 sm:py-2 rounded-md text-xs sm:text-sm font-medium transition-all duration-200 ${
                  selectedPeriodo === periodo
                    ? 'bg-blue-600 text-white shadow-lg'
                    : 'text-slate-300 hover:text-slate-100 hover:bg-slate-700 hover:bg-opacity-50'
                }`}
              >
                <span className="flex items-center space-x-1 sm:space-x-2">
                  <span>{getPeriodoIcon(periodo)}</span>
                  <span className="hidden sm:inline">{PERIODOS[periodo].label}</span>
                  <span className="sm:hidden">{PERIODOS[periodo].corto}</span>
                </span>
              </button>
            ))}
          </div>

          {/* Información del Período */}
          <div className="p-2 sm:p-3 bg-blue-900 bg-opacity-20 rounded-lg border border-blue-700 mb-3 sm:mb-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-1 sm:space-y-0 sm:space-x-2 text-blue-200 text-xs sm:text-sm">
              <span>{getPeriodoIcon()}</span>
              <span><strong>Período actual:</strong> {getPeriodoText()}</span>
              <span className="text-blue-300 text-xs">
                ({fechaInicio} al {fechaFin})
              </span>
            </div>
          </div>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
          <div>
            <label className="block text-slate-300 text-xs sm:text-sm font-medium mb-1 sm:mb-2">
              📅 Fecha Específica (opcional)
            </label>
            <input
              type="date"
              value={filtroFecha}
              onChange={(e) => setFiltroFecha(e.target.value)}
              className="input-field w-full text-xs sm:text-sm"
              placeholder="Dejar vacío para usar período"
            />
            <p className="text-slate-400 text-xs mt-1 hidden sm:block">
              💡 Deja vacío para usar el período seleccionado arriba
            </p>
          </div>
          
          <div>
            <label className="block text-slate-300 text-xs sm:text-sm font-medium mb-1 sm:mb-2">
              💳 Método de Pago
            </label>
            <select
              value={filtroMetodo}
              onChange={(e) => setFiltroMetodo(e.target.value as FiltroMetodo)}
              className="input-field w-full text-xs sm:text-sm"
            >
              <option value="todos">🔄 Todos los métodos</option>
              <option value="efectivo">💵 Efectivo</option>
              <option value="transferencia">🏦 Transferencia</option>
            </select>
          </div>

          <div>
            <label className="block text-slate-300 text-xs sm:text-sm font-medium mb-1 sm:mb-2">
              🍽️ Tipo de Pedido
            </label>
            <select
              value={filtroTipo}
              onChange={(e) => setFiltroTipo(e.target.value as FiltroTipo)}
              className="input-field w-full text-xs sm:text-sm"
            >
              <option value="todos">🔄 Todos los tipos</option>
              <option value="mesa">🪑 Pedidos de Mesa</option>
              <option value="para_llevar">📦 Para Llevar</option>
            </select>
          </div>

          <div className="flex items-end">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.1 }}
              onClick={() => {
                setFiltroFecha('');
                setFiltroTipo('todos');
                setFiltroMetodo('todos');
                handlePeriodoChange('dia');
              }}
              className="w-full px-3 sm:px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-all font-medium border border-gray-500 hover:border-gray-600 shadow-lg text-sm"
              title="Resetear filtros"
            >
              🔄 Resetear
            </motion.button>
          </div>
        </div>
      </motion.div>

      {/* Estadísticas */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="card"
      >
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-0">
          <div>
            <p className="text-slate-300 text-xs sm:text-sm font-medium">Total de Ventas Filtradas</p>
            <p className="text-2xl sm:text-3xl font-bold text-blue-400">${totalVentas.toFixed(2)}</p>
          </div>
          <div className="text-left sm:text-right">
            <p className="text-slate-300 text-xs sm:text-sm font-medium">Cantidad de Ventas</p>
            <p className="text-xl sm:text-2xl font-bold text-slate-100">{ventasFiltradas.length}</p>
          </div>
        </div>
      </motion.div>

      {/* Tabla de ventas */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-amber-900 bg-opacity-80 backdrop-blur-md rounded-lg sm:rounded-xl border border-amber-700 overflow-hidden"
      >
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-amber-800 bg-opacity-50">
              <tr>
                <th className="px-3 sm:px-6 py-2 sm:py-3 text-left text-xs font-medium text-amber-200 uppercase tracking-wider">
                  Fecha/Hora
                </th>
                <th className="px-3 sm:px-6 py-2 sm:py-3 text-left text-xs font-medium text-amber-200 uppercase tracking-wider">
                  Tipo
                </th>
                <th className="px-3 sm:px-6 py-2 sm:py-3 text-left text-xs font-medium text-amber-200 uppercase tracking-wider">
                  Método
                </th>
                <th className="px-3 sm:px-6 py-2 sm:py-3 text-left text-xs font-medium text-amber-200 uppercase tracking-wider">
                  Total
                </th>
                <th className="px-3 sm:px-6 py-2 sm:py-3 text-left text-xs font-medium text-amber-200 uppercase tracking-wider">
                  Productos
                </th>
                <th className="px-3 sm:px-6 py-2 sm:py-3 text-left text-xs font-medium text-amber-200 uppercase tracking-wider">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-amber-700">
              {ventasFiltradas.map((venta, index) => (
                <motion.tr
                  key={venta.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.03 }}
                  className="hover:bg-amber-800 hover:bg-opacity-30 transition-colors"
                >
                  <td className="px-3 sm:px-6 py-2 sm:py-4 whitespace-nowrap">
                    <div className="text-xs sm:text-sm text-amber-100">
                      {new Date(venta.hora).toLocaleDateString()}
                    </div>
                    <div className="text-xs text-amber-300">
                      {new Date(venta.hora).toLocaleTimeString()}
                    </div>
                  </td>
                  <td className="px-3 sm:px-6 py-2 sm:py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      venta.tipo === 'mesa' 
                        ? 'bg-blue-600 bg-opacity-20 text-blue-400 border border-blue-600'
                        : 'bg-purple-600 bg-opacity-20 text-purple-400 border border-purple-600'
                    }`}>
                      {venta.tipo === 'mesa' ? getMesaLabel(venta, mesas) : '📦 Para Llevar'}
                    </span>
                  </td>
                  <td className="px-3 sm:px-6 py-2 sm:py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      venta.metodoPago === 'efectivo'
                        ? 'bg-green-600 bg-opacity-20 text-green-400 border border-green-600'
                        : 'bg-blue-600 bg-opacity-20 text-blue-400 border border-blue-600'
                    }`}>
                      {venta.metodoPago === 'efectivo' ? 'Efectivo' : 'Transferencia'}
                    </span>
                  </td>
                  <td className="px-3 sm:px-6 py-2 sm:py-4 whitespace-nowrap text-base sm:text-lg font-bold text-green-400">
                    ${venta.total.toFixed(2)}
                  </td>
                  <td className="px-3 sm:px-6 py-2 sm:py-4">
                    <div className="text-xs sm:text-sm text-amber-100 max-w-xs">
                      {venta.detalles.map((detalle, i) => (
                        <div key={i} className="truncate">
                          {detalle.nombre} x{detalle.cantidad}
                        </div>
                      ))}
                    </div>
                    <button
                      onClick={() => setSelectedVenta(venta)}
                      className="mt-2 flex items-center space-x-1 sm:space-x-2 px-2 sm:px-3 py-1 sm:py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors text-xs"
                    >
                      <Eye className="h-3 w-3" />
                      <span className="hidden sm:inline">Ver Detalle</span>
                      <span className="sm:hidden">Ver</span>
                    </button>
                  </td>
                  <td className="px-3 sm:px-6 py-2 sm:py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-1 sm:space-x-2">
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        transition={{ duration: 0.1 }}
                        onClick={() => handleEditVenta(venta)}
                        className="p-1.5 sm:p-2 bg-orange-600 hover:bg-orange-700 text-white rounded-lg transition-colors"
                        title="Editar venta"
                      >
                        <Edit className="h-3 w-3 sm:h-4 sm:w-4" />
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        transition={{ duration: 0.1 }}
                        onClick={() => handleDelete(venta.id)}
                        className="p-1.5 sm:p-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
                        title="Eliminar venta"
                      >
                        <Trash2 className="h-3 w-3 sm:h-4 sm:w-4" />
                      </motion.button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>

        {ventasFiltradas.length === 0 && (
          <div className="text-center py-8 sm:py-12">
            <BarChart3 className="h-12 w-12 sm:h-16 sm:w-16 text-amber-600 mx-auto mb-3 sm:mb-4" />
            <p className="text-amber-300 text-base sm:text-lg">No hay ventas que mostrar</p>
            <p className="text-amber-400 text-xs sm:text-sm">
              {ventas.length === 0
                ? 'Aún no se han registrado ventas'
                : 'Prueba ajustando los filtros'
              }
            </p>
          </div>
        )}
      </motion.div>

      {/* Modal de Detalle de Venta */}
      <VentaDetalleModal
        venta={selectedVenta}
        onClose={() => setSelectedVenta(null)}
      />

      {/* Modal de Editar Venta */}
      {editingVenta && (
        <EditarVentaModal
          venta={editingVenta}
          onSave={handleSaveEditedVenta}
          onClose={() => setEditingVenta(null)}
        />
      )}
    </div>
  );
};

export default Ventas;