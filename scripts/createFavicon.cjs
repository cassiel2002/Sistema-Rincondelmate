const fs = require('fs');
const path = require('path');

// Copiar el logo como favicon.ico
const logoPath = path.join(__dirname, '../public/logo.jpeg');
const faviconPath = path.join(__dirname, '../public/favicon.ico');

// Crear favicon.ico (copia del logo)
fs.copyFileSync(logoPath, faviconPath);

console.log('✅ Favicon creado correctamente');
console.log('📁 Favicon creado: /public/favicon.ico'); 