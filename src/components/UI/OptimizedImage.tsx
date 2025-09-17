import React, { useState, useCallback, useMemo } from 'react';
import { motion } from 'framer-motion';

interface OptimizedImageProps {
  src: string;
  alt: string;
  className?: string;
  placeholder?: string;
  fallback?: string;
  onLoad?: () => void;
  onError?: () => void;
  priority?: boolean;
  sizes?: string;
}

const OptimizedImage: React.FC<OptimizedImageProps> = ({
  src,
  alt,
  className = '',
  placeholder,
  fallback,
  onLoad,
  onError,
  priority = false,
  sizes = '100vw'
}) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [currentSrc, setCurrentSrc] = useState(src);

  // Placeholder optimizado
  const defaultPlaceholder = useMemo(() => 
    'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDIwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIyMDAiIGhlaWdodD0iMjAwIiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik0xMDAgMTEwQzExMC41IDExMCAxMTkgMTAxLjUgMTE5IDkxQzExOSA4MC41IDExMC41IDcyIDEwMCA3MkM4OS41IDcyIDgxIDgwLjUgODEgOTFDODEgMTAxLjUgODkuNSAxMTAgMTAwIDExMFoiIGZpbGw9IiM5Q0EzQUYiLz4KPHBhdGggZD0iTTEwMCAxMzhDMTEwLjUgMTM4IDExOSAxMjkuNSAxMTkgMTE5QzExOSAxMDguNSAxMTAuNSAxMDAgMTAwIDEwMEM4OS41IDEwMCA4MSAxMDguNSA4MSAxMTlDOC4xIDEyOS41IDg5LjUgMTM4IDEwMCAxMzhaIiBmaWxsPSIjOUNBM0FGIi8+Cjwvc3ZnPgo=',
    []
  );

  const handleImageLoad = useCallback(() => {
    setImageLoaded(true);
    onLoad?.();
  }, [onLoad]);

  const handleImageError = useCallback(() => {
    setImageError(true);
    setImageLoaded(true);
    
    // Intentar con fallback si existe
    if (fallback && currentSrc !== fallback) {
      setCurrentSrc(fallback);
      setImageError(false);
      setImageLoaded(false);
    }
    
    onError?.();
  }, [fallback, currentSrc, onError]);

  const finalSrc = imageError ? (fallback || defaultPlaceholder) : currentSrc;
  const showPlaceholder = !imageLoaded || imageError;

  return (
    <div className={`relative overflow-hidden ${className}`}>
      {/* Placeholder/Skeleton */}
      {showPlaceholder && (
        <motion.div
          className="absolute inset-0 bg-gray-200 animate-pulse"
          initial={{ opacity: 1 }}
          animate={{ opacity: imageLoaded ? 0 : 1 }}
          transition={{ duration: 0.3 }}
          style={{
            contain: 'layout style paint',
            willChange: 'opacity'
          }}
        />
      )}
      
      {/* Imagen optimizada */}
      <motion.img
        src={finalSrc}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        sizes={sizes}
        onLoad={handleImageLoad}
        onError={handleImageError}
        className={`w-full h-full object-cover transition-opacity duration-300 ${
          imageLoaded ? 'opacity-100' : 'opacity-0'
        } ${className}`}
        style={{
          contain: 'layout style paint',
          willChange: 'opacity'
        }}
        decoding="async"
        fetchPriority={priority ? 'high' : 'auto'}
      />
    </div>
  );
};

export default React.memo(OptimizedImage); 