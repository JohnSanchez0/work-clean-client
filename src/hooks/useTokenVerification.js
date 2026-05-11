import { useEffect, useRef } from 'react';
import { useAuth } from './useAuth';

/**
 * Hook para verificar periódicamente el estado del token
 * @param {number} intervalMs - Intervalo de verificación en milisegundos (default: 5 minutos)
 */
export const useTokenVerification = (intervalMs = 5 * 60 * 1000) => {
  const { verificarTokenEnServidor, isAuthenticated } = useAuth();
  const intervalRef = useRef(null);

  useEffect(() => {
    // Solo verificar si el usuario está autenticado
    if (!isAuthenticated) {
      return;
    }

    // Función de verificación
    const verificarToken = async () => {
      try {
        console.log('🔍 Verificando estado del token...');
        const tokenActivo = await verificarTokenEnServidor();
        
        if (!tokenActivo) {
          console.log('❌ Token inactivo detectado, sesión cerrada automáticamente');
        } else {
          console.log('✅ Token activo, sesión válida');
        }
      } catch (error) {
        console.error('Error en verificación de token:', error);
        // En caso de error, no cerrar la sesión automáticamente
        console.log('⚠️ Error en verificación, manteniendo sesión activa');
      }
    };

    // Ejecutar verificación inmediatamente
    verificarToken();

    // Configurar verificación periódica
    intervalRef.current = setInterval(verificarToken, intervalMs);

    // Cleanup al desmontar
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isAuthenticated, verificarTokenEnServidor, intervalMs]);

  // Función para verificar manualmente
  const verificarAhora = async () => {
    try {
      return await verificarTokenEnServidor();
    } catch (error) {
      console.error('Error en verificación manual:', error);
      return false;
    }
  };

  return {
    verificarAhora
  };
};
