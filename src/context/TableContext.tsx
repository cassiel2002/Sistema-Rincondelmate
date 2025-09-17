import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { Mesa } from '../types';

interface TableState {
  mesaSeleccionada: Mesa | null;
  mesas: Mesa[];
  loading: boolean;
  error: string | null;
}

type TableAction = 
  | { type: 'SET_MESA_SELECCIONADA'; payload: Mesa | null }
  | { type: 'SELECT_MESA'; payload: Mesa }
  | { type: 'SET_MESAS'; payload: Mesa[] }
  | { type: 'UPDATE_MESA'; payload: { id: string; mesa: Partial<Mesa> } }
  | { type: 'ADD_MESA'; payload: Mesa }
  | { type: 'REMOVE_MESA'; payload: string }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'CLEAR_MESA_SELECCIONADA' };

// Función para cargar estado inicial desde localStorage
const loadInitialTableState = (): TableState => {
  try {
    const savedMesas = localStorage.getItem('tableMesas');
    const savedMesaSeleccionada = localStorage.getItem('tableMesaSeleccionada');
    
    return {
      mesaSeleccionada: savedMesaSeleccionada ? JSON.parse(savedMesaSeleccionada) : null,
      mesas: savedMesas ? JSON.parse(savedMesas) : [],
      loading: false,
      error: null
    };
  } catch (error) {
    console.error('Error al cargar estado de mesas desde localStorage:', error);
    return {
      mesaSeleccionada: null,
      mesas: [],
      loading: false,
      error: null
    };
  }
};

const initialState: TableState = loadInitialTableState();

function tableReducer(state: TableState, action: TableAction): TableState {
  let newState: TableState;
  
  switch (action.type) {
    case 'SET_MESA_SELECCIONADA':
      newState = { ...state, mesaSeleccionada: action.payload };
      // Persistir mesa seleccionada
      if (action.payload) {
        localStorage.setItem('tableMesaSeleccionada', JSON.stringify(action.payload));
      } else {
        localStorage.removeItem('tableMesaSeleccionada');
      }
      return newState;
    
    case 'SELECT_MESA':
      newState = { ...state, mesaSeleccionada: action.payload };
      // Persistir mesa seleccionada
      localStorage.setItem('tableMesaSeleccionada', JSON.stringify(action.payload));
      return newState;
    
    case 'SET_MESAS':
      newState = { ...state, mesas: action.payload };
      // Persistir mesas
      localStorage.setItem('tableMesas', JSON.stringify(action.payload));
      return newState;
    
    case 'UPDATE_MESA':
      newState = {
        ...state,
        mesas: state.mesas.map(mesa =>
          mesa.id === action.payload.id
            ? { ...mesa, ...action.payload.mesa }
            : mesa
        ),
        mesaSeleccionada: state.mesaSeleccionada?.id === action.payload.id
          ? { ...state.mesaSeleccionada, ...action.payload.mesa }
          : state.mesaSeleccionada
      };
      // Persistir mesas actualizadas
      localStorage.setItem('tableMesas', JSON.stringify(newState.mesas));
      if (newState.mesaSeleccionada) {
        localStorage.setItem('tableMesaSeleccionada', JSON.stringify(newState.mesaSeleccionada));
      }
      return newState;
    
    case 'ADD_MESA':
      newState = { ...state, mesas: [...state.mesas, action.payload] };
      // Persistir mesas
      localStorage.setItem('tableMesas', JSON.stringify(newState.mesas));
      return newState;
    
    case 'REMOVE_MESA':
      newState = {
        ...state,
        mesas: state.mesas.filter(mesa => mesa.id !== action.payload),
        mesaSeleccionada: state.mesaSeleccionada?.id === action.payload
          ? null
          : state.mesaSeleccionada
      };
      // Persistir mesas
      localStorage.setItem('tableMesas', JSON.stringify(newState.mesas));
      if (newState.mesaSeleccionada) {
        localStorage.setItem('tableMesaSeleccionada', JSON.stringify(newState.mesaSeleccionada));
      } else {
        localStorage.removeItem('tableMesaSeleccionada');
      }
      return newState;
    
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    
    case 'CLEAR_MESA_SELECCIONADA':
      newState = { ...state, mesaSeleccionada: null };
      // Limpiar mesa seleccionada del localStorage
      localStorage.removeItem('tableMesaSeleccionada');
      return newState;
    
    default:
      return state;
  }
}

const TableContext = createContext<{
  state: TableState;
  dispatch: React.Dispatch<TableAction>;
} | null>(null);

export const TableProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(tableReducer, initialState);

  return (
    <TableContext.Provider value={{ state, dispatch }}>
      {children}
    </TableContext.Provider>
  );
};

export const useTableContext = () => {
  const context = useContext(TableContext);
  if (!context) {
    throw new Error('useTableContext must be used within a TableProvider');
  }
  return context;
};

// Función para limpiar el cache de mesas
export const clearTableCache = () => {
  localStorage.removeItem('tableMesas');
  localStorage.removeItem('tableMesaSeleccionada');
}; 