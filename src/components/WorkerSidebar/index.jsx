import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../hooks/useAuth';
import './styles.css';

const WorkerSidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();
  const { cerrarSesion, user } = useAuth();

  const menuItems = [
    {
      id: 'home',
      path: '/worker',
      icon: 'home',
      label: 'worker.home'
    },
    {
      id: 'balance',
      path: '/worker/balance',
      icon: 'account_balance_wallet',
      label: 'worker.balance'
    },
    {
      id: 'requests',
      path: '/worker/requests',
      icon: 'list_alt',
      label: 'worker.requests'
    },
    {
      id: 'assigned-requests',
      path: '/worker/assigned-requests',
      icon: 'assignment',
      label: 'worker.assignedRequests'
    }
  ];

  const handleMenuClick = (path) => {
    navigate(path);
  };

  const handleLogout = () => {
    cerrarSesion();
  };

  const isActive = (path) => {
    if (path === '/worker') {
      return location.pathname === '/worker';
    }
    return location.pathname.startsWith(path);
  };

  return (
    <div className="worker-sidebar">
      <div className="sidebar-content">
        <div className="sidebar-header">
          <div className="user-info">
            <div className="user-avatar">
              <img 
                src={user?.avatar || "https://lh3.googleusercontent.com/aida-public/AB6AXuANpPuDS5jsr0sOQkrUc4ldr-S6SGFETC7IJjsgarUv3mQjEFU4gZUOn7M_TBPrqjV8xcohjN_BbM9uLvJ9YY00yANm67hwRXbTORhftwfa4V_3-rLJTNTx4tqYZLkcPj3ydkSKF3AONnaNjdEDvPYrPtRKxyOO6IQ4XDWg554JOWQBesa1gtR8Sz0T_biEW7On5Mka1UWwONwPYC7VyW-p71RCn543pmqx06j8xxiRd4ZdusIpjqkwzDKNsZb9O_UV5dFCE4OgHfYE"} 
                alt="Worker avatar"
              />
            </div>
            <div className="user-details">
              <h1 className="user-name">
                {user?.usuario ? `${user.usuario.nombre} ${user.usuario.apellido1 || ''}`.trim() : t('worker.defaultUserName')}
              </h1>
              <p className="user-role">{t('worker.role')}</p>
            </div>
          </div>
        </div>

        <nav className="sidebar-navigation">
          <div className="nav-menu">
            {menuItems.map((item) => (
              <button
                key={item.id}
                className={`nav-item ${isActive(item.path) ? 'active' : ''}`}
                onClick={() => handleMenuClick(item.path)}
              >
                <span className="material-symbols-outlined">{item.icon}</span>
                <p className="nav-label">{t(item.label)}</p>
              </button>
            ))}
          </div>
        </nav>
      </div>

      <div className="sidebar-footer">
        <button className="logout-button" onClick={handleLogout}>
          <span className="button-text">{t('worker.logout')}</span>
        </button>
      </div>
    </div>
  );
};

export default WorkerSidebar;
