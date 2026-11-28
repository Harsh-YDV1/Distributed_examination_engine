import React, { useState, useEffect } from 'react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import {
  BookOpen, Clock, Award, Play, Eye, BarChart2,
  Calendar, TrendingUp, Sparkles, CheckCircle2, ShieldCheck
} from 'lucide-react';
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid
} from 'recharts';
import {
  Card, CardHeader, CardTitle, CardDescription,
  Button, StatusPill, Table, AnimatedCounter, Sparkline, EmptyState
} from './ui';

export default function StudentDashboard({
  activeTab,
  onStartExam,
  onViewResult,
  onToast
}) {
  const { user } = useAuth();
  const [exams, setExams] = useState([]);
  const [evaluations, setEvaluations] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const [pubExams, myEvals] = await Promise.all([
        api.exams.getPublished().catch(() => []),
        api.evaluations.getByStudent(user.email).catch(() => []),
      ]);
      setExams(pubExams);
      setEvaluations(myEvals);
    } catch (err) {
      onToast('Error loading student dashboard: ' + err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Compute student metrics
  const completedCount = evaluations.length;
  const passedCount = evaluations.filter((e) => e.status === 'PASSED').length;
  const avgPercentage = completedCount > 0
    ? Math.round(evaluations.reduce((acc, curr) => acc + curr.percentage, 0) / completedCount)
    : 0;

  // Chart data
  const chartData = [...evaluations]
    .reverse()
    .map((item, idx) => ({
      name: item.examTitle ? (item.examTitle.length > 14 ? item.examTitle.substring(0, 14) + '...' : item.examTitle) : `Test ${idx + 1}`,
      score: item.percentage,
      marks: `${item.marksObtained}/${item.totalMarks}`,
    }));

  return (
    <div className="stack stack-lg">
      {/* Welcome Hero Panel */}
      <Card
        className="pp-card-padded"
        style={{
          background: 'linear-gradient(135deg, #0B1B3F 0%, #132856 50%, #1E56E8 100%)',
          color: '#FFFFFF',
          border: 'none',
        }}
      >
        <div className="grid-12" style={{ alignItems: 'center' }}>
          <div className="col-span-12 lg:col-span-8">
            <div className="cluster" style={{ marginBottom: '8px' }}>
              <StatusPill variant="info" icon={ShieldCheck}>
                Certified Student Portal
              </StatusPill>
              <span style={{ fontSize: 'var(--text-xs)', color: 'rgba(255,255,255,0.75)' }}>
                System-Proctored Environment
              </span>
            </div>

            <h1 style={{ fontSize: 'var(--text-2xl)', fontWeight: 800, color: '#FFFFFF', marginBottom: '8px' }}>
              Welcome back, {user?.name || user?.email}!
            </h1>
            <p style={{ fontSize: 'var(--text-sm)', color: 'rgba(255,255,255,0.85)', maxWidth: '640px', lineHeight: 1.55 }}>
              Launch scheduled proctored assessments, verify system peripherals, and review your instant automated scorecards.
            </p>
          </div>

          {/* Quick Metrics Bar */}
          <div className="col-span-12 lg:col-span-4">
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: '8px',
                background: 'rgba(255,255,255,0.08)',
                padding: '14px',
                borderRadius: 'var(--radius-md)',
                backdropFilter: 'blur(8px)',
              }}
            >
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.75)', textTransform: 'uppercase' }}>Taken</div>
                <div className="tabular-nums" style={{ fontSize: 'var(--text-xl)', fontWeight: 800, color: '#FFFFFF' }}>
                  <AnimatedCounter value={completedCount} />
                </div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.75)', textTransform: 'uppercase' }}>Passed</div>
                <div className="tabular-nums" style={{ fontSize: 'var(--text-xl)', fontWeight: 800, color: '#6EE7B7' }}>
                  <AnimatedCounter value={passedCount} />
                </div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.75)', textTransform: 'uppercase' }}>Avg Score</div>
                <div className="tabular-nums" style={{ fontSize: 'var(--text-xl)', fontWeight: 800, color: '#FFFFFF' }}>
                  <AnimatedCounter value={avgPercentage} suffix="%" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Available Exams Screen */}
      {activeTab === 'dashboard' && (
        <div className="stack stack-lg">
          {/* Performance Trend Chart */}
          {chartData.length > 1 && (
            <Card className="pp-card-padded">
              <CardHeader>
                <div>
                  <CardTitle>Historical Score Progression</CardTitle>
                  <CardDescription>Evaluation trajectory across all completed assessments</CardDescription>
                </div>
                <TrendingUp size={18} style={{ color: 'var(--blue-500)' }} />
              </CardHeader>

              <div style={{ width: '100%', height: 160 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 10, right: 15, left: -25, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" opacity={0.6} />
                    <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={11} tickLine={false} />
                    <YAxis domain={[0, 100]} stroke="var(--text-muted)" fontSize={11} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        background: 'var(--bg-surface)',
                        border: '1px solid var(--border-subtle)',
                        borderRadius: 'var(--radius-md)',
                        fontSize: '12px',
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="score"
                      name="Score (%)"
                      stroke="var(--blue-500)"
                      strokeWidth={3}
                      dot={{ fill: 'var(--blue-500)', r: 4 }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </Card>
          )}

          {/* Exam Grid */}
          <div>
            <div className="cluster-between" style={{ marginBottom: '16px' }}>
              <div>
                <h2 style={{ fontSize: 'var(--text-lg)', fontWeight: 700 }}>Available Examinations</h2>
                <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                  Active assessments ready with camera, microphone &amp; screen verification
                </p>
              </div>
            </div>

            {loading ? (
              <div className="grid-auto">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="pp-skeleton" style={{ height: '200px' }} />
                ))}
              </div>
            ) : exams.length === 0 ? (
              <EmptyState
                icon={BookOpen}
                title="No Active Examinations"
                description="Your instructors have not published any assessments yet. Please check back later."
              />
            ) : (
              <div className="grid-auto">
                {exams.map((exam) => {
                  const pastAttempt = evaluations.find((ev) => ev.examId === exam.id);
                  return (
                    <motion.div
                      key={exam.id}
                      whileHover={{ y: -3 }}
                      transition={{ duration: 0.18 }}
                    >
                      <Card hover className="pp-card-padded" style={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                        <div>
                          <div className="cluster-between" style={{ marginBottom: '10px' }}>
                            <StatusPill variant="success">Active Session</StatusPill>
                            <span className="tabular-nums" style={{ fontSize: 'var(--text-xs)', fontWeight: 600, color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                              <Clock size={13} />
                              {exam.duration} mins
                            </span>
                          </div>

                          <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 700, marginBottom: '6px' }}>
                            {exam.title}
                          </h3>

                          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '16px', minHeight: '36px' }}>
                            {exam.description || 'Standard timed multiple-choice exam with proctoring safeguards.'}
                          </p>
                        </div>

                        <div className="stack stack-xs">
                          {pastAttempt && (
                            <div
                              className="cluster-between"
                              style={{
                                padding: '6px 10px',
                                background: 'var(--bg-surface-subtle)',
                                borderRadius: 'var(--radius-sm)',
                                fontSize: '11px',
                              }}
                            >
                              <span>
                                Best: <strong className="tabular-nums">{pastAttempt.marksObtained}/{pastAttempt.totalMarks} ({pastAttempt.percentage}%)</strong>
                              </span>
                              <StatusPill variant={pastAttempt.status === 'PASSED' ? 'success' : 'danger'}>
                                {pastAttempt.status}
                              </StatusPill>
                            </div>
                          )}

                          <Button
                            variant="primary"
                            size="md"
                            style={{ width: '100%', marginTop: '4px' }}
                            onClick={() => onStartExam(exam)}
                          >
                            <Play size={15} />
                            <span>{pastAttempt ? 'Retake Examination' : 'Start Examination'}</span>
                          </Button>
                        </div>
                      </Card>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Screen 5: Results & Analytics Screen */}
      {activeTab === 'evaluations' && (
        <Card className="pp-card-padded">
          <CardHeader>
            <div>
              <CardTitle>My Examination Records &amp; Scorecards</CardTitle>
              <CardDescription>Verified grading reports with rubric breakdown</CardDescription>
            </div>
            <Award size={20} style={{ color: 'var(--blue-500)' }} />
          </CardHeader>

          {loading ? (
            <div className="stack">
              {[1, 2, 3].map((n) => (
                <div key={n} className="pp-skeleton" style={{ height: '48px' }} />
              ))}
            </div>
          ) : evaluations.length === 0 ? (
            <EmptyState
              icon={BarChart2}
              title="No Results Recorded"
              description="Complete an examination to view automated evaluation scorecards here."
            />
          ) : (
            <Table ariaLabel="Student evaluation history">
              <thead>
                <tr>
                  <th>Assessment Title</th>
                  <th>Score / Total</th>
                  <th>Percentage</th>
                  <th>Outcome</th>
                  <th>Date Taken</th>
                  <th style={{ textAlign: 'right' }}>Scorecard</th>
                </tr>
              </thead>
              <tbody>
                {evaluations.map((ev) => (
                  <tr key={ev.id}>
                    <td>
                      <div style={{ fontWeight: 700, fontSize: 'var(--text-sm)' }}>{ev.examTitle}</div>
                      <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                        Assessment #{ev.examId}
                      </div>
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
                      <div className="cluster" style={{ gap: '4px' }}>
                        <Calendar size={13} />
                        <span>{new Date(ev.submittedAt).toLocaleDateString()}</span>
                      </div>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => onViewResult(ev)}
                      >
                        <Eye size={13} />
                        <span>Review Paper</span>
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Card>
      )}
    </div>
  );
}
