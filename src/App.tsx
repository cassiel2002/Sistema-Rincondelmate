import React, { useState, useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './config/firebase';
import { useStore } from './store/useStore';
import { socketService } from './services/socket';
import { 
  getProductos, 
  getVentas, 
  getPedidosParaLlevar,
  subscribeMesas,
  subscribePedidosParaLlevar
} from './services/firebase';
import { PedidoParaLlevar } from './types';

// Components
import Login from './components/Login';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import PedidosParaLlevar from './components/PedidosParaLlevar';
import Productos from './components/Productos';
import CalculadoraCostos from './components/CalculadoraCostos';
import Ventas from './components/Ventas';

function App() {
  const { 
    user, 
    setUser, 
    setMesas, 
    setProductos, 
    setVentas,
    setPedidosParaLlevar,
    updateTotales
  } = useStore();
  
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setUser({ uid: user.uid, email: user.email! });
        loadInitialData();
        setupSocketConnection();
      } else {
        setUser(null);
        socketService.disconnect();
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [setUser]);

  const loadInitialData = async () => {
    try {
      // Load productos, ventas y pedidos para llevar
      const [productos, ventas, pedidosParaLlevar] = await Promise.all([
        getProductos(),
        getVentas(),
        getPedidosParaLlevar()
      ]);
      
      setProductos(productos);
      setVentas(ventas);
      setPedidosParaLlevar(pedidosParaLlevar);
      updateTotales();

      // Subscribe to mesas real-time updates
      subscribeMesas((mesas) => {
        setMesas(mesas);
      });

      // Subscribe to pedidos para llevar real-time updates
      subscribePedidosParaLlevar((pedidos: PedidoParaLlevar[]) => {
        setPedidosParaLlevar(pedidos);
        updateTotales(); // Actualizar totales cuando cambien los pedidos para llevar
      });
    } catch (error) {
      console.error('Error loading initial data:', error);
    }
  };

  const setupSocketConnection = () => {
    // Comentado temporalmente hasta que se configure el servidor Socket.io
    // socketService.connect();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-amber-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-green-400"></div>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  const renderCurrentPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard />;
      case 'pedidos':
        return <PedidosParaLlevar />;
      case 'productos':
        return <Productos />;
      case 'costos':
        return <CalculadoraCostos />;
      case 'ventas':
        return <Ventas />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <Layout currentPage={currentPage} onPageChange={setCurrentPage}>
      {renderCurrentPage()}
    </Layout>
  );
}

export default App;