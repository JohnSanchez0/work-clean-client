import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import LanguageSwitcher from '../../../components/languageSwitcher';
import WorkerSidebar from '../../../components/WorkerSidebar';
import TransactionHistory from '../../../components/TransactionHistory';
import { useAuth } from '../../../hooks/useAuth';
import apiService from '../../../services/api';
import './styles.css';

const WorkerBalancePage = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { cerrarSesion, user } = useAuth();
  const [balance, setBalance] = useState(0);
  const [rechargeAmount, setRechargeAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchBalance();
  }, []);

  const fetchBalance = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiService.obtenerSaldo();
      
      if (response.success) {
        setBalance(response.data.saldo);
      } else {
        setError(response.message || 'Error al obtener el saldo');
      }
    } catch (error) {
      console.error('Error obteniendo el saldo:', error);
      setError('Error al conectar con el servidor');
    } finally {
      setLoading(false);
    }
  };

  const handleRecharge = async () => {
    if (!rechargeAmount || parseFloat(rechargeAmount) < 10000) {
      alert('El monto mínimo de recarga es $10,000 COP');
      return;
    }

    if (parseFloat(rechargeAmount) > 1000000) {
      alert('El monto máximo de recarga es $1,000,000 COP');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      const response = await apiService.crearPreferenciaRecarga(parseFloat(rechargeAmount));
      
      if (response.success) {
        // Redirigir a Mercado Pago
        window.location.href = response.data.init_point;
      } else {
        setError(response.message || 'Error al crear la preferencia de pago');
      }
    } catch (error) {
      console.error('Error recargando saldo:', error);
      setError('Error al conectar con el servidor');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(amount);
  };

  return (
    <div className="worker-layout">
      <WorkerSidebar />

      <main className="worker-main-content">
        <div className="worker-header">
          <div className="worker-title-section">
            <h1 className="page-title">
              {t('worker.balancePage.title')}
            </h1>
            <p className="page-subtitle">{t('worker.balancePage.subtitle')}</p>
          </div>
          <div className="worker-header-actions">
            <LanguageSwitcher />
            <button className="action-button" onClick={cerrarSesion}>
              <span className="material-symbols-outlined">logout</span>
              <span className="button-text">{t('worker.logout')}</span>
            </button>
          </div>
        </div>

        <div className="balance-content">
          {/* Mostrar error si existe */}
          {error && (
            <div className="error-message" style={{
              backgroundColor: '#fee',
              color: '#c33',
              padding: '12px',
              borderRadius: '8px',
              marginBottom: '20px',
              border: '1px solid #fcc'
            }}>
              {error}
            </div>
          )}

          <div className="balance-cards">
            {/* Tarjeta de saldo actual */}
            <div className="balance-card current-balance">
              <p className="balance-label">{t('worker.balancePage.currentBalance')}</p>
              <p className="balance-amount">
                {loading ? '...' : formatCurrency(balance)}
              </p>
              <p className="balance-currency">COP</p>
            </div>

            {/* Tarjeta de recarga */}
            <div className="balance-card recharge-card">
              <h2 className="recharge-title">{t('worker.balancePage.rechargeTitle')}</h2>
              <p className="recharge-description">
                {t('worker.balancePage.rechargeDescription')}
              </p>
              
              <div className="recharge-form">
                <div className="input-group">
                  <label className="input-label" htmlFor="amount">
                    {t('worker.balancePage.amountLabel')}
                  </label>
                  <div className="input-container">
                    <span className="input-prefix">$</span>
                    <input
                      id="amount"
                      type="number"
                      className="amount-input"
                      placeholder="Ej. 50000"
                      value={rechargeAmount}
                      onChange={(e) => setRechargeAmount(e.target.value)}
                      min="10000"
                      max="1000000"
                      step="1000"
                      disabled={loading}
                    />
                  </div>
                </div>
                
                <button 
                  className="recharge-button"
                  onClick={handleRecharge}
                  disabled={loading || !rechargeAmount}
                >
                  <span className="button-text">
                    {loading ? t('worker.balancePage.processing') : t('worker.balancePage.rechargeButton')}
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* Historial de transacciones */}
          <TransactionHistory />
        </div>
      </main>
    </div>
  );
};

export default WorkerBalancePage;
