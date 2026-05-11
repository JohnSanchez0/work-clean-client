import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import apiService from '../../../../services/api';
import './styles.css';

const Step1Category = ({ onNext, onBack, initialData = {} }) => {
  const { t } = useTranslation();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(initialData.category?.id || '');
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    cargarCategorias();
  }, []);

  const cargarCategorias = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await apiService.obtenerCategoriasPublicas();
      if (response.success) {
        setCategories(response.data);
      } else {
        setError(t('createRequest.errorLoadingCategories'));
      }
    } catch (error) {
      console.error('Error al cargar categorías:', error);
      setError(t('createRequest.errorLoadingCategories'));
    } finally {
      setLoading(false);
    }
  };

  const handleCategorySelect = (categoryId) => {
    setSelectedCategory(categoryId);
  };

  const handleNext = () => {
    if (selectedCategory) {
      const categoryData = categories.find(cat => cat.id === selectedCategory);
      if (categoryData) {
        onNext(categoryData);
      }
    }
  };

  const filteredCategories = categories.filter(category =>
    category.nombre.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="step1-container">
      <div className="step-header">
        <h2 className="step-title">{t('createRequest.step1Title')}</h2>
        <p className="step-description">{t('createRequest.step1Subtitle')}</p>
      </div>

      {error && (
        <div className="alert alert-error">
          <span className="material-symbols-outlined">error</span>
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="loading-state">
          <span className="material-symbols-outlined spin">sync</span>
          <p>{t('createRequest.loadingCategories')}</p>
        </div>
      ) : (
        <>
          <div className="search-section">
            <div className="search-container">
              <div className="search-box">
                <input
                  type="text"
                  className="search-input"
                  placeholder={t('createRequest.searchPlaceholder') || 'Buscar categoría...'}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                {searchTerm && (
                  <button
                    type="button"
                    className="clear-search-button"
                    onClick={() => setSearchTerm('')}
                    aria-label="Limpiar búsqueda"
                  >
                    <span className="material-symbols-outlined">close</span>
                  </button>
                )}
              </div>
              {searchTerm && (
                <div className="search-results-info">
                  <span className="results-count">
                    {filteredCategories.length} {filteredCategories.length === 1 ? 'categoría encontrada' : 'categorías encontradas'}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="categories-section">
            {filteredCategories.length === 0 ? (
              <div className="empty-state">
                <span className="material-symbols-outlined empty-icon">category</span>
                <h3>{t('createRequest.noCategoriesFound')}</h3>
                <p>{searchTerm ? t('createRequest.tryDifferentSearch') : t('createRequest.noCategoriesAvailable')}</p>
              </div>
            ) : (
              <div className="categories-grid">
                {filteredCategories.map((category) => (
                  <button
                    key={category.id}
                    type="button"
                    className={`category-card ${selectedCategory === category.id ? 'selected' : ''}`}
                    onClick={() => handleCategorySelect(category.id)}
                  >
                    <div className="category-icon-wrapper">
                      <span className="material-symbols-outlined category-icon">{category.icono}</span>
                    </div>
                    <h3 className="category-name">{category.nombre}</h3>
                    {selectedCategory === category.id && (
                      <div className="selected-indicator">
                        <span className="material-symbols-outlined">check_circle</span>
                      </div>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      <div className="step-actions">
        <button type="button" className="btn-secondary" onClick={onBack}>
          <span className="material-symbols-outlined">arrow_back</span>
          <span>{t('createRequest.back')}</span>
        </button>
        <button 
          type="button"
          className="btn-primary" 
          onClick={handleNext}
          disabled={!selectedCategory}
        >
          <span>{t('createRequest.next')}</span>
          <span className="material-symbols-outlined">arrow_forward</span>
        </button>
      </div>
    </div>
  );
};

export default Step1Category;
