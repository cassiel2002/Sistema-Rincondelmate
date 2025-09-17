import { useState, useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../firebase/config';
import { getUsuarioById } from '../services/firebaseService';
import { useAuthContext } from '../context/AuthContext';
import { Usuario } from '../types';

interface UseAuthReturn {
  isAuthenticated: boolean;
  user: Usuario | null;
  loading: boolean;
  error: string | null;
}

export const useAuth = (): UseAuthReturn => {
  const { state, dispatch } = useAuthContext();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsubscribe: () => void;
    let timeoutId: NodeJS.Timeout;

    // Timeout de seguridad para evitar loading infinito
    timeoutId = setTimeout(() => {
      console.warn('⚠️ Timeout de autenticación - forzando fin de loading');
      setLoading(false);
      dispatch({ type: 'SET_LOADING', payload: false });
    }, 10000); // 10 segundos

    try {
      console.log('🔐 Iniciando suscripción a cambios de autenticación');
      unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
        console.log('👤 Usuario Firebase detectado:', firebaseUser?.uid || 'null');
        try {
          if (firebaseUser) {
            const savedAuth = localStorage.getItem('adminAuth') === 'true';
            const savedUser = localStorage.getItem('adminUser');
            
            if (!savedAuth || !savedUser) {
              dispatch({ type: 'SET_AUTHENTICATED', payload: true });
              const userDetails = await getUsuarioById(firebaseUser.uid);
              if (userDetails) {
                dispatch({ type: 'SET_USER', payload: userDetails });
                localStorage.setItem('adminUser', JSON.stringify(userDetails));
                localStorage.setItem('adminAuth', 'true');
              }
            } else {
              const parsedUser = JSON.parse(savedUser);
              dispatch({ type: 'SET_USER', payload: parsedUser });
              dispatch({ type: 'SET_AUTHENTICATED', payload: true });
            }
          } else {
            localStorage.removeItem('adminAuth');
            localStorage.removeItem('adminUser');
            // NO forzar la vista a 'client' - permitir navegación manual
            // localStorage.setItem('currentView', 'client');
            dispatch({ type: 'SET_AUTHENTICATED', payload: false });
            dispatch({ type: 'SET_USER', payload: null });
          }
        } catch (userError) {
          console.error('Error al procesar cambio de usuario:', userError);
          dispatch({ type: 'SET_ERROR', payload: 'Error de autenticación' });
          dispatch({ type: 'SET_AUTHENTICATED', payload: false });
          dispatch({ type: 'SET_USER', payload: null });
        } finally {
          setLoading(false);
          dispatch({ type: 'SET_LOADING', payload: false });
          if (timeoutId) {
            clearTimeout(timeoutId);
          }
        }
      });
    } catch (error) {
      console.error("Error al suscribirse a cambios de autenticación:", error);
      dispatch({ type: 'SET_ERROR', payload: 'Error de configuración de autenticación' });
      setLoading(false);
      dispatch({ type: 'SET_LOADING', payload: false });
    }

    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  }, [dispatch]);



  return { 
    isAuthenticated: state.isAuthenticated, 
    user: state.usuario, 
    loading: loading, 
    error: state.error 
  };
}; 