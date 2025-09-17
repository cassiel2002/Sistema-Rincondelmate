import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { ItemPedido } from '../types';

interface CartState {
  carrito: ItemPedido[];
  totalCarrito: number;
}

type CartAction = 
  | { type: 'ADD_TO_CARRITO'; payload: ItemPedido }
  | { type: 'REMOVE_FROM_CARRITO'; payload: string }
  | { type: 'UPDATE_CARRITO_ITEM'; payload: { productoId: string; cantidad: number } }
  | { type: 'CLEAR_CARRITO' };

const initialState: CartState = {
  carrito: [],
  totalCarrito: 0
};

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'ADD_TO_CARRITO':
      const existingItem = state.carrito.find(item => item.productoId === action.payload.productoId);
      let newCarrito = state.carrito;
      
      if (existingItem) {
        newCarrito = state.carrito.map(item =>
          item.productoId === action.payload.productoId
            ? { ...item, cantidad: item.cantidad + action.payload.cantidad, subtotal: (item.cantidad + action.payload.cantidad) * item.precio }
            : item
        );
      } else {
        newCarrito = [...state.carrito, action.payload];
      }
      
      const newTotal = newCarrito.reduce((total, item) => total + (item.subtotal || 0), 0);
      
      return { ...state, carrito: newCarrito, totalCarrito: newTotal };
    
    case 'REMOVE_FROM_CARRITO':
      const filteredCarrito = state.carrito.filter(item => item.productoId !== action.payload);
      const updatedTotal = filteredCarrito.reduce((total, item) => total + (item.subtotal || 0), 0);
      
      return { ...state, carrito: filteredCarrito, totalCarrito: updatedTotal };
    
    case 'UPDATE_CARRITO_ITEM':
      const updatedCarrito = state.carrito.map(item =>
        item.productoId === action.payload.productoId
          ? { ...item, cantidad: action.payload.cantidad, subtotal: action.payload.cantidad * item.precio }
          : item
      );
      const recalculatedTotal = updatedCarrito.reduce((total, item) => total + (item.subtotal || 0), 0);
      
      return { ...state, carrito: updatedCarrito, totalCarrito: recalculatedTotal };
    
    case 'CLEAR_CARRITO':
      return { ...state, carrito: [], totalCarrito: 0 };
    
    default:
      return state;
  }
}

const CartContext = createContext<{
  state: CartState;
  dispatch: React.Dispatch<CartAction>;
} | null>(null);

export const CartProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(cartReducer, initialState);

  return (
    <CartContext.Provider value={{ state, dispatch }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCartContext = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCartContext must be used within a CartProvider');
  }
  return context;
}; 