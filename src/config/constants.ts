// Configuración de la aplicación
export const APP_CONFIG = {
  NAME: 'El Rincón del Mate',
  VERSION: '3.6.0',
  DESCRIPTION: 'Sistema de gestión para restaurante de mate',
} as const;

// Rutas de la API
export const API_ENDPOINTS = {
  BASE_URL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  CHATBOT: '/chatbot',
  ADMIN: '/admin',
  PRODUCTS: '/products',
  ORDERS: '/orders',
  SALES: '/sales',
  TABLES: '/tables',
} as const;

// Estados de pedidos
export const ORDER_STATUS = {
  PENDING: 'pendiente',
  PREPARING: 'preparando',
  READY: 'listo',
  DELIVERED: 'entregado',
  CANCELLED: 'cancelado',
} as const;

// Estados de mesas
export const TABLE_STATUS = {
  AVAILABLE: 'disponible',
  OCCUPIED: 'ocupada',
} as const;

// Métodos de pago
export const PAYMENT_METHODS = {
  CASH: 'efectivo',
  TRANSFER: 'transferencia',
  MERCADOPAGO: 'mercadopago',
} as const;

// Configuración de animaciones
export const ANIMATION_CONFIG = {
  DURATION: 0.6,
  EASE: 'easeOut',
  TRANSITION_DELAY: 150,
  TRANSITION_DURATION: 300,
} as const;

// Configuración de localStorage
export const STORAGE_KEYS = {
  ADMIN_AUTH: 'adminAuth',
  ADMIN_USER: 'adminUser',
  CURRENT_VIEW: 'currentView',
  ADMIN_VIEW: 'adminView',
  CLIENT_VIEW: 'clientView',
} as const;

// Configuración de límites
export const LIMITS = {
  MAX_PRODUCT_NAME_LENGTH: 50,
  MAX_PRODUCT_DESCRIPTION_LENGTH: 200,
  MAX_ORDER_NOTES_LENGTH: 500,
  MAX_TABLE_CODE_LENGTH: 4,
  MAX_CREDENTIAL_LENGTH: 8,
} as const;

// Configuración de validación
export const VALIDATION = {
  MIN_PASSWORD_LENGTH: 6,
  MIN_PRODUCT_PRICE: 0,
  MAX_PRODUCT_PRICE: 999999,
  MIN_ORDER_QUANTITY: 1,
  MAX_ORDER_QUANTITY: 99,
} as const; 