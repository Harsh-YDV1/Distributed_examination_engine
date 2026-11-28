import React, { useState, useEffect, useRef } from 'react';
import {
  ShieldCheck,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
  Search,
  Bell,
  Sun,
  Moon,
  LogOut,
  ChevronDown,
  CheckCheck,
  User as UserIcon,
} from 'lucide-react';
import { Tooltip, StatusPill, Button } from '../ui';
import CommandPalette from './CommandPalette';

const SIDEBAR_STORAGE_KEY = 'proctorpro_sidebar_collapsed';

export function AppShell({
  navItems = [],
  activeNav,
  onNavigate,
  theme,
  toggleTheme,
  user,
  isTeacher,
  onLogout,
  exams = [],
  onSelectExam,
  notifications = [],
  onMarkAllRead,
  children,
}) {
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const notifRef = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_STORAGE_KEY, String(collapsed));
    } catch {
      // Ignore storage error
    }
  }, [collapsed]);

  // Global Ctrl+K / Cmd+K shortcut
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setMobileOpen(false);
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Outside click to close popovers
  useEffect(() => {
    const onDocClick = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleNavClick = (id) => {
    onNavigate(id);
    setMobileOpen(false);
  };

  const initials = (user?.name || user?.email || 'U')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="pp-shell">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* Mobile Drawer Backdrop */}
      {mobileOpen && (
        <div
          className="pp-sidebar-backdrop"
          aria-hidden="true"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Collapsible Sidebar */}
      <aside
        className={[
          'pp-sidebar',
          collapsed ? 'collapsed' : '',
          mobileOpen ? 'mobile-open' : '',
        ]
          .filter(Boolean)
          .join(' ')}
        aria-label="Primary Sidebar"
      >
        <div className="pp-sidebar-header">
          <button
            type="button"
            className="pp-brand"
            onClick={() => handleNavClick(navItems[0]?.id || 'dashboard')}
            aria-label="Proctor Pro Home"
          >
            <div className="pp-brand-mark" aria-hidden="true">
              <ShieldCheck size={20} />
            </div>
            {(!collapsed || mobileOpen) && (
              <div style={{ minWidth: 0 }}>
                <div className="pp-brand-title">Proctor Pro</div>
                <div className="pp-brand-sub">Assessment Suite</div>
              </div>
            )}
          </button>

          {mobileOpen && (
            <button
              type="button"
              className="pp-btn pp-btn-ghost pp-btn-sm pp-btn-icon"
              style={{ color: '#ffffff' }}
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation drawer"
            >
              <X size={18} />
            </button>
          )}
        </div>

        <nav className="pp-sidebar-nav" aria-label="Main Navigation">
          {(!collapsed || mobileOpen) && (
            <div className="pp-sidebar-section-label">
              {isTeacher ? 'Proctor & Admin' : 'Student Portal'}
            </div>
          )}

          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeNav === item.id;
            const button = (
              <button
                key={item.id}
                type="button"
                className={`pp-nav-item ${isActive ? 'active' : ''}`}
                onClick={() => handleNavClick(item.id)}
                aria-current={isActive ? 'page' : undefined}
              >
                <Icon size={18} aria-hidden="true" style={{ flexShrink: 0 }} />
                {(!collapsed || mobileOpen) && (
                  <span style={{ flex: 1 }}>{item.label}</span>
                )}
                {(!collapsed || mobileOpen) && item.badgeCount > 0 && (
                  <span
                    className="tabular-nums"
                    style={{
                      fontSize: '11px',
                      fontWeight: 700,
                      padding: '1px 7px',
                      borderRadius: 'var(--radius-full)',
                      background: isActive ? 'var(--blue-500)' : 'rgba(255,255,255,0.14)',
                      color: '#ffffff',
                    }}
                  >
                    {item.badgeCount}
                  </span>
                )}
              </button>
            );

            if (collapsed && !mobileOpen) {
              return (
                <Tooltip key={item.id} content={item.label} side="right">
                  {button}
                </Tooltip>
              );
            }
            return button;
          })}
        </nav>

        <div className="pp-sidebar-footer">
          <Tooltip
            content={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            side="right"
            disabled={!collapsed}
          >
            <button
              type="button"
              className="pp-nav-item pp-desktop-collapse-btn"
              onClick={() => setCollapsed((c) => !c)}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-expanded={!collapsed}
            >
              {collapsed ? (
                <PanelLeftOpen size={18} aria-hidden="true" />
              ) : (
                <>
                  <PanelLeftClose size={18} aria-hidden="true" />
                  <span>Collapse Sidebar</span>
                </>
              )}
            </button>
          </Tooltip>
        </div>
      </aside>

      {/* Main Content Column */}
      <div
        className={`pp-main-wrapper ${collapsed ? 'sidebar-collapsed' : ''}`}
      >
        {/* Top Bar */}
        <header className="pp-topbar" role="banner">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1, minWidth: 0 }}>
            <Button
              variant="secondary"
              size="sm"
              iconOnly
              className="pp-mobile-menu-btn"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={18} />
            </Button>

            <button
              type="button"
              className="pp-search-trigger"
              onClick={() => setCmdOpen(true)}
              aria-label="Open global search and command palette (Ctrl+K)"
            >
              <Search size={16} aria-hidden="true" />
              <span className="pp-search-text-long" style={{ flex: 1, textAlign: 'left' }}>
                Search exams, candidates, or actions...
              </span>
              <span className="pp-kbd">Ctrl K</span>
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {/* Theme Toggle */}
            <Tooltip
              content={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              side="bottom"
            >
              <Button
                variant="secondary"
                size="sm"
                iconOnly
                onClick={toggleTheme}
                aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              >
                {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
              </Button>
            </Tooltip>

            {/* Notifications Popover */}
            <div ref={notifRef} style={{ position: 'relative' }}>
              <Button
                variant="secondary"
                size="sm"
                iconOnly
                onClick={() => {
                  setNotifOpen((o) => !o);
                  setProfileOpen(false);
                }}
                aria-label={`Notifications${unreadCount ? ` (${unreadCount} unread)` : ''}`}
                aria-expanded={notifOpen}
              >
                <Bell size={16} />
                {unreadCount > 0 && (
                  <span
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      top: '5px',
                      right: '5px',
                      width: '8px',
                      height: '8px',
                      borderRadius: '50%',
                      background: 'var(--status-danger-solid)',
                      border: '2px solid var(--bg-surface)',
                    }}
                  />
                )}
              </Button>

              {notifOpen && (
                <div
                  className="pp-popover"
                  role="region"
                  aria-label="Notifications list"
                  style={{ width: '320px' }}
                >
                  <div
                    style={{
                      padding: '12px 14px',
                      borderBottom: '1px solid var(--border-subtle)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <strong style={{ fontSize: 'var(--text-sm)' }}>Notifications</strong>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        className="pp-btn pp-btn-ghost pp-btn-sm"
                        onClick={onMarkAllRead}
                      >
                        <CheckCheck size={14} />
                        <span>Mark all read</span>
                      </button>
                    )}
                  </div>
                  <div style={{ maxHeight: '280px', overflowY: 'auto' }}>
                    {notifications.length === 0 ? (
                      <div style={{ padding: '24px 16px', textAlign: 'center', fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                        All caught up. No new alerts.
                      </div>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n.id}
                          style={{
                            padding: '10px 14px',
                            borderBottom: '1px solid var(--border-subtle)',
                            background: n.read ? 'transparent' : 'var(--brand-tint)',
                          }}
                        >
                          <div style={{ fontSize: 'var(--text-xs)', fontWeight: 600, color: 'var(--text-primary)' }}>
                            {n.title}
                          </div>
                          <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                            {n.message}
                          </div>
                          <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                            {n.time}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Dropdown */}
            <div ref={profileRef} style={{ position: 'relative' }}>
              <button
                type="button"
                className="pp-btn pp-btn-secondary pp-btn-sm"
                style={{ padding: '4px 10px 4px 4px', gap: '8px' }}
                onClick={() => {
                  setProfileOpen((o) => !o);
                  setNotifOpen(false);
                }}
                aria-expanded={profileOpen}
                aria-label="Account menu"
              >
                <span
                  aria-hidden="true"
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--brand-navy)',
                    color: '#ffffff',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '11px',
                    fontWeight: 700,
                  }}
                >
                  {initials}
                </span>
                <span
                  style={{
                    fontSize: 'var(--text-xs)',
                    fontWeight: 600,
                    maxWidth: '120px',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {user?.name || user?.email}
                </span>
                <ChevronDown size={14} aria-hidden="true" style={{ color: 'var(--text-muted)' }} />
              </button>

              {profileOpen && (
                <div className="pp-popover" role="menu" aria-label="User profile options">
                  <div style={{ padding: '12px 14px', borderBottom: '1px solid var(--border-subtle)' }}>
                    <div style={{ fontSize: 'var(--text-sm)', fontWeight: 700 }}>
                      {user?.name || 'User'}
                    </div>
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginBottom: '8px' }}>
                      {user?.email}
                    </div>
                    <StatusPill variant={isTeacher ? 'info' : 'neutral'} icon={UserIcon}>
                      {user?.role || 'STUDENT'}
                    </StatusPill>
                  </div>
                  <div style={{ padding: '6px' }}>
                    <button
                      type="button"
                      role="menuitem"
                      className="pp-btn pp-btn-ghost pp-btn-sm"
                      style={{ width: '100%', justifyContent: 'flex-start', color: 'var(--status-danger-text)' }}
                      onClick={() => {
                        setProfileOpen(false);
                        onLogout();
                      }}
                    >
                      <LogOut size={14} />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main id="main-content" className="pp-main-content" tabIndex={-1}>
          {children}
        </main>
      </div>

      {/* Command Palette (Ctrl+K) */}
      <CommandPalette
        open={cmdOpen}
        onClose={() => setCmdOpen(false)}
        navItems={navItems}
        exams={exams}
        onNavigate={onNavigate}
        onSelectExam={onSelectExam}
        theme={theme}
        toggleTheme={toggleTheme}
        onLogout={onLogout}
      />
    </div>
  );
}

export default AppShell;
