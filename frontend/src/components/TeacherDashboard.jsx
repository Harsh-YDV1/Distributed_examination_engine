import React, { useState, useEffect } from 'react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import {
  Plus, Edit2, Trash2, CheckCircle2, Eye, FileText,
  Clock, CheckSquare, BarChart, Users,
  Video, AlertTriangle, Play, Pause, XOctagon,
  Activity, Radio
} from 'lucide-react';
import {
  ResponsiveContainer, BarChart as RechartsBar, Bar, XAxis, YAxis, Tooltip, CartesianGrid
} from 'recharts';
import {
  Card, CardHeader, CardTitle, CardDescription,
  Button, StatusPill, Input, Select, Textarea,
  Modal, Drawer, Table, AnimatedCounter, Sparkline, EmptyState
} from './ui';

// Mock live proctor candidates for the monitoring grid
const INITIAL_CANDIDATES = [
  {
    id: 'c-1',
    name: 'Sarah Chen',
    email: 'sarah.chen@university.edu',
    examTitle: 'Distributed Systems & Cloud SOA',
    examId: 1,
    status: 'ACTIVE',
    riskScore: 12,
    riskLevel: 'LOW',
    webcamUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
    flags: [
      { id: 'f-1', time: '10:42 AM', type: 'EYE_GAZE', label: 'Brief look away (left)', severity: 'LOW' },
      { id: 'f-2', time: '10:55 AM', type: 'AUDIO', label: 'Low background murmur detected', severity: 'LOW' },
    ],
  },
  {
    id: 'c-2',
    name: 'Marcus Vance',
    email: 'marcus.v@university.edu',
    examTitle: 'Advanced Database Systems',
    examId: 2,
    status: 'ACTIVE',
    riskScore: 78,
    riskLevel: 'HIGH',
    webcamUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80',
    flags: [
      { id: 'f-3', time: '10:30 AM', type: 'TAB_SWITCH', label: 'Unfocus browser window (14s)', severity: 'HIGH' },
      { id: 'f-4', time: '10:48 AM', type: 'FACE_LOST', label: 'No face detected in camera (8s)', severity: 'MEDIUM' },
      { id: 'f-5', time: '11:02 AM', type: 'SECOND_DEVICE', label: 'Phone screen reflection observed', severity: 'HIGH' },
    ],
  },
  {
    id: 'c-3',
    name: 'Priya Sharma',
    email: 'priya.s@university.edu',
    examTitle: 'Distributed Systems & Cloud SOA',
    examId: 1,
    status: 'ACTIVE',
    riskScore: 35,
    riskLevel: 'MEDIUM',
    webcamUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&auto=format&fit=crop&q=80',
    flags: [
      { id: 'f-6', time: '10:22 AM', type: 'MULTI_FACE', label: 'Additional person visible briefly', severity: 'MEDIUM' },
    ],
  },
  {
    id: 'c-4',
    name: 'David Kim',
    email: 'david.kim@university.edu',
    examTitle: 'Network Protocols & Security',
    examId: 3,
    status: 'ACTIVE',
    riskScore: 8,
    riskLevel: 'LOW',
    webcamUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80',
    flags: [],
  },
  {
    id: 'c-5',
    name: 'Elena Rostova',
    email: 'elena.r@university.edu',
    examTitle: 'Distributed Systems & Cloud SOA',
    examId: 1,
    status: 'PAUSED',
    riskScore: 65,
    riskLevel: 'HIGH',
    webcamUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&auto=format&fit=crop&q=80',
    flags: [
      { id: 'f-7', time: '10:15 AM', type: 'AUDIO', label: 'Continuous conversation detected', severity: 'HIGH' },
      { id: 'f-8', time: '10:18 AM', type: 'PROCTOR_ACTION', label: 'Exam paused by Proctor', severity: 'MEDIUM' },
    ],
  },
  {
    id: 'c-6',
    name: 'Liam O’Connor',
    email: 'liam.oc@university.edu',
    examTitle: 'Advanced Database Systems',
    examId: 2,
    status: 'ACTIVE',
    riskScore: 22,
    riskLevel: 'LOW',
    webcamUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&auto=format&fit=crop&q=80',
    flags: [
      { id: 'f-9', time: '10:51 AM', type: 'AUDIO', label: 'Keyboard acoustic burst', severity: 'LOW' },
    ],
  },
];

export default function TeacherDashboard({ activeTab, setActiveTab, onToast }) {
  const { user } = useAuth();

  const [exams, setExams] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [evaluations, setEvaluations] = useState([]);
  const [candidates, setCandidates] = useState(INITIAL_CANDIDATES);
  const [loading, setLoading] = useState(true);

  // Selected Exam for Question Bank or Submissions filter
  const [selectedExamId, setSelectedExamId] = useState('');

  // Live Proctor candidate drawer
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [candidateFilter, setCandidateFilter] = useState('ALL');

  // Modals & Drawer
  const [showExamModal, setShowExamModal] = useState(false);
  const [editingExam, setEditingExam] = useState(null);
  const [examForm, setExamForm] = useState({
    title: '',
    description: '',
    duration: 30,
    status: 'DRAFT',
  });

  const [showQuestionModal, setShowQuestionModal] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [questionForm, setQuestionForm] = useState({
    examId: '',
    questionText: '',
    optionA: '',
    optionB: '',
    optionC: '',
    optionD: '',
    correctAnswer: 'A',
    marks: 1,
  });

  // Side Drawer for viewing student's paper
  const [viewingEvaluation, setViewingEvaluation] = useState(null);

  // Load initial data
  const loadData = async () => {
    setLoading(true);
    try {
      const [allExams, allQuestions, allEvaluations] = await Promise.all([
        api.exams.getAll().catch(() => []),
        api.questions.getAll().catch(() => []),
        api.evaluations.getAll().catch(() => []),
      ]);
      setExams(allExams);
      setQuestions(allQuestions);
      setEvaluations(allEvaluations);

      if (allExams.length > 0 && !selectedExamId) {
        setSelectedExamId(allExams[0].id.toString());
      }
    } catch (err) {
      onToast('Failed to load dashboard data: ' + err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Exam Operations
  const handleOpenExamModal = (exam = null) => {
    if (exam) {
      setEditingExam(exam);
      setExamForm({
        title: exam.title,
        description: exam.description || '',
        duration: exam.duration,
        status: exam.status,
      });
    } else {
      setEditingExam(null);
      setExamForm({
        title: '',
        description: '',
        duration: 30,
        status: 'DRAFT',
      });
    }
    setShowExamModal(true);
  };

  const handleSaveExam = async (e) => {
    e.preventDefault();
    try {
      if (editingExam) {
        await api.exams.update(editingExam.id, {
          ...examForm,
          createdBy: editingExam.createdBy || user.email,
        });
        onToast('Exam updated successfully!', 'success');
      } else {
        await api.exams.create({
          ...examForm,
          createdBy: user.email,
        });
        onToast('Exam created successfully!', 'success');
      }
      setShowExamModal(false);
      loadData();
    } catch (err) {
      onToast('Failed to save exam: ' + err.message, 'error');
    }
  };

  const handleDeleteExam = async (id) => {
    if (!window.confirm('Are you sure you want to delete this exam?')) return;
    try {
      await api.exams.delete(id);
      onToast('Exam deleted', 'info');
      loadData();
    } catch (err) {
      onToast('Failed to delete exam: ' + err.message, 'error');
    }
  };

  const handleTogglePublish = async (exam) => {
    const nextStatus = exam.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED';
    try {
      await api.exams.update(exam.id, {
        ...exam,
        status: nextStatus,
      });
      onToast(`Exam is now ${nextStatus}`, 'success');
      loadData();
    } catch (err) {
      onToast('Failed to change status: ' + err.message, 'error');
    }
  };

  // Question Operations
  const handleOpenQuestionModal = (q = null) => {
    if (q) {
      setEditingQuestion(q);
      setQuestionForm({
        examId: q.examId,
        questionText: q.questionText,
        optionA: q.optionA,
        optionB: q.optionB,
        optionC: q.optionC,
        optionD: q.optionD,
        correctAnswer: q.correctAnswer,
        marks: q.marks,
      });
    } else {
      setEditingQuestion(null);
      setQuestionForm({
        examId: selectedExamId || (exams[0] ? exams[0].id : ''),
        questionText: '',
        optionA: '',
        optionB: '',
        optionC: '',
        optionD: '',
        correctAnswer: 'A',
        marks: 1,
      });
    }
    setShowQuestionModal(true);
  };

  const handleSaveQuestion = async (e) => {
    e.preventDefault();
    try {
      if (editingQuestion) {
        await api.questions.update(editingQuestion.id, {
          ...questionForm,
          examId: Number(questionForm.examId),
          marks: Number(questionForm.marks),
        });
        onToast('Question updated', 'success');
      } else {
        await api.questions.create({
          ...questionForm,
          examId: Number(questionForm.examId),
          marks: Number(questionForm.marks),
        });
        onToast('Question added to exam', 'success');
      }
      setShowQuestionModal(false);
      loadData();
    } catch (err) {
      onToast('Failed to save question: ' + err.message, 'error');
    }
  };

  const handleDeleteQuestion = async (id) => {
    if (!window.confirm('Delete this question?')) return;
    try {
      await api.questions.delete(id);
      onToast('Question deleted', 'info');
      loadData();
    } catch (err) {
      onToast('Failed to delete question: ' + err.message, 'error');
    }
  };

  // Proctor Actions for Live Monitoring
  const handleCandidateAction = (action, candidate) => {
    if (!candidate) return;
    const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    let newFlag = null;
    let newStatus = candidate.status;

    if (action === 'WARN') {
      newFlag = {
        id: `f-${Date.now()}`,
        time: timeNow,
        type: 'PROCTOR_ACTION',
        label: 'Proctor warning issued to candidate',
        severity: 'MEDIUM',
      };
      onToast(`Official proctor warning delivered to ${candidate.name}`, 'warning');
    } else if (action === 'PAUSE') {
      newStatus = candidate.status === 'PAUSED' ? 'ACTIVE' : 'PAUSED';
      newFlag = {
        id: `f-${Date.now()}`,
        time: timeNow,
        type: 'PROCTOR_ACTION',
        label: `Exam ${newStatus === 'PAUSED' ? 'temporarily paused' : 'resumed'} by proctor`,
        severity: 'HIGH',
      };
      onToast(`Exam session ${newStatus === 'PAUSED' ? 'paused' : 'resumed'} for ${candidate.name}`, 'info');
    } else if (action === 'TERMINATE') {
      if (!window.confirm(`Are you certain you want to terminate ${candidate.name}'s exam session immediately?`)) return;
      newStatus = 'TERMINATED';
      newFlag = {
        id: `f-${Date.now()}`,
        time: timeNow,
        type: 'PROCTOR_ACTION',
        label: 'Session terminated for integrity violation',
        severity: 'HIGH',
      };
      onToast(`Exam terminated for ${candidate.name}`, 'error');
    }

    setCandidates((prev) =>
      prev.map((c) => {
        if (c.id === candidate.id) {
          const updated = {
            ...c,
            status: newStatus,
            flags: newFlag ? [newFlag, ...c.flags] : c.flags,
          };
          if (selectedCandidate && selectedCandidate.id === c.id) {
            setSelectedCandidate(updated);
          }
          return updated;
        }
        return c;
      })
    );
  };

  // Filtered Questions by selected exam
  const filteredQuestions = questions.filter(
    (q) => !selectedExamId || q.examId.toString() === selectedExamId
  );

  // Filtered Evaluations by selected exam
  const filteredEvaluations = evaluations.filter(
    (ev) => !selectedExamId || ev.examId.toString() === selectedExamId
  );

  // Filtered live candidates
  const filteredCandidates = candidates.filter((c) => {
    if (candidateFilter === 'HIGH_RISK') return c.riskLevel === 'HIGH';
    if (candidateFilter === 'ACTIVE') return c.status === 'ACTIVE';
    if (candidateFilter === 'FLAGGED') return c.flags.length > 0;
    return true;
  });

  // Distribution chart data
  const distributionData = [
    { range: '0-20%', count: 0 },
    { range: '21-40%', count: 0 },
    { range: '41-60%', count: 0 },
    { range: '61-80%', count: 0 },
    { range: '81-100%', count: 0 },
  ];

  filteredEvaluations.forEach((ev) => {
    const p = ev.percentage;
    if (p <= 20) distributionData[0].count++;
    else if (p <= 40) distributionData[1].count++;
    else if (p <= 60) distributionData[2].count++;
    else if (p <= 80) distributionData[3].count++;
    else distributionData[4].count++;
  });

  const avgExamScore = filteredEvaluations.length > 0
    ? Math.round(filteredEvaluations.reduce((a, b) => a + b.percentage, 0) / filteredEvaluations.length)
    : 0;
  const passRate = filteredEvaluations.length > 0
    ? Math.round((filteredEvaluations.filter((e) => e.status === 'PASSED').length / filteredEvaluations.length) * 100)
    : 0;

  const totalFlagsCount = candidates.reduce((acc, c) => acc + c.flags.length, 0);
  const liveExamsCount = exams.filter((e) => e.status === 'PUBLISHED').length;

  return (
    <div className="stack stack-lg">
      {/* KPI Cards with Sparklines & Animated Counters */}
      <div className="grid-12">
        {/* KPI 1: Live Exams */}
        <div className="col-span-12 md:col-span-6 lg:col-span-3">
          <Card hover className="pp-card-padded">
            <div className="cluster-between" style={{ marginBottom: '8px' }}>
              <span style={{ fontSize: 'var(--text-xs)', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Live Assessments
              </span>
              <StatusPill variant="success" icon={Radio}>Live</StatusPill>
            </div>
            <div className="cluster-between">
              <div>
                <div style={{ fontSize: 'var(--text-3xl)', fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1.1 }}>
                  <AnimatedCounter value={liveExamsCount} />
                </div>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: '4px' }}>
                  out of {exams.length} configured
                </div>
              </div>
              <Sparkline data={[2, 3, 3, 4, 5, liveExamsCount || 4]} color="var(--status-success-solid)" />
            </div>
          </Card>
        </div>

        {/* KPI 2: Active Candidates */}
        <div className="col-span-12 md:col-span-6 lg:col-span-3">
          <Card hover className="pp-card-padded">
            <div className="cluster-between" style={{ marginBottom: '8px' }}>
              <span style={{ fontSize: 'var(--text-xs)', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Active Candidates
              </span>
              <StatusPill variant="info" icon={Users}>Online</StatusPill>
            </div>
            <div className="cluster-between">
              <div>
                <div style={{ fontSize: 'var(--text-3xl)', fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1.1 }}>
                  <AnimatedCounter value={candidates.filter((c) => c.status === 'ACTIVE').length} />
                </div>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: '4px' }}>
                  stream feeds active
                </div>
              </div>
              <Sparkline data={[3, 4, 6, 7, 5, candidates.length]} color="var(--blue-500)" />
            </div>
          </Card>
        </div>

        {/* KPI 3: Proctor Flags */}
        <div className="col-span-12 md:col-span-6 lg:col-span-3">
          <Card hover className="pp-card-padded">
            <div className="cluster-between" style={{ marginBottom: '8px' }}>
              <span style={{ fontSize: 'var(--text-xs)', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Proctor Flags
              </span>
              <StatusPill variant="warning" icon={AlertTriangle}>Review</StatusPill>
            </div>
            <div className="cluster-between">
              <div>
                <div style={{ fontSize: 'var(--text-3xl)', fontWeight: 800, color: 'var(--status-warning-text)', lineHeight: 1.1 }}>
                  <AnimatedCounter value={totalFlagsCount} />
                </div>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: '4px' }}>
                  alerts recorded today
                </div>
              </div>
              <Sparkline data={[1, 3, 2, 6, 5, totalFlagsCount]} color="var(--status-warning-solid)" />
            </div>
          </Card>
        </div>

        {/* KPI 4: Pending Evaluations / Graded */}
        <div className="col-span-12 md:col-span-6 lg:col-span-3">
          <Card hover className="pp-card-padded">
            <div className="cluster-between" style={{ marginBottom: '8px' }}>
              <span style={{ fontSize: 'var(--text-xs)', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Graded Papers
              </span>
              <StatusPill variant="neutral" icon={CheckCircle2}>Auto-scored</StatusPill>
            </div>
            <div className="cluster-between">
              <div>
                <div style={{ fontSize: 'var(--text-3xl)', fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1.1 }}>
                  <AnimatedCounter value={evaluations.length} />
                </div>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: '4px' }}>
                  pass rate: {passRate}%
                </div>
              </div>
              <Sparkline data={[0, 2, 3, 5, 7, evaluations.length || 3]} color="var(--navy-700)" />
            </div>
          </Card>
        </div>
      </div>

      {/* Screen 1: Admin / Proctor Dashboard View */}
      {activeTab === 'dashboard' && (
        <div className="grid-12">
          {/* Main 8-col: Upcoming & Configured Exams Table */}
          <div className="col-span-12 lg:col-span-8 stack">
            <Card className="pp-card-padded">
              <CardHeader>
                <div>
                  <CardTitle>Assessment Management &amp; Schedule</CardTitle>
                  <CardDescription>
                    All configured exams, live publication toggles, and authoring tools
                  </CardDescription>
                </div>
                <Button variant="primary" size="sm" onClick={() => handleOpenExamModal()}>
                  <Plus size={15} />
                  <span>New Exam</span>
                </Button>
              </CardHeader>

              {loading ? (
                <div className="stack">
                  {[1, 2, 3].map((n) => (
                    <div key={n} className="pp-skeleton" style={{ height: '52px' }} />
                  ))}
                </div>
              ) : exams.length === 0 ? (
                <EmptyState
                  icon={FileText}
                  title="No Exams Configured"
                  description="Author your first examination assessment to begin scheduling."
                  action={
                    <Button variant="primary" size="sm" onClick={() => handleOpenExamModal()}>
                      <Plus size={15} />
                      <span>Create New Exam</span>
                    </Button>
                  }
                />
              ) : (
                <Table ariaLabel="Exams list">
                  <thead>
                    <tr>
                      <th>Exam Name &amp; Syllabus</th>
                      <th>Duration</th>
                      <th>Questions</th>
                      <th>Status</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {exams.map((exam) => {
                      const qCount = questions.filter((q) => q.examId === exam.id).length;
                      const isPub = exam.status === 'PUBLISHED';
                      return (
                        <tr key={exam.id}>
                          <td>
                            <div style={{ fontWeight: 700, fontSize: 'var(--text-sm)' }}>{exam.title}</div>
                            <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                              {exam.description || 'No description specified'}
                            </div>
                          </td>
                          <td className="tabular-nums">
                            <div className="cluster" style={{ gap: '4px' }}>
                              <Clock size={13} style={{ color: 'var(--text-muted)' }} />
                              <span>{exam.duration} mins</span>
                            </div>
                          </td>
                          <td>
                            <StatusPill variant="info" icon={CheckSquare}>
                              {qCount} Questions
                            </StatusPill>
                          </td>
                          <td>
                            <button
                              type="button"
                              onClick={() => handleTogglePublish(exam)}
                              style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
                              title="Click to toggle DRAFT / PUBLISHED"
                            >
                              <StatusPill variant={isPub ? 'success' : 'warning'}>
                                {isPub ? 'Published' : 'Draft'}
                              </StatusPill>
                            </button>
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            <div className="cluster" style={{ justifyContent: 'flex-end', gap: '4px' }}>
                              <Button
                                variant="secondary"
                                size="sm"
                                onClick={() => {
                                  setSelectedExamId(exam.id.toString());
                                  setActiveTab('questions');
                                }}
                                title="Manage questions in bank"
                              >
                                <CheckSquare size={14} />
                                <span>Questions</span>
                              </Button>
                              <Button
                                variant="secondary"
                                size="sm"
                                iconOnly
                                onClick={() => handleOpenExamModal(exam)}
                                aria-label="Edit exam details"
                              >
                                <Edit2 size={14} />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                iconOnly
                                onClick={() => handleDeleteExam(exam.id)}
                                aria-label="Delete exam"
                                style={{ color: 'var(--status-danger-text)' }}
                              >
                                <Trash2 size={14} />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </Table>
              )}
            </Card>
          </div>

          {/* Side 4-col: Real-time Activity Feed & Quick Actions */}
          <div className="col-span-12 lg:col-span-4 stack">
            <Card className="pp-card-padded">
              <CardHeader>
                <div>
                  <CardTitle>Proctor Activity Feed</CardTitle>
                  <CardDescription>Live telemetry and incident logging</CardDescription>
                </div>
                <Activity size={18} style={{ color: 'var(--blue-500)' }} />
              </CardHeader>

              <div className="stack stack-sm" style={{ maxHeight: '360px', overflowY: 'auto' }}>
                {candidates.flatMap((c) =>
                  c.flags.map((f) => ({ ...f, candidateName: c.name }))
                ).length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '24px 8px', color: 'var(--text-muted)', fontSize: 'var(--text-xs)' }}>
                    No security flags recorded. All current feeds are nominal.
                  </div>
                ) : (
                  candidates
                    .flatMap((c) => c.flags.map((f) => ({ ...f, candidateName: c.name })))
                    .slice(0, 7)
                    .map((item) => (
                      <div
                        key={item.id}
                        style={{
                          padding: '10px 12px',
                          borderRadius: 'var(--radius-md)',
                          background: item.severity === 'HIGH' ? 'var(--status-danger-bg)' : 'var(--bg-surface-subtle)',
                          border: `1px solid ${item.severity === 'HIGH' ? 'var(--status-danger-border)' : 'var(--border-subtle)'}`,
                        }}
                      >
                        <div className="cluster-between" style={{ marginBottom: '2px' }}>
                          <span style={{ fontSize: 'var(--text-xs)', fontWeight: 700, color: 'var(--text-primary)' }}>
                            {item.candidateName}
                          </span>
                          <span className="tabular-nums" style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                            {item.time}
                          </span>
                        </div>
                        <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
                          {item.label}
                        </div>
                        <div style={{ marginTop: '4px' }}>
                          <StatusPill
                            variant={item.severity === 'HIGH' ? 'danger' : item.severity === 'MEDIUM' ? 'warning' : 'neutral'}
                          >
                            {item.severity} Risk Flag
                          </StatusPill>
                        </div>
                      </div>
                    ))
                )}
              </div>

              <div style={{ marginTop: 'var(--space-2)', paddingTop: 'var(--space-2)', borderTop: '1px solid var(--border-subtle)' }}>
                <Button
                  variant="outline"
                  size="sm"
                  style={{ width: '100%' }}
                  onClick={() => setActiveTab('monitoring')}
                >
                  <Video size={14} />
                  <span>Open Live Monitoring Grid ({candidates.length})</span>
                </Button>
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* Screen 2: Live Monitoring Candidate Grid */}
      {activeTab === 'monitoring' && (
        <div className="stack stack-md">
          <Card className="pp-card-padded">
            <div className="cluster-between">
              <div>
                <h2 style={{ fontSize: 'var(--text-lg)', fontWeight: 700 }}>
                  Live Proctoring Operations Center
                </h2>
                <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                  Real-time video telemetry, automated facial/gaze analysis &amp; risk scoring
                </p>
              </div>

              {/* Filters */}
              <div className="cluster">
                <Button
                  variant={candidateFilter === 'ALL' ? 'primary' : 'secondary'}
                  size="sm"
                  onClick={() => setCandidateFilter('ALL')}
                >
                  All ({candidates.length})
                </Button>
                <Button
                  variant={candidateFilter === 'HIGH_RISK' ? 'danger' : 'secondary'}
                  size="sm"
                  onClick={() => setCandidateFilter('HIGH_RISK')}
                >
                  High Risk ({candidates.filter((c) => c.riskLevel === 'HIGH').length})
                </Button>
                <Button
                  variant={candidateFilter === 'FLAGGED' ? 'primary' : 'secondary'}
                  size="sm"
                  onClick={() => setCandidateFilter('FLAGGED')}
                >
                  Flagged ({candidates.filter((c) => c.flags.length > 0).length})
                </Button>
              </div>
            </div>
          </Card>

          {/* Candidate Video Grid */}
          <div className="grid-auto">
            {filteredCandidates.map((cand) => {
              const isHigh = cand.riskLevel === 'HIGH';
              const isMed = cand.riskLevel === 'MEDIUM';
              return (
                <motion.div
                  key={cand.id}
                  whileHover={{ y: -3 }}
                  transition={{ duration: 0.18 }}
                  onClick={() => setSelectedCandidate(cand)}
                  style={{ cursor: 'pointer' }}
                >
                  <Card
                    hover
                    className="pp-card-padded"
                    style={{
                      borderTop: `3px solid ${isHigh ? 'var(--status-danger-solid)' : isMed ? 'var(--status-warning-solid)' : 'var(--status-success-solid)'}`,
                    }}
                  >
                    {/* Webcam Thumbnail Container */}
                    <div
                      style={{
                        position: 'relative',
                        height: '160px',
                        borderRadius: 'var(--radius-md)',
                        overflow: 'hidden',
                        background: '#060F24',
                        marginBottom: '12px',
                      }}
                    >
                      <img
                        src={cand.webcamUrl}
                        alt={`Webcam feed of ${cand.name}`}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          opacity: cand.status === 'PAUSED' ? 0.4 : 0.88,
                        }}
                      />

                      {/* Live Badge */}
                      <div style={{ position: 'absolute', top: '8px', left: '8px' }}>
                        <StatusPill
                          variant={cand.status === 'ACTIVE' ? 'success' : cand.status === 'PAUSED' ? 'warning' : 'danger'}
                          icon={Radio}
                        >
                          {cand.status}
                        </StatusPill>
                      </div>

                      {/* Risk Score Pill */}
                      <div style={{ position: 'absolute', top: '8px', right: '8px' }}>
                        <span
                          className="tabular-nums"
                          style={{
                            fontSize: '11px',
                            fontWeight: 800,
                            padding: '3px 8px',
                            borderRadius: 'var(--radius-full)',
                            background: isHigh ? 'var(--status-danger-bg)' : isMed ? 'var(--status-warning-bg)' : 'var(--status-success-bg)',
                            color: isHigh ? 'var(--status-danger-text)' : isMed ? 'var(--status-warning-text)' : 'var(--status-success-text)',
                            border: `1px solid ${isHigh ? 'var(--status-danger-border)' : isMed ? 'var(--status-warning-border)' : 'var(--status-success-border)'}`,
                          }}
                        >
                          Risk {cand.riskScore}/100
                        </span>
                      </div>

                      {cand.status === 'PAUSED' && (
                        <div
                          style={{
                            position: 'absolute',
                            inset: 0,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#FFFFFF',
                            fontWeight: 700,
                            fontSize: 'var(--text-sm)',
                            background: 'rgba(11,27,63,0.6)',
                          }}
                        >
                          Session Paused
                        </div>
                      )}
                    </div>

                    {/* Candidate Info */}
                    <div style={{ marginBottom: '8px' }}>
                      <div style={{ fontWeight: 700, fontSize: 'var(--text-sm)', color: 'var(--text-primary)' }}>
                        {cand.name}
                      </div>
                      <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                        {cand.examTitle}
                      </div>
                    </div>

                    <div className="cluster-between" style={{ paddingTop: '8px', borderTop: '1px solid var(--border-subtle)' }}>
                      <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                        {cand.flags.length} flag{cand.flags.length !== 1 ? 's' : ''} logged
                      </span>
                      <Button variant="secondary" size="sm">
                        <span>Inspect Feed</span>
                      </Button>
                    </div>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      {/* Screen 4: Question Bank Editor */}
      {activeTab === 'questions' && (
        <Card className="pp-card-padded">
          <CardHeader>
            <div>
              <CardTitle>Multiple Choice Question Bank</CardTitle>
              <CardDescription>
                Author questions with live student view preview and verified answer keys
              </CardDescription>
            </div>

            <div className="cluster">
              <Select
                value={selectedExamId}
                onChange={(e) => setSelectedExamId(e.target.value)}
                style={{ width: 'auto', minWidth: '220px' }}
                aria-label="Filter questions by exam"
              >
                <option value="">-- All Assessments --</option>
                {exams.map((e) => (
                  <option key={e.id} value={e.id.toString()}>
                    {e.title} (#{e.id})
                  </option>
                ))}
              </Select>

              <Button variant="primary" size="sm" onClick={() => handleOpenQuestionModal()}>
                <Plus size={15} />
                <span>Add Question</span>
              </Button>
            </div>
          </CardHeader>

          {filteredQuestions.length === 0 ? (
            <EmptyState
              icon={CheckSquare}
              title="No Questions in this Pool"
              description="Add multiple choice questions to configure this exam's question pool."
              action={
                <Button variant="primary" size="sm" onClick={() => handleOpenQuestionModal()}>
                  <Plus size={15} />
                  <span>Create First Question</span>
                </Button>
              }
            />
          ) : (
            <div className="stack stack-sm">
              {filteredQuestions.map((q, idx) => (
                <div
                  key={q.id}
                  style={{
                    padding: '16px',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--bg-surface-subtle)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <div className="cluster-between" style={{ marginBottom: '8px' }}>
                    <div className="cluster">
                      <StatusPill variant="info">Q{idx + 1}</StatusPill>
                      <StatusPill variant="neutral">{q.marks} Mark{q.marks > 1 ? 's' : ''}</StatusPill>
                      <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                        Exam #{q.examId}
                      </span>
                    </div>

                    <div className="cluster">
                      <Button variant="secondary" size="sm" iconOnly onClick={() => handleOpenQuestionModal(q)} aria-label="Edit question">
                        <Edit2 size={13} />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        iconOnly
                        onClick={() => handleDeleteQuestion(q.id)}
                        aria-label="Delete question"
                        style={{ color: 'var(--status-danger-text)' }}
                      >
                        <Trash2 size={13} />
                      </Button>
                    </div>
                  </div>

                  <p style={{ fontWeight: 600, fontSize: 'var(--text-sm)', color: 'var(--text-primary)', marginBottom: '12px' }}>
                    {q.questionText}
                  </p>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '8px' }}>
                    {['A', 'B', 'C', 'D'].map((letter) => {
                      const text = q[`option${letter}`];
                      const isCorrect = q.correctAnswer && q.correctAnswer.toUpperCase() === letter;
                      return (
                        <div
                          key={letter}
                          style={{
                            padding: '8px 12px',
                            borderRadius: 'var(--radius-sm)',
                            background: isCorrect ? 'var(--status-success-bg)' : 'var(--bg-surface)',
                            border: `1px solid ${isCorrect ? 'var(--status-success-border)' : 'var(--border-subtle)'}`,
                            color: isCorrect ? 'var(--status-success-text)' : 'var(--text-primary)',
                            fontSize: 'var(--text-xs)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                          }}
                        >
                          <strong className="tabular-nums">{letter}:</strong>
                          <span style={{ flex: 1 }}>{text}</span>
                          {isCorrect && (
                            <span style={{ fontWeight: 800 }}>✓ Verified Key</span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* Screen 5: Evaluations & Submissions Analytics */}
      {activeTab === 'evaluations' && (
        <div className="stack stack-lg">
          {/* Analytics Overview */}
          <div className="grid-12">
            <div className="col-span-12 md:col-span-4">
              <Card className="pp-card-padded">
                <CardTitle style={{ marginBottom: '12px' }}>Evaluation Performance</CardTitle>
                <div className="stack stack-sm">
                  <div className="cluster-between" style={{ padding: '8px 12px', background: 'var(--bg-surface-subtle)', borderRadius: 'var(--radius-sm)' }}>
                    <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Graded Submissions:</span>
                    <strong className="tabular-nums">{filteredEvaluations.length}</strong>
                  </div>
                  <div className="cluster-between" style={{ padding: '8px 12px', background: 'var(--bg-surface-subtle)', borderRadius: 'var(--radius-sm)' }}>
                    <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Average Score:</span>
                    <strong className="tabular-nums" style={{ color: avgExamScore >= 50 ? 'var(--status-success-text)' : 'var(--status-danger-text)' }}>
                      {avgExamScore}%
                    </strong>
                  </div>
                  <div className="cluster-between" style={{ padding: '8px 12px', background: 'var(--bg-surface-subtle)', borderRadius: 'var(--radius-sm)' }}>
                    <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Passing Ratio:</span>
                    <strong className="tabular-nums" style={{ color: 'var(--blue-500)' }}>
                      {passRate}%
                    </strong>
                  </div>
                </div>
              </Card>
            </div>

            <div className="col-span-12 md:col-span-8">
              <Card className="pp-card-padded">
                <CardHeader>
                  <div>
                    <CardTitle>Score Distribution Curve</CardTitle>
                    <CardDescription>Automated grade frequency across percentage brackets</CardDescription>
                  </div>
                  <BarChart size={18} style={{ color: 'var(--blue-500)' }} />
                </CardHeader>
                <div style={{ width: '100%', height: 160 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <RechartsBar data={distributionData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" opacity={0.6} />
                      <XAxis dataKey="range" stroke="var(--text-muted)" fontSize={11} tickLine={false} />
                      <YAxis stroke="var(--text-muted)" fontSize={11} tickLine={false} allowDecimals={false} />
                      <Tooltip
                        contentStyle={{
                          background: 'var(--bg-surface)',
                          border: '1px solid var(--border-subtle)',
                          borderRadius: 'var(--radius-md)',
                          fontSize: '12px',
                        }}
                      />
                      <Bar dataKey="count" name="Candidates" fill="var(--blue-500)" radius={[4, 4, 0, 0]} />
                    </RechartsBar>
                  </ResponsiveContainer>
                </div>
              </Card>
            </div>
          </div>

          {/* Graded Papers Table */}
          <Card className="pp-card-padded">
            <CardHeader>
              <div>
                <CardTitle>Graded Candidate Submissions</CardTitle>
                <CardDescription>Real-time microservice grading logs with audit trails</CardDescription>
              </div>

              <Select
                value={selectedExamId}
                onChange={(e) => setSelectedExamId(e.target.value)}
                style={{ width: 'auto', minWidth: '220px' }}
                aria-label="Filter submissions by exam"
              >
                <option value="">-- All Exams --</option>
                {exams.map((e) => (
                  <option key={e.id} value={e.id.toString()}>
                    {e.title}
                  </option>
                ))}
              </Select>
            </CardHeader>

            {filteredEvaluations.length === 0 ? (
              <EmptyState
                icon={BarChart}
                title="No Submissions Recorded"
                description="Student submissions will be scored in real-time and displayed here."
              />
            ) : (
              <Table ariaLabel="Candidate submissions list">
                <thead>
                  <tr>
                    <th>Candidate</th>
                    <th>Assessment</th>
                    <th>Score / Total</th>
                    <th>Percentage</th>
                    <th>Outcome</th>
                    <th>Submitted</th>
                    <th style={{ textAlign: 'right' }}>Scorecard</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEvaluations.map((ev) => (
                    <tr key={ev.id}>
                      <td>
                        <div style={{ fontWeight: 700 }}>{ev.studentName}</div>
                        <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>{ev.studentEmail}</div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{ev.examTitle}</div>
                        <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Exam #{ev.examId}</div>
                      </td>
                      <td className="tabular-nums" style={{ fontWeight: 700 }}>
                        {ev.marksObtained} / {ev.totalMarks}
                      </td>
                      <td>
                        <span
                          className="tabular-nums"
                          style={{
                            fontWeight: 800,
                            color: ev.percentage >= 50 ? 'var(--status-success-text)' : 'var(--status-danger-text)',
                          }}
                        >
                          {ev.percentage}%
                        </span>
                      </td>
                      <td>
                        <StatusPill variant={ev.status === 'PASSED' ? 'success' : 'danger'}>
                          {ev.status}
                        </StatusPill>
                      </td>
                      <td className="tabular-nums" style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                        {new Date(ev.submittedAt).toLocaleDateString()} {new Date(ev.submittedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => setViewingEvaluation(ev)}
                        >
                          <Eye size={13} />
                          <span>Inspect</span>
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            )}
          </Card>
        </div>
      )}

      {/* Modal: Create/Edit Exam */}
      <Modal
        open={showExamModal}
        onClose={() => setShowExamModal(false)}
        title={editingExam ? 'Edit Assessment' : 'Author New Assessment'}
        subtitle="Configure duration, syllabus, and release status"
        footer={
          <>
            <Button variant="secondary" onClick={() => setShowExamModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleSaveExam}>
              {editingExam ? 'Save Changes' : 'Create Exam'}
            </Button>
          </>
        }
      >
        <form onSubmit={handleSaveExam} className="stack stack-sm">
          <Input
            id="exam-title-input"
            label="Exam Title"
            placeholder="e.g. Distributed Systems & SOA Midterm"
            value={examForm.title}
            onChange={(e) => setExamForm({ ...examForm, title: e.target.value })}
            required
          />

          <Textarea
            id="exam-desc-input"
            label="Description & Instructions"
            rows="3"
            placeholder="Outline topics covered, proctoring requirements, and ground rules."
            value={examForm.description}
            onChange={(e) => setExamForm({ ...examForm, description: e.target.value })}
          />

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <Input
              id="exam-duration-input"
              label="Duration (Minutes)"
              type="number"
              min="1"
              max="300"
              value={examForm.duration}
              onChange={(e) => setExamForm({ ...examForm, duration: Number(e.target.value) })}
              required
            />

            <Select
              id="exam-status-select"
              label="Publication State"
              value={examForm.status}
              onChange={(e) => setExamForm({ ...examForm, status: e.target.value })}
            >
              <option value="DRAFT">DRAFT (Hidden from Students)</option>
              <option value="PUBLISHED">PUBLISHED (Active &amp; Visible)</option>
            </Select>
          </div>
        </form>
      </Modal>

      {/* Modal: Add/Edit Question with LIVE PREVIEW */}
      <Modal
        open={showQuestionModal}
        onClose={() => setShowQuestionModal(false)}
        title={editingQuestion ? 'Edit Question' : 'Author MCQ Question'}
        subtitle="Set prompt, multiple choices, and correct answer key"
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setShowQuestionModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleSaveQuestion}>
              {editingQuestion ? 'Update Question' : 'Save Question'}
            </Button>
          </>
        }
      >
        <form onSubmit={handleSaveQuestion} className="stack stack-sm">
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '12px' }}>
            <Select
              id="q-exam-select"
              label="Target Exam"
              value={questionForm.examId}
              onChange={(e) => setQuestionForm({ ...questionForm, examId: e.target.value })}
              required
            >
              {exams.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.title}
                </option>
              ))}
            </Select>

            <Input
              id="q-marks-input"
              label="Marks Allocated"
              type="number"
              min="1"
              value={questionForm.marks}
              onChange={(e) => setQuestionForm({ ...questionForm, marks: Number(e.target.value) })}
              required
            />
          </div>

          <Textarea
            id="q-text-input"
            label="Question Prompt"
            rows="3"
            placeholder="Type question prompt clearly..."
            value={questionForm.questionText}
            onChange={(e) => setQuestionForm({ ...questionForm, questionText: e.target.value })}
            required
          />

          {['A', 'B', 'C', 'D'].map((letter) => (
            <div key={letter} className="stack stack-xs">
              <div className="cluster-between">
                <span className="pp-label">Option {letter}</span>
                <label className="cluster" style={{ fontSize: 'var(--text-xs)', cursor: 'pointer', gap: '4px' }}>
                  <input
                    type="radio"
                    name="correctAnswerKey"
                    checked={questionForm.correctAnswer === letter}
                    onChange={() => setQuestionForm({ ...questionForm, correctAnswer: letter })}
                  />
                  <span style={{ fontWeight: 700, color: questionForm.correctAnswer === letter ? 'var(--status-success-text)' : 'inherit' }}>
                    Correct Answer
                  </span>
                </label>
              </div>

              <Input
                id={`opt-${letter}-input`}
                placeholder={`Option ${letter} text`}
                value={questionForm[`option${letter}`]}
                onChange={(e) => setQuestionForm({ ...questionForm, [`option${letter}`]: e.target.value })}
                required
              />
            </div>
          ))}

          {/* Live Student Preview */}
          {questionForm.questionText && (
            <div style={{ padding: '12px', borderRadius: 'var(--radius-md)', background: 'var(--bg-surface-subtle)', border: '1px dashed var(--border-strong)', marginTop: '8px' }}>
              <div className="cluster-between" style={{ marginBottom: '6px' }}>
                <StatusPill variant="info">Live Student Preview</StatusPill>
                <span className="tabular-nums" style={{ fontSize: 'var(--text-xs)', fontWeight: 700 }}>
                  {questionForm.marks} Mark{questionForm.marks > 1 ? 's' : ''}
                </span>
              </div>
              <div style={{ fontWeight: 700, fontSize: 'var(--text-sm)', color: 'var(--text-primary)', marginBottom: '8px' }}>
                {questionForm.questionText}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                {['A', 'B', 'C', 'D'].map((l) => (
                  <div
                    key={l}
                    style={{
                      padding: '6px 10px',
                      borderRadius: 'var(--radius-sm)',
                      background: questionForm.correctAnswer === l ? 'var(--status-success-bg)' : 'var(--bg-surface)',
                      border: `1px solid ${questionForm.correctAnswer === l ? 'var(--status-success-border)' : 'var(--border-subtle)'}`,
                      fontSize: 'var(--text-xs)',
                    }}
                  >
                    <strong>{l}:</strong> {questionForm[`option${l}`] || '...'}
                  </div>
                ))}
              </div>
            </div>
          )}
        </form>
      </Modal>

      {/* Proctor Detail Drawer: Candidate Monitoring & Action Panel */}
      <Drawer
        open={!!selectedCandidate}
        onClose={() => setSelectedCandidate(null)}
        title={selectedCandidate?.name || 'Candidate Telemetry'}
        subtitle={`${selectedCandidate?.email} • ${selectedCandidate?.examTitle}`}
        footer={
          <div className="cluster" style={{ width: '100%', justifyContent: 'space-between' }}>
            <Button variant="secondary" onClick={() => setSelectedCandidate(null)}>
              Close Telemetry
            </Button>
            <div className="cluster">
              <Button
                variant="warning"
                onClick={() => handleCandidateAction('WARN', selectedCandidate)}
              >
                <AlertTriangle size={15} />
                <span>Issue Warning</span>
              </Button>
              <Button
                variant="secondary"
                onClick={() => handleCandidateAction('PAUSE', selectedCandidate)}
              >
                {selectedCandidate?.status === 'PAUSED' ? <Play size={15} /> : <Pause size={15} />}
                <span>{selectedCandidate?.status === 'PAUSED' ? 'Resume' : 'Pause'}</span>
              </Button>
              <Button
                variant="danger"
                onClick={() => handleCandidateAction('TERMINATE', selectedCandidate)}
              >
                <XOctagon size={15} />
                <span>Terminate</span>
              </Button>
            </div>
          </div>
        }
      >
        {selectedCandidate && (
          <div className="stack stack-md">
            {/* Live Video Feed Preview */}
            <div
              style={{
                position: 'relative',
                height: '240px',
                borderRadius: 'var(--radius-lg)',
                overflow: 'hidden',
                background: '#060F24',
              }}
            >
              <img
                src={selectedCandidate.webcamUrl}
                alt={`Live feed of ${selectedCandidate.name}`}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              <div style={{ position: 'absolute', top: '10px', left: '10px' }}>
                <StatusPill variant={selectedCandidate.status === 'ACTIVE' ? 'success' : 'warning'} icon={Radio}>
                  LIVE HD STREAM
                </StatusPill>
              </div>
              <div
                style={{
                  position: 'absolute',
                  bottom: '10px',
                  right: '10px',
                  background: 'rgba(6,15,36,0.8)',
                  padding: '4px 10px',
                  borderRadius: 'var(--radius-sm)',
                  color: '#FFFFFF',
                  fontSize: '11px',
                }}
              >
                FPS: 30 • Latency: 42ms • Resolution: 720p
              </div>
            </div>

            {/* Risk Metrics */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
              <div style={{ padding: '12px', borderRadius: 'var(--radius-md)', background: 'var(--bg-surface-subtle)', textAlign: 'center' }}>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Risk Score</div>
                <div className="tabular-nums" style={{ fontSize: 'var(--text-2xl)', fontWeight: 800, color: selectedCandidate.riskLevel === 'HIGH' ? 'var(--status-danger-text)' : 'var(--text-primary)' }}>
                  {selectedCandidate.riskScore}
                </div>
              </div>
              <div style={{ padding: '12px', borderRadius: 'var(--radius-md)', background: 'var(--bg-surface-subtle)', textAlign: 'center' }}>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Risk Rating</div>
                <div style={{ marginTop: '4px' }}>
                  <StatusPill variant={selectedCandidate.riskLevel === 'HIGH' ? 'danger' : selectedCandidate.riskLevel === 'MEDIUM' ? 'warning' : 'success'}>
                    {selectedCandidate.riskLevel}
                  </StatusPill>
                </div>
              </div>
              <div style={{ padding: '12px', borderRadius: 'var(--radius-md)', background: 'var(--bg-surface-subtle)', textAlign: 'center' }}>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Session State</div>
                <div style={{ marginTop: '4px' }}>
                  <StatusPill variant={selectedCandidate.status === 'ACTIVE' ? 'success' : 'warning'}>
                    {selectedCandidate.status}
                  </StatusPill>
                </div>
              </div>
            </div>

            {/* Flag Incident Timeline */}
            <div>
              <h4 style={{ fontSize: 'var(--text-sm)', fontWeight: 700, marginBottom: '8px' }}>
                Security Incident Timeline
              </h4>
              <div className="stack stack-xs">
                {selectedCandidate.flags.length === 0 ? (
                  <div style={{ padding: '16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 'var(--text-xs)' }}>
                    No security violations recorded for this candidate.
                  </div>
                ) : (
                  selectedCandidate.flags.map((flag) => (
                    <div
                      key={flag.id}
                      style={{
                        padding: '10px 14px',
                        borderRadius: 'var(--radius-md)',
                        background: 'var(--bg-surface-subtle)',
                        border: '1px solid var(--border-subtle)',
                        borderLeft: `4px solid ${flag.severity === 'HIGH' ? 'var(--status-danger-solid)' : 'var(--status-warning-solid)'}`,
                      }}
                    >
                      <div className="cluster-between">
                        <span style={{ fontSize: 'var(--text-xs)', fontWeight: 700 }}>
                          {flag.label}
                        </span>
                        <span className="tabular-nums" style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                          {flag.time}
                        </span>
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
                        Type: {flag.type} • Severity: {flag.severity}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </Drawer>

      {/* Side Drawer: Inspect Student Paper */}
      <Drawer
        open={!!viewingEvaluation}
        onClose={() => setViewingEvaluation(null)}
        title="Student Paper Inspection"
        subtitle={`${viewingEvaluation?.studentName} • ${viewingEvaluation?.examTitle}`}
        footer={
          <Button variant="secondary" onClick={() => setViewingEvaluation(null)}>
            Close Inspection
          </Button>
        }
      >
        {viewingEvaluation && (
          <div className="stack stack-md">
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr 1fr',
                gap: '12px',
                padding: '14px',
                background: 'var(--bg-surface-subtle)',
                borderRadius: 'var(--radius-md)',
              }}
            >
              <div>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Score</div>
                <div className="tabular-nums" style={{ fontSize: 'var(--text-xl)', fontWeight: 800 }}>
                  {viewingEvaluation.marksObtained} / {viewingEvaluation.totalMarks}
                </div>
              </div>
              <div>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Percentage</div>
                <div className="tabular-nums" style={{ fontSize: 'var(--text-xl)', fontWeight: 800, color: viewingEvaluation.percentage >= 50 ? 'var(--status-success-text)' : 'var(--status-danger-text)' }}>
                  {viewingEvaluation.percentage}%
                </div>
              </div>
              <div>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Outcome</div>
                <StatusPill variant={viewingEvaluation.status === 'PASSED' ? 'success' : 'danger'}>
                  {viewingEvaluation.status}
                </StatusPill>
              </div>
            </div>

            <div className="stack stack-sm">
              {viewingEvaluation.details && viewingEvaluation.details.map((item, idx) => (
                <div
                  key={item.id || idx}
                  style={{
                    padding: '14px',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--bg-surface-subtle)',
                    border: '1px solid var(--border-subtle)',
                    borderLeft: `4px solid ${item.isCorrect ? 'var(--status-success-solid)' : 'var(--status-danger-solid)'}`,
                  }}
                >
                  <div className="cluster-between" style={{ marginBottom: '6px' }}>
                    <span style={{ fontSize: 'var(--text-xs)', fontWeight: 700 }}>Q{idx + 1}</span>
                    <StatusPill variant={item.isCorrect ? 'success' : 'danger'}>
                      {item.marksAwarded} / {item.marks} Marks
                    </StatusPill>
                  </div>
                  <p style={{ fontWeight: 600, fontSize: 'var(--text-sm)', color: 'var(--text-primary)', marginBottom: '8px' }}>
                    {item.questionText}
                  </p>
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                    Student Choice: <strong>Option {item.selectedOption || 'Skipped'}</strong> • Correct: <strong style={{ color: 'var(--status-success-text)' }}>Option {item.correctOption}</strong>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}
