import React from 'react';
import { useTranslation } from 'react-i18next';

const NavigationButton = ({ 
  lat, 
  lng, 
  address = '', 
  disabled = false,
  className = '',
  style = {}
}) => {
  const { t } = useTranslation();
  const handleNavigateToAddress = () => {
    if (!lat || !lng) {
      alert(t('gpsNavigation.locationNotAvailable'));
      return;
    }

    // Crear URLs para diferentes aplicaciones de GPS
    const urls = {
      google: `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&travelmode=driving`,
      apple: `http://maps.apple.com/?daddr=${lat},${lng}&dirflg=d`,
      waze: `https://waze.com/ul?ll=${lat},${lng}&navigate=yes`,
      osm: `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=-1;-1;${lat};${lng}`
    };

    // Crear modal de selección
    const modal = document.createElement('div');
    modal.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0,0,0,0.5);
      display: flex;
      justify-content: center;
      align-items: center;
      z-index: 10000;
    `;

    const modalContent = document.createElement('div');
    modalContent.style.cssText = `
      background: white;
      padding: 20px;
      border-radius: 12px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.3);
      max-width: 400px;
      width: 90%;
    `;

    modalContent.innerHTML = `
      <h3 style="margin: 0 0 15px 0; color: #333;">${t('gpsNavigation.selectApp')}</h3>
      <p style="margin: 0 0 20px 0; color: #666; font-size: 14px;">
        ${address ? `${t('gpsNavigation.address')}: ${address}` : t('gpsNavigation.destinationLocation')}
      </p>
      <div style="display: flex; flex-direction: column; gap: 10px;">
        <button onclick="window.open('${urls.google}', '_blank'); this.closest('.modal').remove();" 
                style="padding: 12px; border: none; background: #4285f4; color: white; border-radius: 8px; cursor: pointer; display: flex; align-items: center; gap: 10px;">
          <span style="font-size: 20px;">🗺️</span> ${t('gpsNavigation.googleMaps')}
        </button>
        <button onclick="window.open('${urls.apple}', '_blank'); this.closest('.modal').remove();" 
                style="padding: 12px; border: none; background: #000; color: white; border-radius: 8px; cursor: pointer; display: flex; align-items: center; gap: 10px;">
          <span style="font-size: 20px;">🍎</span> ${t('gpsNavigation.appleMaps')}
        </button>
        <button onclick="window.open('${urls.waze}', '_blank'); this.closest('.modal').remove();" 
                style="padding: 12px; border: none; background: #33ccff; color: white; border-radius: 8px; cursor: pointer; display: flex; align-items: center; gap: 10px;">
          <span style="font-size: 20px;">🚗</span> ${t('gpsNavigation.waze')}
        </button>
        <button onclick="window.open('${urls.osm}', '_blank'); this.closest('.modal').remove();" 
                style="padding: 12px; border: none; background: #7b68ee; color: white; border-radius: 8px; cursor: pointer; display: flex; align-items: center; gap: 10px;">
          <span style="font-size: 20px;">🌍</span> ${t('gpsNavigation.openStreetMap')}
        </button>
        <button onclick="this.closest('.modal').remove();" 
                style="padding: 12px; border: 1px solid #ddd; background: white; color: #666; border-radius: 8px; cursor: pointer; margin-top: 10px;">
          ${t('common.cancel')}
        </button>
      </div>
    `;

    modal.className = 'modal';
    modal.appendChild(modalContent);
    document.body.appendChild(modal);

    // Cerrar modal al hacer clic fuera
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.remove();
      }
    });
  };

  return (
    <div className={`navigation-button-container ${className}`} style={style}>
      <button 
        className="navigation-button"
        onClick={handleNavigateToAddress}
        disabled={disabled}
      >
        <span className="material-symbols-outlined">navigation</span>
        <span>{t('gpsNavigation.goToAddress')}</span>
      </button>
      {disabled && (
        <p style={{color: '#666', fontSize: '12px', marginTop: '8px', textAlign: 'center'}}>
          {t('gpsNavigation.locationNotAvailable')}
        </p>
      )}
    </div>
  );
};

export default NavigationButton;
