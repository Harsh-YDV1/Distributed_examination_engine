import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  ArrowRight,
  Sun,
  Moon,
  LogOut,
  BookOpen,
  X,
  Command,
} from 'lucide-react';
import { StatusPill } from '../ui';

export function CommandPalette({
  open,
  onClose,
  navItems = [],
  exams = [],
  onNavigate,
  onSelectExam,
  theme,
  toggleTheme,
  onLogout,
}) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [open]);

  const items = useMemo(() => {
    const list = [];

    navItems.forEach((nav) => {
      list.push({
        id: `nav-${nav.id}`,
        group: 'Navigation',
        label: nav.label,
        hint: nav.description || 'Switch view',
        icon: nav.icon,
        action: () => {
          onNavigate?.(nav.id);
          onClose();
        },
      });
    });

    exams.slice(0, 8).forEach((exam) => {
      list.push({
        id: `exam-${exam.id}`,
        group: 'Exams',
        label: exam.title,
        hint: `${exam.duration} mins • ${exam.status || 'PUBLISHED'}`,
        icon: BookOpen,
        badge: exam.status === 'PUBLISHED' ? 'Live' : 'Draft',
        action: () => {
          onSelectExam?.(exam);
          onClose();
        },
      });
    });

    list.push({
      id: 'action-theme',
      group: 'Preferences',
      label: `Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`,
      hint: 'Toggle color theme',
      icon: theme === 'dark' ? Sun : Moon,
      action: () => {
        toggleTheme?.();
        onClose();
      },
    });

    list.push({
      id: 'action-logout',
      group: 'Account',
      label: 'Sign Out',
      hint: 'End current session',
      icon: LogOut,
      action: () => {
        onLogout?.();
        onClose();
      },
    });

    const q = query.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q) ||
        (item.hint && item.hint.toLowerCase().includes(q))
    );
  }, [navItems, exams, query, theme, toggleTheme, onNavigate, onSelectExam, onLogout, onClose]);

  useEffect(() => {
    if (activeIndex >= items.length) {
      setActiveIndex(0);
    }
  }, [items.length, activeIndex]);

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (items.length ? (prev + 1) % items.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (items.length ? (prev - 1 + items.length) % items.length : 0));
    } else if (e.key === 'Enter' && items[activeIndex]) {
      e.preventDefault();
      items[activeIndex].action();
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="pp-overlay"
          style={{ alignItems: 'flex-start', paddingTop: '12vh' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Global Command Palette"
            className="pp-modal"
            style={{ maxWidth: '600px' }}
            initial={{ opacity: 0, scale: 0.98, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: -8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            onKeyDown={handleKeyDown}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '14px 16px',
                borderBottom: '1px solid var(--border-subtle)',
              }}
            >
              <Search size={18} aria-hidden="true" style={{ color: 'var(--text-muted)' }} />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                placeholder="Search exams, views, or quick actions..."
                aria-label="Search commands and exams"
                style={{
                  flex: 1,
                  border: 'none',
                  outline: 'none',
                  background: 'transparent',
                  color: 'var(--text-primary)',
                  fontSize: 'var(--text-sm)',
                }}
              />
              <button
                type="button"
                className="pp-btn pp-btn-ghost pp-btn-sm pp-btn-icon"
                onClick={onClose}
                aria-label="Close command palette"
              >
                <X size={16} />
              </button>
            </div>

            <div
              role="listbox"
              aria-label="Command results"
              style={{ maxHeight: '360px', overflowY: 'auto', padding: '8px' }}
            >
              {items.length === 0 ? (
                <div style={{ padding: '32px 16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 'var(--text-sm)' }}>
                  No matching commands or exams for &ldquo;{query}&rdquo;
                </div>
              ) : (
                items.map((item, idx) => {
                  const Icon = item.icon || Command;
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="option"
                      aria-selected={isActive}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={item.action}
                      style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '12px',
                        padding: '10px 12px',
                        borderRadius: 'var(--radius-md)',
                        border: 'none',
                        background: isActive ? 'var(--brand-tint)' : 'transparent',
                        color: 'var(--text-primary)',
                        cursor: 'pointer',
                        textAlign: 'left',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
                        <div
                          style={{
                            width: '32px',
                            height: '32px',
                            borderRadius: 'var(--radius-sm)',
                            background: isActive ? 'var(--brand-primary)' : 'var(--bg-surface-subtle)',
                            color: isActive ? '#ffffff' : 'var(--text-secondary)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                          }}
                        >
                          <Icon size={16} aria-hidden="true" />
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: 'var(--text-sm)', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {item.label}
                          </div>
                          <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                            {item.group} • {item.hint}
                          </div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                        {item.badge && (
                          <StatusPill variant={item.badge === 'Live' ? 'success' : 'warning'}>
                            {item.badge}
                          </StatusPill>
                        )}
                        <ArrowRight size={14} style={{ color: 'var(--text-muted)' }} aria-hidden="true" />
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            <div
              style={{
                padding: '10px 16px',
                borderTop: '1px solid var(--border-subtle)',
                background: 'var(--bg-surface-subtle)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: '11px',
                color: 'var(--text-muted)',
              }}
            >
              <span>Navigate with ↑ ↓ arrows • Enter to select</span>
              <span>Esc to close</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default CommandPalette;
