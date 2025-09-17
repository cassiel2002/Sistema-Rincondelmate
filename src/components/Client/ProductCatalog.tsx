import React, { useEffect, useState, useMemo, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppContext } from '../../context/AppContext';
import { useCart } from '../../hooks/useCart';
import { useTables } from '../../hooks/useTables';
import { getProductos, getCategorias } from '../../services/firebaseService';
import { Producto, Categoria } from '../../types';
import ClientLayout from '../Layout/ClientLayout';
import ProductCard from './ProductCard';
import Logo from '../Logo';


interface ProductCatalogProps {
  onBack: () => void;
  onViewCart: () => void;
}

const ProductCatalog: React.FC<ProductCatalogProps> = ({ onBack, onViewCart }) => {
  const { state, dispatch } = useAppContext();
  const { cart, addToCart, updateQuantity, getItemQuantity, totalItems } = useCart();
  const { mesaSeleccionada } = useTables();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [visibleRange, setVisibleRange] = useState({ start: 0, end: 20 });
  const containerRef = useRef<HTMLDivElement>(null);
  const categoryRefs = useRef<{ [key: string]: HTMLButtonElement | null }>({});

  useEffect(() => {
    const loadData = async () => {
      dispatch({ type: 'SET_LOADING', payload: true });
      try {
        const [productos, cats] = await Promise.all([
          getProductos(),
          getCategorias()
        ]);
        
        dispatch({ type: 'SET_PRODUCTOS', payload: productos });
        setCategorias(cats);
      } catch (error) {
        console.error('Error al cargar datos:', error);
      } finally {
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    };

    loadData();
  }, [dispatch]);

  const filteredProducts = useMemo(() => 
    selectedCategory === 'all' 
      ? state.productos 
      : state.productos.filter(p => p.categoriaId === selectedCategory),
    [selectedCategory, state.productos]
  );

  // Virtualización simple con Intersection Observer
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = parseInt(entry.target.getAttribute('data-index') || '0');
            setVisibleRange(prev => ({
              start: Math.max(0, index - 10),
              end: Math.min(filteredProducts.length, index + 30)
            }));
          }
        });
      },
      {
        root: containerRef.current,
        rootMargin: '100px',
        threshold: 0.1
      }
    );

    const sentinelElements = document.querySelectorAll('[data-sentinel]');
    sentinelElements.forEach(el => observer.observe(el));

    return () => observer.disconnect();
  }, [filteredProducts.length]);

  const visibleProducts = useMemo(() => 
    filteredProducts.slice(visibleRange.start, visibleRange.end),
    [filteredProducts, visibleRange]
  );

  const handleAddToCart = useCallback((producto: Producto) => {
    addToCart(producto, 1);
  }, [addToCart]);

  const handleUpdateQuantity = useCallback((productoId: string, cantidad: number) => {
    updateQuantity(productoId, cantidad);
  }, [updateQuantity]);

  // Navegación por teclado para categorías
  const handleCategoryKeyDown = useCallback((e: React.KeyboardEvent, categoryId: string) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setSelectedCategory(categoryId);
    }
  }, []);

  // Focus management para accesibilidad
  useEffect(() => {
    if (selectedCategory && categoryRefs.current[selectedCategory]) {
      categoryRefs.current[selectedCategory]?.focus();
    }
  }, [selectedCategory]);

  // Debug: Log del estado de la mesa seleccionada
  console.log('🔍 [ProductCatalog] mesaSeleccionada:', mesaSeleccionada);
  console.log('🔍 [ProductCatalog] localStorage mesaSeleccionada:', localStorage.getItem('tableMesaSeleccionada'));
  
  // Si no hay mesa seleccionada, mostrar mensaje y redirigir
  if (!mesaSeleccionada) {
    console.log('⚠️ [ProductCatalog] No hay mesa seleccionada, mostrando mensaje de error');
    return (
      <ClientLayout showBackButton onBack={onBack} title="Mesa No Seleccionada">
        <div className="max-w-md mx-auto text-center">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white bg-opacity-95 rounded-lg p-8 shadow-lg"
          >
            <div className="text-6xl mb-4" role="img" aria-label="Mesa no seleccionada">🪑</div>
            <h2 className="text-xl font-bold text-mate-800 mb-2">No hay mesa seleccionada</h2>
            <p className="text-mate-600 mb-4">Debes seleccionar una mesa antes de ver los productos</p>
            <button
              onClick={onBack}
              className="bg-yerba-500 hover:bg-yerba-600 text-white px-6 py-3 rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-yerba-500 focus:ring-offset-2"
              aria-label="Volver a selección de mesa"
            >
              Seleccionar Mesa
            </button>
          </motion.div>
        </div>
      </ClientLayout>
    );
  }

  return (
    <ClientLayout 
      showBackButton 
      onBack={onBack} 
      title={`Mesa ${mesaSeleccionada.numero} - Productos`}
    >
      {/* Modal transparente con fondo minimalista */}
      <div className="min-h-screen relative">
        {/* Fondo sutil y elegante */}
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900/20 via-slate-800/15 to-slate-900/20"></div>
        
        {/* Overlay de textura muy sutil */}
        <div className="absolute inset-0 bg-gradient-to-br from-white/5 via-transparent to-white/5"></div>
        
        {/* Contenido principal con efecto modal */}
        <div className="relative z-10 p-4">
          {/* Header con fondo transparente */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-4">
                <Logo size="md" animated={true} showText={false} />
                <div>
                  <h1 className="text-3xl font-bold text-white drop-shadow-lg">Productos</h1>
                  <p className="text-white/90 font-medium drop-shadow-md">Mesa {mesaSeleccionada.numero}</p>
                </div>
              </div>
              
              {/* Carrito flotante elegante */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={onViewCart}
                className="bg-white/20 backdrop-blur-md hover:bg-white/30 text-white px-6 py-3 rounded-2xl transition-all duration-300 flex items-center space-x-3 shadow-2xl hover:shadow-white/10 border border-white/20"
                aria-label={`Ver carrito con ${totalItems} items`}
              >
                <span className="text-xl" role="img" aria-label="Carrito de compras">🛒</span>
                <span className="font-semibold">{totalItems} items</span>
              </motion.button>
            </div>
          </motion.div>

          {/* Filtros de categorías con efecto glassmorphism */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-6 shadow-2xl border border-white/20">
              <h2 className="text-xl font-bold text-white mb-5 flex items-center drop-shadow-lg">
                <span className="mr-2">📋</span>
                Categorías
              </h2>
              <div 
                className="flex flex-wrap gap-3"
                role="tablist"
                aria-labelledby="categorias-heading"
              >
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setSelectedCategory('all')}
                  onKeyDown={(e) => handleCategoryKeyDown(e, 'all')}
                  ref={(el) => categoryRefs.current['all'] = el}
                  className={`px-5 py-3 rounded-2xl transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-white/50 focus:ring-offset-2 focus:ring-offset-transparent font-medium ${
                    selectedCategory === 'all'
                      ? 'bg-white/30 text-white shadow-lg border border-white/30'
                      : 'bg-white/10 text-white/90 hover:bg-white/20 hover:shadow-md border border-white/10'
                  }`}
                  role="tab"
                  aria-selected={selectedCategory === 'all'}
                  aria-label="Mostrar todas las categorías"
                >
                  Todas
                </motion.button>
                
                {categorias.map((categoria) => (
                  <motion.button
                    key={categoria.id}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setSelectedCategory(categoria.id)}
                    onKeyDown={(e) => handleCategoryKeyDown(e, categoria.id)}
                    ref={(el) => categoryRefs.current[categoria.id] = el}
                    className={`px-5 py-3 rounded-2xl transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-white/50 focus:ring-offset-2 focus:ring-offset-transparent font-medium ${
                      selectedCategory === categoria.id
                        ? 'bg-white/30 text-white shadow-lg border border-white/30'
                        : 'bg-white/10 text-white/90 hover:bg-white/20 hover:shadow-md border border-white/10'
                    }`}
                    role="tab"
                    aria-selected={selectedCategory === categoria.id}
                    aria-label={`Mostrar productos de ${categoria.nombre}`}
                  >
                    {categoria.nombre}
                  </motion.button>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Productos con virtualización optimizada */}
          {state.loading ? (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-16"
              role="status"
              aria-live="polite"
            >
              <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-8 shadow-2xl border border-white/20 max-w-md mx-auto">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  className="w-16 h-16 border-4 border-white/60 border-t-transparent rounded-full mx-auto mb-6"
                />
                <h3 className="text-xl font-bold text-white mb-2 drop-shadow-lg">Cargando productos</h3>
                <p className="text-white/80 drop-shadow-md">Preparando el catálogo para ti...</p>
              </div>
            </motion.div>
          ) : (
            <div 
              ref={containerRef}
              className="h-[600px] overflow-auto"
              style={{
                contain: 'strict',
                willChange: 'scroll-position'
              }}
              role="region"
              aria-label="Lista de productos"
              aria-live="polite"
            >
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {/* Spacer para altura total */}
                {visibleRange.start > 0 && (
                  <div 
                    style={{ height: `${visibleRange.start * 300}px` }}
                    className="col-span-full"
                    aria-hidden="true"
                  />
                )}
                
                <AnimatePresence>
                  {visibleProducts.map((producto, index) => {
                    const quantityInCart = getItemQuantity(producto.id);
                    const actualIndex = visibleRange.start + index;
                    
                    return (
                      <React.Fragment key={producto.id}>
                        <ProductCard
                          producto={producto}
                          onAddToCart={handleAddToCart}
                          onUpdateQuantity={handleUpdateQuantity}
                          quantityInCart={quantityInCart}
                          index={actualIndex}
                        />
                        
                        {/* Sentinel elements para virtualización */}
                        {index % 8 === 7 && (
                          <div 
                            data-sentinel 
                            data-index={actualIndex}
                            className="col-span-full h-1"
                            aria-hidden="true"
                          />
                        )}
                      </React.Fragment>
                    );
                  })}
                </AnimatePresence>
                
                {/* Spacer final */}
                {visibleRange.end < filteredProducts.length && (
                  <div 
                    style={{ height: `${(filteredProducts.length - visibleRange.end) * 300}px` }}
                    className="col-span-full"
                    aria-hidden="true"
                  />
                )}
              </div>
            </div>
          )}

          {/* Chatbot global se renderiza desde AppLayout */}
        </div>
      </div>
    </ClientLayout>
  );
};

export default ProductCatalog;