import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LogOut, Home, ShoppingCart, Package, BarChart3, Calculator } from 'lucide-react';
import { signOut } from 'firebase/auth';
import { auth } from '../config/firebase';
import { useStore } from '../store/useStore';
import PWAInstallPrompt from './PWAInstallPrompt';

interface LayoutProps {
  children: React.ReactNode;
  currentPage: string;
  onPageChange: (page: string) => void;
}

const Layout: React.FC<LayoutProps> = ({ children, currentPage, onPageChange }) => {
  const { user } = useStore();

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home, shortLabel: 'Dash' },
    { id: 'pedidos', label: 'Para Llevar', icon: ShoppingCart, shortLabel: 'Llevar' },
    { id: 'productos', label: 'Productos', icon: Package, shortLabel: 'Prod' },
    { id: 'costos', label: 'Calculadora', icon: Calculator, shortLabel: 'Costos' },
    { id: 'ventas', label: 'Ventas', icon: BarChart3, shortLabel: 'Ventas' },
  ];

  return (
    <div className="min-h-screen">
      {/* Header */}
      <motion.header
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className="glass border-b-0 rounded-b-none shadow-elevated"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16 sm:h-20">
            <motion.div 
              className="logo-container"
              whileHover={{ scale: 1.02 }}
              transition={{ type: "spring", stiffness: 400, damping: 10 }}
            >
              <img 
                src="https://i.ibb.co/bpXCTBw/logo-rincon-mate.jpg" 
                alt="Rincón del Mate" 
                className="logo-image w-8 h-8 sm:w-10 sm:h-10"
              />
              <h1 className="logo-text text-sm sm:text-lg">Rincón del Mate</h1>
            </motion.div>
            
            <div className="flex items-center space-x-2 sm:space-x-6">
              <motion.span 
                className="text-slate-100 text-xs sm:text-sm font-medium bg-slate-700 bg-opacity-50 px-2 sm:px-4 py-1 sm:py-2 rounded-full border border-slate-600 hidden sm:block"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
              >
                {user?.email}
              </motion.span>
              <motion.button
                whileHover={{ scale: 1.02, y: -1 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleLogout}
                className="btn-secondary bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600 text-xs sm:text-sm px-2 sm:px-4 py-1 sm:py-2"
                transition={{ type: "spring", stiffness: 400, damping: 10 }}
              >
                <LogOut className="h-3 w-3 sm:h-4 sm:w-4" />
                <span className="hidden sm:inline">Salir</span>
              </motion.button>
            </div>
          </div>
        </div>
      </motion.header>

      {/* Navigation */}
      <motion.nav
        initial={{ x: -100, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.3, ease: "easeOut", delay: 0.1 }}
        className="glass-light shadow-professional border-b border-slate-600 border-opacity-30"
      >
        <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-8">
          <div className="flex space-x-1 sm:space-x-8 overflow-x-auto scrollbar-hide">
            {menuItems.map((item, index) => {
              const Icon = item.icon;
              const isActive = currentPage === item.id;
              
              return (
                <motion.button
                  key={item.id}
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 + index * 0.05, duration: 0.3 }}
                  whileHover={{ scale: 1.02, y: -1 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => onPageChange(item.id)}
                  className={`flex flex-col sm:flex-row items-center space-y-1 sm:space-y-0 sm:space-x-3 px-3 sm:px-6 py-2 sm:py-4 text-xs sm:text-sm font-medium transition-all duration-200 whitespace-nowrap ${
                    isActive
                      ? 'text-blue-200 border-b-2 sm:border-b-2 border-blue-300 bg-blue-800 bg-opacity-30 rounded-t-xl sm:rounded-t-xl shadow-lg'
                      : 'text-slate-200 hover:text-blue-200 hover:bg-slate-700 hover:bg-opacity-30 rounded-xl'
                  }`}
                >
                  <Icon className={`h-4 w-4 sm:h-5 sm:w-5 ${isActive ? 'text-blue-300' : 'text-slate-300'}`} />
                  <span className="font-semibold text-center">
                    <span className="sm:hidden">{item.shortLabel}</span>
                    <span className="hidden sm:inline">{item.label}</span>
                  </span>
                </motion.button>
              );
            })}
          </div>
        </div>
      </motion.nav>

      {/* Main Content with Page Transitions */}
      <AnimatePresence mode="wait">
        <motion.main
          key={currentPage}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2, ease: "easeInOut" }}
          className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-8 py-4 sm:py-8"
        >
          {children}
        </motion.main>
      </AnimatePresence>

      {/* PWA Install Prompt */}
      <PWAInstallPrompt />
    </div>
  );
};

export default Layout;