# 🚀 Configuración de Firebase para Sistema de Gestión de Mesas

## 📋 Requisitos Previos

1. Tener una cuenta de Google
2. Acceso a [Firebase Console](https://console.firebase.google.com/)
3. Node.js instalado en tu sistema
4. Firebase CLI instalado globalmente

## 🔧 Instalación de Firebase CLI

```bash
npm install -g firebase-tools
```

## 🏗️ Configuración del Proyecto

### 1. Crear Proyecto en Firebase Console

1. Ve a [Firebase Console](https://console.firebase.google.com/)
2. Haz clic en "Crear un proyecto"
3. Asigna un nombre al proyecto (ej: "gestion-mesas-restaurante")
4. Habilita Google Analytics (opcional)
5. Haz clic en "Crear proyecto"

### 2. Configurar Firestore Database

1. En el panel izquierdo, haz clic en "Firestore Database"
2. Haz clic en "Crear base de datos"
3. Selecciona "Comenzar en modo de prueba" (para desarrollo)
4. Selecciona la ubicación más cercana a tus usuarios
5. Haz clic en "Habilitar"

### 3. Configurar Authentication

1. En el panel izquierdo, haz clic en "Authentication"
2. Haz clic en "Comenzar"
3. En la pestaña "Sign-in method", habilita "Correo electrónico/contraseña"
4. Haz clic en "Guardar"

### 4. Obtener Configuración

1. En la configuración del proyecto (⚙️), haz clic en "Configuración del proyecto"
2. En la pestaña "General", desplázate hacia abajo hasta "Tus apps"
3. Haz clic en el ícono de web (</>)
4. Asigna un nombre a la app (ej: "gestion-mesas-web")
5. Haz clic en "Registrar app"
6. Copia la configuración de Firebase

### 5. Configurar Variables de Entorno

1. Crea un archivo `.env` en la raíz del proyecto
2. Copia el contenido de `env.example`
3. Reemplaza los valores con tu configuración real:

```env
VITE_FIREBASE_API_KEY=tu-api-key-real
VITE_FIREBASE_AUTH_DOMAIN=tu-proyecto.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=tu-proyecto-id
VITE_FIREBASE_STORAGE_BUCKET=tu-proyecto.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=tu-app-id
```

### 6. Configurar Firebase CLI

1. Actualiza `.firebaserc` con tu ID de proyecto real
2. Ejecuta en la terminal:

```bash
firebase login
firebase use tu-proyecto-id
```

## 🗄️ Estructura de la Base de Datos

### Colecciones

#### 1. `mesas`
- **id**: string (mesa-1, mesa-2, etc.)
- **estado**: 'libre' | 'ocupada'
- **pedido**: array de PedidoItem
- **total**: number
- **metodoPago**: 'efectivo' | 'transferencia' (opcional)
- **hora**: timestamp (opcional)

#### 2. `productos`
- **id**: auto-generado
- **nombre**: string
- **precio**: number
- **stock**: number

#### 3. `ventas`
- **id**: auto-generado
- **tipo**: 'mesa' | 'para_llevar'
- **detalles**: array de PedidoItem
- **total**: number
- **metodoPago**: 'efectivo' | 'transferencia'
- **hora**: timestamp
- **mesaId**: string (opcional, solo para ventas de mesa)

#### 4. `pedidos_para_llevar`
- **id**: auto-generado
- **pedido**: array de PedidoItem
- **total**: number
- **metodoPago**: 'efectivo' | 'transferencia'
- **hora**: timestamp

### Estructura de PedidoItem
```typescript
{
  productoId: string;
  nombre: string;
  cantidad: number;
  precioUnitario: number;
  total: number;
}
```

## 🚀 Despliegue

### 1. Construir la Aplicación

```bash
npm run build
```

### 2. Desplegar a Firebase Hosting

```bash
firebase deploy
```

### 3. Desplegar Reglas de Firestore

```bash
firebase deploy --only firestore:rules
```

### 4. Desplegar Índices

```bash
firebase deploy --only firestore:indexes
```

## 📊 Inicialización de Datos

### Opción 1: Script Automático

1. Actualiza `scripts/init-db.js` con tu configuración de Firebase
2. Ejecuta:

```bash
node scripts/init-db.js
```

### Opción 2: Manual desde Firebase Console

1. Ve a Firestore Database
2. Crea las colecciones manualmente
3. Agrega documentos de ejemplo

## 🔒 Reglas de Seguridad

Las reglas de seguridad están configuradas en `firestore.rules` y permiten:
- Lectura y escritura solo para usuarios autenticados
- Acceso completo a todas las colecciones para usuarios autenticados
- Restricción de acceso a usuarios no autenticados

## 📱 Funcionalidades Principales

- ✅ Gestión de mesas (12 mesas por defecto)
- ✅ Control de estado de mesas (libre/ocupada)
- ✅ Gestión de productos con stock
- ✅ Registro de ventas por mesa y para llevar
- ✅ Dashboard con estadísticas en tiempo real
- ✅ Autenticación de usuarios
- ✅ Interfaz responsive con Tailwind CSS

## 🐛 Solución de Problemas

### Error: "Firebase App named '[DEFAULT]' already exists"
- Asegúrate de que solo haya una inicialización de Firebase en tu app

### Error: "Missing or insufficient permissions"
- Verifica que las reglas de Firestore estén desplegadas correctamente
- Asegúrate de que el usuario esté autenticado

### Error: "Collection 'mesas' does not exist"
- Ejecuta el script de inicialización o crea las colecciones manualmente

## 📞 Soporte

Si tienes problemas con la configuración:
1. Verifica que todas las variables de entorno estén configuradas
2. Asegúrate de que Firebase esté habilitado en tu proyecto
3. Verifica que las reglas de seguridad estén desplegadas
4. Revisa la consola del navegador para errores específicos

## 🎯 Próximos Pasos

Una vez configurado Firebase:
1. Crea un usuario de prueba en Authentication
2. Ejecuta la aplicación con `npm run dev`
3. Inicia sesión con el usuario creado
4. Verifica que las funcionalidades básicas funcionen
5. Personaliza según tus necesidades específicas
