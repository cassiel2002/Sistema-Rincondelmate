# 🚀 Instrucciones de Build - Rincón del Mate

## ❌ Problema Resuelto

El error `TypeError: Cannot read properties of undefined (reading 'properties')` durante el build era causado por conflictos entre el plugin PWA de Vite y nuestro Service Worker personalizado.

## ✅ Solución Implementada

### 1. Eliminado Plugin PWA Automático
- Removido `vite-plugin-pwa` de la configuración principal
- Mantenido nuestro Service Worker personalizado (`sw.js`)
- Configuración PWA manejada manualmente en `manifest.json`

### 2. Configuraciones Unificadas
- Todas las configuraciones ahora usan `base: '/GestionMate/'`
- Configuración de chunks optimizada para reducir el tamaño
- Límite de warning aumentado a 1000KB

## 🔧 Scripts de Build Disponibles

### Build Principal (Recomendado)
```bash
npm run build
```
- Usa `vite.config.js`
- Configuración optimizada para producción
- Sin plugin PWA automático

### Build de Desarrollo
```bash
npm run build:local
```
- Usa `vite.config.dev.js`
- Con sourcemaps para debugging
- Configuración de desarrollo

### Build de Producción
```bash
npm run build:prod
```
- Usa `vite.config.prod.js`
- Configuración específica para producción
- Sin sourcemaps

## 📱 PWA Funcionalidad

### Service Worker Personalizado
- Archivo: `public/sw.js`
- Registrado manualmente en `index.html`
- Cache optimizado para `/GestionMate/`

### Manifest PWA
- Archivo: `public/manifest.json`
- URLs absolutas para evitar conflictos
- Iconos del mate configurados

### Componente de Instalación
- `PWAInstallPrompt` integrado en `Layout.tsx`
- Prompt automático para instalar PWA
- Manejo de eventos de instalación

## 🚨 Si Hay Problemas de Build

### 1. Limpiar Dependencias
```bash
rm -rf node_modules package-lock.json
npm install
```

### 2. Limpiar Cache de Vite
```bash
rm -rf dist .vite
```

### 3. Verificar Versiones
```bash
npm list vite vite-plugin-pwa
```

### 4. Build con Debug
```bash
npm run build -- --debug
```

## 📊 Optimizaciones de Build

### Chunks Manuales
- `vendor`: React y React-DOM
- `firebase`: Firebase App, Auth, Firestore
- `framer`: Framer Motion
- `lucide`: Lucide React Icons

### Configuración de Build
- Minificación con esbuild
- Sourcemaps deshabilitados en producción
- Límite de chunk size aumentado
- Optimización de dependencias

## 🔍 Verificación Post-Build

### 1. Verificar Archivos Generados
```bash
ls -la dist/
```

### 2. Verificar Service Worker
- El archivo `sw.js` debe estar en `dist/`
- Debe ser accesible desde `/GestionMate/sw.js`

### 3. Verificar Manifest
- El archivo `manifest.json` debe estar en `dist/`
- Debe ser accesible desde `/GestionMate/manifest.json`

### 4. Verificar Assets
- Los iconos deben estar en `dist/`
- Las rutas deben ser correctas

## 📋 Checklist de Build

- [ ] Build exitoso sin errores
- [ ] Archivos generados en `dist/`
- [ ] Service Worker accesible
- [ ] Manifest accesible
- [ ] Iconos del mate visibles
- [ ] PWA funcional en móvil

## 🆘 Si Persisten los Problemas

1. **Verificar logs** del build
2. **Comprobar versiones** de Node.js y npm
3. **Verificar dependencias** del package.json
4. **Revisar configuración** de Vite
5. **Probar build limpio** sin cache

¡El build ahora debería funcionar correctamente sin errores del plugin PWA!
