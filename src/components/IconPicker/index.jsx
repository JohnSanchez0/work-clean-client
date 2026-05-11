import React from 'react';
import './styles.css';

const IconPicker = ({ 
  isOpen, 
  onClose, 
  selectedIcon, 
  onIconSelect, 
  title = "Seleccionar Icono" 
}) => {
  // Lista completa de iconos disponibles de Material Symbols
  const availableIcons = [
    // Servicios y soporte
    'headset_mic', 'contact_support', 'support_agent', 'help', 'info',
    'receipt_long', 'receipt', 'payment', 'credit_card', 'account_balance',
    
    // Construcción y reparación
    'build', 'handyman', 'construction', 'engineering', 'architecture',
    'plumbing', 'electrical_services', 'carpenter', 'home_repair_service',
    'cleaning_services','pest_control',
    
    // Tecnología y diseño
    'computer', 'laptop', 'phone_android', 'tablet', 'router',
    'design_services', 'palette', 'brush', 'draw', 'edit',
    
    // Negocios y educación
    'business', 'work', 'school', 'psychology', 'science',
    'account_balance', 'store', 'shopping_cart', 'inventory',
    
    // Categorías generales
    'category', 'folder', 'label', 'tag', 'bookmark',
    'assignment', 'task', 'checklist', 'schedule', 'event',
    
    // Servicios de transporte
    'local_shipping', 'delivery_dining', 'two_wheeler', 'directions_car',
    'flight', 'train', 'directions_bus', 'pedal_bike',
    
    // Salud y bienestar
    'health_and_safety', 'medical_services', 'fitness_center', 'spa',
    'child_care', 'elderly', 'accessibility', 'wheelchair_pickup',
    
    // Entretenimiento y eventos
    'celebration', 'cake', 'music_note', 'movie', 'sports',
    'theater_comedy', 'mic', 'camera_alt', 'videocam',
    
    // Hogar y jardín
    'home', 'apartment', 'villa', 'cabin', 'house', 'park', 'nature', 'eco', 'recycling',
    
    // Comida y restaurantes
    'restaurant', 'local_dining', 'fastfood', 'coffee', 'cake',
    'wine_bar', 'local_pizza', 'icecream', 'bakery_dining',
    
    // Otros servicios
    'pets', 'child_friendly', 'security', 'lock', 'shield',
    'favorite', 'star', 'thumb_up', 'recommend', 'verified'
  ];

  if (!isOpen) return null;

  const handleIconClick = (icon) => {
    onIconSelect(icon);
    onClose();
  };

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div className="icon-picker-overlay" onClick={handleOverlayClick}>
      <div className="icon-picker-modal" onClick={(e) => e.stopPropagation()}>
        <div className="icon-picker-header">
          <h3>{title}</h3>
          <button 
            className="icon-picker-close-btn"
            onClick={onClose}
            type="button"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
        <div className="icon-picker-content">
          <div className="icon-picker-grid">
            {availableIcons.map(icon => (
              <button
                key={icon}
                type="button"
                className={`icon-picker-option ${selectedIcon === icon ? 'selected' : ''}`}
                onClick={() => handleIconClick(icon)}
                title={icon}
              >
                <span className="material-symbols-outlined">{icon}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default IconPicker;
