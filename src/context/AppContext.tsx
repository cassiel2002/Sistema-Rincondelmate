import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { Producto, Categoria } from '../types';

interface AppState {
  // Estado de la aplicación
  productos: Producto[];
  categorias: Categoria[];
  
  // Estado de UI
  loading: boolean;
  currentView: 'client' | 'admin';
  adminView: string;
  clientView: string;
}

type AppAction = 
  | { type: 'SET_PRODUCTOS'; payload: Producto[] }
  | { type: 'SET_CATEGORIAS'; payload: Categoria[] }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_CURRENT_VIEW'; payload: 'client' | 'admin' }
  | { type: 'SET_ADMIN_VIEW'; payload: string }
  | { type: 'SET_CLIENT_VIEW'; payload: string };

// Función para cargar estado inicial desde localStorage
const loadInitialState = (): AppState => {
  const savedView = localStorage.getItem('currentView');
  const savedAdminView = localStorage.getItem('adminView');
  const savedClientView = localStorage.getItem('clientView');
  
  return {
    productos: [],
    categorias: [],
    loading: false,
    currentView: (savedView as 'client' | 'admin') || 'client',
    adminView: savedAdminView || 'dashboard',
    clientView: savedClientView || 'tables'
  };
};

const initialState: AppState = loadInitialState();

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_PRODUCTOS':
      return { ...state, productos: action.payload };
    
    case 'SET_CATEGORIAS':
      return { ...state, categorias: action.payload };
    
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    
    case 'SET_CURRENT_VIEW':
      // Persistir vista actual en localStorage
      localStorage.setItem('currentView', action.payload);
      return { ...state, currentView: action.payload };
    
    case 'SET_ADMIN_VIEW':
      // Persistir vista de admin en localStorage
      localStorage.setItem('adminView', action.payload);
      return { ...state, adminView: action.payload };
    
    case 'SET_CLIENT_VIEW':
      // Persistir vista de cliente en localStorage
      localStorage.setItem('clientView', action.payload);
      return { ...state, clientView: action.payload };
    
    default:
      return state;
  }
}

const AppContext = createContext<{
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
} | null>(null);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};