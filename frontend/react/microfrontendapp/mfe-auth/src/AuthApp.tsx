import React, { useState } from 'react';

export interface AuthAppProps {
  onLoginSuccess?: (user: { email: string; name: string }) => void;
}

export const AuthApp: React.FC<AuthAppProps> = ({ onLoginSuccess }) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }
    setError('');
    const user = { email, name: name || email.split('@')[0] };
    if (onLoginSuccess) {
      onLoginSuccess(user);
    } else {
      alert(`Authenticated successfully as ${user.name}`);
    }
  };

  return (
    <div
      style={{
        maxWidth: '400px',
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

      <h2 style={{ fontSize: '1.5rem', marginBottom: '16px', color: '#1e293b', textAlign: 'center' }}>
        {mode === 'login' ? 'Welcome Back' : 'Create Account'}
      </h2>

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
              placeholder="John Doe"
              style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
            />
          </div>
        )}

        <div>
          <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '4px', color: '#475569' }}>Email Address</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="user@example.com"
            style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '4px', color: '#475569' }}>Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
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
