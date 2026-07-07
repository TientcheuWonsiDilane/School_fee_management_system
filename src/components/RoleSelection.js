import React from 'react';
import { useNavigate } from 'react-router-dom';
import './RoleSelection.css';

const RoleSelection = () => {
  const navigate = useNavigate();

  const roles = [
    {
      id: 'student',
      title: 'Student',
      icon: '🎓',
      description: 'Track your fees and download receipts. (Admin-registered account)',
      path: '/login/student'
    },
    {
      id: 'bank',
      title: 'Bank Staff',
      icon: '🏦',
      description: 'Verify deposits and update transaction records.',
      path: '/login/bank'
    },
    {
      id: 'accountant',
      title: 'Accountant',
      icon: '💼',
      description: 'Audit financial reports and manage school funds.',
      path: '/login/accountant'
    }
  ];

  return (
    <div className="role-container">
      <div className="role-header">
        <h1>Identity Portal</h1>
        <p>Please select your role to continue to the login page.</p>
      </div>

      <div className="role-grid">
        {roles.map((role) => (
          <div 
            key={role.id} 
            className="role-card"
            onClick={() => navigate(role.path)}
          >
            <div className="role-icon">{role.icon}</div>
            <h3>{role.title}</h3>
            <p>{role.description}</p>
            <button className="select-btn">Continue as {role.title}</button>
          </div>
        ))}
      </div>
      
      <button className="back-home" onClick={() => navigate('/')}>
        ← Back to Landing Page
      </button>
    </div>
  );
};

export default RoleSelection;
