import React from 'react';
import { useAuth } from '../../hooks/useAuth';
import { useSessionNotification } from '../../hooks/useSessionNotification';
import SessionNotification from '../SessionNotification';

/**
 * Componente que maneja las notificaciones de sesión
 */
const SessionManager = () => {
  const { showSessionClosedNotification } = useAuth();
  const { 
    showNotification, 
    notificationMessage, 
    hideNotification 
  } = useSessionNotification();

  return (
    <>
      {showNotification && (
        <SessionNotification 
          message={notificationMessage}
          onClose={hideNotification}
        />
      )}
    </>
  );
};

export default SessionManager;
