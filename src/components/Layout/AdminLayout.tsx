import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LogOut, User } from 'lucide-react';
import { useAuthContext } from '../../context/AuthContext';
import { useNavigation } from '../../hooks/useNavigation';
import { logoutAdmin } from '../../services/firebaseService';
import { clearTableCache } from '../../context/TableContext';
import Logo from '../Logo';

interface AdminLayoutProps {
  children: React.ReactNode;
  showBackButton?: boolean;
  onBack?: () => void;
  title?: string;
}

const AdminLayout: React.FC<AdminLayoutProps> = ({ 
  children, 
  showBackButton = false, 
  onBack, 
  title 
}) => {
  const { state: authState, dispatch: authDispatch } = useAuthContext();
  const { navigateToClient } = useNavigation();

  const handleLogout = async () => {
    try {
      await logoutAdmin();
      
      // Limpiar localStorage
      localStorage.removeItem('adminAuth');
      localStorage.removeItem('adminUser');
      localStorage.setItem('currentView', 'client');
      
      // Limpiar cache de mesas al cerrar sesión de admin
      clearTableCache();
      
      // Actualizar contexto de autenticación
      authDispatch({ type: 'SET_AUTHENTICATED', payload: false });
      authDispatch({ type: 'SET_USER', payload: null });
      
      // Navegar al cliente
      navigateToClient();
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ 
        duration: 0.6, 
        ease: [0.25, 0.46, 0.45, 0.94],
        type: "spring",
        stiffness: 100,
        damping: 20
      }}
      className="min-h-screen bg-admin-bg bg-cover bg-center bg-fixed"
    >
      {/* Overlay mejorado */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.2 }}
        className="min-h-screen bg-gradient-to-br from-black/40 via-black/50 to-black/60"
      >
        <div className="container mx-auto px-4 py-6">
          {/* Header mejorado con información del admin */}
          <motion.div 
            initial={{ opacity: 0, y: -30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ 
              delay: 0.3, 
              duration: 0.8, 
              ease: [0.25, 0.46, 0.45, 0.94],
              type: "spring",
              stiffness: 120,
              damping: 15
            }}
            className="flex items-center justify-between mb-8 glass-effect-strong rounded-2xl p-6 shadow-large backdrop-blur-sm"
          >
            <div className="flex items-center space-x-4">
              {showBackButton && (
                <motion.button
                  onClick={onBack}
                  whileHover={{ 
                    scale: 1.05, 
                    x: -3,
                    transition: { duration: 0.2 }
                  }}
                  whileTap={{ 
                    scale: 0.95,
                    transition: { duration: 0.1 }
                  }}
                  className="flex items-center space-x-3 text-white hover:text-mate-100 transition-all-smooth glass-effect px-4 py-2 rounded-xl hover-glow backdrop-blur-sm"
                >
                  <motion.svg 
                    className="w-6 h-6" 
                    fill="none" 
                    stroke="currentColor" 
                    viewBox="0 0 24 24"
                    whileHover={{ x: -2 }}
                    transition={{ duration: 0.2 }}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </motion.svg>
                  <span className="font-medium">Volver</span>
                </motion.button>
              )}
              
              <div className="flex items-center space-x-4">
                <Logo size="sm" animated={true} showText={false} />
                <div>
                  <motion.h2 
                    className="text-xl font-display font-bold text-white text-shadow"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ 
                      delay: 0.4, 
                      duration: 0.6,
                      ease: [0.25, 0.46, 0.45, 0.94]
                    }}
                  >
                    Panel de Administración
                  </motion.h2>
                  {title && (
                    <motion.p 
                      className="text-sm text-mate-100 text-shadow"
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ 
                        delay: 0.5, 
                        duration: 0.6,
                        ease: [0.25, 0.46, 0.45, 0.94]
                      }}
                    >
                      {title}
                    </motion.p>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-2 sm:space-x-4">
              <AnimatePresence>
                {authState.usuario && (
                  <motion.div 
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ 
                      duration: 0.5,
                      ease: [0.25, 0.46, 0.45, 0.94]
                    }}
                    className="flex items-center space-x-2 text-white glass-effect px-3 py-2 rounded-xl backdrop-blur-sm"
                  >
                    <User className="w-5 h-5" />
                    <span className="font-medium text-sm sm:text-base">{authState.usuario.nombre}</span>
                  </motion.div>
                )}
              </AnimatePresence>
              
              <motion.button
                onClick={handleLogout}
                whileHover={{ 
                  scale: 1.05,
                  transition: { duration: 0.2 }
                }}
                whileTap={{ 
                  scale: 0.95,
                  transition: { duration: 0.1 }
                }}
                className="flex items-center space-x-2 text-red-300 hover:text-red-200 transition-all-smooth glass-effect px-4 py-2 rounded-xl hover:bg-red-500/20 backdrop-blur-sm"
              >
                <LogOut className="w-5 h-5" />
                <span className="font-medium text-sm sm:text-base">Salir</span>
              </motion.button>
            </div>
          </motion.div>

          {/* Content con animación mejorada */}
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ 
              delay: 0.6, 
              duration: 0.8, 
              ease: [0.25, 0.46, 0.45, 0.94],
              type: "spring",
              stiffness: 100,
              damping: 20
            }}
          >
            {children}
          </motion.div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default AdminLayout;