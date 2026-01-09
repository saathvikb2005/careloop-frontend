/**
 * Loading Components Usage Examples
 * 
 * This file demonstrates how to use the new loading components
 * with the backend integration in various scenarios
 */

import React, { useState, useEffect } from 'react';
import { useHealthData } from '../context/HealthDataContext';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorAlert from '../components/ErrorAlert';
import { 
  VitalsCardSkeleton, 
  AlertSkeleton, 
  ProfileSkeleton,
  DashboardSkeleton 
} from '../components/SkeletonLoader';
import ProgressBar from '../components/ProgressBar';

// ============================================
// Example 1: Basic Loading with Context
// ============================================
export const BasicLoadingExample = () => {
  const { currentVitals, loading, error } = useHealthData();

  if (loading) {
    return <LoadingSpinner size="medium" message="Loading vitals..." />;
  }

  if (error) {
    return <ErrorAlert message={error} type="error" />;
  }

  return (
    <div>
      <h2>Current Vitals</h2>
      <pre>{JSON.stringify(currentVitals, null, 2)}</pre>
    </div>
  );
};

// ============================================
// Example 2: Form with Loading State
// ============================================
export const FormWithLoadingExample = () => {
  const { addMedication, loading, error } = useHealthData();
  const [formData, setFormData] = useState({ name: '', dosage: '', frequency: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    await addMedication(formData);
    if (!error) {
      setFormData({ name: '', dosage: '', frequency: '' });
    }
  };

  return (
    <div>
      <h2>Add Medication</h2>
      
      {error && (
        <ErrorAlert 
          message={error} 
          type="error"
          onDismiss={() => {/* Clear error */}}
        />
      )}

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="Medication name"
          disabled={loading}
        />
        <input
          type="text"
          value={formData.dosage}
          onChange={(e) => setFormData({ ...formData, dosage: e.target.value })}
          placeholder="Dosage"
          disabled={loading}
        />
        <input
          type="text"
          value={formData.frequency}
          onChange={(e) => setFormData({ ...formData, frequency: e.target.value })}
          placeholder="Frequency"
          disabled={loading}
        />
        
        <button type="submit" disabled={loading}>
          {loading ? (
            <>
              <LoadingSpinner size="small" />
              <span style={{ marginLeft: '8px' }}>Saving...</span>
            </>
          ) : (
            'Add Medication'
          )}
        </button>
      </form>
    </div>
  );
};

// ============================================
// Example 3: Skeleton Loading for Dashboard
// ============================================
export const DashboardWithSkeletonExample = () => {
  const { currentVitals, alerts, loading, error } = useHealthData();

  if (loading) {
    return <DashboardSkeleton />;
  }

  if (error) {
    return (
      <ErrorAlert 
        message={error} 
        type="error"
        onRetry={() => window.location.reload()}
      />
    );
  }

  return (
    <div>
      <h1>Patient Dashboard</h1>
      {/* Vitals cards */}
      {/* Alerts list */}
    </div>
  );
};

// ============================================
// Example 4: Overlay Loading
// ============================================
export const OverlayLoadingExample = () => {
  const [saving, setSaving] = useState(false);
  const { updatePatientInfo, error } = useHealthData();

  const handleSave = async (data) => {
    setSaving(true);
    await updatePatientInfo(data);
    setSaving(false);
  };

  return (
    <div style={{ position: 'relative' }}>
      {saving && (
        <LoadingSpinner 
          overlay 
          size="large" 
          message="Saving changes..."
        />
      )}
      
      {error && <ErrorAlert message={error} type="error" />}
      
      <div>
        <h2>Patient Information</h2>
        {/* Form fields */}
        <button onClick={() => handleSave({ name: 'John Doe' })}>
          Save Changes
        </button>
      </div>
    </div>
  );
};

// ============================================
// Example 5: Full Page Loading
// ============================================
export const FullPageLoadingExample = () => {
  const [initializing, setInitializing] = useState(true);
  const { patientInfo, error } = useHealthData();

  useEffect(() => {
    // Simulate initial data load
    setTimeout(() => setInitializing(false), 2000);
  }, []);

  if (initializing) {
    return (
      <LoadingSpinner 
        fullPage 
        size="large" 
        message="Initializing application..."
      />
    );
  }

  if (error) {
    return (
      <div style={{ padding: '2rem' }}>
        <ErrorAlert 
          message={error} 
          type="error"
          onRetry={() => window.location.reload()}
        />
      </div>
    );
  }

  return <div>Application Content</div>;
};

// ============================================
// Example 6: Progress Bar for Upload
// ============================================
export const ProgressBarExample = () => {
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (file) => {
    setUploading(true);
    setUploadProgress(0);

    // Simulate upload progress
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setUploading(false);
          return 100;
        }
        return prev + 10;
      });
    }, 200);
  };

  return (
    <div>
      <h2>Upload Medical Records</h2>
      
      {uploading && (
        <ProgressBar
          progress={uploadProgress}
          label="Uploading file..."
          color="primary"
          size="medium"
          striped
          animated
        />
      )}
      
      <button 
        onClick={() => handleUpload(null)} 
        disabled={uploading}
      >
        {uploading ? 'Uploading...' : 'Upload File'}
      </button>
    </div>
  );
};

// ============================================
// Example 7: Skeleton for Profile
// ============================================
export const ProfileWithSkeletonExample = () => {
  const { patientInfo, loading, error } = useHealthData();

  if (loading) {
    return <ProfileSkeleton />;
  }

  if (error) {
    return <ErrorAlert message={error} type="error" />;
  }

  return (
    <div className="profile">
      <h2>{patientInfo.name}</h2>
      <p>Age: {patientInfo.age}</p>
      <p>Blood Type: {patientInfo.bloodType}</p>
    </div>
  );
};

// ============================================
// Example 8: Multiple Loading States
// ============================================
export const MultipleLoadingStatesExample = () => {
  const [vitalsLoading, setVitalsLoading] = useState(false);
  const [alertsLoading, setAlertsLoading] = useState(false);
  const { error } = useHealthData();

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
      <div>
        <h3>Vitals</h3>
        {vitalsLoading ? (
          <VitalsCardSkeleton />
        ) : (
          <div>{/* Vitals content */}</div>
        )}
      </div>

      <div>
        <h3>Alerts</h3>
        {alertsLoading ? (
          <>
            <AlertSkeleton />
            <AlertSkeleton />
            <AlertSkeleton />
          </>
        ) : (
          <div>{/* Alerts content */}</div>
        )}
      </div>

      {error && (
        <div style={{ gridColumn: '1 / -1' }}>
          <ErrorAlert message={error} type="error" />
        </div>
      )}
    </div>
  );
};

// ============================================
// Example 9: Error with Retry
// ============================================
export const ErrorWithRetryExample = () => {
  const { alerts, loading, error } = useHealthData();
  const [retrying, setRetrying] = useState(false);

  const handleRetry = async () => {
    setRetrying(true);
    // Trigger data reload
    window.location.reload();
  };

  if (loading || retrying) {
    return (
      <LoadingSpinner 
        size="large" 
        message={retrying ? "Retrying..." : "Loading alerts..."}
      />
    );
  }

  if (error) {
    return (
      <ErrorAlert
        title="Failed to Load Alerts"
        message={error}
        type="error"
        onRetry={handleRetry}
        onDismiss={() => {/* Handle dismiss */}}
      />
    );
  }

  return <div>{/* Alerts content */}</div>;
};

// ============================================
// Example 10: Conditional Error Types
// ============================================
export const ConditionalErrorExample = () => {
  const { currentVitals, error } = useHealthData();

  const getErrorType = (errorMessage) => {
    if (errorMessage?.includes('Network')) return 'warning';
    if (errorMessage?.includes('Permission')) return 'info';
    return 'error';
  };

  if (error) {
    return (
      <ErrorAlert
        message={error}
        type={getErrorType(error)}
        onRetry={() => window.location.reload()}
      />
    );
  }

  return <div>{/* Content */}</div>;
};

// ============================================
// Complete Page Example with All Components
// ============================================
export const CompletePageExample = () => {
  const { 
    currentVitals, 
    alerts, 
    patientInfo,
    loading, 
    error,
    updateVitals 
  } = useHealthData();
  
  const [submitting, setSubmitting] = useState(false);

  const handleSubmitVitals = async (vitals) => {
    setSubmitting(true);
    await updateVitals(vitals);
    setSubmitting(false);
  };

  // Full page loading for initial load
  if (loading && !currentVitals) {
    return <LoadingSpinner fullPage size="large" message="Loading dashboard..." />;
  }

  return (
    <div className="dashboard">
      <h1>Patient Dashboard</h1>

      {/* Global error display */}
      {error && (
        <ErrorAlert
          message={error}
          type="error"
          onRetry={() => window.location.reload()}
          onDismiss={() => {/* Clear error */}}
        />
      )}

      {/* Patient Info Section */}
      <section>
        <h2>Patient Information</h2>
        {loading ? (
          <ProfileSkeleton />
        ) : (
          <div>
            <p>{patientInfo.name}</p>
            <p>{patientInfo.age} years old</p>
          </div>
        )}
      </section>

      {/* Vitals Section */}
      <section style={{ position: 'relative' }}>
        <h2>Current Vitals</h2>
        
        {submitting && (
          <LoadingSpinner overlay size="medium" message="Saving vitals..." />
        )}
        
        {loading ? (
          <VitalsCardSkeleton />
        ) : (
          <div>
            {/* Vitals display */}
            <button onClick={() => handleSubmitVitals({ heartRate: 75 })}>
              Update Vitals
            </button>
          </div>
        )}
      </section>

      {/* Alerts Section */}
      <section>
        <h2>Recent Alerts</h2>
        {loading ? (
          <>
            <AlertSkeleton />
            <AlertSkeleton />
          </>
        ) : (
          alerts.map(alert => (
            <div key={alert.id}>{alert.message}</div>
          ))
        )}
      </section>
    </div>
  );
};

export default {
  BasicLoadingExample,
  FormWithLoadingExample,
  DashboardWithSkeletonExample,
  OverlayLoadingExample,
  FullPageLoadingExample,
  ProgressBarExample,
  ProfileWithSkeletonExample,
  MultipleLoadingStatesExample,
  ErrorWithRetryExample,
  ConditionalErrorExample,
  CompletePageExample
};
