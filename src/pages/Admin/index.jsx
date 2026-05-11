import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import AdminSidebar from '../../components/AdminSidebar';
import './styles.css';

const AdminDashboardPage = () => {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  
  // Detectar si es superadministrador basado en la ruta
  const isSuperAdmin = location.pathname.startsWith('/superadmin');

  // Función para convertir color hex a rgba con opacidad
  const hexToRgba = (hex, opacity = 0.1) => {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${opacity})`;
  };

  // Funcionalidades comunes para Admin y SuperAdmin
  const commonFeatures = [
    {
      icon: 'people',
      title: t('admin.clients') || 'Clientes',
      description: t('admin.manageClientsDescription') || 'Gestiona y administra todos los clientes registrados en la plataforma',
      path: isSuperAdmin ? '/superadmin/clients' : '/admin/clients',
      color: '#6C63FF'
    },
    {
      icon: 'badge',
      title: t('admin.workers') || 'Trabajadores',
      description: t('admin.manageWorkersDescription') || 'Administra los trabajadores aprobados y sus perfiles',
      path: isSuperAdmin ? '/superadmin/workers' : '/admin/workers',
      color: '#10b981'
    },
    {
      icon: 'category',
      title: t('admin.categories') || 'Categorías',
      description: t('admin.manageCategoriesDescription') || 'Crea y gestiona las categorías de servicios disponibles',
      path: isSuperAdmin ? '/superadmin/categories' : '/admin/categories',
      color: '#f59e0b'
    },
    {
      icon: 'pending_actions',
      title: t('admin.requests') || 'Solicitudes Pendientes',
      description: t('admin.reviewRequestsDescription') || 'Revisa y aprueba las solicitudes de registro de trabajadores',
      path: isSuperAdmin ? '/superadmin/requests' : '/admin/requests',
      color: '#ef4444'
    }
  ];

  // Funcionalidades exclusivas de SuperAdmin
  const superAdminFeatures = [
    {
      icon: 'admin_panel_settings',
      title: t('admin.administrators') || 'Administradores',
      description: t('admin.manageAdminsDescription') || 'Designar y gestionar administradores',
      path: '/superadmin/administrators',
      color: '#667eea',
      highlight: true
    }
  ];

  const allFeatures = isSuperAdmin 
    ? [...commonFeatures, ...superAdminFeatures]
    : commonFeatures;

  return (
    <div className="admin-layout">
      <AdminSidebar />

      <main className="admin-main-content">
        <div className="features-section">
          <h2 className="features-section-title">
            {isSuperAdmin 
              ? (t('admin.superAdminCapabilities') || 'Capacidades de Superadministrador')
              : (t('admin.adminCapabilities') || 'Capacidades de Administrador')
            }
          </h2>
          <p className="features-section-description">
            {isSuperAdmin
              ? (t('admin.superAdminCapabilitiesDescription') || 'Como superadministrador, tienes acceso completo a todas las funcionalidades del sistema')
              : (t('admin.adminCapabilitiesDescription') || 'Gestiona y administra los diferentes aspectos de la plataforma')
            }
          </p>

          <div className="features-grid">
            {allFeatures.map((feature, index) => (
              <div
                key={index}
                className={`feature-card ${feature.highlight ? 'feature-card-highlight' : ''}`}
                onClick={() => navigate(feature.path)}
                style={{ cursor: 'pointer' }}
              >
                <div 
                  className="feature-card-icon" 
                  style={{ 
                    color: feature.color,
                    background: hexToRgba(feature.color, 0.1)
                  }}
                >
                  <span className="material-symbols-outlined">{feature.icon}</span>
                </div>
                <div className="feature-card-content">
                  <h3 className="feature-card-title">{feature.title}</h3>
                  <p className="feature-card-description">{feature.description}</p>
                </div>
                <div className="feature-card-arrow">
                  <span className="material-symbols-outlined">arrow_forward</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboardPage;


