import React from 'react';
import { AlertTriangleIcon, CloseIcon } from './Icons';

const DeleteConfirmModal = ({ product, isOpen, onClose, onConfirm, isDeleting }) => {
  if (!isOpen || !product) return null;

  return (
    <div
      className="modal-overlay"
      onClick={() => !isDeleting && onClose()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
    >
      <div className="modal modal--sm" onClick={(e) => e.stopPropagation()}>
        <div className="modal__header">
          <div className="delete-modal__heading">
            <span className="delete-modal__icon">
              <AlertTriangleIcon size={22} />
            </span>
            <h2 id="delete-modal-title" className="modal__title">
              Delete Product
            </h2>
          </div>
          <button
            type="button"
            className="modal__close"
            onClick={onClose}
            disabled={isDeleting}
            aria-label="Close confirmation dialog"
          >
            <CloseIcon size={20} />
          </button>
        </div>

        <div className="delete-modal__body">
          <p>
            Are you sure you want to remove <strong>{product.name}</strong>{' '}
            <span className="sku-badge">{product.productId}</span> from your inventory?
          </p>
          <p className="delete-modal__note">
            This action will permanently delete the record from MongoDB and update your dashboard
            totals.
          </p>
        </div>

        <div className="modal__footer">
          <button
            type="button"
            className="btn btn--ghost"
            onClick={onClose}
            disabled={isDeleting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn--danger"
            onClick={onConfirm}
            disabled={isDeleting}
          >
            {isDeleting ? 'Deleting...' : 'Yes, Delete'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteConfirmModal;
