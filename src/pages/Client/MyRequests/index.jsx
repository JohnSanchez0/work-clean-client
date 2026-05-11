import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import ClientSidebar from '../../../components/ClientSidebar';
import RequestDetailsModal from '../../../components/RequestDetailsModal';
import { useAuth } from '../../../hooks/useAuth';
import { api } from '../../../services/api';
import './styles.css';

const MyRequestsPage = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { cerrarSesion, user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    fetchRequests();
  }, []);

  useEffect(() => {
    fetchRequests();
  }, [statusFilter]);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      
      // Obtener solicitudes del cliente desde la API
      const response = await api.obtenerMisSolicitudes({
        page: 1,
        limit: 50,
        estado: statusFilter !== 'all' ? statusFilter : undefined
      });
      
      if (response.success) {
        // Debug: ver qué datos recibimos de la API
        console.log('Datos recibidos de la API:', response.data);
        console.log('Primera solicitud:', response.data.solicitudes?.[0]);
        
        // Transformar los datos de la API al formato esperado por el componente
        const transformedRequests = response.data.solicitudes.map(request => ({
          id: request.id,
          title: request.descripcion,
          description: request.descripcion,
          status: request.estado,
          statusText: getStatusText(request.estado),
          category: request.categoria?.nombre || 'Sin categoría',
          requestNumber: `S-${request.id}`,
          createdAt: request.createdAt, // Pasar fecha sin formatear para el modal
          updatedAt: request.updatedAt, // Pasar fecha sin formatear para el modal
          // Campos adicionales para el modal
          telefono: request.telefono,
          direccion: request.direccion,
          prioridad: request.prioridad,
          ubicacionLat: request.ubicacionLat,
          ubicacionLng: request.ubicacionLng,
          archivos: request.archivos,
          observaciones: request.observaciones,
          fechaCompletada: request.fechaCompletada
        }));
        
        setRequests(transformedRequests);
      } else {
        console.error('Error en la respuesta de la API:', response.message);
        setRequests([]);
      }
    } catch (error) {
      console.error('Error obteniendo solicitudes:', error);
      setRequests([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateRequest = () => {
    navigate('/client/create-request');
  };

  const handleViewDetails = (requestId) => {
    const request = requests.find(r => r.id === requestId);
    if (request) {
      setSelectedRequest(request);
      setIsModalOpen(true);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedRequest(null);
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'pendiente':
        return t('myRequests.statusText.pending');
      case 'asignada':
        return t('myRequests.statusText.assigned');
      case 'en_progreso':
        return t('myRequests.statusText.inProgress');
      case 'completada':
        return t('myRequests.statusText.completed');
      case 'cancelada':
        return t('myRequests.statusText.cancelled');
      default:
        return t('myRequests.statusText.pending');
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return t('myRequests.dateNotAvailable');
    
    try {
      const date = new Date(dateString);
      
      // Verificar si la fecha es válida
      if (isNaN(date.getTime())) {
        console.log('Fecha inválida:', dateString);
        return t('myRequests.dateNotAvailable');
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
      return t('myRequests.dateNotAvailable');
    }
  };

  const getStatusClass = (status) => {
    switch (status) {
      case 'pendiente':
        return 'status-pending';
      case 'asignada':
        return 'status-assigned';
      case 'en_progreso':
        return 'status-progress';
      case 'completada':
        return 'status-resolved';
      case 'cancelada':
        return 'status-cancelled';
      default:
        return 'status-pending';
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

  const filteredRequests = requests.filter(request => {
    const matchesSearch = request.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         request.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         request.requestNumber.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || request.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="client-layout">
      <ClientSidebar />

      <main className="client-main-content">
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
              <h2 className="page-title">{t('myRequests.title')}</h2>
            </div>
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
                  placeholder={t('myRequests.searchPlaceholder')}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <div className="controls-section">
              <div className="filter-buttons">
                <button className="filter-button">
                  <p className="filter-text">{t('myRequests.status')}</p>
                  <span className="material-symbols-outlined">expand_more</span>
                </button>
              </div>
              <button className="new-request-button" onClick={handleCreateRequest}>
                <span>{t('myRequests.newRequest')}</span>
              </button>
            </div>
          </div>

          <div className="requests-list">
            {loading ? (
              <div className="loading-state">
                <p>{t('myRequests.loadingRequests')}</p>
              </div>
            ) : filteredRequests.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">
                  <svg className="empty-svg" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path d="M20 6h-4V4c0-1.1-.9-2-2-2h-4c-1.1 0-2 .9-2 2v2H4c-1.1 0-2 .9-2 2v11c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm-6 0h-4V4h4v2z"></path>
                  </svg>
                </div>
                <h3 className="empty-title">{t('myRequests.noRequests')}</h3>
                <p className="empty-description">{t('myRequests.noRequestsDescription')}</p>
                <button className="empty-action-button" onClick={handleCreateRequest}>
                  <span>{t('myRequests.createFirstRequest')}</span>
                </button>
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
                        {request.status === 'resolved' ? t('myRequests.resolved') : t('myRequests.created')}: {formatDate(request.createdAt)}
                      </p>
                    </div>
                    <button 
                      className="view-details-button"
                      onClick={() => handleViewDetails(request.id)}
                    >
                      <span>{t('myRequests.viewDetails')}</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </main>

      {/* Modal de detalles */}
      <RequestDetailsModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        request={selectedRequest}
        user={user}
      />
    </div>
  );
};

export default MyRequestsPage;
