import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import AdminSidebar from '../../../components/AdminSidebar';
import { useAuth } from '../../../hooks/useAuth';
import { useClientes } from '../../../hooks/useClientes';
import './styles.css';

const ClientsPage = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  
  // Estados para búsqueda
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedClient, setExpandedClient] = useState(null);
  
  // Determinar el rol del usuario
  const userRole = user?.userType || 'admin';
  
  // Hook para manejar clientes
  const {
    clientes,
    loading,
    error,
    pagination,
    cambiarEstadoCliente,
    eliminarCliente,
    cambiarPagina,
    buscarClientes,
    setError
  } = useClientes({}, userRole);

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    buscarClientes(value);
  };

  const handleStatusChange = async (clienteId, nuevoEstado) => {
    const result = await cambiarEstadoCliente(clienteId, nuevoEstado);
    if (!result.success) {
      alert(t('admin.errorChangingStatus') || 'Error al cambiar estado del cliente');
    }
  };

  const handleDeleteClient = async (clienteId, clienteNombre) => {
    if (window.confirm(t('admin.confirmDeleteClient', { nombre: clienteNombre }) || `¿Estás seguro de que quieres eliminar a ${clienteNombre}?`)) {
      const result = await eliminarCliente(clienteId);
      if (!result.success) {
        alert(t('admin.errorDeletingClient') || 'Error al eliminar cliente');
      }
    }
  };

  const toggleClientExpansion = (clientId) => {
    setExpandedClient(prevExpanded => {
      if (prevExpanded && String(prevExpanded) === String(clientId)) {
        return null;
      }
      return clientId;
    });
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'active':
        return 'active';
      case 'inactive':
        return 'inactive';
      case 'suspended':
        return 'suspended';
      default:
        return 'inactive';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'active':
        return t('admin.active') || 'Activo';
      case 'inactive':
        return t('admin.inactive') || 'Inactivo';
      case 'suspended':
        return t('admin.suspended') || 'Suspendido';
      default:
        return t('admin.unknown') || 'Desconocido';
    }
  };

  return (
    <div className="clients-page-layout">
      <AdminSidebar />

      <main className="clients-main-content">
        <div className="clients-header">
          <h1 className="clients-page-title">{t('admin.clients')}</h1>
        </div>

        <div className="clients-search-section">
          <input 
            className="clients-search-input" 
            placeholder={t('admin.searchClients')} 
            value={searchTerm}
            onChange={handleSearchChange}
          />
        </div>

        {error && (
          <div className="clients-error-message">
            <span className="material-symbols-outlined">error</span>
            <p>{error}</p>
            <button onClick={() => setError(null)} className="close-error">
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>
        )}

        <div className="clients-content">
          {loading ? (
            <div className="clients-loading">
              <div className="loading-spinner"></div>
              <p>{t('admin.loadingClients') || 'Cargando clientes...'}</p>
            </div>
          ) : clientes.length === 0 ? (
            <div className="clients-empty">
              <span className="material-symbols-outlined">people</span>
              <p>{t('admin.noClientsFound') || 'No se encontraron clientes'}</p>
            </div>
          ) : (
            <div className="clients-table-container">
              <table className="clients-table">
                <thead>
                  <tr>
                    <th className="table-header-cell">{t('admin.name')}</th>
                    <th className="table-header-cell">{t('admin.email')}</th>
                    <th className="table-header-cell">{t('admin.registrationDate')}</th>
                    <th className="table-header-cell">{t('admin.status')}</th>
                    <th className="table-header-cell">{t('admin.actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {clientes.map((cliente) => {
                    const nombreCompleto = cliente.nombre && cliente.apellido1
                      ? `${cliente.nombre} ${cliente.apellido1}${cliente.apellido2 ? ` ${cliente.apellido2}` : ''}`.trim()
                      : cliente.nombre || 'Sin nombre';
                    
                    const isExpanded = expandedClient !== null && 
                                       expandedClient !== undefined && 
                                       cliente.id !== null && 
                                       cliente.id !== undefined &&
                                       String(expandedClient) === String(cliente.id);
                    
                    return (
                      <React.Fragment key={cliente.id || `client-${cliente.email}`}>
                        <tr 
                          className={`table-row ${isExpanded ? 'expanded' : ''}`}
                          onClick={() => toggleClientExpansion(cliente.id)}
                        >
                          <td className="table-cell name-cell">
                            <div className="cell-content">
                              <div className="client-avatar-small">
                                <span className="material-symbols-outlined">person</span>
                              </div>
                              <span className="client-name-text">{nombreCompleto}</span>
                            </div>
                          </td>
                          <td className="table-cell email-cell">{cliente.email || 'Sin email'}</td>
                          <td className="table-cell date-cell">{formatDate(cliente.createdAt)}</td>
                          <td className="table-cell status-cell">
                            <span className={`status-badge ${getStatusBadgeClass(cliente.estado)}`}>
                              {getStatusText(cliente.estado)}
                            </span>
                          </td>
                          <td className="table-cell actions-cell">
                            <div className="row-actions" onClick={(e) => e.stopPropagation()}>
                              <select 
                                className="status-select-small"
                                value={cliente.estado || 'active'}
                                onChange={(e) => handleStatusChange(cliente.id, e.target.value)}
                              >
                                <option value="active">{t('admin.active') || 'Activo'}</option>
                                <option value="inactive">{t('admin.inactive') || 'Inactivo'}</option>
                                <option value="suspended">{t('admin.suspended') || 'Suspendido'}</option>
                              </select>
                              <button 
                                className="delete-btn-small"
                                onClick={() => handleDeleteClient(cliente.id, nombreCompleto)}
                                title={t('admin.deleteClient') || 'Eliminar cliente'}
                              >
                                <span className="material-symbols-outlined">delete</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                        {isExpanded && (
                          <tr className="expanded-row">
                            <td colSpan="5" className="expanded-content">
                              <div className="expanded-details">
                                <div className="detail-group">
                                  <span className="detail-label">{t('admin.registrationDate')}:</span>
                                  <span className="detail-value">{formatDate(cliente.createdAt)}</span>
                                </div>
                                <div className="detail-group">
                                  <span className="detail-label">{t('admin.status')}:</span>
                                  <span className={`status-badge ${getStatusBadgeClass(cliente.estado)}`}>
                                    {getStatusText(cliente.estado)}
                                  </span>
                                </div>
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

        {!loading && pagination.pages > 1 && (
          <div className="clients-pagination">
            <button 
              className="pagination-btn" 
              onClick={() => cambiarPagina(pagination.page - 1)}
              disabled={pagination.page === 1}
            >
              <span className="material-symbols-outlined">chevron_left</span>
            </button>
            
            {Array.from({ length: Math.min(5, pagination.pages) }, (_, i) => {
              const pageNum = i + 1;
              const isActive = pageNum === pagination.page;
              return (
                <button
                  key={pageNum}
                  className={`pagination-btn ${isActive ? 'active' : ''}`}
                  onClick={() => cambiarPagina(pageNum)}
                >
                  {pageNum}
                </button>
              );
            })}
            
            {pagination.pages > 5 && (
              <>
                <span className="pagination-ellipsis">...</span>
                <button
                  className="pagination-btn"
                  onClick={() => cambiarPagina(pagination.pages)}
                >
                  {pagination.pages}
                </button>
              </>
            )}
            
            <button 
              className="pagination-btn" 
              onClick={() => cambiarPagina(pagination.page + 1)}
              disabled={pagination.page === pagination.pages}
            >
              <span className="material-symbols-outlined">chevron_right</span>
            </button>
          </div>
        )}
      </main>
    </div>
  );
};

export default ClientsPage;
