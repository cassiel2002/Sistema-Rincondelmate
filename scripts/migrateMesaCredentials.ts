import 'dotenv/config';
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, doc, getDocs, updateDoc, writeBatch, query, where } from 'firebase/firestore';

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

// Función principal de migración
export async function migrarCredencialesMesas() {
  console.log('🚀 Iniciando migración de credenciales de mesas...');

  try {
    // 1. Obtener todas las mesas existentes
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

    // 2. Crear credenciales únicas para cada mesa
    console.log('🔐 Generando credenciales únicas...');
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
    console.log('\n📊 Resumen de la migración:');
    console.log(`   - Mesas procesadas: ${mesas.length}`);
    console.log(`   - Credenciales generadas: ${credencialesGeneradas.length}`);
    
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
    console.error('❌ Error durante la migración:', error);
    throw error;
  }
}

// Función para verificar el estado de las credenciales
export async function verificarCredenciales() {
  console.log('🔍 Verificando estado de credenciales...');

  try {
    const credencialesSnapshot = await getDocs(collection(db, 'mesaCredenciales'));
    const mesasSnapshot = await getDocs(collection(db, 'mesas'));

    console.log(`📊 Credenciales en BD: ${credencialesSnapshot.size}`);
    console.log(`📊 Mesas en BD: ${mesasSnapshot.size}`);

    if (credencialesSnapshot.size === 0) {
      console.log('⚠️ No hay credenciales generadas. Ejecuta la migración primero.');
      return;
    }

    console.log('\n🔑 Credenciales existentes:');
    credencialesSnapshot.forEach(doc => {
      const data = doc.data();
      console.log(`   Mesa ${data.numeroMesa}: ${data.codigoUnico} | ${data.credencial}`);
    });

  } catch (error) {
    console.error('❌ Error al verificar credenciales:', error);
  }
}

// Ejecutar migración si se llama directamente
if (require.main === module) {
  const comando = process.argv[2];
  
  if (comando === 'verificar') {
    verificarCredenciales().then(() => {
      console.log('✅ Verificación completada');
      process.exit(0);
    }).catch((error) => {
      console.error('❌ Error en verificación:', error);
      process.exit(1);
    });
  } else {
    migrarCredencialesMesas().then(() => {
      console.log('✅ Migración completada');
      process.exit(0);
    }).catch((error) => {
      console.error('❌ Error en migración:', error);
      process.exit(1);
    });
  }
} 