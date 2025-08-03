import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import adminAuth from '../services/adminAuth';
import './Layout.css';

const Layout = ({ children, onLogout }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const adminData = adminAuth.getAdminData();

  const handleLogout = () => {
    adminAuth.logout();
    if (onLogout) onLogout();
    navigate('/login');
  };

  return (
    <div className="layout">
      <nav className="sidebar">
        <div className="sidebar-header">
          <h2>🍕 Admin Panel</h2>
        </div>
        <ul className="sidebar-nav">
          <li className={location.pathname === '/' ? 'active' : ''}>
            <Link to="/">📊 Dashboard</Link>
          </li>
          <li className={location.pathname === '/users' ? 'active' : ''}>
            <Link to="/users">👥 Users</Link>
          </li>
          <li className={location.pathname === '/restaurants' ? 'active' : ''}>
            <Link to="/restaurants">🏪 Restaurants</Link>
          </li>
          <li className={location.pathname === '/bookings' ? 'active' : ''}>
            <Link to="/bookings">📅 Bookings</Link>
          </li>
          <li className={location.pathname === '/menus' ? 'active' : ''}>
            <Link to="/menus">🍽️ Menus</Link>
          </li>
          <li className={location.pathname === '/payments' ? 'active' : ''}>
            <Link to="/payments">💳 Payments</Link>
          </li>
        </ul>
        <div className="sidebar-footer">
          <div className="admin-info">
            <span className="admin-name">👤 {adminData?.username || 'Admin'}</span>
            <button onClick={handleLogout} className="logout-btn">
              🚪 Logout
            </button>
          </div>
        </div>
      </nav>
      <main className="main-content">
        <header className="top-header">
          <h1>Food Booking Admin Panel</h1>
          <div className="header-actions">
            <span className="welcome-text">Welcome, {adminData?.username || 'Admin'}!</span>
            <button onClick={handleLogout} className="logout-header-btn">
              Logout
            </button>
          </div>
        </header>
        <div className="content-wrapper">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
