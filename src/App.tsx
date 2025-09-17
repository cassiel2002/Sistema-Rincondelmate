import React, { useEffect, lazy, Suspense } from 'react';
import { AppProvider, useAppContext } from './context/AppContext';
import { AuthProvider, useAuthContext } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { TableProvider } from './context/TableContext';
import { useAuth } from './hooks/useAuth';
import { useNavigation } from './hooks/useNavigation';
import AppLayout from './components/Layout/AppLayout';
import ErrorBoundary from './components/ErrorBoundary';
import LoadingSpinner from './components/UI/LoadingSpinner';

// Lazy loading para optimizar el bundle
const ClientRouter = lazy(() => import('./components/Client/ClientRouter'));
const AdminRouter = lazy(() => import('./components/Admin/AdminRouter'));

const AppContent: React.FC = () => {
  const { isAuthenticated, loading: authLoading, error: authError } = useAuth();
  const { 
    appView, 
    clientView, 
    adminView, 
    isTransitioning,
    setAppView,
    setClientView,
    setAdminView,
    navigateToClient,
    navigateToAdmin,
    navigateToAdminSection,
    resetClientState
  } = useNavigation();
  const { state, dispatch } = useAppContext();
  const { dispatch: authDispatch } = useAuthContext();

  // Sincronizar estado de autenticación con contexto
  useEffect(() => {
    authDispatch({ type: 'SET_AUTHENTICATED', payload: isAuthenticated });
    
    if (state.currentView !== appView) {
      dispatch({ type: 'SET_CURRENT_VIEW', payload: appView });
    }
  }, [isAuthenticated, appView, state.currentView, dispatch, authDispatch]);

  // Manejar errores de autenticación
  useEffect(() => {
    if (authError) {
      console.error('Error de autenticación:', authError);
      navigateToClient();
    }
  }, [authError, navigateToClient]);

  // Mostrar loading mientras se inicializa la autenticación
  if (authLoading) {
    console.log('🔄 Auth loading...', { authLoading, isAuthenticated, appView });
    return <LoadingSpinner />;
  }

  const showChatbot = appView === 'client' && !isTransitioning;

  return (
    <>
      <AppLayout 
        isTransitioning={isTransitioning}
        showChatbot={showChatbot}
      >
          <Suspense fallback={<LoadingSpinner />}>
            {appView === 'client' ? (
              <ClientRouter
                currentView={clientView}
                onAdminClick={navigateToAdmin}
              />
            ) : (
              <AdminRouter
                currentView={adminView}
                isAuthenticated={isAuthenticated}
                onBackToClient={navigateToClient}
                onNavigate={navigateToAdminSection}
                setAdminView={setAdminView}
              />
            )}
          </Suspense>
        </AppLayout>

    </>
  );
};

const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <AppProvider>
        <AuthProvider>
          <CartProvider>
            <TableProvider>
              <AppContent />
            </TableProvider>
          </CartProvider>
        </AuthProvider>
      </AppProvider>
    </ErrorBoundary>
  );
};

export default App;