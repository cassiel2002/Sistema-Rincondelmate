import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { LogIn, Mail, Lock } from 'lucide-react';
import { useAuthContext } from '../../context/AuthContext';
import { loginAdmin, getUsuarioById } from '../../services/firebaseService';
import ClientLayout from '../Layout/ClientLayout';
import Logo from '../Logo';

interface LoginProps {
  onBack: () => void;
  onLoginSuccess: () => void;
}

const Login: React.FC<LoginProps> = ({ onBack, onLoginSuccess }) => {
  const { dispatch } = useAuthContext();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const userCredential = await loginAdmin(email, password);
      const firebaseUser = userCredential; // userCredential es directamente el User de Firebase Auth

      if (!firebaseUser || !firebaseUser.uid) {
        throw new Error("No se pudo obtener el ID de usuario de Firebase.");
      }

      // 1. Obtener la información completa del usuario desde Firestore
      console.log(`[Login] Intentando obtener información completa del usuario para UID: ${firebaseUser.uid}`);
      const fullUsuario = await getUsuarioById(firebaseUser.uid);

      if (!fullUsuario) {
        console.error(`[Login] No se encontró el perfil de usuario en Firestore para UID: ${firebaseUser.uid}`);
        throw new Error("No se encontró el perfil de usuario en la base de datos. Asegúrate de que el usuario exista en la colección 'usuarios' y tenga un rol válido.");
      }
      console.log(`[Login] Perfil de usuario completo obtenido de Firestore:`, fullUsuario);

      // 2. Crear objeto usuario para el contexto (ahora con el nombre real)
      const usuario = {
        id: fullUsuario.id,
        email: fullUsuario.email,
        nombre: fullUsuario.nombre,
        rol: fullUsuario.rol,
        activo: fullUsuario.activo
      };
      console.log(`[Login] Objeto usuario preparado para AuthContext:`, usuario);

      console.log('🔐 Login exitoso - actualizando contexto de autenticación');
      dispatch({ type: 'SET_USER', payload: usuario });
      dispatch({ type: 'SET_AUTHENTICATED', payload: true });
      
      console.log('🔐 Login exitoso - llamando onLoginSuccess');
      onLoginSuccess();
    } catch (error: any) {
      let errorMessage = 'Error de conexión. Por favor, verifica tu conexión a internet e inténtalo de nuevo.';
      
      if (error.code) {
        switch (error.code) {
          case 'auth/wrong-password':
          case 'auth/user-not-found':
            errorMessage = 'Email o contraseña incorrectos. Inténtalo de nuevo.';
            break;
          case 'auth/invalid-email':
            errorMessage = 'El formato del email no es válido.';
            break;
          case 'auth/user-disabled':
            errorMessage = 'Esta cuenta ha sido deshabilitada. Contacta al administrador.';
            break;
          case 'auth/too-many-requests':
            errorMessage = 'Demasiados intentos fallidos. Intenta más tarde.';
            break;
          case 'auth/network-request-failed':
            errorMessage = 'Error de conexión. Verifica tu conexión a internet.';
            break;
          case 'auth/invalid-credential':
            errorMessage = 'Credenciales inválidas. Verifica tu email y contraseña.';
            break;
          default:
            errorMessage = `Error de autenticación: ${error.message || 'Error desconocido'}`;
        }
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      setError(errorMessage);
      console.error('Error de login detallado:', {
        code: error.code,
        message: error.message,
        stack: error.stack
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <ClientLayout showBackButton onBack={onBack} title="Acceso Administrativo">
      <div className="max-w-md mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white bg-opacity-95 rounded-lg shadow-lg p-8"
        >
          <div className="text-center mb-6">
            <div className="flex justify-center mb-4">
              <Logo size="md" animated={true} showText={false} />
            </div>
            <h2 className="text-2xl font-bold text-mate-800">Panel de Administración</h2>
            <p className="text-mate-600">Ingresa tus credenciales para continuar</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            {error && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg"
              >
                {error}
              </motion.div>
            )}

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-mate-700 mb-2">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 w-5 h-5 text-mate-400" />
                <input
                  type="email"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                  className="w-full pl-10 pr-4 py-3 border border-mate-300 rounded-lg focus:ring-2 focus:ring-yerba-500 focus:border-transparent"
                  placeholder="admin@rincondelmate.com"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-mate-700 mb-2">
                Contraseña
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 w-5 h-5 text-mate-400" />
                <input
                  type="password"
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                  className="w-full pl-10 pr-4 py-3 border border-mate-300 rounded-lg focus:ring-2 focus:ring-yerba-500 focus:border-transparent"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-mate-600 hover:bg-mate-700 disabled:bg-mate-300 text-white font-bold py-3 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center space-x-2"
            >
              <LogIn className="w-5 h-5" />
              <span>{loading ? 'Iniciando sesión...' : 'Iniciar Sesión'}</span>
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-mate-600">
              Para obtener acceso, contacta al administrador del sistema
            </p>
          </div>
        </motion.div>
      </div>
    </ClientLayout>
  );
};

export default Login;