import { toast } from 'react-toastify';

/**
 * Toast notification utilities
 * Wrapper around react-toastify for consistent notifications
 */

const defaultOptions = {
  position: "top-right",
  autoClose: 5000,
  hideProgressBar: false,
  closeOnClick: true,
  pauseOnHover: true,
  draggable: true,
};

export const showToast = {
  /**
   * Show success toast
   * @param {string} message - Message to display
   * @param {object} options - Override default toast options
   */
  success: (message, options = {}) => {
    toast.success(message, { ...defaultOptions, ...options });
  },

  /**
   * Show error toast
   * @param {string} message - Message to display
   * @param {object} options - Override default toast options
   */
  error: (message, options = {}) => {
    toast.error(message, { 
      ...defaultOptions, 
      autoClose: 7000, // Errors stay longer
      ...options 
    });
  },

  /**
   * Show warning toast
   * @param {string} message - Message to display
   * @param {object} options - Override default toast options
   */
  warning: (message, options = {}) => {
    toast.warning(message, { ...defaultOptions, ...options });
  },

  /**
   * Show info toast
   * @param {string} message - Message to display
   * @param {object} options - Override default toast options
   */
  info: (message, options = {}) => {
    toast.info(message, { ...defaultOptions, ...options });
  },

  /**
   * Show loading toast (returns toast ID for updates)
   * @param {string} message - Message to display
   * @returns {string} Toast ID for updates
   */
  loading: (message = 'Loading...') => {
    return toast.loading(message, { ...defaultOptions });
  },

  /**
   * Update existing toast
   * @param {string} toastId - ID from toast.loading()
   * @param {object} config - Update configuration
   */
  update: (toastId, { message, type = 'success', options = {} }) => {
    toast.update(toastId, {
      render: message,
      type,
      isLoading: false,
      ...defaultOptions,
      ...options
    });
  },

  /**
   * Dismiss a specific toast
   * @param {string} toastId - ID of toast to dismiss
   */
  dismiss: (toastId) => {
    toast.dismiss(toastId);
  },

  /**
   * Dismiss all toasts
   */
  dismissAll: () => {
    toast.dismiss();
  },

  /**
   * Show promise toast (auto handles loading/success/error)
   * @param {Promise} promise - Promise to track
   * @param {object} messages - Messages for different states
   */
  promise: (promise, messages = {}) => {
    return toast.promise(
      promise,
      {
        pending: messages.pending || 'Processing...',
        success: messages.success || 'Success!',
        error: messages.error || 'Something went wrong!'
      },
      defaultOptions
    );
  }
};

/**
 * Specific notification helpers for common use cases
 */
export const notifications = {
  // Authentication
  loginSuccess: (userName) => {
    showToast.success(`Welcome back, ${userName}!`);
  },
  
  logoutSuccess: () => {
    showToast.info('You have been logged out successfully');
  },
  
  registrationSuccess: () => {
    showToast.success('Account created successfully! Please sign in.');
  },

  // Data operations
  saveSuccess: (item = 'Data') => {
    showToast.success(`${item} saved successfully`);
  },
  
  deleteSuccess: (item = 'Item') => {
    showToast.success(`${item} deleted successfully`);
  },
  
  updateSuccess: (item = 'Data') => {
    showToast.success(`${item} updated successfully`);
  },

  // Errors
  networkError: () => {
    showToast.error('Network error. Please check your connection and try again.');
  },
  
  permissionDenied: () => {
    showToast.error('You do not have permission to perform this action.');
  },
  
  validationError: (message = 'Please check your input') => {
    showToast.warning(message);
  },

  // Health-specific
  vitalsSubmitted: (riskLevel) => {
    const messages = {
      'Normal': '✅ Vitals submitted - All readings normal',
      'Mild': '⚠️ Vitals submitted - Mild concern detected',
      'Moderate': '⚠️ Vitals submitted - Moderate concern detected',
      'Severe': '🚨 Vitals submitted - Severe concern! Alert sent.',
      'Emergency': '🚨 EMERGENCY! Ambulance dispatched automatically!'
    };
    
    const type = riskLevel === 'Normal' ? 'success' : 
                 riskLevel === 'Emergency' ? 'error' : 'warning';
    
    toast[type](messages[riskLevel] || messages['Normal']);
  },

  alertAcknowledged: () => {
    showToast.info('Alert acknowledged');
  },

  emergencyTriggered: () => {
    showToast.error('🚨 Emergency services contacted!', { autoClose: false });
  },

  caregiverAdded: (name) => {
    showToast.success(`${name} added as caregiver`);
  },

  caregiverRemoved: (name) => {
    showToast.info(`${name} removed from caregivers`);
  },

  medicationReminder: (medicationName) => {
    showToast.warning(`⏰ Time to take ${medicationName}`, { autoClose: 10000 });
  }
};

export default showToast;
