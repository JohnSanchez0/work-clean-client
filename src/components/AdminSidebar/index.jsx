import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../hooks/useAuth';
import LanguageSwitcher from '../languageSwitcher';
import './styles.css';

const AdminSidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();
  const { user, cerrarSesion } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  // Detectar si es superadministrador basado en el nivel de acceso del usuario
  const isSuperAdmin = user?.superAdmin?.nivelAcceso === 'superadmin' || user?.userType === 'superadmin';
  const isAdmin = user?.superAdmin?.nivelAcceso === 'admin' || user?.userType === 'admin';

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024);
      if (window.innerWidth >= 1024) {
        setIsMobileMenuOpen(false);
      }
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const isActive = (path) => {
    return location.pathname === path;
  };

  const handleNavClick = (path) => {
    navigate(path);
    if (isMobile) {
      setIsMobileMenuOpen(false);
    }
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const toggleUserMenu = () => {
    setIsUserMenuOpen(!isUserMenuOpen);
  };

  const handleLogout = () => {
    setIsUserMenuOpen(false);
    cerrarSesion();
  };

  const getInitials = () => {
    const nombre = user?.usuario?.nombre || user?.nombre;
    const apellido1 = user?.usuario?.apellido1 || user?.apellido1;
    
    if (nombre) {
      const firstName = nombre.charAt(0).toUpperCase();
      const lastName = apellido1?.charAt(0).toUpperCase() || '';
      return `${firstName}${lastName}`;
    }
    return isSuperAdmin ? 'SA' : 'A';
  };

  const getUserName = () => {
    const nombre = user?.usuario?.nombre || user?.nombre;
    const apellido1 = user?.usuario?.apellido1 || user?.apellido1;
    
    if (nombre) {
      return `${nombre} ${apellido1 || ''}`.trim();
    }
    return '';
  };

  const getUserEmail = () => {
    return user?.usuario?.email || user?.email || '';
  };

  const basePath = isSuperAdmin ? '/superadmin' : '/admin';

  const menuItems = [
    { path: basePath, icon: 'dashboard', label: t('admin.dashboard') },
    { path: `${basePath}/clients`, icon: 'people', label: t('admin.clients'), fill: true },
    { path: `${basePath}/workers`, icon: 'badge', label: t('admin.workers') },
    ...(isSuperAdmin ? [{ path: '/superadmin/administrators', icon: 'admin_panel_settings', label: t('admin.administrators') }] : []),
    { path: `${basePath}/categories`, icon: 'category', label: t('admin.categories') },
    { path: `${basePath}/requests`, icon: 'pending_actions', label: t('admin.pendingRequests') }
  ];

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (isUserMenuOpen && !event.target.closest('.user-menu-container')) {
        setIsUserMenuOpen(false);
      }
    };

    if (isUserMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isUserMenuOpen]);

  return (
    <>
      <nav className="admin-navbar">
        <div className="navbar-content">
          <div className="navbar-left">
            <button 
              className="mobile-menu-toggle"
              onClick={toggleMobileMenu}
              aria-label="Toggle menu"
            >
              <span className="material-symbols-outlined">
                {isMobileMenuOpen ? 'close' : 'menu'}
              </span>
            </button>
          </div>

          <div className="navbar-center">
            <div className="admin-nav">
              {menuItems.map((item) => (
                <a 
                  key={item.path}
                  className={`nav-item ${isActive(item.path) ? 'active' : ''}`} 
                  href="#" 
                  onClick={(e) => { e.preventDefault(); handleNavClick(item.path); }}
                >
                  <span 
                    className="material-symbols-outlined"
                    style={{ 
                      fontVariationSettings: (item.fill && isActive(item.path)) ? "'FILL' 1" : "'FILL' 0" 
                    }}
                  >
                    {item.icon}
                  </span>
                  <p>{item.label}</p>
                </a>
              ))}
            </div>
          </div>

          <div className="navbar-right">
            <LanguageSwitcher />
            <div className="user-menu-container">
              <button 
                className="user-profile-button"
                onClick={toggleUserMenu}
                aria-label="User menu"
              >
                <div className="user-avatar">
                  {getInitials()}
                </div>
              </button>

              {isUserMenuOpen && (
                <div className="user-dropdown-menu">
                  <div className="user-dropdown-header">
                    <div className="user-dropdown-avatar">
                      {getInitials()}
                    </div>
                    <div className="user-dropdown-info">
                      <h3 className="user-dropdown-name">{getUserName()}</h3>
                      <p className="user-dropdown-email">{getUserEmail()}</p>
                      {isSuperAdmin && (
                        <span className="user-dropdown-badge">SuperAdmin</span>
                      )}
                    </div>
                  </div>
                  <div className="user-dropdown-divider"></div>
                  <button 
                    className="user-dropdown-item"
                    onClick={handleLogout}
                  >
                    <span className="material-symbols-outlined">logout</span>
                    <span>{t('admin.logout')}</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      {isMobile && (
        <div 
          className={`mobile-menu-overlay ${isMobileMenuOpen ? 'active' : ''}`}
          onClick={() => setIsMobileMenuOpen(false)}
        >
          <div 
            className={`mobile-menu ${isMobileMenuOpen ? 'active' : ''}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mobile-menu-header">
              <div className="mobile-user-info">
                <h2 className="mobile-user-name">
                  {user?.usuario?.nombre 
                    ? `${user.usuario.nombre} ${user.usuario.apellido1 || ''}`.trim()
                    : (isSuperAdmin ? 'SuperAdmin' : 'Admin')
                  }
                </h2>
                <p className="mobile-user-email">
                  {user?.usuario?.email || 'admin@example.com'}
                </p>
                {isSuperAdmin && (
                  <span className="mobile-user-badge">SuperAdmin</span>
                )}
              </div>
              <button 
                className="mobile-menu-close"
                onClick={() => setIsMobileMenuOpen(false)}
                aria-label="Close menu"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="mobile-menu-nav">
              {menuItems.map((item) => (
                <a
                  key={item.path}
                  className={`mobile-nav-item ${isActive(item.path) ? 'active' : ''}`}
                  href="#"
                  onClick={(e) => { e.preventDefault(); handleNavClick(item.path); }}
                >
                  <span 
                    className="material-symbols-outlined"
                    style={{ 
                      fontVariationSettings: (item.fill && isActive(item.path)) ? "'FILL' 1" : "'FILL' 0" 
                    }}
                  >
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </a>
              ))}
            </div>

            <div className="mobile-menu-actions">
              <button className="mobile-action-button" onClick={cerrarSesion}>
                <span className="material-symbols-outlined">logout</span>
                <span>{t('admin.logout')}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AdminSidebar;
