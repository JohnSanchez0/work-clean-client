import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { 
  FiUser, 
  FiPhone, 
  FiFileText, 
  FiChevronRight, 
  FiChevronLeft, 
  FiMail, 
  FiLock, 
  FiUploadCloud, 
  FiBriefcase,
  FiCheckCircle
} from 'react-icons/fi';
import './style.css';

const RegisterForm = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { registrarTrabajador, registrarCliente, loading, error } = useAuth();
  
  // Estados para el formulario
  const [currentStep, setCurrentStep] = useState(1);
  const [userRole, setUserRole] = useState('');
  const [formData, setFormData] = useState({
    // Información personal
    firstName: '',
    lastName1: '',
    lastName2: '',
    phoneNumber: '',
    documentType: '',
    documentNumber: '',
    // Datos de cuenta
    email: '',
    password: '',
    confirmPassword: '',
    // Documentos (solo para trabajadores)
    documents: []
  });
  const [validationErrors, setValidationErrors] = useState({});

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleRoleSelection = (role) => {
    setUserRole(role);
    setCurrentStep(2);
  };

  const handleBackToRoleSelection = () => {
    setUserRole('');
    setValidationErrors({});
    setCurrentStep(1);
  };

  const validateStep = (step) => {
    const errors = {};
    
    if (step === 2) {
      if (!formData.firstName.trim()) {
        errors.firstName = t('register.firstName') + ' ' + t('common.required');
      } else if (formData.firstName.length >= 30) {
        errors.firstName = t('validation.nameTooLong');
      }

      if (!formData.lastName1.trim()) {
        errors.lastName1 = t('register.lastName1') + ' ' + t('common.required');
      } else if (formData.lastName1.length >= 30) {
        errors.lastName1 = t('validation.lastNameTooLong');
      }

      const phoneRegex = /^3\d{9}$/;
      if (!formData.phoneNumber.trim()) {
        errors.phoneNumber = t('register.phoneNumber') + ' ' + t('common.required');
      } else if (!phoneRegex.test(formData.phoneNumber)) {
        errors.phoneNumber = t('validation.phoneInvalid');
      }

      if (!formData.documentType) {
        errors.documentType = t('register.documentType') + ' ' + t('common.required');
      } else if (userRole === 'worker' && formData.documentType === 'ti') {
        errors.documentType = t('validation.workerForbiddenTI');
      }

      if (!formData.documentNumber.trim()) {
        errors.documentNumber = t('register.documentNumber') + ' ' + t('common.required');
      } else if (formData.documentNumber.length < 8) {
        errors.documentNumber = t('validation.documentTooShort');
      }
    }

    const isLastStep = (userRole === 'worker' && step === 4) || (userRole === 'client' && step === 3);
    
    if (isLastStep) {
      // Validar Email
      if (!formData.email.trim()) {
        errors.email = t('validation.emailRequired');
      } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
        errors.email = t('validation.emailInvalid');
      } else if (formData.email.length > 100) {
        errors.email = t('validation.emailTooLong');
      }

      // Validar Contraseña
      const specialChars = /[!@#$%]/;
      if (!formData.password) {
        errors.password = t('validation.passwordRequired');
      } else if (formData.password.length < 8) {
        errors.password = t('validation.passwordMinLength');
      } else if (!specialChars.test(formData.password)) {
        errors.password = t('validation.passwordSpecialChar');
      }

      // Validar Confirmación
      if (formData.password !== formData.confirmPassword) {
        errors.confirmPassword = t('validation.passwordMatch');
      }
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      if (currentStep < getMaxStep()) {
        setCurrentStep(currentStep + 1);
      }
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setValidationErrors({});
      setCurrentStep(currentStep - 1);
    }
  };

  const getMaxStep = () => {
    return userRole === 'worker' ? 4 : 3;
  };

  const handleDocumentUpload = (e) => {
    const files = Array.from(e.target.files);
    setFormData(prev => ({
      ...prev,
      documents: [...prev.documents, ...files]
    }));
  };

  const removeDocument = (index) => {
    setFormData(prev => ({
      ...prev,
      documents: prev.documents.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateStep(currentStep)) {
      return;
    }

    try {
      let result;
      
      if (userRole === 'worker') {
        result = await registrarTrabajador(formData);
      } else if (userRole === 'client') {
        result = await registrarCliente(formData);
      } else {
        console.error('Tipo de usuario no válido');
        alert('Tipo de usuario no válido');
        return;
      }
      
      if (result.success) {
        console.log(`${userRole === 'worker' ? 'Trabajador' : 'Cliente'} registrado exitosamente:`, result.data);
        
        if (result.requiresValidation) {
          // Redirigir a Processing para mostrar estado de validación (solo trabajadores)
          navigate('/processing');
        } else {
          // Redirigir al login para que el cliente inicie sesión
          navigate('/login');
        }
      } else {
        console.error('Error en el registro:', result.error);
        alert(`Error en el registro: ${result.error}`);
      }
    } catch (err) {
      console.error('Error inesperado:', err);
      alert('Error inesperado. Por favor, intenta de nuevo.');
    }
  };

  const renderStepIndicator = () => {
    const maxStep = getMaxStep();
    return (
      <div className="step-indicator">
        {Array.from({ length: maxStep }, (_, i) => i + 1).map((step, index) => (
          <React.Fragment key={step}>
            <div
              className={`step ${currentStep >= step ? 'active' : ''}`}
            >
              {step}
            </div>
            {index < maxStep - 1 && (
              <div className={`step-connector ${currentStep > step ? 'completed' : ''}`}></div>
            )}
          </React.Fragment>
        ))}
      </div>
    );
  };

  const renderRoleSelection = () => (
    <div className="role-selection">
      <h2 className="form-title">{t('register.selectRole')}</h2>
      <p className="form-subtitle">{t('register.selectRoleDescription')}</p>
      
      <div className="role-options">
        <button
          type="button"
          className={`role-option ${userRole === 'client' ? 'active' : ''}`}
          onClick={() => handleRoleSelection('client')}
        >
          <div className="role-icon-wrapper">
            <FiUser />
          </div>
          <h3>{t('register.clientRole')}</h3>
          <p>{t('register.clientDescription')}</p>
        </button>
        
        <button
          type="button"
          className={`role-option ${userRole === 'worker' ? 'active' : ''}`}
          onClick={() => handleRoleSelection('worker')}
        >
          <div className="role-icon-wrapper">
            <FiBriefcase />
          </div>
          <h3>{t('register.workerRole')}</h3>
          <p>{t('register.workerDescription')}</p>
        </button>
      </div>
    </div>
  );

  const renderPersonalInfo = () => (
    <div className="form-step">
      <h2 className="form-title">{t('register.personalInfo')}</h2>
      <p className="form-subtitle">{t('register.personalInfoDescription')}</p>
      
      <div className="form-grid">
        <div className="form-section-title">
          <FiUser /> {t('register.identitySection') || 'Identidad'}
        </div>
        
        <div className="form-group">
          <label htmlFor="firstName">{t('register.firstName')}</label>
          <input
            type="text"
            id="firstName"
            name="firstName"
            value={formData.firstName}
            onChange={handleInputChange}
            placeholder={t('register.firstNamePlaceholder')}
            className={validationErrors.firstName ? 'input-error' : ''}
            required
          />
          <span className="input-hint">{t('validation.hints.name')}</span>
          {validationErrors.firstName && <span className="error-text">{validationErrors.firstName}</span>}
        </div>
        
        <div className="form-group">
          <label htmlFor="lastName1">{t('register.lastName1')}</label>
          <input
            type="text"
            id="lastName1"
            name="lastName1"
            value={formData.lastName1}
            onChange={handleInputChange}
            placeholder={t('register.lastName1Placeholder')}
            className={validationErrors.lastName1 ? 'input-error' : ''}
            required
          />
          <span className="input-hint">{t('validation.hints.name')}</span>
          {validationErrors.lastName1 && <span className="error-text">{validationErrors.lastName1}</span>}
        </div>
        
        <div className="form-group">
          <label htmlFor="lastName2">{t('register.lastName2')}</label>
          <input
            type="text"
            id="lastName2"
            name="lastName2"
            value={formData.lastName2}
            onChange={handleInputChange}
            placeholder={t('register.lastName2Placeholder')}
            required
          />
          <span className="input-hint">{t('validation.hints.name')}</span>
        </div>

        <div className="form-group">
          <label htmlFor="documentType">{t('register.documentType')}</label>
          <select
            id="documentType"
            name="documentType"
            value={formData.documentType}
            onChange={handleInputChange}
            className={validationErrors.documentType ? 'input-error' : ''}
            required
          >
            <option value="">{t('register.selectDocumentType')}</option>
            {userRole !== 'worker' && <option value="ti">{t('register.ti')}</option>}
            <option value="cc">{t('register.cc')}</option>
            <option value="ce">{t('register.ce')}</option>
            <option value="passport">{t('register.passport')}</option>
          </select>
          {validationErrors.documentType && <span className="error-text">{validationErrors.documentType}</span>}
        </div>
        
        <div className="form-group full-width">
          <label htmlFor="documentNumber">{t('register.documentNumber')}</label>
          <input
            type="text"
            id="documentNumber"
            name="documentNumber"
            value={formData.documentNumber}
            onChange={handleInputChange}
            placeholder={t('register.documentNumberPlaceholder')}
            className={validationErrors.documentNumber ? 'input-error' : ''}
            required
          />
          <span className="input-hint">{t('validation.hints.document')}</span>
          {validationErrors.documentNumber && <span className="error-text">{validationErrors.documentNumber}</span>}
        </div>

        <div className="form-section-title">
          <FiPhone /> {t('register.contactSection') || 'Contacto'}
        </div>

        <div className="form-group full-width">
          <label htmlFor="phoneNumber">{t('register.phoneNumber')}</label>
          <div className={`phone-input ${validationErrors.phoneNumber ? 'input-error' : ''}`}>
            <span className="phone-prefix">+57</span>
            <input
              type="tel"
              id="phoneNumber"
              name="phoneNumber"
              value={formData.phoneNumber}
              onChange={handleInputChange}
              placeholder={t('register.phonePlaceholder')}
              required
            />
          </div>
          <span className="input-hint">{t('validation.hints.phone')}</span>
          {validationErrors.phoneNumber && <span className="error-text">{validationErrors.phoneNumber}</span>}
        </div>
      </div>
      
      <div className="form-actions">
        <button type="button" onClick={handleBackToRoleSelection} className="btn-secondary">
          <FiChevronLeft /> {t('common.previous')}
        </button>
        <button type="button" onClick={handleNext} className="btn-primary">
          {t('common.next')} <FiChevronRight />
        </button>
      </div>
    </div>
  );

  const renderDocuments = () => (
    <div className="form-step">
      <h2 className="form-title">{t('register.uploadDocuments')}</h2>
      <p className="form-subtitle">{t('register.uploadDocumentsDescription')}</p>
      
      <div className="document-upload">
        <div className="upload-area">
          <input
            type="file"
            id="documentUpload"
            multiple
            accept=".pdf"
            onChange={handleDocumentUpload}
            style={{ display: 'none' }}
          />
          <label htmlFor="documentUpload" className="upload-label">
            <div className="upload-icon-svg">
              <FiUploadCloud />
            </div>
            <p>{t('register.uploadFiles')}</p>
            <span className="upload-hint">{t('register.uploadHint')}</span>
          </label>
        </div>
        
        {formData.documents.length > 0 && (
          <div className="uploaded-files">
            <h4>{t('register.uploadedFiles')}</h4>
            {formData.documents.map((file, index) => (
              <div key={index} className="file-item">
                <span className="file-name">{file.name}</span>
                <button
                  type="button"
                  onClick={() => removeDocument(index)}
                  className="remove-file"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
      
      <div className="form-actions">
        <button type="button" onClick={handlePrevious} className="btn-secondary">
          {t('common.previous')}
        </button>
        <button type="button" onClick={handleNext} className="btn-primary">
          {t('common.next')}
        </button>
      </div>
    </div>
  );

  const renderAccountData = () => (
    <div className="form-step">
      <h2 className="form-title">{t('register.accountData')}</h2>
      <p className="form-subtitle">{t('register.accountDataDescription')}</p>
      
      <div className="account-data-container">
        <div className="form-section-title">
          <FiMail /> {t('register.emailSection') || 'Acceso'}
        </div>
        <div className="form-group full-width">
          <label htmlFor="email">{t('register.email')}</label>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleInputChange}
            placeholder={t('register.emailPlaceholder')}
            className={validationErrors.email ? 'input-error' : ''}
            required
          />
          <span className="input-hint">{t('validation.hints.email')}</span>
          {validationErrors.email && <span className="error-text">{validationErrors.email}</span>}
        </div>
        
        <div className="form-section-title">
          <FiLock /> {t('register.passwordSection') || 'Seguridad'}
        </div>
        <div className="form-group">
          <label htmlFor="password">{t('register.password')}</label>
          <input
            type="password"
            id="password"
            name="password"
            value={formData.password}
            onChange={handleInputChange}
            placeholder={t('register.passwordPlaceholder')}
            className={validationErrors.password ? 'input-error' : ''}
            required
          />
          <span className="input-hint">{t('validation.hints.password')}</span>
          {validationErrors.password && <span className="error-text">{validationErrors.password}</span>}
        </div>
        
        <div className="form-group">
          <label htmlFor="confirmPassword">{t('register.confirmPassword')}</label>
          <input
            type="password"
            id="confirmPassword"
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleInputChange}
            placeholder={t('register.confirmPasswordPlaceholder')}
            className={validationErrors.confirmPassword ? 'input-error' : ''}
            required
          />
          {validationErrors.confirmPassword && <span className="error-text">{validationErrors.confirmPassword}</span>}
        </div>
      </div>
      
      <div className="form-actions">
        <button type="button" onClick={handlePrevious} className="btn-secondary">
          {t('common.previous')}
        </button>
        <button 
          type="submit" 
          className="btn-primary"
          disabled={loading}
        >
          {loading ? t('validation.registering') : t('register.createAccount')} <FiCheckCircle />
        </button>
      </div>
    </div>
  );

  return (
    <div className="register-form-container">
      <div className="register-form-card">
        {renderStepIndicator()}
        
        {error && (
          <div className="error-message" style={{
            backgroundColor: '#fee',
            color: '#c33',
            padding: '10px',
            borderRadius: '4px',
            marginBottom: '20px',
            border: '1px solid #fcc'
          }}>
            {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="register-form">
          {currentStep === 1 && renderRoleSelection()}
          {currentStep === 2 && renderPersonalInfo()}
          {currentStep === 3 && userRole === 'worker' && renderDocuments()}
          {((currentStep === 3 && userRole === 'client') || (currentStep === 4 && userRole === 'worker')) && renderAccountData()}
        </form>
        
        <div className="register-footer">
          <p>
            {t('register.alreadyHaveAccount')}
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="link-button"
            >
              {t('login.loginButton')}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterForm;
