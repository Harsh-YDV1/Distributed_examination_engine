import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShieldCheck,
  ArrowRight,
  Eye,
  EyeOff,
  CheckCircle2,
  Sun,
  Moon,
  User,
  AlertCircle,
  GraduationCap,
} from 'lucide-react';
import { Button, Input, StatusPill, Tabs } from './ui';

export default function AuthModal({ onToast, theme, toggleTheme }) {
  const { login, register, loading } = useAuth();
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register'
  const isRegister = authMode === 'register';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState('STUDENT');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      if (isRegister) {
        if (!name.trim()) throw new Error('Please enter your full name');
        if (!email.trim() || !email.includes('@')) throw new Error('Please provide a valid email address');
        if (password.length < 4) throw new Error('Password must be at least 4 characters');

        await register(name, email, password, role);
        onToast('Registration successful! Logging in...', 'success');
        await login(email, password);
      } else {
        await login(email, password);
        onToast('Welcome back to Proctor Pro!', 'success');
      }
    } catch (err) {
      setError(err.message || 'Authentication failed');
    }
  };

  const quickFill = (demoRole) => {
    setError('');
    setAuthMode('login');
    if (demoRole === 'TEACHER') {
      setName('Prof. Alan Turing');
      setEmail('teacher@exam.com');
      setPassword('teacher123');
      setRole('TEACHER');
    } else {
      setName('Alice Student');
      setEmail('student@exam.com');
      setPassword('student123');
      setRole('STUDENT');
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'var(--bg-canvas)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 'var(--space-3)',
        position: 'relative',
      }}
    >
      {/* Top-right Theme Toggle */}
      <div style={{ position: 'fixed', top: '20px', right: '20px', zIndex: 50 }}>
        <Button
          variant="secondary"
          size="sm"
          iconOnly
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        </Button>
      </div>

      <motion.div
        className="pp-card"
        style={{
          width: '100%',
          maxWidth: '920px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          overflow: 'hidden',
          boxShadow: 'var(--shadow-lg)',
        }}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      >
        {/* Left Brand Panel (Deep Navy #0B1B3F) */}
        <div
          style={{
            background: 'linear-gradient(155deg, #0B1B3F 0%, #132856 65%, #1844BD 100%)',
            color: '#FFFFFF',
            padding: 'var(--space-5)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: 'var(--space-4)',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: 'var(--space-4)' }}>
              <div
                style={{
                  width: '42px',
                  height: '42px',
                  borderRadius: 'var(--radius-md)',
                  background: '#2F6BFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 6px 18px rgba(47, 107, 255, 0.4)',
                }}
                aria-hidden="true"
              >
                <ShieldCheck size={22} color="#FFFFFF" />
              </div>
              <div>
                <div style={{ fontSize: 'var(--text-lg)', fontWeight: 800, color: '#FFFFFF' }}>
                  Proctor Pro
                </div>
                <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.7)', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                  Enterprise Examination Suite
                </div>
              </div>
            </div>

            <h1 style={{ fontSize: 'var(--text-2xl)', fontWeight: 800, color: '#FFFFFF', lineHeight: 1.2, marginBottom: '12px' }}>
              Trusted online exams, live proctoring &amp; automated grading.
            </h1>
            <p style={{ fontSize: 'var(--text-sm)', color: 'rgba(255,255,255,0.8)', lineHeight: 1.6 }}>
              Built on a distributed microservices architecture with anti-leak question delivery, AI-assisted rubric evaluation, and real-time candidate monitoring.
            </p>
          </div>

          <div className="stack stack-sm">
            {[
              'Pre-exam hardware & network verification',
              'Live webcam proctoring & integrity timeline',
              'Real-time evaluation engine & analytics',
            ].map((item) => (
              <div
                key={item}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  fontSize: 'var(--text-xs)',
                  color: 'rgba(255,255,255,0.9)',
                }}
              >
                <CheckCircle2 size={15} color="#6EE7B7" aria-hidden="true" style={{ flexShrink: 0 }} />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Form Panel */}
        <div style={{ padding: 'var(--space-5)', background: 'var(--bg-surface)' }}>
          <div style={{ marginBottom: 'var(--space-3)' }}>
            <Tabs
              ariaLabel="Authentication Mode"
              activeTab={authMode}
              onChange={(tab) => {
                setAuthMode(tab);
                setError('');
              }}
              tabs={[
                { id: 'login', label: 'Sign In' },
                { id: 'register', label: 'Create Account' },
              ]}
            />
          </div>

          <AnimatePresence mode="wait">
            {error && (
              <motion.div
                key="auth-error"
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                role="alert"
                style={{
                  marginBottom: 'var(--space-2)',
                  padding: '10px 12px',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--status-danger-bg)',
                  border: '1px solid var(--status-danger-border)',
                  color: 'var(--status-danger-text)',
                  fontSize: 'var(--text-xs)',
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <AlertCircle size={15} aria-hidden="true" style={{ flexShrink: 0 }} />
                <span>{error}</span>
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleSubmit} className="stack stack-md">
            {isRegister && (
              <Input
                id="register-name"
                label="Full Name"
                type="text"
                placeholder="e.g. Jane Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            )}

            <Input
              id="auth-email"
              label="Email Address"
              type="email"
              placeholder="name@institution.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <Input
              id="auth-password"
              label="Password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              rightSlot={
                <Button
                  variant="ghost"
                  size="sm"
                  iconOnly
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </Button>
              }
            />

            {isRegister && (
              <div className="pp-field">
                <span className="pp-label">Select Role</span>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <button
                    type="button"
                    onClick={() => setRole('STUDENT')}
                    aria-pressed={role === 'STUDENT'}
                    style={{
                      padding: '12px',
                      borderRadius: 'var(--radius-md)',
                      border: `1.5px solid ${role === 'STUDENT' ? 'var(--brand-primary)' : 'var(--border-subtle)'}`,
                      background: role === 'STUDENT' ? 'var(--brand-tint)' : 'var(--bg-surface)',
                      color: 'var(--text-primary)',
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    <User size={18} style={{ color: 'var(--brand-primary)', marginBottom: '4px' }} aria-hidden="true" />
                    <div style={{ fontSize: 'var(--text-xs)', fontWeight: 700 }}>Student</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Take assessments</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRole('TEACHER')}
                    aria-pressed={role === 'TEACHER'}
                    style={{
                      padding: '12px',
                      borderRadius: 'var(--radius-md)',
                      border: `1.5px solid ${role === 'TEACHER' ? 'var(--brand-primary)' : 'var(--border-subtle)'}`,
                      background: role === 'TEACHER' ? 'var(--brand-tint)' : 'var(--bg-surface)',
                      color: 'var(--text-primary)',
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    <GraduationCap size={18} style={{ color: 'var(--brand-primary)', marginBottom: '4px' }} aria-hidden="true" />
                    <div style={{ fontSize: 'var(--text-xs)', fontWeight: 700 }}>Teacher / Proctor</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Author &amp; monitor</div>
                  </button>
                </div>
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={loading}
              style={{ width: '100%', marginTop: '4px' }}
            >
              <span>{loading ? 'Authenticating...' : isRegister ? 'Create Account' : 'Sign In to Workspace'}</span>
              <ArrowRight size={16} aria-hidden="true" />
            </Button>
          </form>

          <div
            style={{
              marginTop: 'var(--space-3)',
              paddingTop: 'var(--space-2)',
              borderTop: '1px solid var(--border-subtle)',
            }}
          >
            <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Quick Demo Access
            </div>
            <div className="cluster">
              <button
                type="button"
                className="pp-btn pp-btn-secondary pp-btn-sm"
                onClick={() => quickFill('STUDENT')}
              >
                <StatusPill variant="info" icon={User}>Student Demo</StatusPill>
              </button>
              <button
                type="button"
                className="pp-btn pp-btn-secondary pp-btn-sm"
                onClick={() => quickFill('TEACHER')}
              >
                <StatusPill variant="warning" icon={GraduationCap}>Teacher / Proctor Demo</StatusPill>
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
