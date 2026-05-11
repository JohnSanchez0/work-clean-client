import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import AdminSidebar from '../../../components/AdminSidebar';
import { api } from '../../../services/api';
import './styles.css';

const WorkersPage = () => {
  const { t } = useTranslation();
  const [workers, setWorkers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState(null);
  const [expandedWorker, setExpandedWorker] = useState(null);

  // Cargar trabajadores aprobados al montar el componente
  useEffect(() => {
    fetchWorkers();
  }, []);

  const fetchWorkers = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.obtenerTrabajadoresAprobados();
      setWorkers(response.data || []);
    } catch (err) {
      console.error('Error obteniendo trabajadores:', err);
      setError('Error al cargar los trabajadores');
    } finally {
      setLoading(false);
    }
  };

  const toggleWorkerExpansion = (workerId) => {
    setExpandedWorker(prevExpanded => {
      if (prevExpanded && String(prevExpanded) === String(workerId)) {
        return null;
      }
      return workerId;
    });
  };

  const handleCertificateClick = (certificado) => {
    if (certificado.archivoUrl) {
      window.open(certificado.archivoUrl, '_blank', 'noopener,noreferrer');
    }
  };

  // Filtrar trabajadores basado en el término de búsqueda
  const filteredWorkers = workers.filter(worker =>
    worker.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    worker.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    worker.workerId.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="workers-page-layout">
      <AdminSidebar />

      <main className="workers-main-content">
        <div className="workers-header">
          <h1 className="workers-page-title">{t('admin.workers')}</h1>
        </div>

        <div className="workers-search-section">
          <input 
            className="workers-search-input" 
            placeholder={t('admin.searchWorkers')} 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="workers-content">
          {loading ? (
            <div className="workers-loading">
              <div className="loading-spinner"></div>
              <p>{t('admin.loading')}</p>
            </div>
          ) : error ? (
            <div className="workers-error">
              <span className="material-symbols-outlined">error</span>
              <p>{error}</p>
              <button onClick={fetchWorkers} className="retry-button">
                {t('admin.retry')}
              </button>
            </div>
          ) : filteredWorkers.length === 0 ? (
            <div className="workers-empty">
              <span className="material-symbols-outlined">person_off</span>
              <p>{searchTerm ? t('admin.noWorkersFound') : t('admin.noWorkers')}</p>
            </div>
          ) : (
            <div className="workers-table-container">
              <table className="workers-table">
                <thead>
                  <tr>
                    <th className="table-header-cell">{t('admin.workerName')}</th>
                    <th className="table-header-cell">{t('admin.id')}</th>
                    <th className="table-header-cell">{t('admin.email')}</th>
                    <th className="table-header-cell">{t('admin.status')}</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredWorkers.map((worker) => {
                    const isExpanded = expandedWorker !== null && 
                                       expandedWorker !== undefined && 
                                       worker.id !== null && 
                                       worker.id !== undefined &&
                                       String(expandedWorker) === String(worker.id);
                    
                    return (
                      <React.Fragment key={worker.id}>
                        <tr 
                          className={`table-row ${isExpanded ? 'expanded' : ''}`}
                          onClick={() => toggleWorkerExpansion(worker.id)}
                        >
                          <td className="table-cell name-cell">
                            <div className="cell-content">
                              <div className="worker-avatar-small">
                                {worker.avatar ? (
                                  <img src={worker.avatar} alt={worker.name} />
                                ) : (
                                  <span className="material-symbols-outlined">person</span>
                                )}
                              </div>
                              <span className="worker-name-text">{worker.name}</span>
                            </div>
                          </td>
                          <td className="table-cell id-cell">{worker.workerId}</td>
                          <td className="table-cell email-cell">{worker.email}</td>
                          <td className="table-cell status-cell">
                            <span className={`status-badge ${worker.status === 'active' ? 'active' : 'inactive'}`}>
                              {worker.status === 'active' ? t('admin.active') : t('admin.inactive')}
                            </span>
                          </td>
                        </tr>
                        {isExpanded && (
                          <tr className="expanded-row">
                            <td colSpan="4" className="expanded-content">
                              <div className="expanded-details">
                                {worker.phone && (
                                  <div className="detail-group">
                                    <span className="detail-label">{t('admin.phone')}:</span>
                                    <span className="detail-value">{worker.phone}</span>
                                  </div>
                                )}

                                {worker.documentType && worker.documentNumber && (
                                  <div className="detail-group">
                                    <span className="detail-label">{t('admin.documentType')}:</span>
                                    <span className="detail-value">{worker.documentType} - {worker.documentNumber}</span>
                                  </div>
                                )}

                                {worker.joinDate && (
                                  <div className="detail-group">
                                    <span className="detail-label">{t('admin.joinDate')}:</span>
                                    <span className="detail-value">{worker.joinDate}</span>
                                  </div>
                                )}

                                {worker.bio && worker.bio !== 'Trabajador aprobado en la plataforma' && (
                                  <div className="detail-group full-width">
                                    <span className="detail-label">{t('admin.bio')}:</span>
                                    <span className="detail-value">{worker.bio}</span>
                                  </div>
                                )}

                                {worker.certificados && worker.certificados.length > 0 && (
                                  <div className="detail-group full-width">
                                    <span className="detail-label">{t('admin.certificates')}:</span>
                                    <div className="certificates-list">
                                      {worker.certificados.map((certificado, index) => (
                                        <div 
                                          key={index} 
                                          className="certificate-item"
                                          onClick={() => handleCertificateClick(certificado)}
                                        >
                                          <span className="material-symbols-outlined certificate-icon">description</span>
                                          <span className="certificate-name">{certificado.nombreArchivo || `Certificado ${index + 1}`}</span>
                                          <span className="material-symbols-outlined certificate-link-icon">open_in_new</span>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default WorkersPage;
