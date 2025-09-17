import admin from 'firebase-admin';
import * as path from 'path';
import * as dotenv from 'dotenv';
import { fileURLToPath } from 'url'; // Necesario para __filename y __dirname
import { createRequire } from 'node:module'; // Necesario para require()

// Definir __filename y __dirname para el contexto ES Module
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ✅ Cargar .env desde la raíz del proyecto (relativo a server/src/services/)
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

// 🧪 Mostrar valor cargado
console.log('FIREBASE_SERVICE_ACCOUNT_PATH:', process.env.FIREBASE_SERVICE_ACCOUNT_PATH);

import { Producto } from '../../../src/types/index.js'; // Mantener la importación de Producto
import { QueryDocumentSnapshot } from 'firebase-admin/firestore'; // Asegurar esta importación para tipado

const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH;
const serviceAccountKey = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;

// Lógica de inicialización de Firebase Admin SDK
if (!serviceAccountPath && !serviceAccountKey) {
  throw new Error('Firebase Admin SDK no inicializado: falta FIREBASE_SERVICE_ACCOUNT_PATH o FIREBASE_SERVICE_ACCOUNT_KEY.');
}

let serviceAccount: any;
let finalServiceAccountFilePath: string | undefined;

if (serviceAccountPath) {
  // Resolve the path relative to the server directory, where .env is located
  finalServiceAccountFilePath = path.resolve(__dirname, '../../', serviceAccountPath);
  console.log('Final path attempting to load:', finalServiceAccountFilePath);
  const requireServiceAccount = createRequire(import.meta.url);
  serviceAccount = requireServiceAccount(finalServiceAccountFilePath);
} else {
  serviceAccount = JSON.parse(serviceAccountKey as string);
}

// Verifica si la aplicación ya ha sido inicializada para evitar errores en desarrollo
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
}

const db = admin.firestore();

class FirebaseAdminService {
  async getAdminProductos(): Promise<Producto[]> {
    try {
      const productosCollection = db.collection('productos');
      const productosQuery = productosCollection.where('activo', '==', true);
      const productosSnapshot = await productosQuery.get();
      return productosSnapshot.docs.map((doc: QueryDocumentSnapshot) => ({
        id: doc.id,
        ...doc.data()
      } as Producto));
    } catch (error) {
      console.error('Error al obtener productos desde Firebase Admin SDK:', error);
      throw error;
    }
  }

  async clearMesaCredentials(): Promise<{ success: boolean; message: string }> {
    try {
      console.log('🧹 Iniciando limpieza de credenciales de mesas...');
      
      // Eliminar todas las credenciales de la colección mesaCredenciales
      const credencialesSnapshot = await db.collection('mesaCredenciales').get();
      const batch = db.batch();
      
      credencialesSnapshot.docs.forEach((doc) => {
        batch.delete(doc.ref);
      });
      
      await batch.commit();
      console.log(`✅ Eliminadas ${credencialesSnapshot.size} credenciales de mesas`);
      
      // Limpiar campos de credenciales de la colección mesas
      const mesasSnapshot = await db.collection('mesas').get();
      const mesasBatch = db.batch();
      
      mesasSnapshot.docs.forEach((doc) => {
        const mesaData = doc.data();
        if (mesaData.credencialId || mesaData.codigoUnico) {
          // Eliminar solo los campos de credenciales, mantener el resto
          const { credencialId, codigoUnico, ...mesaDataClean } = mesaData;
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
  }

  async regenerateMesaCredentials(): Promise<{ success: boolean; message: string; credenciales?: any[] }> {
    try {
      console.log('🔄 Iniciando regeneración de credenciales de mesas...');
      
      // 1. Eliminar credenciales existentes
      await this.clearMesaCredentials();
      
      // 2. Obtener todas las mesas existentes
      console.log('📋 Obteniendo mesas existentes...');
      const mesasSnapshot = await db.collection('mesas').get();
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
      const batch = db.batch();
      const credencialesGeneradas: any[] = [];

      for (const mesa of mesas) {
        // Generar código único (4 dígitos)
        let codigoUnico: string;
        let codigoExiste = true;
        
        do {
          codigoUnico = Math.floor(1000 + Math.random() * 9000).toString();
          const q = db.collection('mesaCredenciales').where('codigoUnico', '==', codigoUnico);
          const snapshot = await q.get();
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
          const q = db.collection('mesaCredenciales').where('credencial', '==', credencial);
          const snapshot = await q.get();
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
        const credencialRef = db.collection('mesaCredenciales').doc(mesaCredencial.id);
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
          const mesaRef = db.collection('mesas').doc(mesa.id);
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
  }
}

export const firebaseAdminService = new FirebaseAdminService(); 