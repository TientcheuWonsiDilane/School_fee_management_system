import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authAPI } from '../services/api';
import './StudentRegister.css';

const HeadAccountantRegister = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    staffId: '',
    password: '',
    confirmPassword: '',
    schoolName: '',
    schoolAddress: '',
    schoolPhone: '',
    schoolEmail: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);

    try {
      await authAPI.registerHeadAccountant(formData);
      // Navigate to login so they can log in with their new credentials
      navigate('/login/accountant', { 
        state: { message: 'School registered successfully! Please log in with your credentials.' }
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="reg-container">
      <div className="reg-card" style={{maxWidth: '720px', margin: '40px auto'}}>
        <div className="reg-side-info" style={{padding: '40px'}}>
          <h2>Register Your School</h2>
          <p style={{marginTop: '12px', lineHeight: '1.6'}}>
            Create your school's financial management account. You will serve as the 
            <strong> Head Accountant</strong> — the sole representative of your school.
          </p>
          <div style={{marginTop: '24px', background: '#eef2ff', padding: '20px', borderRadius: '12px'}}>
            <h4 style={{color: '#0d233a', marginBottom: '8px'}}>What happens next?</h4>
            <ul style={{paddingLeft: '20px', color: '#475569'}}>
              <li style={{marginBottom: '8px'}}>✅ Your school is registered in the system</li>
              <li style={{marginBottom: '8px'}}>✅ You become the Head Accountant</li>
              <li style={{marginBottom: '8px'}}>✅ Add students, bank staff, and accountants</li>
              <li>✅ Only ONE head accountant per school allowed</li>
            </ul>
          </div>
        </div>

        <div className="reg-form-area" style={{padding: '40px'}}>
          <h3 style={{marginBottom: '24px', color: '#0d233a'}}>Head Accountant Details</h3>

          {error && (
            <div style={{
              padding: '12px 16px',
              borderRadius: '8px',
              marginBottom: '20px',
              background: '#fef2f2',
              color: '#dc2626',
              fontWeight: 600,
              fontSize: '0.9rem'
            }}>
              {error}
            </div>
          )}

          <form onSubmit={handleRegister}>
            <div className="reg-input-group">
              <label>Full Name</label>
              <input 
                type="text" 
                name="fullName"
                placeholder="Dr. John Doe" 
                value={formData.fullName}
                onChange={handleChange}
                required 
              />
            </div>

            <div className="reg-input-group">
              <label>Email Address</label>
              <input 
                type="email" 
                name="email"
                placeholder="head.accountant@school.edu" 
                value={formData.email}
                onChange={handleChange}
                required 
              />
            </div>

            <div className="reg-input-group">
              <label>Staff ID / License Number</label>
              <input 
                type="text" 
                name="staffId"
                placeholder="ACC-001" 
                value={formData.staffId}
                onChange={handleChange}
                required 
              />
            </div>

            <div className="reg-input-row">
              <div className="reg-input-group">
                <label>Password</label>
                <input 
                  type="password" 
                  name="password"
                  placeholder="Min. 6 characters" 
                  value={formData.password}
                  onChange={handleChange}
                  required 
                />
              </div>
              <div className="reg-input-group">
                <label>Confirm Password</label>
                <input 
                  type="password" 
                  name="confirmPassword"
                  placeholder="Re-enter password" 
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required 
                />
              </div>
            </div>

            <hr style={{margin: '24px 0', border: 'none', borderTop: '1px solid #e2e8f0'}} />
            <h3 style={{marginBottom: '20px', color: '#0d233a'}}>School Information</h3>

            <div className="reg-input-group">
              <label>School Name</label>
              <input 
                type="text" 
                name="schoolName"
                placeholder="e.g. University of Buea" 
                value={formData.schoolName}
                onChange={handleChange}
                required 
              />
            </div>

            <div className="reg-input-group">
              <label>School Address</label>
              <input 
                type="text" 
                name="schoolAddress"
                placeholder="Buea, Cameroon" 
                value={formData.schoolAddress}
                onChange={handleChange}
              />
            </div>

            <div className="reg-input-row">
              <div className="reg-input-group">
                <label>School Phone</label>
                <input 
                  type="text" 
                  name="schoolPhone"
                  placeholder="+237 6XX XXX XXX" 
                  value={formData.schoolPhone}
                  onChange={handleChange}
                />
              </div>
              <div className="reg-input-group">
                <label>School Email</label>
                <input 
                  type="email" 
                  name="schoolEmail"
                  placeholder="info@school.edu" 
                  value={formData.schoolEmail}
                  onChange={handleChange}
                />
              </div>
            </div>

            <button 
              type="submit" 
              className="reg-btn" 
              disabled={loading}
              style={{width: '100%', marginTop: '16px'}}
            >
              {loading ? 'Registering...' : 'Register School & Create Account'}
            </button>
          </form>

          <p className="login-link" style={{marginTop: '20px'}}>
            Already have an account? <Link to="/login/accountant">Login as Accountant</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default HeadAccountantRegister;
