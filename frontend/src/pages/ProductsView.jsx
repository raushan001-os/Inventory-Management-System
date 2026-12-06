import React from 'react';
import ProductTable from '../components/ProductTable';
import { PlusIcon, SearchIcon } from '../components/Icons';
import { PRODUCT_CATEGORIES } from '../utils/formatters';

const ProductsView = ({
  products,
  loading,
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  stockFilter,
  onStockFilterChange,
  lowStockThreshold,
  onEditProduct,
  onDeleteProduct,
  onOpenAddModal,
  isLowStockPage = false,
}) => {
  const stockTabs = [
    { id: 'all', label: 'All Stock' },
    { id: 'in', label: 'In Stock' },
    { id: 'low', label: 'Low Stock' },
    { id: 'out', label: 'Out of Stock' },
  ];

  const handleResetFilters = () => {
    onSearchChange('');
    onCategoryChange('All');
    if (!isLowStockPage) {
      onStockFilterChange('all');
    }
  };

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    selectedCategory !== 'All' ||
    (!isLowStockPage && stockFilter !== 'all');

  return (
    <section className="panel">
      <div className="toolbar">
        <div className="toolbar__filters">
          <div className="search-box">
            <span className="search-box__icon">
              <SearchIcon size={17} />
            </span>
            <input
              type="text"
              className="search-box__input"
              placeholder="Search products by name, ID, or supplier..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              aria-label="Search products by name"
            />
            {searchQuery && (
              <button
                type="button"
                className="search-box__clear"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
              >
                ×
              </button>
            )}
          </div>

          <select
            className="filter-select"
            value={selectedCategory}
            onChange={(e) => onCategoryChange(e.target.value)}
            aria-label="Filter products by category"
          >
            <option value="All">All Categories</option>
            {PRODUCT_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          {hasActiveFilters && (
            <button type="button" className="btn btn--ghost btn--sm" onClick={handleResetFilters}>
              Reset Filters
            </button>
          )}
        </div>

        <div className="toolbar__right">
          {!isLowStockPage && (
            <div className="filter-pills" role="group" aria-label="Stock status filter">
              {stockTabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  className={`filter-pill ${stockFilter === tab.id ? 'filter-pill--active' : ''}`}
                  onClick={() => onStockFilterChange(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}

          <button type="button" className="btn btn--primary btn--sm" onClick={onOpenAddModal}>
            <PlusIcon size={16} />
            <span>Add Product</span>
          </button>
        </div>
      </div>

      <div className="results-bar">
        <p className="results-bar__count">
          Showing <strong>{products.length}</strong>{' '}
          {products.length === 1 ? 'product' : 'products'}
          {isLowStockPage ? ` with ≤ ${lowStockThreshold} units in stock` : ''}
        </p>
      </div>

      <ProductTable
        products={products}
        loading={loading}
        lowStockThreshold={lowStockThreshold}
        onEdit={onEditProduct}
        onDelete={onDeleteProduct}
        onOpenAddModal={isLowStockPage ? null : onOpenAddModal}
        emptyTitle={
          isLowStockPage ? 'No low-stock products right now' : 'No matching products found'
        }
        emptyDescription={
          isLowStockPage
            ? 'Great news — every product has more than the low-stock threshold.'
            : 'Try clearing your search or adding a new product to your inventory.'
        }
      />
    </section>
  );
};

export default ProductsView;
