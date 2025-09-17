import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Copiar el logo como favicon.ico
const logoPath = path.join(__dirname, '../public/logo.jpeg');
const faviconPath = path.join(__dirname, '../public/favicon.ico');

// Crear favicon.ico (copia del logo)
fs.copyFileSync(logoPath, faviconPath);

console.log('✅ Favicon creado correctamente');
console.log('📁 Favicon creado: /public/favicon.ico'); 