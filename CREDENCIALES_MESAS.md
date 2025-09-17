# 🔐 Sistema de Credenciales de Mesas

## 📋 Descripción

Este sistema permite que cada mesa tenga credenciales únicas físicas pegadas a la mesa, permitiendo a los clientes acceder de forma segura al sistema de pedidos.

## 🏗️ Estructura de la Base de Datos

### Colección: `mesaCredenciales`

Cada documento contiene:
- `id`: ID único de la credencial
- `mesaId`: ID de la mesa asociada
- `numeroMesa`: Número de la mesa
- `codigoUnico`: Código de 4 dígitos (para clientes)
- `credencial`: Credencial alfanumérica de 8 caracteres (para administradores)
- `fechaCreacion`: Fecha de creación
- `activa`: Estado activo/inactivo
- `ubicacion`: Descripción de ubicación

### Colección: `mesas` (actualizada)

Se actualiza con:
- `codigo`: Código único de 4 dígitos
- `activa`: Estado activo/inactivo
- `ubicacion`: Descripción de ubicación

## 🚀 Instalación y Configuración

### 1. Ejecutar la Migración

```bash
# Ejecutar migración de credenciales
npm run migrate-credentials

# Verificar estado de credenciales
npm run verify-credentials
```

### 2. Verificar Variables de Entorno

Asegúrate de tener configurado el archivo `.env` con las credenciales de Firebase:

```env
VITE_FIREBASE_API_KEY=tu_api_key
VITE_FIREBASE_AUTH_DOMAIN=tu_auth_domain
VITE_FIREBASE_PROJECT_ID=tu_project_id
VITE_FIREBASE_STORAGE_BUCKET=tu_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=tu_messaging_sender_id
VITE_FIREBASE_APP_ID=tu_app_id
```

## 📝 Formato de Credenciales Físicas

Cada credencial debe imprimirse y pegarse físicamente en la mesa con el siguiente formato:

```
┌─────────────────────────┐
│      MESA 1             │
│                         │
│  Código: 1234           │
│  Credencial: A1B2C3D4   │
│                         │
│  Escanea el código QR   │
│  o ingresa el código    │
└─────────────────────────┘
```

### Elementos de la Credencial:
- **Número de Mesa**: Identificación visual
- **Código Único**: 4 dígitos para acceso de clientes
- **Credencial**: 8 caracteres alfanuméricos para administradores
- **QR Code**: (Opcional) Código QR con el código único

## 🔧 Funciones Disponibles

### Para Administradores

```typescript
// Obtener todas las credenciales
const credenciales = await getMesaCredenciales();

// Obtener credencial por ID
const credencial = await getMesaCredencialById(id);

// Obtener credencial por mesa
const credencial = await getMesaCredencialByMesaId(mesaId);

// Crear nueva credencial
const id = await createMesaCredencial(credencialData);

// Actualizar credencial
await updateMesaCredencial(id, updateData);

// Eliminar credencial
await deleteMesaCredencial(id);

// Validar credencial completa
const esValida = await validarCredencialMesa(codigoUnico, credencial);
```

### Para Clientes

```typescript
// Validar código de mesa (solo código de 6 dígitos)
const esValida = await validarCodigoMesa(mesaId, codigo);
```

## 🔒 Seguridad

### Niveles de Acceso:
1. **Cliente**: Solo necesita el código de 4 dígitos
2. **Administrador**: Necesita la credencial completa (código + credencial)

### Validaciones:
- Códigos únicos no se repiten
- Credenciales alfanuméricas únicas
- Estado activo/inactivo
- Verificación de existencia de mesa

## 📊 Ejemplo de Uso

### 1. Ejecutar Migración
```bash
npm run migrate-credentials
```

### 2. Verificar Resultados
```bash
npm run verify-credentials
```

### 3. Imprimir Credenciales
El script mostrará todas las credenciales generadas para imprimir:

```
🔑 Credenciales generadas:
   Mesa 1: 1234 | A1B2C3D4
   Mesa 2: 7890 | E5F6G7H8
   Mesa 3: 3456 | I9J0K1L2
   Mesa 4: 9012 | M3N4O5P6
```

## 🛠️ Mantenimiento

### Regenerar Credenciales
Si necesitas regenerar credenciales:

1. Eliminar credenciales existentes
2. Ejecutar migración nuevamente
3. Imprimir nuevas credenciales

### Desactivar Mesa
```typescript
await updateMesaCredencial(credencialId, { activa: false });
```

## ⚠️ Consideraciones Importantes

1. **Backup**: Hacer backup antes de ejecutar migraciones
2. **Impresión**: Usar papel resistente para credenciales físicas
3. **Seguridad**: No compartir credenciales de administrador
4. **Mantenimiento**: Revisar periódicamente credenciales activas

## 🆘 Solución de Problemas

### Error: "No hay mesas para migrar"
- Verificar que existan mesas en la colección `mesas`
- Ejecutar `npm run populate` si es necesario

### Error: "Credencial ya existe"
- El sistema regenera automáticamente códigos únicos
- Si persiste, verificar base de datos

### Error: "Firebase no configurado"
- Verificar archivo `.env`
- Verificar credenciales de Firebase

## 📞 Soporte

Para problemas técnicos, revisar:
1. Logs de la migración
2. Estado de la base de datos
3. Configuración de Firebase
4. Variables de entorno 