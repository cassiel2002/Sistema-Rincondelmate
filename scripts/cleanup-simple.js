// Script simple para limpiar mesas duplicadas
// Ejecutar con: node scripts/cleanup-simple.js

import { initializeApp } from 'firebase/app';
import { getFirestore, collection, doc, getDocs, deleteDoc } from 'firebase/firestore';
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
    process.exit(1);
  }
}

// Cargar variables de entorno
const envVars = loadEnvFile();

// Configuración de Firebase
const firebaseConfig = {
  apiKey: envVars.VITE_FIREBASE_API_KEY,
  authDomain: envVars.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: envVars.VITE_FIREBASE_PROJECT_ID,
  storageBucket: envVars.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: envVars.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: envVars.VITE_FIREBASE_APP_ID
};

// Inicializar Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function limpiarMesasDuplicadas() {
  try {
    console.log('🧹 Iniciando limpieza de mesas duplicadas...');
    
    // Obtener todas las mesas
    const snapshot = await getDocs(collection(db, 'mesas'));
    const mesas = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    
    console.log(`📋 Total de mesas encontradas: ${mesas.length}`);
    
    // Mostrar todas las mesas
    mesas.forEach(mesa => {
      console.log(`  - ID: ${mesa.id}, Número: ${mesa.numeroMesa || 'N/A'}`);
    });
    
    // Agrupar por numeroMesa
    const mesasPorNumero = {};
    
    mesas.forEach(mesa => {
      const numero = mesa.numeroMesa;
      if (numero !== undefined) {
        if (!mesasPorNumero[numero]) {
          mesasPorNumero[numero] = [];
        }
        mesasPorNumero[numero].push(mesa);
      }
    });
    
    // Encontrar duplicados
    let totalEliminadas = 0;
    
    Object.entries(mesasPorNumero).forEach(([numero, mesasDelNumero]) => {
      if (mesasDelNumero.length > 1) {
        console.log(`🔍 Número ${numero}: ${mesasDelNumero.length} mesas encontradas`);
        
        // Mantener la primera, eliminar las demás
        const mesasAEliminar = mesasDelNumero.slice(1);
        
        mesasAEliminar.forEach(async (mesa) => {
          console.log(`🗑️ Eliminando mesa ${mesa.id} (número ${mesa.numeroMesa})`);
          await deleteDoc(doc(db, 'mesas', mesa.id));
          totalEliminadas++;
        });
      }
    });
    
    if (totalEliminadas === 0) {
      console.log('✅ No se encontraron mesas duplicadas para limpiar');
    } else {
      console.log(`🎉 Se limpiaron ${totalEliminadas} mesas duplicadas exitosamente`);
    }
    
  } catch (error) {
    console.error('❌ Error durante la limpieza:', error);
  }
}

// Ejecutar
limpiarMesasDuplicadas();
