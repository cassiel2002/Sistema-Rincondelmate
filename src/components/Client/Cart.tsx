import React from 'react';
import { motion } from 'framer-motion';
import { Plus, Minus, Trash2, CreditCard, Banknote, Smartphone } from 'lucide-react';
import { useCart } from '../../hooks/useCart';
import { useTables } from '../../hooks/useTables';
import { createPedido } from '../../services/firebaseService';
import ClientLayout from '../Layout/ClientLayout';
import Logo from '../Logo';

interface CartProps {
  onBack: () => void;
  onOrderConfirmed: () => void;
}

const Cart: React.FC<CartProps> = ({ onBack, onOrderConfirmed }) => {
  const { cart, totalCarrito, updateQuantity, removeFromCart, clearCart } = useCart();
  const { mesaSeleccionada } = useTables();
  const [selectedPaymentMethod, setSelectedPaymentMethod] = React.useState<'efectivo' | 'transferencia' | 'mercadopago'>('efectivo');
  const [loading, setLoading] = React.useState(false);

  const handleConfirmOrder = async () => {
    if (!mesaSeleccionada || cart.length === 0) {
      alert('No hay mesa seleccionada o el carrito está vacío');
      return;
    }

    setLoading(true);
    try {
      console.log('Creando pedido para mesa:', mesaSeleccionada.numero);
      console.log('Items del carrito:', cart);
      
      const pedido = {
        mesaId: mesaSeleccionada.id,
        numeroMesa: mesaSeleccionada.numero,
        items: cart,
        total: totalCarrito,
        metodoPago: selectedPaymentMethod,
        estado: 'pendiente' as const,
        fechaCreacion: new Date(),
        itemsCount: cart.reduce((sum, item) => sum + item.cantidad, 0)
      };

      console.log('Datos del pedido:', pedido);
      
      const pedidoId = await createPedido(pedido);
      console.log('Pedido creado con ID:', pedidoId);
      
      // Limpiar carrito
      clearCart();
      
      // Mostrar mensaje de éxito
      alert('¡Pedido confirmado exitosamente! Tu pedido está siendo preparado.');
      
      // Navegar a la confirmación
      onOrderConfirmed();
      
    } catch (error: any) {
      console.error('Error detallado al crear pedido:', error);
      console.error('Stack trace:', error.stack);
      
      let errorMessage = 'Error al confirmar el pedido. Por favor, intenta nuevamente.';
      
      if (error.code === 'permission-denied') {
        errorMessage = 'No tienes permisos para crear pedidos.';
      } else if (error.code === 'unavailable') {
        errorMessage = 'Servicio no disponible. Verifica tu conexión a internet.';
      } else if (error.message) {
        errorMessage = `Error: ${error.message}`;
      }
      
      alert(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Si no hay mesa seleccionada, mostrar mensaje y redirigir
  if (!mesaSeleccionada) {
    return (
      <ClientLayout showBackButton onBack={onBack} title="Mesa No Seleccionada">
        <div className="max-w-md mx-auto text-center">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white bg-opacity-95 rounded-lg p-8 shadow-lg"
          >
            <div className="text-6xl mb-4">🪑</div>
            <h2 className="text-xl font-bold text-mate-800 mb-2">No hay mesa seleccionada</h2>
            <p className="text-mate-600 mb-4">Debes seleccionar una mesa antes de ver el carrito</p>
            <button
              onClick={onBack}
              className="bg-yerba-500 hover:bg-yerba-600 text-white px-6 py-3 rounded-lg transition-colors duration-200"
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
      title={`Mesa ${mesaSeleccionada.numero} - Carrito`}
    >
                      <div className="min-h-screen p-4">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-4">
                <Logo size="md" animated={true} showText={false} />
                <div>
                  <h1 className="text-4xl font-bold bg-gradient-to-r from-mate-800 to-mate-600 bg-clip-text text-transparent">Carrito</h1>
                  <p className="text-mate-600 font-medium text-lg">Mesa {mesaSeleccionada.numero}</p>
                </div>
              </div>
            </div>
          </motion.div>

        {/* Contenido del carrito */}
        {cart.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-16"
          >
            <div className="w-24 h-24 bg-gradient-to-br from-mate-100 to-mate-200 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
              <div className="text-4xl">🛒</div>
            </div>
            <h2 className="text-2xl font-bold bg-gradient-to-r from-mate-800 to-mate-600 bg-clip-text text-transparent mb-3">Carrito vacío</h2>
            <p className="text-mate-600 text-lg mb-6 max-w-md mx-auto">Agrega productos a tu carrito para continuar con tu pedido</p>
            <button
              onClick={onBack}
              className="bg-gradient-to-r from-mate-600 to-mate-700 hover:from-mate-700 hover:to-mate-800 text-white px-8 py-4 rounded-2xl transition-all duration-300 font-semibold text-lg shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              Ver Productos
            </button>
          </motion.div>
        ) : (
          <div className="space-y-6">
            {/* Lista de productos */}
            <motion.div 
              className="bg-white/98 backdrop-blur-md rounded-3xl p-8 shadow-2xl border border-mate-100/50"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <h2 className="text-xl font-bold bg-gradient-to-r from-mate-800 to-mate-600 bg-clip-text text-transparent mb-6">Productos en el carrito</h2>
              <div className="space-y-4">
                {cart.map((item) => (
                  <motion.div
                    key={item.productoId}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-center justify-between p-6 bg-gradient-to-r from-mate-50 to-mate-100/80 backdrop-blur-sm rounded-2xl border border-mate-200/50 shadow-lg hover:shadow-xl transition-all duration-300"
                  >
                    <div className="flex-1">
                      <h3 className="font-bold text-mate-800 text-lg mb-1">{item.nombre}</h3>
                      <p className="text-mate-600 font-medium">${item.precio.toFixed(2)} c/u</p>
                    </div>
                    
                    <div className="flex items-center space-x-3">
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => updateQuantity(item.productoId, item.cantidad - 1)}
                        className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white p-3 rounded-full transition-all duration-200 shadow-lg hover:shadow-xl"
                      >
                        <Minus className="w-5 h-5" />
                      </motion.button>
                      
                      <span className="text-xl font-bold text-mate-800 min-w-[2.5rem] text-center bg-white/80 rounded-full py-2 px-3 shadow-inner">
                        {item.cantidad}
                      </span>
                      
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => updateQuantity(item.productoId, item.cantidad + 1)}
                        className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white p-3 rounded-full transition-all duration-200 shadow-lg hover:shadow-xl"
                      >
                        <Plus className="w-5 h-5" />
                      </motion.button>
                      
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => removeFromCart(item.productoId)}
                        className="bg-gradient-to-r from-red-400 to-red-500 hover:from-red-500 hover:to-red-600 text-white p-3 rounded-full transition-all duration-200 shadow-lg hover:shadow-xl ml-3"
                      >
                        <Trash2 className="w-5 h-5" />
                      </motion.button>
                    </div>
                    
                    <div className="text-right">
                      <p className="text-2xl font-bold bg-gradient-to-r from-mate-700 to-mate-600 bg-clip-text text-transparent">${item.subtotal.toFixed(2)}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Método de pago */}
            <motion.div 
              className="bg-white/98 backdrop-blur-md rounded-3xl p-8 shadow-2xl border border-mate-100/50"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <h2 className="text-xl font-bold bg-gradient-to-r from-mate-800 to-mate-600 bg-clip-text text-transparent mb-6">Método de pago</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setSelectedPaymentMethod('efectivo')}
                  className={`p-6 rounded-2xl border-2 transition-all duration-300 flex flex-col items-center space-y-3 shadow-lg hover:shadow-xl ${
                    selectedPaymentMethod === 'efectivo'
                      ? 'border-mate-500 bg-gradient-to-br from-mate-100 to-mate-200 text-mate-800 shadow-mate-200/50'
                      : 'border-mate-200 bg-white/80 text-mate-700 hover:bg-mate-50 hover:border-mate-300 hover:shadow-mate-100/30'
                  }`}
                >
                  <div className={`p-3 rounded-full ${selectedPaymentMethod === 'efectivo' ? 'bg-mate-500 text-white' : 'bg-mate-100 text-mate-600'}`}>
                    <Banknote className="w-6 h-6" />
                  </div>
                  <span className="font-semibold text-lg">Efectivo</span>
                </motion.button>
                
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setSelectedPaymentMethod('transferencia')}
                  className={`p-6 rounded-2xl border-2 transition-all duration-300 flex flex-col items-center space-y-3 shadow-lg hover:shadow-xl ${
                    selectedPaymentMethod === 'transferencia'
                      ? 'border-mate-500 bg-gradient-to-br from-mate-100 to-mate-200 text-mate-800 shadow-mate-200/50'
                      : 'border-mate-200 bg-white/80 text-mate-700 hover:bg-mate-50 hover:border-mate-300 hover:shadow-mate-100/30'
                  }`}
                >
                  <div className={`p-3 rounded-full ${selectedPaymentMethod === 'transferencia' ? 'bg-mate-500 text-white' : 'bg-mate-100 text-mate-600'}`}>
                    <CreditCard className="w-6 h-6" />
                  </div>
                  <span className="font-semibold text-lg">Transferencia</span>
                </motion.button>
                
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setSelectedPaymentMethod('mercadopago')}
                  className={`p-6 rounded-2xl border-2 transition-all duration-300 flex flex-col items-center space-y-3 shadow-lg hover:shadow-xl ${
                    selectedPaymentMethod === 'mercadopago'
                      ? 'border-mate-500 bg-gradient-to-br from-mate-100 to-mate-200 text-mate-800 shadow-mate-200/50'
                      : 'border-mate-200 bg-white/80 text-mate-700 hover:bg-mate-50 hover:border-mate-300 hover:shadow-mate-100/30'
                  }`}
                >
                  <div className={`p-3 rounded-full ${selectedPaymentMethod === 'mercadopago' ? 'bg-mate-500 text-white' : 'bg-mate-100 text-mate-600'}`}>
                    <Smartphone className="w-6 h-6" />
                  </div>
                  <span className="font-semibold text-lg">MercadoPago</span>
                </motion.button>
              </div>
            </motion.div>

            {/* Total y confirmar */}
            <motion.div 
              className="bg-white/98 backdrop-blur-md rounded-3xl p-8 shadow-2xl border border-mate-100/50"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-3xl font-bold bg-gradient-to-r from-mate-800 to-mate-600 bg-clip-text text-transparent">Total</h2>
                <div className="text-right">
                  <p className="text-4xl font-bold bg-gradient-to-r from-mate-700 to-mate-600 bg-clip-text text-transparent">${totalCarrito.toFixed(2)}</p>
                  <p className="text-mate-500 text-sm">Incluye todos los productos</p>
                </div>
              </div>
              
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleConfirmOrder}
                disabled={loading}
                className="w-full bg-gradient-to-r from-mate-600 to-mate-700 hover:from-mate-700 hover:to-mate-800 disabled:from-mate-400 disabled:to-mate-500 text-white py-5 px-8 rounded-2xl transition-all duration-300 font-bold text-xl shadow-lg hover:shadow-xl transform hover:scale-[1.02] disabled:transform-none"
              >
                {loading ? (
                  <div className="flex items-center justify-center space-x-3">
                    <div className="animate-spin rounded-full h-6 w-6 border-3 border-white border-t-transparent"></div>
                    <span className="font-semibold">Procesando...</span>
                  </div>
                ) : (
                  <div className="flex items-center justify-center space-x-2">
                    <span>Confirmar Pedido</span>
                    <div className="w-5 h-5 bg-white/20 rounded-full animate-pulse"></div>
                  </div>
                )}
              </motion.button>
            </motion.div>
          </div>
        )}
      </div>
    </ClientLayout>
  );
};

export default Cart;