import { useState, useEffect } from 'react';
import apiService from '../services/api';

export const useClientes = (params = {}, userRole = 'admin') => {
  const [clientes, setClientes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0
  });

  const fetchClientes = async (newParams = {}) => {
    try {
      setLoading(true);
      setError(null);
      
      const queryParams = {
        page: pagination.page,
        limit: pagination.limit,
        ...params,
        ...newParams
      };

      const response = await apiService.obtenerClientes(queryParams, userRole);
      
      if (response.success) {
        setClientes(response.clientes || []);
        setPagination(response.pagination || pagination);
      } else {
        setError(response.message || 'Error al obtener clientes');
      }
    } catch (err) {
      console.error('Error fetching clientes:', err);
      setError(err.message || 'Error al cargar clientes');
    } finally {
      setLoading(false);
    }
  };

  const cambiarEstadoCliente = async (clienteId, nuevoEstado) => {
    try {
      setLoading(true);
      const response = await apiService.cambiarEstadoCliente(clienteId, nuevoEstado, userRole);
      
      if (response.success) {
        // Actualizar el cliente en la lista local
        setClientes(prevClientes => 
          prevClientes.map(cliente => 
            cliente.id === clienteId 
              ? { ...cliente, estado: nuevoEstado }
              : cliente
          )
        );
        return { success: true, data: response.data };
      } else {
        setError(response.message || 'Error al cambiar estado del cliente');
        return { success: false, error: response.message };
      }
    } catch (err) {
      console.error('Error changing client status:', err);
      setError(err.message || 'Error al cambiar estado del cliente');
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  };

  const eliminarCliente = async (clienteId) => {
    try {
      setLoading(true);
      const response = await apiService.eliminarCliente(clienteId, userRole);
      
      if (response.success) {
        // Remover el cliente de la lista local
        setClientes(prevClientes => 
          prevClientes.filter(cliente => cliente.id !== clienteId)
        );
        // Actualizar el total en la paginación
        setPagination(prev => ({
          ...prev,
          total: prev.total - 1
        }));
        return { success: true };
      } else {
        setError(response.message || 'Error al eliminar cliente');
        return { success: false, error: response.message };
      }
    } catch (err) {
      console.error('Error deleting client:', err);
      setError(err.message || 'Error al eliminar cliente');
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  };

  const cambiarPagina = (nuevaPagina) => {
    setPagination(prev => ({ ...prev, page: nuevaPagina }));
  };

  const cambiarLimite = (nuevoLimite) => {
    setPagination(prev => ({ ...prev, limit: nuevoLimite, page: 1 }));
  };

  const filtrarPorEstado = (estado) => {
    fetchClientes({ estado, page: 1 });
  };

  const buscarClientes = (termino) => {
    // Por ahora solo filtramos localmente, pero se puede implementar búsqueda en el backend
    if (!termino.trim()) {
      fetchClientes();
      return;
    }
    
    const clientesFiltrados = clientes.filter(cliente => {
      const nombreCompleto = cliente.nombre && cliente.apellido1
        ? `${cliente.nombre} ${cliente.apellido1}${cliente.apellido2 ? ` ${cliente.apellido2}` : ''}`.toLowerCase()
        : (cliente.nombre || '').toLowerCase();
      const email = (cliente.email || '').toLowerCase();
      const terminoLower = termino.toLowerCase();
      
      return nombreCompleto.includes(terminoLower) || email.includes(terminoLower);
    });
    
    setClientes(clientesFiltrados);
  };

  useEffect(() => {
    fetchClientes();
  }, [pagination.page, pagination.limit]);

  return {
    clientes,
    loading,
    error,
    pagination,
    fetchClientes,
    cambiarEstadoCliente,
    eliminarCliente,
    cambiarPagina,
    cambiarLimite,
    filtrarPorEstado,
    buscarClientes,
    setError
  };
};
