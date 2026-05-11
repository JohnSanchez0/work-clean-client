import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import LanguageSwitcher from '../../components/languageSwitcher';
import { FiShield, FiStar, FiZap, FiEdit3, FiUsers, FiCheckCircle, FiArrowRight } from 'react-icons/fi';
import homeHeroImg from '../../assets/home_hero.png';
import './styles.css';

const HomePage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user, isAuthenticated, loading } = useAuth();

  const handleLoginClick = () => {
    navigate('/login');
  };

  const handleBrandClick = () => {
    navigate('/');
  };

  // Redireccionar automáticamente según el rol del usuario
  useEffect(() => {
    if (!loading && isAuthenticated && user) {
      switch (user.userType) {
        case 'worker':
          navigate('/worker');
          break;
        case 'client':
          navigate('/client');
          break;
        case 'admin':
          navigate('/admin');
          break;
        case 'superadmin':
          navigate('/admin'); // Los superadmins también van al dashboard de admin
          break;
        default:
          // Si no tiene un rol válido, mantener en la página principal
          break;
      }
    }
  }, [isAuthenticated, user, loading, navigate]);


  // Mostrar loading mientras se verifica la sesión
  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        fontSize: '18px'
      }}>
        Verificando sesión...
      </div>
    );
  }

  return (
    <div className="homepage-container">
      <header className="header">
        <div className="header-brand">
          <div className="logo-icon">
            <svg fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
              <path clipRule="evenodd" d="M24 4H6V17.3333V30.6667H24V44H42V30.6667V17.3333H24V4Z" fill="currentColor" fillRule="evenodd"/>
            </svg>
          </div>
          <h2 className="brand-title" onClick={handleBrandClick}>
            {t('navigation.brand')}
          </h2>
        </div>
        <div className="header-actions">
          <LanguageSwitcher />
          <button className="login-button" onClick={handleLoginClick}>
            {t('navigation.login')}
          </button>
        </div>
      </header>

      <main className="homepage-main">
        <section className="hero-section">
          <div className="hero-content">
            <div className="hero-tag">
              <FiZap /> <span>{t('home.heroTag')}</span>
            </div>
            <h1 className="hero-title">
              {t('home.title').split(' ').slice(0, 3).join(' ')}
              <span>{t('home.title').split(' ').slice(3).join(' ')}</span>
            </h1>
            <p className="hero-subtitle">
              {t('home.subtitle')}
            </p>
            <div className="hero-actions">
              <button className="cta-button" onClick={() => navigate('/register')}>
                {t('home.ctaButton')} <FiArrowRight />
              </button>
              <button className="cta-button-alt" onClick={() => navigate('/login')}>
                {t('home.viewServices')}
              </button>
            </div>
          </div>
        </section>


        <section className="features-section">
          <div className="section-header">
            <span className="section-tag">{t('home.advantagesTag')}</span>
            <h2 className="section-title">{t('home.features.title')}</h2>
          </div>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon-box"><FiShield /></div>
              <h3>{t('home.features.security.title')}</h3>
              <p>{t('home.features.security.desc')}</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon-box"><FiStar /></div>
              <h3>{t('home.features.quality.title')}</h3>
              <p>{t('home.features.quality.desc')}</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon-box"><FiZap /></div>
              <h3>{t('home.features.speed.title')}</h3>
              <p>{t('home.features.speed.desc')}</p>
            </div>
          </div>
        </section>

        <section className="how-it-works-section">
          <div className="section-header">
            <span className="section-tag" style={{ color: 'var(--p-primary)' }}>{t('home.processTag')}</span>
            <h2 className="section-title" style={{ color: 'white' }}>{t('home.howItWorks.title')}</h2>
          </div>
          <div className="steps-container">
            <div className="step-item">
              <div className="step-number-box">01</div>
              <div className="step-content">
                <div className="step-icon"><FiEdit3 /></div>
                <h4>{t('home.howItWorks.step1.title')}</h4>
                <p>{t('home.howItWorks.step1.desc')}</p>
              </div>
            </div>
            <div className="step-item">
              <div className="step-number-box">02</div>
              <div className="step-content">
                <div className="step-icon"><FiUsers /></div>
                <h4>{t('home.howItWorks.step2.title')}</h4>
                <p>{t('home.howItWorks.step2.desc')}</p>
              </div>
            </div>
            <div className="step-item">
              <div className="step-number-box">03</div>
              <div className="step-content">
                <div className="step-icon"><FiCheckCircle /></div>
                <h4>{t('home.howItWorks.step3.title')}</h4>
                <p>{t('home.howItWorks.step3.desc')}</p>
              </div>
            </div>
          </div>
        </section>

        <section className="final-cta-section">
          <div className="container">
            <div className="final-cta-card">
              <h2 className="section-title" style={{ color: 'white' }}>{t('home.finalCTA.title')}</h2>
              <p>{t('home.finalCTA.subtitle')}</p>
              <button className="cta-button secondary" onClick={() => navigate('/register')}>
                {t('home.finalCTA.button')} <FiArrowRight />
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default HomePage;
