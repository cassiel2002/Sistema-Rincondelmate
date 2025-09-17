import { STORAGE_KEYS } from '../config/constants';

// Tipos para localStorage
export interface StorageData {
  adminAuth: boolean;
  adminUser: any;
  currentView: 'client' | 'admin';
  adminView: string;
  clientView: string;
}

// Clase para manejar localStorage de manera segura
class StorageManager {
  private static instance: StorageManager;

  private constructor() {}

  static getInstance(): StorageManager {
    if (!StorageManager.instance) {
      StorageManager.instance = new StorageManager();
    }
    return StorageManager.instance;
  }

  // Guardar datos de manera segura
  set(key: string, value: any): void {
    try {
      const serializedValue = typeof value === 'object' ? JSON.stringify(value) : String(value);
      localStorage.setItem(key, serializedValue);
    } catch (error) {
      console.error(`Error al guardar en localStorage (${key}):`, error);
    }
  }

  // Obtener datos de manera segura
  get(key: string): any {
    try {
      const item = localStorage.getItem(key);
      if (item === null) return null;
      
      // Intentar parsear como JSON
      try {
        return JSON.parse(item);
      } catch {
        // Si no es JSON, devolver como string
        return item;
      }
    } catch (error) {
      console.error(`Error al obtener de localStorage (${key}):`, error);
      return null;
    }
  }

  // Eliminar datos
  remove(key: string): void {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error(`Error al eliminar de localStorage (${key}):`, error);
    }
  }

  // Limpiar todo el localStorage
  clear(): void {
    try {
      localStorage.clear();
    } catch (error) {
      console.error('Error al limpiar localStorage:', error);
    }
  }

  // Verificar si existe una clave
  has(key: string): boolean {
    try {
      return localStorage.getItem(key) !== null;
    } catch (error) {
      console.error(`Error al verificar localStorage (${key}):`, error);
      return false;
    }
  }

  // Obtener tamaño del localStorage
  getSize(): number {
    try {
      let size = 0;
      for (let key in localStorage) {
        if (localStorage.hasOwnProperty(key)) {
          size += localStorage[key].length;
        }
      }
      return size;
    } catch (error) {
      console.error('Error al obtener tamaño de localStorage:', error);
      return 0;
    }
  }

  // Métodos específicos para la aplicación
  setAdminAuth(isAuthenticated: boolean): void {
    this.set(STORAGE_KEYS.ADMIN_AUTH, isAuthenticated);
  }

  getAdminAuth(): boolean {
    return this.get(STORAGE_KEYS.ADMIN_AUTH) === true;
  }

  setAdminUser(user: any): void {
    this.set(STORAGE_KEYS.ADMIN_USER, user);
  }

  getAdminUser(): any {
    return this.get(STORAGE_KEYS.ADMIN_USER);
  }

  setCurrentView(view: 'client' | 'admin'): void {
    this.set(STORAGE_KEYS.CURRENT_VIEW, view);
  }

  getCurrentView(): 'client' | 'admin' {
    return this.get(STORAGE_KEYS.CURRENT_VIEW) || 'client';
  }

  setAdminView(view: string): void {
    this.set(STORAGE_KEYS.ADMIN_VIEW, view);
  }

  getAdminView(): string {
    return this.get(STORAGE_KEYS.ADMIN_VIEW) || 'dashboard';
  }

  setClientView(view: string): void {
    this.set(STORAGE_KEYS.CLIENT_VIEW, view);
  }

  getClientView(): string {
    return this.get(STORAGE_KEYS.CLIENT_VIEW) || 'tables';
  }

  // Limpiar datos de autenticación
  clearAuthData(): void {
    this.remove(STORAGE_KEYS.ADMIN_AUTH);
    this.remove(STORAGE_KEYS.ADMIN_USER);
  }

  // Obtener todos los datos de la aplicación
  getAllAppData(): StorageData {
    return {
      adminAuth: this.getAdminAuth(),
      adminUser: this.getAdminUser(),
      currentView: this.getCurrentView(),
      adminView: this.getAdminView(),
      clientView: this.getClientView(),
    };
  }

  // Restaurar datos de la aplicación
  restoreAppData(data: Partial<StorageData>): void {
    if (data.adminAuth !== undefined) {
      this.setAdminAuth(data.adminAuth);
    }
    if (data.adminUser !== undefined) {
      this.setAdminUser(data.adminUser);
    }
    if (data.currentView !== undefined) {
      this.setCurrentView(data.currentView);
    }
    if (data.adminView !== undefined) {
      this.setAdminView(data.adminView);
    }
    if (data.clientView !== undefined) {
      this.setClientView(data.clientView);
    }
  }
}

// Exportar instancia singleton
export const storage = StorageManager.getInstance();

// Funciones de conveniencia
export const clearAuthData = (): void => storage.clearAuthData();
export const getCurrentView = (): 'client' | 'admin' => storage.getCurrentView();
export const setCurrentView = (view: 'client' | 'admin'): void => storage.setCurrentView(view);
export const getAdminAuth = (): boolean => storage.getAdminAuth();
export const setAdminAuth = (auth: boolean): void => storage.setAdminAuth(auth);
export const getAdminUser = (): any => storage.getAdminUser();
export const setAdminUser = (user: any): void => storage.setAdminUser(user); 