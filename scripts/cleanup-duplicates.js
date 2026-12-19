// Script para limpiar mesas duplicadas existentes
// Ejecutar con: node scripts/cleanup-duplicates.js

import { initializeApp } from 'firebase/app';
import { getFirestore, collection, doc, getDocs, deleteDoc } from 'firebase/firestore';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { readFileSync } from 'fs';

// Obtener la ruta del directorio actual
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(import.meta.url);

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

async function limpiarMesasDuplicadas() {
  try {
    console.log('🧹 Iniciando limpieza de mesas duplicadas...');
    
    // Obtener todas las mesas
    const snapshot = await getDocs(mesasCollection);
    const mesas = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    
    console.log(`📋 Total de mesas encontradas: ${mesas.length}`);
    
    // Agrupar mesas por número
    const mesasPorNumero = new Map();
    
    mesas.forEach(mesa => {
      // Extraer número de mesa del ID o usar numeroMesa si existe
      let numero;
      if (mesa.numeroMesa) {
        numero = mesa.numeroMesa;
      } else {
        // Fallback: extraer del ID
        const match = mesa.id.match(/mesa-(\d+)/);
        numero = match ? parseInt(match[1]) : null;
      }
      
      if (numero !== null) {
        if (!mesasPorNumero.has(numero)) {
          mesasPorNumero.set(numero, []);
        }
        mesasPorNumero.get(numero).push(mesa);
      }
    });
    
    // Encontrar duplicados
    const mesasAEliminar = [];
    
    mesasPorNumero.forEach((mesasDelNumero, numero) => {
      if (mesasDelNumero.length > 1) {
        console.log(`🔍 Número ${numero}: ${mesasDelNumero.length} mesas encontradas`);
        
        // Mantener la primera mesa, eliminar las demás
        const mesasDuplicadas = mesasDelNumero.slice(1);
        mesasAEliminar.push(...mesasDuplicadas);
        
        console.log(`🗑️ Eliminando ${mesasDuplicadas.length} mesas duplicadas del número ${numero}`);
      }
    });
    
    if (mesasAEliminar.length === 0) {
      console.log('✅ No se encontraron mesas duplicadas para limpiar');
      return;
    }
    
    // Eliminar las mesas duplicadas
    for (const mesa of mesasAEliminar) {
      await deleteDoc(doc(db, 'mesas', mesa.id));
      console.log(`✅ Mesa duplicada ${mesa.id} eliminada`);
    }
    
    console.log(`🎉 Se limpiaron ${mesasAEliminar.length} mesas duplicadas exitosamente`);
    
  } catch (error) {
    console.error('❌ Error durante la limpieza:', error);
    console.error('💡 Verifica que:');
    console.error('   1. Firebase esté configurado correctamente');
    console.error('   2. Las credenciales sean válidas');
    console.error('   3. La base de datos esté habilitada');
  }
}

// Ejecutar la función principal
limpiarMesasDuplicadas();
