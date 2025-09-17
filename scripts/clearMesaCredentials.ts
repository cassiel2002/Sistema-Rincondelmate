import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import * as path from 'path';

// Configurar Firebase Admin
const serviceAccountPath = path.join(__dirname, '../server/credentials/mate3-a8bcc-firebase-adminsdk-fbsvc-49856c1c14.json');
const serviceAccount = require(serviceAccountPath);

if (!initializeApp.length) {
  initializeApp({
    credential: cert(serviceAccount)
  });
}

const db = getFirestore();

async function clearMesaCredentials() {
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
    console.log('📝 Las mesas mantienen su funcionalidad básica, solo se eliminaron las credenciales');
    
  } catch (error) {
    console.error('❌ Error durante la limpieza:', error);
    throw error;
  }
}

// Ejecutar la limpieza
clearMesaCredentials()
  .then(() => {
    console.log('✅ Script de limpieza completado');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Error en el script:', error);
    process.exit(1);
  }); 