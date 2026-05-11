import React from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import LanguageSwitcher from '../../components/languageSwitcher';
import RegisterForm from '../../components/registerForm';
import './styles.css';

const RegisterPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const handleBrandClick = () => {
    navigate('/');
  };

  return (
    <div className="register-page-container">
      <div className="register-page-content">
        <header className="register-header">
          <div className="register-header-brand">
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
          <div className="register-header-actions">
            <LanguageSwitcher />
          </div>
        </header>
        
        <main className="register-main-content">
          <RegisterForm />
        </main>
      </div>
    </div>
  );
};

export default RegisterPage;
