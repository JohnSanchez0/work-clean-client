import React from 'react';
import './styles.css';

const ConfirmModal = ({ 
  isOpen, 
  onConfirm, 
  onCancel, 
  title, 
  message, 
  confirmText, 
  cancelText, 
  isLoading = false, 
  error = null 
}) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h3 className="modal-title">{title || 'Confirmar'}</h3>
        </div>
        <div className="modal-body">
          <p className="modal-text">
            {message || '¿Estás seguro de que deseas continuar?'}
          </p>
          {error && (
            <div className="error-message" style={{ 
              background: '#fee', 
              color: '#c33', 
              padding: '10px', 
              margin: '10px 0', 
              borderRadius: '4px',
              border: '1px solid #fcc'
            }}>
              {error}
            </div>
          )}
        </div>
        <div className="modal-actions">
          <button 
            type="button" 
            className="btn-secondary" 
            onClick={onCancel}
            disabled={isLoading}
          >
            <span>{cancelText || 'Cancelar'}</span>
          </button>
          <button 
            type="button" 
            className="btn-primary" 
            onClick={onConfirm}
            disabled={isLoading}
          >
            {isLoading ? (
              <span>
                <span className="material-symbols-outlined" style={{ 
                  animation: 'spin 1s linear infinite',
                  marginRight: '8px'
                }}>
                  refresh
                </span>
                {confirmText || 'Procesando...'}
              </span>
            ) : (
              <span>{confirmText || 'Confirmar'}</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;
