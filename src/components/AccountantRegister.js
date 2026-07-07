import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authAPI } from '../services/api';
import './AccountantForm.css';

const AccountantRegister = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    licenseNo: '',
    office: '',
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
      await authAPI.registerAccountant({
        fullName: formData.name,
        email: formData.email,
        staffId: formData.licenseNo,
        office: formData.office,
        password: formData.password,
        isHeadAccountant: document.getElementById('headCheck')?.checked || false
      });
      navigate('/login/accountant');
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
          <div className="acc-icon">⚖️</div>
          <h2>Bursar Registration</h2>
          <p>Create a secure account to manage university finances.</p>
        </div>

        {error && <div className="error-message" style={{textAlign: 'center', marginBottom: '20px', color: '#f43f5e', fontWeight: 600}}>{error}</div>}

        <form onSubmit={handleRegister} className="acc-form">
          <div className="acc-input-row">
            <div className="acc-input-group">
              <label>Full Name</label>
              <input type="text" placeholder="Dr./Mr./Mrs. Name" required onChange={(e) => setFormData({...formData, name: e.target.value})} />
            </div>
            <div className="acc-input-group">
              <label>Staff License No.</label>
              <input type="text" placeholder="ACC-9920" required onChange={(e) => setFormData({...formData, licenseNo: e.target.value})} />
            </div>
          </div>

          <div className="acc-input-group">
            <label>Office / Department</label>
            <input type="text" placeholder="Central Bursary Office" required onChange={(e) => setFormData({...formData, office: e.target.value})} />
          </div>

          <div className="acc-input-group">
            <label>Professional Email</label>
            <input type="email" placeholder="bursar@university.edu" required onChange={(e) => setFormData({...formData, email: e.target.value})} />
          </div>

          <div className="acc-input-group">
            <label>Secure Password</label>
            <input type="password" placeholder="••••••••" required onChange={(e) => setFormData({...formData, password: e.target.value})} />
          </div>

          <div className="acc-input-group" style={{flexDirection: 'row', alignItems: 'center', gap: '10px'}}>
            <input type="checkbox" id="headCheck" />
            <label htmlFor="headCheck" style={{margin: 0, textTransform: 'none'}}>Register as Head Accountant (Admin Access)</label>
          </div>

          <button type="submit" className="acc-btn" disabled={loading}>
            {loading ? 'Registering...' : 'Initialize Account'}
          </button>
          <p className="acc-footer">Already have access? <Link to="/login/accountant">Login here</Link></p>
        </form>
      </div>
    </div>
  );
};

export default AccountantRegister;
