import { useCallback, useMemo } from 'react';
import { useCartContext } from '../context/CartContext';
import { Producto, ItemPedido } from '../types';

export const useCart = () => {
  const { state, dispatch } = useCartContext();

  const addToCart = useCallback((producto: Producto, cantidad: number = 1) => {
    const item: ItemPedido = {
      productoId: producto.id,
      nombre: producto.nombre,
      precio: producto.precio,
      cantidad,
      subtotal: producto.precio * cantidad
    };
    dispatch({ type: 'ADD_TO_CARRITO', payload: item });
  }, [dispatch]);

  const removeFromCart = useCallback((productoId: string) => {
    dispatch({ type: 'REMOVE_FROM_CARRITO', payload: productoId });
  }, [dispatch]);

  const updateQuantity = useCallback((productoId: string, cantidad: number) => {
    if (cantidad === 0) {
      removeFromCart(productoId);
    } else {
      dispatch({ type: 'UPDATE_CARRITO_ITEM', payload: { productoId, cantidad } });
    }
  }, [dispatch, removeFromCart]);

  const clearCart = useCallback(() => {
    dispatch({ type: 'CLEAR_CARRITO' });
  }, [dispatch]);

  const getItemQuantity = useCallback((productoId: string) => {
    const item = state.carrito.find(item => item.productoId === productoId);
    return item ? item.cantidad : 0;
  }, [state.carrito]);

  const totalItems = useMemo(() => 
    state.carrito.reduce((total, item) => total + item.cantidad, 0),
    [state.carrito]
  );

  const isEmpty = useMemo(() => state.carrito.length === 0, [state.carrito]);

  return {
    cart: state.carrito,
    totalCarrito: state.totalCarrito,
    totalItems,
    isEmpty,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    getItemQuantity
  };
}; 