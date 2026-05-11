import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import AdminSidebar from '../../../components/AdminSidebar';
import SuccessModal from '../../../components/SuccessModal';
import { api } from '../../../services/api';
import './styles.css';

const RequestsPage = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isMobile, setIsMobile] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successTitle, setSuccessTitle] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [showFilesModal, setShowFilesModal] = useState(false);

  useEffect(() => {
    fetchRequests();
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/api/admin/requests?t=${Date.now()}`);
      setRequests(response);
      if (response.length > 0 && !selectedRequest) {
        setSelectedRequest(response[0]);
      }
    } catch (error) {
      console.error('Error obteniendo solicitudes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRequestClick = (request) => {
    setSelectedRequest(request);
    if (isMobile) {
      setShowDetails(true);
    }
  };

  const handleBackToList = () => {
    setShowDetails(false);
  };

  const handleApprove = async (requestId) => {
    try {
      await api.put(`/api/admin/requests/${requestId}/approve`);
      
      // Obtener el nombre del trabajador para el mensaje
      const request = requests.find(r => r.id === requestId);
      const workerName = request?.worker 
        ? `${request.worker.firstName} ${request.worker.lastName}` 
        : 'el trabajador';
      
      // Actualizar la lista primero para que se refleje el cambio
      await fetchRequests();
      
      // Mostrar mensaje de éxito
      setSuccessTitle('¡Solicitud Aprobada!');
      setSuccessMessage(`La solicitud #${requestId} de ${workerName} ha sido aprobada exitosamente. El trabajador ahora puede acceder a la plataforma.`);
      setShowSuccessModal(true);
      
      // Limpiar selección
      if (selectedRequest?.id === requestId) {
        setSelectedRequest(null);
        if (isMobile) setShowDetails(false);
      }
    } catch (error) {
      console.error('Error aprobando solicitud:', error);
      setSuccessTitle('Error');
      setSuccessMessage('No se pudo aprobar la solicitud. Por favor, inténtalo de nuevo.');
      setShowSuccessModal(true);
    }
  };

  const handleReject = async (requestId) => {
    try {
      await api.put(`/api/admin/requests/${requestId}/reject`);
      
      // Obtener el nombre del trabajador para el mensaje
      const request = requests.find(r => r.id === requestId);
      const workerName = request?.worker 
        ? `${request.worker.firstName} ${request.worker.lastName}` 
        : 'el trabajador';
      
      // Actualizar la lista primero para que se refleje el cambio
      await fetchRequests();
      
      // Mostrar mensaje de éxito
      setSuccessTitle('Solicitud Rechazada');
      setSuccessMessage(`La solicitud #${requestId} de ${workerName} ha sido rechazada.`);
      setShowSuccessModal(true);
      
      // Limpiar selección
      if (selectedRequest?.id === requestId) {
        setSelectedRequest(null);
        if (isMobile) setShowDetails(false);
      }
    } catch (error) {
      console.error('Error rechazando solicitud:', error);
      setSuccessTitle('Error');
      setSuccessMessage('No se pudo rechazar la solicitud. Por favor, inténtalo de nuevo.');
      setShowSuccessModal(true);
    }
  };

  const handleCloseSuccessModal = () => {
    setShowSuccessModal(false);
    setSuccessTitle('');
    setSuccessMessage('');
  };

  const filteredRequests = requests.filter(request => {
    const matchesSearch = 
      request.worker?.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      request.worker?.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      request.id.toString().includes(searchTerm);
    
    const matchesStatus = statusFilter === 'all' || request.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const getStatusCounts = () => {
    return {
      all: requests.length,
      pending: requests.filter(r => r.status === 'pending').length,
      approved: requests.filter(r => r.status === 'approved').length,
      rejected: requests.filter(r => r.status === 'rejected').length
    };
  };

  const statusCounts = getStatusCounts();

  const getStatusBadge = (status) => {
    const statusMap = {
      pending: { class: 'pending', text: t('admin.pending'), icon: 'schedule' },
      approved: { class: 'approved', text: t('admin.approved'), icon: 'check_circle' },
      rejected: { class: 'rejected', text: t('admin.rejected'), icon: 'cancel' }
    };
    return statusMap[status] || statusMap.pending;
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="admin-layout">
        <AdminSidebar />
        <main className="admin-main-content">
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>{t('admin.loading')}</p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="admin-layout">
      <AdminSidebar />

      <main className="admin-main-content requests-page">

        <div className="requests-container">
          {/* Left Panel: Requests List */}
          <div className={`requests-list-panel ${isMobile && showDetails ? 'hidden-mobile' : ''}`}>
            <div className="requests-list-header">
              <div className="search-container">
                <div className="search-input-wrapper">
                  <span className="material-symbols-outlined search-icon">search</span>
                  <input 
                    className="search-input" 
                    type="search"
                    placeholder={t('admin.searchRequests') || 'Buscar por nombre o ID...'} 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                  {searchTerm && (
                    <button 
                      className="clear-search-btn"
                      onClick={() => setSearchTerm('')}
                      aria-label="Limpiar búsqueda"
                    >
                      <span className="material-symbols-outlined">close</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Requests List */}
            <div className="requests-list-content">
              {loading ? (
                <div className="loading-message">
                  <div className="loading-spinner"></div>
                  <p>Cargando solicitudes...</p>
                </div>
              ) : filteredRequests.length === 0 ? (
                <div className="no-requests-message">
                  <span className="material-symbols-outlined">inbox</span>
                  <h3>No hay solicitudes</h3>
                  <p>{searchTerm ? 'No se encontraron resultados para tu búsqueda' : 'No hay solicitudes pendientes'}</p>
                </div>
              ) : (
                <div className="requests-cards">
                  {filteredRequests.map((request) => {
                    const statusBadge = getStatusBadge(request.status);
                    return (
                      <div
                        key={request.id}
                        className={`request-card ${selectedRequest?.id === request.id ? 'selected' : ''}`}
                        onClick={() => handleRequestClick(request)}
                      >
                        <div className="request-card-header">
                          <div className="request-card-id">
                            <span className="material-symbols-outlined">tag</span>
                            <span>#{request.id}</span>
                          </div>
                          <span className={`status-badge ${statusBadge.class}`}>
                            {request.status !== 'pending' && (
                              <span className="material-symbols-outlined status-icon">{statusBadge.icon}</span>
                            )}
                            {statusBadge.text}
                          </span>
                        </div>
                        <div className="request-card-body">
                          <h3 className="request-card-title">
                            {request.worker?.firstName} {request.worker?.lastName}
                          </h3>
                          <p className="request-card-subtitle">{t('admin.workerRegistration')}</p>
                        </div>
                        <div className="request-card-footer">
                          <div className="request-card-date">
                            <span className="material-symbols-outlined">calendar_today</span>
                            <span>{new Date(request.createdAt).toLocaleDateString('es-ES')}</span>
                          </div>
                          <span className="material-symbols-outlined request-arrow">chevron_right</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Right Panel: Request Details */}
          <div className={`request-details-panel ${isMobile && !showDetails ? 'hidden-mobile' : ''}`}>
            {isMobile && showDetails && (
              <button className="back-to-list-btn" onClick={handleBackToList}>
                <span className="material-symbols-outlined">arrow_back</span>
                <span>Volver a la lista</span>
              </button>
            )}
            
            {selectedRequest ? (
              <div className="details-wrapper">
                {/* Details Header */}
                <div className="details-header">
                  <div className="details-header-top">
                    <div className="details-title-section">
                      <div className="details-id-badge">
                        <span className="material-symbols-outlined">description</span>
                        <span>Solicitud #{selectedRequest.id}</span>
                      </div>
                      <span className={`status-badge-large ${getStatusBadge(selectedRequest.status).class}`}>
                        {selectedRequest.status !== 'pending' && (
                          <span className="material-symbols-outlined status-icon">
                            {getStatusBadge(selectedRequest.status).icon}
                          </span>
                        )}
                        {getStatusBadge(selectedRequest.status).text}
                      </span>
                    </div>
                  </div>
                  
                  {selectedRequest.status === 'pending' && (
                    <div className="details-actions">
                      <button 
                        className="action-btn approve"
                        onClick={() => handleApprove(selectedRequest.id)}
                      >
                        <span className="material-symbols-outlined">check_circle</span>
                        <span>{t('admin.approve')}</span>
                      </button>
                      <button 
                        className="action-btn reject"
                        onClick={() => handleReject(selectedRequest.id)}
                      >
                        <span className="material-symbols-outlined">cancel</span>
                        <span>{t('admin.reject')}</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Details Content */}
                <div className="details-content">
                  {/* Applicant Info */}
                  <div className="info-card">
                    <div className="info-card-header">
                      <span className="material-symbols-outlined info-card-icon">person</span>
                      <h3 className="info-card-title">{t('admin.applicantInfo')}</h3>
                    </div>
                    <div className="info-grid">
                      <div className="info-item">
                        <p className="info-label">
                          <span className="material-symbols-outlined">badge</span>
                          {t('admin.name')}
                        </p>
                        <p className="info-value">
                          {selectedRequest.worker?.firstName} {selectedRequest.worker?.lastName}
                        </p>
                      </div>
                      <div className="info-item">
                        <p className="info-label">
                          <span className="material-symbols-outlined">email</span>
                          {t('admin.email')}
                        </p>
                        <p className="info-value">{selectedRequest.worker?.email || 'N/A'}</p>
                      </div>
                      <div className="info-item">
                        <p className="info-label">
                          <span className="material-symbols-outlined">phone</span>
                          {t('admin.phone')}
                        </p>
                        <p className="info-value">{selectedRequest.worker?.phoneNumber || 'N/A'}</p>
                      </div>
                      <div className="info-item">
                        <p className="info-label">
                          <span className="material-symbols-outlined">description</span>
                          {t('admin.documentType')}
                        </p>
                        <p className="info-value">{selectedRequest.worker?.documentType || 'N/A'}</p>
                      </div>
                      <div className="info-item">
                        <p className="info-label">
                          <span className="material-symbols-outlined">fingerprint</span>
                          {t('admin.documentNumber')}
                        </p>
                        <p className="info-value">{selectedRequest.worker?.documentNumber || 'N/A'}</p>
                      </div>
                      <div className="info-item">
                        <p className="info-label">
                          <span className="material-symbols-outlined">calendar_today</span>
                          {t('admin.registrationDate')}
                        </p>
                        <p className="info-value">{formatDate(selectedRequest.createdAt)}</p>
                      </div>
                    </div>
                  </div>

                  {/* Request Details */}
                  <div className="info-card">
                    <div className="info-card-header">
                      <span className="material-symbols-outlined info-card-icon">info</span>
                      <h3 className="info-card-title">{t('admin.requestDetails')}</h3>
                    </div>
                    <div className="info-content">
                      <div className="info-item">
                        <p className="info-label">
                          <span className="material-symbols-outlined">category</span>
                          {t('admin.requestType')}
                        </p>
                        <p className="info-value">{t('admin.workerRegistration')}</p>
                      </div>
                      <div className="info-item">
                        <p className="info-label">
                          <span className="material-symbols-outlined">description</span>
                          {t('admin.description')}
                        </p>
                        <p className="info-description">
                          {t('admin.workerRegistrationDescription') || 'Solicitud de registro como trabajador en la plataforma'}
                        </p>
                      </div>
                      {selectedRequest.worker?.certificados && selectedRequest.worker.certificados.length > 0 && (
                        <div className="info-item">
                          <p className="info-label">
                            <span className="material-symbols-outlined">attach_file</span>
                            {t('admin.attachedFiles')}
                          </p>
                          <div className="file-item">
                            <span className="material-symbols-outlined file-icon">description</span>
                            <div className="file-info">
                              <p className="file-name">{t('admin.certificates') || 'Certificados'}</p>
                              <p className="file-size">
                                {selectedRequest.worker.certificados.length} {selectedRequest.worker.certificados.length === 1 ? 'archivo' : 'archivos'}
                              </p>
                            </div>
                            <button 
                              className="view-btn" 
                              aria-label="Ver certificados"
                              onClick={() => setShowFilesModal(true)}
                            >
                              <span className="material-symbols-outlined">visibility</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                </div>
              </div>
            ) : (
              <div className="welcome-screen">
                <div className="welcome-content">
                  <span className="material-symbols-outlined welcome-icon">inbox</span>
                  <h2 className="welcome-title">{t('admin.selectRequest') || 'Selecciona una solicitud'}</h2>
                  <p className="welcome-description">
                    {t('admin.selectRequestDescription') || 'Haz clic en una solicitud de la lista para ver sus detalles'}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Modal de Éxito */}
      <SuccessModal 
        isOpen={showSuccessModal}
        onClose={handleCloseSuccessModal}
        title={successTitle}
        message={successMessage}
        buttonText="Continuar"
      />

      {/* Modal de Archivos */}
      {showFilesModal && selectedRequest?.worker?.certificados && (
        <div className="files-modal-overlay" onClick={() => setShowFilesModal(false)}>
          <div className="files-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="files-modal-header">
              <h3 className="files-modal-title">
                <span className="material-symbols-outlined">attach_file</span>
                Archivos Adjuntos
              </h3>
              <button 
                className="files-modal-close"
                onClick={() => setShowFilesModal(false)}
                aria-label="Cerrar"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="files-modal-body">
              <div className="files-modal-info">
                <p className="files-modal-subtitle">
                  <span className="material-symbols-outlined">info</span>
                  {selectedRequest.worker.certificados.length} {selectedRequest.worker.certificados.length === 1 ? 'archivo' : 'archivos'} cargado{selectedRequest.worker.certificados.length === 1 ? '' : 's'} por el trabajador
                </p>
              </div>
              <div className="files-list">
                {selectedRequest.worker.certificados.map((certificado, index) => {
                  const isPDF = certificado.nombreArchivo?.toLowerCase().endsWith('.pdf') || 
                               certificado.archivoUrl?.toLowerCase().includes('.pdf') || 
                               certificado.archivoUrl?.toLowerCase().includes('pdf');
                  const fileName = certificado.nombreArchivo || certificado.nombre || `Archivo ${index + 1}`;
                  
                  return (
                    <a
                      key={index}
                      href={certificado.archivoUrl}
                      download={fileName}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="file-card"
                    >
                      <div className="file-card-content">
                        <div className="file-card-header">
                          <div className="file-card-icon-wrapper">
                            <span className="material-symbols-outlined file-card-icon">
                              {isPDF ? 'picture_as_pdf' : 'image'}
                            </span>
                          </div>
                          <div className="file-card-info">
                            <p className="file-card-name">{fileName}</p>
                            <div className="file-card-meta">
                              {certificado.tamaño && (
                                <span className="file-card-size">
                                  <span className="material-symbols-outlined">storage</span>
                                  {(certificado.tamaño / 1024 / 1024).toFixed(2)} MB
                                </span>
                              )}
                              <span className="file-card-type">
                                <span className="material-symbols-outlined">description</span>
                                {isPDF ? 'PDF' : 'Imagen'}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="file-card-arrow">
                          <span className="material-symbols-outlined">arrow_forward</span>
                        </div>
                      </div>
                    </a>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RequestsPage;
