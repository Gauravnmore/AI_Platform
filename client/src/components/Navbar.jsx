import React from 'react';
import { useAuth }  from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import toast from 'react-hot-toast';
import './Navbar.css';

const Navbar = ({ activeTab, setActiveTab }) => {
  const { user, logout }       = useAuth();
  const { theme, toggleTheme } = useTheme();

  // Handle logout and show confirmation toast
  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
  };

  // Generate initials from user's name for avatar
  const initials = user?.name
    ? user.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
    : 'U';

  return (
    <nav className="navbar">

      {/* Logo & Brand */}
      <div className="nav-logo">
        <span className="nav-spark">✦</span>
        <div>
          <span className="nav-brand">AI Platform</span>
          <div className="nav-company">SmartGenesis</div>
        </div>
      </div>

      {/* Center Navigation Tabs */}
      <div className="nav-tabs">
        <button
          className={`nav-tab ${activeTab === 'generator' ? 'active' : ''}`}
          onClick={() => setActiveTab('generator')}
        >
          <span>🌐</span> Website Generator
        </button>
        <button
          className={`nav-tab ${activeTab === 'logo' ? 'active' : ''}`}
          onClick={() => setActiveTab('logo')}
        >
          <span>🎨</span> Logo Generator
        </button>
        <button
          className={`nav-tab ${activeTab === 'icp' ? 'active' : ''}`}
          onClick={() => setActiveTab('icp')}
        >
          <span>🎯</span> ICP Agent
        </button>
      </div>

      {/* Right Side — Theme toggle, User info, Logout */}
      <div className="nav-right">

        {/* Dark / Light Mode Toggle */}
        <button
          className="theme-toggle"
          onClick={toggleTheme}
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>

        {/* User Avatar & Name */}
        <div className="user-chip">
          <div className="user-av">{initials}</div>
          <span className="user-name">{user?.name?.split(' ')[0]}</span>
        </div>

        {/* Logout Button */}
        <button className="btn-logout" onClick={handleLogout}>
          Logout
        </button>

      </div>
    </nav>
  );
};

export default Navbar;