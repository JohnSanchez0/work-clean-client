import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import apiService from '../../services/api';
import './styles.css';

const TransactionHistory = () => {
  const { t } = useTranslation();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filterType, setFilterType] = useState('');

  useEffect(() => {
    fetchTransactions();
  }, [currentPage, filterType]);

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const params = {
        page: currentPage,
        limit: 10,
        ...(filterType && { tipo: filterType })
      };

      const response = await apiService.obtenerHistorialTransacciones(params);
      
      if (response.success) {
        setTransactions(response.data.transacciones || []);
        setTotalPages(response.data.pagination?.pages || 1);
      } else {
        setError(response.message || 'Error al obtener el historial');
      }
    } catch (error) {
      console.error('Error obteniendo historial:', error);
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

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('es-CO', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'status-completed';
      case 'pending':
        return 'status-pending';
      case 'failed':
        return 'status-failed';
      case 'cancelled':
        return 'status-cancelled';
      default:
        return 'status-default';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'completed':
        return t('worker.transactionHistory.status.completed');
      case 'pending':
        return t('worker.transactionHistory.status.pending');
      case 'failed':
        return t('worker.transactionHistory.status.failed');
      case 'cancelled':
        return t('worker.transactionHistory.status.cancelled');
      default:
        return status;
    }
  };

  const getTypeText = (type) => {
    switch (type) {
      case 'recarga':
        return t('worker.transactionHistory.types.recharge');
      case 'pago':
        return t('worker.transactionHistory.types.payment');
      case 'reembolso':
        return t('worker.transactionHistory.types.refund');
      default:
        return type;
    }
  };

  const handleFilterChange = (e) => {
    setFilterType(e.target.value);
    setCurrentPage(1);
  };

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
  };

  if (loading && transactions.length === 0) {
    return (
      <div className="transaction-history">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>{t('worker.transactionHistory.loading')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="transaction-history">
      <div className="transaction-header">
        <h3 className="transaction-title">{t('worker.transactionHistory.title')}</h3>
        <div className="transaction-filters">
          <select 
            value={filterType} 
            onChange={handleFilterChange}
            className="filter-select"
          >
            <option value="">{t('worker.transactionHistory.allTransactions')}</option>
            <option value="recarga">{t('worker.transactionHistory.recharges')}</option>
            <option value="pago">{t('worker.transactionHistory.payments')}</option>
            <option value="reembolso">{t('worker.transactionHistory.refunds')}</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {transactions.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📋</div>
          <p>{t('worker.transactionHistory.noTransactions')}</p>
        </div>
      ) : (
        <>
          <div className="transactions-list">
            {transactions.map((transaction) => (
              <div key={transaction.id} className="transaction-item">
                <div className="transaction-main">
                  <div className="transaction-info">
                    <h4 className="transaction-type">
                      {getTypeText(transaction.tipo)}
                    </h4>
                    <p className="transaction-description">
                      {transaction.descripcion || 'Sin descripción'}
                    </p>
                    <p className="transaction-date">
                      {formatDate(transaction.createdAt)}
                    </p>
                  </div>
                  <div className="transaction-amount">
                    <span className={`amount ${transaction.tipo === 'recarga' ? 'positive' : 'negative'}`}>
                      {transaction.tipo === 'recarga' ? '+' : '-'}{formatCurrency(transaction.monto)}
                    </span>
                    <span className={`status ${getStatusColor(transaction.estado)}`}>
                      {getStatusText(transaction.estado)}
                    </span>
                  </div>
                </div>
                {transaction.referencia && (
                  <div className="transaction-reference">
                    <small>{t('worker.transactionHistory.reference')} {transaction.referencia}</small>
                  </div>
                )}
              </div>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="pagination">
              <button 
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1 || loading}
                className="pagination-button"
              >
                {t('worker.transactionHistory.previous')}
              </button>
              
              <span className="pagination-info">
                {t('worker.transactionHistory.page')} {currentPage} {t('worker.transactionHistory.of')} {totalPages}
              </span>
              
              <button 
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages || loading}
                className="pagination-button"
              >
                {t('worker.transactionHistory.next')}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default TransactionHistory;
