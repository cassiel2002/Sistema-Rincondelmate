const fs = require('fs');
const path = require('path');

// Crear directorio de iconos si no existe
const iconsDir = path.join(__dirname, '../public/icons');
if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true });
}

// Crear iconos básicos usando el logo existente
const logoPath = path.join(__dirname, '../public/logo.jpeg');

// Copiar el logo como icono principal
const icon192Path = path.join(__dirname, '../public/icon-192.png');
const icon512Path = path.join(__dirname, '../public/icon-512.png');

// Crear iconos básicos (copias del logo)
fs.copyFileSync(logoPath, icon192Path);
fs.copyFileSync(logoPath, icon512Path);

console.log('✅ Iconos PWA generados correctamente');
console.log('📁 Iconos creados:');
console.log('  - /public/icon-192.png');
console.log('  - /public/icon-512.png'); 