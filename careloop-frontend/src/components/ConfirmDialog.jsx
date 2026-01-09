import React from 'react';
import Button from './Button';
import './ConfirmDialog.css';

/**
 * ConfirmDialog - Reusable confirmation dialog component
 * 
 * Usage:
 * const [showDialog, setShowDialog] = useState(false);
 * 
 * <ConfirmDialog
 *   isOpen={showDialog}
 *   title="Delete Record?"
 *   message="This action cannot be undone."
 *   confirmText="Delete"
 *   cancelText="Cancel"
 *   variant="danger"
 *   onConfirm={() => { handleDelete(); setShowDialog(false); }}
 *   onCancel={() => setShowDialog(false)}
 * />
 */
const ConfirmDialog = ({
  isOpen,
  title = 'Confirm Action',
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'primary', // 'primary', 'danger', 'warning'
  onConfirm,
  onCancel,
  loading = false
}) => {
  if (!isOpen) return null;

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget && !loading) {
      onCancel();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape' && !loading) {
      onCancel();
    }
  };

  React.useEffect(() => {
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, loading]);

  const getIcon = () => {
    switch (variant) {
      case 'danger':
        return '🗑️';
      case 'warning':
        return '⚠️';
      default:
        return 'ℹ️';
    }
  };

  return (
    <div className="confirm-dialog-overlay" onClick={handleBackdropClick}>
      <div className="confirm-dialog" role="dialog" aria-labelledby="dialog-title" aria-describedby="dialog-message">
        <div className={`dialog-icon ${variant}`}>
          {getIcon()}
        </div>
        
        <h2 id="dialog-title" className="dialog-title">
          {title}
        </h2>
        
        {message && (
          <p id="dialog-message" className="dialog-message">
            {message}
          </p>
        )}
        
        <div className="dialog-actions">
          <Button
            variant="ghost"
            onClick={onCancel}
            disabled={loading}
          >
            {cancelText}
          </Button>
          
          <Button
            variant={variant === 'danger' ? 'danger' : 'primary'}
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? 'Processing...' : confirmText}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDialog;
