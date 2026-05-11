import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import AdminSidebar from '../../../components/AdminSidebar';
import IconPicker from '../../../components/IconPicker';
import { useAuth } from '../../../hooks/useAuth';
import apiService from '../../../services/api';
import './styles.css';

const Categories = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();
  const { user } = useAuth();
  
  // Detectar si es superadministrador basado en la ruta
  const isSuperAdmin = location.pathname.startsWith('/superadmin');
  const [categories, setCategories] = useState([]);
  const [newCategory, setNewCategory] = useState('');
  const [newIcon, setNewIcon] = useState('category');
  const [editingCategory, setEditingCategory] = useState(null);
  const [editName, setEditName] = useState('');
  const [editIcon, setEditIcon] = useState('');
  const [showIconPicker, setShowIconPicker] = useState(false);
  const [showEditIconPicker, setShowEditIconPicker] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Cargar categorías al montar el componente
  useEffect(() => {
    cargarCategorias();
  }, []);

  const cargarCategorias = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await apiService.obtenerCategorias();
      if (response.success) {
        setCategories(response.data);
      }
    } catch (error) {
      console.error('Error al cargar categorías:', error);
      setError('Error al cargar las categorías');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    if (!newCategory.trim()) return;

    try {
      setLoading(true);
      setError('');
      setSuccess('');
      
      const response = await apiService.crearCategoria({
        nombre: newCategory.trim(),
        icono: newIcon
      });

      if (response.success) {
        setCategories([...categories, response.data]);
        setNewCategory('');
        setNewIcon('category');
        setSuccess('Categoría creada exitosamente');
        setTimeout(() => setSuccess(''), 3000);
      }
    } catch (error) {
      console.error('Error al crear categoría:', error);
      setError(error.message || 'Error al crear la categoría');
      setTimeout(() => setError(''), 5000);
    } finally {
      setLoading(false);
    }
  };

  const handleEditCategory = (category) => {
    setEditingCategory(category.id);
    setEditName(category.nombre);
    setEditIcon(category.icono);
  };

  const handleSaveEdit = async (id) => {
    if (!editName.trim()) return;

    try {
      setLoading(true);
      setError('');
      setSuccess('');
      
      const response = await apiService.actualizarCategoria(id, {
        nombre: editName.trim(),
        icono: editIcon
      });

      if (response.success) {
        setCategories(categories.map(cat => 
          cat.id === id ? response.data : cat
        ));
        setEditingCategory(null);
        setEditName('');
        setEditIcon('');
        setSuccess('Categoría actualizada exitosamente');
        setTimeout(() => setSuccess(''), 3000);
      }
    } catch (error) {
      console.error('Error al actualizar categoría:', error);
      setError(error.message || 'Error al actualizar la categoría');
      setTimeout(() => setError(''), 5000);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCategory = async (id) => {
    if (!window.confirm(t('admin.confirmDeleteCategory') || '¿Estás seguro de que deseas eliminar esta categoría?')) return;

    try {
      setLoading(true);
      setError('');
      setSuccess('');
      
      const response = await apiService.eliminarCategoria(id);

      if (response.success) {
        setCategories(categories.filter(cat => cat.id !== id));
        setSuccess('Categoría eliminada exitosamente');
        setTimeout(() => setSuccess(''), 3000);
      }
    } catch (error) {
      console.error('Error al eliminar categoría:', error);
      setError(error.message || 'Error al eliminar la categoría');
      setTimeout(() => setError(''), 5000);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelEdit = () => {
    setEditingCategory(null);
    setEditName('');
    setEditIcon('');
  };

  return (
    <div className="admin-layout">
      <AdminSidebar />

      <main className="admin-main-content">
        <div className="categories-page">
          {/* Header */}
          <div className="categories-header">
            <div className="header-title-section">
              <h1 className="page-title">
                <span className="material-symbols-outlined title-icon">category</span>
                {t('admin.categories')}
              </h1>
              <p className="page-subtitle">Gestiona las categorías de servicios disponibles</p>
            </div>
          </div>

          {/* Alertas */}
          {error && (
            <div className="alert alert-error">
              <span className="material-symbols-outlined">error</span>
              <span>{error}</span>
            </div>
          )}
          
          {success && (
            <div className="alert alert-success">
              <span className="material-symbols-outlined">check_circle</span>
              <span>{success}</span>
            </div>
          )}

          {/* Contenido principal */}
          <div className="categories-content">
            {/* Sección de creación */}
            <div className="create-section">
              <div className="section-card">
                <div className="card-header">
                  <h2 className="card-title">
                    <span className="material-symbols-outlined">add_circle</span>
                    {t('admin.createNewCategory')}
                  </h2>
                </div>
                <form onSubmit={handleCreateCategory} className="create-form">
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="category_name" className="form-label">
                        {t('admin.categoryName')}
                      </label>
                      <input
                        type="text"
                        id="category_name"
                        value={newCategory}
                        onChange={(e) => setNewCategory(e.target.value)}
                        placeholder={t('admin.categoryNamePlaceholder') || 'Ej: Plomería, Electricidad...'}
                        className="form-input"
                        required
                        disabled={loading}
                      />
                    </div>
                    
                    <div className="form-group">
                      <label className="form-label">
                        {t('admin.categoryIcon')}
                      </label>
                      <button
                        type="button"
                        className="icon-selector-btn"
                        onClick={() => setShowIconPicker(true)}
                        disabled={loading}
                      >
                        <span className="material-symbols-outlined">{newIcon}</span>
                        <span className="icon-label">Seleccionar icono</span>
                      </button>
                    </div>
                  </div>
                  
                  <button 
                    type="submit" 
                    className="btn btn-primary btn-create" 
                    disabled={loading || !newCategory.trim()}
                  >
                    {loading ? (
                      <>
                        <span className="material-symbols-outlined spin">sync</span>
                        <span>Creando...</span>
                      </>
                    ) : (
                      <>
                        <span className="material-symbols-outlined">add</span>
                        <span>{t('admin.createCategory')}</span>
                      </>
                    )}
                  </button>
                </form>
              </div>
            </div>

            {/* Lista de categorías */}
            <div className="list-section">
              <div className="section-card">
                <div className="card-header">
                  <h2 className="card-title">
                    <span className="material-symbols-outlined">list</span>
                    {t('admin.categoriesList')}
                  </h2>
                </div>

                {loading && categories.length === 0 ? (
                  <div className="loading-state">
                    <span className="material-symbols-outlined spin">sync</span>
                    <p>Cargando categorías...</p>
                  </div>
                ) : categories.length === 0 ? (
                  <div className="empty-state">
                    <span className="material-symbols-outlined">inbox</span>
                    <h3>{t('admin.noCategoriesCreated')}</h3>
                    <p>{t('admin.createFirstCategory')}</p>
                  </div>
                ) : (
                  <div className="categories-grid-list">
                    {categories.map((category) => (
                      <div key={category.id} className="category-card">
                        {editingCategory === category.id ? (
                          <div className="category-edit-mode">
                            <div className="edit-icon-section">
                              <button
                                type="button"
                                className="icon-preview-btn"
                                onClick={() => setShowEditIconPicker(true)}
                                disabled={loading}
                              >
                                <span className="material-symbols-outlined">{editIcon}</span>
                              </button>
                            </div>
                            <div className="edit-form-section">
                              <input
                                type="text"
                                value={editName}
                                onChange={(e) => setEditName(e.target.value)}
                                className="edit-input"
                                autoFocus
                                disabled={loading}
                              />
                              <div className="edit-actions">
                                <button
                                  onClick={() => handleSaveEdit(category.id)}
                                  className="btn-icon btn-save"
                                  title={t('admin.save')}
                                  disabled={loading || !editName.trim()}
                                >
                                  <span className="material-symbols-outlined">check</span>
                                </button>
                                <button
                                  onClick={handleCancelEdit}
                                  className="btn-icon btn-cancel"
                                  title={t('admin.cancel')}
                                  disabled={loading}
                                >
                                  <span className="material-symbols-outlined">close</span>
                                </button>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <>
                            <div className="category-icon-wrapper">
                              <span className="material-symbols-outlined category-icon">{category.icono}</span>
                            </div>
                            <div className="category-info">
                              <h3 className="category-name">{category.nombre}</h3>
                              <span className="category-badge">Activa</span>
                            </div>
                            <div className="category-actions">
                              <button
                                onClick={() => handleEditCategory(category)}
                                className="btn-icon btn-edit"
                                title={t('admin.edit')}
                                disabled={loading}
                              >
                                <span className="material-symbols-outlined">edit</span>
                              </button>
                              <button
                                onClick={() => handleDeleteCategory(category.id)}
                                className="btn-icon btn-delete"
                                title={t('admin.delete')}
                                disabled={loading}
                              >
                                <span className="material-symbols-outlined">delete</span>
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Modal para seleccionar icono en creación */}
      <IconPicker
        isOpen={showIconPicker}
        onClose={() => setShowIconPicker(false)}
        selectedIcon={newIcon}
        onIconSelect={setNewIcon}
        title={t('admin.selectIconForNewCategory')}
      />

      {/* Modal para seleccionar icono en edición */}
      <IconPicker
        isOpen={showEditIconPicker}
        onClose={() => setShowEditIconPicker(false)}
        selectedIcon={editIcon}
        onIconSelect={setEditIcon}
        title={t('admin.selectIconForEditCategory')}
      />
    </div>
  );
};

export default Categories;
