import 'dotenv/config';
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, doc, getDocs, updateDoc, writeBatch, query, where, deleteDoc } from 'firebase/firestore';

// Configuración de Firebase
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

interface MesaCredencial {
  id: string;
  mesaId: string;
  numeroMesa: number;
  codigoUnico: string;
  credencial: string;
  fechaCreacion: Date;
  activa: boolean;
  ubicacion?: string;
}

interface Mesa {
  id: string;
  numero: number;
  estado: 'disponible' | 'ocupada';
  capacidad?: number;
  codigo?: string;
  sesionActiva?: string | null;
  ultimaActividad?: Date | null;
  activa: boolean;
  ubicacion?: string;
}

// Función para generar un código único de 4 dígitos
function generarCodigoUnico(): string {
  return Math.floor(1000 + Math.random() * 9000).toString();
}

// Función para generar una credencial alfanumérica de 8 caracteres
function generarCredencial(): string {
  const caracteres = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let resultado = '';
  for (let i = 0; i < 8; i++) {
    resultado += caracteres.charAt(Math.floor(Math.random() * caracteres.length));
  }
  return resultado;
}

// Función para verificar si un código ya existe
async function codigoExiste(codigo: string): Promise<boolean> {
  const q = query(collection(db, 'mesaCredenciales'), where('codigoUnico', '==', codigo));
  const snapshot = await getDocs(q);
  return !snapshot.empty;
}

// Función para verificar si una credencial ya existe
async function credencialExiste(credencial: string): Promise<boolean> {
  const q = query(collection(db, 'mesaCredenciales'), where('credencial', '==', credencial));
  const snapshot = await getDocs(q);
  return !snapshot.empty;
}

// Función para eliminar credenciales existentes
async function eliminarCredencialesExistentes() {
  console.log('🧹 Eliminando credenciales existentes...');
  
  // Eliminar todas las credenciales de la colección mesaCredenciales
  const credencialesSnapshot = await getDocs(collection(db, 'mesaCredenciales'));
  const batch = writeBatch(db);
  
  credencialesSnapshot.docs.forEach((doc) => {
    batch.delete(doc.ref);
  });
  
  await batch.commit();
  console.log(`✅ Eliminadas ${credencialesSnapshot.size} credenciales existentes`);
  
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
}

// Función principal de regeneración
export async function regenerarCredencialesMesas() {
  console.log('🔄 Iniciando regeneración de credenciales de mesas...');

  try {
    // 1. Eliminar credenciales existentes
    await eliminarCredencialesExistentes();

    // 2. Obtener todas las mesas existentes
    console.log('📋 Obteniendo mesas existentes...');
    const mesasSnapshot = await getDocs(collection(db, 'mesas'));
    const mesas: Mesa[] = [];
    
    mesasSnapshot.forEach(doc => {
      mesas.push({
        id: doc.id,
        ...doc.data()
      } as Mesa);
    });

    console.log(`✅ Se encontraron ${mesas.length} mesas`);

    if (mesas.length === 0) {
      console.log('⚠️ No hay mesas para migrar');
      return;
    }

    // 3. Crear credenciales únicas para cada mesa (4 dígitos)
    console.log('🔐 Generando credenciales únicas de 4 dígitos...');
    const batch = writeBatch(db);
    const credencialesGeneradas: MesaCredencial[] = [];

    for (const mesa of mesas) {
      // Generar código único (4 dígitos)
      let codigoUnico: string;
      do {
        codigoUnico = generarCodigoUnico();
      } while (await codigoExiste(codigoUnico));

      // Generar credencial (8 caracteres alfanuméricos)
      let credencial: string;
      do {
        credencial = generarCredencial();
      } while (await credencialExiste(credencial));

      const mesaCredencial: MesaCredencial = {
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
    console.log('\n📊 Resumen de la regeneración:');
    console.log(`   - Mesas procesadas: ${mesas.length}`);
    console.log(`   - Credenciales generadas: ${credencialesGeneradas.length}`);
    console.log(`   - Formato: Códigos de 4 dígitos`);
    
    console.log('\n🔑 Credenciales generadas:');
    credencialesGeneradas.forEach(credencial => {
      console.log(`   Mesa ${credencial.numeroMesa}: ${credencial.codigoUnico} | ${credencial.credencial}`);
    });

    console.log('\n📝 Instrucciones para imprimir credenciales:');
    console.log('   1. Cada mesa debe tener una credencial física pegada');
    console.log('   2. La credencial debe mostrar:');
    console.log('      - Número de mesa');
    console.log('      - Código único (4 dígitos)');
    console.log('      - Credencial (8 caracteres)');
    console.log('   3. Los clientes usarán el código único para acceder');

  } catch (error) {
    console.error('❌ Error durante la regeneración:', error);
    throw error;
  }
}

// Ejecutar la regeneración
regenerarCredencialesMesas()
  .then(() => {
    console.log('✅ Script de regeneración completado');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Error en el script:', error);
    process.exit(1);
  }); 