import React from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import LanguageSwitcher from '../../components/languageSwitcher';
import './styles.css';

const NotFoundPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const handleGoHome = () => {
    navigate('/');
  };

  const handleBrandClick = () => {
    navigate('/');
  };

  return (
    <div className="notfound-container">
      <div className="notfound-content">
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
          <div className="notfound-section">
            <div className="notfound-container-inner">
              <div className="notfound-content-inner">
                <div className="notfound-icon">
                  <svg 
                    className="location-icon" 
                    fill="currentColor" 
                    viewBox="0 0 24 24" 
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
                    <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" fill="none" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                </div>
                <div className="notfound-text">
                  <h1 className="notfound-title">404</h1>
                  <p className="notfound-description">
                    {t('notFound.description')}
                  </p>
                </div>
                <button className="notfound-button" onClick={handleGoHome}>
                  <span className="button-text">{t('notFound.goHome')}</span>
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default NotFoundPage;
