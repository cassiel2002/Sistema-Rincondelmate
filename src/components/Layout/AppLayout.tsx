import React, { Suspense } from 'react';
import { motion } from 'framer-motion';
import { Toaster } from 'react-hot-toast';
import LoadingSpinner from '../UI/LoadingSpinner';
import ChatbotContainer from '../Client/Chatbot/ChatbotContainer';

interface AppLayoutProps {
  children: React.ReactNode;
  isTransitioning: boolean;
  showChatbot: boolean;
}

const AppLayout: React.FC<AppLayoutProps> = ({ 
  children, 
  isTransitioning, 
  showChatbot 
}) => {
  if (isTransitioning) {
    return (
      <div className="min-h-screen bg-admin-bg bg-cover bg-center bg-fixed">
        <div className="min-h-screen bg-black bg-opacity-50 flex items-center justify-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white bg-opacity-95 rounded-xl p-8 shadow-2xl"
          >
            <div className="flex flex-col items-center space-y-4">
              <div className="loading-spinner"></div>
              <div className="text-center">
                <h3 className="text-lg font-bold text-mate-800 mb-1">
                  Cargando sección
                </h3>
                <p className="text-mate-600 text-sm">
                  Preparando contenido...
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="App min-h-screen" style={{ background: 'transparent' }}>
      <Suspense fallback={<LoadingSpinner />}>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="min-h-screen"
        >
          {children}
        </motion.div>
      </Suspense>
      
      <Toaster position="top-right" />

      {showChatbot && (
        <ChatbotContainer />
      )}
    </div>
  );
};

export default AppLayout; 