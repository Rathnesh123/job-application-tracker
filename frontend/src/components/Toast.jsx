import { useEffect } from 'react';
import { CheckCircleIcon, AlertCircleIcon, CloseIcon } from './Icons';

const ToastItem = ({ toast, onDismiss }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onDismiss(toast.id);
    }, 3800);
    return () => clearTimeout(timer);
  }, [toast.id, onDismiss]);

  const iconColor =
    toast.type === 'error'
      ? '#dc2626'
      : toast.type === 'success'
      ? '#059669'
      : '#0f766e';

  return (
    <div
      className={`toast toast-${toast.type || 'info'}`}
      role={toast.type === 'error' ? 'alert' : 'status'}
    >
      <div className="toast-body">
        <span style={{ color: iconColor, display: 'flex' }}>
          {toast.type === 'error' ? (
            <AlertCircleIcon size={18} />
          ) : (
            <CheckCircleIcon size={18} />
          )}
        </span>
        <span>{toast.message}</span>
      </div>
      <button
        type="button"
        className="toast-close"
        onClick={() => onDismiss(toast.id)}
        aria-label="Dismiss notification"
      >
        <CloseIcon size={15} />
      </button>
    </div>
  );
};

const ToastContainer = ({ toasts, onDismiss }) => {
  if (!toasts.length) return null;

  return (
    <div className="toast-container" aria-live="polite">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onDismiss={onDismiss} />
      ))}
    </div>
  );
};

export default ToastContainer;
