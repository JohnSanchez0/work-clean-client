import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import LanguageSwitcher from '../../../components/languageSwitcher';
import WorkerSidebar from '../../../components/WorkerSidebar';
import { useAuth } from '../../../hooks/useAuth';
import apiService from '../../../services/api';
import './styles.css';

const PaymentFailurePage = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { cerrarSesion } = useAuth();
  const [searchParams] = useSearchParams();
  const [transaction, setTransaction] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const transactionId = searchParams.get('transaction_id');

  useEffect(() => {
    if (transactionId) {
      fetchTransactionStatus();
    } else {
      setError('No se encontró información de la transacción');
      setLoading(false);
    }
  }, [transactionId]);

  const fetchTransactionStatus = async () => {
    try {
      setLoading(true);
      const response = await apiService.obtenerEstadoTransaccion(transactionId);
      
      if (response.success) {
        setTransaction(response.data);
      } else {
        setError(response.message || 'Error al obtener el estado de la transacción');
      }
    } catch (error) {
      console.error('Error obteniendo estado de transacción:', error);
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

  const handleRetryPayment = () => {
    navigate('/worker/balance');
  };

  const handleGoToDashboard = () => {
    navigate('/worker');
  };

  if (loading) {
    return (
      <div className="worker-layout">
        <WorkerSidebar />
        <main className="worker-main-content">
          <div className="payment-status-container">
            <div className="loading-spinner">
              <div className="spinner"></div>
              <p>Verificando estado del pago...</p>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="worker-layout">
      <WorkerSidebar />
      <main className="worker-main-content">
        <div className="worker-header">
          <div className="worker-title-section">
            <h1 className="page-title">Pago Fallido</h1>
            <p className="page-subtitle">No se pudo procesar tu recarga de saldo</p>
          </div>
          <div className="worker-header-actions">
            <LanguageSwitcher />
            <button className="action-button" onClick={cerrarSesion}>
              <span className="material-symbols-outlined">logout</span>
              <span className="button-text">{t('worker.logout')}</span>
            </button>
          </div>
        </div>

        <div className="payment-status-container">
          <div className="failure-status">
            <div className="status-icon error">
              <span className="material-symbols-outlined">error</span>
            </div>
            <h1>Pago Fallido</h1>
            <p>No se pudo procesar tu recarga de saldo. Por favor, intenta nuevamente.</p>
            
            {transaction && (
              <div className="transaction-details">
                <div className="detail-row">
                  <span className="detail-label">Monto:</span>
                  <span className="detail-value">{formatCurrency(transaction.monto)}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Estado:</span>
                  <span className="detail-value status-failed">Fallido</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Fecha:</span>
                  <span className="detail-value">
                    {new Date(transaction.createdAt).toLocaleDateString('es-CO')}
                  </span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">ID de Transacción:</span>
                  <span className="detail-value transaction-id">{transaction.id}</span>
                </div>
              </div>
            )}

            <div className="help-section">
              <h3>¿Qué puedes hacer?</h3>
              <ul>
                <li>Verifica que tu método de pago tenga fondos suficientes</li>
                <li>Intenta con otro método de pago</li>
                <li>Contacta a tu banco si el problema persiste</li>
                <li>Intenta nuevamente en unos minutos</li>
              </ul>
            </div>

            <div className="action-buttons">
              <button className="btn-primary" onClick={handleRetryPayment}>
                Intentar Nuevamente
              </button>
              <button className="btn-secondary" onClick={handleGoToDashboard}>
                Ir al Dashboard
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default PaymentFailurePage;
