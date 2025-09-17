import { 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  onSnapshot,
  setDoc,
  Timestamp,
  writeBatch
} from 'firebase/firestore';
import { 
  signInWithEmailAndPassword, 
  signOut, 
  User 
} from 'firebase/auth';
import { db, auth } from '../firebase/config';
import { Mesa, Producto, Categoria, Pedido, ItemPedido, Venta, Usuario, SesionMesa, MesaCredencial } from '../types';

// ==================== AUTENTICACIÓN ====================

export const loginAdmin = async (email: string, password: string) => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return userCredential.user;
  } catch (error) {
    throw error;
  }
};

export const logoutAdmin = async () => {
  try {
    await signOut(auth);
  } catch (error) {
    throw error;
  }
};

// ==================== USUARIOS ====================

export const getUsuarios = async (): Promise<Usuario[]> => {
  try {
    const querySnapshot = await getDocs(collection(db, 'usuarios'));
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as Usuario[];
  } catch (error) {
    throw error;
  }
};

export const getUsuarioById = async (id: string): Promise<Usuario | null> => {
  try {
    const docRef = doc(db, 'usuarios', id);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      return {
        id: docSnap.id,
        ...docSnap.data()
      } as Usuario;
    } else {
      return null;
    }
  } catch (error) {
    throw error;
  }
};

// ==================== MESAS ====================

export const getMesas = async (): Promise<Mesa[]> => {
  try {
    console.log('🔥 Consultando colección "mesas" en Firebase...');
    const querySnapshot = await getDocs(collection(db, 'mesas'));
    const mesas = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as Mesa[];
    console.log('📋 Mesas obtenidas de Firebase:', mesas.length, mesas);
    return mesas;
  } catch (error) {
    console.error('❌ Error en getMesas:', error);
    throw error;
  }
};

export const subscribeToMesas = (callback: (mesas: Mesa[]) => void) => {
  const q = query(collection(db, 'mesas'), orderBy('numero'));
  return onSnapshot(q, (querySnapshot) => {
    const mesas = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as Mesa[];
    callback(mesas);
  });
};

export const createMesa = async (mesa: Omit<Mesa, 'id'>): Promise<string> => {
  try {
    const docRef = await addDoc(collection(db, 'mesas'), mesa);
    return docRef.id;
  } catch (error) {
    throw error;
  }
};

export const updateMesa = async (id: string, mesa: Partial<Mesa>): Promise<void> => {
  try {
    const docRef = doc(db, 'mesas', id);
    await updateDoc(docRef, mesa);
  } catch (error) {
    throw error;
  }
};

export const deleteMesa = async (id: string): Promise<void> => {
  try {
    await deleteDoc(doc(db, 'mesas', id));
  } catch (error) {
    throw error;
  }
};

// ==================== PRODUCTOS ====================

export const getProductos = async (): Promise<Producto[]> => {
  try {
    const querySnapshot = await getDocs(collection(db, 'productos'));
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as Producto[];
  } catch (error) {
    throw error;
  }
};

export const createProducto = async (producto: Omit<Producto, 'id'>): Promise<string> => {
  try {
    const docRef = await addDoc(collection(db, 'productos'), producto);
    return docRef.id;
  } catch (error) {
    throw error;
  }
};

export const updateProducto = async (id: string, producto: Partial<Producto>): Promise<void> => {
  try {
    const docRef = doc(db, 'productos', id);
    await updateDoc(docRef, producto);
  } catch (error) {
    throw error;
  }
};

export const deleteProducto = async (id: string): Promise<void> => {
  try {
    await deleteDoc(doc(db, 'productos', id));
  } catch (error) {
    throw error;
  }
};

// ==================== CATEGORÍAS ====================

export const getCategorias = async (): Promise<Categoria[]> => {
  try {
    const querySnapshot = await getDocs(collection(db, 'categorias'));
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as Categoria[];
  } catch (error) {
    throw error;
  }
};

export const createCategoria = async (categoria: Omit<Categoria, 'id'>): Promise<string> => {
  try {
    const docRef = await addDoc(collection(db, 'categorias'), categoria);
    return docRef.id;
  } catch (error) {
    throw error;
  }
};

// ==================== PEDIDOS ====================

export const createPedido = async (pedido: Omit<Pedido, 'id'>): Promise<string> => {
  try {
    console.log('Iniciando creación de pedido:', pedido);
    
    // Verificar que la mesa existe y está disponible
    const mesaDoc = await getDoc(doc(db, 'mesas', pedido.mesaId));
    if (!mesaDoc.exists()) {
      throw new Error('Mesa no encontrada');
    }
    
    const mesa = mesaDoc.data() as Mesa;
    console.log('Mesa encontrada:', mesa);
    
    if (mesa.estado !== 'disponible') {
      throw new Error('La mesa no está disponible');
    }
    
    // Crear el pedido
    const pedidoData = {
      ...pedido,
      fechaCreacion: Timestamp.fromDate(pedido.fechaCreacion),
      fechaActualizacion: pedido.fechaActualizacion ? Timestamp.fromDate(pedido.fechaActualizacion) : null
    };
    
    console.log('Datos del pedido a guardar:', pedidoData);
    
    const docRef = await addDoc(collection(db, 'pedidos'), pedidoData);
    console.log('Pedido creado con ID:', docRef.id);
    
    // Actualizar el estado de la mesa a ocupada
    await updateMesa(pedido.mesaId, { 
      estado: 'ocupada',
      ultimaActividad: new Date()
    });
    
    console.log('Mesa actualizada a ocupada');
    
    return docRef.id;
  } catch (error) {
    console.error('Error en createPedido:', error);
    throw error;
  }
};

export const getPedidos = async (): Promise<Pedido[]> => {
  try {
    const q = query(collection(db, 'pedidos'), orderBy('fechaCreacion', 'desc'));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        fechaCreacion: data.fechaCreacion?.toDate() || new Date(),
        fechaActualizacion: data.fechaActualizacion?.toDate() || null
      } as Pedido;
    });
  } catch (error) {
    throw error;
  }
};

export const getActivePedidoByMesa = async (mesaId: string): Promise<Pedido | null> => {
  try {
    const q = query(
      collection(db, 'pedidos'),
      where('mesaId', '==', mesaId),
      where('estado', 'in', ['pendiente', 'preparando', 'listo'])
    );
    const querySnapshot = await getDocs(q);
    
    if (querySnapshot.empty) {
      return null;
    }
    
    const doc = querySnapshot.docs[0];
    const data = doc.data();
    return {
      id: doc.id,
      ...data,
      fechaCreacion: data.fechaCreacion?.toDate() || new Date(),
      fechaActualizacion: data.fechaActualizacion?.toDate() || null
    } as Pedido;
  } catch (error) {
    throw error;
  }
};

export const updatePedido = async (id: string, pedido: Partial<Pedido>): Promise<void> => {
  try {
    const docRef = doc(db, 'pedidos', id);
    const updateData: any = { ...pedido };
    if (pedido.fechaCreacion) {
      updateData.fechaCreacion = Timestamp.fromDate(pedido.fechaCreacion);
    }
    if (pedido.fechaActualizacion) {
      updateData.fechaActualizacion = Timestamp.fromDate(pedido.fechaActualizacion);
    }
    await updateDoc(docRef, updateData);
  } catch (error) {
    throw error;
  }
};

export const deletePedido = async (id: string): Promise<void> => {
  try {
    await deleteDoc(doc(db, 'pedidos', id));
  } catch (error) {
    throw error;
  }
};

export const subscribeToPedidos = (callback: (pedidos: Pedido[]) => void) => {
  const q = query(
    collection(db, 'pedidos'),
    where('estado', 'in', ['pendiente', 'preparando', 'listo']),
    orderBy('fechaCreacion', 'asc')
  );
  return onSnapshot(q, (querySnapshot) => {
    const pedidos = querySnapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        fechaCreacion: data.fechaCreacion?.toDate() || new Date(),
        fechaActualizacion: data.fechaActualizacion?.toDate() || null
      } as Pedido;
    });
    callback(pedidos);
  });
};

// ==================== VENTAS ====================

export const createVenta = async (venta: Omit<Venta, 'id'>): Promise<string> => {
  try {
    const ventaData = {
      ...venta,
      fecha: Timestamp.fromDate(venta.fecha)
    };
    const docRef = await addDoc(collection(db, 'ventas'), ventaData);
    return docRef.id;
  } catch (error) {
    throw error;
  }
};

export const getVentasByMes = async (mes: string): Promise<Venta[]> => {
  try {
    const q = query(
      collection(db, 'ventas'),
      where('mes', '==', mes),
      orderBy('fecha', 'desc')
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        fecha: data.fecha?.toDate() || new Date()
      } as Venta;
    });
  } catch (error) {
    throw error;
  }
};

export const getAllVentas = async (): Promise<Venta[]> => {
  try {
    const q = query(collection(db, 'ventas'), orderBy('fecha', 'desc'));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        fecha: data.fecha?.toDate() || new Date()
      } as Venta;
    });
  } catch (error) {
    throw error;
  }
};

export const deleteVenta = async (id: string): Promise<void> => {
  try {
    await deleteDoc(doc(db, 'ventas', id));
  } catch (error) {
    throw error;
  }
};

// ==================== FUNCIONES AUXILIARES ====================

export const liberarMesaSinPedido = async (mesaId: string): Promise<void> => {
  try {
    await updateMesa(mesaId, { estado: 'disponible' });
  } catch (error) {
    throw error;
  }
};

export const finalizeOrderAndCreateSale = async (
  pedidoId: string,
  adminId: string,
  adminNombre: string
): Promise<void> => {
  try {
    // Obtener el pedido
    const pedidoDoc = await getDoc(doc(db, 'pedidos', pedidoId));
    if (!pedidoDoc.exists()) {
      throw new Error('Pedido no encontrado');
    }

    const pedido = { id: pedidoDoc.id, ...pedidoDoc.data() } as Pedido;

    // Crear la venta
    const now = new Date();
    const venta: Omit<Venta, 'id'> = {
      pedidoId: pedido.id,
      adminId,
      adminNombre,
      mesaId: pedido.mesaId,
      numeroMesa: pedido.numeroMesa,
      items: pedido.items || [],
      total: pedido.total || 0,
      metodoPago: pedido.metodoPago || 'efectivo',
      fecha: now,
      mes: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`,
      año: now.getFullYear(),
      itemsCount: (pedido.items || []).reduce((sum, item) => sum + (item.cantidad || 0), 0)
    };

    await createVenta(venta);

    // Actualizar el pedido a entregado
    await updatePedido(pedidoId, { estado: 'entregado' });
    
  } catch (error) {
    console.error('Error en finalizeOrderAndCreateSale:', error);
    throw error;
  }
};

// ==================== SISTEMA DE CÓDIGOS DE MESA ====================

export const validarCodigoMesa = async (mesaId: string, codigo: string): Promise<boolean> => {
  try {
    console.log('Validando código de mesa:', { mesaId, codigo });
    
    const mesaDoc = await getDoc(doc(db, 'mesas', mesaId));
    if (!mesaDoc.exists()) {
      console.log('Mesa no encontrada');
      return false;
    }

    const mesa = mesaDoc.data() as Mesa;
    console.log('Mesa encontrada:', mesa);
    
    const isValid = mesa.codigo === codigo && mesa.estado === 'disponible';
    console.log('Resultado de validación:', isValid);
    
    return isValid;
  } catch (error) {
    console.error('Error al validar código de mesa:', error);
    return false;
  }
};

export const crearSesionMesa = async (mesaId: string, codigo: string): Promise<string> => {
  try {
    const now = new Date();
    const sesion: Omit<SesionMesa, 'id'> = {
      mesaId,
      codigo,
      inicioSesion: now,
      ultimaActividad: now,
      estado: 'activa',
      pedidos: []
    };

    const docRef = await addDoc(collection(db, 'sesiones'), {
      ...sesion,
      inicioSesion: Timestamp.fromDate(now),
      ultimaActividad: Timestamp.fromDate(now)
    });

    // Actualizar mesa a ocupada
    await updateMesa(mesaId, { 
      estado: 'ocupada',
      sesionActiva: docRef.id,
      ultimaActividad: now
    });

    return docRef.id;
  } catch (error) {
    throw error;
  }
};

export const finalizarSesionMesa = async (sesionId: string): Promise<void> => {
  try {
    const sesionDoc = await getDoc(doc(db, 'sesiones', sesionId));
    if (!sesionDoc.exists()) {
      throw new Error('Sesión no encontrada');
    }

    const sesion = sesionDoc.data() as SesionMesa;

    // Finalizar sesión
    await updateDoc(doc(db, 'sesiones', sesionId), {
      estado: 'finalizada',
      ultimaActividad: Timestamp.now()
    });

    // Liberar mesa
    await updateMesa(sesion.mesaId, {
      estado: 'disponible',
      sesionActiva: null,
      ultimaActividad: new Date()
    });
  } catch (error) {
    throw error;
  }
};

export const actualizarActividadSesion = async (sesionId: string): Promise<void> => {
  try {
    await updateDoc(doc(db, 'sesiones', sesionId), {
      ultimaActividad: Timestamp.now()
    });
  } catch (error) {
    throw error;
  }
};

// ==================== FUNCIÓN DE MIGRACIÓN ====================

export const asignarCodigosAMesasExistentes = async (): Promise<void> => {
  try {
    const mesas = await getMesas();
    const mesasSinCodigo = mesas.filter(mesa => !mesa.codigo);
    
    if (mesasSinCodigo.length === 0) {
      console.log('Todas las mesas ya tienen códigos asignados');
      return;
    }
    
    console.log(`Asignando códigos a ${mesasSinCodigo.length} mesas...`);
    
    for (const mesa of mesasSinCodigo) {
      // Generar código único de 4 dígitos
      let codigo: string = '';
      let codigoExiste = true;
      
      // Asegurar que el código sea único
      while (codigoExiste) {
        codigo = Math.floor(1000 + Math.random() * 9000).toString();
        const mesasConCodigo = await getDocs(
          query(collection(db, 'mesas'), where('codigo', '==', codigo))
        );
        codigoExiste = !mesasConCodigo.empty;
      }
      
      // Actualizar la mesa con el nuevo código
      await updateMesa(mesa.id, { codigo });
      console.log(`Mesa ${mesa.numero} actualizada con código: ${codigo}`);
    }
    
    console.log('Migración completada exitosamente');
  } catch (error) {
    console.error('Error en la migración de códigos:', error);
    throw error;
  }
};

// ==================== CREDENCIALES DE MESA ====================

export const getMesaCredenciales = async (): Promise<MesaCredencial[]> => {
  try {
    const querySnapshot = await getDocs(collection(db, 'mesaCredenciales'));
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as MesaCredencial[];
  } catch (error) {
    throw error;
  }
};

export const getMesaCredencialById = async (id: string): Promise<MesaCredencial | null> => {
  try {
    const docRef = doc(db, 'mesaCredenciales', id);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      return {
        id: docSnap.id,
        ...docSnap.data()
      } as MesaCredencial;
    } else {
      return null;
    }
  } catch (error) {
    throw error;
  }
};

export const getMesaCredencialByMesaId = async (mesaId: string): Promise<MesaCredencial | null> => {
  try {
    const q = query(collection(db, 'mesaCredenciales'), where('mesaId', '==', mesaId));
    const querySnapshot = await getDocs(q);
    
    if (querySnapshot.empty) {
      return null;
    }
    
    const doc = querySnapshot.docs[0];
    return {
      id: doc.id,
      ...doc.data()
    } as MesaCredencial;
  } catch (error) {
    throw error;
  }
};

export const getMesaCredencialByCodigo = async (codigoUnico: string): Promise<MesaCredencial | null> => {
  try {
    const q = query(collection(db, 'mesaCredenciales'), where('codigoUnico', '==', codigoUnico));
    const querySnapshot = await getDocs(q);
    
    if (querySnapshot.empty) {
      return null;
    }
    
    const doc = querySnapshot.docs[0];
    return {
      id: doc.id,
      ...doc.data()
    } as MesaCredencial;
  } catch (error) {
    throw error;
  }
};

export const createMesaCredencial = async (credencial: Omit<MesaCredencial, 'id'>): Promise<string> => {
  try {
    const docRef = await addDoc(collection(db, 'mesaCredenciales'), credencial);
    return docRef.id;
  } catch (error) {
    throw error;
  }
};

export const updateMesaCredencial = async (id: string, credencial: Partial<MesaCredencial>): Promise<void> => {
  try {
    const docRef = doc(db, 'mesaCredenciales', id);
    await updateDoc(docRef, credencial);
  } catch (error) {
    throw error;
  }
};

export const deleteMesaCredencial = async (id: string): Promise<void> => {
  try {
    await deleteDoc(doc(db, 'mesaCredenciales', id));
  } catch (error) {
    throw error;
  }
};

export const validarCredencialMesa = async (codigoUnico: string, credencial: string): Promise<boolean> => {
  try {
    const mesaCredencial = await getMesaCredencialByCodigo(codigoUnico);
    if (!mesaCredencial) {
      return false;
    }
    
    return mesaCredencial.credencial === credencial && mesaCredencial.activa;
  } catch (error) {
    throw error;
  }
};

// ==================== FUNCIÓN DE MIGRACIÓN DE CREDENCIALES ====================

export const migrarCredencialesMesas = async (): Promise<{ success: boolean; message: string; credenciales?: any[] }> => {
  try {
    console.log('🚀 Iniciando migración de credenciales de mesas...');

    // 1. Obtener todas las mesas existentes
    console.log('📋 Obteniendo mesas existentes...');
    const mesasSnapshot = await getDocs(collection(db, 'mesas'));
    const mesas: any[] = [];
    
    mesasSnapshot.forEach(doc => {
      mesas.push({
        id: doc.id,
        ...doc.data()
      });
    });

    console.log(`✅ Se encontraron ${mesas.length} mesas`);

    if (mesas.length === 0) {
      return { success: false, message: 'No hay mesas para migrar' };
    }

    // 2. Crear credenciales únicas para cada mesa
    console.log('🔐 Generando credenciales únicas...');
    const batch = writeBatch(db);
    const credencialesGeneradas: any[] = [];

    for (const mesa of mesas) {
      // Generar código único (4 dígitos)
      let codigoUnico: string;
      let codigoExiste = true;
      
      do {
        codigoUnico = Math.floor(1000 + Math.random() * 9000).toString();
        const q = query(collection(db, 'mesaCredenciales'), where('codigoUnico', '==', codigoUnico));
        const snapshot = await getDocs(q);
        codigoExiste = !snapshot.empty;
      } while (codigoExiste);

      // Generar credencial (8 caracteres alfanuméricos)
      let credencial: string;
      let credencialExiste = true;
      
      do {
        const caracteres = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        credencial = '';
        for (let i = 0; i < 8; i++) {
          credencial += caracteres.charAt(Math.floor(Math.random() * caracteres.length));
        }
        const q = query(collection(db, 'mesaCredenciales'), where('credencial', '==', credencial));
        const snapshot = await getDocs(q);
        credencialExiste = !snapshot.empty;
      } while (credencialExiste);

      const mesaCredencial = {
        id: `credencial_${mesa.id}`,
        mesaId: mesa.id,
        numeroMesa: mesa.numero,
        codigoUnico,
        credencial,
        fechaCreacion: new Date(),
        activa: true,
        ubicacion: mesa.ubicacion || `Mesa ${mesa.numero}`
      };

      credencialesGeneradas.push(mesaCredencial);

      // Agregar al batch
      const credencialRef = doc(collection(db, 'mesaCredenciales'), mesaCredencial.id);
      batch.set(credencialRef, {
        ...mesaCredencial,
        fechaCreacion: new Date()
      });

      console.log(`✅ Mesa ${mesa.numero}: Código ${codigoUnico}, Credencial ${credencial}`);
    }

    // 3. Actualizar las mesas con sus códigos únicos
    console.log('🔄 Actualizando mesas con códigos únicos...');
    for (const mesa of mesas) {
      const credencial = credencialesGeneradas.find(c => c.mesaId === mesa.id);
      if (credencial) {
        const mesaRef = doc(db, 'mesas', mesa.id);
        batch.update(mesaRef, {
          codigo: credencial.codigoUnico,
          activa: true,
          ubicacion: credencial.ubicacion
        });
      }
    }

    // 4. Ejecutar el batch
    console.log('💾 Guardando cambios en la base de datos...');
    await batch.commit();

    console.log('✅ Migración completada exitosamente!');
    
    return { 
      success: true, 
      message: `Migración completada. ${mesas.length} mesas procesadas.`,
      credenciales: credencialesGeneradas
    };

  } catch (error) {
    console.error('❌ Error durante la migración:', error);
    return { success: false, message: `Error durante la migración: ${error}` };
  }
};

// ==================== FUNCIÓN PARA ELIMINAR CREDENCIALES ====================

export const eliminarCredencialesMesas = async (): Promise<{ success: boolean; message: string }> => {
  try {
    console.log('🧹 Iniciando eliminación de credenciales de mesas...');
    
    // Eliminar todas las credenciales de la colección mesaCredenciales
    const credencialesSnapshot = await getDocs(collection(db, 'mesaCredenciales'));
    const batch = writeBatch(db);
    
    credencialesSnapshot.docs.forEach((doc) => {
      batch.delete(doc.ref);
    });
    
    await batch.commit();
    console.log(`✅ Eliminadas ${credencialesSnapshot.size} credenciales de mesas`);
    
    // Limpiar campos de credenciales de la colección mesas
    const mesasSnapshot = await getDocs(collection(db, 'mesas'));
    const mesasBatch = writeBatch(db);
    
    mesasSnapshot.docs.forEach((doc) => {
      const mesaData = doc.data();
      if (mesaData.credencialId || mesaData.codigoUnico || mesaData.codigo) {
        // Eliminar solo los campos de credenciales, mantener el resto
        const { credencialId, codigoUnico, codigo, ...mesaDataClean } = mesaData;
        mesasBatch.update(doc.ref, mesaDataClean);
      }
    });
    
    await mesasBatch.commit();
    console.log(`✅ Limpiados campos de credenciales de ${mesasSnapshot.size} mesas`);
    
    console.log('🎉 Limpieza completada exitosamente');
    
    return {
      success: true,
      message: `Limpieza completada exitosamente. ${credencialesSnapshot.size} credenciales eliminadas y ${mesasSnapshot.size} mesas actualizadas.`
    };
    
  } catch (error) {
    console.error('❌ Error durante la limpieza:', error);
    return {
      success: false,
      message: `Error durante la limpieza: ${error instanceof Error ? error.message : 'Error desconocido'}`
    };
  }
};

export const regenerarCredencialesMesas = async (): Promise<{ success: boolean; message: string; credenciales?: any[] }> => {
  try {
    console.log('🔄 Iniciando regeneración de credenciales de mesas...');
    
    // 1. Eliminar credenciales existentes
    await eliminarCredencialesMesas();
    
    // 2. Obtener todas las mesas existentes
    console.log('📋 Obteniendo mesas existentes...');
    const mesasSnapshot = await getDocs(collection(db, 'mesas'));
    const mesas: any[] = [];
    
    mesasSnapshot.forEach(doc => {
      mesas.push({
        id: doc.id,
        ...doc.data()
      });
    });

    console.log(`✅ Se encontraron ${mesas.length} mesas`);

    if (mesas.length === 0) {
      return { success: false, message: 'No hay mesas para migrar' };
    }

    // 3. Crear credenciales únicas para cada mesa (4 dígitos)
    console.log('🔐 Generando credenciales únicas de 4 dígitos...');
    const batch = writeBatch(db);
    const credencialesGeneradas: any[] = [];

    for (const mesa of mesas) {
      // Generar código único (4 dígitos)
      let codigoUnico: string;
      let codigoExiste = true;
      
      do {
        codigoUnico = Math.floor(1000 + Math.random() * 9000).toString();
        const q = query(collection(db, 'mesaCredenciales'), where('codigoUnico', '==', codigoUnico));
        const snapshot = await getDocs(q);
        codigoExiste = !snapshot.empty;
      } while (codigoExiste);

      // Generar credencial (8 caracteres alfanuméricos)
      let credencial: string;
      let credencialExiste = true;
      
      do {
        const caracteres = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        credencial = '';
        for (let i = 0; i < 8; i++) {
          credencial += caracteres.charAt(Math.floor(Math.random() * caracteres.length));
        }
        const q = query(collection(db, 'mesaCredenciales'), where('credencial', '==', credencial));
        const snapshot = await getDocs(q);
        credencialExiste = !snapshot.empty;
      } while (credencialExiste);

      const mesaCredencial = {
        id: `credencial_${mesa.id}`,
        mesaId: mesa.id,
        numeroMesa: mesa.numero,
        codigoUnico,
        credencial,
        fechaCreacion: new Date(),
        activa: true,
        ubicacion: mesa.ubicacion || `Mesa ${mesa.numero}`
      };

      credencialesGeneradas.push(mesaCredencial);

      // Agregar al batch
      const credencialRef = doc(collection(db, 'mesaCredenciales'), mesaCredencial.id);
      batch.set(credencialRef, {
        ...mesaCredencial,
        fechaCreacion: new Date()
      });

      console.log(`✅ Mesa ${mesa.numero}: Código ${codigoUnico}, Credencial ${credencial}`);
    }

    // 4. Actualizar las mesas con sus códigos únicos
    console.log('🔄 Actualizando mesas con códigos únicos...');
    for (const mesa of mesas) {
      const credencial = credencialesGeneradas.find(c => c.mesaId === mesa.id);
      if (credencial) {
        const mesaRef = doc(db, 'mesas', mesa.id);
        batch.update(mesaRef, {
          codigo: credencial.codigoUnico,
          activa: true,
          ubicacion: credencial.ubicacion
        });
      }
    }

    // 5. Ejecutar el batch
    console.log('💾 Guardando cambios en la base de datos...');
    await batch.commit();

    console.log('✅ Regeneración completada exitosamente!');
    
    return { 
      success: true, 
      message: `Regeneración completada. ${mesas.length} mesas procesadas con códigos de 4 dígitos.`,
      credenciales: credencialesGeneradas
    };

  } catch (error) {
    console.error('❌ Error durante la regeneración:', error);
    return { 
      success: false, 
      message: `Error durante la regeneración: ${error instanceof Error ? error.message : 'Error desconocido'}` 
    };
  }
}; 