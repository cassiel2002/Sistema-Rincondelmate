import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface AdminTransitionWrapperProps {
  children: React.ReactNode;
  isVisible: boolean;
  transitionKey: string;
}

const AdminTransitionWrapper: React.FC<AdminTransitionWrapperProps> = ({ 
  children, 
  isVisible, 
  transitionKey 
}) => {
  return (
    <AnimatePresence mode="wait">
      {isVisible && (
        <motion.div
          key={transitionKey}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ 
            duration: 0.4,
            ease: "easeInOut"
          }}
          className="w-full"
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default AdminTransitionWrapper; 