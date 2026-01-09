import React from 'react';
import { X, AlertTriangle, CheckCircle, Info, AlertCircle } from 'lucide-react';
import './MessageBox.css';

const MessageBox = ({
  isOpen,
  type = 'info', // 'success', 'warning', 'error', 'info', 'confirm'
  title,
  message,
  confirmText = 'OK',
  cancelText = 'Cancel',
  showCancel = false,
  onConfirm,
  onCancel,
  onClose
}) => {
  if (!isOpen) return null;

  const getIcon = () => {
    switch (type) {
      case 'success':
        return <CheckCircle size={24} className="icon success" />;
      case 'warning':
        return <AlertTriangle size={24} className="icon warning" />;
      case 'error':
        return <AlertCircle size={24} className="icon error" />;
      case 'confirm':
        return <AlertTriangle size={24} className="icon confirm" />;
      default:
        return <Info size={24} className="icon info" />;
    }
  };

  const handleConfirm = () => {
    if (onConfirm) onConfirm();
    if (onClose) onClose();
  };

  const handleCancel = () => {
    if (onCancel) onCancel();
    if (onClose) onClose();
  };

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      handleCancel();
    }
  };

  return (
    <div className="message-box-overlay" onClick={handleOverlayClick}>
      <div className={`message-box ${type}`}>
        <div className="message-box-header">
          <div className="message-box-icon">
            {getIcon()}
          </div>
          <button className="close-btn" onClick={handleCancel}>
            <X size={20} />
          </button>
        </div>
        
        <div className="message-box-content">
          {title && <h3 className="message-box-title">{title}</h3>}
          <div className="message-box-message">
            {typeof message === 'string' ? (
              message.split('\n').map((line, index) => (
                <p key={index}>{line}</p>
              ))
            ) : (
              message
            )}
          </div>
        </div>
        
        <div className="message-box-actions">
          {showCancel && (
            <button className="btn btn-cancel" onClick={handleCancel}>
              {cancelText}
            </button>
          )}
          <button className={`btn btn-confirm ${type}`} onClick={handleConfirm}>
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default MessageBox;