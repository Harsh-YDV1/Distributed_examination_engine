import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Award, LogOut, BookOpen, CheckCircle, BarChart3, Sun, Moon } from 'lucide-react';

export default function Navbar({ activeTab, setActiveTab, theme, toggleTheme }) {
  const { user, isTeacher, logout } = useAuth();

  return (
    <header className="navbar" role="banner">
      <div className="container nav-wrapper">
        {/* Brand */}
        <div
          className="brand"
          onClick={() => setActiveTab('dashboard')}
          tabIndex={0}
          role="button"
          aria-label="ProctorPro Home"
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('dashboard')}
        >
          <div className="brand-icon" aria-hidden="true">
            <Award size={22} />
          </div>
          <div>
            <div className="brand-text">ProctorPro</div>
            <div className="brand-subtitle">Distributed Examination System</div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="nav-links" role="navigation" aria-label="Main Navigation">
          <button
            type="button"
            className={`nav-link ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
            aria-current={activeTab === 'dashboard' ? 'page' : undefined}
          >
            <BookOpen size={16} aria-hidden="true" />
            <span>{isTeacher ? 'Exams' : 'Available Exams'}</span>
          </button>

          {isTeacher && (
            <button
              type="button"
              className={`nav-link ${activeTab === 'questions' ? 'active' : ''}`}
              onClick={() => setActiveTab('questions')}
              aria-current={activeTab === 'questions' ? 'page' : undefined}
            >
              <CheckCircle size={16} aria-hidden="true" />
              <span>Question Bank</span>
            </button>
          )}

          <button
            type="button"
            className={`nav-link ${activeTab === 'evaluations' ? 'active' : ''}`}
            onClick={() => setActiveTab('evaluations')}
            aria-current={activeTab === 'evaluations' ? 'page' : undefined}
          >
            <BarChart3 size={16} aria-hidden="true" />
            <span>{isTeacher ? 'Evaluations & Analytics' : 'My Results'}</span>
          </button>
        </nav>

        {/* User Pill, Theme Toggle & Logout */}
        <div className="nav-actions">
          {/* Theme Toggle Button */}
          <button
            type="button"
            className="btn btn-secondary btn-icon"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {/* User Profile Badge */}
          <div className="user-pill" aria-label={`Logged in as ${user?.name || user?.email}`}>
            <div className="user-avatar" aria-hidden="true">
              {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
            </div>
            <div className="stack" style={{ gap: '2px' }}>
              <div style={{ fontSize: '0.85rem', fontWeight: 700, lineHeight: 1.1 }}>
                {user?.name || user?.email}
              </div>
              <span
                className={`badge ${isTeacher ? 'badge-warning' : 'badge-role'}`}
                style={{ fontSize: '0.65rem', padding: '1px 6px' }}
              >
                {user?.role || 'STUDENT'}
              </span>
            </div>
          </div>

          {/* Logout Button */}
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            onClick={logout}
            aria-label="Sign Out"
            title="Sign Out"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </header>
  );
}
