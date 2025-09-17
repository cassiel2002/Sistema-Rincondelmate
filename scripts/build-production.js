const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 Iniciando build de producción optimizado...');

try {
  // Limpiar dist
  if (fs.existsSync('dist')) {
    fs.rmSync('dist', { recursive: true, force: true });
    console.log('✅ Directorio dist limpiado');
  }

  // Build de producción
  console.log('📦 Generando build de producción...');
  execSync('npm run build', { stdio: 'inherit' });

  // Optimizar archivos generados
  console.log('🔧 Optimizando archivos...');
  
  // Agregar headers de seguridad al index.html
  const indexPath = path.join('dist', 'index.html');
  if (fs.existsSync(indexPath)) {
    let html = fs.readFileSync(indexPath, 'utf8');
    
    // Agregar meta tags de seguridad
    const securityMeta = `
    <meta http-equiv="X-Content-Type-Options" content="nosniff">
    <meta http-equiv="X-Frame-Options" content="DENY">
    <meta http-equiv="Referrer-Policy" content="strict-origin-when-cross-origin">
    <meta http-equiv="Permissions-Policy" content="camera=(), microphone=(), geolocation=()">
    `;
    
    html = html.replace('</head>', `${securityMeta}\n</head>`);
    fs.writeFileSync(indexPath, html);
    console.log('✅ Headers de seguridad agregados');
  }

  // Crear archivo .htaccess para Apache
  const htaccess = `
# Headers de seguridad
Header always set X-Content-Type-Options nosniff
Header always set X-Frame-Options DENY
Header always set Referrer-Policy "strict-origin-when-cross-origin"
Header always set Permissions-Policy "camera=(), microphone=(), geolocation=()"

# Cache para archivos estáticos
<FilesMatch "\\.(js|css|png|jpg|jpeg|gif|ico|svg)$">
  Header set Cache-Control "public, max-age=31536000"
</FilesMatch>

# No cache para HTML
<FilesMatch "\\.html$">
  Header set Cache-Control "no-cache, no-store, must-revalidate"
</FilesMatch>

# Compresión
<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/plain
  AddOutputFilterByType DEFLATE text/html
  AddOutputFilterByType DEFLATE text/xml
  AddOutputFilterByType DEFLATE text/css
  AddOutputFilterByType DEFLATE application/xml
  AddOutputFilterByType DEFLATE application/xhtml+xml
  AddOutputFilterByType DEFLATE application/rss+xml
  AddOutputFilterByType DEFLATE application/javascript
  AddOutputFilterByType DEFLATE application/x-javascript
</IfModule>

# SPA fallback
RewriteEngine On
RewriteBase /
RewriteRule ^index\\.html$ - [L]
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule . /index.html [L]
`;

  fs.writeFileSync(path.join('dist', '.htaccess'), htaccess);
  console.log('✅ Archivo .htaccess creado');

  console.log('🎉 Build de producción completado exitosamente!');
  console.log('📁 Archivos generados en: dist/');
  console.log('🔒 Headers de seguridad configurados');
  console.log('⚡ Optimizaciones de performance aplicadas');

} catch (error) {
  console.error('❌ Error durante el build:', error);
  process.exit(1);
} 