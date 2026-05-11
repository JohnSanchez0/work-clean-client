import React from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import LanguageSwitcher from '../../components/languageSwitcher';
import './styles.css';

const AccessDeniedPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const handleGoDashboard = () => {
    navigate('/');
  };

  const handleBrandClick = () => {
    navigate('/');
  };

  return (
    <div className="access-denied-container">
      <div className="access-denied-content">
        <header className="header">
          <div className="header-brand">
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
          <div className="header-actions">
            <LanguageSwitcher />
          </div>
        </header>
        
        <main className="main-content">
          <div className="access-denied-section">
            <div className="access-denied-container-inner">
              <div className="access-denied-content-inner">
                <div className="access-denied-icon">
                  <svg 
                    className="lock-icon" 
                    fill="currentColor" 
                    viewBox="0 0 24 24" 
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zM9 6c0-1.66 1.34-3 3-3s3 1.34 3 3v2H9V6zm9 14H6V10h12v10z"/>
                  </svg>
                </div>
                <div className="access-denied-text">
                  <h1 className="access-denied-title">{t('accessDenied.title')}</h1>
                  <p className="access-denied-description">
                    {t('accessDenied.description')}
                  </p>
                </div>
                <button className="access-denied-button" onClick={handleGoDashboard}>
                  <span className="button-text">{t('accessDenied.goDashboard')}</span>
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default AccessDeniedPage;
