// Script para inicializar la base de datos de Firebase
// Ejecutar con: node scripts/init-db.js

import { initializeApp } from 'firebase/app';
import { getFirestore, collection, doc, setDoc, getDocs, addDoc, Timestamp } from 'firebase/firestore';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { readFileSync } from 'fs';

// Obtener la ruta del directorio actual
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Función para leer variables de entorno del archivo .env
function loadEnvFile() {
  try {
    const envPath = join(__dirname, '..', '.env');
    const envContent = readFileSync(envPath, 'utf8');
    const envVars = {};
    
    envContent.split('\n').forEach(line => {
      const trimmedLine = line.trim();
      if (trimmedLine && !trimmedLine.startsWith('#')) {
        const [key, ...valueParts] = trimmedLine.split('=');
        if (key && valueParts.length > 0) {
          envVars[key] = valueParts.join('=').replace(/^["']|["']$/g, '');
        }
      }
    });
    
    return envVars;
  } catch (error) {
    console.error('❌ Error: No se pudo leer el archivo .env');
    console.error('💡 Asegúrate de que el archivo .env esté en la raíz del proyecto');
    process.exit(1);
  }
}

// Cargar variables de entorno
const envVars = loadEnvFile();

// Construir configuración de Firebase desde variables de entorno
const firebaseConfig = {
  apiKey: envVars.VITE_FIREBASE_API_KEY,
  authDomain: envVars.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: envVars.VITE_FIREBASE_PROJECT_ID,
  storageBucket: envVars.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: envVars.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: envVars.VITE_FIREBASE_APP_ID
};

// Verificar que la configuración esté completa
const missingKeys = Object.entries(firebaseConfig)
  .filter(([key, value]) => !value)
  .map(([key]) => key);

if (missingKeys.length > 0) {
  console.error('❌ Error: Faltan las siguientes variables de entorno:');
  missingKeys.forEach(key => {
    console.error(`   - ${key}`);
  });
  console.error('💡 Verifica que tu archivo .env contenga todas las credenciales de Firebase');
  console.error('💡 Las variables deben empezar con VITE_FIREBASE_');
  process.exit(1);
}

console.log('✅ Configuración de Firebase cargada desde .env');
console.log(`📋 Proyecto: ${firebaseConfig.projectId}`);
console.log(`🌐 Dominio: ${firebaseConfig.authDomain}`);

// Inicializar Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Referencias a las colecciones
const mesasCollection = collection(db, 'mesas');
const productosCollection = collection(db, 'productos');
const ventasCollection = collection(db, 'ventas');
const pedidosParaLlevarCollection = collection(db, 'pedidos_para_llevar');

// Datos de ejemplo para inicializar - Mesas
const mesasEjemplo = Array.from({ length: 12 }, (_, i) => ({
  id: `mesa-${i + 1}`,
  numeroMesa: i + 1,
  estado: 'libre',
  pedido: [],
  total: 0,
  metodoPago: null,
  hora: null
}));

// Datos de ejemplo para inicializar - Productos típicos de un restaurante con categorías
const productosEjemplo = [
  {
    nombre: 'Café Americano',
    precio: 2.50,
    stock: 100,
    categoria: 'Bebidas'
  },
  {
    nombre: 'Cappuccino',
    precio: 3.00,
    stock: 80,
    categoria: 'Bebidas'
  },
  {
    nombre: 'Té Verde',
    precio: 2.00,
    stock: 60,
    categoria: 'Infusiones'
  },
  {
    nombre: 'Mate Cocido',
    precio: 1.50,
    stock: 120,
    categoria: 'Infusiones'
  },
  {
    nombre: 'Torta de Chocolate',
    precio: 4.50,
    stock: 20,
    categoria: 'Masas dulces'
  },
  {
    nombre: 'Medialunas',
    precio: 1.80,
    stock: 50,
    categoria: 'Masas dulces'
  },
  {
    nombre: 'Empanadas de Carne',
    precio: 2.20,
    stock: 40,
    categoria: 'Comidas saladas'
  },
  {
    nombre: 'Sandwich de Jamón y Queso',
    precio: 3.50,
    stock: 30,
    categoria: 'Comidas saladas'
  },
  {
    nombre: 'Alfajor',
    precio: 1.20,
    stock: 100,
    categoria: 'Meriendas'
  },
  {
    nombre: 'Galletas',
    precio: 0.80,
    stock: 150,
    categoria: 'Meriendas'
  },
  {
    nombre: 'Agua Mineral',
    precio: 1.00,
    stock: 200,
    categoria: 'Bebidas'
  },
  {
    nombre: 'Jugo de Naranja',
    precio: 2.80,
    stock: 45,
    categoria: 'Bebidas'
  }
];

async function inicializarBaseDeDatos() {
  try {
    console.log('🚀 Iniciando inicialización de la base de datos...');
    
    // Siempre recrear las mesas para asegurar IDs correctos
    console.log('📋 Creando mesas iniciales...');
    for (const mesa of mesasEjemplo) {
      // Usar setDoc con ID personalizado en lugar de addDoc
      await setDoc(doc(db, 'mesas', mesa.id), {
        numeroMesa: mesa.numeroMesa,
        estado: mesa.estado,
        pedido: mesa.pedido,
        total: mesa.total,
        metodoPago: mesa.metodoPago,
        hora: mesa.hora
      });
      console.log(`✅ Mesa ${mesa.id} creada`);
    }
    console.log(`🎯 ${mesasEjemplo.length} mesas creadas exitosamente`);

    // Verificar si ya existen productos
    const productosExistentes = await getDocs(productosCollection);
    if (productosExistentes.empty) {
      console.log('📦 Creando productos iniciales...');
      for (const producto of productosEjemplo) {
        await addDoc(productosCollection, producto);
        console.log(`✅ Producto "${producto.nombre}" creado`);
      }
      console.log(`🎯 ${productosEjemplo.length} productos creados exitosamente`);
      
      // Mostrar resumen por categoría
      const resumenCategorias = productosEjemplo.reduce((acc, producto) => {
        acc[producto.categoria] = (acc[producto.categoria] || 0) + 1;
        return acc;
      }, {});
      
      console.log('📊 Resumen por categorías:');
      Object.entries(resumenCategorias).forEach(([categoria, cantidad]) => {
        console.log(`   ${categoria}: ${cantidad} productos`);
      });
    } else {
      console.log('📦 Los productos ya existen, saltando creación...');
    }

    console.log('🎉 Inicialización completada exitosamente!');
    console.log('💡 La aplicación ahora puede funcionar correctamente');
    
  } catch (error) {
    console.error('❌ Error durante la inicialización:', error);
    console.error('💡 Verifica que:');
    console.error('   1. Firebase esté configurado correctamente');
    console.error('   2. Las credenciales sean válidas');
    console.error('   3. La base de datos esté habilitada');
  }
}

// Ejecutar la función principal
inicializarBaseDeDatos();
