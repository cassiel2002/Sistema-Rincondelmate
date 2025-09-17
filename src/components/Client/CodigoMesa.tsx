import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, ArrowLeft, Coffee, AlertCircle } from 'lucide-react';
import { Mesa } from '../../types';
import { validarCodigoMesa } from '../../services/firebaseService';
import ClientLayout from '../Layout/ClientLayout';

interface CodigoMesaProps {
  mesa: Mesa;
  onCodigoValido: (mesa: Mesa) => void;
  onVolver: () => void;
}

const CodigoMesa: React.FC<CodigoMesaProps> = ({ mesa, onCodigoValido, onVolver }) => {
  const [codigo, setCodigo] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [shake, setShake] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (codigo.length !== 4) {
      setError('El código debe tener 4 dígitos');
      triggerShake();
      return;
    }

    setLoading(true);
    setError('');

    try {
      console.log('Validando código:', codigo, 'para mesa:', mesa.numero);
      
      // Usar la función real de validación
      const isValid = await validarCodigoMesa(mesa.id, codigo);
      
      if (isValid) {
        console.log('Código válido, accediendo a mesa');
        onCodigoValido(mesa);
      } else {
        console.log('Código inválido');
        setError('Código incorrecto. Verifica el código en tu mesa.');
        triggerShake();
        setCodigo('');
      }
    } catch (error: any) {
      console.error('Error al validar código:', error);
      setError('Error de conexión. Intenta nuevamente.');
      triggerShake();
    } finally {
      setLoading(false);
    }
  };

  const triggerShake = () => {
    setShake(true);
    setTimeout(() => setShake(false), 500);
  };

  const handleInputChange = (value: string) => {
    // Solo permitir números y máximo 4 dígitos
    const numericValue = value.replace(/\D/g, '').slice(0, 4);
    setCodigo(numericValue);
    if (error) setError('');
  };

  return (
    <ClientLayout title="Verificación de Mesa">
      <div className="min-h-screen flex items-start justify-center p-4 relative pt-16">
        <div className="relative z-10 w-full max-w-md">
                  <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ 
              duration: 0.6,
              ease: [0.25, 0.46, 0.45, 0.94]
            }}
            className="w-full max-w-md mx-auto flex flex-col justify-start"
          >

          {/* Header con info de mesa - más compacto */}
          <motion.div
            initial={{ scale: 0.95, y: -10 }}
            animate={{ scale: 1, y: 0 }}
            transition={{ 
              duration: 0.5,
              ease: [0.25, 0.46, 0.45, 0.94]
            }}
            className="bg-white/95 backdrop-blur-sm rounded-t-2xl p-4 text-center border-b border-mate-200 shadow-2xl border border-mate-100"
          >
            <motion.div
              animate={{ rotate: [0, 8, -8, 0] }}
              transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
              className="inline-block mb-3"
            >
              <Coffee className="w-10 h-10 text-mate-800" />
            </motion.div>
            <h2 className="text-xl font-bold text-mate-900 mb-1">
              Mesa {mesa.numero}
            </h2>
            <p className="text-mate-800 text-sm font-medium">
              Ingresa el código de tu mesa para continuar
            </p>
          </motion.div>

          {/* Formulario de código */}
          <motion.div
            animate={shake ? { x: [-10, 10, -10, 10, 0] } : {}}
            className="bg-white/95 backdrop-blur-sm rounded-b-2xl p-6 shadow-2xl relative border border-mate-100"
            style={{ zIndex: 10 }}
          >
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Input de código */}
              <div className="relative">
                <label className="block text-sm font-semibold text-mate-800 mb-2">
                  Código de Mesa
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-mate-600 w-5 h-5" />
                  <input
                    type="text"
                    value={codigo}
                    onChange={(e) => handleInputChange(e.target.value)}
                    placeholder="0000"
                    className={`w-full pl-12 pr-4 py-4 text-2xl font-mono text-center border-2 rounded-xl transition-all duration-300 ${
                      error 
                        ? 'border-red-500 bg-red-50 focus:border-red-600 text-red-900' 
                        : 'border-mate-400 bg-white focus:border-mate-600 text-mate-900'
                    } focus:outline-none focus:ring-4 focus:ring-mate-200`}
                    maxLength={4}
                    autoFocus
                  />
                </div>
                
                {/* Indicadores de dígitos */}
                <div className="flex justify-center mt-3 space-x-2">
                  {[0, 1, 2, 3].map((index) => (
                    <motion.div
                      key={index}
                      animate={{
                        scale: codigo.length > index ? 1.2 : 1,
                        backgroundColor: codigo.length > index ? '#8B4513' : '#E5E7EB'
                      }}
                      className="w-3 h-3 rounded-full transition-all duration-200"
                    />
                  ))}
                </div>
              </div>

              {/* Error message */}
              <AnimatePresence>
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="flex items-center space-x-2 text-red-700 bg-red-100 p-3 rounded-lg border border-red-200"
                  >
                    <AlertCircle className="w-5 h-5" />
                    <span className="text-sm font-medium">{error}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Botones */}
              <div className="space-y-3">
                <motion.button
                  type="submit"
                  disabled={codigo.length !== 4 || loading}
                  whileHover={{ scale: codigo.length === 4 ? 1.02 : 1 }}
                  whileTap={{ scale: codigo.length === 4 ? 0.98 : 1 }}
                  className={`w-full py-4 rounded-xl font-semibold text-lg transition-all duration-300 ${
                    codigo.length === 4 && !loading
                      ? 'bg-mate-700 hover:bg-mate-800 text-white shadow-lg hover:shadow-xl'
                      : 'bg-gray-400 text-gray-600 cursor-not-allowed'
                  }`}
                >
                  {loading ? (
                    <div className="flex items-center justify-center space-x-2">
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                        className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                      />
                      <span>Verificando...</span>
                    </div>
                  ) : (
                    'Acceder a Mesa'
                  )}
                </motion.button>

                <motion.button
                  type="button"
                  onClick={onVolver}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full py-3 border-2 border-mate-400 text-mate-700 rounded-xl font-medium hover:bg-mate-100 transition-all duration-300 flex items-center justify-center space-x-2"
                >
                  <ArrowLeft className="w-5 h-5" />
                  <span>Elegir otra mesa</span>
                </motion.button>
              </div>
            </form>

            {/* Ayuda */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="mt-6 p-4 bg-mate-100 rounded-lg border border-mate-300"
            >
              <p className="text-sm text-mate-800 text-center font-medium">
                💡 <strong>¿No encuentras el código?</strong><br/>
                Busca el código de 4 dígitos junto al QR de tu mesa
              </p>
            </motion.div>
          </motion.div>
        </motion.div>
        </div>
      </div>
    </ClientLayout>
  );
};

export default CodigoMesa;