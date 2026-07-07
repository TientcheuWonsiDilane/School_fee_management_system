import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authAPI } from '../services/api';
import './BankForm.css';

const BankRegister = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    staffName: '',
    staffID: '',
    bankBranch: '',
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await authAPI.registerBankStaff({
        fullName: formData.staffName,
        email: formData.email,
        staffId: formData.staffID,
        bankBranch: formData.bankBranch,
        password: formData.password
      });
      navigate('/login/bank');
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
          <h2>Banker Portal</h2>
          <p>Register to start verifying student payments.</p>
        </div>

        {error && <div className="error-message" style={{textAlign: 'center', marginBottom: '20px', color: '#f43f5e', fontWeight: 600}}>{error}</div>}

        <form onSubmit={handleRegister} className="bank-form">
          <div className="bank-input-group">
            <label>Full Name</label>
            <input type="text" placeholder="Official Name" required onChange={(e) => setFormData({...formData, staffName: e.target.value})} />
          </div>

          <div className="bank-input-group">
            <label>Staff ID / Employee Code</label>
            <input type="text" placeholder="B-100-24" required onChange={(e) => setFormData({...formData, staffID: e.target.value})} />
          </div>

          <div className="bank-input-group">
            <label>Branch Location</label>
            <input type="text" placeholder="Main Branch" required onChange={(e) => setFormData({...formData, bankBranch: e.target.value})} />
          </div>

          <div className="bank-input-group">
            <label>Work Email</label>
            <input type="email" placeholder="staff@bank.com" required onChange={(e) => setFormData({...formData, email: e.target.value})} />
          </div>

          <div className="bank-input-group">
            <label>Password</label>
            <input type="password" placeholder="••••••••" required onChange={(e) => setFormData({...formData, password: e.target.value})} />
          </div>

          <button type="submit" className="bank-btn" disabled={loading}>
            {loading ? 'Registering...' : 'Create Staff Account'}
          </button>
          <p className="auth-footer">Already registered? <Link to="/login/bank">Login here</Link></p>
        </form>
      </div>
    </div>
  );
};

export default BankRegister;
