# Sistema de Gestión de Restaurante - Rincón Mate

Un sistema completo de gestión para restaurantes desarrollado con React, TypeScript, Firebase y Socket.IO.

## Características

### 🔐 Autenticación
- Login seguro con Firebase Auth (email y contraseña)
- Protección de rutas - acceso solo para usuarios autenticados

### 🏠 Dashboard de Mesas
- Vista visual del estado de las mesas (libre/ocupada)
- Estadísticas en tiempo real:
  - Total vendido del día
  - Total por efectivo
  - Total por transferencia
- Gestión de pedidos por mesa
- Liberación de mesas

### 🛍️ Pedidos Para Llevar
- Sistema de pedidos sin asignación a mesa
- Selección de productos con cantidades
- Cálculo automático de totales
- Registro directo en ventas

### 📦 Gestión de Productos (CRUD)
- Alta, baja y modificación de productos
- Control de stock
- Precios configurables

### 📊 Panel de Ventas
- Tabla completa de todas las ventas
- Filtros por fecha y método de pago
- Exportación a Excel con SheetJS
- Edición y eliminación de ventas

### 🎨 Diseño y UX
- Colores inspirados en el logo (marrón mate, verde hoja, acentos rojos)
- Fondo configurable por URL
- Animaciones suaves con Framer Motion
- Diseño responsivo con Tailwind CSS
- Estilo minimalista y moderno

### ⚡ Tecnologías
- **Frontend**: React 18 + TypeScript + Vite
- **Estilos**: Tailwind CSS
- **Animaciones**: Framer Motion
- **Estado**: Zustand
- **Base de datos**: Firebase Firestore
- **Autenticación**: Firebase Auth
- **Tiempo real**: Socket.IO
- **Exportación**: SheetJS (xlsx)

## Estructura de la Base de Datos

### Colecciones en Firestore:

#### `mesas`
```typescript
{
  id: string,
  estado: 'libre' | 'ocupada',
  pedido: PedidoItem[],
  total: number,
  metodoPago?: 'efectivo' | 'transferencia',
  hora?: Date
}
```

#### `productos`
```typescript
{
  id: string,
  nombre: string,
  precio: number,
  stock: number
}
```

#### `ventas`
```typescript
{
  id: string,
  tipo: 'mesa' | 'para_llevar',
  detalles: PedidoItem[],
  total: number,
  metodoPago: 'efectivo' | 'transferencia',
  hora: Date,
  mesaId?: string
}
```

#### `pedidos_para_llevar`
```typescript
{
  id: string,
  pedido: PedidoItem[],
  total: number,
  metodoPago: 'efectivo' | 'transferencia',
  hora: Date
}
```

## Configuración

### 1. Firebase
1. Crear un proyecto en Firebase Console
2. Habilitar Authentication (Email/Password)
3. Crear base de datos Firestore
4. Copiar la configuración en `src/config/firebase.ts`

### 2. Socket.IO (Opcional)
Para funcionalidad en tiempo real, configurar un servidor Socket.IO y actualizar la URL en `src/services/socket.ts`

## Instalación

```bash
# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev

# Construir para producción
npm run build
```

## Funcionalidades Destacadas

- **Sincronización en tiempo real** entre múltiples instancias
- **Validación de datos** antes de guardar
- **Código modular** con componentes reutilizables
- **Diseño responsivo** para todos los dispositivos
- **Exportación de datos** a Excel
- **Animaciones fluidas** para mejor UX
- **Estado global** centralizado con Zustand

## Fechas y zona horaria (importante)

Los reportes agrupan las ventas por día en la **hora local del dispositivo**
(Argentina, UTC-3). Para filtrar o agrupar por fecha usá siempre las funciones de
`src/utils/dates.ts` (`toLocalDateKey`, `getPeriodoRange`, `isSameLocalDay`).
No uses `fecha.toISOString().split('T')[0]` ni `new Date('YYYY-MM-DD')`: trabajan
en UTC y hacen que las ventas de después de las 21:00 caigan en el día siguiente.

## Tests

```bash
npm test          # tests unitarios (Vitest), corren en hora de Argentina
npm run typecheck # chequeo de tipos
```

## Deploy automático a Hostinger

Cada push a `main` corre `.github/workflows/deploy-hostinger.yml`: instala, chequea
tipos, corre los tests, compila y sube `dist/` por FTP a `public_html/GestionMate/`.
Si algo falla no se sube nada. Los datos (FTP y Firebase) van como *secrets* del repo
en GitHub > Settings > Secrets and variables > Actions; nunca en el código.
También se puede lanzar a mano desde la pestaña Actions ("Run workflow").

## Próximas Mejoras

- [ ] Reportes avanzados y gráficos
- [ ] Gestión de empleados y roles
- [ ] Integración con impresoras de tickets
- [ ] Notificaciones push
- [ ] Modo offline con sincronización
- [ ] Dashboard de analytics avanzado