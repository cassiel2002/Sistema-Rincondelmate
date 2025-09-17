import { VALIDATION, LIMITS } from '../config/constants';
import { Mesa, Producto, Categoria, Pedido, ItemPedido } from '../types';

// Validación de Mesa
export const validateMesaData = (data: any): Omit<Mesa, 'id'> => {
  const errors: string[] = [];

  // Validar número de mesa
  if (!data.numero || typeof data.numero !== 'number' || data.numero <= 0) {
    errors.push('Número de mesa debe ser un número válido mayor que 0');
  }

  // Validar capacidad
  if (data.capacidad !== undefined) {
    if (typeof data.capacidad !== 'number' || data.capacidad < 1 || data.capacidad > 20) {
      errors.push('Capacidad debe estar entre 1 y 20 personas');
    }
  }

  // Validar estado
  if (data.estado && !['disponible', 'ocupada'].includes(data.estado)) {
    errors.push('Estado debe ser "disponible" u "ocupada"');
  }

  // Validar código
  if (data.codigo && (typeof data.codigo !== 'string' || data.codigo.length !== 4)) {
    errors.push('Código debe ser una cadena de 4 caracteres');
  }

  if (errors.length > 0) {
    throw new Error(`Errores de validación: ${errors.join(', ')}`);
  }

  return {
    numero: Number(data.numero),
    estado: data.estado || 'disponible',
    capacidad: data.capacidad ? Number(data.capacidad) : 4,
    codigo: data.codigo || generateCode(),
    activa: true,
    ubicacion: data.ubicacion || `Mesa ${data.numero}`
  };
};

// Validación de Producto
export const validateProductoData = (data: any): Omit<Producto, 'id'> => {
  const errors: string[] = [];

  // Validar nombre
  if (!data.nombre || typeof data.nombre !== 'string' || data.nombre.trim().length === 0) {
    errors.push('Nombre del producto es requerido');
  }

  // Validar precio
  if (!data.precio || typeof data.precio !== 'number' || data.precio <= 0) {
    errors.push('Precio debe ser un número válido mayor que 0');
  }

  // Validar descripción
  if (!data.descripcion || typeof data.descripcion !== 'string') {
    errors.push('Descripción del producto es requerida');
  }

  // Validar categoría
  if (!data.categoriaId || typeof data.categoriaId !== 'string') {
    errors.push('Categoría del producto es requerida');
  }

  if (errors.length > 0) {
    throw new Error(`Errores de validación: ${errors.join(', ')}`);
  }

  return {
    nombre: data.nombre.trim(),
    descripcion: data.descripcion.trim(),
    precio: Number(data.precio),
    imagen: data.imagen || '',
    categoriaId: data.categoriaId,
    activo: data.activo !== false,
    stock: data.stock ? Number(data.stock) : undefined
  };
};

// Validación de Pedido
export const validatePedidoData = (data: any): Omit<Pedido, 'id'> => {
  const errors: string[] = [];

  // Validar mesa
  if (!data.mesaId || typeof data.mesaId !== 'string') {
    errors.push('ID de mesa es requerido');
  }

  if (!data.numeroMesa || typeof data.numeroMesa !== 'number' || data.numeroMesa <= 0) {
    errors.push('Número de mesa es requerido');
  }

  // Validar items
  if (!Array.isArray(data.items) || data.items.length === 0) {
    errors.push('El pedido debe tener al menos un item');
  }

  // Validar método de pago
  if (!data.metodoPago || !['efectivo', 'transferencia', 'mercadopago'].includes(data.metodoPago)) {
    errors.push('Método de pago debe ser "efectivo", "transferencia" o "mercadopago"');
  }

  // Validar total
  if (!data.total || typeof data.total !== 'number' || data.total <= 0) {
    errors.push('Total debe ser un número válido mayor que 0');
  }

  if (errors.length > 0) {
    throw new Error(`Errores de validación: ${errors.join(', ')}`);
  }

  return {
    mesaId: data.mesaId,
    numeroMesa: Number(data.numeroMesa),
    items: data.items,
    total: Number(data.total),
    metodoPago: data.metodoPago,
    estado: 'pendiente',
    fechaCreacion: new Date(),
    observaciones: data.observaciones || '',
    itemsCount: data.itemsCount || data.items.reduce((sum: number, item: ItemPedido) => sum + item.cantidad, 0)
  };
};

// Validación de Item de Pedido
export const validateItemPedido = (data: any): ItemPedido => {
  const errors: string[] = [];

  // Validar producto
  if (!data.productoId || typeof data.productoId !== 'string') {
    errors.push('ID del producto es requerido');
  }

  // Validar nombre
  if (!data.nombre || typeof data.nombre !== 'string') {
    errors.push('Nombre del producto es requerido');
  }

  // Validar precio
  if (!data.precio || typeof data.precio !== 'number' || data.precio <= 0) {
    errors.push('Precio debe ser un número válido mayor que 0');
  }

  // Validar cantidad
  if (!data.cantidad || typeof data.cantidad !== 'number' || data.cantidad <= 0) {
    errors.push('Cantidad debe ser un número válido mayor que 0');
  }

  if (errors.length > 0) {
    throw new Error(`Errores de validación: ${errors.join(', ')}`);
  }

  return {
    productoId: data.productoId,
    nombre: data.nombre,
    precio: Number(data.precio),
    cantidad: Number(data.cantidad),
    subtotal: Number(data.precio) * Number(data.cantidad)
  };
};

// Validación de Categoría
export const validateCategoriaData = (data: any): Omit<Categoria, 'id'> => {
  const errors: string[] = [];

  // Validar nombre
  if (!data.nombre || typeof data.nombre !== 'string' || data.nombre.trim().length === 0) {
    errors.push('Nombre de la categoría es requerido');
  }

  // Validar orden
  if (data.orden !== undefined && (typeof data.orden !== 'number' || data.orden < 0)) {
    errors.push('Orden debe ser un número válido mayor o igual a 0');
  }

  if (errors.length > 0) {
    throw new Error(`Errores de validación: ${errors.join(', ')}`);
  }

  return {
    nombre: data.nombre.trim(),
    descripcion: data.descripcion || '',
    orden: data.orden || 0
  };
};

// Validación de entrada de usuario
export const sanitizeInput = (input: string): string => {
  return input
    .trim()
    .replace(/[<>]/g, '') // Remover caracteres potencialmente peligrosos
    .substring(0, 1000); // Limitar longitud
};

// Validación de email
export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Validación de contraseña
export const validatePassword = (password: string): boolean => {
  return password.length >= 6;
};

// Validación de código de mesa
export const validateMesaCode = (code: string): boolean => {
  return /^\d{4}$/.test(code);
};

// Generar código único
export const generateCode = (): string => {
  return Math.floor(1000 + Math.random() * 9000).toString();
};

// Validación de precio
export const validatePrice = (price: number): boolean => {
  return typeof price === 'number' && price > 0 && price <= 1000000;
};

// Validación de cantidad
export const validateQuantity = (quantity: number): boolean => {
  return typeof quantity === 'number' && quantity > 0 && quantity <= 100;
};

// Validación de capacidad de mesa
export const validateTableCapacity = (capacity: number): boolean => {
  return typeof capacity === 'number' && capacity >= 1 && capacity <= 20;
};

// Alias para compatibilidad
export const isValidEmail = validateEmail;
export const isValidPassword = validatePassword;
export const isValidPrice = validatePrice;
export const isValidQuantity = validateQuantity;
export const isValidTableCode = validateMesaCode;
export const isValidTableCapacity = validateTableCapacity;

// Validación de nombre de producto
export const isValidProductName = (name: string): boolean => {
  return name.trim().length > 0 && name.length <= LIMITS.MAX_PRODUCT_NAME_LENGTH;
};

// Validación de descripción de producto
export const isValidProductDescription = (description: string): boolean => {
  return description.length <= LIMITS.MAX_PRODUCT_DESCRIPTION_LENGTH;
};

// Validación de notas de pedido
export const isValidOrderNotes = (notes: string): boolean => {
  return notes.length <= LIMITS.MAX_ORDER_NOTES_LENGTH;
};

// Validación de credencial de mesa
export const isValidTableCredential = (credential: string): boolean => {
  return credential.length === LIMITS.MAX_CREDENTIAL_LENGTH && /^[A-Za-z0-9]{8}$/.test(credential);
};

// Validación de número de mesa
export const isValidTableNumber = (number: number): boolean => {
  return number > 0 && number <= 999;
};

// Validación de teléfono
export const isValidPhone = (phone: string): boolean => {
  const phoneRegex = /^\+?[\d\s\-\(\)]{10,}$/;
  return phoneRegex.test(phone);
};

// Validación de DNI/CUIL
export const isValidDNI = (dni: string): boolean => {
  const dniRegex = /^\d{7,8}$/;
  return dniRegex.test(dni);
};

// Validación de CUIT
export const isValidCUIT = (cuit: string): boolean => {
  const cuitRegex = /^\d{2}-\d{8}-\d{1}$/;
  return cuitRegex.test(cuit);
};

// Validación de fecha
export const isValidDate = (date: string): boolean => {
  const dateObj = new Date(date);
  return !isNaN(dateObj.getTime());
};

// Validación de URL
export const isValidURL = (url: string): boolean => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

// Validación de imagen
export const isValidImageURL = (url: string): boolean => {
  if (!isValidURL(url)) return false;
  const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
  const lowerUrl = url.toLowerCase();
  return imageExtensions.some(ext => lowerUrl.includes(ext));
};

// Validación de archivo
export const isValidFile = (file: File): boolean => {
  const maxSize = 5 * 1024 * 1024; // 5MB
  const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
  
  return file.size <= maxSize && allowedTypes.includes(file.type);
};

// Función para obtener mensajes de error
export const getValidationError = (field: string, value: any): string | null => {
  switch (field) {
    case 'email':
      return !isValidEmail(value) ? 'Email inválido' : null;
    case 'password':
      return !isValidPassword(value) ? `La contraseña debe tener al menos ${VALIDATION.MIN_PASSWORD_LENGTH} caracteres` : null;
    case 'price':
      return !isValidPrice(value) ? 'Precio inválido' : null;
    case 'quantity':
      return !isValidQuantity(value) ? 'Cantidad inválida' : null;
    case 'productName':
      return !isValidProductName(value) ? 'Nombre de producto inválido' : null;
    case 'productDescription':
      return !isValidProductDescription(value) ? 'Descripción demasiado larga' : null;
    case 'orderNotes':
      return !isValidOrderNotes(value) ? 'Notas demasiado largas' : null;
    case 'tableCode':
      return !isValidTableCode(value) ? 'Código de mesa inválido (4 dígitos)' : null;
    case 'tableCredential':
      return !isValidTableCredential(value) ? 'Credencial inválida (8 caracteres alfanuméricos)' : null;
    case 'tableNumber':
      return !isValidTableNumber(value) ? 'Número de mesa inválido' : null;
    case 'tableCapacity':
      return !isValidTableCapacity(value) ? 'Capacidad inválida' : null;
    case 'phone':
      return !isValidPhone(value) ? 'Teléfono inválido' : null;
    case 'dni':
      return !isValidDNI(value) ? 'DNI inválido' : null;
    case 'cuit':
      return !isValidCUIT(value) ? 'CUIT inválido' : null;
    case 'date':
      return !isValidDate(value) ? 'Fecha inválida' : null;
    case 'url':
      return !isValidURL(value) ? 'URL inválida' : null;
    case 'imageUrl':
      return !isValidImageURL(value) ? 'URL de imagen inválida' : null;
    default:
      return null;
  }
}; 