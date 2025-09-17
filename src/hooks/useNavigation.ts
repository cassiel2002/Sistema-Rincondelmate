import { useState, useEffect, useCallback } from 'react';
import { useAppContext } from '../context/AppContext';
import { useAuthContext } from '../context/AuthContext';

// Función para actualizar la URL sin recargar la página
const updateURL = (path: string) => {
  if (typeof window !== 'undefined') {
    window.history.pushState({}, '', path);
  }
};

export const useNavigation = () => {
  const { state, dispatch } = useAppContext();
  const { state: authState } = useAuthContext();
  
  // Determinar el estado inicial basado en la URL actual
  const getInitialAppView = (): 'client' | 'admin' => {
    const path = window.location.pathname;
    if (path.startsWith('/admin')) {
      return 'admin';
    }
    return 'client';
  };

  const [appView, setAppView] = useState<'client' | 'admin'>(getInitialAppView());
  const [clientView, setClientView] = useState<'tables' | 'products' | 'cart' | 'confirmation'>(
    (localStorage.getItem('clientView') as 'tables' | 'products' | 'cart' | 'confirmation') || 'tables'
  );
  // Determinar el estado inicial de admin basado en la URL
  const getInitialAdminView = (): 'login' | 'dashboard' | 'mesas' | 'pedidos' | 'productos' | 'ventas' | 'ai-analysis' => {
    const path = window.location.pathname;
    if (path === '/admin/dashboard') return 'dashboard';
    if (path === '/admin/mesas') return 'mesas';
    if (path === '/admin/pedidos') return 'pedidos';
    if (path === '/admin/productos') return 'productos';
    if (path === '/admin/ventas') return 'ventas';
    if (path === '/admin/ai-analysis') return 'ai-analysis';
    if (path === '/admin') return 'login'; // Solo para /admin exacto
    return 'dashboard'; // Por defecto para cualquier otra ruta de admin
  };

  const [adminView, setAdminView] = useState<'login' | 'dashboard' | 'mesas' | 'pedidos' | 'productos' | 'ventas' | 'ai-analysis'>(
    getInitialAdminView()
  );
  const [isTransitioning, setIsTransitioning] = useState(false);

  // Sincronizar con el contexto de autenticación
  useEffect(() => {
    // Si el usuario está autenticado y está en admin pero en login, ir al dashboard
    if (authState.isAuthenticated && appView === 'admin' && adminView === 'login') {
      setAdminView('dashboard');
      localStorage.setItem('adminView', 'dashboard');
    }
    
    // Comentado: No forzar la vista a client cuando no hay autenticación
    // Permitir navegación manual independientemente del estado de autenticación
    // if (!authState.isAuthenticated && appView === 'admin') {
    //   console.log('⚠️ Usuario no autenticado en admin - forzando a client');
    //   setAppView('client');
    //   dispatch({ type: 'SET_CURRENT_VIEW', payload: 'client' });
    // }
  }, [authState.isAuthenticated, appView, adminView, dispatch]);

  // Sincronizar estado inicial con el contexto
  useEffect(() => {
    dispatch({ type: 'SET_CURRENT_VIEW', payload: appView });
  }, []); // Solo ejecutar al montar el hook

  // Asegurar que clientView siempre tenga un valor válido solo al inicio
  useEffect(() => {
    const savedClientView = localStorage.getItem('clientView');
    if (!savedClientView) {
      setClientView('tables');
      localStorage.setItem('clientView', 'tables');
    }
  }, []); // Solo ejecutar al montar el hook



  // Manejar navegación del navegador (botón atrás/adelante)
  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname;
      
      // Rutas del cliente
      if (path === '/mesas' || path === '/') {
        setClientView('tables');
        localStorage.setItem('clientView', 'tables');
        setAppView('client');
        dispatch({ type: 'SET_CURRENT_VIEW', payload: 'client' });
      } else if (path === '/productos') {
        setClientView('products');
        localStorage.setItem('clientView', 'products');
        setAppView('client');
        dispatch({ type: 'SET_CURRENT_VIEW', payload: 'client' });
      } else if (path === '/carrito') {
        setClientView('cart');
        localStorage.setItem('clientView', 'cart');
        setAppView('client');
        dispatch({ type: 'SET_CURRENT_VIEW', payload: 'client' });
      } else if (path === '/confirmacion') {
        setClientView('confirmation');
        localStorage.setItem('clientView', 'confirmation');
        setAppView('client');
        dispatch({ type: 'SET_CURRENT_VIEW', payload: 'client' });
      }
      // Rutas de admin
      else if (path.startsWith('/admin')) {
        setAppView('admin');
        dispatch({ type: 'SET_CURRENT_VIEW', payload: 'admin' });
        
        if (path === '/admin/dashboard') {
          setAdminView('dashboard');
          localStorage.setItem('adminView', 'dashboard');
        } else if (path === '/admin/mesas') {
          setAdminView('mesas');
          localStorage.setItem('adminView', 'mesas');
        } else if (path === '/admin/pedidos') {
          setAdminView('pedidos');
          localStorage.setItem('adminView', 'pedidos');
        } else if (path === '/admin/productos') {
          setAdminView('productos');
          localStorage.setItem('adminView', 'productos');
        } else if (path === '/admin/ventas') {
          setAdminView('ventas');
          localStorage.setItem('adminView', 'ventas');
        } else if (path === '/admin/ai-analysis') {
          setAdminView('ai-analysis');
          localStorage.setItem('adminView', 'ai-analysis');
        } else if (path === '/admin') {
          setAdminView('login');
          localStorage.setItem('adminView', 'login');
        } else {
          // Para cualquier otra ruta de admin no específica, ir al dashboard
          setAdminView('dashboard');
          localStorage.setItem('adminView', 'dashboard');
        }
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [dispatch]);

  const navigateToClient = useCallback(() => {
    setIsTransitioning(true);
    setTimeout(() => {
      setAppView('client');
      // Preservar la vista anterior del cliente en lugar de forzar 'tables'
      const previousClientView = (localStorage.getItem('clientView') as 'tables' | 'products' | 'cart' | 'confirmation') || 'tables';
      console.log('🔄 Navegando al cliente, vista anterior:', previousClientView);
      
      // Actualizar el estado local y localStorage
      setClientView(previousClientView);
      dispatch({ type: 'SET_CURRENT_VIEW', payload: 'client' });
      localStorage.setItem('currentView', 'client');
      localStorage.setItem('clientView', previousClientView);
      
      // Actualizar URL según la vista preservada
      switch (previousClientView) {
        case 'tables':
          updateURL('/mesas');
          break;
        case 'products':
          updateURL('/productos');
          break;
        case 'cart':
          updateURL('/carrito');
          break;
        case 'confirmation':
          updateURL('/confirmacion');
          break;
        default:
          updateURL('/mesas');
      }
      setIsTransitioning(false);
    }, 300);
  }, [dispatch]);

  const navigateToAdmin = useCallback(() => {
    console.log('🔘 Botón Admin clickeado - iniciando navegación');
    setIsTransitioning(true);
    setTimeout(() => {
      // Guardar el estado actual del cliente antes de navegar a admin
      console.log('🔄 Guardando estado del cliente antes de ir a admin:', clientView);
      localStorage.setItem('clientView', clientView);
      
      console.log('🔄 Cambiando appView a admin');
      setAppView('admin');
      setAdminView('login');
      dispatch({ type: 'SET_CURRENT_VIEW', payload: 'admin' });
      localStorage.setItem('currentView', 'admin');
      localStorage.setItem('adminView', 'login');
      
      // Actualizar URL para admin
      updateURL('/admin');
      
      console.log('✅ Navegación a admin completada');
      setIsTransitioning(false);
    }, 300);
  }, [dispatch, clientView]);

  const navigateToAdminSection = useCallback((section: string) => {
    setAdminView(section as any);
    localStorage.setItem('adminView', section);
    
    // Actualizar URL según la sección de admin
    switch (section) {
      case 'dashboard':
        updateURL('/admin/dashboard');
        break;
      case 'mesas':
        updateURL('/admin/mesas');
        break;
      case 'pedidos':
        updateURL('/admin/pedidos');
        break;
      case 'productos':
        updateURL('/admin/productos');
        break;
      case 'ventas':
        updateURL('/admin/ventas');
        break;
      case 'ai-analysis':
        updateURL('/admin/ai-analysis');
        break;
      default:
        updateURL('/admin');
    }
  }, []);

  const setClientViewState = useCallback((view: 'tables' | 'products' | 'cart' | 'confirmation') => {
    setClientView(view);
    localStorage.setItem('clientView', view);
    
    // Actualizar URL según la vista
    switch (view) {
      case 'tables':
        updateURL('/mesas');
        break;
      case 'products':
        updateURL('/productos');
        break;
      case 'cart':
        updateURL('/carrito');
        break;
      case 'confirmation':
        updateURL('/confirmacion');
        break;
    }
  }, []);

  const setAdminViewState = useCallback((view: 'login' | 'dashboard' | 'mesas' | 'pedidos' | 'productos' | 'ventas' | 'ai-analysis') => {
    setAdminView(view);
    localStorage.setItem('adminView', view);
    
    // Actualizar URL según la vista
    switch (view) {
      case 'dashboard':
        updateURL('/admin/dashboard');
        break;
      case 'mesas':
        updateURL('/admin/mesas');
        break;
      case 'pedidos':
        updateURL('/admin/pedidos');
        break;
      case 'productos':
        updateURL('/admin/productos');
        break;
      case 'ventas':
        updateURL('/admin/ventas');
        break;
      case 'ai-analysis':
        updateURL('/admin/ai-analysis');
        break;
      case 'login':
        updateURL('/admin');
        break;
      default:
        updateURL('/admin');
    }
  }, []);

  const resetClientState = useCallback(() => {
    // Solo resetear a 'tables' si realmente es necesario (por ejemplo, al iniciar la app)
    // No resetear automáticamente al navegar desde admin
    setClientView('tables');
    localStorage.setItem('clientView', 'tables');
  }, []);

  // Función específica para volver a las mesas desde admin
  const navigateToTables = useCallback(() => {
    setIsTransitioning(true);
    setTimeout(() => {
      setAppView('client');
      setClientView('tables');
      dispatch({ type: 'SET_CURRENT_VIEW', payload: 'client' });
      localStorage.setItem('currentView', 'client');
      localStorage.setItem('clientView', 'tables');
      updateURL('/mesas');
      setIsTransitioning(false);
    }, 300);
  }, [dispatch]);

  return {
    appView,
    clientView,
    adminView,
    isTransitioning,
    setAppView,
    setClientView: setClientViewState,
    setAdminView: setAdminViewState,
    navigateToClient,
    navigateToAdmin,
    navigateToAdminSection,
    resetClientState,
    navigateToTables
  };
}; 