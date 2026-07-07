import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, roles }) => {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
        <div style={{ fontSize: '1.2rem', color: '#64748b' }}>Loading...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/select-role" replace />;
  }

  if (roles && user && !roles.includes(user.role)) {
    // Redirect to their own dashboard
    const dashboardMap = {
      student: '/student-dashboard',
      bank: '/bank-dashboard',
      accountant: '/accountant-dashboard',
      admin: '/admin-dashboard',
    };
    return <Navigate to={dashboardMap[user.role] || '/'} replace />;
  }

  return children;
};

export default ProtectedRoute;
