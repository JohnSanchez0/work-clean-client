import React, { useState, useEffect } from 'react';
import './styles.css';

const SessionNotification = ({ message, onClose }) => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    // Auto-ocultar después de 10 segundos
    const timer = setTimeout(() => {
      setIsVisible(false);
      onClose();
    }, 10000);

    return () => clearTimeout(timer);
  }, [onClose]);

  const handleClose = () => {
    setIsVisible(false);
    onClose();
  };

  if (!isVisible) return null;

  return (
    <div className="session-notification">
      <div className="session-notification-content">
        <div className="session-notification-icon">
          🔄
        </div>
        <div className="session-notification-text">
          <h3>Sesión cerrada automáticamente</h3>
          <p>{message || 'Tu sesión ha sido cerrada.'}</p>
        </div>
        <button 
          className="session-notification-close"
          onClick={handleClose}
          aria-label="Cerrar notificación"
        >
          ×
        </button>
      </div>
    </div>
  );
};

export default SessionNotification;
