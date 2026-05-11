import React from 'react';
import './styles.css';

const SuccessModal = ({ 
  isOpen, 
  onClose, 
  title, 
  message, 
  buttonText = 'Continuar'
}) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="success-modal-content">
        <div className="success-modal-header">
          <div className="success-icon">
            <span className="material-symbols-outlined">check_circle</span>
          </div>
          <h3 className="success-modal-title">{title || '¡Éxito!'}</h3>
        </div>
        <div className="success-modal-body">
          <p className="success-modal-text">
            {message || 'Operación completada exitosamente.'}
          </p>
        </div>
        <div className="success-modal-actions">
          <button 
            type="button" 
            className="btn-success" 
            onClick={onClose}
          >
            <span>{buttonText}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default SuccessModal;
