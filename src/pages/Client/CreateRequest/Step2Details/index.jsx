import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './styles.css';

const MAPTILER_API_KEY = import.meta.env.VITE_MAPTILER_API_KEY || 'your_maptiler_key_here';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

function MapEvents({ onLocationSelect, selectedLocation }) {
  useMapEvents({
    click: (e) => {
      const { lat, lng } = e.latlng;
      onLocationSelect({ lat, lng });
    },
  });

  return selectedLocation ? (
    <Marker position={[selectedLocation.lat, selectedLocation.lng]}>
      <Popup>
        Ubicación seleccionada<br />
        Lat: {selectedLocation.lat.toFixed(6)}<br />
        Lng: {selectedLocation.lng.toFixed(6)}
      </Popup>
    </Marker>
  ) : null;
}

const Step2Details = ({ onNext, onBack, initialData = {} }) => {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    description: initialData.description || '',
    phone: initialData.phone || '',
    address: initialData.address || '',
    priority: initialData.priority || 'Media',
    files: initialData.files || [],
    location: initialData.location || null
  });

  const [currentLocation, setCurrentLocation] = useState(null);
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [locationError, setLocationError] = useState(null);
  const [isGeocoding, setIsGeocoding] = useState(false);
  const mapRef = useRef(null);

  const getAddressFromCoordinatesNominatim = async (lat, lng) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&addressdetails=1`
      );
      if (!response.ok) throw new Error(t('createRequest.errorGettingAddress'));
      const data = await response.json();
      return data.display_name || null;
    } catch (error) {
      console.error('Error en geocodificación Nominatim:', error);
      return null;
    }
  };

  const getAddressFromCoordinates = async (lat, lng) => {
    try {
      setIsGeocoding(true);
      const response = await fetch(
        `https://api.maptiler.com/geocoding/${lng},${lat}.json?key=${MAPTILER_API_KEY}`
      );
      if (!response.ok) throw new Error(`${t('createRequest.errorGettingAddress')}: ${response.status}`);
      const data = await response.json();
      if (data.features && data.features.length > 0) {
        const feature = data.features[0];
        let address = feature.properties.label || feature.properties.address || feature.properties.name;
        if (!address || address.length < 10) {
          const nominatimAddress = await getAddressFromCoordinatesNominatim(lat, lng);
          if (nominatimAddress) address = nominatimAddress;
        }
        return address;
      }
      return null;
    } catch (error) {
      console.error('Error en geocodificación inversa:', error);
      return null;
    } finally {
      setIsGeocoding(false);
    }
  };

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      setLocationError(t('createRequest.locationNotSupported'));
      return;
    }
    setIsGettingLocation(true);
    setLocationError(null);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        const location = { lat: latitude, lng: longitude };
        setCurrentLocation(location);
        setFormData(prev => ({ ...prev, location }));
        const address = await getAddressFromCoordinates(latitude, longitude);
        if (address) setFormData(prev => ({ ...prev, address }));
        setIsGettingLocation(false);
      },
      (error) => {
        let errorMessage = t('createRequest.locationError');
        switch (error.code) {
          case error.PERMISSION_DENIED: errorMessage = t('createRequest.locationPermissionDenied'); break;
          case error.POSITION_UNAVAILABLE: errorMessage = t('createRequest.locationUnavailable'); break;
          case error.TIMEOUT: errorMessage = t('createRequest.locationTimeout'); break;
        }
        setLocationError(errorMessage);
        setIsGettingLocation(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  const handleLocationSelect = async (location) => {
    setCurrentLocation(location);
    setFormData(prev => ({ ...prev, location }));
    const address = await getAddressFromCoordinates(location.lat, location.lng);
    if (address) setFormData(prev => ({ ...prev, address }));
  };

  useEffect(() => {
    if (currentLocation && mapRef.current) {
      mapRef.current.setView([currentLocation.lat, currentLocation.lng], 15);
    }
  }, [currentLocation]);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleFileUpload = (event) => {
    const files = Array.from(event.target.files);
    setFormData(prev => ({ ...prev, files: [...prev.files, ...files] }));
  };

  const removeFile = (index) => {
    setFormData(prev => ({ ...prev, files: prev.files.filter((_, i) => i !== index) }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onNext(formData);
  };

  return (
    <div className="step2-container">
      <div className="step-header">
        <h2 className="step-title">{t('createRequest.step2Title') || 'Detalles de la Solicitud'}</h2>
        <p className="step-description">Proporciona información detallada sobre tu solicitud</p>
      </div>

      <form onSubmit={handleSubmit} className="step2-form">
        <div className="form-sections">
          {/* Sección 1: Información Básica */}
          <div className="form-section">
            <div className="section-header">
              <span className="material-symbols-outlined section-icon">description</span>
              <h3 className="section-title">Información Básica</h3>
            </div>
            
            <div className="form-group">
              <label className="form-label">
                <span className="label-text">{t('createRequest.description')}</span>
                <span className="label-required">*</span>
              </label>
              <textarea
                className="form-textarea"
                placeholder={t('createRequest.descriptionPlaceholder')}
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                required
                rows={5}
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">
                  <span className="label-text">{t('createRequest.contactNumber')}</span>
                  <span className="label-required">*</span>
                </label>
                <input
                  className="form-input"
                  placeholder={t('createRequest.contactNumberPlaceholder')}
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  <span className="label-text">{t('createRequest.priority')}</span>
                </label>
                <div className="priority-selector">
                  {['Baja', 'Media', 'Alta'].map((priority) => (
                    <label
                      key={priority}
                      className={`priority-option ${formData.priority === priority ? 'selected' : ''}`}
                    >
                      <input
                        type="radio"
                        name="priority"
                        value={priority}
                        checked={formData.priority === priority}
                        onChange={(e) => handleInputChange('priority', e.target.value)}
                      />
                      <span className="priority-text">
                        {priority === 'Baja' ? t('createRequest.priorityLow') :
                         priority === 'Media' ? t('createRequest.priorityMedium') :
                         t('createRequest.priorityHigh')}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Sección 2: Ubicación */}
          <div className="form-section">
            <div className="section-header">
              <span className="material-symbols-outlined section-icon">place</span>
              <h3 className="section-title">Ubicación</h3>
            </div>

            <div className="form-group">
              <label className="form-label">
                <span className="label-text">{t('createRequest.address')}</span>
                <span className="label-required">*</span>
              </label>
              <input
                className="form-input"
                placeholder={t('createRequest.addressPlaceholder')}
                type="text"
                value={formData.address}
                onChange={(e) => handleInputChange('address', e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                <span className="label-text">{t('createRequest.location')}</span>
              </label>
              <button
                type="button"
                className="location-btn"
                onClick={getCurrentLocation}
                disabled={isGettingLocation || isGeocoding}
              >
                <span className="material-symbols-outlined">
                  {isGettingLocation ? 'refresh' : isGeocoding ? 'search' : 'my_location'}
                </span>
                <span>
                  {isGettingLocation ? t('createRequest.gettingLocation') :
                   isGeocoding ? t('createRequest.gettingAddress') :
                   t('createRequest.useCurrentLocation')}
                </span>
              </button>
              {locationError && (
                <div className="location-error">
                  <span className="material-symbols-outlined">error</span>
                  <span>{locationError}</span>
                </div>
              )}
            </div>

            <div className="map-container">
              <MapContainer
                center={[2.4448, -76.6147]}
                zoom={13}
                style={{ height: '300px', width: '100%', borderRadius: '0.75rem' }}
                ref={mapRef}
              >
                <TileLayer
                  url={`https://api.maptiler.com/maps/streets-v2/{z}/{x}/{y}.png?key=${MAPTILER_API_KEY}`}
                  attribution='&copy; <a href="https://www.maptiler.com/">MapTiler</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                />
                <MapEvents onLocationSelect={handleLocationSelect} selectedLocation={currentLocation} />
              </MapContainer>
              {currentLocation && (
                <div className="location-info">
                  <span className="material-symbols-outlined">place</span>
                  <span>{currentLocation.lat.toFixed(6)}, {currentLocation.lng.toFixed(6)}</span>
                </div>
              )}
            </div>
          </div>

          {/* Sección 3: Archivos */}
          <div className="form-section">
            <div className="section-header">
              <span className="material-symbols-outlined section-icon">attach_file</span>
              <h3 className="section-title">Archivos Adjuntos</h3>
            </div>

            <div className="file-upload-area">
              <input
                type="file"
                id="file-upload"
                className="file-input"
                multiple
                onChange={handleFileUpload}
              />
              <label htmlFor="file-upload" className="file-upload-label">
                <span className="material-symbols-outlined upload-icon">cloud_upload</span>
                <div className="upload-text-content">
                  <p className="upload-text">{t('createRequest.dragFilesText')}</p>
                  <p className="upload-hint">{t('createRequest.selectFileText')}</p>
                </div>
              </label>
            </div>

            {formData.files.length > 0 && (
              <div className="attached-files">
                <p className="files-title">{t('createRequest.attachedFiles')} ({formData.files.length})</p>
                <div className="files-list">
                  {formData.files.map((file, index) => (
                    <div key={index} className="file-item">
                      <span className="material-symbols-outlined file-icon">
                        {file.type.startsWith('image/') ? 'image' :
                         file.type.startsWith('video/') ? 'videocam' :
                         file.type.includes('pdf') ? 'picture_as_pdf' : 'description'}
                      </span>
                      <div className="file-info">
                        <span className="file-name">{file.name}</span>
                        <span className="file-size">{(file.size / 1024 / 1024).toFixed(2)} MB</span>
                      </div>
                      <button
                        type="button"
                        className="remove-file-btn"
                        onClick={() => removeFile(index)}
                      >
                        <span className="material-symbols-outlined">close</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="step-actions">
          <button type="button" className="btn-secondary" onClick={onBack}>
            <span className="material-symbols-outlined">arrow_back</span>
            <span>{t('createRequest.back')}</span>
          </button>
          <button type="submit" className="btn-primary">
            <span>{t('createRequest.next')}</span>
            <span className="material-symbols-outlined">arrow_forward</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default Step2Details;
