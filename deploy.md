# 🚀 Guía de Despliegue - Sistema de Gestión de Mesas

## 📋 Checklist de Preparación

- [ ] Proyecto de Firebase creado
- [ ] Firestore Database habilitado
- [ ] Authentication configurado
- [ ] Variables de entorno configuradas en `.env`
- [ ] Firebase CLI instalado y configurado
- [ ] Archivos de configuración actualizados con tu proyecto

## 🔧 Configuración Final

### 1. Actualizar .firebaserc
```json
{
  "projects": {
    "default": "TU-PROYECTO-ID-REAL"
  }
}
```

### 2. Verificar Variables de Entorno
Asegúrate de que tu archivo `.env` contenga:
```env
VITE_FIREBASE_API_KEY=tu-api-key-real
VITE_FIREBASE_AUTH_DOMAIN=tu-proyecto.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=tu-proyecto-id
VITE_FIREBASE_STORAGE_BUCKET=tu-proyecto.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=tu-app-id
```

## 🚀 Pasos de Despliegue

### Paso 1: Instalar Dependencias
```bash
npm install
```

### Paso 2: Construir la Aplicación
```bash
npm run build
```

### Paso 3: Inicializar Firebase (Primera vez)
```bash
firebase init
```
Selecciona:
- Firestore
- Hosting
- Usa el proyecto existente
- Selecciona tu proyecto

### Paso 4: Desplegar Reglas de Firestore
```bash
firebase deploy --only firestore:rules
```

### Paso 5: Desplegar Índices
```bash
firebase deploy --only firestore:indexes
```

### Paso 6: Desplegar la Aplicación
```bash
firebase deploy
```

## 📊 Inicialización de Datos

### Opción A: Script Automático
1. Actualiza `scripts/init-db.js` con tu configuración
2. Ejecuta:
```bash
node scripts/init-db.js
```

### Opción B: Manual desde Firebase Console
1. Ve a Firestore Database
2. Crea las colecciones: `mesas`, `productos`, `ventas`, `pedidos_para_llevar`
3. Agrega datos de ejemplo

## 🔍 Verificación

### 1. Verificar Despliegue
- La aplicación debe estar disponible en: `https://tu-proyecto-id.web.app`
- Verifica que no haya errores en la consola

### 2. Verificar Base de Datos
- Ve a Firebase Console > Firestore Database
- Verifica que las colecciones existan
- Verifica que las reglas estén aplicadas

### 3. Verificar Autenticación
- Crea un usuario de prueba en Authentication
- Inicia sesión en la aplicación
- Verifica que puedas acceder a todas las funcionalidades

## 🐛 Solución de Problemas Comunes

### Error: "Project not found"
```bash
firebase use --add
# Selecciona tu proyecto
```

### Error: "Missing or insufficient permissions"
- Verifica que las reglas de Firestore estén desplegadas
- Asegúrate de estar logueado en Firebase CLI

### Error: "Build failed"
- Verifica que todas las dependencias estén instaladas
- Ejecuta `npm run build` localmente para ver errores

### Error: "Collection does not exist"
- Ejecuta el script de inicialización
- O crea las colecciones manualmente desde Firebase Console

## 📱 Funcionalidades a Verificar

- [ ] Login/Logout funciona
- [ ] Dashboard muestra estadísticas
- [ ] Gestión de mesas funciona
- [ ] CRUD de productos funciona
- [ ] Registro de ventas funciona
- [ ] Pedidos para llevar funcionan
- [ ] Interfaz responsive funciona

## 🔄 Actualizaciones Futuras

Para actualizar la aplicación:
1. Haz cambios en el código
2. Ejecuta `npm run build`
3. Ejecuta `firebase deploy`

## 📞 Soporte

Si encuentras problemas:
1. Revisa la consola del navegador
2. Verifica los logs de Firebase
3. Asegúrate de que todas las configuraciones estén correctas
4. Verifica que las reglas de seguridad permitan las operaciones

## 🎯 Próximos Pasos

Una vez desplegado:
1. Configura un dominio personalizado (opcional)
2. Configura monitoreo y analytics
3. Configura backups automáticos
4. Implementa CI/CD para despliegues automáticos
