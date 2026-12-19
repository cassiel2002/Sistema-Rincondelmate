import { useState, useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './config/firebase';
import { useStore } from './store/useStore';
import {
  subscribeMesas,
  subscribePedidosParaLlevar,
  subscribeProductos,
  subscribeVentas
} from './services/firebase';
import { msUntilNextMidnight } from './utils/dates';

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
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        setUser({ uid: firebaseUser.uid, email: firebaseUser.email ?? '' });
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [setUser]);

  // Suscripciones en tiempo real mientras haya sesión. Se cancelan al cerrar
  // sesión (antes se acumulaban listeners en cada login).
  const uid = user?.uid;
  useEffect(() => {
    if (!uid) return;

    const onError = (error: Error) => console.error('Error en suscripción de Firebase:', error);
    const unsubs = [
      subscribeProductos(setProductos, onError),
      subscribeVentas(setVentas, onError),
      subscribeMesas(setMesas),
      subscribePedidosParaLlevar(setPedidosParaLlevar)
    ];

    return () => unsubs.forEach(unsub => unsub());
  }, [uid, setProductos, setVentas, setMesas, setPedidosParaLlevar]);

  // Recalcular "Total vendido hoy" al pasar la medianoche, aunque la app
  // quede abierta toda la noche.
  useEffect(() => {
    if (!uid) return;
    let timer: number;
    const programar = () => {
      timer = window.setTimeout(() => {
        updateTotales();
        programar();
      }, msUntilNextMidnight());
    };
    programar();
    return () => window.clearTimeout(timer);
  }, [uid, updateTotales]);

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
