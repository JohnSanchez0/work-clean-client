import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { AiOutlineEye, AiOutlineEyeInvisible } from 'react-icons/ai';
import { useAuth } from '../../hooks/useAuth';
import './style.css';

const LoginForm = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { iniciarSesion, loading, error } = useAuth();
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Limpiar errores de validación cuando el usuario empiece a escribir
    if (validationErrors[name]) {
      setValidationErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const errors = {};
    
    if (!formData.email.trim()) {
      errors.email = t('validation.emailRequired');
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = t('validation.emailInvalid');
    }
    
    if (!formData.password.trim()) {
      errors.password = t('validation.passwordRequired');
    }
    
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validar formulario antes de enviar
    if (!validateForm()) {
      return;
    }
    
    try {
      const result = await iniciarSesion(formData);
      
      if (result.success) {
        console.log('Login exitoso:', result.data);
        
        // Verificar el tipo de usuario para redirección correcta
        if (result.data.userType === 'superadmin') {
          // Si es SuperAdmin, redirigir a la página de SuperAdmin
          navigate('/superadmin');
        } else if (result.data.userType === 'admin') {
          // Si es Admin, redirigir a la página de Admin
          navigate('/admin');
        } else if (result.data.userType === 'client') {
          // Si es Cliente, redirigir a la página de Cliente
          navigate('/client');
        } else if (result.requiresValidation) {
          // Si requiere validación, redirigir a Processing
          navigate('/processing');
        } else if (result.data.userType === 'worker') {
          // Si es trabajador aprobado, redirigir a la página de Worker
          navigate('/worker');
        } else {
          // Redirigir al dashboard por defecto
          navigate('/dashboard');
        }
      } else {
        console.error('Error en el login:', result.error);
        // Mostrar error más elegante
        setValidationErrors({ general: result.error });
      }
    } catch (err) {
      console.error('Error inesperado:', err);
      setValidationErrors({ general: t('validation.unexpectedError') });
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  return (
    <div className="login-form-container">
      <div className="login-form-card">
        <div className="login-form-content">
          <div className="login-form-header">
            <h1 className="login-form-title">{t('login.title')}</h1>
            <p className="login-form-subtitle">{t('login.subtitle')}</p>
          </div>
          
          <form onSubmit={handleSubmit} className="login-form">
            {validationErrors.general && (
              <div className="error-message" style={{
                backgroundColor: '#fee',
                color: '#c33',
                padding: '10px',
                borderRadius: '4px',
                marginBottom: '20px',
                border: '1px solid #fcc'
              }}>
                {validationErrors.general}
              </div>
            )}
            
            <div className="form-fields">
              <div className="form-field">
                <label className="form-label" htmlFor="email">
                  {t('login.emailLabel')}
                </label>
                <input
                  className={`form-input ${validationErrors.email ? 'error' : ''}`}
                  id="email"
                  name="email"
                  type="email"
                  placeholder={t('login.emailPlaceholder')}
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                />
                {validationErrors.email && (
                  <span className="field-error">{validationErrors.email}</span>
                )}
              </div>
              
              <div className="form-field">
                <label className="form-label" htmlFor="password">
                  {t('login.passwordLabel')}
                </label>
                <div className="password-input-container">
                  <input inputMode='password'
                    className={`form-input password-input ${validationErrors.password ? 'error' : ''}`}
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder={t('login.passwordPlaceholder')}
                    value={formData.password}
                    onChange={handleInputChange}
                    required
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    onClick={togglePasswordVisibility}
                    aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                  >
                    {showPassword ? <AiOutlineEyeInvisible /> : <AiOutlineEye />}
                  </button>
                </div>
                {validationErrors.password && (
                  <span className="field-error">{validationErrors.password}</span>
                )}
              </div>
            </div>
            
            <div className="form-actions">
              <a className="forgot-password-link" href="#">
                {t('login.forgotPassword')}
              </a>
            </div>
            
              <button 
                type="submit" 
                className="login-button"
                disabled={loading}
              >
                {loading ? t('validation.signingIn') : t('login.loginButton')}
              </button>
            
            <div className="signup-link">
              {t('login.noAccount')} <button 
                type="button" 
                className="signup-link-text" 
                onClick={() => navigate('/register')}
              >
                {t('login.signUp')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default LoginForm;
