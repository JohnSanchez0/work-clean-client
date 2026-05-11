import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import AdminSidebar from '../../../components/AdminSidebar';
import apiService from '../../../services/api';
import './styles.css';

const AdministratorsPage = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [administrators, setAdministrators] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAdministrators();
  }, []);

  const fetchAdministrators = async () => {
    try {
      setLoading(true);
      setError('');
      console.log('Obteniendo lista de administradores...');
      
      const response = await apiService.obtenerAdministradores({
        page: 1,
        limit: 50 // Obtener más administradores para mostrar todos
      });
      
      if (response.success) {
        // Transformar los datos del backend al formato esperado por el frontend
        // En MongoDB, los datos del usuario están directamente en el objeto admin, no anidados
        const transformedAdmins = response.data.map(admin => ({
          id: admin.id,
          name: `${admin.nombre || ''} ${admin.apellido1 || ''}${admin.apellido2 ? ` ${admin.apellido2}` : ''}`.trim(),
          email: admin.email || '',
          role: admin.nivelAcceso === 'superadmin' ? t('admin.superAdministrator') : t('admin.administrator'),
          status: admin.activo ? t('admin.active') : t('admin.inactive'),
          createdAt: admin.createdAt ? new Date(admin.createdAt).toLocaleDateString() : '',
          lastLogin: admin.ultimoAcceso ? new Date(admin.ultimoAcceso).toLocaleDateString() : t('admin.never'),
          nivelAcceso: admin.nivelAcceso,
          permisos: admin.permisos
        }));
        
        setAdministrators(transformedAdmins);
        console.log('Administradores obtenidos:', transformedAdmins);
      } else {
        console.error('Error en la respuesta del servidor:', response.message);
        setError(response.message || t('admin.errorLoadingAdministrators'));
        setAdministrators([]);
      }
    } catch (error) {
      console.error('Error obteniendo administradores:', error);
      setError(error.message || t('admin.errorLoadingAdministrators'));
      setAdministrators([]);
    } finally {
      setLoading(false);
    }
  };

  const handleAddAdministrator = () => {
    // Redirigir a la página de agregar administrador
    navigate('/superadmin/add-administrator');
  };

  const handleEditAdministrator = (adminId) => {
    console.log('Editar administrador:', adminId);
    // Implementar lógica para editar administrador
  };

  const handleDeactivateAdministrator = async (adminId) => {
    try {
      console.log('Desactivar administrador:', adminId);
      // Aquí se implementaría la lógica para desactivar administrador
      // Por ahora solo refrescamos la lista
      await fetchAdministrators();
      
      // Emitir evento para actualizar el dashboard
      window.dispatchEvent(new CustomEvent('adminUpdated'));
    } catch (error) {
      console.error('Error desactivando administrador:', error);
    }
  };

  if (loading) {
    return (
      <div className="admin-layout">
        <AdminSidebar />
        <main className="admin-main-content">
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>{t('admin.loadingAdministrators')}</p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="admin-layout">
      <AdminSidebar />

      <main className="admin-main-content">
        <div className="admin-header">
          <div className="admin-title-section">
            <h1 className="page-title">{t('admin.administratorManagement')}</h1>
            <p className="admin-role-badge">{t('admin.superAdministrator')}</p>
          </div>
        </div>

        <div className="administrators-content">
          <div className="administrators-header">
            <div className="administrators-title-section">
              <h2>{t('admin.administrators')}</h2>
              <p>{t('admin.administratorManagementDescription')}</p>
            </div>
            <button className="add-admin-btn" onClick={handleAddAdministrator}>
              <span className="material-symbols-outlined">person_add</span>
              {t('admin.addAdministrator')}
            </button>
          </div>

          {error && (
            <div className="message error" style={{ marginBottom: '1.5rem' }}>
              {error}
            </div>
          )}

          <div className="administrators-table-container">
            <table className="administrators-table">
              <thead>
                <tr>
                  <th>{t('admin.name')}</th>
                  <th>{t('admin.email')}</th>
                  <th>{t('admin.role')}</th>
                  <th>{t('admin.status')}</th>
                  <th>{t('admin.lastAccess')}</th>
                  <th>{t('admin.actions')}</th>
                </tr>
              </thead>
              <tbody>
                {administrators.map((admin) => (
                  <tr key={admin.id}>
                    <td>
                      <div className="admin-info">
                        <div className="admin-avatar-small">
                          {admin.name.charAt(0)}
                        </div>
                        <span>{admin.name}</span>
                      </div>
                    </td>
                    <td>{admin.email}</td>
                    <td>
                      <span className="role-badge">{admin.role}</span>
                    </td>
                    <td>
                      <span className={`status-badge ${admin.status.toLowerCase()}`}>
                        {admin.status}
                      </span>
                    </td>
                    <td>{admin.lastLogin}</td>
                    <td>
                      <div className="action-buttons">
                        <button 
                          className="action-btn edit"
                          onClick={() => handleEditAdministrator(admin.id)}
                        >
                          <span className="material-symbols-outlined">edit</span>
                        </button>
                        <button 
                          className="action-btn deactivate"
                          onClick={() => handleDeactivateAdministrator(admin.id)}
                        >
                          <span className="material-symbols-outlined">person_remove</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {administrators.length === 0 && (
            <div className="no-administrators">
              <span className="material-symbols-outlined">admin_panel_settings</span>
              <h3>{t('admin.noAdministrators')}</h3>
              <p>{t('admin.noAdministratorsDescription')}</p>
              <button className="add-first-admin-btn" onClick={handleAddAdministrator}>
                {t('admin.addFirstAdministrator')}
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default AdministratorsPage;

