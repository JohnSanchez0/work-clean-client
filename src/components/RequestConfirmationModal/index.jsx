import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import NavigationButton from '../NavigationButton';
import 'leaflet/dist/leaflet.css';
import '../NavigationButton/styles.css';
import './styles.css';

// Configuración de MapTiler
const MAPTILER_API_KEY = import.meta.env.VITE_MAPTILER_API_KEY || 'your_maptiler_key_here';

// Configurar iconos de Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Crear iconos personalizados con colores diferentes
const createCustomIcon = (color, emoji) => {
  return L.divIcon({
    className: 'custom-marker',
    html: `
      <div style="
        background-color: ${color};
        width: 35px;
        height: 35px;
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        border: 3px solid white;
        box-shadow: 0 3px 8px rgba(0,0,0,0.4);
        display: flex;
        align-items: center;
        justify-content: center;
      ">
        <div style="
          transform: rotate(45deg);
          color: white;
          font-weight: bold;
          font-size: 16px;
          text-shadow: 0 1px 3px rgba(0,0,0,0.6);
        ">${emoji}</div>
      </div>
    `,
    iconSize: [35, 35],
    iconAnchor: [17, 35],
    popupAnchor: [0, -35]
  });
};

// Iconos personalizados con colores distintivos
const clientIcon = createCustomIcon('#ff4444', '🏠'); // Rojo para cliente
const workerIcon = createCustomIcon('#00aa44', '👤'); // Verde para trabajador

const RequestConfirmationModal = ({ 
  isOpen, 
  onClose, 
  onConfirm, 
  request, 
  workerLocation,
  showConfirmButtons = true,
  title = null
}) => {
  const { t } = useTranslation();

  // Calcular el centro del mapa y los bounds
  const getMapCenter = () => {
    if (request?.ubicacionLat && request?.ubicacionLng && workerLocation?.lat && workerLocation?.lng) {
      // Si tenemos ambas ubicaciones, centrar entre ellas
      const lat = (request.ubicacionLat + workerLocation.lat) / 2;
      const lng = (request.ubicacionLng + workerLocation.lng) / 2;
      return [lat, lng];
    } else if (request?.ubicacionLat && request?.ubicacionLng) {
      // Solo ubicación del cliente
      return [request.ubicacionLat, request.ubicacionLng];
    } else if (workerLocation?.lat && workerLocation?.lng) {
      // Solo ubicación del trabajador
      return [workerLocation.lat, workerLocation.lng];
    }
    // Fallback a Popayán, Colombia
    return [2.4448, -76.6147];
  };

  const getMapBounds = () => {
    if (request?.ubicacionLat && request?.ubicacionLng && workerLocation?.lat && workerLocation?.lng) {
      const bounds = [
        [Math.min(request.ubicacionLat, workerLocation.lat), Math.min(request.ubicacionLng, workerLocation.lng)],
        [Math.max(request.ubicacionLat, workerLocation.lat), Math.max(request.ubicacionLng, workerLocation.lng)]
      ];
      return bounds;
    }
    return null;
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getPriorityColor = (priority) => {
    switch (priority?.toLowerCase()) {
      case 'alta': return '#ff4444';
      case 'media': return '#ffaa00';
      case 'baja': return '#44ff44';
      default: return '#666666';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pendiente': return '#ffaa00';
      case 'asignado': return '#17a2b8';
      case 'en_progreso': return '#4488ff';
      case 'completada': return '#44ff44';
      case 'cancelada': return '#ff4444';
      default: return '#666666';
    }
  };


  if (!isOpen || !request) return null;

  console.log('🔍 RequestConfirmationModal renderizando con request:', request);
  console.log('🔍 Ubicación en el modal - lat:', request?.ubicacionLat, 'lng:', request?.ubicacionLng);

  return (
    <div className="confirmation-modal-overlay">
      <div className="confirmation-modal">
        <div className="confirmation-modal-header">
          <h2>{title || (showConfirmButtons ? t('workerRequests.confirmAcceptance') : t('workerRequests.requestDetails'))}</h2>
          <button 
            className="close-button" 
            onClick={onClose}
            aria-label={t('common.close')}
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="confirmation-modal-content">
          {/* Información básica */}
          <div className="request-info-section">
            <h3>{t('workerRequests.requestDetails')}</h3>
            <div className="info-grid">
              <div className="info-item">
                <label>{t('workerRequests.requestId')}:</label>
                <span className="request-id">S-{request.id}</span>
              </div>
              <div className="info-item">
                <label>{t('workerRequests.status')}:</label>
                <span 
                  className="status-badge"
                  style={{ backgroundColor: getStatusColor(request.status) }}
                >
                  {request.statusText}
                </span>
              </div>
              <div className="info-item">
                <label>{t('workerRequests.priority')}:</label>
                <span 
                  className="priority-badge"
                  style={{ backgroundColor: getPriorityColor(request.prioridad) }}
                >
                  {request.prioridad}
                </span>
              </div>
              <div className="info-item">
                <label>{t('workerRequests.category')}:</label>
                <span>{request.category}</span>
              </div>
            </div>
          </div>

          {/* Descripción */}
          <div className="request-info-section">
            <h3>{t('workerRequests.description')}</h3>
            <p className="description-text">{request.description}</p>
          </div>

          {/* Información del cliente */}
          <div className="request-info-section">
            <h3>{t('workerRequests.clientInfo')}</h3>
            <div className="info-grid">
              <div className="info-item">
                <label>{t('workerRequests.clientName')}:</label>
                <span>{request.cliente?.usuario?.nombre} {request.cliente?.usuario?.apellido1}</span>
              </div>
              <div className="info-item">
                <label>{t('workerRequests.clientPhone')}:</label>
                <span>{request.cliente?.usuario?.telefono}</span>
              </div>
              <div className="info-item">
                <label>{t('workerRequests.contactPhone')}:</label>
                <span>{request.telefono}</span>
              </div>
              <div className="info-item">
                <label>{t('workerRequests.address')}:</label>
                <span>{request.direccion}</span>
              </div>
            </div>
          </div>

          {/* Mapa */}
          <div className="request-info-section">
            <h3>{t('workerRequests.location')}</h3>
            <div className="map-container">
              {MAPTILER_API_KEY && MAPTILER_API_KEY !== 'your_maptiler_key_here' ? (
                <MapContainer
                  center={getMapCenter()}
                  zoom={13}
                  style={{ height: '300px', width: '100%' }}
                  bounds={getMapBounds()}
                  boundsOptions={{ padding: [20, 20] }}
                >
                  <TileLayer
                    url={`https://api.maptiler.com/maps/streets-v2/{z}/{x}/{y}.png?key=${MAPTILER_API_KEY}`}
                    attribution='&copy; <a href="https://www.maptiler.com/">MapTiler</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  />
                  
                  {/* Marcador del cliente */}
                  {request?.ubicacionLat && request?.ubicacionLng && (
                    <Marker 
                      position={[request.ubicacionLat, request.ubicacionLng]}
                      icon={clientIcon}
                    >
                      <Popup>
                        <div>
                          <strong style={{color: '#ff4444'}}>🏠 {t('workerRequests.clientLocation')}</strong><br />
                          <em>Donde se solicitó el servicio</em><br />
                          <br />
                          <strong>Dirección:</strong><br />
                          {request.direccion || 'Dirección no especificada'}<br />
                          <br />
                          <strong>Coordenadas:</strong><br />
                          Lat: {request.ubicacionLat.toFixed(6)}<br />
                          Lng: {request.ubicacionLng.toFixed(6)}
                        </div>
                      </Popup>
                    </Marker>
                  )}
                  
                  {/* Marcador del trabajador */}
                  {workerLocation?.lat && workerLocation?.lng && (
                    <Marker 
                      position={[workerLocation.lat, workerLocation.lng]}
                      icon={workerIcon}
                    >
                      <Popup>
                        <div>
                          <strong style={{color: '#00aa44'}}>👤 {t('workerRequests.yourLocation')}</strong><br />
                          <em>Tu ubicación actual</em><br />
                          <br />
                          <strong>Coordenadas:</strong><br />
                          Lat: {workerLocation.lat.toFixed(6)}<br />
                          Lng: {workerLocation.lng.toFixed(6)}
                        </div>
                      </Popup>
                    </Marker>
                  )}
                </MapContainer>
              ) : (
                <div className="map-fallback">
                  <p>Mapa no disponible - API key no configurada</p>
                  {request?.ubicacionLat && request?.ubicacionLng && (
                    <p>Coordenadas del cliente: {request.ubicacionLat.toFixed(6)}, {request.ubicacionLng.toFixed(6)}</p>
                  )}
                  {workerLocation && (
                    <p>Tu ubicación: {workerLocation.lat.toFixed(6)}, {workerLocation.lng.toFixed(6)}</p>
                  )}
                </div>
              )}
              
              <div className="map-legend">
                <div className="legend-item">
                  <div className="legend-marker client-marker"></div>
                  <span>{t('workerRequests.clientLocation')}</span>
                </div>
                <div className="legend-item">
                  <div className="legend-marker worker-marker"></div>
                  <span>{t('workerRequests.yourLocation')}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Archivos adjuntos */}
          {request.archivos && request.archivos.length > 0 && (
            <div className="request-info-section">
              <h3>{t('workerRequests.attachments')}</h3>
              <div className="attachments-list">
                {request.archivos.map((archivo, index) => (
                  <div key={index} className="attachment-item">
                    <span className="material-symbols-outlined">attachment</span>
                    <span>{archivo.nombre || `Archivo ${index + 1}`}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Fechas */}
          <div className="request-info-section">
            <h3>{t('workerRequests.dates')}</h3>
            <div className="info-grid">
              <div className="info-item">
                <label>{t('workerRequests.createdAt')}:</label>
                <span>{formatDate(request.createdAt)}</span>
              </div>
              <div className="info-item">
                <label>{t('workerRequests.updatedAt')}:</label>
                <span>{formatDate(request.updatedAt)}</span>
              </div>
            </div>
            
            {/* Botón de navegación GPS */}
            <NavigationButton
              lat={request?.ubicacionLat}
              lng={request?.ubicacionLng}
              address={request?.direccion}
              disabled={!request?.ubicacionLat || !request?.ubicacionLng}
            />
          </div>

          {/* Observaciones */}
          {request.observaciones && (
            <div className="request-info-section">
              <h3>{t('workerRequests.observations')}</h3>
              <p className="observations-text">{request.observaciones}</p>
            </div>
          )}
        </div>

        {showConfirmButtons && (
          <div className="confirmation-modal-footer">
            <button 
              className="cancel-button"
              onClick={onClose}
            >
              {t('common.cancel')}
            </button>
            <button 
              className="confirm-button"
              onClick={() => onConfirm(request.id)}
            >
              <span className="material-symbols-outlined">check</span>
              {t('workerRequests.acceptRequest')}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default RequestConfirmationModal;
