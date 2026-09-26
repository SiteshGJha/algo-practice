import React, { Component, ErrorInfo, ReactNode } from 'react';
import { telemetry } from '../telemetry';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    telemetry.captureError(error);
    console.error('[ErrorBoundary caught error]:', error, errorInfo);
  }

  private handleRetry = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div
          style={{
            margin: '32px auto',
            maxWidth: '600px',
            padding: '24px',
            background: '#fff',
            border: '1px solid #fecaca',
            borderRadius: '12px',
            boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)',
            textAlign: 'center',
          }}
        >
          <div style={{ fontSize: '2.5rem', marginBottom: '8px' }}>⚠️</div>
          <h3 style={{ color: '#b91c1c', margin: '0 0 8px 0' }}>Micro-Frontend Render Failure</h3>
          <p style={{ color: '#64748b', fontSize: '0.875rem', marginBottom: '16px' }}>
            A failure occurred while rendering this sub-application. The rest of the host shell remains operational.
          </p>
          <div
            style={{
              padding: '12px',
              background: '#fef2f2',
              color: '#991b1b',
              borderRadius: '6px',
              fontFamily: 'monospace',
              fontSize: '0.8rem',
              textAlign: 'left',
              marginBottom: '16px',
              overflowX: 'auto',
            }}
          >
            {this.state.error?.message || 'Unknown error'}
          </div>
          <button
            onClick={this.handleRetry}
            style={{
              padding: '10px 20px',
              background: '#ef4444',
              color: '#fff',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontWeight: 'bold',
            }}
          >
            Retry Application
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
