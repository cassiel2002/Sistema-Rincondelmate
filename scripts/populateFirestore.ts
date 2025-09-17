import 'dotenv/config'; // Importa y configura dotenv
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, doc, writeBatch, Timestamp } from 'firebase/firestore';

// =========================================================================
//  ⚠️ IMPORTANTE: CONFIGURACIÓN DE FIREBASE ⚠️
//  Asegúrate de que tus variables de entorno estén definidas en el archivo .env
//  en la raíz de tu proyecto (ej. VITE_FIREBASE_API_KEY=tu_clave_aqui).
// =========================================================================
const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY as string, 
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN as string, 
  projectId: process.env.VITE_FIREBASE_PROJECT_ID as string, 
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET as string, 
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID as string, 
  appId: process.env.VITE_FIREBASE_APP_ID as string, 
};

// Inicializa Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

interface MesaData {
  numero: number;
  estado: 'disponible' | 'ocupada';
  capacidad?: number;
}

interface CategoriaData {
  nombre: string;
  descripcion?: string;
  orden: number;
}

interface ProductoData {
  nombre: string;
  descripcion: string;
  precio: number;
  imagen: string;
  categoriaId: string;
  activo: boolean;
  stock?: number;
}

interface ItemPedidoData {
  productoId: string;
  nombre: string;
  precio: number;
  cantidad: number;
  subtotal: number;
}

interface PedidoData {
  mesaId: string;
  numeroMesa: number;
  total: number;
  metodoPago: 'efectivo' | 'transferencia' | 'mercadopago';
  estado: 'pendiente' | 'preparando' | 'listo' | 'entregado' | 'cancelado';
  fechaCreacion: Date; // Usamos Date aquí y convertimos a Timestamp al subir
  fechaActualizacion?: Date;
  observaciones?: string;
  itemsCount?: number;
  items: ItemPedidoData[]; // Temporal para la carga
  id?: string;
}

interface VentaData {
  pedidoId: string;
  adminId: string;
  adminNombre: string;
  mesaId: string;
  numeroMesa: number;
  total: number;
  metodoPago: string;
  fecha: Date; // Usamos Date aquí y convertimos a Timestamp al subir
  mes: string;
  año: number;
  itemsCount?: number;
  items: ItemPedidoData[]; // Temporal para la carga
}

interface UsuarioData {
  email: string;
  nombre: string;
  rol: 'admin' | 'cliente';
  activo: boolean;
}

export async function cargarDatosIniciales() {
  console.log("Iniciando carga de datos iniciales en Firestore...");

  try {
    const batch = writeBatch(db);

    // --- 1. Colección: categorias ---
    console.log("Cargando categorías...");
    const categoriasData: CategoriaData[] = [
      { nombre: 'Infusiones', descripcion: 'Tés y otras infusiones calientes', orden: 10 },
      { nombre: 'Comidas Saladas', descripcion: 'Opciones para el almuerzo o cena', orden: 20 },
      { nombre: 'Masas Dulces', descripcion: 'Pastelería y dulces', orden: 30 },
      { nombre: 'Meriendas', descripcion: 'Opciones ligeras para la tarde', orden: 40 },
      { nombre: 'Bebidas', descripcion: 'Bebidas frías y jugos naturales', orden: 50 },
    ];
    const categoriasRefs: { [key: string]: string } = {};
    for (const data of categoriasData) {
      const docRef = doc(collection(db, 'categorias'));
      batch.set(docRef, data);
      categoriasRefs[data.nombre] = docRef.id;
    }

    // --- 2. Colección: mesas ---
    console.log("Cargando mesas...");
    const mesasData: MesaData[] = [
      { numero: 1, estado: 'disponible', capacidad: 4 },
      { numero: 2, estado: 'ocupada', capacidad: 2 },
      { numero: 3, estado: 'disponible', capacidad: 6 },
      { numero: 4, estado: 'disponible', capacidad: 3 },
    ];
    const mesasRefs: { [key: string]: string } = {}; // Para guardar IDs de mesas
    for (const data of mesasData) {
      const docRef = doc(collection(db, 'mesas'));
      batch.set(docRef, data);
      mesasRefs[`Mesa ${data.numero}`] = docRef.id;
    }

    // --- 3. Colección: productos ---
    console.log("Cargando productos...");
    const productosData: ProductoData[] = [
      {
        nombre: 'Espresso', descripcion: 'Café fuerte y concentrado', precio: 2.50, imagen: 'https://example.com/espresso.jpg',
        categoriaId: categoriasRefs['Infusiones'], activo: true, stock: 150
      },
      {
        nombre: 'Latte', descripcion: 'Café con leche vaporizada y espuma', precio: 3.80, imagen: 'https://example.com/latte.jpg',
        categoriaId: categoriasRefs['Infusiones'], activo: true, stock: 120
      },
      {
        nombre: 'Té Verde', descripcion: 'Té ligero y aromático', precio: 3.00, imagen: 'https://example.com/teverde.jpg',
        categoriaId: categoriasRefs['Infusiones'], activo: true, stock: 90
      },
      {
        nombre: 'Sándwich de Jamón y Queso', descripcion: 'Clásico sándwich tostado', precio: 4.50, imagen: 'https://example.com/sandwich.jpg',
        categoriaId: categoriasRefs['Comidas Saladas'], activo: true, stock: 70
      },
      {
        nombre: 'Medialuna', descripcion: 'Clásica medialuna de manteca', precio: 2.20, imagen: 'https://example.com/medialuna.jpg',
        categoriaId: categoriasRefs['Masas Dulces'], activo: true, stock: 70
      },
      {
        nombre: 'Yogur con Granola', descripcion: 'Yogur natural con granola y frutas', precio: 4.00, imagen: 'https://example.com/yogur.jpg',
        categoriaId: categoriasRefs['Meriendas'], activo: true, stock: 50
      },
      {
        nombre: 'Jugo de Naranja', descripcion: 'Jugo natural recién exprimido', precio: 3.50, imagen: 'https://example.com/jugonaranja.jpg',
        categoriaId: categoriasRefs['Bebidas'], activo: true, stock: 100
      },
      {
        nombre: 'Agua Mineral', descripcion: 'Botella de agua sin gas', precio: 1.50, imagen: 'https://example.com/agua.jpg',
        categoriaId: categoriasRefs['Bebidas'], activo: true, stock: 200
      },
    ];
    const productosRefs: { [key: string]: string } = {};
    for (const data of productosData) {
      const docRef = doc(collection(db, 'productos'));
      batch.set(docRef, data);
      productosRefs[data.nombre] = docRef.id;
    }

    // --- 4. Colección: usuarios ---
    console.log("Cargando usuarios...");
    const usuariosData: UsuarioData[] = [
      { email: 'admin@rincondelmate.com', nombre: 'Super Admin', rol: 'admin', activo: true },
      { email: 'cliente@rincondelmate.com', nombre: 'Cliente Prueba', rol: 'cliente', activo: true },
    ];
    const usuariosRefs: { [key: string]: string } = {}; // Para guardar IDs de usuarios
    for (const data of usuariosData) {
      const docRef = doc(collection(db, 'usuarios'));
      batch.set(docRef, data);
      usuariosRefs[data.email] = docRef.id;
    }


    // --- 5. Colección: pedidos (con subcolección de items) ---
    console.log("Cargando pedidos...");
    const fechaActual = new Date();
    const pedidosData: PedidoData[] = [
      {
        mesaId: mesasRefs['Mesa 1'],
        numeroMesa: 1,
        total: 7.60,
        metodoPago: 'efectivo',
        estado: 'entregado',
        fechaCreacion: new Date(fechaActual.getTime() - 10 * 60 * 1000), // Hace 10 minutos
        observaciones: 'Poco azúcar',
        items: [
          { productoId: productosRefs['Espresso'], nombre: 'Espresso', precio: 2.50, cantidad: 2, subtotal: 5.00 },
          { productoId: productosRefs['Sándwich de Jamón y Queso'], nombre: 'Sándwich de Jamón y Queso', precio: 4.50, cantidad: 1, subtotal: 4.50 },
        ]
      },
      {
        mesaId: mesasRefs['Mesa 2'],
        numeroMesa: 2,
        total: 9.30,
        metodoPago: 'mercadopago',
        estado: 'pendiente',
        fechaCreacion: new Date(fechaActual.getTime() - 5 * 60 * 1000), // Hace 5 minutos
        items: [
          { productoId: productosRefs['Latte'], nombre: 'Latte', precio: 3.80, cantidad: 1, subtotal: 3.80 },
          { productoId: productosRefs['Yogur con Granola'], nombre: 'Yogur con Granola', precio: 4.00, cantidad: 1, subtotal: 4.00 },
        ]
      },
    ];

    for (let i = 0; i < pedidosData.length; i++) {
      const data = pedidosData[i];
      const pedidoDocRef = doc(collection(db, 'pedidos'));
      const pedidoId = pedidoDocRef.id;
      console.log(`Creando pedido con ID: ${pedidoId}`);
      
      batch.set(pedidoDocRef, {
        mesaId: data.mesaId,
        numeroMesa: data.numeroMesa,
        total: data.total,
        metodoPago: data.metodoPago,
        estado: data.estado,
        fechaCreacion: Timestamp.fromDate(data.fechaCreacion),
        fechaActualizacion: data.fechaActualizacion ? Timestamp.fromDate(data.fechaActualizacion) : Timestamp.now(),
        observaciones: data.observaciones || null,
        itemsCount: data.items.length,
      });

      // Add items to subcollection
      const itemsCollectionRef = collection(db, 'pedidos', pedidoId, 'items');
      console.log(`Creando subcolección para pedido ID: ${pedidoId}`);

      data.items.forEach(item => {
        const itemDocRef = doc(itemsCollectionRef);
        batch.set(itemDocRef, item);
      });

      // Store the generated pedidoId for use in ventasData
      pedidosData[i].id = pedidoId; // Add a temporary 'id' field to PedidoData
    }

    // --- 6. Colección: ventas (con subcolección de items) ---
    console.log("Cargando ventas...");
    const ventasData: VentaData[] = [
      {
        pedidoId: pedidosData[0].id!, // Use the generated pedidoId
        adminId: usuariosRefs['admin@rincondelmate.com'],
        adminNombre: 'Super Admin',
        mesaId: mesasRefs['Mesa 1'],
        numeroMesa: 1,
        total: 9.50,
        metodoPago: 'efectivo',
        fecha: new Date(fechaActual.getTime() - 8 * 60 * 1000),
        mes: 'junio',
        año: 2025,
        itemsCount: pedidosData[0].items.length,
        items: pedidosData[0].items
      },
      {
        pedidoId: pedidosData[1].id!, // Use the generated pedidoId
        adminId: usuariosRefs['admin@rincondelmate.com'],
        adminNombre: 'Super Admin',
        mesaId: mesasRefs['Mesa 2'],
        numeroMesa: 2,
        total: 7.80,
        metodoPago: 'mercadopago',
        fecha: new Date(fechaActual.getTime() - 3 * 60 * 1000),
        mes: 'junio',
        año: 2025,
        itemsCount: pedidosData[1].items.length,
        items: pedidosData[1].items
      },
    ];

    for (const data of ventasData) {
      // Create the main venta document
      const ventaDocRef = doc(collection(db, 'ventas'));
      const ventaId = ventaDocRef.id;
      console.log(`Creando venta con ID: ${ventaId}`);
      console.log(`Venta data before batch.set:`, data);

      batch.set(ventaDocRef, {
        pedidoId: data.pedidoId,
        adminId: data.adminId,
        adminNombre: data.adminNombre,
        mesaId: data.mesaId,
        numeroMesa: data.numeroMesa,
        total: data.total,
        metodoPago: data.metodoPago,
        fecha: Timestamp.fromDate(data.fecha),
        mes: data.mes,
        año: data.año,
        itemsCount: data.items.length,
      });

      // Add items to subcollection
      const itemsCollectionRef = collection(db, 'ventas', ventaId, 'items');
      console.log(`Creando subcolección para venta ID: ${ventaId}`);

      data.items.forEach(item => {
        const itemDocRef = doc(itemsCollectionRef);
        batch.set(itemDocRef, item);
      });
    }

    // Ejecutar todas las operaciones de batch
    await batch.commit();
    console.log("¡Datos iniciales cargados exitosamente en Firestore!");

  } catch (error) {
    console.error("Error al cargar datos iniciales:", error);
    process.exit(1); // Salir con código de error si falla
  }
}

// Para ejecutar el script directamente:
// Puedes comentar esta línea si prefieres importar y llamar la función manualmente.
cargarDatosIniciales(); 