import React from 'react';
import { Link } from 'react-router-dom';
import './StudentRegister.css';

const StudentRegister = () => {
  return (
    <div className="reg-container">
      <div className="reg-card" style={{maxWidth: '500px', margin: '0 auto'}}>
        <div className="reg-side-info" style={{padding: '40px'}}>
          <h2>Registration Notice</h2>
          <div style={{marginTop: '20px'}}>
            <p style={{fontSize: '1.1rem', lineHeight: '1.6'}}>
              Student accounts can only be created by the School Administration 
              (Head Accountant).
            </p>
            <ul className="benefits-list">
              <li>✅ Contact the bursary office</li>
              <li>✅ Provide your details to staff</li>
              <li>✅ Receive your login credentials</li>
            </ul>
          </div>
        </div>
        <div className="reg-form-area" style={{padding: '40px', textAlign: 'center'}}>
          <h3 style={{marginBottom: '20px'}}>Already have an account?</h3>
          <Link to="/login/student" className="reg-btn" style={{
            display: 'inline-block',
            textDecoration: 'none',
            textAlign: 'center',
            padding: '16px 40px',
            background: '#3b82f6',
            color: 'white',
            borderRadius: '12px',
            fontWeight: 700,
            fontSize: '1.1rem'
          }}>
            Login Here
          </Link>
          <p className="login-link" style={{marginTop: '20px'}}>
            Default password: <strong>000000</strong>
          </p>
        </div>
      </div>
    </div>
  );
};

export default StudentRegister;
