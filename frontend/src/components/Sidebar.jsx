import { useState, useEffect } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { fetchHealthStatus } from '../services/api';
import {
  DashboardIcon,
  BriefcaseIcon,
  PlusIcon,
  MenuIcon,
  CloseIcon,
  SparklesIcon,
  ClipboardCheckIcon,
} from './Icons';

const Sidebar = ({ isOpen, onToggle, onClose }) => {
  const [systemStatus, setSystemStatus] = useState('checking'); // 'online' | 'degraded' | 'offline' | 'checking'

  useEffect(() => {
    let active = true;

    const checkHealth = async () => {
      try {
        const res = await fetchHealthStatus();
        if (!active) return;
        setSystemStatus(res.database === 'connected' ? 'online' : 'degraded');
      } catch {
        if (active) setSystemStatus('offline');
      }
    };

    checkHealth();
    const interval = setInterval(checkHealth, 30000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  const statusMeta = {
    online: { label: 'MongoDB Connected', className: 'status-online' },
    degraded: { label: 'DB Reconnecting...', className: 'status-degraded' },
    offline: { label: 'API Offline', className: 'status-offline' },
    checking: { label: 'Checking API...', className: 'status-checking' },
  }[systemStatus];

  const navItems = [
    { to: '/', label: 'Dashboard', icon: <DashboardIcon size={18} />, end: true },
    { to: '/applications', label: 'Applications', icon: <BriefcaseIcon size={18} />, end: true },
    { to: '/applications/new', label: 'Add Application', icon: <PlusIcon size={18} /> },
    { to: '/ats-analyzer', label: 'ATS Analyzer', icon: <SparklesIcon size={18} /> },
    { to: '/assignments', label: 'Assignments', icon: <ClipboardCheckIcon size={18} /> },
  ];

  return (
    <>
      {/* Mobile top bar */}
      <header className="mobile-topbar">
        <Link to="/" className="mobile-brand" onClick={onClose}>
          <span className="brand-mark" style={{ width: 32, height: 32, fontSize: '0.9rem' }}>
            TH
          </span>
          <span>TrackHire</span>
        </Link>
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onToggle}
          aria-label="Open navigation menu"
        >
          <MenuIcon />
        </button>
      </header>

      {/* Backdrop overlay on mobile */}
      {isOpen && (
        <div
          className="sidebar-backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Persistent Sidebar */}
      <aside className={`sidebar ${isOpen ? 'open' : ''}`} aria-label="Main navigation">
        <div className="sidebar-brand">
          <span className="brand-mark">TH</span>
          <div>
            <div className="brand-name">TrackHire</div>
            <span className="brand-tagline">Job Application Tracker</span>
          </div>
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <CloseIcon />
          </button>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section-label">Menu</div>
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onClose}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              {item.icon}
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <Link
            to="/applications/new"
            className="btn btn-primary sidebar-cta"
            onClick={onClose}
          >
            <PlusIcon size={16} />
            New Application
          </Link>
          <div className="system-status-pill" title="Live backend & database health">
            <span className={`pulse-dot ${statusMeta.className}`} aria-hidden="true" />
            <span>{statusMeta.label}</span>
          </div>
          <div className="sidebar-tip">
            Tip: Press <kbd className="kbd">/</kbd> on Applications to jump straight into search.
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
