import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import './styles.css';

const Step3Summary = ({ formData, onBack, onConfirm }) => {
  const { t } = useTranslation();
  
  const user = useMemo(() => {
    try {
      const savedUser = localStorage.getItem('user');
      if (savedUser) {
        return JSON.parse(savedUser);
      }
      return null;
    } catch (error) {
      console.error('Error al obtener datos del usuario:', error);
      return null;
    }
  }, []);

  const handleBack = () => {
    onBack();
  };

  const handleConfirm = () => {
    onConfirm(formData);
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'Alta': return 'high';
      case 'Media': return 'medium';
      case 'Baja': return 'low';
      default: return 'medium';
    }
  };

  return (
    <div className="step3-container">
      <div className="step-header">
        <h2 className="step-title">{t('createRequest.step3Title') || 'Resumen de la Solicitud'}</h2>
        <p className="step-description">Revisa la información antes de confirmar tu solicitud</p>
      </div>

      <div className="summary-sections">
        {/* Categoría */}
        <div className="summary-section">
          <div className="section-header">
            <span className="material-symbols-outlined section-icon">category</span>
            <h3 className="section-title">{t('createRequest.requestType')}</h3>
          </div>
          <div className="section-content">
            <div className="summary-item">
              <span className="item-label">{t('createRequest.category')}</span>
              <div className="item-value category-value">
                <span className="material-symbols-outlined category-icon">
                  {formData.category?.icono || 'category'}
                </span>
                <span>{formData.category?.nombre || formData.category?.name || t('createRequest.notSpecifiedF')}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Detalles */}
        <div className="summary-section">
          <div className="section-header">
            <span className="material-symbols-outlined section-icon">description</span>
            <h3 className="section-title">{t('createRequest.requestDetails')}</h3>
          </div>
          <div className="section-content">
            <div className="summary-item">
              <span className="item-label">{t('createRequest.description')}</span>
              <p className="item-value description-text">
                {formData.description || t('createRequest.notSpecifiedF')}
              </p>
            </div>
            
            <div className="summary-grid">
              <div className="summary-item">
                <span className="item-label">{t('createRequest.contactPhone')}</span>
                <span className="item-value">{formData.phone || t('createRequest.notSpecified')}</span>
              </div>
              
              <div className="summary-item">
                <span className="item-label">{t('createRequest.address')}</span>
                <span className="item-value">{formData.address || t('createRequest.notSpecifiedF')}</span>
              </div>
              
              {formData.location && (
                <div className="summary-item">
                  <span className="item-label">{t('createRequest.gpsLocation')}</span>
                  <div className="item-value location-value">
                    <span className="material-symbols-outlined">place</span>
                    <span>{formData.location.lat.toFixed(6)}, {formData.location.lng.toFixed(6)}</span>
                  </div>
                </div>
              )}
              
              <div className="summary-item">
                <span className="item-label">{t('createRequest.priority')}</span>
                <span className={`item-value priority-badge priority-${getPriorityColor(formData.priority || 'Media')}`}>
                  {formData.priority || t('createRequest.priorityMedium')}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Archivos */}
        {formData.files && formData.files.length > 0 && (
          <div className="summary-section">
            <div className="section-header">
              <span className="material-symbols-outlined section-icon">attach_file</span>
              <h3 className="section-title">{t('createRequest.attachedFiles')} ({formData.files.length})</h3>
            </div>
            <div className="section-content">
              <div className="files-grid">
                {formData.files.map((file, index) => (
                  <div key={index} className="file-summary-item">
                    <span className="material-symbols-outlined file-icon">
                      {file.type.startsWith('image/') ? 'image' :
                       file.type.startsWith('video/') ? 'videocam' :
                       file.type.includes('pdf') ? 'picture_as_pdf' : 'description'}
                    </span>
                    <div className="file-details">
                      <span className="file-name">{file.name}</span>
                      <span className="file-size">{(file.size / 1024 / 1024).toFixed(2)} MB</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Datos Personales */}
        {user && (
          <div className="summary-section">
            <div className="section-header">
              <span className="material-symbols-outlined section-icon">person</span>
              <h3 className="section-title">{t('createRequest.personalData')}</h3>
            </div>
            <div className="section-content">
              <div className="summary-grid">
                <div className="summary-item">
                  <span className="item-label">{t('createRequest.name')}</span>
                  <span className="item-value">
                    {user?.usuario?.nombre || user?.usuario?.name || t('createRequest.notSpecified')}
                  </span>
                </div>
                <div className="summary-item">
                  <span className="item-label">{t('createRequest.document')}</span>
                  <span className="item-value">
                    {user?.usuario?.numeroDocumento || user?.usuario?.cedula || user?.usuario?.documento || t('createRequest.notSpecifiedF')}
                  </span>
                </div>
                <div className="summary-item">
                  <span className="item-label">{t('createRequest.email')}</span>
                  <span className="item-value">
                    {user?.usuario?.email || user?.usuario?.correo || t('createRequest.notSpecified')}
                  </span>
                </div>
                <div className="summary-item">
                  <span className="item-label">{t('createRequest.phone')}</span>
                  <span className="item-value">
                    {user?.usuario?.telefono || user?.usuario?.celular || user?.usuario?.phone || t('createRequest.notSpecified')}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="step-actions">
        <button type="button" className="btn-secondary" onClick={handleBack}>
          <span className="material-symbols-outlined">arrow_back</span>
          <span>{t('createRequest.back')}</span>
        </button>
        <button type="button" className="btn-primary" onClick={handleConfirm}>
          <span className="material-symbols-outlined">check_circle</span>
          <span>{t('createRequest.confirmRequest')}</span>
        </button>
      </div>
    </div>
  );
};

export default Step3Summary;
