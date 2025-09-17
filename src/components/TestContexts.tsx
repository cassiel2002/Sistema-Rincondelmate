import React from 'react';
import { useCart } from '../hooks/useCart';
import { useTables } from '../hooks/useTables';
import { useAuthContext } from '../context/AuthContext';
import { useAppContext } from '../context/AppContext';

const TestContexts: React.FC = () => {
  const { cart, totalCarrito, totalItems } = useCart();
  const { mesas, mesaSeleccionada, mesaStats } = useTables();
  const { state: authState } = useAuthContext();
  const { state: appState } = useAppContext();

  return (
    <div className="p-4 bg-white rounded-lg shadow-lg">
      <h2 className="text-xl font-bold mb-4">Test de Contextos</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Cart Context */}
        <div className="border p-4 rounded">
          <h3 className="font-bold text-green-600">Cart Context</h3>
          <p>Items en carrito: {totalItems}</p>
          <p>Total: ${totalCarrito.toFixed(2)}</p>
          <p>Productos: {cart.length}</p>
        </div>

        {/* Tables Context */}
        <div className="border p-4 rounded">
          <h3 className="font-bold text-blue-600">Tables Context</h3>
          <p>Total mesas: {mesaStats.total}</p>
          <p>Disponibles: {mesaStats.disponibles}</p>
          <p>Ocupadas: {mesaStats.ocupadas}</p>
          <p>Mesa seleccionada: {mesaSeleccionada?.numero || 'Ninguna'}</p>
        </div>

        {/* Auth Context */}
        <div className="border p-4 rounded">
          <h3 className="font-bold text-purple-600">Auth Context</h3>
          <p>Autenticado: {authState.isAuthenticated ? 'Sí' : 'No'}</p>
          <p>Usuario: {authState.usuario?.nombre || 'Ninguno'}</p>
          <p>Loading: {authState.loading ? 'Sí' : 'No'}</p>
          <p>Error: {authState.error || 'Ninguno'}</p>
        </div>

        {/* App Context */}
        <div className="border p-4 rounded">
          <h3 className="font-bold text-orange-600">App Context</h3>
          <p>Vista actual: {appState.currentView}</p>
          <p>Vista admin: {appState.adminView}</p>
          <p>Vista cliente: {appState.clientView}</p>
          <p>Loading: {appState.loading ? 'Sí' : 'No'}</p>
        </div>
      </div>
    </div>
  );
};

export default TestContexts; 