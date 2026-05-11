import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import ClientSidebar from '../../components/ClientSidebar';
import { useAuth } from '../../hooks/useAuth';
import { api } from '../../services/api';
import './styles.css';

const ClientDashboardPage = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { cerrarSesion, user } = useAuth();
  const [stats, setStats] = useState({
    requestsInProgress: 0,
    completedRequests: 0
  });
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Obtener estadísticas reales del cliente
      const [statsResponse, requestsResponse] = await Promise.all([
        api.obtenerEstadisticasSolicitudes(),
        api.obtenerMisSolicitudes({ page: 1, limit: 5 })
      ]);
      
      if (statsResponse.success) {
        setStats({
          requestsInProgress: statsResponse.data.enProceso || 0,
          completedRequests: statsResponse.data.completadas || 0
        });
      }
      
      // Generar notificaciones basadas en las solicitudes recientes
      const notifications = [];
      if (requestsResponse.success && requestsResponse.data.solicitudes) {
        const recentRequests = requestsResponse.data.solicitudes.slice(0, 3);
        
        recentRequests.forEach((request, index) => {
          let notification = null;
          
          if (request.estado === 'completada') {
            notification = {
              id: `completed-${request.id}`,
              type: 'success',
              title: `Solicitud #S-${request.id} completada`,
              message: 'Tu solicitud ha sido resuelta exitosamente',
              time: formatTimeAgo(request.updatedAt),
              icon: 'check_circle'
            };
          } else if (request.estado === 'en_progreso') {
            notification = {
              id: `progress-${request.id}`,
              type: 'progress',
              title: `Solicitud #S-${request.id} en progreso`,
              message: 'Estamos trabajando en tu solicitud',
              time: formatTimeAgo(request.updatedAt),
              icon: 'hourglass_top'
            };
          } else if (request.estado === 'pendiente') {
            notification = {
              id: `pending-${request.id}`,
              type: 'info',
              title: `Solicitud #S-${request.id} pendiente`,
              message: 'Tu solicitud está siendo revisada',
              time: formatTimeAgo(request.createdAt),
              icon: 'schedule'
            };
          }
          
          if (notification) {
            notifications.push(notification);
          }
        });
      }
      
      // Si no hay notificaciones reales, mostrar mensaje de bienvenida
      if (notifications.length === 0) {
        notifications.push({
          id: 'welcome',
          type: 'info',
          title: '¡Bienvenido!',
          message: 'Crea tu primera solicitud para comenzar',
          time: 'Ahora',
          icon: 'waving_hand'
        });
      }
      
      setNotifications(notifications);
    } catch (error) {
      console.error('Error obteniendo datos del dashboard:', error);
      
      // En caso de error, mostrar datos por defecto
      setStats({
        requestsInProgress: 0,
        completedRequests: 0
      });
      
      setNotifications([{
        id: 'error',
        type: 'info',
        title: 'Bienvenido',
        message: 'Crea tu primera solicitud para comenzar',
        time: 'Ahora',
        icon: 'waving_hand'
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateRequest = () => {
    navigate('/client/create-request');
  };

  const handleViewAllRequests = () => {
    navigate('/client/requests');
  };

  const formatTimeAgo = (dateString) => {
    if (!dateString) return 'Hace un momento';
    
    try {
      const date = new Date(dateString);
      const now = new Date();
      const diffInMs = now - date;
      const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
      const diffInDays = Math.floor(diffInHours / 24);
      
      if (diffInHours < 1) {
        return 'Hace un momento';
      } else if (diffInHours < 24) {
        return `Hace ${diffInHours} hora${diffInHours > 1 ? 's' : ''}`;
      } else if (diffInDays < 7) {
        return `Hace ${diffInDays} día${diffInDays > 1 ? 's' : ''}`;
      } else {
        return date.toLocaleDateString('es-ES', {
          day: 'numeric',
          month: 'short'
        });
      }
    } catch (error) {
      return 'Hace un momento';
    }
  };

  return (
    <div className="client-layout">
      <ClientSidebar />

      <main className="client-main-content">
        <div className="client-header">
          <div className="client-title-section">
            <h1 className="page-title">
              {user?.usuario?.nombre 
                ? `${t('client.welcomeBack')}, ${user.usuario.nombre}`
                : `${t('client.welcomeBack')}, Usuario`
              }
            </h1>
            <p className="page-subtitle">{t('client.dashboardSubtitle')}</p>
          </div>
        </div>

        <section className="stats-grid">
          <div className="stats-card">
            <p className="stats-card-title">{t('client.requestsInProgress')}</p>
            <p className="stats-card-value">
              {loading ? '...' : stats.requestsInProgress}
            </p>
          </div>
          <div className="stats-card">
            <p className="stats-card-title">{t('client.completedRequests')}</p>
            <p className="stats-card-value">
              {loading ? '...' : stats.completedRequests}
            </p>
          </div>
        </section>

        <h2 className="section-title">{t('client.quickAccess')}</h2>
        <section className="quick-actions">
          <button className="primary-button" onClick={handleCreateRequest}>
            <span className="button-text">{t('client.createNewRequest')}</span>
          </button>
          <button className="secondary-button" onClick={handleViewAllRequests}>
            <span className="button-text">{t('client.viewAllRequests')}</span>
          </button>
        </section>

        <h2 className="section-title">{t('client.recentNotifications')}</h2>
        <section className="notifications-section">
          <div className="notifications-card">
            {notifications.map((notification) => (
              <div key={notification.id} className="notification-item">
                <div className={`notification-icon ${notification.type}`}>
                  <span className="material-symbols-outlined">{notification.icon}</span>
                </div>
                <div className="notification-content">
                  <p className="notification-title">{notification.title}</p>
                  <p className="notification-message">
                    {notification.message} - {notification.time}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};

export default ClientDashboardPage;
