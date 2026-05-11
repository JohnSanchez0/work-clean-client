// Configuración de la API
const API_BASE_URL = import.meta.env.VITE_API_URL;

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
  }

  /**
   * Obtener access token del localStorage
   * @returns {string|null} Access token o null
   */
  getAccessToken() {
    const user = localStorage.getItem('user');
    if (user) {
      try {
        const userData = JSON.parse(user);
        return userData.accessToken || null;
      } catch (error) {
        console.error('Error al parsear usuario:', error);
        return null;
      }
    }
    return null;
  }

  /**
   * Obtener refresh token del localStorage
   * @returns {string|null} Refresh token o null
   */
  getRefreshToken() {
    const user = localStorage.getItem('user');
    if (user) {
      try {
        const userData = JSON.parse(user);
        return userData.refreshToken || null;
      } catch (error) {
        console.error('Error al parsear usuario:', error);
        return null;
      }
    }
    return null;
  }

  /**
   * Renovar access token usando refresh token
   * @returns {Promise<Object>} Respuesta de renovación
   */
  async renovarToken() {
    const refreshToken = this.getRefreshToken();
    if (!refreshToken) {
      throw new Error('No hay refresh token disponible');
    }

    return this.request('/api/auth/refresh', {
      method: 'POST',
      body: JSON.stringify({ refreshToken }),
    });
  }

  /**
   * Realizar petición HTTP
   * @param {string} endpoint - Endpoint de la API
   * @param {Object} options - Opciones de la petición
   * @returns {Promise<Object>} Respuesta de la API
   */
  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const accessToken = this.getAccessToken();
    
    // Determinar si el body es FormData
    const isFormData = options.body instanceof FormData;
    
    const defaultOptions = {
      headers: {
        // No establecer Content-Type para FormData, el navegador lo hará automáticamente
        ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0'
      },
    };

    // Agregar access token de autorización si existe
    if (accessToken) {
      defaultOptions.headers['Authorization'] = `Bearer ${accessToken}`;
    }

    const config = {
      ...defaultOptions,
      ...options,
      headers: {
        ...defaultOptions.headers,
        ...options.headers,
      },
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        // Si es error 401 y tenemos refresh token, intentar renovar
        if (response.status === 401 && this.getRefreshToken() && !endpoint.includes('/auth/refresh')) {
          try {
            const refreshResponse = await this.renovarToken();
            if (refreshResponse.success) {
              // Actualizar el access token en localStorage
              const user = JSON.parse(localStorage.getItem('user') || '{}');
              user.accessToken = refreshResponse.data.accessToken;
              localStorage.setItem('user', JSON.stringify(user));
              
              // Reintentar la petición original con el nuevo token
              const newConfig = {
                ...config,
                headers: {
                  ...config.headers,
                  'Authorization': `Bearer ${refreshResponse.data.accessToken}`
                }
              };
              
              const retryResponse = await fetch(url, newConfig);
              const retryData = await retryResponse.json();
              
              if (!retryResponse.ok) {
                throw new Error(retryData.message || `Error ${retryResponse.status}: ${retryResponse.statusText}`);
              }
              
              return retryData;
            }
          } catch (refreshError) {
            console.error('Error al renovar token:', refreshError);
            // Si falla la renovación, limpiar datos y redirigir
            localStorage.removeItem('user');
            if (window.location.pathname !== '/login' && window.location.pathname !== '/') {
              window.location.href = '/login';
            }
          }
        }
        
        // Manejar otros errores de autenticación
        if (response.status === 401 || response.status === 403) {
          localStorage.removeItem('user');
          if (window.location.pathname !== '/login' && window.location.pathname !== '/') {
            window.location.href = '/login';
          }
        }
        
        throw new Error(data.message || `Error ${response.status}: ${response.statusText}`);
      }

      return data;
    } catch (error) {
      console.error('Error en petición API:', error);
      throw error;
    }
  }

  /**
   * Registrar trabajador
   * @param {Object} workerData - Datos del trabajador
   * @returns {Promise<Object>} Respuesta del registro
   */
  async registrarTrabajador(workerData) {
    // Crear FormData para enviar archivos
    const formData = new FormData();
    
    // Agregar campos de texto
    formData.append('firstName', workerData.firstName);
    formData.append('lastName1', workerData.lastName1);
    formData.append('lastName2', workerData.lastName2 || '');
    formData.append('phoneNumber', workerData.phoneNumber);
    formData.append('documentType', workerData.documentType);
    formData.append('documentNumber', workerData.documentNumber);
    formData.append('email', workerData.email);
    formData.append('password', workerData.password);
    formData.append('confirmPassword', workerData.confirmPassword);
    
    // Agregar archivos si existen
    if (workerData.documents && workerData.documents.length > 0) {
      workerData.documents.forEach((file) => {
        formData.append('documents', file);
      });
    }
    
    return this.request('/api/auth/register/worker', {
      method: 'POST',
      body: formData,
      // No establecer Content-Type, el navegador lo hará automáticamente con el boundary correcto
      headers: {}
    });
  }

  /**
   * Registrar cliente
   * @param {Object} clientData - Datos del cliente
   * @returns {Promise<Object>} Respuesta del registro
   */
  async registrarCliente(clientData) {
    return this.request('/api/auth/register/client', {
      method: 'POST',
      body: JSON.stringify(clientData),
    });
  }

  /**
   * Iniciar sesión
   * @param {Object} loginData - Datos de login
   * @returns {Promise<Object>} Respuesta del login
   */
  async iniciarSesion(loginData) {
    return this.request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(loginData),
    });
  }

  /**
   * Obtener perfil de usuario
   * @param {string} userId - ID del usuario
   * @returns {Promise<Object>} Perfil del usuario
   */
  async obtenerPerfil(userId) {
    return this.request(`/api/auth/profile/${userId}`);
  }

  /**
   * Cerrar sesión
   * @returns {Promise<Object>} Respuesta del logout
   */
  async cerrarSesion() {
    const refreshToken = this.getRefreshToken();
    return this.request('/api/auth/logout', {
      method: 'POST',
      body: JSON.stringify({ refreshToken }),
    });
  }

  /**
   * Subir archivo (para certificados)
   * @param {File} file - Archivo a subir
   * @returns {Promise<Object>} URL del archivo subido
   */
  async subirArchivo(file) {
    const formData = new FormData();
    formData.append('file', file);

    return this.request('/api/upload', {
      method: 'POST',
      headers: {
        // No establecer Content-Type, dejar que el navegador lo haga
      },
      body: formData,
    });
  }

  /**
   * Obtener lista de administradores
   * @param {Object} params - Parámetros de filtrado
   * @returns {Promise<Object>} Lista de administradores
   */
  async obtenerAdministradores(params = {}) {
    const queryParams = new URLSearchParams();
    
    if (params.activo !== undefined) queryParams.append('activo', params.activo);
    if (params.nivelAcceso) queryParams.append('nivelAcceso', params.nivelAcceso);
    if (params.page) queryParams.append('page', params.page);
    if (params.limit) queryParams.append('limit', params.limit);

    const endpoint = `/api/superadmin${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    return this.request(endpoint);
  }

  /**
   * Obtener trabajadores aprobados
   * @returns {Promise<Array>} Lista de trabajadores aprobados
   */
  async obtenerTrabajadoresAprobados() {
    return this.request('/api/admin/trabajadores/aprobados');
  }

  /**
   * Obtener solicitudes de trabajadores
   * @returns {Promise<Array>} Lista de solicitudes
   */
  async obtenerSolicitudes() {
    return this.request('/api/admin/requests');
  }

  /**
   * Aprobar solicitud de trabajador
   * @param {string} requestId - ID de la solicitud
   * @returns {Promise<Object>} Respuesta de la aprobación
   */
  async aprobarSolicitud(requestId) {
    return this.request(`/api/admin/requests/${requestId}/approve`, {
      method: 'PUT'
    });
  }

  /**
   * Rechazar solicitud de trabajador
   * @param {string} requestId - ID de la solicitud
   * @returns {Promise<Object>} Respuesta del rechazo
   */
  async rechazarSolicitud(requestId) {
    return this.request(`/api/admin/requests/${requestId}/reject`, {
      method: 'PUT'
    });
  }

  // ===== MÉTODOS DE PAGO =====

  /**
   * Obtener saldo del trabajador
   * @returns {Promise<Object>} Saldo del trabajador
   */
  async obtenerSaldo() {
    return this.request('/api/payment/saldo');
  }

  /**
   * Crear preferencia de pago para recarga de saldo
   * @param {number} monto - Monto a recargar
   * @returns {Promise<Object>} Preferencia de pago
   */
  async crearPreferenciaRecarga(monto) {
    return this.request('/api/payment/recargar-saldo', {
      method: 'POST',
      body: JSON.stringify({ monto })
    });
  }

  /**
   * Obtener historial de transacciones
   * @param {Object} params - Parámetros de filtrado
   * @returns {Promise<Object>} Historial de transacciones
   */
  async obtenerHistorialTransacciones(params = {}) {
    const queryParams = new URLSearchParams();
    
    if (params.page) queryParams.append('page', params.page);
    if (params.limit) queryParams.append('limit', params.limit);
    if (params.tipo) queryParams.append('tipo', params.tipo);

    const endpoint = `/api/payment/historial${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    return this.request(endpoint);
  }

  /**
   * Obtener estado de una transacción específica
   * @param {string} transactionId - ID de la transacción
   * @returns {Promise<Object>} Estado de la transacción
   */
  async obtenerEstadoTransaccion(transactionId) {
    return this.request(`/api/payment/transaccion/${transactionId}`);
  }

  // ===== MÉTODOS DE CLIENTES =====

  /**
   * Obtener todos los clientes
   * @param {Object} params - Parámetros de filtrado y paginación
   * @param {string} userRole - Rol del usuario (admin, superadmin)
   * @returns {Promise<Object>} Lista de clientes con paginación
   */
  async obtenerClientes(params = {}, userRole = 'admin') {
    const queryParams = new URLSearchParams();
    
    if (params.estado) queryParams.append('estado', params.estado);
    if (params.page) queryParams.append('page', params.page);
    if (params.limit) queryParams.append('limit', params.limit);

    // Usar la ruta correcta según el rol del usuario
    const baseEndpoint = userRole === 'superadmin' ? '/api/superadmin/clientes' : '/api/admin/clientes';
    const endpoint = `${baseEndpoint}${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    return this.request(endpoint);
  }

  /**
   * Obtener cliente por ID
   * @param {string} clienteId - ID del cliente
   * @param {string} userRole - Rol del usuario (admin, superadmin)
   * @returns {Promise<Object>} Datos del cliente
   */
  async obtenerClientePorId(clienteId, userRole = 'admin') {
    const baseEndpoint = userRole === 'superadmin' ? '/api/superadmin/clientes' : '/api/admin/clientes';
    return this.request(`${baseEndpoint}/${clienteId}`);
  }

  /**
   * Actualizar cliente
   * @param {string} clienteId - ID del cliente
   * @param {Object} datos - Datos a actualizar
   * @param {string} userRole - Rol del usuario (admin, superadmin)
   * @returns {Promise<Object>} Cliente actualizado
   */
  async actualizarCliente(clienteId, datos, userRole = 'admin') {
    const baseEndpoint = userRole === 'superadmin' ? '/api/superadmin/clientes' : '/api/admin/clientes';
    return this.request(`${baseEndpoint}/${clienteId}`, {
      method: 'PUT',
      body: JSON.stringify(datos)
    });
  }

  /**
   * Cambiar estado del cliente
   * @param {string} clienteId - ID del cliente
   * @param {string} estado - Nuevo estado (active, inactive, suspended)
   * @param {string} userRole - Rol del usuario (admin, superadmin)
   * @returns {Promise<Object>} Cliente actualizado
   */
  async cambiarEstadoCliente(clienteId, estado, userRole = 'admin') {
    const baseEndpoint = userRole === 'superadmin' ? '/api/superadmin/clientes' : '/api/admin/clientes';
    return this.request(`${baseEndpoint}/${clienteId}/estado`, {
      method: 'PUT',
      body: JSON.stringify({ estado })
    });
  }

  /**
   * Eliminar cliente
   * @param {string} clienteId - ID del cliente
   * @param {string} userRole - Rol del usuario (admin, superadmin)
   * @returns {Promise<Object>} Respuesta de eliminación
   */
  async eliminarCliente(clienteId, userRole = 'admin') {
    const baseEndpoint = userRole === 'superadmin' ? '/api/superadmin/clientes' : '/api/admin/clientes';
    return this.request(`${baseEndpoint}/${clienteId}`, {
      method: 'DELETE'
    });
  }

  /**
   * Obtener estadísticas de clientes
   * @param {string} userRole - Rol del usuario (admin, superadmin)
   * @returns {Promise<Object>} Estadísticas de clientes
   */
  async obtenerEstadisticasClientes(userRole = 'admin') {
    const baseEndpoint = userRole === 'superadmin' ? '/api/superadmin/clientes' : '/api/admin/clientes';
    return this.request(`${baseEndpoint}/estadisticas`);
  }

  /**
   * Verificar estado del refresh token
   * @param {string} refreshToken - Refresh token a verificar
   * @returns {Promise<Object>} Estado del token
   */
  async verificarToken(refreshToken) {
    return this.request('/api/auth/verify-token', {
      method: 'POST',
      body: JSON.stringify({ refreshToken }),
    });
  }

  // ===== MÉTODOS DE CATEGORÍAS =====

  /**
   * Crear nueva categoría
   * @param {Object} categoriaData - Datos de la categoría
   * @returns {Promise<Object>} Categoría creada
   */
  async crearCategoria(categoriaData) {
    return this.request('/api/categorias', {
      method: 'POST',
      body: JSON.stringify(categoriaData)
    });
  }

  /**
   * Obtener todas las categorías
   * @returns {Promise<Object>} Lista de categorías
   */
  async obtenerCategorias() {
    return this.request('/api/categorias');
  }

  /**
   * Obtener categorías públicas (sin autenticación)
   * @returns {Promise<Object>} Lista de categorías públicas
   */
  async obtenerCategoriasPublicas() {
    return this.request('/api/categorias-public');
  }

  /**
   * Obtener categoría por ID
   * @param {string} categoriaId - ID de la categoría
   * @returns {Promise<Object>} Datos de la categoría
   */
  async obtenerCategoriaPorId(categoriaId) {
    return this.request(`/api/categorias/${categoriaId}`);
  }

  /**
   * Actualizar categoría
   * @param {string} categoriaId - ID de la categoría
   * @param {Object} datos - Datos a actualizar
   * @returns {Promise<Object>} Categoría actualizada
   */
  async actualizarCategoria(categoriaId, datos) {
    return this.request(`/api/categorias/${categoriaId}`, {
      method: 'PUT',
      body: JSON.stringify(datos)
    });
  }

  /**
   * Eliminar categoría
   * @param {string} categoriaId - ID de la categoría
   * @returns {Promise<Object>} Respuesta de eliminación
   */
  async eliminarCategoria(categoriaId) {
    return this.request(`/api/categorias/${categoriaId}`, {
      method: 'DELETE'
    });
  }

  // ===== MÉTODOS DE SOLICITUDES DEL CLIENTE =====

  /**
   * Crear nueva solicitud del cliente
   * @param {Object} solicitudData - Datos de la solicitud
   * @returns {Promise<Object>} Solicitud creada
   */
  async crearSolicitud(solicitudData) {
    return this.request('/api/solicitudes', {
      method: 'POST',
      body: JSON.stringify(solicitudData)
    });
  }

  /**
   * Obtener solicitudes del cliente autenticado
   * @param {Object} params - Parámetros de filtrado y paginación
   * @returns {Promise<Object>} Lista de solicitudes del cliente
   */
  async obtenerMisSolicitudes(params = {}) {
    const queryParams = new URLSearchParams();
    
    if (params.estado) queryParams.append('estado', params.estado);
    if (params.page) queryParams.append('page', params.page);
    if (params.limit) queryParams.append('limit', params.limit);

    const endpoint = `/api/solicitudes${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    return this.request(endpoint);
  }

  /**
   * Obtener solicitud específica del cliente
   * @param {string} solicitudId - ID de la solicitud
   * @returns {Promise<Object>} Datos de la solicitud
   */
  async obtenerSolicitud(solicitudId) {
    return this.request(`/api/solicitudes/${solicitudId}`);
  }

  /**
   * Actualizar solicitud del cliente
   * @param {string} solicitudId - ID de la solicitud
   * @param {Object} datos - Datos a actualizar
   * @returns {Promise<Object>} Solicitud actualizada
   */
  async actualizarSolicitud(solicitudId, datos) {
    return this.request(`/api/solicitudes/${solicitudId}`, {
      method: 'PUT',
      body: JSON.stringify(datos)
    });
  }

  /**
   * Cancelar solicitud del cliente
   * @param {string} solicitudId - ID de la solicitud
   * @returns {Promise<Object>} Solicitud cancelada
   */
  async cancelarSolicitud(solicitudId) {
    return this.request(`/api/solicitudes/${solicitudId}/cancelar`, {
      method: 'PATCH'
    });
  }

  /**
   * Obtener estadísticas de solicitudes del cliente
   * @returns {Promise<Object>} Estadísticas de solicitudes
   */
  async obtenerEstadisticasSolicitudes() {
    return this.request('/api/solicitudes/estadisticas');
  }

  // ==================== TRABAJADOR ====================

  /**
   * Obtener solicitudes disponibles para trabajadores
   * @param {Object} params - Parámetros de búsqueda
   * @returns {Promise<Object>} Lista de solicitudes disponibles
   */
  async obtenerSolicitudesDisponibles(params = {}) {
    const queryParams = new URLSearchParams();
    
    if (params.page) queryParams.append('page', params.page);
    if (params.limit) queryParams.append('limit', params.limit);
    if (params.estado) queryParams.append('estado', params.estado);
    
    const queryString = queryParams.toString();
    const endpoint = `/api/worker/solicitudes${queryString ? `?${queryString}` : ''}`;
    
    return this.request(endpoint);
  }

  /**
   * Obtener asignaciones de un trabajador
   * @param {string} trabajadorId - ID del trabajador
   * @param {Object} params - Parámetros de búsqueda
   * @returns {Promise<Object>} Lista de asignaciones
   */
  async obtenerAsignaciones(trabajadorId, params = {}) {
    const queryParams = new URLSearchParams();
    
    if (params.estado) queryParams.append('estado', params.estado);
    
    const queryString = queryParams.toString();
    const endpoint = `/api/worker/${trabajadorId}/asignaciones${queryString ? `?${queryString}` : ''}`;
    
    return this.request(endpoint);
  }

  /**
   * Aceptar una solicitud como trabajador
   * @param {string} solicitudId - ID de la solicitud
   * @param {string} trabajadorId - ID del trabajador
   * @param {string} observaciones - Observaciones opcionales
   * @returns {Promise<Object>} Respuesta de aceptación
   */
  async aceptarSolicitud(solicitudId, trabajadorId, observaciones = null) {
    return this.request(`/api/worker/solicitudes/${solicitudId}/aceptar`, {
      method: 'POST',
      body: JSON.stringify({
        trabajadorId,
        observaciones
      })
    });
  }

  /**
   * Rechazar una solicitud como trabajador
   * @param {string} solicitudId - ID de la solicitud
   * @returns {Promise<Object>} Respuesta de rechazo
   */
  async rechazarSolicitud(solicitudId) {
    return this.request(`/api/worker/solicitudes/${solicitudId}/rechazar`, {
      method: 'POST'
    });
  }

  /**
   * Obtener asignaciones del trabajador (solicitudes aceptadas)
   * @param {string} trabajadorId - ID del trabajador
   * @param {Object} params - Parámetros de búsqueda
   * @returns {Promise<Object>} Lista de asignaciones del trabajador
   */
  async obtenerAsignacionesTrabajador(trabajadorId, params = {}) {
    const queryParams = new URLSearchParams();
    
    if (params.estado) queryParams.append('estado', params.estado);
    
    const queryString = queryParams.toString();
    const endpoint = `/api/worker/${trabajadorId}/asignaciones${queryString ? `?${queryString}` : ''}`;
    
    return this.request(endpoint, {
      method: 'GET'
    });
  }

  /**
   * Actualizar estado de asignación (completar solicitud)
   * @param {string} asignacionId - ID de la asignación
   * @param {string} estado - Nuevo estado (completado)
   * @param {string} observaciones - Observaciones opcionales
   * @returns {Promise<Object>} Respuesta de actualización
   */
  async actualizarEstadoAsignacion(asignacionId, estado, observaciones = '') {
    return this.request(`/api/worker/asignaciones/${asignacionId}/estado`, {
      method: 'PUT',
      body: JSON.stringify({ estado, observaciones })
    });
  }

  /**
   * Obtener estadísticas de asignaciones del trabajador
   * @param {string} trabajadorId - ID del trabajador
   * @returns {Promise<Object>} Estadísticas del trabajador
   */
  async obtenerEstadisticasTrabajador(trabajadorId) {
    return this.request(`/api/worker/${trabajadorId}/asignaciones/estadisticas`);
  }
}

// Instancia única del servicio
const apiService = new ApiService();

// Métodos adicionales para admin
apiService.get = (endpoint) => apiService.request(endpoint, { method: 'GET' });
apiService.post = (endpoint, data) => apiService.request(endpoint, { 
  method: 'POST', 
  body: JSON.stringify(data) 
});
apiService.put = (endpoint, data) => apiService.request(endpoint, { 
  method: 'PUT', 
  body: JSON.stringify(data) 
});
apiService.delete = (endpoint) => apiService.request(endpoint, { method: 'DELETE' });

export default apiService;
export const api = apiService;
