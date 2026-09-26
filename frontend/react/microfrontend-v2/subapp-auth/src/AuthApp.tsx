import React, { useState, useEffect } from 'react';

export interface User {
  email: string;
  name: string;
}

export interface AuthAppProps {
  globalProps?: {
    onGlobalStateChange?: (callback: (state: any, prev: any) => void, fireImmediately?: boolean) => void;
    setGlobalState?: (state: any) => boolean;
    [key: string]: any;
  };
}

export const AuthApp: React.FC<AuthAppProps> = ({ globalProps }) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('alex.chen@example.com');
  const [password, setPassword] = useState('password123');
  const [name, setName] = useState('Alex Chen');
  const [error, setError] = useState('');
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  useEffect(() => {
    if (globalProps?.onGlobalStateChange) {
      globalProps.onGlobalStateChange((state: any) => {
        if (state.user !== undefined) {
          setCurrentUser(state.user);
        }
      }, true);
    }
  }, [globalProps]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }
    setError('');
    const user: User = { email, name: name || email.split('@')[0] };
    setCurrentUser(user);

    if (globalProps?.setGlobalState) {
      globalProps.setGlobalState({
        user,
        lastAction: `[subapp-auth] User "${user.name}" logged in successfully`,
      });
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    if (globalProps?.setGlobalState) {
      globalProps.setGlobalState({
        user: null,
        lastAction: `[subapp-auth] User logged out`,
      });
    }
  };

  if (currentUser) {
    return (
      <div
        style={{
          maxWidth: '450px',
          margin: '40px auto',
          padding: '32px',
          borderRadius: '12px',
          backgroundColor: '#ffffff',
          boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
          border: '1px solid #e2e8f0',
          textAlign: 'center',
        }}
      >
        <div style={{ fontSize: '3.5rem', marginBottom: '16px' }}>👤</div>
        <h2 style={{ fontSize: '1.5rem', margin: '0 0 8px 0', color: '#0f172a' }}>Active User Session</h2>
        <p style={{ color: '#64748b', margin: '0 0 4px 0' }}>{currentUser.name}</p>
        <p style={{ color: '#94a3b8', fontSize: '0.875rem', margin: '0 0 24px 0' }}>{currentUser.email}</p>

        <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '24px', textAlign: 'left' }}>
          <div style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: '4px' }}>Session Status:</div>
          <div style={{ color: '#059669', fontWeight: 600 }}>Active (Authenticated via subapp-auth)</div>
        </div>

        <button
          onClick={handleLogout}
          style={{
            width: '100%',
            padding: '12px',
            background: '#ef4444',
            color: '#fff',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: 'bold',
            fontSize: '1rem',
          }}
        >
          Log Out
        </button>
      </div>
    );
  }

  return (
    <div
      style={{
        maxWidth: '420px',
        margin: '40px auto',
        padding: '32px',
        borderRadius: '12px',
        backgroundColor: '#ffffff',
        boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
        border: '1px solid #e2e8f0',
      }}
    >
      <div style={{ display: 'flex', borderBottom: '2px solid #e2e8f0', marginBottom: '24px' }}>
        <button
          onClick={() => setMode('login')}
          style={{
            flex: 1,
            padding: '12px',
            border: 'none',
            background: 'none',
            fontWeight: mode === 'login' ? 'bold' : 'normal',
            borderBottom: mode === 'login' ? '3px solid #2563eb' : 'none',
            cursor: 'pointer',
            color: mode === 'login' ? '#2563eb' : '#64748b',
          }}
        >
          Login
        </button>
        <button
          onClick={() => setMode('register')}
          style={{
            flex: 1,
            padding: '12px',
            border: 'none',
            background: 'none',
            fontWeight: mode === 'register' ? 'bold' : 'normal',
            borderBottom: mode === 'register' ? '3px solid #2563eb' : 'none',
            cursor: 'pointer',
            color: mode === 'register' ? '#2563eb' : '#64748b',
          }}
        >
          Register
        </button>
      </div>

      <h2 style={{ fontSize: '1.4rem', marginBottom: '8px', color: '#1e293b', textAlign: 'center' }}>
        {mode === 'login' ? 'Welcome Back' : 'Create an Account'}
      </h2>
      <p style={{ textAlign: 'center', color: '#64748b', fontSize: '0.85rem', margin: '0 0 20px 0' }}>
        Managed by <strong>subapp-auth</strong> (Port 4003)
      </p>

      {error && (
        <div style={{ padding: '10px', background: '#fef2f2', color: '#dc2626', borderRadius: '6px', marginBottom: '16px', fontSize: '0.875rem' }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {mode === 'register' && (
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '4px', color: '#475569' }}>Full Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Alex Chen"
              style={{ width: '100%', boxSizing: 'border-box', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
            />
          </div>
        )}

        <div>
          <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '4px', color: '#475569' }}>Email Address</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="alex.chen@example.com"
            style={{ width: '100%', boxSizing: 'border-box', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '4px', color: '#475569' }}>Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            style={{ width: '100%', boxSizing: 'border-box', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
          />
        </div>

        <button
          type="submit"
          style={{
            marginTop: '8px',
            backgroundColor: '#2563eb',
            color: '#fff',
            padding: '12px',
            borderRadius: '6px',
            border: 'none',
            cursor: 'pointer',
            fontWeight: 'bold',
            fontSize: '1rem',
          }}
        >
          {mode === 'login' ? 'Sign In' : 'Create Account'}
        </button>
      </form>
    </div>
  );
};

export default AuthApp;
