import React from 'react';
import { BoxIcon, EditIcon, PlusIcon, TrashIcon } from './Icons';
import { formatCurrency, formatDate, formatNumber, getStockStatus } from '../utils/formatters';

const ProductTable = ({
  products,
  loading,
  lowStockThreshold = 10,
  onEdit,
  onDelete,
  onOpenAddModal,
  emptyTitle = 'No products found',
  emptyDescription = 'Add your first product or adjust your search and category filters.',
}) => {
  if (loading) {
    return (
      <div className="table-state">
        <div className="spinner" aria-hidden="true" />
        <p>Loading inventory products...</p>
      </div>
    );
  }

  if (!products || products.length === 0) {
    return (
      <div className="table-state">
        <div className="table-state__icon">
          <BoxIcon size={28} />
        </div>
        <h3 className="table-state__title">{emptyTitle}</h3>
        <p className="table-state__desc">{emptyDescription}</p>
        {onOpenAddModal && (
          <button type="button" className="btn btn--primary btn--sm" onClick={onOpenAddModal}>
            <PlusIcon size={16} />
            <span>Add Product</span>
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="table-responsive">
      <table className="product-table">
        <thead>
          <tr>
            <th>Product ID</th>
            <th>Product Name</th>
            <th>Category</th>
            <th>Price</th>
            <th>Quantity</th>
            <th>Supplier Name</th>
            <th>Date Added</th>
            <th className="text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => {
            const status = getStockStatus(product.quantity, lowStockThreshold);

            return (
              <tr key={product._id}>
                <td>
                  <span className="sku-badge">{product.productId}</span>
                </td>
                <td>
                  <div className="product-name-cell">
                    <span className="product-name">{product.name}</span>
                  </div>
                </td>
                <td>
                  <span className="category-badge">{product.category}</span>
                </td>
                <td className="font-medium">{formatCurrency(product.price)}</td>
                <td>
                  <div className="quantity-cell">
                    <span className="quantity-num">{formatNumber(product.quantity)}</span>
                    <span className={`status-pill status-pill--${status.variant}`}>
                      {status.label}
                    </span>
                  </div>
                </td>
                <td>{product.supplierName}</td>
                <td className="text-muted">{formatDate(product.dateAdded)}</td>
                <td>
                  <div className="table-actions">
                    <button
                      type="button"
                      className="icon-btn icon-btn--edit"
                      onClick={() => onEdit(product)}
                      title={`Edit ${product.name}`}
                      aria-label={`Edit ${product.name}`}
                    >
                      <EditIcon size={16} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn icon-btn--delete"
                      onClick={() => onDelete(product)}
                      title={`Delete ${product.name}`}
                      aria-label={`Delete ${product.name}`}
                    >
                      <TrashIcon size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default ProductTable;
