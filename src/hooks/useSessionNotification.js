import { useState, useCallback } from 'react';

/**
 * Hook para manejar notificaciones de sesión
 */
export const useSessionNotification = () => {
  const [showNotification, setShowNotification] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState('');

  const showSessionClosedNotification = useCallback((reason = 'other_device') => {
    let message = '';
    
    switch (reason) {
      case 'other_device':
        message = 'Has iniciado sesión desde otro dispositivo. Esta sesión ha sido cerrada por seguridad.';
        break;
      case 'admin_revoked':
        message = 'Tu sesión ha sido revocada por un administrador.';
        break;
      case 'security_breach':
        message = 'Tu sesión ha sido cerrada por motivos de seguridad.';
        break;
      default:
        message = 'Tu sesión ha sido cerrada.';
    }

    setNotificationMessage(message);
    setShowNotification(true);
  }, []);

  const hideNotification = useCallback(() => {
    setShowNotification(false);
    setNotificationMessage('');
  }, []);

  return {
    showNotification,
    notificationMessage,
    showSessionClosedNotification,
    hideNotification
  };
};
