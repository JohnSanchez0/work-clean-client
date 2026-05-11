import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import AdminSidebar from '../../../components/AdminSidebar';
import apiService from '../../../services/api';
import './styles.css';

const AddAdministrator = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    nombre: '',
    apellido1: '',
    apellido2: '',
    telefono: '',
    numeroDocumento: '',
    tipoDocumento: 'cc',
    nivelAcceso: 'admin',
    permisos: ['all']
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await apiService.post('/api/superadmin/register', formData);
      
      if (response.success) {
        setSuccess(t('admin.administratorCreatedSuccess'));
        setFormData({
          email: '',
          password: '',
          nombre: '',
          apellido1: '',
          apellido2: '',
          telefono: '',
          numeroDocumento: '',
          tipoDocumento: 'cc',
          nivelAcceso: 'admin',
          permisos: ['all']
        });
        
        // Emitir evento para actualizar el dashboard
        window.dispatchEvent(new CustomEvent('adminUpdated'));
        
        // Redirigir de vuelta a la página de administradores después de 2 segundos
        // Solo los superadmins pueden ver la lista de administradores
        setTimeout(() => {
          navigate('/superadmin/administrators');
        }, 2000);
      }
    } catch (err) {
      setError(err.message || t('admin.createAdministratorError'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-layout">
      <AdminSidebar />

      <main className="admin-main-content">
        <div className="admin-header">
          <div className="admin-title-section">
            <h1 className="page-title">{t('admin.createAdministrator')}</h1>
            <p className="admin-role-badge">{t('admin.superAdministrator')}</p>
          </div>
        </div>

        <div className="form-content">
          <div className="form-header">
            <h2 className="form-title">{t('admin.administratorInfo')}</h2>
            <p className="form-description">{t('admin.administratorInfoDescription')}</p>
          </div>

          {error && (
            <div className="message error">
              {error}
            </div>
          )}
          
          {success && (
            <div className="message success">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="form-grid">
            <div className="form-group">
              <label className="form-label" htmlFor="email">{t('admin.email')}</label>
              <input
                className="form-input"
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleInputChange}
                placeholder="ejemplo@dominio.com"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="password">{t('admin.password')}</label>
              <input
                className="form-input"
                id="password"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleInputChange}
                placeholder="••••••••"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="nombre">{t('admin.firstName')}</label>
              <input
                className="form-input"
                id="nombre"
                name="nombre"
                type="text"
                value={formData.nombre}
                onChange={handleInputChange}
                placeholder={t('admin.firstNamePlaceholder')}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="apellido1">{t('admin.lastName1')}</label>
              <input
                className="form-input"
                id="apellido1"
                name="apellido1"
                type="text"
                value={formData.apellido1}
                onChange={handleInputChange}
                placeholder={t('admin.lastName1Placeholder')}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="apellido2">
                {t('admin.lastName2')} <span style={{ color: 'var(--gray-500)', fontSize: '0.75rem' }}>{t('admin.lastName2Optional')}</span>
              </label>
              <input
                className="form-input"
                id="apellido2"
                name="apellido2"
                type="text"
                value={formData.apellido2}
                onChange={handleInputChange}
                placeholder={t('admin.lastName2Placeholder')}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="telefono">{t('admin.phone')}</label>
              <input
                className="form-input"
                id="telefono"
                name="telefono"
                type="tel"
                value={formData.telefono}
                onChange={handleInputChange}
                placeholder={t('admin.phonePlaceholder')}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="tipoDocumento">{t('admin.documentType')}</label>
              <select
                className="form-select"
                id="tipoDocumento"
                name="tipoDocumento"
                value={formData.tipoDocumento}
                onChange={handleInputChange}
              >
                <option value="cc">{t('admin.citizenshipCard')}</option>
                <option value="ti">{t('admin.identityCard')}</option>
                <option value="ce">{t('admin.foreignId')}</option>
                <option value="passport">{t('admin.passport')}</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="numeroDocumento">{t('admin.documentNumber')}</label>
              <input
                className="form-input"
                id="numeroDocumento"
                name="numeroDocumento"
                type="text"
                value={formData.numeroDocumento}
                onChange={handleInputChange}
                placeholder="12345678X"
                required
              />
            </div>

            <div className="radio-group">
              <p className="radio-group-label">{t('admin.accessLevel')}</p>
              <div className="radio-options">
                <div className="radio-option">
                  <input
                    className="radio-input"
                    id="admin-radio"
                    name="nivelAcceso"
                    type="radio"
                    value="admin"
                    checked={formData.nivelAcceso === 'admin'}
                    onChange={handleInputChange}
                  />
                  <label className="radio-label" htmlFor="admin-radio">{t('admin.adminLevel')}</label>
                </div>
                <div className="radio-option">
                  <input
                    className="radio-input"
                    id="superadmin-radio"
                    name="nivelAcceso"
                    type="radio"
                    value="superadmin"
                    checked={formData.nivelAcceso === 'superadmin'}
                    onChange={handleInputChange}
                  />
                  <label className="radio-label" htmlFor="superadmin-radio">{t('admin.superAdminLevel')}</label>
                </div>
              </div>
            </div>
          </form>

          <div className="form-actions">
            <button
              type="submit"
              onClick={handleSubmit}
              disabled={loading}
              className="btn-primary"
            >
              {loading ? t('admin.creatingAdministrator') : t('admin.createAdministratorButton')}
            </button>
            <button
              type="button"
              onClick={() => navigate('/superadmin/administrators')}
              className="btn-secondary"
            >
              {t('admin.returnToDashboard')}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AddAdministrator;
