import React from 'react';
import Button from './Button';
import './ErrorBoundary.css';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      errorCount: 0
    };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    
    this.setState(prevState => ({
      error,
      errorInfo,
      errorCount: prevState.errorCount + 1
    }));

    // Log to error reporting service if available
    if (window.errorReportingService) {
      window.errorReportingService.logError(error, errorInfo);
    }
  }

  handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null
    });
    
    // Optionally reload the page if errors persist
    if (this.state.errorCount > 2) {
      window.location.href = '/';
    }
  };

  handleReload = () => {
    window.location.reload();
  };

  handleGoHome = () => {
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-boundary-container">
          <div className="error-boundary-card">
            <div className="error-icon">⚠️</div>
            
            <h1 className="error-title">Oops! Something went wrong</h1>
            
            <p className="error-message">
              We encountered an unexpected error. This has been automatically reported to our team.
            </p>

            {process.env.NODE_ENV === 'development' && this.state.error && (
              <details className="error-details">
                <summary>Error Details (Development Only)</summary>
                <div className="error-stack">
                  <h3>{this.state.error.toString()}</h3>
                  <pre>{this.state.errorInfo?.componentStack}</pre>
                </div>
              </details>
            )}

            <div className="error-actions">
              <Button 
                variant="primary" 
                onClick={this.handleReset}
              >
                Try Again
              </Button>
              
              <Button 
                variant="secondary" 
                onClick={this.handleReload}
              >
                Reload Page
              </Button>
              
              <Button 
                variant="ghost" 
                onClick={this.handleGoHome}
              >
                Go to Dashboard
              </Button>
            </div>

            {this.state.errorCount > 1 && (
              <div className="error-warning">
                <p>
                  ⚠️ Multiple errors detected. If this persists, try clearing your browser cache or contact support.
                </p>
              </div>
            )}

            <div className="error-help">
              <p>Need help? Contact support at <a href="mailto:support@healthease.com">support@healthease.com</a></p>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
