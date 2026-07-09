import React, { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './AccountantForm.css';

const AccountantLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Show success message if redirected from registration
  const successMessage = location.state?.message || '';

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const user = await login(email, password);
      if (user.role === 'admin') {
        navigate('/admin-dashboard');
      } else if (user.role === 'accountant') {
        navigate('/accountant-dashboard');
      } else {
        navigate('/');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="acc-auth-container">
      <div className="acc-auth-card" style={{maxWidth: '550px'}}>
        <div className="acc-brand">
          <div className="acc-icon">🔒</div>
          <h2>Accountant Access</h2>
          <p>Login or register your school's financial management account.</p>
        </div>

        {/* Dual-action buttons */}
        <div style={{
          display: 'flex',
          gap: '12px',
          marginBottom: '28px',
          borderBottom: '2px solid #e2e8f0',
          paddingBottom: '16px'
        }}>
          <Link
            to="/register/head-accountant"
            style={{
              flex: 1,
              padding: '14px 20px',
              borderRadius: '12px',
              border: '2px solid #3b82f6',
              background: '#eff6ff',
              color: '#1d4ed8',
              fontWeight: 700,
              textDecoration: 'none',
              textAlign: 'center',
              fontSize: '0.9rem',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => {
              e.target.style.background = '#3b82f6';
              e.target.style.color = 'white';
            }}
            onMouseLeave={(e) => {
              e.target.style.background = '#eff6ff';
              e.target.style.color = '#1d4ed8';
            }}
          >
            🏫 Register New School
          </Link>
          <div
            style={{
              flex: 1,
              padding: '14px 20px',
              borderRadius: '12px',
              border: '2px solid #065f46',
              background: '#065f46',
              color: 'white',
              fontWeight: 700,
              textAlign: 'center',
              fontSize: '0.9rem',
              cursor: 'default'
            }}
          >
            🔑 Login as Accountant
          </div>
        </div>

        {successMessage && (
          <div style={{
            padding: '12px 16px',
            borderRadius: '8px',
            marginBottom: '20px',
            background: '#d1fae5',
            color: '#065f46',
            fontWeight: 600,
            fontSize: '0.9rem',
            textAlign: 'center'
          }}>
            {successMessage}
          </div>
        )}

        {error && (
          <div style={{
            textAlign: 'center',
            marginBottom: '20px',
            color: '#f43f5e',
            fontWeight: 600,
            padding: '10px 16px',
            background: '#fef2f2',
            borderRadius: '8px'
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="acc-form">
          <div className="acc-input-group">
            <label>Email Address</label>
            <input 
              type="email" 
              placeholder="head.accountant@school.edu" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required 
            />
          </div>

          <div className="acc-input-group">
            <label>Password</label>
            <input 
              type="password" 
              placeholder="••••••••" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required 
            />
          </div>

          <button type="submit" className="acc-btn" disabled={loading}>
            {loading ? 'Authenticating...' : 'Access Dashboard'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AccountantLogin;
