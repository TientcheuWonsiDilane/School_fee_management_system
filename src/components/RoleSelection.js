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
      description: 'Track your fees, view payment history, and download receipts.',
      path: '/login/student',
      note: 'Login only'
    },
    {
      id: 'bank',
      title: 'Bank Staff',
      icon: '🏦',
      description: 'Record deposits, verify payments, and manage transactions.',
      path: '/login/bank',
      note: 'Login only'
    },
    {
      id: 'accountant',
      title: 'Accountant',
      icon: '💼',
      description: 'Oversee finances, verify payments, or register your school.',
      path: '/login/accountant',
      note: 'Login / Register School'
    }
  ];

  return (
    <div className="role-container">
      <div className="role-header">
        <h1>Identity Portal</h1>
        <p>Please select your role to continue.</p>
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
            <div className="role-note">{role.note}</div>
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
