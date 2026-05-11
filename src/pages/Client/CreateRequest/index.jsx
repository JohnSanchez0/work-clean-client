import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import ClientSidebar from '../../../components/ClientSidebar';
import { useAuth } from '../../../hooks/useAuth';
import apiService from '../../../services/api';
import Step1Category from './Step1Category';
import Step2Details from './Step2Details';
import Step3Summary from './Step3Summary';
import ConfirmModal from '../../../components/ConfirmModal';
import SuccessModal from '../../../components/SuccessModal';
import './styles.css';

const CreateRequestPage = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { cerrarSesion } = useAuth();
  const [currentStep, setCurrentStep] = useState(1);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [formData, setFormData] = useState({
    category: '',
    description: '',
    phone: '',
    address: '',
    priority: 'Media',
    files: [],
    attachments: [],
    location: null
  });

  const handleBack = () => {
    if (currentStep === 1) {
      navigate('/client');
    } else {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleStep1Next = (category) => {
    setFormData(prev => ({ ...prev, category }));
    setCurrentStep(2);
  };

  const handleStep2Next = (step2Data) => {
    setFormData(prev => ({ ...prev, ...step2Data }));
    setCurrentStep(3);
  };

  const handleStep3Confirm = () => {
    setShowConfirmModal(true);
  };

  const handleConfirmSubmit = async () => {
    try {
      setIsSubmitting(true);
      setSubmitError('');

      // Preparar datos para enviar al backend
      const solicitudData = {
        categoriaId: formData.category.id,
        descripcion: formData.description,
        telefono: formData.phone,
        direccion: formData.address,
        prioridad: formData.priority,
        ubicacionLat: formData.location?.lat || null,
        ubicacionLng: formData.location?.lng || null,
        archivos: formData.files.map(file => ({
          nombre: file.name,
          tipo: file.type,
          tamaño: file.size,
          url: null
        }))
      };

      console.log('Enviando solicitud al backend:', solicitudData);

      // Enviar solicitud al backend
      const response = await apiService.crearSolicitud(solicitudData);

      if (response.success) {
        console.log('Solicitud creada exitosamente:', response.data);
        setShowConfirmModal(false);
        setShowSuccessModal(true);
      } else {
        throw new Error(response.message || 'Error al enviar la solicitud');
      }

    } catch (error) {
      console.error('Error al enviar solicitud:', error);
      setSubmitError(error.message || 'Error al enviar la solicitud. Inténtalo de nuevo.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancelSubmit = () => {
    setShowConfirmModal(false);
  };

  const handleSuccessClose = () => {
    setShowSuccessModal(false);
    navigate('/client/requests');
  };

  const steps = [
    { number: 1, label: t('createRequest.step1Label'), title: t('createRequest.step1') },
    { number: 2, label: t('createRequest.step2Label'), title: t('createRequest.step2') },
    { number: 3, label: t('createRequest.step3Label'), title: t('createRequest.step3') }
  ];

  return (
    <div className="create-request-layout">
      <ClientSidebar />

      <main className="create-request-main-content">
        <div className="create-request-container">
          {/* Header */}
          <div className="create-request-header">
            <div className="header-title-section">
              <h1 className="page-title">
                <span className="material-symbols-outlined title-icon">add_circle</span>
                {t('createRequest.title')}
              </h1>
              <p className="page-subtitle">Completa los pasos para crear tu solicitud de servicio</p>
            </div>
          </div>

          {/* Progress Steps */}
          <div className="steps-progress-container">
            <div className="steps-progress">
              {steps.map((step, index) => (
                <React.Fragment key={step.number}>
                  <div className={`step-indicator ${currentStep > step.number ? 'completed' : ''} ${currentStep === step.number ? 'active' : ''} ${currentStep < step.number ? 'pending' : ''}`}>
                    <div className="step-circle">
                      {currentStep > step.number ? (
                        <span className="material-symbols-outlined">check</span>
                      ) : (
                        <span className="step-number">{step.number}</span>
                      )}
                    </div>
                    <div className="step-info">
                      <p className="step-label">{step.label}</p>
                      <p className="step-title">{step.title}</p>
                    </div>
                  </div>
                  {index < steps.length - 1 && (
                    <div className={`step-connector ${currentStep > step.number ? 'completed' : ''}`}></div>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>

          {/* Content Card */}
          <div className="create-request-content-card">
            <div className="content-wrapper">
              {currentStep === 1 && (
                <Step1Category 
                  onNext={handleStep1Next}
                  onBack={handleBack}
                  initialData={formData}
                />
              )}
              {currentStep === 2 && (
                <Step2Details 
                  onNext={handleStep2Next}
                  onBack={handleBack}
                  initialData={formData}
                />
              )}
              {currentStep === 3 && (
                <Step3Summary 
                  formData={formData}
                  onBack={handleBack}
                  onConfirm={handleStep3Confirm}
                />
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Modal de Confirmación */}
      <ConfirmModal 
        isOpen={showConfirmModal}
        onConfirm={handleConfirmSubmit}
        onCancel={handleCancelSubmit}
        title={t('createRequest.confirmTitle')}
        message={t('createRequest.confirmMessage')}
        confirmText={isSubmitting ? t('createRequest.submitting') : t('createRequest.confirmSubmit')}
        cancelText={t('createRequest.cancel')}
        isLoading={isSubmitting}
        error={submitError}
      />

      {/* Modal de Éxito */}
      <SuccessModal 
        isOpen={showSuccessModal}
        onClose={handleSuccessClose}
        title={t('createRequest.successTitle')}
        message={t('createRequest.successMessage')}
        buttonText={t('createRequest.goToRequests')}
      />
    </div>
  );
};

export default CreateRequestPage;
