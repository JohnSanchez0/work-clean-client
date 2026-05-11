import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import LanguageSwitcher from '../../components/languageSwitcher';
import WorkerSidebar from '../../components/WorkerSidebar';
import { useAuth } from '../../hooks/useAuth';
import { api } from '../../services/api';
import './styles.css';

const WorkerDashboardPage = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { cerrarSesion, user } = useAuth();
  const [stats, setStats] = useState({
    asignado: 0,
    en_proceso: 0,
    completado: 0,
    cancelado: 0
  });
  const [upcomingTasks, setUpcomingTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Solo cargar datos si el usuario está disponible
    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  const fetchAssignedRequests = async () => {
    try {
      // Obtener el ID del trabajador del usuario autenticado
      const trabajadorId = user?.trabajador?.id || user?.trabajadorId;
      
      if (!trabajadorId) {
        console.error('No se pudo obtener el ID del trabajador para las solicitudes');
        return;
      }

      // Obtener asignaciones del trabajador
      const response = await api.obtenerAsignaciones(trabajadorId);
      
      if (response.success) {
        // Transformar las asignaciones al formato esperado por el componente
        const tareas = response.data.map(asignacion => ({
          id: asignacion.id,
          title: asignacion.solicitud?.titulo || asignacion.solicitud?.descripcion || 'Solicitud sin título',
          time: new Date(asignacion.fechaAsignacion).toLocaleDateString('es-ES', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
          }),
          type: 'assigned',
          status: asignacion.estado,
          cliente: asignacion.solicitud?.cliente?.usuario?.nombre + ' ' + asignacion.solicitud?.cliente?.usuario?.apellido1,
          categoria: asignacion.solicitud?.categoria?.nombre,
          asignacion: asignacion // Guardar la asignación completa para uso posterior
        }));
        
        setUpcomingTasks(tareas);
      } else {
        console.error('Error obteniendo asignaciones:', response.message);
        setUpcomingTasks([]);
      }
    } catch (error) {
      console.error('Error en fetchAssignedRequests:', error);
      setUpcomingTasks([]);
    }
  };

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Debug: mostrar estructura del usuario
      console.log('🔍 Usuario en Worker Dashboard:', user);
      console.log('🔍 Estructura completa del usuario:', JSON.stringify(user, null, 2));
      
      // Obtener el ID del trabajador del usuario autenticado
      // Intentar diferentes estructuras posibles
      const trabajadorId = user?.trabajador?.id || user?.trabajadorId;
      
      if (!trabajadorId) {
        console.error('❌ No se pudo obtener el ID del trabajador');
        console.log('🔍 Usuario actual:', user);
        console.log('🔍 Estructura del usuario:', JSON.stringify(user, null, 2));
        
        // Mostrar datos por defecto si no se puede obtener el ID del trabajador
        setStats({
          asignado: 0,
          en_proceso: 0,
          completado: 0,
          cancelado: 0
        });
        
        setError('No se pudo obtener la información del trabajador. Mostrando datos por defecto.');
        return;
      }
      
      console.log('✅ ID del trabajador obtenido:', trabajadorId);
      
      // Obtener estadísticas reales del trabajador
      const response = await api.obtenerEstadisticasTrabajador(trabajadorId);
      
      if (response.success) {
        const estadisticas = response.data;
        setStats({
          asignado: estadisticas.porEstado?.asignado || 0,
          en_proceso: estadisticas.porEstado?.en_proceso || 0,
          completado: estadisticas.porEstado?.completado || 0,
          cancelado: estadisticas.porEstado?.cancelado || 0
        });
        
        // Obtener solicitudes asignadas reales
        await fetchAssignedRequests();
      } else {
        setError(response.message || 'Error obteniendo estadísticas');
        console.error('Error en la respuesta de la API:', response.message);
      }
    } catch (error) {
      console.error('Error obteniendo datos del dashboard:', error);
      setError('Error de conexión. Por favor, inténtalo de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = (taskId) => {
    navigate(`/worker/task/${taskId}`);
  };

  const handleViewBalance = () => {
    navigate('/worker/balance');
  };

  const handleViewRequests = () => {
    navigate('/worker/requests');
  };

  const handleViewAssignedRequests = () => {
    navigate('/worker/assigned-requests');
  };

  const handleViewCalendar = () => {
    navigate('/worker/calendar');
  };

  const handleViewHistory = () => {
    navigate('/worker/history');
  };

  // Si no hay usuario, mostrar loading
  if (!user) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>{t('common.loading')}</p>
      </div>
    );
  }

  return (
    <div className="worker-layout">
      <WorkerSidebar />

      <main className="worker-main-content">
        <div className="worker-header">
          <div className="worker-title-section">
            <h1 className="page-title">
              {user?.usuario ? `${t('worker.welcomeBack')}, ${user.usuario.nombre || ''} ${user.usuario.apellido1 || ''}` : t('worker.welcomeBack')}
            </h1>
            <p className="page-subtitle">{t('worker.dashboardSubtitle')}</p>
          </div>
          <div className="worker-header-actions">
            <LanguageSwitcher />
            <button className="action-button" onClick={cerrarSesion}>
              <span className="material-symbols-outlined">logout</span>
              <span className="button-text">{t('worker.logout')}</span>
            </button>
          </div>
        </div>

        {error && (
          <div className="error-message">
            <p>{error}</p>
            <button onClick={fetchDashboardData} className="retry-button">
              {t('worker.retry')}
            </button>
          </div>
        )}

        <section className="stats-grid">
          <div className="stats-card">
            <p className="stats-card-title">{t('worker.assignedRequests')}</p>
            <p className="stats-card-value">
              {loading ? '...' : stats.asignado}
            </p>
          </div>
          <div className="stats-card">
            <p className="stats-card-title">{t('worker.inProgressRequests')}</p>
            <p className="stats-card-value">
              {loading ? '...' : stats.en_proceso}
            </p>
          </div>
          <div className="stats-card">
            <p className="stats-card-title">{t('worker.completedRequests')}</p>
            <p className="stats-card-value">
              {loading ? '...' : stats.completado}
            </p>
          </div>
        </section>

        <h2 className="section-title">{t('worker.upcomingTasks')}</h2>
        <section className="tasks-section">
          <div className="tasks-container">
            {upcomingTasks.map((task) => (
              <div key={task.id} className="task-item">
                <div className="task-content">
                  <div className="task-icon">
                    <span className="material-symbols-outlined">event</span>
                  </div>
                  <div className="task-details">
                    <p className="task-title">{task.title}</p>
                    <p className="task-time">{task.time}</p>
                    {task.cliente && (
                      <p className="task-client">Cliente: {task.cliente}</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};

export default WorkerDashboardPage;
