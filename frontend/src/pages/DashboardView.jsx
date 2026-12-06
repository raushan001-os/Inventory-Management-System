import React from 'react';
import StatCards from '../components/StatCards';
import { AlertTriangleIcon, BoxIcon, EditIcon, PlusIcon } from '../components/Icons';
import { formatCurrency, formatDate, formatNumber, getStockStatus } from '../utils/formatters';

const DashboardView = ({
  stats,
  loading,
  onNavigate,
  onEditProduct,
  onOpenAddModal,
}) => {
  if (loading && !stats) {
    return (
      <div className="panel table-state">
        <div className="spinner" aria-hidden="true" />
        <p>Loading dashboard overview...</p>
      </div>
    );
  }

  const {
    lowStockProducts = [],
    recentlyAddedProducts = [],
    categoryBreakdown = [],
    lowStockThreshold = 10,
    totalInventoryValue = 0,
  } = stats || {};

  return (
    <div className="dashboard-view">
      <StatCards
        stats={stats}
        onViewLowStock={() => onNavigate('low-stock')}
        onViewProducts={() => onNavigate('products')}
      />

      <div className="dashboard-grid">
        {/* Low-Stock Products Card */}
        <section className="panel">
          <div className="panel__header">
            <div>
              <h2 className="panel__title">Low-Stock Products</h2>
              <p className="panel__subtitle">
                Items with quantity of {lowStockThreshold} units or fewer
              </p>
            </div>
            <button
              type="button"
              className="btn btn--ghost btn--xs"
              onClick={() => onNavigate('low-stock')}
            >
              View All
            </button>
          </div>

          {lowStockProducts.length === 0 ? (
            <div className="empty-inline">
              <span className="empty-inline__badge empty-inline__badge--ok">Healthy</span>
              <p>All products currently have healthy stock levels.</p>
            </div>
          ) : (
            <ul className="compact-list">
              {lowStockProducts.slice(0, 5).map((item) => {
                const status = getStockStatus(item.quantity, lowStockThreshold);
                return (
                  <li key={item._id} className="compact-list__item">
                    <div className="compact-list__main">
                      <div className="compact-list__icon compact-list__icon--warning">
                        <AlertTriangleIcon size={17} />
                      </div>
                      <div>
                        <p className="compact-list__title">{item.name}</p>
                        <p className="compact-list__meta">
                          <span>{item.productId}</span> · <span>{item.category}</span> ·{' '}
                          <span>{item.supplierName}</span>
                        </p>
                      </div>
                    </div>

                    <div className="compact-list__right">
                      <span className={`status-pill status-pill--${status.variant}`}>
                        {item.quantity === 0 ? 'Out of stock' : `${item.quantity} left`}
                      </span>
                      <button
                        type="button"
                        className="icon-btn icon-btn--edit"
                        onClick={() => onEditProduct(item)}
                        title={`Update stock for ${item.name}`}
                        aria-label={`Update stock for ${item.name}`}
                      >
                        <EditIcon size={15} />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Recently Added Products Card */}
        <section className="panel">
          <div className="panel__header">
            <div>
              <h2 className="panel__title">Recently Added Products</h2>
              <p className="panel__subtitle">Latest items added to your catalog</p>
            </div>
            <button
              type="button"
              className="btn btn--ghost btn--xs"
              onClick={() => onNavigate('products')}
            >
              Browse Catalog
            </button>
          </div>

          {recentlyAddedProducts.length === 0 ? (
            <div className="empty-inline">
              <p>No products in inventory yet.</p>
              <button type="button" className="btn btn--primary btn--xs" onClick={onOpenAddModal}>
                <PlusIcon size={15} />
                <span>Add First Product</span>
              </button>
            </div>
          ) : (
            <ul className="compact-list">
              {recentlyAddedProducts.map((item) => (
                <li key={item._id} className="compact-list__item">
                  <div className="compact-list__main">
                    <div className="compact-list__icon compact-list__icon--blue">
                      <BoxIcon size={17} />
                    </div>
                    <div>
                      <p className="compact-list__title">{item.name}</p>
                      <p className="compact-list__meta">
                        <span>{item.productId}</span> · <span>{item.category}</span> ·{' '}
                        <span>Added {formatDate(item.dateAdded)}</span>
                      </p>
                    </div>
                  </div>

                  <div className="compact-list__right">
                    <div className="compact-list__metrics">
                      <span className="compact-list__price">{formatCurrency(item.price)}</span>
                      <span className="compact-list__qty">{formatNumber(item.quantity)} units</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Category Inventory Breakdown */}
      <section className="panel">
        <div className="panel__header">
          <div>
            <h2 className="panel__title">Inventory Value by Category</h2>
            <p className="panel__subtitle">Stock distribution across active product categories</p>
          </div>
          <span className="category-badge">Total: {formatCurrency(totalInventoryValue)}</span>
        </div>

        {categoryBreakdown.length === 0 ? (
          <div className="empty-inline">
            <p>Add products to view category-level inventory distribution.</p>
          </div>
        ) : (
          <div className="category-grid">
            {categoryBreakdown.map((entry) => {
              const sharePercent =
                totalInventoryValue > 0
                  ? Math.round((entry.value / totalInventoryValue) * 100)
                  : 0;

              return (
                <div key={entry.category} className="category-card">
                  <div className="category-card__top">
                    <span className="category-card__name">{entry.category}</span>
                    <span className="category-card__share">{sharePercent}%</span>
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{ width: `${Math.max(sharePercent, 4)}%` }}
                    />
                  </div>
                  <div className="category-card__meta">
                    <span>{entry.count} {entry.count === 1 ? 'product' : 'products'}</span>
                    <span>{formatNumber(entry.quantity)} units</span>
                    <strong>{formatCurrency(entry.value)}</strong>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

export default DashboardView;
