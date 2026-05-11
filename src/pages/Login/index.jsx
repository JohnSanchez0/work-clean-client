import React from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import LanguageSwitcher from '../../components/languageSwitcher';
import LoginForm from '../../components/loginForm';
import './styles.css';

const LoginPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const handleBrandClick = () => {
    navigate('/');
  };

  return (
    <div className="login-page-container">
      <div className="login-page-content">
        <header className="login-header">
          <div className="login-header-brand">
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
          <div className="login-header-actions">
            <LanguageSwitcher />
          </div>
        </header>
        
        <main className="login-main-content">
          <LoginForm />
        </main>
      </div>
    </div>
  );
};

export default LoginPage;
