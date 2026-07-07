import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Header.css';

const Header = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getDashboardLink = () => {
    if (!user) return '/select-role';
    switch (user.role) {
      case 'student': return '/student-dashboard';
      case 'bank': return '/bank-dashboard';
      case 'accountant': return '/accountant-dashboard';
      case 'admin': return '/admin-dashboard';
      default: return '/select-role';
    }
  };

  return (
    <header className="main-header">
      <div className="header-container">
        <div className="logo">
          <Link to="/">UniPay<span>System</span></Link>
        </div>

        <div className="search-container">
          <input 
            type="text" 
            placeholder="Search transactions, IDs..." 
            className="search-input"
          />
          <button className="search-btn">🔍</button>
        </div>

        <nav className="nav-links">
          <Link to="/">Home</Link>
          <Link to="/about">About</Link>
          <Link to="/contact">Contact</Link>
          {isAuthenticated ? (
            <>
              <Link to={getDashboardLink()} className="dashboard-link">
                Dashboard
              </Link>
              <span className="user-badge">
                {user?.fullName?.split(' ')[0] || 'User'}
              </span>
              <button onClick={handleLogout} className="logout-btn">
                Logout
              </button>
            </>
          ) : (
            <Link to="/select-role" className="login-btn">Login</Link>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Header;
