import React, { useState, useEffect } from 'react';
import { CloseIcon } from './Icons';
import {
  PRODUCT_CATEGORIES,
  formatDateForInput,
  generateSuggestedProductId,
} from '../utils/formatters';

const buildInitialState = (product) => {
  if (product) {
    return {
      name: product.name || '',
      productId: product.productId || '',
      category: product.category || PRODUCT_CATEGORIES[0],
      price: product.price !== undefined ? String(product.price) : '',
      quantity: product.quantity !== undefined ? String(product.quantity) : '',
      supplierName: product.supplierName || '',
      dateAdded: formatDateForInput(product.dateAdded),
    };
  }

  return {
    name: '',
    productId: generateSuggestedProductId(),
    category: PRODUCT_CATEGORIES[0],
    price: '',
    quantity: '',
    supplierName: '',
    dateAdded: formatDateForInput(new Date()),
  };
};

const ProductFormModal = ({ isOpen, onClose, onSubmit, initialProduct = null, isSubmitting }) => {
  const isEditMode = Boolean(initialProduct);
  const [formData, setFormData] = useState(() => buildInitialState(initialProduct));
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isOpen) {
      setFormData(buildInitialState(initialProduct));
      setErrors({});
    }
  }, [isOpen, initialProduct]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleEsc = (e) => {
      if (e.key === 'Escape' && !isSubmitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) return null;

  const validateForm = () => {
    const nextErrors = {};

    if (!formData.name.trim() || formData.name.trim().length < 2) {
      nextErrors.name = 'Product name must be at least 2 characters';
    }
    if (!formData.productId.trim() || formData.productId.trim().length < 2) {
      nextErrors.productId = 'Product ID is required (min 2 characters)';
    } else if (!/^[A-Za-z0-9_-]+$/.test(formData.productId.trim())) {
      nextErrors.productId = 'Use only letters, numbers, hyphens, or underscores';
    }
    if (!PRODUCT_CATEGORIES.includes(formData.category)) {
      nextErrors.category = 'Please choose a valid category';
    }

    const parsedPrice = Number(formData.price);
    if (formData.price === '' || Number.isNaN(parsedPrice) || parsedPrice <= 0) {
      nextErrors.price = 'Price must be greater than 0';
    }

    const parsedQuantity = Number(formData.quantity);
    if (
      formData.quantity === '' ||
      Number.isNaN(parsedQuantity) ||
      parsedQuantity < 0 ||
      !Number.isInteger(parsedQuantity)
    ) {
      nextErrors.quantity = 'Quantity must be a whole number (0 or more)';
    }

    if (!formData.supplierName.trim() || formData.supplierName.trim().length < 2) {
      nextErrors.supplierName = 'Supplier name must be at least 2 characters';
    }

    if (!formData.dateAdded) {
      nextErrors.dateAdded = 'Date added is required';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const payload = {
      name: formData.name.trim(),
      productId: formData.productId.trim().toUpperCase(),
      category: formData.category,
      price: Number(formData.price),
      quantity: Number(formData.quantity),
      supplierName: formData.supplierName.trim(),
      dateAdded: formData.dateAdded,
    };

    try {
      await onSubmit(payload);
    } catch (error) {
      if (error?.fieldErrors && Object.keys(error.fieldErrors).length > 0) {
        setErrors((prev) => ({ ...prev, ...error.fieldErrors }));
      }
    }
  };

  return (
    <div className="modal-overlay" onClick={() => !isSubmitting && onClose()} role="dialog" aria-modal="true" aria-labelledby="product-modal-title">
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal__header">
          <div>
            <h2 id="product-modal-title" className="modal__title">
              {isEditMode ? 'Edit Product' : 'Add New Product'}
            </h2>
            <p className="modal__subtitle">
              {isEditMode
                ? 'Update product pricing, stock quantity, or supplier details.'
                : 'Fill in the details below to add a product to MongoDB.'}
            </p>
          </div>
          <button
            type="button"
            className="modal__close"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close modal"
          >
            <CloseIcon size={20} />
          </button>
        </div>

        <form className="product-form" onSubmit={handleSubmit} noValidate>
          <div className="form-grid">
            <div className="form-group form-group--full">
              <label htmlFor="product-name" className="form-label">
                Product Name <span className="required">*</span>
              </label>
              <input
                id="product-name"
                type="text"
                name="name"
                className={`form-input ${errors.name ? 'form-input--error' : ''}`}
                placeholder="e.g. Wireless Ergonomic Mouse"
                value={formData.name}
                onChange={handleChange}
                disabled={isSubmitting}
              />
              {errors.name && <span className="form-error">{errors.name}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="product-id" className="form-label">
                Product ID <span className="required">*</span>
              </label>
              <div className="input-with-action">
                <input
                  id="product-id"
                  type="text"
                  name="productId"
                  className={`form-input ${errors.productId ? 'form-input--error' : ''}`}
                  placeholder="e.g. PRD-1001"
                  value={formData.productId}
                  onChange={handleChange}
                  disabled={isSubmitting}
                />
                {!isEditMode && (
                  <button
                    type="button"
                    className="btn btn--ghost btn--xs"
                    onClick={() =>
                      setFormData((prev) => ({
                        ...prev,
                        productId: generateSuggestedProductId(),
                      }))
                    }
                    disabled={isSubmitting}
                  >
                    Generate
                  </button>
                )}
              </div>
              {errors.productId && <span className="form-error">{errors.productId}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="product-category" className="form-label">
                Category <span className="required">*</span>
              </label>
              <select
                id="product-category"
                name="category"
                className={`form-input ${errors.category ? 'form-input--error' : ''}`}
                value={formData.category}
                onChange={handleChange}
                disabled={isSubmitting}
              >
                {PRODUCT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              {errors.category && <span className="form-error">{errors.category}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="product-price" className="form-label">
                Price (USD) <span className="required">*</span>
              </label>
              <input
                id="product-price"
                type="number"
                name="price"
                step="0.01"
                min="0.01"
                className={`form-input ${errors.price ? 'form-input--error' : ''}`}
                placeholder="0.00"
                value={formData.price}
                onChange={handleChange}
                disabled={isSubmitting}
              />
              {errors.price && <span className="form-error">{errors.price}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="product-quantity" className="form-label">
                Quantity <span className="required">*</span>
              </label>
              <input
                id="product-quantity"
                type="number"
                name="quantity"
                step="1"
                min="0"
                className={`form-input ${errors.quantity ? 'form-input--error' : ''}`}
                placeholder="0"
                value={formData.quantity}
                onChange={handleChange}
                disabled={isSubmitting}
              />
              {errors.quantity && <span className="form-error">{errors.quantity}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="supplier-name" className="form-label">
                Supplier Name <span className="required">*</span>
              </label>
              <input
                id="supplier-name"
                type="text"
                name="supplierName"
                className={`form-input ${errors.supplierName ? 'form-input--error' : ''}`}
                placeholder="e.g. LogiTech Supply Co."
                value={formData.supplierName}
                onChange={handleChange}
                disabled={isSubmitting}
              />
              {errors.supplierName && <span className="form-error">{errors.supplierName}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="date-added" className="form-label">
                Date Added <span className="required">*</span>
              </label>
              <input
                id="date-added"
                type="date"
                name="dateAdded"
                className={`form-input ${errors.dateAdded ? 'form-input--error' : ''}`}
                value={formData.dateAdded}
                onChange={handleChange}
                disabled={isSubmitting}
              />
              {errors.dateAdded && <span className="form-error">{errors.dateAdded}</span>}
            </div>
          </div>

          <div className="modal__footer">
            <button
              type="button"
              className="btn btn--ghost"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn--primary" disabled={isSubmitting}>
              {isSubmitting
                ? isEditMode
                  ? 'Saving Changes...'
                  : 'Adding Product...'
                : isEditMode
                ? 'Update Product'
                : 'Save Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProductFormModal;
