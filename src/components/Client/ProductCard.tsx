import React, { useState, useCallback, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Plus, Minus, ShoppingCart } from 'lucide-react';
import { Producto } from '../../types';
import { useCart } from '../../hooks/useCart';
import OptimizedImage from '../UI/OptimizedImage';

interface ProductCardProps {
  producto: Producto;
  onAddToCart: (producto: Producto) => void;
  onUpdateQuantity: (productoId: string, cantidad: number) => void;
  quantityInCart: number;
  index: number;
}

const ProductCard = React.memo<ProductCardProps>(({
  producto,
  onAddToCart,
  onUpdateQuantity,
  quantityInCart,
  index
}) => {
  const { addToCart } = useCart();

  const handleAddToCart = useCallback(() => {
    onAddToCart(producto);
  }, [onAddToCart, producto]);

  const handleIncrement = useCallback(() => {
    onUpdateQuantity(producto.id, quantityInCart + 1);
  }, [onUpdateQuantity, producto.id, quantityInCart]);

  const handleDecrement = useCallback(() => {
    if (quantityInCart > 0) {
      onUpdateQuantity(producto.id, quantityInCart - 1);
    }
  }, [onUpdateQuantity, producto.id, quantityInCart]);

  const isInCart = quantityInCart > 0;

  // Optimización: Memoizar el precio formateado
  const formattedPrice = useMemo(() => 
    `$${producto.precio.toFixed(2)}`, 
    [producto.precio]
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -20, scale: 0.9 }}
      transition={{ 
        delay: index * 0.05,
        duration: 0.3,
        ease: "easeOut"
      }}
      whileHover={{ 
        y: -12,
        scale: 1.05,
        transition: { duration: 0.3, ease: "easeOut" }
      }}
      className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl hover:shadow-white/20 overflow-hidden transform-gpu border border-white/30"
      style={{
        contain: 'layout style paint',
        willChange: 'transform'
      }}
    >
      {/* Imagen optimizada con overlay mejorado */}
      <div className="relative h-56 bg-gradient-to-br from-gray-100 to-gray-200 overflow-hidden">
        <OptimizedImage
          src={producto.imagen || ''}
          alt={producto.nombre}
          className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
          priority={index < 8} // Prioridad para las primeras 8 imágenes
          sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
        />
        
        {/* Overlay sutil en hover */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 hover:opacity-100 transition-opacity duration-300"></div>
        
        {/* Badge de precio mejorado */}
        <div className="absolute top-4 right-4 bg-gradient-to-r from-mate-600 to-mate-700 text-white px-4 py-2 rounded-2xl text-sm font-bold shadow-xl border border-mate-500/30">
          {formattedPrice}
        </div>
      </div>

      {/* Contenido mejorado */}
      <div className="p-6">
        <h3 className="text-xl font-bold text-mate-800 mb-3 line-clamp-2 leading-tight">
          {producto.nombre}
        </h3>
        
        <p className="text-mate-600 text-sm mb-6 line-clamp-3 leading-relaxed">
          {producto.descripcion}
        </p>

        {/* Controles de cantidad mejorados */}
        <div className="flex items-center justify-between">
          {isInCart ? (
            <div className="flex items-center space-x-3">
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={handleDecrement}
                className="w-12 h-12 bg-gradient-to-r from-red-100 to-red-200 hover:from-red-200 hover:to-red-300 text-red-700 rounded-2xl flex items-center justify-center transition-all duration-200 shadow-lg hover:shadow-xl border border-red-200"
                aria-label="Reducir cantidad"
              >
                <Minus className="w-6 h-6" />
              </motion.button>
              
              <span className="text-2xl font-bold text-mate-800 min-w-[4rem] text-center bg-mate-50 px-4 py-3 rounded-2xl border border-mate-200 shadow-md">
                {quantityInCart}
              </span>
              
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={handleIncrement}
                className="w-12 h-12 bg-gradient-to-r from-green-100 to-green-200 hover:from-green-200 hover:to-green-300 text-green-700 rounded-2xl flex items-center justify-center transition-all duration-200 shadow-lg hover:shadow-xl border border-green-200"
                aria-label="Aumentar cantidad"
              >
                <Plus className="w-6 h-6" />
              </motion.button>
            </div>
          ) : (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleAddToCart}
              className="flex items-center space-x-3 bg-gradient-to-r from-mate-600 to-mate-700 hover:from-mate-700 hover:to-mate-800 text-white px-8 py-4 rounded-2xl transition-all duration-300 shadow-xl hover:shadow-2xl border border-mate-500/30 w-full justify-center font-semibold text-lg"
              aria-label={`Agregar ${producto.nombre} al carrito`}
            >
              <ShoppingCart className="w-6 h-6" />
              <span>Agregar al Carrito</span>
            </motion.button>
          )}
        </div>
      </div>
    </motion.div>
  );
}, (prevProps, nextProps) => {
  // Optimización: Comparación personalizada para evitar re-renders innecesarios
  return (
    prevProps.producto.id === nextProps.producto.id &&
    prevProps.quantityInCart === nextProps.quantityInCart &&
    prevProps.producto.nombre === nextProps.producto.nombre &&
    prevProps.producto.precio === nextProps.producto.precio &&
    prevProps.producto.imagen === nextProps.producto.imagen &&
    prevProps.index === nextProps.index
  );
});

ProductCard.displayName = 'ProductCard';

export default ProductCard; 