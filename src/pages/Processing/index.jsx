import React from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import LanguageSwitcher from '../../components/languageSwitcher';
import './styles.css';

const ProcessingPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const handleBrandClick = () => {
    navigate('/');
  };

  const handleBackToHome = () => {
    navigate('/login');
  };

  return (
    <div className="processing-page-container">
      <div className="processing-page-content">
        <header className="processing-header">
          <div className="processing-header-brand">
            <div className="logo-icon">
              <svg fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
                <path 
                  clipRule="evenodd" 
                  d="M24 4H6V17.3333V30.6667H24V44H42V30.6667V17.3333H24V4Z" 
                  fill="currentColor" 
                  fillRule="evenodd"
                />
              </svg>
            </div>
            <h2 className="brand-title" onClick={handleBrandClick} style={{ cursor: 'pointer' }}>
              {t('navigation.brand')}
            </h2>
          </div>
          <div className="processing-header-actions">
            <LanguageSwitcher />
          </div>
        </header>
        
        <main className="processing-main-content">
          <section className="processing-section">
            <div className="processing-card">
              <div className="processing-content">
                <div className="processing-text">
                  <h1 className="processing-title">
                    {t('processing.title')}
                  </h1>
                  <p className="processing-subtitle">
                    {t('processing.subtitle')}
                  </p>
                  <div className="processing-status">
                    <div className="status-item">
                      <span className="status-icon">✓</span>
                      <span>{t('processing.steps.completed')}</span>
                    </div>
                    <div className="status-item active">
                      <span className="status-icon">⏳</span>
                      <span>{t('processing.steps.validating')}</span>
                    </div>
                    <div className="status-item">
                      <span className="status-icon">⏸</span>
                      <span>{t('processing.steps.waiting')}</span>
                    </div>
                  </div>
                </div>
                
                <div className="processing-spinner-container">
                  <div className="spinner"></div>
                </div>
                
                <div className="processing-actions">
                  <button 
                    className="back-to-home-button"
                    onClick={handleBackToHome}
                  >
                    {t('processing.backToHome')}
                  </button>
                </div>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
};

export default ProcessingPage;
