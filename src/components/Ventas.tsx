import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { BarChart3, Download, Trash2, Filter, Eye, Edit } from 'lucide-react';
import { useStore } from '../store/useStore';
import { Venta } from '../types';
import { deleteVenta } from '../services/firebase';
import * as XLSX from 'xlsx';
import VentaDetalleModal from './VentaDetalleModal';
import EditarVentaModal from './EditarVentaModal';

const Ventas: React.FC = () => {
  const { 
    ventas, 
    deleteVenta: deleteVentaStore,
    updateVenta: updateVentaStore
  } = useStore();
  const [filtroFecha, setFiltroFecha] = useState('');
  const [filtroMetodo, setFiltroMetodo] = useState<'todos' | 'efectivo' | 'transferencia'>('todos');
  const [filtroTipo, setFiltroTipo] = useState<'todos' | 'mesa' | 'para_llevar'>('todos');
  const [selectedVenta, setSelectedVenta] = useState<Venta | null>(null);
  const [editingVenta, setEditingVenta] = useState<Venta | null>(null);
  const [selectedPeriodo, setSelectedPeriodo] = useState<'dia' | 'semana' | 'mes'>('dia');
  const [fechaInicio, setFechaInicio] = useState('');
  const [fechaFin, setFechaFin] = useState('');

  // Usar solo ventas (los pedidos para llevar ahora se crean directamente como ventas)
  const todasLasVentas = useMemo(() => {
    console.log('🔄 Recalculando ventas. Total en store:', ventas.length);
    
    // Filtrar ventas con fechas válidas
    const ventasValidas = ventas.filter(venta => {
      if (!venta.hora) {
        console.warn('⚠️ Venta sin fecha:', venta);
        return false;
      }
      
      const fecha = new Date(venta.hora);
      if (isNaN(fecha.getTime())) {
        console.warn('⚠️ Venta con fecha inválida:', venta);
        return false;
      }
      
      return true;
    });
    
    console.log('✅ Ventas válidas después del filtro:', ventasValidas.length);
    
    // Ordenar por fecha/hora descendente
    const ventasOrdenadas = ventasValidas.sort((a, b) => {
      const fechaA = new Date(a.hora).getTime();
      const fechaB = new Date(b.hora).getTime();
      return fechaB - fechaA;
    });
    
    return ventasOrdenadas;
  }, [ventas]);

  const ventasFiltradas = todasLasVentas.filter(venta => {
    let fechaMatch = true;
    
    // Log para ventas para llevar
    if (venta.tipo === 'para_llevar') {
      console.log('🔍 Procesando venta para llevar:', {
        id: venta.id,
        fecha: venta.hora,
        total: venta.total,
        tipo: venta.tipo
      });
    }
    
    // Validar que la venta tenga una fecha válida
    if (!venta.hora || isNaN(new Date(venta.hora).getTime())) {
      console.warn('⚠️ Venta con fecha inválida:', venta);
      return false; // Excluir ventas con fechas inválidas
    }
    
    try {
      // Si hay filtro de fecha manual, usarlo
      if (filtroFecha) {
        const ventaFecha = new Date(venta.hora).toISOString().split('T')[0];
        fechaMatch = ventaFecha === filtroFecha;
      } else {
        // Si no hay filtro manual, usar el período seleccionado
        if (!fechaInicio || !fechaFin) {
          fechaMatch = true; // Mostrar todas las ventas si no hay período configurado
        } else {
          const ventaDate = new Date(venta.hora);
          const startDate = new Date(fechaInicio);
          const endDate = new Date(fechaFin);
          
          // Validar que las fechas sean válidas
          if (isNaN(ventaDate.getTime()) || isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
            fechaMatch = true; // Mostrar la venta si hay problemas con las fechas
          } else {
            fechaMatch = ventaDate >= startDate && ventaDate <= endDate;
          }
        }
      }
      
      // Filtro de fecha habilitado
      console.log('✅ Filtro de fecha aplicado:', fechaMatch);
      
      const metodoMatch = filtroMetodo === 'todos' || venta.metodoPago === filtroMetodo;
      const tipoMatch = filtroTipo === 'todos' || venta.tipo === filtroTipo;
      
      const resultado = fechaMatch && metodoMatch && tipoMatch;
      
      // Log para ventas para llevar que no pasan el filtro
      if (venta.tipo === 'para_llevar' && !resultado) {
        console.log('❌ Venta para llevar filtrada:', {
          id: venta.id,
          fechaMatch,
          metodoMatch,
          tipoMatch,
          filtros: { filtroFecha, filtroMetodo, filtroTipo, fechaInicio, fechaFin }
        });
      }
      
      return resultado;
    } catch (error) {
      console.error('❌ Error procesando venta:', venta, error);
      return false; // Excluir ventas que causen errores
    }
  });

  const handleDelete = async (id: string, tipo: 'mesa' | 'para_llevar') => {
    if (window.confirm('¿Estás seguro de que quieres eliminar este registro?')) {
      try {
        // Todas las ventas (mesa y para llevar) se manejan igual ahora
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
    console.log('🔄 Ventas: handleSaveEditedVenta ejecutado');
    console.log('📝 Venta editada recibida:', ventaEditada);
    console.log('📋 Venta original:', editingVenta);
    
    try {
      // Importar funciones necesarias
      const { updateVenta, updatePedidoParaLlevar, updateProductoStock } = await import('../services/firebase');

      // Calcular diferencias en stock
      const ventaOriginal = editingVenta!;
      const diferenciasStock = new Map<string, number>();

      // Calcular diferencias por producto
      ventaOriginal.detalles.forEach(itemOriginal => {
        const itemNuevo = ventaEditada.detalles.find(item => item.productoId === itemOriginal.productoId);
        const cantidadNueva = itemNuevo ? itemNuevo.cantidad : 0;
        const diferencia = cantidadNueva - itemOriginal.cantidad;
        
        if (diferencia !== 0) {
          diferenciasStock.set(itemOriginal.productoId, diferencia);
        }
      });

      // Productos nuevos agregados
      ventaEditada.detalles.forEach(itemNuevo => {
        const existeEnOriginal = ventaOriginal.detalles.some(item => item.productoId === itemNuevo.productoId);
        if (!existeEnOriginal) {
          diferenciasStock.set(itemNuevo.productoId, itemNuevo.cantidad);
        }
      });

      // Actualizar stock según las diferencias
      for (const [productoId, diferencia] of diferenciasStock) {
        if (diferencia !== 0) {
          // Si la diferencia es positiva, se vendió más (descontar más stock)
          // Si es negativa, se vendió menos (devolver stock)
          await updateProductoStock(productoId, diferencia);
          console.log(`📦 Stock actualizado para producto ${productoId}: ${diferencia > 0 ? '-' : '+'}${Math.abs(diferencia)}`);
        }
      }

      // Actualizar la venta en Firebase (todas las ventas se manejan igual ahora)
      console.log('💾 Actualizando venta en Firebase...');
      await updateVenta(ventaEditada);
      
      console.log('🔄 Actualizando venta en store...');
      updateVentaStore(ventaEditada);

      console.log('✅ Venta actualizada exitosamente, cerrando modal...');
      setEditingVenta(null);
      alert('✅ Venta actualizada exitosamente');
    } catch (error) {
      console.error('Error updating venta:', error);
      alert('Error al actualizar la venta');
    }
  };



  // Función para manejar cambios de período
  const handlePeriodoChange = (periodo: 'dia' | 'semana' | 'mes') => {
    setSelectedPeriodo(periodo);
    
    const today = new Date();
    let startDate = new Date();
    let endDate = new Date();
    
    switch (periodo) {
      case 'dia':
        startDate.setHours(0, 0, 0, 0);
        endDate.setHours(23, 59, 59, 999);
        break;
      case 'semana':
        // Obtener el lunes de la semana actual
        const dayOfWeek = today.getDay();
        const daysToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
        startDate.setDate(today.getDate() - daysToMonday);
        startDate.setHours(0, 0, 0, 0);
        
        // Obtener el domingo de la semana actual
        endDate.setDate(startDate.getDate() + 6);
        endDate.setHours(23, 59, 59, 999);
        break;
      case 'mes':
        startDate.setDate(1);
        startDate.setHours(0, 0, 0, 0);
        endDate.setMonth(today.getMonth() + 1, 0);
        endDate.setHours(23, 59, 59, 999);
        break;
    }
    
    const fechaInicioStr = startDate.toISOString().split('T')[0];
    const fechaFinStr = endDate.toISOString().split('T')[0];
    
    setFechaInicio(fechaInicioStr);
    setFechaFin(fechaFinStr);
    setFiltroFecha(''); // Limpiar filtro de fecha manual
  };

  // Función para obtener el texto del período seleccionado
  const getPeriodoText = () => {
    switch (selectedPeriodo) {
      case 'dia':
        return 'Hoy';
      case 'semana':
        return 'Esta Semana';
      case 'mes':
        return 'Este Mes';
      default:
        return 'Hoy';
    }
  };

  // Función para obtener el icono del período
  const getPeriodoIcon = () => {
    switch (selectedPeriodo) {
      case 'dia':
        return '📅';
      case 'semana':
        return '📆';
      case 'mes':
        return '🗓️';
      default:
        return '📅';
    }
  };

  // Inicializar fechas al montar el componente
  React.useEffect(() => {
    handlePeriodoChange('dia');
  }, []);

  const exportToExcel = () => {
    // Preparar datos principales con emojis y formato mejorado
    const data = ventasFiltradas.map(venta => ({
      '📅 Fecha': new Date(venta.hora).toLocaleDateString('es-ES', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      }),
      '🕐 Hora': new Date(venta.hora).toLocaleTimeString('es-ES', {
        hour: '2-digit',
        minute: '2-digit'
      }),
      '🏷️ Tipo': venta.tipo === 'mesa' ? '🍽️ Mesa' : '📦 Para Llevar',
      '🪑 Mesa': venta.mesaId ? `Mesa ${venta.mesaId.split('-')[1]}` : 'N/A',
      '💳 Método': venta.metodoPago === 'efectivo' ? '💵 Efectivo' : '🏦 Transferencia',
      '💰 Total': `$${venta.total.toFixed(2)}`,
      '📋 Productos': venta.detalles.map(d => `${d.nombre} (x${d.cantidad})`).join(' • ')
    }));

    // Calcular totales por método de pago
    const totalEfectivo = ventasFiltradas
      .filter(v => v.metodoPago === 'efectivo')
      .reduce((sum, v) => sum + v.total, 0);
    
    const totalTransferencia = ventasFiltradas
      .filter(v => v.metodoPago === 'transferencia')
      .reduce((sum, v) => sum + v.total, 0);

    // Agregar filas de resumen con emojis
    const resumenRows = [
      {}, // Fila vacía para separación
      {
        '📅 Fecha': '📊 RESUMEN FINANCIERO',
        '🕐 Hora': '',
        '🏷️ Tipo': '',
        '🪑 Mesa': '',
        '💳 Método': '',
        '💰 Total': '',
        '📋 Productos': ''
      },
      {
        '📅 Fecha': '💵 Total en Efectivo:',
        '🕐 Hora': '',
        '🏷️ Tipo': '',
        '🪑 Mesa': '',
        '💳 Método': '',
        '💰 Total': `$${totalEfectivo.toFixed(2)}`,
        '📋 Productos': ''
      },
      {
        '📅 Fecha': '🏦 Total en Transferencia:',
        '🕐 Hora': '',
        '🏷️ Tipo': '',
        '🪑 Mesa': '',
        '💳 Método': '',
        '💰 Total': `$${totalTransferencia.toFixed(2)}`,
        '📋 Productos': ''
      },
      {
        '📅 Fecha': '🎯 TOTAL GENERAL:',
        '🕐 Hora': '',
        '🏷️ Tipo': '',
        '🪑 Mesa': '',
        '💳 Método': '',
        '💰 Total': `$${(totalEfectivo + totalTransferencia).toFixed(2)}`,
        '📋 Productos': ''
      }
    ];

    // Combinar datos principales con resumen
    const allData = [...data, ...resumenRows];

    // Crear hoja de cálculo
    const ws = XLSX.utils.json_to_sheet(allData);

    // Configurar estilos y formato
    ws['!cols'] = [
      { width: 20 }, // Fecha
      { width: 12 }, // Hora
      { width: 15 }, // Tipo
      { width: 12 }, // Mesa
      { width: 18 }, // Método
      { width: 15 }, // Total
      { width: 50 }  // Productos
    ];

    // Aplicar estilos a las filas de resumen
    const lastRowIndex = allData.length - 1;
    
    // Estilo para el título del resumen
    if (ws[`A${lastRowIndex - 3}`]) {
      ws[`A${lastRowIndex - 3}`].s = {
        font: { bold: true, color: { rgb: "FFFFFF" } },
        fill: { fgColor: { rgb: "4472C4" } },
        alignment: { horizontal: "center" }
      };
    }

    // Estilo para totales
    for (let i = lastRowIndex - 2; i <= lastRowIndex; i++) {
      if (ws[`A${i}`]) {
        ws[`A${i}`].s = {
          font: { bold: true, color: { rgb: "000000" } },
          fill: { fgColor: { rgb: "E7E6E6" } }
        };
      }
      if (ws[`F${i}`]) {
        ws[`F${i}`].s = {
          font: { bold: true, color: { rgb: "000000" } },
          fill: { fgColor: { rgb: "E7E6E6" } }
        };
      }
    }

    // Estilo especial para el total general
    if (ws[`A${lastRowIndex}`]) {
      ws[`A${lastRowIndex}`].s = {
        font: { bold: true, color: { rgb: "FFFFFF" } },
        fill: { fgColor: { rgb: "70AD47" } },
        alignment: { horizontal: "center" }
      };
    }
    if (ws[`F${lastRowIndex}`]) {
      ws[`F${lastRowIndex}`].s = {
        font: { bold: true, color: { rgb: "FFFFFF" } },
        fill: { fgColor: { rgb: "70AD47" } }
      };
    }

    // Crear libro y exportar
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, '📊 Ventas');
    
    // Nombre del archivo con fecha y hora
    const fecha = new Date().toLocaleDateString('es-ES', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
    const hora = new Date().toLocaleTimeString('es-ES', {
      hour: '2-digit',
      minute: '2-digit'
    });
    
    XLSX.writeFile(wb, `📊 Ventas_${fecha}_${hora}.xlsx`);
  };

  const exportToExcelByDay = () => {
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    
    // Filtrar ventas solo del día actual
    const ventasHoy = ventasFiltradas.filter(venta => 
      new Date(venta.hora).toISOString().split('T')[0] === todayStr
    );

    if (ventasHoy.length === 0) {
      alert('No hay ventas para exportar del día de hoy');
      return;
    }

    exportVentasToExcel(ventasHoy, 'DIA');
  };

  const exportToExcelByMonth = () => {
    const today = new Date();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();
    
    // Filtrar ventas solo del mes actual
    const ventasMes = ventasFiltradas.filter(venta => {
      const ventaDate = new Date(venta.hora);
      return ventaDate.getMonth() === currentMonth && ventaDate.getFullYear() === currentYear;
    });

    if (ventasMes.length === 0) {
      alert('No hay ventas para exportar del mes actual');
      return;
    }

    exportVentasToExcel(ventasMes, 'MES');
  };

  const exportVentasToExcel = (ventasAExportar: Venta[], tipo: 'DIA' | 'MES') => {
    // Preparar datos principales con emojis y formato mejorado
    const data = ventasAExportar.map(venta => ({
      '📅 Fecha': new Date(venta.hora).toLocaleDateString('es-ES', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      }),
      '🕐 Hora': new Date(venta.hora).toLocaleTimeString('es-ES', {
        hour: '2-digit',
        minute: '2-digit'
      }),
      '🏷️ Tipo': venta.tipo === 'mesa' ? '🍽️ Mesa' : '📦 Para Llevar',
      '🪑 Mesa': venta.mesaId ? `Mesa ${venta.mesaId.split('-')[1]}` : 'N/A',
      '💳 Método': venta.metodoPago === 'efectivo' ? '💵 Efectivo' : '🏦 Transferencia',
      '💰 Total': `$${venta.total.toFixed(2)}`,
      '📋 Productos': venta.detalles.map(d => `${d.nombre} (x${d.cantidad})`).join(' • ')
    }));

    // Calcular totales por método de pago
    const totalEfectivo = ventasAExportar
      .filter(v => v.metodoPago === 'efectivo')
      .reduce((sum, v) => sum + v.total, 0);
    
    const totalTransferencia = ventasAExportar
      .filter(v => v.metodoPago === 'transferencia')
      .reduce((sum, v) => sum + v.total, 0);

    // Agregar filas de resumen con emojis
    const resumenRows = [
      {}, // Fila vacía para separación
      {
        '📅 Fecha': `📊 RESUMEN FINANCIERO - ${tipo === 'DIA' ? 'HOY' : 'MES ACTUAL'}`,
        '🕐 Hora': '',
        '🏷️ Tipo': '',
        '🪑 Mesa': '',
        '💳 Método': '',
        '💰 Total': '',
        '📋 Productos': ''
      },
      {
        '📅 Fecha': '💵 Total en Efectivo:',
        '🕐 Hora': '',
        '🏷️ Tipo': '',
        '🪑 Mesa': '',
        '💳 Método': '',
        '💰 Total': `$${totalEfectivo.toFixed(2)}`,
        '📋 Productos': ''
      },
      {
        '📅 Fecha': '🏦 Total en Transferencia:',
        '🕐 Hora': '',
        '🏷️ Tipo': '',
        '🪑 Mesa': '',
        '💳 Método': '',
        '💰 Total': `$${totalTransferencia.toFixed(2)}`,
        '📋 Productos': ''
      },
      {
        '📅 Fecha': '🎯 TOTAL GENERAL:',
        '🕐 Hora': '',
        '🏷️ Tipo': '',
        '🪑 Mesa': '',
        '💳 Método': '',
        '💰 Total': `$${(totalEfectivo + totalTransferencia).toFixed(2)}`,
        '📋 Productos': ''
      }
    ];

    // Combinar datos principales con resumen
    const allData = [...data, ...resumenRows];

    // Crear hoja de cálculo
    const ws = XLSX.utils.json_to_sheet(allData);

    // Configurar estilos y formato
    ws['!cols'] = [
      { width: 20 }, // Fecha
      { width: 12 }, // Hora
      { width: 15 }, // Tipo
      { width: 12 }, // Mesa
      { width: 18 }, // Método
      { width: 15 }, // Total
      { width: 50 }  // Productos
    ];

    // Aplicar estilos a las filas de resumen
    const lastRowIndex = allData.length - 1;
    
    // Estilo para el título del resumen
    if (ws[`A${lastRowIndex - 3}`]) {
      ws[`A${lastRowIndex - 3}`].s = {
        font: { bold: true, color: { rgb: "FFFFFF" } },
        fill: { fgColor: { rgb: "4472C4" } },
        alignment: { horizontal: "center" }
      };
    }

    // Estilo para totales
    for (let i = lastRowIndex - 2; i <= lastRowIndex; i++) {
      if (ws[`A${i}`]) {
        ws[`A${i}`].s = {
          font: { bold: true, color: { rgb: "000000" } },
          fill: { fgColor: { rgb: "E7E6E6" } }
        };
      }
      if (ws[`F${i}`]) {
        ws[`F${i}`].s = {
          font: { bold: true, color: { rgb: "000000" } },
          fill: { fgColor: { rgb: "E7E6E6" } }
        };
      }
    }

    // Estilo especial para el total general
    if (ws[`A${lastRowIndex}`]) {
      ws[`A${lastRowIndex}`].s = {
        font: { bold: true, color: { rgb: "FFFFFF" } },
        fill: { fgColor: { rgb: "70AD47" } },
        alignment: { horizontal: "center" }
      };
    }
    if (ws[`F${lastRowIndex}`]) {
      ws[`F${lastRowIndex}`].s = {
        font: { bold: true, color: { rgb: "FFFFFF" } },
        fill: { fgColor: { rgb: "70AD47" } }
      };
    }

    // Crear libro y exportar
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, `📊 Ventas ${tipo}`);
    
    // Nombre del archivo con fecha y tipo
    const fecha = new Date().toLocaleDateString('es-ES', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
    
    const nombreArchivo = tipo === 'DIA' 
      ? `📊 Ventas_HOY_${fecha}.xlsx`
      : `📊 Ventas_MES_${fecha.substring(3)}.xlsx`;
    
    XLSX.writeFile(wb, nombreArchivo);
  };

  const totalVentas = ventasFiltradas.reduce((sum, venta) => sum + venta.total, 0);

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
                  <span>{getPeriodoIcon()}</span>
                  <span className="hidden sm:inline">{periodo === 'dia' ? 'Día' : periodo === 'semana' ? 'Semana' : 'Mes'}</span>
                  <span className="sm:hidden">{periodo === 'dia' ? 'D' : periodo === 'semana' ? 'S' : 'M'}</span>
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
              onChange={(e) => setFiltroMetodo(e.target.value as 'todos' | 'efectivo' | 'transferencia')}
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
              onChange={(e) => setFiltroTipo(e.target.value as 'todos' | 'mesa' | 'para_llevar')}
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
                      {venta.tipo === 'mesa' ? `Mesa ${venta.mesaId?.split('-')[1] || ''}` : '📦 Para Llevar'}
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
                        onClick={() => handleDelete(venta.id, venta.tipo)}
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