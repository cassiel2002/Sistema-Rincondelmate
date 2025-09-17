import React from 'react';
import { motion } from 'framer-motion';
import Logo from '../Logo';

interface ClientLayoutProps {
  children: React.ReactNode;
  showBackButton?: boolean;
  onBack?: () => void;
  title?: string;
}

const ClientLayout: React.FC<ClientLayoutProps> = ({ 
  children, 
  showBackButton = false, 
  onBack, 
  title 
}) => {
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
      className="min-h-screen bg-client-bg bg-cover bg-center bg-fixed"
    >
      {/* Overlay mejorado para mejor legibilidad */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.2 }}
        className="min-h-screen bg-gradient-to-br from-black/30 via-black/40 to-black/50"
      >
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ 
            delay: 0.3, 
            duration: 0.8, 
            ease: [0.25, 0.46, 0.45, 0.94],
            type: "spring",
            stiffness: 100,
            damping: 20
          }}
          className="container mx-auto px-4 py-6"
        >
          {/* Header mejorado */}
          {(showBackButton || title) && (
            <motion.div 
              initial={{ opacity: 0, y: -30, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ 
                delay: 0.4, 
                duration: 0.7, 
                ease: [0.25, 0.46, 0.45, 0.94],
                type: "spring",
                stiffness: 120,
                damping: 15
              }}
              className="flex items-center justify-between mb-8"
            >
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
              
              {title && (
                <motion.h1 
                  initial={{ opacity: 0, scale: 0.9, y: -10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ 
                    delay: 0.5, 
                    duration: 0.7, 
                    ease: [0.25, 0.46, 0.45, 0.94],
                    type: "spring",
                    stiffness: 100,
                    damping: 15
                  }}
                  className="text-2xl md:text-3xl font-display font-bold text-white text-shadow-lg"
                >
                  {title}
                </motion.h1>
              )}
            </motion.div>
          )}

          {/* Logo mejorado con animaciones más fluidas */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.8, y: 20, rotateY: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0, rotateY: 0 }}
            transition={{ 
              delay: 0.4, 
              duration: 0.8, 
              ease: [0.25, 0.46, 0.45, 0.94],
              type: "spring",
              stiffness: 100,
              damping: 20
            }}
            className="text-center mb-6"
          >
            <motion.div 
              whileHover={{ 
                scale: 1.02,
                rotateY: 2,
                transition: { duration: 0.2 }
              }}
              whileTap={{ 
                scale: 0.98,
                transition: { duration: 0.1 }
              }}
              className="inline-flex items-center justify-center bg-white/10 backdrop-blur-sm px-6 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 border border-white/20"
            >
              <Logo 
                size="md" 
                animated={true} 
                className="text-white"
                showText={true}
              />
            </motion.div>
          </motion.div>

          {/* Content con animación mejorada */}
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ 
              delay: 0.7, 
              duration: 0.8,
              ease: [0.25, 0.46, 0.45, 0.94],
              type: "spring",
              stiffness: 100,
              damping: 20
            }}
          >
            {children}
          </motion.div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
};

export default ClientLayout;