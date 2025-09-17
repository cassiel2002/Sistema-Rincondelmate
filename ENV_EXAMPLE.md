# Configuración de Variables de Entorno

## Firebase Configuration
Crea un archivo `.env` en la raíz del proyecto con las siguientes variables:

```env
VITE_FIREBASE_API_KEY=tu_api_key_aqui
VITE_FIREBASE_AUTH_DOMAIN=tu_proyecto.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=tu_proyecto_id
VITE_FIREBASE_STORAGE_BUCKET=tu_proyecto.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abcdef123456
```

## Para obtener estas credenciales:

1. Ve a https://console.firebase.google.com
2. Selecciona tu proyecto
3. Ve a **Configuración del proyecto** > **General**
4. En **"Tus apps"**, selecciona tu app web
5. Copia las credenciales del objeto `firebaseConfig`

## Ejemplo de configuración completa:

```env
VITE_FIREBASE_API_KEY=AIzaSyC1234567890abcdefghijklmnopqrstuvwxyz
VITE_FIREBASE_AUTH_DOMAIN=el-rincon-del-mate.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=el-rincon-del-mate
VITE_FIREBASE_STORAGE_BUCKET=el-rincon-del-mate.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789012
VITE_FIREBASE_APP_ID=1:123456789012:web:abcdef1234567890
```

**⚠️ IMPORTANTE:** Sin estas variables configuradas, Firebase no funcionará y las mesas no se cargarán. 