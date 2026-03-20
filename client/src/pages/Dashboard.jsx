import React, { useState } from 'react';
import { Navigate }        from 'react-router-dom';
import { useAuth }         from '../context/AuthContext';

// Layout & Feature Components
import Navbar        from '../components/Navbar';
import Generator     from '../components/Generator';
import Chatbot       from '../components/Chatbot';
import LogoGenerator from '../components/LogoGenerator';

import './Dashboard.css';

const Dashboard = () => {
  // Track which tab is currently active
  const [activeTab, setActiveTab] = useState('generator');
  const { user, loading } = useAuth();

  // Show loading screen while verifying JWT token
  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        <p>Loading…</p>
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (!user) return <Navigate to="/" replace />;

  return (
    <div className="dashboard">
      {/* Top Navigation Bar */}
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Main Content — render active tab */}
      <main className="dashboard-main">
        {activeTab === 'generator' && <Generator />}
        {activeTab === 'logo'      && <LogoGenerator />}
        {activeTab === 'icp'       && <Chatbot />}
      </main>
    </div>
  );
};

export default Dashboard;