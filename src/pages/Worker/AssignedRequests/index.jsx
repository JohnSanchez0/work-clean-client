import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import LanguageSwitcher from '../../../components/languageSwitcher';
import WorkerSidebar from '../../../components/WorkerSidebar';
import RequestConfirmationModal from '../../../components/RequestConfirmationModal';
import SuccessModal from '../../../components/SuccessModal';
import { useAuth } from '../../../hooks/useAuth';
import { api } from '../../../services/api';
import './styles.css';

const AssignedRequestsPage = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { cerrarSesion, user } = useAuth();
  const [assignedRequests, setAssignedRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('asignado');
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [successTitle, setSuccessTitle] = useState('');

  useEffect(() => {
    // Debug: mostrar estructura del usuario
    console.log('🔍 Usuario en AssignedRequests:', user);
    console.log('🔍 Estructura completa del usuario:', JSON.stringify(user, null, 2));
    
    // Solo hacer la llamada si el usuario está cargado
    if (user) {
      fetchAssignedRequests();
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      fetchAssignedRequests();
    }
  }, [statusFilter, user]);

  const fetchAssignedRequests = async () => {
    try {
      setLoading(true);
      
      // Obtener el ID del trabajador del usuario autenticado
      const trabajadorId = user?.trabajador?.id;
      
      if (!trabajadorId) {
        console.error('❌ No se pudo obtener el ID del trabajador');
        console.log('🔍 Usuario actual:', user);
        console.log('🔍 Estructura del usuario:', JSON.stringify(user, null, 2));
        setAssignedRequests([]);
        return;
      }
      
      console.log('🔍 Obteniendo asignaciones del trabajador:', trabajadorId);
      
      // Obtener asignaciones del trabajador
      const response = await api.obtenerAsignacionesTrabajador(trabajadorId, {
        estado: 'asignado'
      });
      
      console.log('🔍 Respuesta de asignaciones del trabajador:', response);
      
      if (response.success) {
        // La respuesta viene con 'data' en lugar de 'asignaciones'
        const asignaciones = response.data || [];
        
        console.log('🔍 Asignaciones recibidas del backend:', asignaciones);
        console.log('🔍 Primera asignación (si existe):', asignaciones[0]);
        
        // Transformar los datos de asignaciones al formato esperado
        const transformedRequests = asignaciones.map(asignacion => ({
          id: asignacion.id,
          asignacionId: asignacion.id,
          solicitudId: asignacion.solicitudId,
          title: asignacion.solicitud?.descripcion || 'Sin descripción',
          description: asignacion.solicitud?.descripcion || 'Sin descripción',
          status: asignacion.estado,
          statusText: getStatusText(asignacion.estado),
          category: asignacion.solicitud?.categoria?.nombre || 'Sin categoría',
          requestNumber: `S-${asignacion.solicitudId}`,
          createdAt: asignacion.createdAt,
          updatedAt: asignacion.updatedAt,
          // Campos adicionales para el modal
          telefono: asignacion.solicitud?.telefono,
          direccion: asignacion.solicitud?.direccion,
          prioridad: asignacion.solicitud?.prioridad,
          ubicacionLat: asignacion.solicitud?.ubicacionLat,
          ubicacionLng: asignacion.solicitud?.ubicacionLng,
          archivos: asignacion.solicitud?.archivos,
          observaciones: asignacion.observaciones,
          fechaCompletada: asignacion.fechaCompletado,
          cliente: asignacion.solicitud?.cliente,
          fechaAceptada: asignacion.fechaAsignacion
        }));
        
        setAssignedRequests(transformedRequests);
        console.log('✅ Asignaciones en progreso obtenidas:', transformedRequests.length);
        console.log('📊 Total de asignaciones del trabajador:', asignaciones.length);
      } else {
        console.error('❌ Error obteniendo asignaciones en progreso:', response.message);
        setAssignedRequests([]);
      }
    } catch (error) {
      console.error('❌ Error obteniendo asignaciones en progreso:', error);
      setAssignedRequests([]);
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = (request) => {
    setSelectedRequest(request);
    setShowDetailsModal(true);
  };

  const handleCloseDetailsModal = () => {
    setShowDetailsModal(false);
    setSelectedRequest(null);
  };

  const handleStartWork = async (request) => {
    try {
      const response = await api.actualizarEstadoAsignacion(
        request.asignacionId, 
        'en_proceso', 
        'Trabajador comenzó a trabajar en la tarea'
      );
      
      if (response.success) {
        // Actualizar la lista de solicitudes
        fetchAssignedRequests();
        // Mostrar modal de éxito
        setSuccessTitle('¡Trabajo Iniciado!');
        setSuccessMessage('¡Excelente! Has comenzado a trabajar en esta tarea. El cliente será notificado de que estás trabajando.');
        setShowSuccessModal(true);
      } else {
        setSuccessTitle('Error');
        setSuccessMessage('No se pudo iniciar el trabajo. Por favor, inténtalo de nuevo.');
        setShowSuccessModal(true);
      }
    } catch (error) {
      console.error('Error iniciando trabajo:', error);
      setSuccessTitle('Error');
      setSuccessMessage('Ocurrió un error al iniciar el trabajo. Por favor, inténtalo de nuevo.');
      setShowSuccessModal(true);
    }
  };

  const handleCloseSuccessModal = () => {
    setShowSuccessModal(false);
    setSuccessMessage('');
    setSuccessTitle('');
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'asignado':
        return t('assignedRequests.statusText.assigned');
      case 'en_proceso':
        return t('assignedRequests.statusText.inProgress');
      case 'completado':
        return t('assignedRequests.statusText.completed');
      case 'cancelado':
        return t('assignedRequests.statusText.cancelled');
      default:
        return t('assignedRequests.statusText.assigned');
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return t('assignedRequests.dateNotAvailable');
    
    try {
      const date = new Date(dateString);
      
      if (isNaN(date.getTime())) {
        console.log('Fecha inválida:', dateString);
        return t('assignedRequests.dateNotAvailable');
      }
      
      return date.toLocaleDateString('es-ES', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      console.error('Error formateando fecha:', error, 'Fecha original:', dateString);
      return t('pendingRequests.dateNotAvailable');
    }
  };

  const getStatusClass = (status) => {
    switch (status) {
      case 'asignado':
        return 'status-assigned';
      case 'en_proceso':
        return 'status-progress';
      case 'completado':
        return 'status-resolved';
      case 'cancelado':
        return 'status-cancelled';
      default:
        return 'status-assigned';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'asignado':
        return '#17a2b8';
      case 'en_proceso':
        return '#3713ec';
      case 'completado':
        return '#28A745';
      case 'cancelado':
        return '#DC3545';
      default:
        return '#17a2b8';
    }
  };

  const filteredRequests = assignedRequests.filter(request => {
    const matchesSearch = request.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         request.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         request.requestNumber.toLowerCase().includes(searchTerm.toLowerCase());
    // Solo mostrar asignaciones asignadas (pendientes de iniciar)
    const matchesStatus = request.status === 'asignado';
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="worker-layout">
      <WorkerSidebar />

      <main className="worker-main-content">
        <div className="requests-header">
          <div className="requests-title-section">
            <div className="logo-section">
              <div className="logo-icon">
                <svg fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
                  <g clipPath="url(#clip0_6_543)">
                    <path d="M42.1739 20.1739L27.8261 5.82609C29.1366 7.13663 28.3989 10.1876 26.2002 13.7654C24.8538 15.9564 22.9595 18.3449 20.6522 20.6522C18.3449 22.9595 15.9564 24.8538 13.7654 26.2002C10.1876 28.3989 7.13663 29.1366 5.82609 27.8261L20.1739 42.1739C21.4845 43.4845 24.5355 42.7467 28.1133 40.548C30.3042 39.2016 32.6927 37.3073 35 35C37.3073 32.6927 39.2016 30.3042 40.548 28.1133C42.7467 24.5355 43.4845 21.4845 42.1739 20.1739Z" fill="currentColor"></path>
                    <path clipRule="evenodd" d="M7.24189 26.4066C7.31369 26.4411 7.64204 26.5637 8.52504 26.3738C9.59462 26.1438 11.0343 25.5311 12.7183 24.4963C14.7583 23.2426 17.0256 21.4503 19.238 19.238C21.4503 17.0256 23.2426 14.7583 24.4963 12.7183C25.5311 11.0343 26.1438 9.59463 26.3738 8.52504C26.5637 7.64204 26.4411 7.31369 26.4066 7.24189C26.345 7.21246 26.143 7.14535 25.6664 7.1918C24.9745 7.25925 23.9954 7.5498 22.7699 8.14278C20.3369 9.32007 17.3369 11.4915 14.4142 14.4142C11.4915 17.3369 9.32007 20.3369 8.14278 22.7699C7.5498 23.9954 7.25925 24.9745 7.1918 25.6664C7.14534 26.143 7.21246 26.345 7.24189 26.4066ZM29.9001 10.7285C29.4519 12.0322 28.7617 13.4172 27.9042 14.8126C26.465 17.1544 24.4686 19.6641 22.0664 22.0664C19.6641 24.4686 17.1544 26.465 14.8126 27.9042C13.4172 28.7617 12.0322 29.4519 10.7285 29.9001L21.5754 40.747C21.6001 40.7606 21.8995 40.931 22.8729 40.7217C23.9424 40.4916 25.3821 39.879 27.0661 38.8441C29.1062 37.5904 31.3734 35.7982 33.5858 33.5858C35.7982 31.3734 37.5904 29.1062 38.8441 27.0661C39.879 25.3821 40.4916 23.9425 40.7216 22.8729C40.931 21.8995 40.7606 21.6001 40.747 21.5754L29.9001 10.7285ZM29.2403 4.41187L43.5881 18.7597C44.9757 20.1473 44.9743 22.1235 44.6322 23.7139C44.2714 25.3919 43.4158 27.2666 42.252 29.1604C40.8128 31.5022 38.8165 34.012 36.4142 36.4142C34.012 38.8165 31.5022 40.8128 29.1604 42.252C27.2666 43.4158 25.3919 44.2714 23.7139 44.6322C22.1235 44.9743 20.1473 44.9757 18.7597 43.5881L4.41187 29.2403C3.29027 28.1187 3.08209 26.5973 3.21067 25.2783C3.34099 23.9415 3.8369 22.4852 4.54214 21.0277C5.96129 18.0948 8.43335 14.7382 11.5858 11.5858C14.7382 8.43335 18.0948 5.9613 21.0277 4.54214C22.4852 3.8369 23.9415 3.34099 25.2783 3.21067C26.5973 3.08209 28.1187 3.29028 29.2403 4.41187Z" fill="currentColor" fillRule="evenodd"></path>
                  </g>
                  <defs>
                    <clipPath id="clip0_6_543"><rect fill="white" height="48" width="48"></rect></clipPath>
                  </defs>
                </svg>
              </div>
              <h2 className="page-title">{t('assignedRequests.title')}</h2>
            </div>
          </div>
          <div className="requests-header-actions">
            <LanguageSwitcher />
            <button className="action-button" onClick={cerrarSesion}>
              <span className="material-symbols-outlined">logout</span>
              <span className="button-text">{t('worker.logout')}</span>
            </button>
          </div>
        </div>

        <div className="requests-content">
          <div className="requests-controls">
            <div className="search-section">
              <div className="search-input-container">
                <div className="search-icon">
                  <span className="material-symbols-outlined">search</span>
                </div>
                <input
                  type="text"
                  className="search-input"
                  placeholder={t('assignedRequests.searchPlaceholder')}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="requests-list">
            {loading ? (
              <div className="loading-state">
                <p>{t('assignedRequests.loadingRequests')}</p>
              </div>
            ) : filteredRequests.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">
                  <svg className="empty-svg" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path d="M20 6h-4V4c0-1.1-.9-2-2-2h-4c-1.1 0-2 .9-2 2v2H4c-1.1 0-2 .9-2 2v11c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm-6 0h-4V4h4v2z"></path>
                  </svg>
                </div>
                <h3 className="empty-title">{t('assignedRequests.noRequests')}</h3>
                <p className="empty-description">{t('assignedRequests.noRequestsDescription')}</p>
              </div>
            ) : (
              filteredRequests.map((request) => (
                <div key={request.id} className="request-card">
                  <div className="request-content">
                    <div className="request-info">
                      <div className="request-header">
                        <span 
                          className={`status-badge ${getStatusClass(request.status)}`}
                          style={{ 
                            backgroundColor: `${getStatusColor(request.status)}20`,
                            color: getStatusColor(request.status)
                          }}
                        >
                          {request.statusText}
                        </span>
                        <p className="request-number">{request.category} #{request.requestNumber}</p>
                      </div>
                      <p className="request-title">{request.title}</p>
                      <p className="request-date">
                        {request.status === 'completada' ? t('assignedRequests.completed') : t('assignedRequests.accepted')}: {formatDate(request.fechaAceptada || request.createdAt)}
                      </p>
                    </div>
                    <div className="request-actions">
                      <div className="action-buttons">
                        <button 
                          className="view-button"
                          onClick={() => handleViewDetails(request)}
                        >
                          <span className="material-symbols-outlined">visibility</span>
                          <span>{t('assignedRequests.viewDetails')}</span>
                        </button>
                        {request.status === 'asignado' && (
                          <button 
                            className="complete-button"
                            onClick={() => handleStartWork(request)}
                          >
                            <span className="material-symbols-outlined">work</span>
                            <span>{t('assignedRequests.startWork')}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </main>

      {/* Modal de detalles */}
      <RequestConfirmationModal
        isOpen={showDetailsModal}
        onClose={handleCloseDetailsModal}
        request={selectedRequest}
        showConfirmButtons={false}
        title="Detalles de la Solicitud"
      />

      {/* Modal de éxito */}
      <SuccessModal
        isOpen={showSuccessModal}
        onClose={handleCloseSuccessModal}
        title={successTitle}
        message={successMessage}
        buttonText="Continuar"
      />
    </div>
  );
};

export default AssignedRequestsPage;
