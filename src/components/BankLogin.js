import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './BankForm.css';

const BankLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const user = await login(email, password);
      if (user.role === 'bank') {
        navigate('/bank-dashboard');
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
    <div className="bank-auth-container">
      <div className="bank-auth-card">
        <div className="bank-brand">
          <div className="bank-logo">🏦</div>
          <h2>Bank Staff Login</h2>
          <p>Secure access for transaction verification.</p>
        </div>

        {error && <div className="error-message" style={{textAlign: 'center', marginBottom: '20px', color: '#f43f5e', fontWeight: 600}}>{error}</div>}

        <form onSubmit={handleLogin} className="bank-form">
          <div className="bank-input-group">
            <label>Email Address</label>
            <input 
              type="email" 
              placeholder="staff@bank.com" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required 
            />
          </div>

          <div className="bank-input-group">
            <label>Password</label>
            <input 
              type="password" 
              placeholder="••••••••" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required 
            />
          </div>

          <button type="submit" className="bank-btn" disabled={loading}>
            {loading ? 'Verifying...' : 'Authorized Login'}
          </button>
          <p className="auth-footer">New staff member? <Link to="/register/bank">Register Branch Account</Link></p>
        </form>
      </div>
    </div>
  );
};

export default BankLogin;
