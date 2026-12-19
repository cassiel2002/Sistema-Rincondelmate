import {
  collection,
  doc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  Timestamp,
  runTransaction,
  writeBatch,
  deleteField
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { Mesa, Producto, Venta, PedidoParaLlevar, PedidoItem } from '../types';

export const mesasCollection = collection(db, 'mesas');
export const productosCollection = collection(db, 'productos');
export const ventasCollection = collection(db, 'ventas');
export const pedidosParaLlevarCollection = collection(db, 'pedidos_para_llevar');

// Mesas
export const getMesas = async (): Promise<Mesa[]> => {
  const snapshot = await getDocs(mesasCollection);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Mesa));
};

export const addMesa = async (mesa: Omit<Mesa, 'id'>) => {
  // Filtrar campos undefined para evitar errores de Firebase
  const mesaData = {
    numeroMesa: mesa.numeroMesa,
    ...(mesa.nombreCliente && { nombreCliente: mesa.nombreCliente }),
    estado: mesa.estado,
    pedido: mesa.pedido,
    total: mesa.total,
    ...(mesa.metodoPago !== undefined && { metodoPago: mesa.metodoPago }),
    ...(mesa.hora !== undefined && { hora: mesa.hora ? Timestamp.fromDate(mesa.hora) : null })
  };
  
  // Usar addDoc para que Firebase genere un ID único
  return await addDoc(mesasCollection, mesaData);
};



export const updateMesa = async (mesa: Mesa) => {
  const mesaRef = doc(db, 'mesas', mesa.id);
  
  // Filtrar campos undefined para evitar errores de Firebase
  const mesaData: any = { // eslint-disable-line @typescript-eslint/no-explicit-any
    numeroMesa: mesa.numeroMesa,
    estado: mesa.estado,
    pedido: mesa.pedido,
    total: mesa.total,
    ...(mesa.metodoPago !== undefined && { metodoPago: mesa.metodoPago }),
    ...(mesa.hora !== undefined && { hora: mesa.hora ? Timestamp.fromDate(mesa.hora) : null })
  };
  
  // Agregar o eliminar nombreCliente según corresponda
  if (mesa.nombreCliente) {
    mesaData.nombreCliente = mesa.nombreCliente;
  } else if (mesa.estado === 'libre') {
    // Si la mesa está libre, eliminar el nombre del cliente
    mesaData.nombreCliente = null;
  }
  
  await updateDoc(mesaRef, mesaData);
};

export const deleteMesa = async (id: string) => {
  const mesaRef = doc(db, 'mesas', id);
  await deleteDoc(mesaRef);
};

export const subscribeMesas = (callback: (mesas: Mesa[]) => void) => {
  return onSnapshot(mesasCollection, (snapshot) => {
    const mesas = snapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        hora: data.hora?.toDate()
      } as Mesa;
    });
    callback(mesas);
  });
};

// Productos
export const getProductos = async (): Promise<Producto[]> => {
  const snapshot = await getDocs(productosCollection);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Producto));
};

export const addProducto = async (producto: Omit<Producto, 'id'>) => {
  // Filtrar campos undefined para evitar errores de Firebase
  const productoData = {
    nombre: producto.nombre,
    precio: producto.precio,
    stock: producto.stock,
    categoria: producto.categoria
  };
  
  return await addDoc(productosCollection, productoData);
};

export const updateProducto = async (producto: Producto) => {
  const productoRef = doc(db, 'productos', producto.id);
  // Filtrar campos undefined para evitar errores de Firebase
  const productoData = {
    nombre: producto.nombre,
    precio: producto.precio,
    stock: producto.stock,
    categoria: producto.categoria
  };
  
  await updateDoc(productoRef, productoData);
};

/**
 * Descuenta (cantidad > 0) o devuelve (cantidad < 0) stock de forma atómica.
 * Se usa una transacción para que dos ventas simultáneas desde distintos
 * dispositivos no se pisen (antes era leer y luego escribir por separado).
 * Devuelve el stock resultante, o null si el producto no existe.
 */
export const updateProductoStock = async (productoId: string, cantidadVendida: number): Promise<number | null> => {
  const productoRef = doc(db, 'productos', productoId);
  return runTransaction(db, async (tx) => {
    const productoDoc = await tx.get(productoRef);
    if (!productoDoc.exists()) return null;
    const data = productoDoc.data() as Producto;
    const nuevoStock = Math.max(0, (Number(data.stock) || 0) - cantidadVendida);
    tx.update(productoRef, { stock: nuevoStock });
    return nuevoStock;
  });
};

/**
 * Descuenta el stock de todos los items de un pedido. Un error en un producto
 * no frena al resto (la venta ya está registrada). Devuelve el stock nuevo de
 * cada producto actualizado, para reflejarlo en pantalla sin recargar.
 */
export const descontarStockPedido = async (items: PedidoItem[]): Promise<Array<{ productoId: string; stock: number }>> => {
  const cantidades = new Map<string, number>();
  items.forEach(item => cantidades.set(item.productoId, (cantidades.get(item.productoId) || 0) + item.cantidad));

  const resultados = await Promise.allSettled(
    [...cantidades].map(async ([productoId, cantidad]) => {
      const stock = await updateProductoStock(productoId, cantidad);
      return stock === null ? null : { productoId, stock };
    })
  );

  return resultados.flatMap(r => {
    if (r.status === 'rejected') {
      console.warn('No se pudo actualizar el stock de un producto:', r.reason);
      return [];
    }
    return r.value ? [r.value] : [];
  });
};

export const deleteProducto = async (id: string) => {
  const productoRef = doc(db, 'productos', id);
  await deleteDoc(productoRef);
};

// Ventas
export const getVentas = async (): Promise<Venta[]> => {
  const q = query(ventasCollection, orderBy('hora', 'desc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => {
    const data = doc.data();
    return {
      id: doc.id,
      ...data,
      hora: data.hora.toDate()
    } as Venta;
  });
};

/** Firestore rechaza campos `undefined`: se eliminan antes de guardar. */
const ventaToFirestore = (venta: Omit<Venta, 'id'> | Venta) => {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { id: _id, ...resto } = venta as Venta;
  const data: Record<string, any> = { ...resto, hora: Timestamp.fromDate(venta.hora) }; // eslint-disable-line @typescript-eslint/no-explicit-any
  Object.keys(data).forEach(key => data[key] === undefined && delete data[key]);
  return data;
};

const docToVenta = (id: string, data: Record<string, any>): Venta => ({ // eslint-disable-line @typescript-eslint/no-explicit-any
  id,
  ...data,
  hora: data.hora?.toDate ? data.hora.toDate() : data.hora
} as Venta);

/**
 * Ventas en tiempo real (misma cantidad de lecturas iniciales que getVentas,
 * y después solo se cobran los cambios). Así los totales se actualizan en
 * todos los dispositivos sin recargar.
 */
export const subscribeVentas = (callback: (ventas: Venta[]) => void, onError?: (e: Error) => void) => {
  const q = query(ventasCollection, orderBy('hora', 'desc'));
  return onSnapshot(q, (snapshot) => {
    callback(snapshot.docs.map(d => docToVenta(d.id, d.data())));
  }, onError);
};

export const subscribeProductos = (callback: (productos: Producto[]) => void, onError?: (e: Error) => void) => {
  return onSnapshot(productosCollection, (snapshot) => {
    callback(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Producto)));
  }, onError);
};

export const addVenta = async (venta: Omit<Venta, 'id'>) => {
  return await addDoc(ventasCollection, ventaToFirestore(venta));
};

export const updateVenta = async (venta: Venta) => {
  const ventaRef = doc(db, 'ventas', venta.id);
  await updateDoc(ventaRef, ventaToFirestore(venta));
};

/**
 * Registra la venta de una mesa y la libera en UNA sola escritura atómica.
 * Antes eran dos pasos: si fallaba el segundo, la venta quedaba creada con la
 * mesa todavía ocupada y al reintentar se duplicaba la venta.
 */
export const registrarVentaYLiberarMesa = async (mesa: Mesa, venta: Omit<Venta, 'id'>): Promise<string> => {
  const batch = writeBatch(db);
  const ventaRef = doc(ventasCollection);
  batch.set(ventaRef, ventaToFirestore(venta));
  batch.update(doc(db, 'mesas', mesa.id), {
    estado: 'libre',
    pedido: [],
    total: 0,
    nombreCliente: null,
    metodoPago: deleteField(),
    hora: deleteField()
  });
  await batch.commit();
  return ventaRef.id;
};

export const deleteVenta = async (id: string) => {
  const ventaRef = doc(db, 'ventas', id);
  await deleteDoc(ventaRef);
};

// Pedidos para llevar
export const getPedidosParaLlevar = async (): Promise<PedidoParaLlevar[]> => {
  const q = query(pedidosParaLlevarCollection, orderBy('hora', 'desc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => {
    const data = doc.data();
    return {
      id: doc.id,
      ...data,
      hora: data.hora.toDate()
    } as PedidoParaLlevar;
  });
};

export const addPedidoParaLlevar = async (pedido: Omit<PedidoParaLlevar, 'id'>) => {
  return await addDoc(pedidosParaLlevarCollection, {
    ...pedido,
    hora: Timestamp.fromDate(pedido.hora)
  });
};

export const updatePedidoParaLlevar = async (pedido: PedidoParaLlevar) => {
  const pedidoRef = doc(db, 'pedidos_para_llevar', pedido.id);
  await updateDoc(pedidoRef, {
    pedido: pedido.pedido,
    total: pedido.total,
    metodoPago: pedido.metodoPago,
    hora: Timestamp.fromDate(pedido.hora)
  });
};

export const deletePedidoParaLlevar = async (id: string) => {
  const pedidoRef = doc(db, 'pedidos_para_llevar', id);
  await deleteDoc(pedidoRef);
};

export const subscribePedidosParaLlevar = (callback: (pedidos: PedidoParaLlevar[]) => void) => {
  return onSnapshot(pedidosParaLlevarCollection, (snapshot) => {
    const pedidos = snapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        hora: data.hora?.toDate()
      } as PedidoParaLlevar;
    });
    callback(pedidos);
  });
};

// ============================================
// RECETAS DE CALCULADORA DE COSTOS
// ============================================

// Tipos para recetas (definidos aquí para evitar dependencias circulares)
interface RecetaInsumo {
  id: string;
  nombre: string;
  unidad: string;
  cantidadUsada: number;
  precioBase: number;
  unidadBase: string;
}

interface RecetaConfiguracion {
  cfvPorcentaje: number;
  margenPorcentaje: number;
  redondeoActivo: boolean;
  tipoRedondeo: 'entero' | 'multiplos' | 'psicologico';
  multiploRedondeo: number;
}

export interface RecetaCostos {
  id: string;
  nombre: string;
  insumos: RecetaInsumo[];
  configuracion: RecetaConfiguracion;
  updatedAt?: Date;
}

// Colección de recetas
export const recetasCollection = collection(db, 'recetas_costos');

// Cache local para evitar lecturas innecesarias
const RECETAS_CACHE_KEY = 'recetas_costos_cache';
const RECETAS_CACHE_TIMESTAMP_KEY = 'recetas_costos_cache_timestamp';

// Función para obtener recetas del cache
const getRecetasFromCache = (): RecetaCostos[] | null => {
  try {
    const cached = localStorage.getItem(RECETAS_CACHE_KEY);
    const timestamp = localStorage.getItem(RECETAS_CACHE_TIMESTAMP_KEY);
    
    // Respaldo sin vencimiento: solo se usa cuando Firebase no responde
    if (cached && timestamp) {
      return JSON.parse(cached);
    }
  } catch (error) {
    console.error('Error leyendo cache de recetas:', error);
  }
  return null;
};

// Función para guardar recetas en cache
const saveRecetasToCache = (recetas: RecetaCostos[]) => {
  try {
    localStorage.setItem(RECETAS_CACHE_KEY, JSON.stringify(recetas));
    localStorage.setItem(RECETAS_CACHE_TIMESTAMP_KEY, Date.now().toString());
  } catch (error) {
    console.error('Error guardando cache de recetas:', error);
  }
};

/**
 * Obtiene las recetas SIEMPRE desde Firebase (fuente de verdad).
 * El cache local solo se usa como respaldo si no hay conexión. Antes se
 * usaba el cache durante 1 hora: otro dispositivo veía recetas viejas y, al
 * editarlas, pisaba los cambios más nuevos (parecía que "no se guardaban").
 * `forceRefresh` se mantiene por compatibilidad.
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const getRecetasCostos = async (_forceRefresh = false): Promise<RecetaCostos[]> => {
  try {
    const snapshot = await getDocs(recetasCollection);
    const recetas = snapshot.docs.map(d => {
      const data = d.data();
      return {
        id: d.id,
        ...data,
        insumos: Array.isArray(data.insumos) ? data.insumos : [],
        updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate() : undefined
      } as RecetaCostos;
    });
    saveRecetasToCache(recetas);
    return recetas;
  } catch (error) {
    const cached = getRecetasFromCache();
    if (cached) {
      console.warn('Sin conexión con Firebase: mostrando recetas guardadas en este dispositivo', error);
      return cached;
    }
    throw error;
  }
};

/** Actualiza el respaldo local de una receta (para el modo sin conexión). */
const upsertRecetaEnCache = (receta: RecetaCostos) => {
  const actuales = getRecetasFromCache() ?? [];
  const existe = actuales.some(r => r.id === receta.id);
  saveRecetasToCache(existe ? actuales.map(r => (r.id === receta.id ? receta : r)) : [...actuales, receta]);
};

// Agregar nueva receta
export const addRecetaCostos = async (receta: Omit<RecetaCostos, 'id'>): Promise<string> => {
  const docRef = await addDoc(recetasCollection, {
    ...receta,
    updatedAt: Timestamp.now()
  });
  upsertRecetaEnCache({ ...receta, id: docRef.id });
  return docRef.id;
};

// Actualizar receta existente
export const updateRecetaCostos = async (receta: RecetaCostos): Promise<void> => {
  const recetaRef = doc(db, 'recetas_costos', receta.id);
  await updateDoc(recetaRef, {
    nombre: receta.nombre,
    insumos: receta.insumos,
    configuracion: receta.configuracion,
    updatedAt: Timestamp.now()
  });
  upsertRecetaEnCache(receta);
};

// Eliminar receta
export const deleteRecetaCostos = async (id: string): Promise<void> => {
  const recetaRef = doc(db, 'recetas_costos', id);
  await deleteDoc(recetaRef);
  const actuales = getRecetasFromCache();
  if (actuales) saveRecetasToCache(actuales.filter(r => r.id !== id));
};

// Limpiar cache de recetas (útil para forzar recarga)
export const clearRecetasCache = () => {
  localStorage.removeItem(RECETAS_CACHE_KEY);
  localStorage.removeItem(RECETAS_CACHE_TIMESTAMP_KEY);
};
