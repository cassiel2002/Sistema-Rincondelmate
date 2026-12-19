import React, { useState, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Edit, Trash2, Package, X, Save, Search, ChevronDown } from 'lucide-react';
import { useStore } from '../store/useStore';
import { Producto, ProductoCategoria } from '../types';
import { addProducto, updateProducto, deleteProducto } from '../services/firebase';

// Componente de producto individual optimizado para móviles
const ProductoCard = React.memo<{
  producto: Producto;
  onEdit: (producto: Producto) => void;
  onDelete: (id: string) => void;
}>(({ producto, onEdit, onDelete }) => (
  <motion.div
    key={producto.id}
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.2 }}
    className="bg-slate-700 bg-opacity-50 rounded-lg p-3 sm:p-4 border border-slate-600 hover:border-slate-500 transition-all"
  >
    <div className="flex items-start justify-between mb-2">
      <div className="flex-1 min-w-0">
        <h3 className="text-sm sm:text-base font-bold text-green-100 truncate">{producto.nombre}</h3>
        <p className="text-lg sm:text-xl font-bold text-green-400">${producto.precio.toFixed(2)}</p>
      </div>
      <div className="flex space-x-1 sm:space-x-2 ml-2">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          transition={{ duration: 0.1 }}
          onClick={() => onEdit(producto)}
          className="p-1.5 sm:p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors"
        >
          <Edit className="h-3 w-3 sm:h-4 sm:w-4" />
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          transition={{ duration: 0.1 }}
          onClick={() => onDelete(producto.id)}
          className="p-1.5 sm:p-2 bg-red-600 hover:bg-red-700 text-white rounded-md transition-colors"
        >
          <Trash2 className="h-3 w-3 sm:h-4 sm:w-4" />
        </motion.button>
      </div>
    </div>
    
    <div className="flex items-center justify-between gap-2">
      <p className="text-xs sm:text-sm text-green-300">
        📦 {producto.stock !== undefined ? producto.stock : 0} unidades
      </p>
      <div className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium transition-colors ${
        (producto.stock !== undefined && producto.stock > 10)
          ? 'bg-green-600 bg-opacity-20 text-green-400 border border-green-600'
          : (producto.stock !== undefined && producto.stock > 0)
          ? 'bg-yellow-600 bg-opacity-20 text-yellow-400 border border-yellow-600'
          : 'bg-red-600 bg-opacity-20 text-red-400 border border-red-600'
      }`}>
        {(producto.stock !== undefined && producto.stock > 10) ? '✓' : (producto.stock !== undefined && producto.stock > 0) ? '⚠' : '✗'}
      </div>
    </div>
  </motion.div>
));

const Productos: React.FC = () => {
  const { productos, addProducto: addProductoStore, updateProducto: updateProductoStore, deleteProducto: deleteProductoStore } = useStore();
  
  const [showModal, setShowModal] = useState(false);
  const [editingProducto, setEditingProducto] = useState<Producto | null>(null);
  const [formData, setFormData] = useState({
    nombre: '',
    precio: '',
    stock: '',
    categoria: 'Bebidas' as ProductoCategoria
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategoria, setSelectedCategoria] = useState<ProductoCategoria | 'Todas'>('Todas');
  const [categoriasAbiertas, setCategoriasAbiertas] = useState<Set<ProductoCategoria>>(new Set());

  const categorias: ProductoCategoria[] = ['Meriendas', 'Bebidas', 'Infusiones', 'Comidas saladas', 'Masas dulces', 'Otros'];

  // Memoizar las funciones para evitar re-renders
  const handleOpenModal = useCallback((producto?: Producto) => {
    if (producto) {
      setEditingProducto(producto);
      const stockValue = producto.stock !== undefined && producto.stock !== null 
        ? producto.stock.toString() 
        : '';
      
      setFormData({
        nombre: producto.nombre,
        precio: producto.precio.toString(),
        stock: stockValue,
        categoria: producto.categoria
      });
    } else {
      setEditingProducto(null);
      setFormData({ 
        nombre: '', 
        precio: '', 
        stock: '', 
        categoria: 'Bebidas' 
      });
    }
    setShowModal(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setShowModal(false);
    setEditingProducto(null);
    setFormData({ 
      nombre: '', 
      precio: '', 
      stock: '', 
      categoria: 'Bebidas' 
    });
  }, []);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.nombre.trim() || !formData.precio.trim()) {
      alert('El nombre y precio son obligatorios');
      return;
    }

    const precio = parseFloat(formData.precio);
    if (isNaN(precio) || precio <= 0) {
      alert('El precio debe ser un número válido mayor a 0');
      return;
    }

    let stock: number | undefined = undefined;
    if (formData.stock.trim() !== '') {
      const stockValue = parseInt(formData.stock);
      if (isNaN(stockValue) || stockValue < 0) {
        alert('El stock debe ser un número entero válido mayor o igual a 0');
        return;
      }
      stock = stockValue;
    } else {
      stock = 0;
    }

    const productoData = {
      nombre: formData.nombre.trim(),
      precio,
      stock,
      categoria: formData.categoria
    };

    try {
      if (editingProducto) {
        const updatedProducto = { ...editingProducto, ...productoData };
        await updateProducto(updatedProducto);
        updateProductoStore(updatedProducto);
      } else {
        const docRef = await addProducto(productoData);
        addProductoStore({ id: docRef.id, ...productoData });
      }
      
      handleCloseModal();
    } catch (error) {
      console.error('Error saving producto:', error);
      alert('Error al guardar el producto');
    }
  }, [formData, editingProducto, addProductoStore, updateProductoStore, handleCloseModal]);

  const handleDelete = useCallback(async (id: string) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar este producto?')) {
      try {
        await deleteProducto(id);
        deleteProductoStore(id);
      } catch (error) {
        console.error('Error deleting producto:', error);
      }
    }
  }, [deleteProductoStore]);

  // Filtrar productos por búsqueda y categoría
  const filteredProductos = useMemo(() => {
    return productos.filter(producto => {
      const matchesSearch = producto.nombre.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategoria = selectedCategoria === 'Todas' || producto.categoria === selectedCategoria;
      return matchesSearch && matchesCategoria;
    });
  }, [productos, searchTerm, selectedCategoria]);

  // Agrupar productos por categoría para mostrar
  const productosPorCategoria = useMemo(() => {
    const grouped = filteredProductos.reduce((acc, producto) => {
      if (!acc[producto.categoria]) {
        acc[producto.categoria] = [];
      }
      acc[producto.categoria].push(producto);
      return acc;
    }, {} as Record<ProductoCategoria, Producto[]>);

    return Object.entries(grouped).sort(([a], [b]) => a.localeCompare(b));
  }, [filteredProductos]);

  // Memoizar las funciones de categoría para evitar recálculos
  const categoriaIcons = useMemo(() => ({
    'Meriendas': '🍽️',
    'Bebidas': '🥤',
    'Infusiones': '🫖',
    'Comidas saladas': '🥪',
    'Masas dulces': '🥐',
    'Otros': '🍟'
  }), []);

  const getCategoriaIcon = useCallback((categoria: ProductoCategoria) => {
    return categoriaIcons[categoria] || '📦';
  }, [categoriaIcons]);

  const toggleCategoria = useCallback((categoria: ProductoCategoria) => {
    setCategoriasAbiertas(prev => {
      const newSet = new Set(prev);
      if (newSet.has(categoria)) {
        newSet.delete(categoria);
      } else {
        newSet.add(categoria);
      }
      return newSet;
    });
  }, []);

  const expandirTodas = useCallback(() => {
    setCategoriasAbiertas(new Set(categorias));
  }, [categorias]);

  const colapsarTodas = useCallback(() => {
    setCategoriasAbiertas(new Set());
  }, []);

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <motion.div 
          className="flex items-center space-x-3"
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Package className="h-8 w-8 text-green-400" />
          <h1 className="text-2xl sm:text-3xl font-bold text-green-100">Gestión de Productos</h1>
        </motion.div>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          transition={{ duration: 0.1 }}
          onClick={() => handleOpenModal()}
          className="btn-primary w-full sm:w-auto"
        >
          <Plus className="h-5 w-5" />
          <span>Nuevo Producto</span>
        </motion.button>
      </div>

      {/* Filtros y búsqueda */}
      <div className="card">
        <div className="flex flex-col gap-4">
          {/* Búsqueda */}
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-green-400" />
              <input
                type="text"
                placeholder="Buscar productos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field w-full pl-10"
              />
            </div>
          </div>

          {/* Filtro por categoría */}
          <div className="flex-shrink-0">
            <select
              value={selectedCategoria}
              onChange={(e) => setSelectedCategoria(e.target.value as ProductoCategoria | 'Todas')}
              className="input-field w-full sm:min-w-[200px]"
            >
              <option value="Todas">Todas las categorías</option>
              {categorias.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Estadísticas */}
        <div className="mt-4 pt-4 border-t border-green-700">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="text-center p-3 bg-green-800 bg-opacity-20 rounded-lg border border-green-700">
              <p className="text-green-200 text-sm font-medium">Total Productos</p>
              <p className="text-xl sm:text-2xl font-bold text-green-400">{productos.length}</p>
            </div>
            
            <div className="text-center p-3 bg-green-800 bg-opacity-20 rounded-lg border border-green-700">
              <p className="text-green-200 text-sm font-medium">Filtrados</p>
              <p className="text-xl sm:text-2xl font-bold text-green-400">{filteredProductos.length}</p>
            </div>
            
            <div className="text-center p-3 bg-green-800 bg-opacity-20 rounded-lg border border-green-700">
              <p className="text-green-200 text-sm font-medium">Categorías</p>
              <p className="text-lg font-bold text-green-400">{productosPorCategoria.length}</p>
            </div>
          </div>
          
          <div className="mt-3 text-center">
            <p className="text-green-200 text-sm">
              {selectedCategoria !== 'Todas' && `Filtrado por: ${selectedCategoria}`}
            </p>
          </div>
        </div>
      </div>

      {/* Botones para expandir/colapsar todas */}
      {productosPorCategoria.length > 0 && (
        <div className="flex gap-2 mb-4">
          <button
            onClick={expandirTodas}
            className="btn-secondary text-xs sm:text-sm py-1.5 sm:py-2 px-3 sm:px-4"
          >
            Expandir todas
          </button>
          <button
            onClick={colapsarTodas}
            className="btn-secondary text-xs sm:text-sm py-1.5 sm:py-2 px-3 sm:px-4"
          >
            Colapsar todas
          </button>
        </div>
      )}

      {/* Lista de productos agrupados por categoría con pestañas colapsables */}
      {productosPorCategoria.length > 0 ? (
        <div className="space-y-3 sm:space-y-4">
          {productosPorCategoria.map(([categoria, productosCategoria]) => {
            const isOpen = categoriasAbiertas.has(categoria as ProductoCategoria);
            
            return (
              <div key={categoria} className="card">
                {/* Header de categoría clickeable */}
                <motion.button
                  onClick={() => toggleCategoria(categoria as ProductoCategoria)}
                  className="w-full flex items-center justify-between p-3 sm:p-4 hover:bg-green-800 hover:bg-opacity-20 rounded-lg transition-colors"
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                >
                  <div className="flex items-center space-x-2 sm:space-x-3">
                    <span className="text-xl sm:text-2xl">{getCategoriaIcon(categoria as ProductoCategoria)}</span>
                    <h2 className="text-base sm:text-lg font-bold text-green-100">{categoria}</h2>
                    <span className="text-xs sm:text-sm text-green-300 bg-green-800 bg-opacity-50 px-2 py-1 rounded-full">
                      {productosCategoria.length}
                    </span>
                  </div>
                  
                  <motion.div
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <ChevronDown className="h-5 w-5 sm:h-6 sm:w-6 text-green-400" />
                  </motion.div>
                </motion.button>

                {/* Contenido colapsable */}
                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 pt-3 sm:pt-4">
                        {productosCategoria.map((producto) => (
                          <ProductoCard
                            key={producto.id}
                            producto={producto}
                            onEdit={handleOpenModal}
                            onDelete={handleDelete}
                          />
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      ) : (
        <motion.div 
          className="text-center py-12"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
        >
          <Package className="h-16 w-16 text-green-600 mx-auto mb-4" />
          <p className="text-green-300 text-lg">No se encontraron productos</p>
          <p className="text-green-400 text-sm">
            {searchTerm || selectedCategoria !== 'Todas' 
              ? 'Intenta cambiar los filtros de búsqueda' 
              : 'Agrega tu primer producto para comenzar'
            }
          </p>
        </motion.div>
      )}

      {/* Modal */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-2 sm:p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.2 }}
              className="card w-full max-w-sm sm:max-w-md max-h-[85vh] sm:max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-green-100">
                  {editingProducto ? 'Editar Producto' : 'Nuevo Producto'}
                </h2>
                <button
                  onClick={handleCloseModal}
                  className="p-2 hover:bg-green-800 rounded-lg transition-colors"
                >
                  <X className="h-5 w-5 text-green-200" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-green-200 mb-2">
                    Nombre del Producto
                  </label>
                  <input
                    type="text"
                    value={formData.nombre}
                    onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                    className="input-field w-full"
                    placeholder="Ej: Café Americano"
                    required
                  />
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-green-200 mb-2">
                      Precio
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.precio}
                      onChange={(e) => setFormData({ ...formData, precio: e.target.value })}
                      className="input-field w-full"
                      placeholder="0.00"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-green-200 text-sm font-medium mb-2">
                      📦 Stock <span className="text-green-400 text-xs">(opcional)</span>
                    </label>
                    <input
                      type="number"
                      value={formData.stock}
                      onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                      className="input-field w-full"
                      placeholder="Dejar vacío para stock 0"
                      min="0"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-green-200 mb-2">
                    Categoría
                  </label>
                  <select
                    value={formData.categoria}
                    onChange={(e) => setFormData({ ...formData, categoria: e.target.value as ProductoCategoria })}
                    className="input-field w-full"
                    required
                  >
                    {categorias.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-3 pt-4">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ duration: 0.1 }}
                    type="button"
                    onClick={handleCloseModal}
                    className="btn-secondary flex-1"
                  >
                    Cancelar
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ duration: 0.1 }}
                    type="submit"
                    className="btn-primary flex-1 flex items-center justify-center space-x-2"
                  >
                    <Save className="h-4 w-4" />
                    <span>{editingProducto ? 'Actualizar' : 'Guardar'}</span>
                  </motion.button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Productos;