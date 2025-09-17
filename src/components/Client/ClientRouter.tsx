import React, { Suspense, lazy, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTables } from '../../hooks/useTables';
import { useCart } from '../../hooks/useCart';
import { useNavigation } from '../../hooks/useNavigation';
import { Mesa } from '../../types';
import LoadingSpinner from '../UI/LoadingSpinner';

// Code splitting granular para optimizar el bundle
const TableSelection = lazy(() => import('./TableSelection'));
const ProductCatalog = lazy(() => import('./ProductCatalog'));
const Cart = lazy(() => import('./Cart'));
const OrderConfirmation = lazy(() => import('./OrderConfirmation'));

interface ClientRouterProps {
  currentView: 'tables' | 'products' | 'cart' | 'confirmation';
  onAdminClick: () => void;
}

const ClientRouter: React.FC<ClientRouterProps> = ({ currentView, onAdminClick }) => {
  const { selectMesa, clearSelectedMesa, mesaSeleccionada } = useTables();
  const { clearCart } = useCart();
  const { setClientView } = useNavigation();
  const [internalView, setInternalView] = useState(currentView);

  // Debug: Log del estado de la mesa seleccionada
  console.log('🔍 [ClientRouter] mesaSeleccionada:', mesaSeleccionada);
  console.log('🔍 [ClientRouter] localStorage mesaSeleccionada:', localStorage.getItem('tableMesaSeleccionada'));

  // Sincronizar con el prop currentView
  useEffect(() => {
    setInternalView(currentView);
  }, [currentView]);

  const handleTableSelect = (mesa: Mesa) => {
    console.log('🎯 [ClientRouter] handleTableSelect llamado con mesa:', mesa);
    selectMesa(mesa);
    setClientView('products');
    setInternalView('products'); // Actualizar inmediatamente el estado interno
    console.log('🎯 [ClientRouter] Navegando a productos');
  };

  const handleBackToTables = () => {
    console.log('🔄 [ClientRouter] handleBackToTables - NO limpiando mesa seleccionada');
    // NO limpiar la mesa seleccionada, solo cambiar la vista
    // clearSelectedMesa(); // Comentado para mantener la mesa seleccionada
    setClientView('tables');
    setInternalView('tables');
  };

  const handleViewCart = () => {
    setClientView('cart');
    setInternalView('cart');
  };

  const handleBackToProducts = () => {
    setClientView('products');
    setInternalView('products');
  };

  const handleOrderConfirmed = () => {
    clearCart();
    setClientView('confirmation');
    setInternalView('confirmation');
  };

  const handleNewOrder = () => {
    clearCart();
    setClientView('products');
    setInternalView('products');
  };

  const handleViewMenu = () => {
    setClientView('products');
    setInternalView('products');
  };

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={internalView}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 1.05 }}
        transition={{ 
          duration: 0.4, 
          ease: [0.25, 0.46, 0.45, 0.94],
          type: "spring",
          stiffness: 100,
          damping: 15
        }}
        className="w-full h-full"
      >
        <Suspense fallback={
          <div className="flex items-center justify-center min-h-screen">
            <LoadingSpinner size="lg" text="Cargando..." />
          </div>
        }>
          {internalView === 'tables' && (
            <TableSelection
              onTableSelect={handleTableSelect}
              onAdminClick={onAdminClick}
            />
          )}
          
          {internalView === 'products' && (
            <ProductCatalog
              onBack={handleBackToTables}
              onViewCart={handleViewCart}
            />
          )}
          
          {internalView === 'cart' && (
            <Cart
              onBack={handleBackToProducts}
              onOrderConfirmed={handleOrderConfirmed}
            />
          )}
          
          {internalView === 'confirmation' && (
            <OrderConfirmation
              onNewOrder={handleNewOrder}
              onViewMenu={handleViewMenu}
            />
          )}
        </Suspense>
      </motion.div>
    </AnimatePresence>
  );
};

export default ClientRouter; 