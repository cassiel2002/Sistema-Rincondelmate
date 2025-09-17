import React from 'react';
import { motion } from 'framer-motion';
import logoImage from '../assets/logo.jpeg';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  animated?: boolean;
  className?: string;
  showText?: boolean;
}

const Logo: React.FC<LogoProps> = ({ 
  size = 'md', 
  animated = true, 
  className = '',
  showText = true 
}) => {
  const sizeClasses = {
    sm: 'w-12 h-12',
    md: 'w-16 h-16',
    lg: 'w-20 h-20',
    xl: 'w-24 h-24'
  };

  const textSizes = {
    sm: { title: 'text-sm', subtitle: 'text-xs' },
    md: { title: 'text-base', subtitle: 'text-sm' },
    lg: { title: 'text-lg', subtitle: 'text-base' },
    xl: { title: 'text-xl', subtitle: 'text-lg' }
  };

  const LogoContent = () => {
    return (
      <div className={`flex flex-col items-center ${className}`}>
        <div className={`${sizeClasses[size]} flex items-center justify-center`}>
          <img 
            src={logoImage} 
            alt="El Rincón del Mate" 
            className="w-full h-full object-contain drop-shadow-sm"
          />
        </div>
        
        {showText && (
          <motion.div 
            className="text-center mt-1"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <h2 className={`font-display font-bold text-white ${textSizes[size].title} drop-shadow-md`}>
              EL RINCÓN
            </h2>
            <p className={`text-mate-100 -mt-1 ${textSizes[size].subtitle} drop-shadow-md`}>
              DEL MATE
            </p>
          </motion.div>
        )}
      </div>
    );
  };

  if (animated) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.8, rotateY: -15 }}
        animate={{ opacity: 1, scale: 1, rotateY: 0 }}
        transition={{ 
          duration: 0.8, 
          ease: [0.25, 0.46, 0.45, 0.94],
          type: "spring",
          stiffness: 100,
          damping: 15
        }}
        whileHover={{ 
          scale: 1.02,
          transition: { 
            duration: 0.2,
            ease: "easeOut"
          }
        }}
        whileTap={{ 
          scale: 0.98,
          transition: { duration: 0.1 }
        }}
      >
        <LogoContent />
      </motion.div>
    );
  }

  return <LogoContent />;
};

export default React.memo(Logo); 