import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import AppShell from './components/layout/AppShell';
import AuthModal from './components/AuthModal';
import TeacherDashboard from './components/TeacherDashboard';
import StudentDashboard from './components/StudentDashboard';
import ExamTakingView from './components/ExamTakingView';
import EvaluationResultView from './components/EvaluationResultView';
import { ToastContainer } from './components/ui/Toast';
import { api } from './api/client';
import {
  LayoutDashboard,
  Video,
  CheckSquare,
  BarChart3,
  BookOpen,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

function MainApp({ theme, toggleTheme }) {
  const { user, isAuthenticated, isTeacher, logout } = useAuth();

  // Navigation & Sub-views
  const [activeTab, setActiveTab] = useState('dashboard');
  const [activeExam, setActiveExam] = useState(null);
  const [activeResult, setActiveResult] = useState(null);
  const [examsList, setExamsList] = useState([]);

  // Toast Notification System
  const [toasts, setToasts] = useState([]);

  // Mock initial notifications for Proctor Pro Topbar
  const [notifications, setNotifications] = useState([
    {
      id: 'n-1',
      title: 'Proctor Alert: Marcus Vance',
      message: 'Tab switch and window unfocus detected (14s)',
      time: '2 mins ago',
      read: false,
    },
    {
      id: 'n-2',
      title: 'Automated Scoring Complete',
      message: 'Sarah Chen completed Distributed Systems exam (92%)',
      time: '15 mins ago',
      read: false,
    },
    {
      id: 'n-3',
      title: 'New Assessment Published',
      message: 'Distributed Systems & Cloud SOA is now live for students',
      time: '1 hour ago',
      read: true,
    },
  ]);

  const addToast = (message, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    addToast('All notifications marked as read', 'success');
  };

  // Pre-load exam list for Ctrl+K command palette
  useEffect(() => {
    if (!isAuthenticated) return;
    api.exams
      .getAll()
      .then((data) => setExamsList(data || []))
      .catch(() => {});
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return (
      <div className="pp-shell" style={{ justifyContent: 'center' }}>
        <AuthModal onToast={addToast} theme={theme} toggleTheme={toggleTheme} />
        <ToastContainer toasts={toasts} onDismiss={removeToast} />
      </div>
    );
  }

  // Active Exam Session Screen (Distraction-Free)
  if (activeExam) {
    return (
      <div className="pp-shell" style={{ display: 'block', background: 'var(--bg-canvas)' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '16px' }}>
          <ExamTakingView
            exam={activeExam}
            onExamCompleted={(result) => {
              setActiveExam(null);
              setActiveResult(result);
            }}
            onCancel={() => setActiveExam(null)}
            onToast={addToast}
          />
        </div>
        <ToastContainer toasts={toasts} onDismiss={removeToast} />
      </div>
    );
  }

  // Sidebar navigation items
  const navItems = isTeacher
    ? [
        {
          id: 'dashboard',
          label: 'Assessments',
          icon: LayoutDashboard,
          description: 'KPI overview & exams table',
        },
        {
          id: 'monitoring',
          label: 'Live Proctoring',
          icon: Video,
          description: 'Live webcam grid & flag timeline',
          badgeCount: 2,
        },
        {
          id: 'questions',
          label: 'Question Bank',
          icon: CheckSquare,
          description: 'MCQ authoring & live preview',
        },
        {
          id: 'evaluations',
          label: 'Evaluations',
          icon: BarChart3,
          description: 'Graded papers & analytics curve',
        },
      ]
    : [
        {
          id: 'dashboard',
          label: 'Examinations',
          icon: BookOpen,
          description: 'Active assessments ready for taking',
        },
        {
          id: 'evaluations',
          label: 'My Scorecards',
          icon: BarChart3,
          description: 'Reviewable papers & verified keys',
        },
      ];

  return (
    <AppShell
      navItems={navItems}
      activeNav={activeTab}
      onNavigate={(id) => {
        setActiveResult(null);
        setActiveTab(id);
      }}
      theme={theme}
      toggleTheme={toggleTheme}
      user={user}
      isTeacher={isTeacher}
      onLogout={logout}
      exams={examsList}
      onSelectExam={(exam) => {
        if (!isTeacher) {
          setActiveExam(exam);
        } else {
          setActiveTab('dashboard');
        }
      }}
      notifications={notifications}
      onMarkAllRead={markAllNotificationsRead}
    >
      <AnimatePresence mode="wait">
        {activeResult ? (
          <motion.div
            key="scorecard-view"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
          >
            <EvaluationResultView
              evaluation={activeResult}
              onBackToDashboard={() => setActiveResult(null)}
            />
          </motion.div>
        ) : isTeacher ? (
          <motion.div
            key={`teacher-${activeTab}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
          >
            <TeacherDashboard
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              onToast={addToast}
            />
          </motion.div>
        ) : (
          <motion.div
            key={`student-${activeTab}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
          >
            <StudentDashboard
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              onStartExam={(exam) => setActiveExam(exam)}
              onViewResult={(res) => setActiveResult(res)}
              onToast={addToast}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <ToastContainer toasts={toasts} onDismiss={removeToast} />
    </AppShell>
  );
}

export default function App() {
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem('proctorpro_theme');
      if (saved) return saved;
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('proctorpro_theme', theme);
    } catch {
      // Ignore
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  return (
    <AuthProvider>
      <MainApp theme={theme} toggleTheme={toggleTheme} />
    </AuthProvider>
  );
}
