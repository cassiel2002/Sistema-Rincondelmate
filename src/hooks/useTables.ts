import { useCallback, useMemo } from 'react';
import { useTableContext } from '../context/TableContext';
import { getMesas, subscribeToMesas, updateMesa, createMesa, deleteMesa } from '../services/firebaseService';
import { Mesa } from '../types';
import { useTableCache } from './useCache';

export const useTables = () => {
  const { state, dispatch } = useTableContext();
  const tableCache = useTableCache();

  // Cargar mesas con cache
  const loadMesas = useCallback(async () => {
    try {
      console.log('🪑 Iniciando carga de mesas...');
      
      // Verificar si ya hay mesas en el estado (desde localStorage)
      if (state.mesas.length > 0) {
        console.log('✅ Mesas ya cargadas desde estado:', state.mesas.length);
        return;
      }
      
      // Verificar localStorage directamente
      const savedMesas = localStorage.getItem('tableMesas');
      if (savedMesas) {
        try {
          const mesasFromStorage = JSON.parse(savedMesas);
          console.log('✅ Mesas encontradas en localStorage:', mesasFromStorage.length);
          dispatch({ type: 'SET_MESAS', payload: mesasFromStorage });
          return;
        } catch (error) {
          console.error('Error al parsear mesas de localStorage:', error);
        }
      }
      
      // Intentar obtener del cache primero
      const cachedTables = tableCache.getTables();
      if (cachedTables) {
        console.log('✅ Mesas encontradas en cache:', cachedTables.length);
        dispatch({ type: 'SET_MESAS', payload: cachedTables });
        return;
      }

      console.log('🔄 Cache vacío, cargando desde Firebase...');
      // Si no hay cache, cargar desde Firebase
      const mesasData = await getMesas();
      console.log('📊 Mesas cargadas desde Firebase:', mesasData.length, mesasData);
      dispatch({ type: 'SET_MESAS', payload: mesasData });
      
      // Guardar en cache
      tableCache.setTables(mesasData);
    } catch (error) {
      console.error('❌ Error al cargar mesas:', error);
    }
  }, [dispatch, tableCache, state.mesas.length]);

  // Suscribirse a actualizaciones con cache
  const subscribeToMesasUpdates = useCallback(() => {
    return subscribeToMesas((mesasData) => {
      dispatch({ type: 'SET_MESAS', payload: mesasData });
      // Actualizar cache cuando hay cambios
      tableCache.setTables(mesasData);
    });
  }, [dispatch, tableCache]);

  // Seleccionar mesa
  const selectMesa = useCallback((mesa: Mesa) => {
    console.log('🎯 [useTables] selectMesa llamado con mesa:', mesa);
    console.log('🎯 [useTables] Mesa completa:', mesa);
    dispatch({ type: 'SELECT_MESA', payload: mesa });
    // Cache individual de mesa
    tableCache.setTable(mesa.id, mesa);
    console.log('✅ [useTables] Mesa seleccionada y guardada en cache');
    console.log('✅ [useTables] Estado después de dispatch:', { mesaSeleccionada: mesa });
  }, [dispatch, tableCache]);

  // Actualizar estado de mesa
  const updateMesaState = useCallback(async (mesaId: string, updates: Partial<Mesa>) => {
    try {
      await updateMesa(mesaId, updates);
      // Actualizar cache después de modificar
      const updatedMesa = { ...state.mesas.find(m => m.id === mesaId), ...updates };
      if (updatedMesa) {
        tableCache.setTable(mesaId, updatedMesa);
      }
    } catch (error) {
      console.error('Error al actualizar mesa:', error);
      throw error;
    }
  }, [state.mesas, tableCache]);

  // Crear nueva mesa
  const createNewMesa = useCallback(async (mesaData: Omit<Mesa, 'id'>) => {
    try {
      const newMesa = await createMesa(mesaData);
      dispatch({ type: 'ADD_MESA', payload: newMesa });
      // Agregar al cache
      tableCache.setTable(newMesa.id, newMesa);
      return newMesa;
    } catch (error) {
      console.error('Error al crear mesa:', error);
      throw error;
    }
  }, [dispatch, tableCache]);

  // Eliminar mesa
  const removeMesa = useCallback(async (mesaId: string) => {
    try {
      await deleteMesa(mesaId);
      dispatch({ type: 'REMOVE_MESA', payload: mesaId });
      // Remover del cache - usar clear en lugar de remove
      tableCache.clear();
    } catch (error) {
      console.error('Error al eliminar mesa:', error);
    }
  }, [dispatch, tableCache]);

  // Limpiar mesa seleccionada
  const clearSelectedMesa = useCallback(() => {
    dispatch({ type: 'CLEAR_MESA_SELECCIONADA' });
  }, [dispatch]);

  // Selectores memoizados
  const mesasDisponibles = useMemo(() => 
    state.mesas.filter(mesa => mesa.estado === 'disponible'),
    [state.mesas]
  );

  const mesasOcupadas = useMemo(() => 
    state.mesas.filter(mesa => mesa.estado === 'ocupada'),
    [state.mesas]
  );

  const mesaStats = useMemo(() => ({
    total: state.mesas.length,
    disponibles: mesasDisponibles.length,
    ocupadas: mesasOcupadas.length
  }), [state.mesas.length, mesasDisponibles.length, mesasOcupadas.length]);

  const getMesaById = useCallback((id: string) => {
    // Intentar obtener del cache primero
    const cachedMesa = tableCache.getTable(id);
    if (cachedMesa) return cachedMesa;
    
    // Si no está en cache, buscar en el estado
    return state.mesas.find(mesa => mesa.id === id) || null;
  }, [state.mesas, tableCache]);

  // Debug: Log del estado actual
  console.log('🔍 [useTables] Estado actual:', {
    mesasCount: state.mesas.length,
    mesaSeleccionada: state.mesaSeleccionada,
    localStorage: localStorage.getItem('tableMesaSeleccionada')
  });

  return {
    // Estado
    mesas: state.mesas,
    mesaSeleccionada: state.mesaSeleccionada,
    loading: state.loading,
    
    // Acciones
    loadMesas,
    subscribeToMesasUpdates,
    selectMesa,
    updateMesaState,
    createNewMesa,
    removeMesa,
    clearSelectedMesa,
    
    // Selectores
    mesasDisponibles,
    mesasOcupadas,
    mesaStats,
    getMesaById,
    
    // Cache stats
    cacheStats: tableCache.getStats()
  };
}; 