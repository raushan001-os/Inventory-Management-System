import React, { useState, useEffect, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import ProductFormModal from './components/ProductFormModal';
import DeleteConfirmModal from './components/DeleteConfirmModal';
import ToastContainer from './components/ToastContainer';
import DashboardView from './pages/DashboardView';
import ProductsView from './pages/ProductsView';
import {
  createProduct,
  deleteProduct,
  fetchDashboardStats,
  fetchProducts,
  updateProduct,
} from './services/productService';

const App = () => {
  const [activeView, setActiveView] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [statsLoading, setStatsLoading] = useState(true);
  const [productsLoading, setProductsLoading] = useState(true);
  const [apiError, setApiError] = useState('');

  // Search & Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [stockFilter, setStockFilter] = useState('all');

  // Modals & action states
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [deletingProduct, setDeletingProduct] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Toast notifications
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4000);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  // Debounce search input for smooth API querying
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const loadStats = useCallback(async () => {
    setStatsLoading(true);
    try {
      const data = await fetchDashboardStats();
      setStats(data);
      setApiError('');
    } catch (error) {
      setApiError(error.message);
      showToast(error.message, 'error');
    } finally {
      setStatsLoading(false);
    }
  }, [showToast]);

  const loadProducts = useCallback(async () => {
    setProductsLoading(true);
    try {
      const effectiveStock = activeView === 'low-stock' ? 'low' : stockFilter;
      const data = await fetchProducts({
        search: debouncedSearch,
        category: selectedCategory,
        stock: effectiveStock,
      });
      setProducts(data);
      setApiError('');
    } catch (error) {
      setApiError(error.message);
      showToast(error.message, 'error');
    } finally {
      setProductsLoading(false);
    }
  }, [activeView, debouncedSearch, selectedCategory, stockFilter, showToast]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const handleRefreshAll = async () => {
    await Promise.all([loadStats(), loadProducts()]);
  };

  const handleNavigate = (view) => {
    setActiveView(view);
    if (view === 'products') {
      setStockFilter('all');
    }
  };

  const handleOpenAddModal = () => {
    setEditingProduct(null);
    setFormModalOpen(true);
  };

  const handleOpenEditModal = (product) => {
    setEditingProduct(product);
    setFormModalOpen(true);
  };

  const handleCloseFormModal = () => {
    if (!isSubmitting) {
      setFormModalOpen(false);
      setEditingProduct(null);
    }
  };

  const handleFormSubmit = async (payload) => {
    setIsSubmitting(true);
    try {
      if (editingProduct) {
        const res = await updateProduct(editingProduct._id, payload);
        showToast(res.message || 'Product updated successfully', 'success');
      } else {
        const res = await createProduct(payload);
        showToast(res.message || 'Product added successfully', 'success');
      }
      setFormModalOpen(false);
      setEditingProduct(null);
      await handleRefreshAll();
    } catch (error) {
      showToast(error.message || 'Could not save product', 'error');
      throw error;
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingProduct) return;
    setIsDeleting(true);
    try {
      const res = await deleteProduct(deletingProduct._id);
      showToast(res.message || 'Product deleted successfully', 'success');
      setDeletingProduct(null);
      await handleRefreshAll();
    } catch (error) {
      showToast(error.message || 'Failed to delete product', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="app-shell">
      <Sidebar
        activeView={activeView}
        onSelectView={handleNavigate}
        onOpenAddModal={handleOpenAddModal}
        lowStockCount={stats?.lowStockCount || 0}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="app-main">
        <Navbar
          activeView={activeView}
          onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
          onOpenAddModal={handleOpenAddModal}
          onRefresh={handleRefreshAll}
          isRefreshing={statsLoading || productsLoading}
        />

        <main className="app-content">
          {apiError && (
            <div className="error-banner" role="alert">
              <div>
                <strong>Connection Issue:</strong> {apiError}
              </div>
              <button type="button" className="btn btn--ghost btn--xs" onClick={handleRefreshAll}>
                Retry
              </button>
            </div>
          )}

          {activeView === 'dashboard' ? (
            <DashboardView
              stats={stats}
              loading={statsLoading}
              onNavigate={handleNavigate}
              onEditProduct={handleOpenEditModal}
              onOpenAddModal={handleOpenAddModal}
            />
          ) : (
            <ProductsView
              products={products}
              loading={productsLoading}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              selectedCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
              stockFilter={stockFilter}
              onStockFilterChange={setStockFilter}
              lowStockThreshold={stats?.lowStockThreshold ?? 10}
              onEditProduct={handleOpenEditModal}
              onDeleteProduct={(product) => setDeletingProduct(product)}
              onOpenAddModal={handleOpenAddModal}
              isLowStockPage={activeView === 'low-stock'}
            />
          )}
        </main>
      </div>

      <ProductFormModal
        isOpen={formModalOpen}
        onClose={handleCloseFormModal}
        onSubmit={handleFormSubmit}
        initialProduct={editingProduct}
        isSubmitting={isSubmitting}
      />

      <DeleteConfirmModal
        product={deletingProduct}
        isOpen={Boolean(deletingProduct)}
        onClose={() => !isDeleting && setDeletingProduct(null)}
        onConfirm={handleConfirmDelete}
        isDeleting={isDeleting}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
};

export default App;
