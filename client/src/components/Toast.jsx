import React, { useEffect } from 'react';

export const Toast = ({ id, message, type, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose(id);
    }, 4000); // Auto close after 4 seconds

    return () => clearTimeout(timer);
  }, [id, onClose]);

  const getIcon = () => {
    switch (type) {
      case 'success':
        return <i className="fa-solid fa-circle-check" style={{ color: 'var(--success-color)' }}></i>;
      case 'error':
        return <i className="fa-solid fa-circle-exclamation" style={{ color: 'var(--danger-color)' }}></i>;
      default:
        return <i className="fa-solid fa-circle-info" style={{ color: 'var(--primary-blue)' }}></i>;
    }
  };

  return (
    <div className={`toast-light toast-light-${type}`}>
      {getIcon()}
      <div style={{ flex: 1 }}>{message}</div>
      <button 
        onClick={() => onClose(id)} 
        style={{ 
          background: 'none', 
          border: 'none', 
          color: '#adb5bd', 
          cursor: 'pointer',
          padding: '0 0.25rem',
          fontSize: '0.9rem'
        }}
      >
        <i className="fa-solid fa-xmark"></i>
      </button>
    </div>
  );
};

export const ToastContainer = ({ toasts, onCloseToast }) => {
  return (
    <div className="toast-light-container">
      {toasts.map((toast) => (
        <Toast
          key={toast.id}
          id={toast.id}
          message={toast.message}
          type={toast.type}
          onClose={onCloseToast}
        />
      ))}
    </div>
  );
};
