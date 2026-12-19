const fs = require('fs');
const path = require('path');

console.log('🚀 Preparando despliegue para Hostinger...');

// Verificar que existe la carpeta dist
const distPath = path.join(process.cwd(), 'dist');
if (!fs.existsSync(distPath)) {
    console.log('❌ Error: No se encontró la carpeta dist. Ejecuta "npm run build" primero.');
    console.log('💡 El comando "npm run build" ahora está configurado para Hostinger por defecto.');
    process.exit(1);
}

// Crear archivo de información de despliegue
const deployInfo = {
    timestamp: new Date().toISOString(),
    basePath: '/GestionMate/',
    instructions: [
        '1. Construir la aplicación: npm run build (ya configurado para Hostinger)',
        '2. Subir todo el contenido de la carpeta dist a tu hosting de Hostinger',
        '3. Asegurarte de que esté en la ruta: public_html/GestionMate/',
        '4. Verificar que el archivo .htaccess esté en la raíz del directorio',
        '5. Configurar el dominio: cassdev.com.ar/GestionMate'
    ],
    files: {
        required: ['index.html', '.htaccess'],
        assets: ['assets/'],
        optional: ['logo rincon mate.jpeg']
    },
    config: {
        production: 'vite.config.js (configurado para Hostinger)',
        development: 'vite.config.dev.js (para desarrollo local)'
    }
};

const deployInfoPath = path.join(process.cwd(), 'deploy-hostinger-info.json');
fs.writeFileSync(deployInfoPath, JSON.stringify(deployInfo, null, 2));

console.log('✅ Información de despliegue guardada en deploy-hostinger-info.json');
console.log('\n📋 Pasos para el despliegue:');
deployInfo.instructions.forEach((instruction, index) => {
    console.log(`   ${index + 1}. ${instruction}`);
});

console.log('\n🔧 Comandos útiles:');
console.log('   npm run build          - Construir para Hostinger (configuración por defecto)');
console.log('   npm run build:local    - Construir para desarrollo local');
console.log('   npm run preview        - Previsualizar la build localmente');
console.log('   npm run deploy:hostinger - Ejecutar este script');

console.log('\n📁 Archivos a subir a Hostinger:');
console.log('   - Todo el contenido de la carpeta dist/');
console.log('   - El archivo .htaccess debe estar en la raíz del directorio');

console.log('\n🌐 URL final: https://cassdev.com.ar/GestionMate');

console.log('\n⚙️ Configuraciones disponibles:');
console.log('   - Hostinger (por defecto): vite.config.js');
console.log('   - Desarrollo local: vite.config.dev.js');

console.log('\n🎯 ¡Ahora "npm run build" está configurado para Hostinger en /GestionMate/!');
