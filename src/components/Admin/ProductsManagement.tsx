import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Edit3, Eye, EyeOff, Trash2 } from 'lucide-react';
import { Producto, Categoria } from '../../types';
import { getProductos, getCategorias, createProducto, updateProducto, deleteProducto } from '../../services/firebaseService';
import AdminLayout from '../Layout/AdminLayout';
import toast from 'react-hot-toast';
import ConfirmModal from '../ConfirmModal';

interface ProductsManagementProps {
  onBack: () => void;
}

const ProductsManagement: React.FC<ProductsManagementProps> = ({ onBack }) => {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Producto | null>(null);
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [showInactive, setShowInactive] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletingProduct, setDeletingProduct] = useState<Producto | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    nombre: '',
    descripcion: '',
    precio: 0,
    categoriaId: '',
    imagen: '',
    activo: true
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [productosData, categoriasData] = await Promise.all([
        getProductos(),
        getCategorias()
      ]);
      setProductos(productosData);
      setCategorias(categoriasData);
    } catch (error) {
      console.error('Error al cargar datos:', error);
      toast.error('Error al cargar los datos');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (editingProduct) {
        await updateProducto(editingProduct.id, formData);
        toast.success('Producto actualizado correctamente');
      } else {
        await createProducto(formData);
        toast.success('Producto creado correctamente');
      }
      
      setShowModal(false);
      resetForm();
      loadData();
    } catch (error) {
      console.error('Error al guardar producto:', error);
      toast.error('Error al guardar el producto');
    }
  };

  const resetForm = () => {
    setFormData({
      nombre: '',
      descripcion: '',
      precio: 0,
      categoriaId: '',
      imagen: '',
      activo: true
    });
    setEditingProduct(null);
  };

  const handleEdit = (producto: Producto) => {
    setEditingProduct(producto);
    setFormData({
      nombre: producto.nombre,
      descripcion: producto.descripcion,
      precio: producto.precio,
      categoriaId: producto.categoriaId,
      imagen: producto.imagen,
      activo: producto.activo
    });
    setShowModal(true);
  };

  const handleToggleActive = async (producto: Producto) => {
    try {
      await updateProducto(producto.id, { activo: !producto.activo });
      toast.success(`Producto ${!producto.activo ? 'activado' : 'desactivado'} correctamente`);
      loadData();
    } catch (error) {
      console.error('Error al cambiar estado del producto:', error);
      toast.error('Error al cambiar el estado del producto');
    }
  };

  const handleDeleteClick = (producto: Producto) => {
    setDeletingProduct(producto);
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    if (deletingProduct) {
      try {
        await deleteProducto(deletingProduct.id);
        toast.success('Producto eliminado correctamente');
        setShowDeleteModal(false);
        setDeletingProduct(null);
        loadData();
      } catch (error) {
        console.error('Error al eliminar producto:', error);
        toast.error('Error al eliminar el producto');
      }
    }
  };

  const filteredProductos = productos.filter(producto => {
    const categoryMatch = filterCategory === 'all' || producto.categoriaId === filterCategory;
    const activeMatch = showInactive || producto.activo;
    return categoryMatch && activeMatch;
  });

  const getCategoryName = (categoriaId: string) => {
    const categoria = categorias.find(c => c.id === categoriaId);
    return categoria ? categoria.nombre : 'Sin categoría';
  };

  if (loading) {
    return (
      <AdminLayout showBackButton onBack={onBack} title="Gestión de Productos">
        <div className="text-center py-12">
          <div className="text-white text-lg">Cargando productos...</div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout showBackButton onBack={onBack} title="Gestión de Productos">
      <div className="bg-gradient-to-br from-slate-800 via-slate-900 to-slate-800 p-6 pb-8">
        {/* Controles superiores */}
        <motion.div 
          initial={{ opacity: 0, y: -20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ 
            duration: 0.6,
            ease: [0.25, 0.46, 0.45, 0.94],
            type: "spring",
            stiffness: 100,
            damping: 15
          }}
          className="mb-8"
        >
          <div className="bg-white bg-opacity-95 rounded-lg p-4 shadow-lg backdrop-blur-sm">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
              {/* Filtros */}
              <div className="flex flex-wrap gap-4">
                <div className="flex items-center space-x-2">
                  <label className="text-mate-700 font-medium">Categoría:</label>
                  <motion.select
                    whileHover={{ scale: 1.02 }}
                    whileFocus={{ scale: 1.05 }}
                    transition={{ duration: 0.2 }}
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                    className="px-3 py-2 border border-mate-300 rounded-lg focus:ring-2 focus:ring-yerba-500 focus:border-transparent transition-all duration-200"
                  >
                    <option value="all">Todas</option>
                    {categorias.map(categoria => (
                      <option key={categoria.id} value={categoria.id}>
                        {categoria.nombre}
                      </option>
                    ))}
                  </motion.select>
                </div>
                
                <motion.label 
                  whileHover={{ scale: 1.02 }}
                  className="flex items-center space-x-2 text-mate-700 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={showInactive}
                    onChange={(e) => setShowInactive(e.target.checked)}
                    className="rounded border-mate-300 text-yerba-600 focus:ring-yerba-500 transition-all duration-200"
                  />
                  <span>Mostrar inactivos</span>
                </motion.label>
              </div>

              {/* Botón nuevo producto */}
              <motion.button
                onClick={() => {
                  resetForm();
                  setShowModal(true);
                }}
                whileHover={{ 
                  scale: 1.05,
                  transition: { duration: 0.2 }
                }}
                whileTap={{ 
                  scale: 0.95,
                  transition: { duration: 0.1 }
                }}
                className="bg-yerba-500 hover:bg-yerba-600 text-white px-4 py-2 rounded-lg transition-all duration-300 flex items-center space-x-2 shadow-lg hover:shadow-xl"
              >
                <Plus className="w-5 h-5" />
                <span>Nuevo Producto</span>
              </motion.button>
            </div>
          </div>
        </motion.div>

        {/* Grid de productos */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {filteredProductos.map((producto, index) => (
            <motion.div
              key={producto.id}
              initial={{ opacity: 0, y: 30, scale: 0.9, rotateX: -10 }}
              animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
              transition={{ 
                delay: 0.2 + index * 0.1, 
                duration: 0.6,
                ease: [0.25, 0.46, 0.45, 0.94],
                type: "spring",
                stiffness: 100,
                damping: 15
              }}
              whileHover={{ 
                scale: 1.05,
                y: -5,
                rotateY: 2,
                transition: { 
                  duration: 0.3,
                  ease: [0.25, 0.46, 0.45, 0.94]
                }
              }}
              whileTap={{ 
                scale: 0.98,
                transition: { duration: 0.1 }
              }}
              className={`bg-white bg-opacity-95 rounded-lg shadow-lg overflow-hidden backdrop-blur-sm hover:shadow-xl transition-all duration-300 ${
                !producto.activo ? 'opacity-60' : ''
              }`}
            >
              {/* Imagen del producto */}
              <motion.div 
                className="h-32 bg-mate-100 flex items-center justify-center relative"
                whileHover={{ scale: 1.02 }}
                transition={{ duration: 0.2 }}
              >
                {producto.imagen ? (
                  <img 
                    src={producto.imagen} 
                    alt={producto.nombre}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <motion.div 
                    className="text-6xl"
                    animate={{ 
                      rotate: [0, 5, -5, 0],
                      scale: [1, 1.1, 1]
                    }}
                    transition={{ 
                      duration: 3, 
                      repeat: Infinity,
                      ease: [0.25, 0.46, 0.45, 0.94]
                    }}
                  >
                    🧉
                  </motion.div>
                )}
                
                {!producto.activo && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center"
                  >
                    <span className="text-white font-bold">INACTIVO</span>
                  </motion.div>
                )}
              </motion.div>

              {/* Información del producto */}
              <div className="p-3">
                <div className="flex items-start justify-between mb-2">
                  <motion.h3 
                    className="text-sm font-bold text-mate-800 flex-1"
                    whileHover={{ 
                      color: "#8B4513",
                      transition: { duration: 0.2 }
                    }}
                  >
                    {producto.nombre}
                  </motion.h3>
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => handleToggleActive(producto)}
                    className={`p-1 rounded transition-all duration-200 ${
                      producto.activo 
                        ? 'text-green-600 hover:bg-green-100' 
                        : 'text-red-600 hover:bg-red-100'
                    }`}
                  >
                    {producto.activo ? (
                      <Eye className="w-5 h-5" />
                    ) : (
                      <EyeOff className="w-5 h-5" />
                    )}
                  </motion.button>
                </div>
                <p className="text-sm text-mate-600 mb-1">
                  Categoría: {getCategoryName(producto.categoriaId)}
                </p>
                <motion.p 
                  className="text-mate-900 font-bold text-xl mb-3"
                  whileHover={{ scale: 1.05 }}
                  transition={{ duration: 0.2 }}
                >
                  ${producto.precio.toFixed(2)}
                </motion.p>
                <p className="text-sm text-mate-700 line-clamp-2 mb-4">
                  {producto.descripcion || 'Sin descripción'}
                </p>
                <div className="flex justify-end space-x-2">
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => handleEdit(producto)}
                    className="text-blue-600 hover:text-blue-800 transition-all duration-200"
                  >
                    <Edit3 className="w-5 h-5" />
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => handleDeleteClick(producto)}
                    className="text-red-600 hover:text-red-800 transition-all duration-200"
                  >
                    <Trash2 className="w-5 h-5" />
                  </motion.button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Mensaje cuando no hay productos */}
                    {filteredProductos?.length === 0 && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12 bg-white bg-opacity-95 rounded-lg shadow-lg"
          >
            <div className="text-6xl mb-4">🧉</div>
            <h3 className="text-xl font-bold text-mate-800 mb-2">No hay productos</h3>
            <p className="text-mate-600">
              {filterCategory === 'all' && !showInactive 
                ? 'No hay productos activos registrados' 
                : 'No hay productos que coincidan con los filtros seleccionados'
              }
            </p>
          </motion.div>
        )}

        {/* Modal para Añadir/Editar Producto */}
        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-lg p-6 shadow-xl w-full max-w-2xl"
            >
              <h2 className="text-2xl font-bold text-mate-800 mb-6">
                {editingProduct ? 'Editar Producto' : 'Añadir Nuevo Producto'}
              </h2>
              
              {/* Formulario de Producto */}
              <form onSubmit={handleSubmit}>
                <div className="mb-4">
                  <label htmlFor="nombre" className="block text-mate-700 text-sm font-bold mb-2">Nombre:</label>
                  <input
                    type="text"
                    id="nombre"
                    name="nombre"
                    value={formData.nombre}
                    onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                    className="shadow appearance-none border rounded w-full py-2 px-3 text-mate-700 leading-tight focus:outline-none focus:shadow-outline"
                    required
                  />
                </div>
                <div className="mb-4">
                  <label htmlFor="descripcion" className="block text-mate-700 text-sm font-bold mb-2">Descripción:</label>
                  <textarea
                    id="descripcion"
                    name="descripcion"
                    value={formData.descripcion}
                    onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                    rows={3}
                    className="shadow appearance-none border rounded w-full py-2 px-3 text-mate-700 leading-tight focus:outline-none focus:shadow-outline"
                  ></textarea>
                </div>
                <div className="mb-4">
                  <label htmlFor="precio" className="block text-mate-700 text-sm font-bold mb-2">Precio:</label>
                  <input
                    type="number"
                    id="precio"
                    name="precio"
                    value={formData.precio}
                    onChange={(e) => setFormData({ ...formData, precio: parseFloat(e.target.value) })}
                    className="shadow appearance-none border rounded w-full py-2 px-3 text-mate-700 leading-tight focus:outline-none focus:shadow-outline"
                    required
                  />
                </div>
                <div className="mb-4">
                  <label htmlFor="categoriaId" className="block text-mate-700 text-sm font-bold mb-2">Categoría:</label>
                  <select
                    id="categoriaId"
                    name="categoriaId"
                    value={formData.categoriaId}
                    onChange={(e) => setFormData({ ...formData, categoriaId: e.target.value })}
                    className="shadow appearance-none border rounded w-full py-2 px-3 text-mate-700 leading-tight focus:outline-none focus:shadow-outline"
                    required
                  >
                    <option value="">Selecciona una categoría</option>
                    {categorias.map(categoria => (
                      <option key={categoria.id} value={categoria.id}>
                        {categoria.nombre}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="mb-4">
                  <label htmlFor="imagen" className="block text-mate-700 text-sm font-bold mb-2">URL de la Imagen:</label>
                  <input
                    type="text"
                    id="imagen"
                    name="imagen"
                    value={formData.imagen}
                    onChange={(e) => setFormData({ ...formData, imagen: e.target.value })}
                    className="shadow appearance-none border rounded w-full py-2 px-3 text-mate-700 leading-tight focus:outline-none focus:shadow-outline"
                    placeholder="Pega la URL de la imagen aquí"
                  />
                </div>
                <div className="mb-6 flex items-center">
                  <input
                    type="checkbox"
                    id="activo"
                    name="activo"
                    checked={formData.activo}
                    onChange={(e) => setFormData({ ...formData, activo: e.target.checked })}
                    className="mr-2 leading-tight"
                  />
                  <label htmlFor="activo" className="text-mate-700">Activo</label>
                </div>
                <div className="flex items-center justify-end space-x-4">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold py-2 px-4 rounded-full transition-colors duration-200"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="bg-yerba-500 hover:bg-yerba-600 text-white font-bold py-2 px-6 rounded-full transition-colors duration-200"
                  >
                    {editingProduct ? 'Actualizar' : 'Añadir'} Producto
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}

        {/* Modal de confirmación de eliminación */}
        {showDeleteModal && deletingProduct && (
          <ConfirmModal
            show={showDeleteModal}
            onCancel={() => setShowDeleteModal(false)}
            onConfirm={handleConfirmDelete}
            title="Confirmar Eliminación"
            message={`¿Estás seguro de que quieres eliminar el producto "${deletingProduct.nombre}"? Esta acción es irreversible.`}
          />
        )}
      </div>
    </AdminLayout>
  );
};

export default ProductsManagement;