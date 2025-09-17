import React, { Suspense } from 'react';
import { useAuthContext } from '../../context/AuthContext';
import { useNavigation } from '../../hooks/useNavigation';
import LoadingSpinner from '../UI/LoadingSpinner';

// Admin Components - Lazy loaded
const Login = React.lazy(() => import('./Login'));
const Dashboard = React.lazy(() => import('./Dashboard'));
const TablesManagement = React.lazy(() => import('./TablesManagement'));
const OrdersManagement = React.lazy(() => import('./OrdersManagement'));
const ProductsManagement = React.lazy(() => import('./ProductsManagement'));
const SalesManagement = React.lazy(() => import('./SalesManagement'));
const AIAnalysisWidget = React.lazy(() => import('./AIAnalysisWidget'));

type AdminView = 'login' | 'dashboard' | 'mesas' | 'pedidos' | 'productos' | 'ventas' | 'ai-analysis';

interface AdminRouterProps {
  currentView: AdminView;
  isAuthenticated: boolean;
  onBackToClient: () => void;
  onNavigate: (section: AdminView) => void;
  setAdminView: (view: AdminView) => void;
}

const AdminRouter: React.FC<AdminRouterProps> = ({
  currentView,
  isAuthenticated,
  onBackToClient,
  onNavigate,
  setAdminView
}) => {
  const { dispatch: authDispatch } = useAuthContext();
  const { setAppView } = useNavigation();



  const handleLoginSuccess = () => {
    // Navegar inmediatamente sin delay
    setAdminView('dashboard');
    setAppView('admin');
    // Asegurar que el localStorage esté actualizado
    localStorage.setItem('adminView', 'dashboard');
    localStorage.setItem('currentView', 'admin');
    // No necesitamos dispatch aquí porque ya se hizo en el Login
    // authDispatch({ type: 'SET_AUTHENTICATED', payload: true });
  };

  // useEffect para manejar la redirección automática
  React.useEffect(() => {
    if (isAuthenticated && currentView === 'login') {
      setAdminView('dashboard');
    }
  }, [isAuthenticated, currentView, setAdminView]);

  const handleBackToDashboard = () => {
    setAdminView('dashboard');
  };

  const renderView = () => {
    // Solo mostrar Login si no está autenticado Y no está en la vista de login
    if (!isAuthenticated && currentView !== 'login') {
      return (
        <Login 
          onBack={onBackToClient}
          onLoginSuccess={handleLoginSuccess}
        />
      );
    }

    // Si está autenticado pero en login, mostrar dashboard
    if (isAuthenticated && currentView === 'login') {
      return (
        <Dashboard 
          onNavigate={(section: string) => onNavigate(section as AdminView)}
        />
      );
    }

    switch (currentView) {
      case 'login':
        return (
          <Login 
            onBack={onBackToClient}
            onLoginSuccess={handleLoginSuccess}
          />
        );
      case 'dashboard':
        return (
          <Dashboard 
            onNavigate={(section: string) => onNavigate(section as AdminView)}
          />
        );
      case 'mesas':
        return (
          <TablesManagement 
            onBack={handleBackToDashboard}
          />
        );
      case 'pedidos':
        return (
          <OrdersManagement 
            onBack={handleBackToDashboard}
          />
        );
      case 'productos':
        return (
          <ProductsManagement 
            onBack={handleBackToDashboard}
          />
        );
      case 'ventas':
        return (
          <SalesManagement 
            onBack={handleBackToDashboard}
          />
        );
      case 'ai-analysis':
        return (
          <AIAnalysisWidget 
            onBack={handleBackToDashboard}
          />
        );
      default:
        return (
          <Dashboard 
            onNavigate={(section: string) => onNavigate(section as AdminView)}
          />
        );
    }
  };

  return (
    <Suspense fallback={<LoadingSpinner />}>
      {renderView()}
    </Suspense>
  );
};

export default AdminRouter; 