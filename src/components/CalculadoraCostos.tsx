import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calculator,
  Plus,
  Trash2,
  Settings,
  TrendingUp,
  Package,
  X,
  Save,
  RefreshCw
} from 'lucide-react';
import {
  getRecetasCostos,
  addRecetaCostos,
  updateRecetaCostos,
  deleteRecetaCostos,
  clearRecetasCache
} from '../services/firebase';

// Tipos para el módulo
interface Insumo {
  id: string;
  nombre: string;
  unidad: string;
  cantidadUsada: number;
  precioBase: number;
  unidadBase: string;
}

interface ConfiguracionCalculo {
  cfvPorcentaje: number; // Costos Fijos + Variables (por defecto 45%)
  margenPorcentaje: number; // Margen comercial (por defecto 100%)
  redondeoActivo: boolean;
  tipoRedondeo: 'entero' | 'multiplos' | 'psicologico';
  multiploRedondeo: number;
}

interface ResultadoCalculo {
  costoMateriaPrima: number;
  costoTotal: number;
  precioVentaSugerido: number;
  margenPesos: number;
  margenPorcentaje: number;
  porcentajeMateriaPrima: number;
  porcentajeCFV: number;
}

interface Receta {
  id: string;
  nombre: string;
  insumos: Insumo[];
  configuracion: ConfiguracionCalculo;
  resultado?: ResultadoCalculo;
}

// Configuración por defecto (fuera del componente: referencia estable)
const configuracionDefault: ConfiguracionCalculo = {
  cfvPorcentaje: 45,
  margenPorcentaje: 100,
  redondeoActivo: true,
  tipoRedondeo: 'psicologico',
  multiploRedondeo: 50
};

const CalculadoraCostos: React.FC = () => {
  const [recetas, setRecetas] = useState<Receta[]>([]);
  const [recetaActiva, setRecetaActiva] = useState<string | null>(null);
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [showNewRecetaModal, setShowNewRecetaModal] = useState(false);
  const [nombreNuevaReceta, setNombreNuevaReceta] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Cargar recetas desde Firebase al iniciar
  useEffect(() => {
    const cargarRecetas = async () => {
      try {
        setLoading(true);
        const recetasFirebase = await getRecetasCostos();
        setRecetas(recetasFirebase as Receta[]);
      } catch (error) {
        console.error('Error cargando recetas:', error);
      } finally {
        setLoading(false);
      }
    };
    cargarRecetas();
  }, []);


  // Función para convertir unidades
  const convertirUnidades = useCallback((cantidad: number, unidadOrigen: string, unidadDestino: string): number => {
    // Conversiones básicas para demo
    const conversiones: { [key: string]: { [key: string]: number } } = {
      'gr': { 'kg': 0.001, 'gr': 1 },
      'kg': { 'gr': 1000, 'kg': 1 },
      'ml': { 'lt': 0.001, 'ml': 1 },
      'lt': { 'ml': 1000, 'lt': 1 },
      'un': { 'un': 1 }
    };

    if (unidadOrigen === unidadDestino) return cantidad;
    
    const factor = conversiones[unidadOrigen]?.[unidadDestino];
    return factor ? cantidad * factor : cantidad;
  }, []);

  // Función para calcular costos
  const calcularCostos = useCallback((insumos: Insumo[], config: ConfiguracionCalculo): ResultadoCalculo => {
    // 1. Costo de Materia Prima (CMP)
    const costoMateriaPrima = insumos.reduce((total, insumo) => {
      // Convertir cantidad usada a la unidad base para el cálculo
      const cantidadEnUnidadBase = convertirUnidades(insumo.cantidadUsada, insumo.unidad, insumo.unidadBase);
      const costoInsumo = (insumo.precioBase * cantidadEnUnidadBase);
      return total + costoInsumo;
    }, 0);

    // 2. Aplicar CFV
    const costoTotal = costoMateriaPrima * (1 + config.cfvPorcentaje / 100);

    // 3. Aplicar Margen Comercial
    let precioVentaSugerido = costoTotal * (1 + config.margenPorcentaje / 100);

    // 4. Redondeo comercial
    if (config.redondeoActivo) {
      switch (config.tipoRedondeo) {
        case 'entero':
          precioVentaSugerido = Math.round(precioVentaSugerido);
          break;
        case 'multiplos':
          precioVentaSugerido = Math.ceil(precioVentaSugerido / config.multiploRedondeo) * config.multiploRedondeo;
          break;
        case 'psicologico': {
          // Redondeo psicológico (ej: 1247 -> 1250, 1280 -> 1300)
          const base = Math.floor(precioVentaSugerido / 100) * 100;
          const resto = precioVentaSugerido - base;
          if (resto <= 50) {
            precioVentaSugerido = base + 50;
          } else {
            precioVentaSugerido = base + 100;
          }
          break;
        }
      }
    }

    // Cálculos adicionales
    const margenPesos = precioVentaSugerido - costoTotal;
    const margenPorcentaje = (margenPesos / costoTotal) * 100;
    const porcentajeMateriaPrima = (costoMateriaPrima / precioVentaSugerido) * 100;
    const porcentajeCFV = ((costoTotal - costoMateriaPrima) / precioVentaSugerido) * 100;

    return {
      costoMateriaPrima,
      costoTotal,
      precioVentaSugerido,
      margenPesos,
      margenPorcentaje,
      porcentajeMateriaPrima,
      porcentajeCFV
    };
  }, [convertirUnidades]);

  // Crear nueva receta
  const crearNuevaReceta = useCallback(async () => {
    if (!nombreNuevaReceta.trim()) return;

    try {
      setSaving(true);
      const nuevaReceta = {
        nombre: nombreNuevaReceta.trim(),
        insumos: [],
        configuracion: { ...configuracionDefault }
      };

      const id = await addRecetaCostos(nuevaReceta);
      const recetaConId: Receta = { id, ...nuevaReceta };

      setRecetas(prev => [...prev, recetaConId]);
      setRecetaActiva(id);
      setNombreNuevaReceta('');
      setShowNewRecetaModal(false);
    } catch (error) {
      console.error('Error creando receta:', error);
      alert('Error al crear la receta');
    } finally {
      setSaving(false);
    }
  }, [nombreNuevaReceta]);

  // Cargar ejemplos de recetas
  const cargarEjemplos = useCallback(async () => {
    const ejemplosData = [
      {
        nombre: 'Café Americano',
        configuracion: { ...configuracionDefault },
        insumos: [
          {
            id: '1',
            nombre: 'Café molido',
            unidad: 'gr',
            cantidadUsada: 15,
            precioBase: 8000,
            unidadBase: 'kg'
          },
          {
            id: '2',
            nombre: 'Azúcar',
            unidad: 'gr',
            cantidadUsada: 5,
            precioBase: 1200,
            unidadBase: 'kg'
          },
          {
            id: '3',
            nombre: 'Vaso descartable',
            unidad: 'un',
            cantidadUsada: 1,
            precioBase: 15,
            unidadBase: 'un'
          }
        ]
      },
      {
        nombre: 'Sándwich de Jamón y Queso',
        configuracion: { ...configuracionDefault },
        insumos: [
          {
            id: '1',
            nombre: 'Pan de miga',
            unidad: 'un',
            cantidadUsada: 4,
            precioBase: 2500,
            unidadBase: 'un'
          },
          {
            id: '2',
            nombre: 'Jamón cocido',
            unidad: 'gr',
            cantidadUsada: 80,
            precioBase: 4500,
            unidadBase: 'kg'
          },
          {
            id: '3',
            nombre: 'Queso',
            unidad: 'gr',
            cantidadUsada: 60,
            precioBase: 5200,
            unidadBase: 'kg'
          },
          {
            id: '4',
            nombre: 'Manteca',
            unidad: 'gr',
            cantidadUsada: 10,
            precioBase: 2800,
            unidadBase: 'kg'
          }
        ]
      }
    ];

    try {
      setSaving(true);
      const nuevasRecetas: Receta[] = [];
      
      for (const ejemplo of ejemplosData) {
        const id = await addRecetaCostos(ejemplo);
        nuevasRecetas.push({ id, ...ejemplo });
      }
      
      setRecetas(nuevasRecetas);
      setRecetaActiva(nuevasRecetas[0].id);
    } catch (error) {
      console.error('Error cargando ejemplos:', error);
      alert('Error al cargar los ejemplos');
    } finally {
      setSaving(false);
    }
  }, []);

  // ===== Guardado automático confiable =====
  // Cada receta modificada queda "pendiente" hasta que Firebase confirma.
  // Antes había un único temporizador compartido: si se editaba una receta y
  // enseguida otra, la primera nunca se guardaba. Además, al cerrar o recargar
  // la página dentro del segundo de espera, el cambio se perdía.
  const pendientesRef = React.useRef(new Map<string, Receta>());
  const saveTimeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const [estadoGuardado, setEstadoGuardado] = useState<'idle' | 'pendiente' | 'guardando' | 'guardado' | 'error'>('idle');

  const flushGuardado = useCallback(async () => {
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
      saveTimeoutRef.current = null;
    }
    const pendientes = [...pendientesRef.current.values()];
    if (pendientes.length === 0) return;
    pendientesRef.current.clear();
    setEstadoGuardado('guardando');

    const resultados = await Promise.allSettled(pendientes.map(r => updateRecetaCostos(r)));
    let huboError = false;
    resultados.forEach((res, i) => {
      if (res.status === 'rejected') {
        huboError = true;
        console.error('Error guardando receta:', pendientes[i].nombre, res.reason);
        // Si mientras tanto no hubo una versión más nueva, se reintenta luego
        if (!pendientesRef.current.has(pendientes[i].id)) {
          pendientesRef.current.set(pendientes[i].id, pendientes[i]);
        }
      }
    });
    setEstadoGuardado(huboError ? 'error' : pendientesRef.current.size > 0 ? 'pendiente' : 'guardado');
  }, []);

  const guardarRecetaConDebounce = useCallback((receta: Receta) => {
    pendientesRef.current.set(receta.id, receta);
    setEstadoGuardado('pendiente');
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(() => { void flushGuardado(); }, 800);
  }, [flushGuardado]);

  // Guardar lo pendiente al salir de la sección, al minimizar la app en el
  // celular o al cerrar la pestaña.
  useEffect(() => {
    const onHidden = () => {
      if (document.visibilityState === 'hidden') void flushGuardado();
    };
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (pendientesRef.current.size > 0) {
        void flushGuardado();
        e.preventDefault();
      }
    };
    document.addEventListener('visibilitychange', onHidden);
    window.addEventListener('pagehide', flushGuardado);
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => {
      document.removeEventListener('visibilitychange', onHidden);
      window.removeEventListener('pagehide', flushGuardado);
      window.removeEventListener('beforeunload', onBeforeUnload);
      void flushGuardado();
    };
  }, [flushGuardado]);

  // Agregar insumo
  const agregarInsumo = useCallback((recetaId: string) => {
    const nuevoInsumo: Insumo = {
      id: Date.now().toString(),
      nombre: '',
      unidad: 'gr',
      cantidadUsada: 0,
      precioBase: 0,
      unidadBase: 'kg'
    };

    setRecetas(prev => {
      const nuevasRecetas = prev.map(receta => 
        receta.id === recetaId 
          ? { ...receta, insumos: [...receta.insumos, nuevoInsumo] }
          : receta
      );
      const recetaActualizada = nuevasRecetas.find(r => r.id === recetaId);
      if (recetaActualizada) {
        guardarRecetaConDebounce(recetaActualizada);
      }
      return nuevasRecetas;
    });
  }, [guardarRecetaConDebounce]);

  // Actualizar insumo
  const actualizarInsumo = useCallback((recetaId: string, insumoId: string, campo: keyof Insumo, valor: Insumo[keyof Insumo]) => {
    setRecetas(prev => {
      const nuevasRecetas = prev.map(receta => 
        receta.id === recetaId 
          ? {
              ...receta,
              insumos: receta.insumos.map(insumo =>
                insumo.id === insumoId ? { ...insumo, [campo]: valor } : insumo
              )
            }
          : receta
      );
      const recetaActualizada = nuevasRecetas.find(r => r.id === recetaId);
      if (recetaActualizada) {
        guardarRecetaConDebounce(recetaActualizada);
      }
      return nuevasRecetas;
    });
  }, [guardarRecetaConDebounce]);

  // Eliminar insumo
  const eliminarInsumo = useCallback((recetaId: string, insumoId: string) => {
    setRecetas(prev => {
      const nuevasRecetas = prev.map(receta => 
        receta.id === recetaId 
          ? { ...receta, insumos: receta.insumos.filter(insumo => insumo.id !== insumoId) }
          : receta
      );
      const recetaActualizada = nuevasRecetas.find(r => r.id === recetaId);
      if (recetaActualizada) {
        guardarRecetaConDebounce(recetaActualizada);
      }
      return nuevasRecetas;
    });
  }, [guardarRecetaConDebounce]);

  // Actualizar configuración
  const actualizarConfiguracion = useCallback((recetaId: string, nuevaConfig: ConfiguracionCalculo) => {
    setRecetas(prev => {
      const nuevasRecetas = prev.map(receta => 
        receta.id === recetaId 
          ? { ...receta, configuracion: nuevaConfig }
          : receta
      );
      const recetaActualizada = nuevasRecetas.find(r => r.id === recetaId);
      if (recetaActualizada) {
        guardarRecetaConDebounce(recetaActualizada);
      }
      return nuevasRecetas;
    });
  }, [guardarRecetaConDebounce]);

  // Calcular resultado para receta activa
  const recetaActivaData = useMemo(() => {
    if (!recetaActiva) return null;
    return recetas.find(r => r.id === recetaActiva);
  }, [recetas, recetaActiva]);

  const resultado = useMemo(() => {
    if (!recetaActivaData || recetaActivaData.insumos.length === 0) return null;
    return calcularCostos(recetaActivaData.insumos, recetaActivaData.configuracion);
  }, [recetaActivaData, calcularCostos]);

  // Eliminar receta
  const eliminarReceta = useCallback(async (recetaId: string) => {
    if (confirm('¿Estás seguro de que quieres eliminar esta receta?')) {
      try {
        pendientesRef.current.delete(recetaId);
        await deleteRecetaCostos(recetaId);
        setRecetas(prev => prev.filter(r => r.id !== recetaId));
        if (recetaActiva === recetaId) {
          setRecetaActiva(null);
        }
      } catch (error) {
        console.error('Error eliminando receta:', error);
        alert('Error al eliminar la receta');
      }
    }
  }, [recetaActiva]);

  // Limpiar todas las recetas (volver atrás)
  const limpiarRecetas = useCallback(async () => {
    if (confirm('¿Estás seguro de que quieres eliminar todas las recetas guardadas? Esta acción no se puede deshacer.')) {
      try {
        setSaving(true);
        pendientesRef.current.clear();
        // Eliminar todas las recetas de Firebase
        for (const receta of recetas) {
          await deleteRecetaCostos(receta.id);
        }
        setRecetas([]);
        setRecetaActiva(null);
        clearRecetasCache();
      } catch (error) {
        console.error('Error eliminando recetas:', error);
        alert('Error al eliminar las recetas');
      } finally {
        setSaving(false);
      }
    }
  }, [recetas]);

  // Recargar recetas desde Firebase
  const recargarRecetas = useCallback(async () => {
    try {
      await flushGuardado(); // no perder cambios sin guardar al recargar
      setLoading(true);
      const recetasFirebase = await getRecetasCostos(true);
      setRecetas(recetasFirebase as Receta[]);
    } catch (error) {
      console.error('Error recargando recetas:', error);
    } finally {
      setLoading(false);
    }
  }, [flushGuardado]);

  // Mostrar loading
  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 text-orange-400 animate-spin mx-auto mb-4" />
          <p className="text-orange-200">Cargando recetas...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Header */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <motion.div 
            className="flex items-center space-x-3"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Calculator className="h-6 w-6 sm:h-8 sm:w-8 text-orange-400" />
            <div>
              <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-orange-100">Calculadora de Costos</h1>
              <p className="text-orange-300 text-xs sm:text-sm">Calcula precios sugeridos basados en materia prima</p>
            </div>
          </motion.div>
          <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setShowNewRecetaModal(true)}
              className="btn-primary bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-700 hover:to-orange-600 text-sm sm:text-base"
            >
              <Plus className="h-4 w-4 sm:h-5 sm:w-5" />
              <span>Nueva Receta</span>
            </motion.button>
            {recetas.length === 0 && (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={cargarEjemplos}
                className="btn-secondary text-sm sm:text-base"
              >
                <Calculator className="h-4 w-4 sm:h-5 sm:w-5" />
                <span>Ver Ejemplos</span>
              </motion.button>
            )}
          </div>
        </div>
      </div>

      {/* Explicación del módulo */}
      <div className="card bg-gradient-to-r from-orange-800 to-orange-700 border-orange-600">
        <div className="flex items-start space-x-3">
          <div className="p-2 bg-orange-600 rounded-lg">
            <Calculator className="h-6 w-6 text-white" />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-white mb-2">¿Cómo funciona?</h3>
            <div className="text-orange-100 text-sm space-y-2">
              <p>
                <strong>1. Agrega tus insumos:</strong> Café, pan, jamón, etc. con sus precios y cantidades.
              </p>
              <p>
                <strong>2. Configuración automática:</strong> Se aplica 45% de costos fijos (packaging, alquiler) + 100% de margen comercial.
              </p>
              <p>
                <strong>3. Precio sugerido:</strong> Obtienes el precio de venta recomendado con desglose completo.
              </p>
            </div>
            <div className="mt-3 p-2 bg-orange-900 bg-opacity-50 rounded-lg">
              <p className="text-orange-200 text-xs">
                💡 <strong>Ejemplo:</strong> Un café con $50 de materia prima → $72.50 con CFV → $145 precio final
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Lista de recetas */}
      {recetas.length > 0 && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-semibold text-orange-200">📋 Mis Recetas</h3>
              {(saving || estadoGuardado === 'guardando' || estadoGuardado === 'pendiente') && (
                <span className="text-xs text-orange-400 flex items-center gap-1" aria-live="polite">
                  <RefreshCw className="h-3 w-3 animate-spin" />
                  Guardando...
                </span>
              )}
              {!saving && estadoGuardado === 'guardado' && (
                <span className="text-xs text-emerald-400" aria-live="polite">✓ Guardado en la nube</span>
              )}
              {estadoGuardado === 'error' && (
                <button
                  type="button"
                  onClick={() => void flushGuardado()}
                  className="text-xs text-red-300 underline underline-offset-2"
                  aria-live="assertive"
                >
                  ⚠️ No se pudo guardar · Reintentar
                </button>
              )}
            </div>
            <div className="flex gap-2">
              <button
                onClick={recargarRecetas}
                className="btn-secondary text-xs px-3 py-1.5"
                title="Recargar recetas desde la nube"
                disabled={loading}
              >
                <RefreshCw className={`h-3 w-3 ${loading ? 'animate-spin' : ''}`} />
              </button>
              <button
                onClick={limpiarRecetas}
                className="btn-secondary text-xs px-3 py-1.5"
                title="Eliminar todas las recetas"
                disabled={saving}
              >
                🗑️ Limpiar
              </button>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {recetas.map((receta) => (
              <motion.div
                key={receta.id}
                role="button"
                tabIndex={0}
                whileTap={{ scale: 0.98 }}
                onClick={() => setRecetaActiva(receta.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setRecetaActiva(receta.id);
                  }
                }}
                className={`p-3 rounded-lg border transition-colors text-left group cursor-pointer ${
                  recetaActiva === receta.id
                    ? 'bg-orange-800 bg-opacity-50 border-orange-500 text-orange-100'
                    : 'bg-slate-700 border-slate-600 text-slate-200 hover:border-orange-500'
                }`}
              >
                <div className="flex items-center justify-between">
                  <h4 className="font-medium truncate text-sm">{receta.nombre}</h4>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      eliminarReceta(receta.id);
                    }}
                    className="p-2 -m-1 text-red-400 hover:text-red-300 sm:opacity-0 sm:group-hover:opacity-100 sm:focus:opacity-100 transition-opacity"
                    aria-label={`Eliminar receta ${receta.nombre}`}
                  >
                    <Trash2 className="h-4 w-4 sm:h-3 sm:w-3" />
                  </button>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  {receta.insumos.length} insumos
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Contenido principal */}
      {recetaActivaData ? (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 lg:gap-6">
          {/* Panel de insumos */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-orange-200">
                🧾 {recetaActivaData.nombre}
              </h3>
              <div className="flex space-x-2">
                <button
                  onClick={() => setShowConfigModal(true)}
                  className="p-2 bg-slate-600 hover:bg-slate-500 rounded-lg transition-colors"
                  title="Configuración"
                >
                  <Settings className="h-4 w-4 text-slate-200" />
                </button>
                <button
                  onClick={() => agregarInsumo(recetaActivaData.id)}
                  className="p-2 bg-orange-600 hover:bg-orange-500 rounded-lg transition-colors"
                  title="Agregar insumo"
                >
                  <Plus className="h-4 w-4 text-white" />
                </button>
              </div>
            </div>

            {/* Lista de insumos */}
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {recetaActivaData.insumos.length === 0 ? (
                <div className="text-center py-8 text-slate-400">
                  <Package className="h-12 w-12 mx-auto mb-3 text-slate-500" />
                  <p>No hay insumos agregados</p>
                  <p className="text-sm">Haz clic en + para agregar el primer insumo</p>
                </div>
              ) : (
                recetaActivaData.insumos.map((insumo) => (
                  <motion.div
                    key={insumo.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-slate-700 bg-opacity-50 rounded-lg p-3 border border-slate-600"
                  >
                    {/* Nombre del insumo - Fila completa */}
                    <div className="mb-3">
                      <input
                        type="text"
                        placeholder="Nombre del insumo (ej: Jamón cocido)"
                        value={insumo.nombre}
                        onChange={(e) => actualizarInsumo(recetaActivaData.id, insumo.id, 'nombre', e.target.value)}
                        className="input-field text-sm w-full"
                      />
                    </div>

                    {/* Cantidad y Unidad - Una fila */}
                    <div className="grid grid-cols-2 gap-2 mb-3">
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">Cantidad</label>
                        <input
                          type="number"
                          step="0.01"
                          placeholder="80"
                          value={insumo.cantidadUsada || ''}
                          onChange={(e) => actualizarInsumo(recetaActivaData.id, insumo.id, 'cantidadUsada', parseFloat(e.target.value) || 0)}
                          className="input-field text-sm w-full"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">Unidad</label>
                        <select
                          value={insumo.unidad}
                          onChange={(e) => actualizarInsumo(recetaActivaData.id, insumo.id, 'unidad', e.target.value)}
                          className="input-field text-sm w-full"
                        >
                          <option value="gr">gramos</option>
                          <option value="ml">mililitros</option>
                          <option value="un">unidades</option>
                          <option value="kg">kilogramos</option>
                          <option value="lt">litros</option>
                        </select>
                      </div>
                    </div>

                    {/* Precio y Unidad Base - Una fila */}
                    <div className="grid grid-cols-2 gap-2 mb-3">
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">Precio $</label>
                        <input
                          type="number"
                          step="1"
                          placeholder="4500"
                          value={insumo.precioBase || ''}
                          onChange={(e) => actualizarInsumo(recetaActivaData.id, insumo.id, 'precioBase', parseFloat(e.target.value) || 0)}
                          className="input-field text-sm w-full"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">Por</label>
                        <select
                          value={insumo.unidadBase}
                          onChange={(e) => actualizarInsumo(recetaActivaData.id, insumo.id, 'unidadBase', e.target.value)}
                          className="input-field text-sm w-full"
                        >
                          <option value="kg">kilogramo</option>
                          <option value="lt">litro</option>
                          <option value="un">unidad</option>
                          <option value="gr">gramo</option>
                          <option value="ml">mililitro</option>
                        </select>
                      </div>
                    </div>

                    {/* Botón eliminar */}
                    <div className="flex justify-end">
                      <button
                        onClick={() => eliminarInsumo(recetaActivaData.id, insumo.id)}
                        className="p-2 bg-red-600 hover:bg-red-500 rounded-lg transition-colors"
                        title="Eliminar insumo"
                      >
                        <Trash2 className="h-4 w-4 text-white" />
                      </button>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </div>

          {/* Panel de resultados */}
          <div className="card">
            <h3 className="text-base lg:text-lg font-semibold text-orange-200 mb-4">
              📊 Resultados del Cálculo
            </h3>

            {resultado ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-4"
              >
                {/* Resultado principal */}
                <div className="bg-gradient-to-r from-orange-800 to-orange-700 rounded-lg p-4 border border-orange-600">
                  <div className="text-center">
                    <p className="text-orange-200 text-sm font-medium">Precio Sugerido de Venta</p>
                    <p className="text-3xl font-bold text-white">${resultado.precioVentaSugerido.toFixed(2)}</p>
                  </div>
                </div>

                {/* Desglose */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="bg-slate-700 bg-opacity-50 rounded-lg p-3 border border-slate-600">
                    <p className="text-slate-300 text-xs font-medium">Costo Materia Prima</p>
                    <p className="text-lg font-bold text-emerald-400">${resultado.costoMateriaPrima.toFixed(2)}</p>
                    <p className="text-xs text-slate-400">{resultado.porcentajeMateriaPrima.toFixed(1)}% del precio</p>
                  </div>
                  
                  <div className="bg-slate-700 bg-opacity-50 rounded-lg p-3 border border-slate-600">
                    <p className="text-slate-300 text-xs font-medium">Costo Total (con CFV)</p>
                    <p className="text-lg font-bold text-orange-400">${resultado.costoTotal.toFixed(2)}</p>
                    <p className="text-xs text-slate-400">{resultado.porcentajeCFV.toFixed(1)}% CFV</p>
                  </div>
                  
                  <div className="bg-slate-700 bg-opacity-50 rounded-lg p-3 border border-slate-600">
                    <p className="text-slate-300 text-xs font-medium">Margen en $</p>
                    <p className="text-lg font-bold text-blue-400">${resultado.margenPesos.toFixed(2)}</p>
                  </div>
                  
                  <div className="bg-slate-700 bg-opacity-50 rounded-lg p-3 border border-slate-600">
                    <p className="text-slate-300 text-xs font-medium">Margen %</p>
                    <p className="text-lg font-bold text-blue-400">{resultado.margenPorcentaje.toFixed(1)}%</p>
                  </div>
                </div>

                {/* Configuración actual */}
                <div className="bg-slate-800 bg-opacity-50 rounded-lg p-3 border border-slate-600">
                  <p className="text-slate-300 text-sm font-medium mb-2">⚙️ Configuración Aplicada</p>
                  <div className="text-xs text-slate-400 space-y-1">
                    <p>• CFV: {recetaActivaData.configuracion.cfvPorcentaje}%</p>
                    <p>• Margen: {recetaActivaData.configuracion.margenPorcentaje}%</p>
                    <p>• Redondeo: {recetaActivaData.configuracion.redondeoActivo ? recetaActivaData.configuracion.tipoRedondeo : 'Desactivado'}</p>
                  </div>
                </div>
              </motion.div>
            ) : (
              <div className="text-center py-8 text-slate-400">
                <TrendingUp className="h-12 w-12 mx-auto mb-3 text-slate-500" />
                <p>Agrega insumos para ver el cálculo</p>
                <p className="text-sm">Los resultados aparecerán automáticamente</p>
              </div>
            )}
          </div>
        </div>
      ) : (
        <motion.div 
          className="text-center py-12"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <Calculator className="h-16 w-16 text-orange-600 mx-auto mb-4" />
          <p className="text-orange-300 text-lg">Calculadora de Costos</p>
          <p className="text-orange-400 text-sm mb-6">
            Crea tu primera receta para comenzar a calcular precios
          </p>
          <button
            onClick={() => setShowNewRecetaModal(true)}
            className="btn-primary bg-gradient-to-r from-orange-600 to-orange-500"
          >
            <Plus className="h-5 w-5" />
            <span>Crear Primera Receta</span>
          </button>
          <button
            onClick={cargarEjemplos}
            className="btn-secondary mt-3"
          >
            <Calculator className="h-5 w-5" />
            <span>Ver Ejemplos</span>
          </button>
        </motion.div>
      )}

      {/* Modal Nueva Receta */}
      <AnimatePresence>
        {showNewRecetaModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="card w-full max-w-sm mx-4"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-orange-100">Nueva Receta</h2>
                <button
                  onClick={() => setShowNewRecetaModal(false)}
                  className="p-2 hover:bg-slate-700 rounded-lg transition-colors"
                >
                  <X className="h-5 w-5 text-slate-200" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-orange-200 mb-2">
                    Nombre de la Receta
                  </label>
                  <input
                    type="text"
                    value={nombreNuevaReceta}
                    onChange={(e) => setNombreNuevaReceta(e.target.value)}
                    placeholder="Ej: Café Americano, Sándwich de Jamón..."
                    className="input-field w-full"
                    onKeyPress={(e) => e.key === 'Enter' && crearNuevaReceta()}
                    autoFocus
                  />
                </div>

                <div className="flex space-x-3">
                  <button
                    onClick={() => setShowNewRecetaModal(false)}
                    className="btn-secondary flex-1"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={crearNuevaReceta}
                    disabled={!nombreNuevaReceta.trim()}
                    className="btn-primary flex-1 flex items-center justify-center space-x-2"
                  >
                    <Save className="h-4 w-4" />
                    <span>Crear</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal Configuración */}
      <AnimatePresence>
        {showConfigModal && recetaActivaData && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="card w-full max-w-sm sm:max-w-lg max-h-[90vh] overflow-y-auto mx-4"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-orange-100">⚙️ Configuración</h2>
                <button
                  onClick={() => setShowConfigModal(false)}
                  className="p-2 hover:bg-slate-700 rounded-lg transition-colors"
                >
                  <X className="h-5 w-5 text-slate-200" />
                </button>
              </div>

              <div className="space-y-6">
                {/* CFV */}
                <div>
                  <label className="block text-sm font-medium text-orange-200 mb-2">
                    Costos Fijos + Variables (CFV) %
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="100"
                    value={recetaActivaData.configuracion.cfvPorcentaje}
                    onChange={(e) => actualizarConfiguracion(recetaActivaData.id, {
                      ...recetaActivaData.configuracion,
                      cfvPorcentaje: parseFloat(e.target.value) || 0
                    })}
                    className="input-field w-full"
                  />
                  <p className="text-xs text-slate-400 mt-1">
                    Incluye packaging, servicios, alquiler, etc. (Por defecto: 45%)
                  </p>
                </div>

                {/* Margen */}
                <div>
                  <label className="block text-sm font-medium text-orange-200 mb-2">
                    Margen Comercial %
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    value={recetaActivaData.configuracion.margenPorcentaje}
                    onChange={(e) => actualizarConfiguracion(recetaActivaData.id, {
                      ...recetaActivaData.configuracion,
                      margenPorcentaje: parseFloat(e.target.value) || 0
                    })}
                    className="input-field w-full"
                  />
                  <p className="text-xs text-slate-400 mt-1">
                    Ganancia sobre el costo total (Por defecto: 100%)
                  </p>
                </div>

                {/* Redondeo */}
                <div>
                  <div className="flex items-center space-x-2 mb-3">
                    <input
                      type="checkbox"
                      id="redondeoActivo"
                      checked={recetaActivaData.configuracion.redondeoActivo}
                      onChange={(e) => actualizarConfiguracion(recetaActivaData.id, {
                        ...recetaActivaData.configuracion,
                        redondeoActivo: e.target.checked
                      })}
                      className="rounded"
                    />
                    <label htmlFor="redondeoActivo" className="text-sm font-medium text-orange-200">
                      Aplicar Redondeo Comercial
                    </label>
                  </div>

                  {recetaActivaData.configuracion.redondeoActivo && (
                    <div className="space-y-3 ml-6">
                      <div>
                        <label className="block text-sm font-medium text-orange-200 mb-2">
                          Tipo de Redondeo
                        </label>
                        <select
                          value={recetaActivaData.configuracion.tipoRedondeo}
                          onChange={(e) => actualizarConfiguracion(recetaActivaData.id, {
                            ...recetaActivaData.configuracion,
                            tipoRedondeo: e.target.value as 'entero' | 'multiplos' | 'psicologico'
                          })}
                          className="input-field w-full"
                        >
                          <option value="entero">Entero (1247 → 1247)</option>
                          <option value="multiplos">Múltiplos</option>
                          <option value="psicologico">Psicológico (1247 → 1250)</option>
                        </select>
                      </div>

                      {recetaActivaData.configuracion.tipoRedondeo === 'multiplos' && (
                        <div>
                          <label className="block text-sm font-medium text-orange-200 mb-2">
                            Múltiplo de Redondeo
                          </label>
                          <input
                            type="number"
                            step="1"
                            min="1"
                            value={recetaActivaData.configuracion.multiploRedondeo}
                            onChange={(e) => actualizarConfiguracion(recetaActivaData.id, {
                              ...recetaActivaData.configuracion,
                              multiploRedondeo: parseInt(e.target.value) || 1
                            })}
                            className="input-field w-full"
                          />
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex space-x-3 pt-4">
                  <button
                    onClick={() => setShowConfigModal(false)}
                    className="btn-primary flex-1"
                  >
                    Aplicar Configuración
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CalculadoraCostos;