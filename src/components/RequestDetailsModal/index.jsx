import React from 'react';
import { useTranslation } from 'react-i18next';
import './styles.css';

const RequestDetailsModal = ({ isOpen, onClose, request, user }) => {
  const { t } = useTranslation();
  
  if (!isOpen || !request) return null;

  // Debug: ver qué datos recibe el modal
  console.log('Modal recibiendo request:', request);

  const formatDate = (dateString) => {
    if (!dateString) return t('requestDetails.dateNotAvailable');
    
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) {
        return t('requestDetails.dateNotAvailable');
      }
      
      return date.toLocaleDateString('es-ES', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      return t('requestDetails.dateNotAvailable');
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'pendiente':
        return t('requestDetails.statusText.pending');
      case 'asignada':
        return t('requestDetails.statusText.assigned');
      case 'en_progreso':
        return t('requestDetails.statusText.inProgress');
      case 'completada':
        return t('requestDetails.statusText.completed');
      case 'cancelada':
        return t('requestDetails.statusText.cancelled');
      default:
        return t('requestDetails.statusText.pending');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pendiente':
        return '#FFC107';
      case 'asignada':
        return '#17a2b8';
      case 'en_progreso':
        return '#3713ec';
      case 'completada':
        return '#28A745';
      case 'cancelada':
        return '#DC3545';
      default:
        return '#FFC107';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority?.toLowerCase()) {
      case 'alta':
        return '#dc2626';
      case 'media':
        return '#d97706';
      case 'baja':
        return '#16a34a';
      default:
        return '#6b7280';
    }
  };

  const getPriorityBgColor = (priority) => {
    switch (priority?.toLowerCase()) {
      case 'alta':
        return 'rgba(239, 68, 68, 0.1)';
      case 'media':
        return 'rgba(245, 158, 11, 0.1)';
      case 'baja':
        return 'rgba(34, 197, 94, 0.1)';
      default:
        return 'rgba(107, 114, 128, 0.1)';
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-container" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">{t('requestDetails.title')}</h2>
          <button className="modal-close" onClick={onClose}>
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="modal-content">
          {/* Información general */}
          <div className="details-section">
            <h3 className="section-title">{t('requestDetails.generalInfo')}</h3>
            <div className="section-content">
              <div className="info-row">
                <p className="info-label">{t('requestDetails.requestNumber')}</p>
                <p className="info-value">{request.requestNumber || `S-${request.id}`}</p>
              </div>
              <div className="info-row">
                <p className="info-label">{t('requestDetails.status')}</p>
                <span 
                  className="status-badge"
                  style={{ 
                    backgroundColor: `${getStatusColor(request.status)}20`,
                    color: getStatusColor(request.status)
                  }}
                >
                  {getStatusText(request.status)}
                </span>
              </div>
              <div className="info-row">
                <p className="info-label">{t('requestDetails.category')}</p>
                <p className="info-value">{request.category || t('requestDetails.noCategory')}</p>
              </div>
              <div className="info-row">
                <p className="info-label">{t('requestDetails.priority')}</p>
                <span 
                  className="priority-badge"
                  style={{
                    backgroundColor: getPriorityBgColor(request.priority),
                    color: getPriorityColor(request.priority)
                  }}
                >
                  {request.priority || t('requestDetails.priorityText.medium')}
                </span>
              </div>
            </div>
          </div>

          {/* Descripción */}
          <div className="details-section">
            <h3 className="section-title">{t('requestDetails.description')}</h3>
            <div className="section-content">
              <div className="description-content">
                <p className="description-text">
                  {request.description || request.title || t('requestDetails.noDescription')}
                </p>
              </div>
            </div>
          </div>

          {/* Información de contacto */}
          <div className="details-section">
            <h3 className="section-title">{t('requestDetails.contactInfo')}</h3>
            <div className="section-content">
              <div className="contact-info">
                <div className="info-row">
                  <p className="info-label">{t('requestDetails.phone')}</p>
                  <p className="info-value">{request.telefono || t('requestDetails.notSpecified')}</p>
                </div>
                <div className="info-row">
                  <p className="info-label">{t('requestDetails.address')}</p>
                  <p className="info-value">{request.direccion || t('requestDetails.notSpecifiedF')}</p>
                </div>
                {request.ubicacionLat && request.ubicacionLng && (
                  <div className="info-row">
                    <p className="info-label">{t('requestDetails.gpsLocation')}</p>
                    <p className="info-value location-coords">
                      <span className="material-symbols-outlined">place</span>
                      {request.ubicacionLat.toFixed(6)}, {request.ubicacionLng.toFixed(6)}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Archivos adjuntos */}
          {request.archivos && Array.isArray(request.archivos) && request.archivos.length > 0 && (
            <div className="details-section">
              <h3 className="section-title">{t('requestDetails.attachedFiles')}</h3>
              <div className="section-content">
                <div className="files-list">
                  {request.archivos.map((file, index) => (
                    <div key={index} className="file-item">
                      <span className="material-symbols-outlined file-icon">
                        {file.type?.startsWith('image/') ? 'image' : 'description'}
                      </span>
                      <span className="file-name">{file.name || `${t('requestDetails.file')} ${index + 1}`}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Observaciones */}
          {request.observaciones && (
            <div className="details-section">
              <h3 className="section-title">{t('requestDetails.observations')}</h3>
              <div className="section-content">
                <div className="observations-content">
                  <p className="observations-text">{request.observaciones}</p>
                </div>
              </div>
            </div>
          )}

          {/* Fechas */}
          <div className="details-section">
            <h3 className="section-title">{t('requestDetails.dates')}</h3>
            <div className="section-content">
              <div className="dates-info">
                <div className="info-row">
                  <p className="info-label">{t('requestDetails.creationDate')}</p>
                  <p className="info-value">{formatDate(request.createdAt)}</p>
                </div>
                <div className="info-row">
                  <p className="info-label">{t('requestDetails.lastUpdate')}</p>
                  <p className="info-value">{formatDate(request.updatedAt)}</p>
                </div>
                {request.fechaCompletada && (
                  <div className="info-row">
                    <p className="info-label">{t('requestDetails.completionDate')}</p>
                    <p className="info-value">{formatDate(request.fechaCompletada)}</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Datos personales del usuario */}
          {user && (
            <div className="details-section">
              <h3 className="section-title">{t('requestDetails.personalData')}</h3>
              <div className="section-content">
                <div className="personal-info">
                  <div className="info-row">
                    <p className="info-label">{t('requestDetails.name')}</p>
                    <p className="info-value">
                      {user?.usuario?.nombre || 
                       user?.usuario?.name || 
                       t('requestDetails.notSpecified')}
                    </p>
                  </div>
                  <div className="info-row">
                    <p className="info-label">{t('requestDetails.document')}</p>
                    <p className="info-value">
                      {user?.usuario?.numeroDocumento || 
                       user?.usuario?.cedula || 
                       user?.usuario?.documento || 
                       t('requestDetails.notSpecifiedF')}
                    </p>
                  </div>
                  <div className="info-row">
                    <p className="info-label">{t('requestDetails.email')}</p>
                    <p className="info-value">
                      {user?.usuario?.email || 
                       user?.usuario?.correo || 
                       t('requestDetails.notSpecified')}
                    </p>
                  </div>
                  <div className="info-row">
                    <p className="info-label">{t('requestDetails.phone')}</p>
                    <p className="info-value">
                      {user?.usuario?.telefono || 
                       user?.usuario?.celular || 
                       user?.usuario?.phone || 
                       t('requestDetails.notSpecified')}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button className="btn-secondary" onClick={onClose}>
            <span>{t('requestDetails.close')}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default RequestDetailsModal;
