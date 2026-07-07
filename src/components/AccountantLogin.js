import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './AccountantForm.css';

const AccountantLogin = () => {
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
      <div className="acc-auth-card">
        <div className="acc-brand">
          <div className="acc-icon">🔒</div>
          <h2>Financial Oversight</h2>
          <p>Please verify your identity to access the audit logs.</p>
        </div>

        {error && <div className="error-message" style={{textAlign: 'center', marginBottom: '20px', color: '#f43f5e', fontWeight: 600}}>{error}</div>}

        <form onSubmit={handleLogin} className="acc-form">
          <div className="acc-input-group">
            <label>Email Address</label>
            <input 
              type="email" 
              placeholder="bursar@university.edu" 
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
            {loading ? 'Accessing...' : 'Access Dashboard'}
          </button>
          <p className="acc-footer">First time? <Link to="/register/accountant">Register office account</Link></p>
        </form>
      </div>
    </div>
  );
};

export default AccountantLogin;
