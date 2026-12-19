const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 Construyendo aplicación para Hostinger...');

// Verificar que existe la carpeta src
const srcPath = path.join(process.cwd(), 'src');
if (!fs.existsSync(srcPath)) {
    console.log('❌ Error: No se encontró la carpeta src.');
    process.exit(1);
}

try {
    // Establecer variables de entorno para producción
    process.env.NODE_ENV = 'production';
    process.env.VITE_APP_ENV = 'production';
    
    console.log('📦 Variables de entorno configuradas para producción');
    console.log('🔧 NODE_ENV:', process.env.NODE_ENV);
    
    // Ejecutar la construcción usando la configuración principal
    console.log('⚙️ Ejecutando construcción...');
    execSync('npx vite build', { 
        stdio: 'inherit',
        env: { ...process.env }
    });
    
    console.log('✅ Construcción completada exitosamente!');
    console.log('📁 Archivos generados en la carpeta dist/');
    
    // Verificar que se crearon los archivos necesarios
    const distPath = path.join(process.cwd(), 'dist');
    const requiredFiles = ['index.html', 'assets'];
    
    requiredFiles.forEach(file => {
        const filePath = path.join(distPath, file);
        if (fs.existsSync(filePath)) {
            console.log(`✅ ${file} - OK`);
        } else {
            console.log(`❌ ${file} - NO ENCONTRADO`);
        }
    });
    
    console.log('\n🎯 Listo para subir a Hostinger!');
    console.log('📤 Sube todo el contenido de la carpeta dist/ a public_html/GestionMate/');
    console.log('🌐 URL final: https://cassdev.com.ar/GestionMate');
    
} catch (error) {
    console.error('❌ Error durante la construcción:', error.message);
    process.exit(1);
}
