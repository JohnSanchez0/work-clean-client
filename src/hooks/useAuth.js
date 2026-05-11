import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import apiService from '../services/api';
import { useSessionNotification } from './useSessionNotification';

export const useAuth = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const navigate = useNavigate();
  const { showSessionClosedNotification } = useSessionNotification();

  // Verificar si hay usuario autenticado al cargar
  useEffect(() => {
    const verificarSesion = async () => {
      setLoading(true);
      const savedUser = localStorage.getItem('user');
      if (savedUser) {
        try {
          const userData = JSON.parse(savedUser);
          
          // Verificar si el token es válido
          if (verificarToken()) {
            setUser(userData);
            setIsAuthenticated(true);
          } else {
            // Token inválido, limpiar datos
            localStorage.removeItem('user');
            setUser(null);
            setIsAuthenticated(false);
          }
        } catch (error) {
          console.error('Error al parsear usuario guardado:', error);
          localStorage.removeItem('user');
          setUser(null);
          setIsAuthenticated(false);
        }
      }
      setLoading(false);
    };

    verificarSesion();
  }, []);

  /**
   * Registrar trabajador
   * @param {Object} workerData - Datos del trabajador
   * @returns {Promise<Object>} Resultado del registro
   */
  const registrarTrabajador = async (workerData) => {
    setLoading(true);
    setError(null);

    try {
      // Los documentos ya vienen como archivos File, se enviarán directamente con FormData
      const response = await apiService.registrarTrabajador(workerData);
      
      setLoading(false);
      return {
        success: true,
        data: response.data,
        requiresValidation: true // Siempre requiere validación después del registro
      };
    } catch (err) {
      setError(err.message);
      setLoading(false);
      return {
        success: false,
        error: err.message
      };
    }
  };

  /**
   * Registrar cliente
   * @param {Object} clientData - Datos del cliente
   * @returns {Promise<Object>} Resultado del registro
   */
  const registrarCliente = async (clientData) => {
    setLoading(true);
    setError(null);

    try {
      const response = await apiService.registrarCliente(clientData);
      
      setLoading(false);
      return {
        success: true,
        data: response.data,
        requiresValidation: false // Los clientes no requieren validación
      };
    } catch (err) {
      setError(err.message);
      setLoading(false);
      return {
        success: false,
        error: err.message
      };
    }
  };

  /**
   * Iniciar sesión
   * @param {Object} loginData - Datos de login
   * @returns {Promise<Object>} Resultado del login
   */
  const iniciarSesion = async (loginData) => {
    setLoading(true);
    setError(null);

    try {
      const response = await apiService.iniciarSesion(loginData);
      
      setLoading(false);
      
      // Si requiere validación (trabajador pendiente), NO guardar tokens ni autenticar
      if (response.data.requiresValidation) {
        // NO guardar en localStorage, NO establecer como autenticado
        return {
          success: true,
          data: response.data,
          requiresValidation: true
        };
      }
      
      // Solo guardar usuario en localStorage si tiene tokens (trabajador aprobado u otros usuarios)
      if (response.data.accessToken) {
        localStorage.setItem('user', JSON.stringify(response.data));
        setUser(response.data);
        setIsAuthenticated(true);
      }
      
      return {
        success: true,
        data: response.data,
        requiresValidation: response.data.requiresValidation || false
      };
    } catch (err) {
      setError(err.message);
      setLoading(false);
      return {
        success: false,
        error: err.message
      };
    }
  };

  /**
   * Obtener perfil de usuario
   * @param {string} userId - ID del usuario
   * @returns {Promise<Object>} Perfil del usuario
   */
  const obtenerPerfil = async (userId) => {
    setLoading(true);
    setError(null);

    try {
      const response = await apiService.obtenerPerfil(userId);
      
      setLoading(false);
      return {
        success: true,
        data: response.data
      };
    } catch (err) {
      setError(err.message);
      setLoading(false);
      return {
        success: false,
        error: err.message
      };
    }
  };

  /**
   * Verificar si el access token es válido
   * @returns {boolean} True si el token es válido
   */
  const verificarToken = () => {
    const user = localStorage.getItem('user');
    if (!user) return false;

    try {
      const userData = JSON.parse(user);
      if (!userData.accessToken) return false;

      // Decodificar el access token JWT (solo para verificar expiración)
      const tokenParts = userData.accessToken.split('.');
      if (tokenParts.length !== 3) return false;

      const payload = JSON.parse(atob(tokenParts[1]));
      const currentTime = Math.floor(Date.now() / 1000);
      
      // Verificar si el token ha expirado (con margen de 5 minutos)
      if (payload.exp && payload.exp < (currentTime + 300)) {
        // Access token expirado o próximo a expirar
        if (userData.refreshToken) {
          // Intentar renovar el token automáticamente
          renovarTokenAutomaticamente();
          return true; // Asumir que se renovará
        } else {
          // No hay refresh token, limpiar datos
          localStorage.removeItem('user');
          setUser(null);
          setIsAuthenticated(false);
          return false;
        }
      }

      return true;
    } catch (error) {
      console.error('Error al verificar token:', error);
      localStorage.removeItem('user');
      setUser(null);
      setIsAuthenticated(false);
      return false;
    }
  };

  /**
   * Renovar token automáticamente
   */
  const renovarTokenAutomaticamente = async () => {
    try {
      const response = await apiService.renovarToken();
      if (response.success) {
        // Actualizar el access token en localStorage
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        user.accessToken = response.data.accessToken;
        localStorage.setItem('user', JSON.stringify(user));
        setUser(user);
      } else {
        // Si falla la renovación, limpiar datos
        localStorage.removeItem('user');
        setUser(null);
        setIsAuthenticated(false);
      }
    } catch (error) {
      console.error('Error al renovar token automáticamente:', error);
      localStorage.removeItem('user');
      setUser(null);
      setIsAuthenticated(false);
    }
  };

  /**
   * Verificar si el refresh token está activo en el servidor
   */
  const verificarTokenEnServidor = async () => {
    try {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      if (!user.refreshToken) {
        return false;
      }

      const response = await apiService.verificarToken(user.refreshToken);
      
      if (response.success) {
        // Si el token está activo, todo bien
        if (response.data.tokenActivo) {
          console.log('✅ Token activo, sesión válida');
          return true;
        } else {
          // Token inactivo (isActive: false), cerrar sesión
          console.log('🔄 Token inactivo detectado (isActive: false), cerrando sesión...');
          
          // Mostrar notificación de sesión cerrada por otro dispositivo
          showSessionClosedNotification('other_device');
          
          localStorage.removeItem('user');
          setUser(null);
          setIsAuthenticated(false);
          return false;
        }
      } else {
        // Si la respuesta no es exitosa, verificar si es por token expirado
        if (response.message && response.message.includes('expirado')) {
          console.log('⏰ Token expirado, intentando renovar...');
          // Intentar renovar el token automáticamente
          const renovado = await renovarTokenAutomaticamente();
          if (renovado) {
            console.log('✅ Token renovado exitosamente');
            return true;
          } else {
            console.log('❌ No se pudo renovar el token, cerrando sesión...');
            localStorage.removeItem('user');
            setUser(null);
            setIsAuthenticated(false);
            return false;
          }
        } else {
          // Otro tipo de error, asumir que el token es válido
          console.log('⚠️ Error en verificación, asumiendo token válido');
          return true;
        }
      }
    } catch (error) {
      console.error('Error al verificar token en servidor:', error);
      // En caso de error de red, asumir que el token es válido para evitar cerrar sesión innecesariamente
      return true;
    }
  };

  /**
   * Cerrar sesión
   */
  const cerrarSesion = async () => {
    try {
      // Intentar cerrar sesión en el servidor
      await apiService.cerrarSesion();
    } catch (error) {
      console.error('Error al cerrar sesión en el servidor:', error);
      // Continuar con la limpieza local aunque falle el servidor
    } finally {
      // Limpiar datos del usuario
      localStorage.removeItem('user');
      setUser(null);
      setIsAuthenticated(false);
      setError(null);
      
      // Redirigir al inicio
      navigate('/');
    }
  };

  return {
    loading,
    error,
    user,
    isAuthenticated,
    registrarTrabajador,
    registrarCliente,
    iniciarSesion,
    obtenerPerfil,
    verificarToken,
    verificarTokenEnServidor,
    cerrarSesion,
    showSessionClosedNotification
  };
};
