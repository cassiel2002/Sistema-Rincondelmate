# 🧉 El Rincón del Mate - Sistema de Gestión Integral

## 📋 Descripción

Sistema completo de gestión para restaurante especializado en mate, desarrollado con **React + TypeScript + Firebase**. Incluye interfaz de cliente para pedidos autoservicio y panel administrativo completo con análisis inteligente.

## ✨ Características

### Cliente
- 🍽️ **Selección de Mesa**: Código único de 4 dígitos
- 📱 **Catálogo de Productos**: Navegación por categorías
- 🛒 **Carrito de Compras**: Gestión de pedidos
- 💬 **Chatbot Inteligente**: Asistente con IA
- 📊 **Confirmación de Pedidos**: Estado en tiempo real

### Administrador
- 📊 **Dashboard**: Estadísticas en tiempo real
- 🍽️ **Gestión de Productos**: CRUD completo
- 🪑 **Gestión de Mesas**: Estados y credenciales
- 📋 **Gestión de Pedidos**: Estados y seguimiento
- 💰 **Análisis de Ventas**: Reportes detallados
- 🤖 **Análisis con IA**: Recomendaciones inteligentes

## 🏗️ Arquitectura Refactorizada

### Estructura de Carpetas

```
src/
├── components/
│   ├── Admin/           # Componentes del panel administrativo
│   ├── Client/          # Componentes del cliente
│   ├── Layout/          # Layouts y estructura
│   └── UI/              # Componentes reutilizables
├── config/              # Configuración centralizada
├── context/             # Context API para estado global
├── hooks/               # Hooks personalizados
├── services/            # Servicios y APIs
├── types/               # Definiciones de TypeScript
├── utils/               # Utilidades y helpers
└── App.tsx              # Componente principal refactorizado
```

### Principios de Diseño

1. **Separación de Responsabilidades**: Cada componente tiene una función específica
2. **Hooks Personalizados**: Lógica reutilizable encapsulada
3. **Error Boundaries**: Manejo elegante de errores
4. **Lazy Loading**: Carga bajo demanda de componentes
5. **Type Safety**: TypeScript en toda la aplicación
6. **Configuración Centralizada**: Constantes y configuraciones unificadas

## 🚀 Instalación

```bash
# Clonar el repositorio
git clone <repository-url>
cd proyecto-mate-3.6

# Instalar dependencias
npm install

# Configurar variables de entorno
cp .env.example .env
# Editar .env con tus credenciales

# Ejecutar en desarrollo
npm run dev

# Construir para producción
npm run build
```

## 🧪 Testing

```bash
# Ejecutar tests
npm test

# Tests en modo watch
npm run test:watch

# Generar reporte de cobertura
npm run test:coverage
```

## 📦 Scripts Disponibles

```bash
npm run dev              # Desarrollo
npm run build            # Construcción
npm run preview          # Vista previa
npm run lint             # Linting
npm run test             # Tests
npm run test:watch       # Tests en watch
npm run test:coverage    # Cobertura de tests
```

## 🔧 Configuración

### Variables de Entorno

```env
# Firebase
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id

# API
VITE_API_URL=http://localhost:5000/api

# OpenAI
VITE_OPENAI_API_KEY=your_openai_key
```

## 🏛️ Arquitectura de Componentes

### Hooks Personalizados

- `useAuth`: Manejo centralizado de autenticación
- `useNavigation`: Gestión de navegación entre vistas
- `useAppContext`: Acceso al estado global

### Componentes Principales

- `AppLayout`: Layout principal con transiciones
- `ClientRouter`: Router específico para vistas del cliente
- `AdminRouter`: Router específico para vistas del admin
- `ErrorBoundary`: Manejo de errores elegante

### Utilidades

- `validation.ts`: Validaciones centralizadas
- `storage.ts`: Manejo seguro de localStorage
- `constants.ts`: Configuración centralizada

## 🎨 UI/UX

- **Diseño Responsive**: Adaptable a todos los dispositivos
- **Animaciones Suaves**: Transiciones con Framer Motion
- **Tema Consistente**: Paleta de colores del mate
- **Accesibilidad**: Cumple estándares WCAG

## 🔒 Seguridad

- **Autenticación Firebase**: Sistema robusto de autenticación
- **Validación de Datos**: Validaciones en cliente y servidor
- **Rate Limiting**: Protección contra spam
- **Error Handling**: Manejo seguro de errores

## 📊 Performance

- **Lazy Loading**: Carga bajo demanda
- **Code Splitting**: División automática de bundles
- **Optimización de Imágenes**: Compresión automática
- **Caching**: Estrategias de caché inteligentes

## 🤝 Contribución

1. Fork el proyecto
2. Crear una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abrir un Pull Request

## 📝 Licencia

Este proyecto está bajo la Licencia MIT - ver el archivo [LICENSE](LICENSE) para detalles.

## 🆘 Soporte

Para soporte técnico, contacta a:
- Email: soporte@elrincondelmate.com
- Discord: [Servidor de la Comunidad](https://discord.gg/elrincondelmate)

---

**Desarrollado con ❤️ para la comunidad del mate** 🧉