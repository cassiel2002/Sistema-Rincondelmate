const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🧹 Limpiando caché y archivos temporales...');

try {
  // Limpiar caché de Vite
  const viteCache = path.join('node_modules', '.vite');
  if (fs.existsSync(viteCache)) {
    fs.rmSync(viteCache, { recursive: true, force: true });
    console.log('✅ Caché de Vite limpiada');
  }

  // Limpiar dist
  const distPath = 'dist';
  if (fs.existsSync(distPath)) {
    fs.rmSync(distPath, { recursive: true, force: true });
    console.log('✅ Directorio dist limpiado');
  }

  // Limpiar archivos temporales
  const tempFiles = [
    '.vite',
    'vite.config.ts.timestamp-*',
    '*.log'
  ];

  console.log('✅ Limpieza completada');
  console.log('🚀 Reiniciando servidor de desarrollo...');
  console.log('');
  console.log('Ejecuta: npm run dev');
  console.log('');

} catch (error) {
  console.error('❌ Error durante la limpieza:', error);
  process.exit(1);
} 