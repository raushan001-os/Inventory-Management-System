import React from 'react';
import { AlertTriangleIcon, CheckCircleIcon, CloseIcon } from './Icons';

const ToastContainer = ({ toasts, onDismiss }) => {
  if (!toasts || toasts.length === 0) return null;

  return (
    <div className="toast-container" aria-live="polite" aria-atomic="true">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast toast--${toast.type}`} role="status">
          <span className="toast__icon">
            {toast.type === 'error' ? (
              <AlertTriangleIcon size={18} />
            ) : (
              <CheckCircleIcon size={18} />
            )}
          </span>
          <p className="toast__message">{toast.message}</p>
          <button
            type="button"
            className="toast__close"
            onClick={() => onDismiss(toast.id)}
            aria-label="Dismiss notification"
          >
            <CloseIcon size={16} />
          </button>
        </div>
      ))}
    </div>
  );
};

export default ToastContainer;
