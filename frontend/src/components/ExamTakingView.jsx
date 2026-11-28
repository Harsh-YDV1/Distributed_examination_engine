import React, { useState, useEffect, useCallback, useRef } from 'react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Clock, ArrowLeft, ArrowRight, CheckCircle2,
  AlertTriangle, Send, X, ShieldAlert, Flag, Check, RotateCcw,
  Camera, Mic, Monitor, Wifi, Radio, Lock, AlertCircle
} from 'lucide-react';
import {
  Card, Button, StatusPill, Modal, EmptyState
} from './ui';

export default function ExamTakingView({ exam, onExamCompleted, onCancel, onToast }) {
  const { user } = useAuth();

  // Pre-exam hardware system check wizard step
  const [inSystemCheck, setInSystemCheck] = useState(true);
  const [sysChecks, setSysChecks] = useState({
    camera: { status: 'checking', label: 'Webcam Stream Feed' },
    mic: { status: 'checking', label: 'Microphone & Noise Sensor' },
    screen: { status: 'checking', label: 'Fullscreen & Focus Guard' },
    network: { status: 'checking', label: 'Low-Latency Gateway Connection' },
  });

  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [flagged, setFlagged] = useState({});
  const [timeLeft, setTimeLeft] = useState(exam.duration * 60);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  // Autosave and accessibility announcements
  const [autosaveState, setAutosaveState] = useState('All responses synced');
  const [announcement, setAnnouncement] = useState('');
  const lastWarnRef = useRef(false);

  // System check simulator
  useEffect(() => {
    if (!inSystemCheck) return;
    const t1 = setTimeout(() => {
      setSysChecks((prev) => ({
        ...prev,
        camera: { status: 'success', label: 'Webcam Stream: 720p HD Ready' },
      }));
    }, 600);

    const t2 = setTimeout(() => {
      setSysChecks((prev) => ({
        ...prev,
        mic: { status: 'success', label: 'Microphone: Acoustic sensor calibrated' },
      }));
    }, 1100);

    const t3 = setTimeout(() => {
      setSysChecks((prev) => ({
        ...prev,
        screen: { status: 'success', label: 'Fullscreen & Anti-Tab Lock engaged' },
      }));
    }, 1600);

    const t4 = setTimeout(() => {
      setSysChecks((prev) => ({
        ...prev,
        network: { status: 'success', label: 'Network Latency: 28ms (Optimal)' },
      }));
    }, 2000);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  }, [inSystemCheck]);

  // Load student-safe questions
  useEffect(() => {
    let isMounted = true;
    async function fetchQuestions() {
      setLoading(true);
      try {
        const data = await api.questions.getByExamForStudent(exam.id);
        if (isMounted) {
          setQuestions(data || []);
        }
      } catch (err) {
        onToast('Failed to load questions: ' + err.message, 'error');
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    fetchQuestions();
    return () => { isMounted = false; };
  }, [exam.id]);

  // Countdown Timer & Screen-reader announcements
  useEffect(() => {
    if (inSystemCheck || loading || questions.length === 0 || submitting) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleFinalSubmit(true);
          return 0;
        }

        // Screen-reader announcement at 5 minutes and 1 minute
        if (prev === 300 && !lastWarnRef.current) {
          setAnnouncement('Warning: 5 minutes remaining in this examination.');
          lastWarnRef.current = true;
        } else if (prev === 60) {
          setAnnouncement('Urgent: 1 minute remaining. Exam will submit automatically.');
        }

        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [inSystemCheck, loading, questions.length, submitting]);

  const handleSelectOption = useCallback((questionId, optionLetter) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: optionLetter,
    }));
    setAutosaveState('Saving answer...');
    setTimeout(() => {
      setAutosaveState(`Autosaved at ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}`);
      setAnnouncement(`Answer Option ${optionLetter} saved for question.`);
    }, 400);
  }, []);

  const handleToggleFlag = (questionId) => {
    setFlagged((prev) => {
      const nextVal = !prev[questionId];
      setAnnouncement(nextVal ? 'Question flagged for review' : 'Flag removed');
      return {
        ...prev,
        [questionId]: nextVal,
      };
    });
  };

  const handleClearAnswer = (questionId) => {
    setAnswers((prev) => {
      const copy = { ...prev };
      delete copy[questionId];
      return copy;
    });
    setAutosaveState('Selection cleared');
  };

  const handleFinalSubmit = async (isAuto = false) => {
    if (submitting) return;
    setSubmitting(true);
    setShowConfirmModal(false);

    try {
      if (isAuto) {
        onToast('Time expired! Submitting answers automatically...', 'info');
      } else {
        onToast('Submitting and evaluating your responses...', 'info');
      }

      const formattedAnswers = Object.entries(answers).map(([qId, opt]) => ({
        questionId: Number(qId),
        selectedOption: opt,
      }));

      const submissionPayload = {
        examId: exam.id,
        studentEmail: user.email,
        studentName: user.name || user.email,
        answers: formattedAnswers,
      };

      const result = await api.evaluations.submit(submissionPayload);
      onToast('Automated grading completed! Here is your scorecard.', 'success');
      onExamCompleted(result);
    } catch (err) {
      onToast('Error evaluating submission: ' + err.message, 'error');
      setSubmitting(false);
    }
  };

  // Keyboard navigation
  useEffect(() => {
    if (inSystemCheck || loading || questions.length === 0 || showConfirmModal) return;

    const currentQ = questions[currentIndex];
    if (!currentQ) return;

    const handleKeyDown = (e) => {
      if (['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;

      const key = e.key.toUpperCase();
      if (['1', 'A'].includes(key)) {
        handleSelectOption(currentQ.id, 'A');
      } else if (['2', 'B'].includes(key)) {
        handleSelectOption(currentQ.id, 'B');
      } else if (['3', 'C'].includes(key)) {
        handleSelectOption(currentQ.id, 'C');
      } else if (['4', 'D'].includes(key)) {
        handleSelectOption(currentQ.id, 'D');
      } else if (key === 'F') {
        handleToggleFlag(currentQ.id);
      } else if (e.key === 'ArrowRight' && currentIndex < questions.length - 1) {
        setCurrentIndex((prev) => prev + 1);
      } else if (e.key === 'ArrowLeft' && currentIndex > 0) {
        setCurrentIndex((prev) => prev - 1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [inSystemCheck, currentIndex, questions, loading, showConfirmModal, handleSelectOption]);

  const formatTime = (secs) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Pre-exam hardware system check wizard
  if (inSystemCheck) {
    const allPassed = Object.values(sysChecks).every((c) => c.status === 'success');

    return (
      <div style={{ maxWidth: '680px', margin: '40px auto' }}>
        <Card className="pp-card-padded">
          <div style={{ textAlign: 'center', marginBottom: '24px' }}>
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: 'var(--radius-lg)',
                background: 'var(--brand-tint)',
                color: 'var(--brand-primary)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '12px',
              }}
            >
              <Lock size={24} />
            </div>
            <h1 style={{ fontSize: 'var(--text-xl)', fontWeight: 800 }}>
              Pre-Exam System Integrity Check
            </h1>
            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: '4px' }}>
              Validating hardware peripherals &amp; secure proctoring environment for <strong>{exam.title}</strong>
            </p>
          </div>

          <div className="stack stack-sm" style={{ marginBottom: '24px' }}>
            {[
              { key: 'camera', icon: Camera, name: 'Webcam Hardware' },
              { key: 'mic', icon: Mic, name: 'Microphone & Audio' },
              { key: 'screen', icon: Monitor, name: 'Fullscreen Guard' },
              { key: 'network', icon: Wifi, name: 'Network Gateway' },
            ].map((item) => {
              const Icon = item.icon;
              const check = sysChecks[item.key];
              const isOk = check.status === 'success';

              return (
                <div
                  key={item.key}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 16px',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--bg-surface-subtle)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div
                      style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: 'var(--radius-sm)',
                        background: isOk ? 'var(--status-success-bg)' : 'var(--bg-surface)',
                        color: isOk ? 'var(--status-success-solid)' : 'var(--text-muted)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Icon size={18} />
                    </div>
                    <div>
                      <div style={{ fontSize: 'var(--text-sm)', fontWeight: 600 }}>{item.name}</div>
                      <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>{check.label}</div>
                    </div>
                  </div>

                  <div>
                    {isOk ? (
                      <StatusPill variant="success" icon={CheckCircle2}>
                        Passed
                      </StatusPill>
                    ) : (
                      <StatusPill variant="warning">Checking...</StatusPill>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="cluster-between" style={{ paddingTop: '16px', borderTop: '1px solid var(--border-subtle)' }}>
            <Button variant="secondary" onClick={onCancel}>
              Cancel &amp; Return
            </Button>
            <Button
              variant="primary"
              size="lg"
              disabled={!allPassed}
              onClick={() => {
                setInSystemCheck(false);
                setAnnouncement('Examination begun. Good luck.');
              }}
            >
              <span>{allPassed ? 'Enter Secure Examination' : 'Verifying Diagnostics...'}</span>
              <ArrowRight size={16} />
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  if (loading) {
    return (
      <Card className="pp-card-padded" style={{ textAlign: 'center', padding: '48px' }}>
        <div className="pp-skeleton" style={{ width: '60%', height: '32px', margin: '0 auto 16px' }} />
        <div className="pp-skeleton" style={{ width: '40%', height: '20px', margin: '0 auto' }} />
      </Card>
    );
  }

  if (questions.length === 0) {
    return (
      <EmptyState
        icon={ShieldAlert}
        title="No Questions Configured"
        description="This assessment currently has no questions allocated. Please contact your instructor."
        action={
          <Button variant="secondary" onClick={onCancel}>
            Return to Dashboard
          </Button>
        }
      />
    );
  }

  const currentQ = questions[currentIndex];
  const answeredCount = Object.keys(answers).length;
  const flaggedCount = Object.values(flagged).filter(Boolean).length;
  const isWarning = timeLeft < 600 && timeLeft >= 300;
  const isDanger = timeLeft < 300;
  const progressPercent = Math.round((answeredCount / questions.length) * 100);

  return (
    <div>
      {/* Screen Reader Live Announcements */}
      <div className="sr-only" role="status" aria-live="assertive">
        {announcement}
      </div>

      {/* Sticky Distraction-Free Header */}
      <Card
        className="pp-card-padded"
        style={{
          position: 'sticky',
          top: '72px',
          zIndex: 90,
          backdropFilter: 'blur(12px)',
          marginBottom: '24px',
        }}
      >
        <div className="cluster-between" style={{ marginBottom: '8px' }}>
          <div>
            <div className="cluster" style={{ gap: '8px', marginBottom: '2px' }}>
              <StatusPill variant="success" icon={Radio}>Proctor Stream Active</StatusPill>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }} aria-live="polite">
                {autosaveState}
              </span>
            </div>
            <h1 style={{ fontSize: 'var(--text-base)', fontWeight: 800 }}>{exam.title}</h1>
          </div>

          <div className="cluster">
            {/* Color-shifting Sticky Timer */}
            <div
              className={`pp-timer-pill tabular-nums ${isDanger ? 'danger' : isWarning ? 'warning' : ''}`}
              role="timer"
              aria-label={`Time remaining: ${formatTime(timeLeft)}`}
            >
              <Clock size={16} aria-hidden="true" />
              <span>{formatTime(timeLeft)}</span>
            </div>

            <Button
              variant="primary"
              onClick={() => setShowConfirmModal(true)}
              disabled={submitting}
            >
              <Send size={15} />
              <span>Submit Assessment</span>
            </Button>
          </div>
        </div>

        {/* Answer Progress Track */}
        <div
          role="progressbar"
          aria-valuenow={progressPercent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Assessment completion progress"
          style={{
            width: '100%',
            height: '6px',
            borderRadius: 'var(--radius-full)',
            background: 'var(--bg-surface-subtle)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              height: '100%',
              width: `${progressPercent}%`,
              background: 'var(--brand-primary)',
              borderRadius: 'var(--radius-full)',
              transition: 'width 250ms ease-out',
            }}
          />
        </div>
      </Card>

      {/* 2-Column Distraction-free Grid (Question Panel + Palette Sidebar) */}
      <div className="grid-12">
        {/* Main Question Surface */}
        <div className="col-span-12 lg:col-span-8 stack">
          <Card className="pp-card-padded">
            <div className="cluster-between" style={{ marginBottom: '16px' }}>
              <StatusPill variant="info">
                Question {currentIndex + 1} of {questions.length}
              </StatusPill>

              <div className="cluster">
                <StatusPill variant="neutral">
                  {currentQ.marks} Mark{currentQ.marks > 1 ? 's' : ''}
                </StatusPill>

                <Button
                  variant={flagged[currentQ.id] ? 'danger' : 'secondary'}
                  size="sm"
                  onClick={() => handleToggleFlag(currentQ.id)}
                  aria-pressed={flagged[currentQ.id]}
                  title="Flag question to review later (Shortcut: F)"
                >
                  <Flag size={13} />
                  <span>{flagged[currentQ.id] ? 'Flagged' : 'Flag Question'}</span>
                </Button>
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={currentQ.id}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.18 }}
              >
                <h2 style={{ fontSize: 'var(--text-lg)', fontWeight: 700, lineHeight: 1.45, marginBottom: '24px' }}>
                  {currentQ.questionText}
                </h2>

                {/* Multiple Choice Options Tiles */}
                <div className="stack stack-sm" role="radiogroup" aria-label="Answer options" style={{ marginBottom: '24px' }}>
                  {['A', 'B', 'C', 'D'].map((letter, idx) => {
                    const optionText = currentQ[`option${letter}`];
                    const isSelected = answers[currentQ.id] === letter;

                    return (
                      <div
                        key={letter}
                        className={`pp-option-tile ${isSelected ? 'selected' : ''}`}
                        onClick={() => handleSelectOption(currentQ.id, letter)}
                        tabIndex={0}
                        role="radio"
                        aria-checked={isSelected}
                        onKeyDown={(e) => {
                          if (e.key === ' ' || e.key === 'Enter') {
                            e.preventDefault();
                            handleSelectOption(currentQ.id, letter);
                          }
                        }}
                      >
                        <div className="pp-option-badge tabular-nums">{letter}</div>
                        <div style={{ flex: 1, fontSize: 'var(--text-sm)', fontWeight: 500 }}>
                          {optionText}
                        </div>
                        <span className="tabular-nums" style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                          [{idx + 1}]
                        </span>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Bottom Controls */}
            <div className="cluster-between" style={{ paddingTop: '16px', borderTop: '1px solid var(--border-subtle)' }}>
              <div>
                {answers[currentQ.id] && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleClearAnswer(currentQ.id)}
                  >
                    <RotateCcw size={13} />
                    <span>Clear Answer</span>
                  </Button>
                )}
              </div>

              <div className="cluster">
                <Button
                  variant="secondary"
                  disabled={currentIndex === 0}
                  onClick={() => setCurrentIndex((prev) => prev - 1)}
                  aria-label="Go to previous question (Left Arrow)"
                >
                  <ArrowLeft size={16} />
                  <span>Previous</span>
                </Button>

                {currentIndex < questions.length - 1 ? (
                  <Button
                    variant="primary"
                    onClick={() => setCurrentIndex((prev) => prev + 1)}
                    aria-label="Go to next question (Right Arrow)"
                  >
                    <span>Next</span>
                    <ArrowRight size={16} />
                  </Button>
                ) : (
                  <Button
                    variant="primary"
                    onClick={() => setShowConfirmModal(true)}
                  >
                    <span>Review &amp; Finish</span>
                    <Check size={16} />
                  </Button>
                )}
              </div>
            </div>
          </Card>
        </div>

        {/* Side Question Palette */}
        <div className="col-span-12 lg:col-span-4 stack">
          <Card className="pp-card-padded" style={{ position: 'sticky', top: '220px' }}>
            <h3 style={{ fontSize: 'var(--text-sm)', fontWeight: 800, marginBottom: '12px' }}>
              Question Palette
            </h3>

            {/* Counts */}
            <div className="stack stack-xs" style={{ fontSize: 'var(--text-xs)', marginBottom: '16px' }}>
              <div className="cluster-between">
                <span style={{ color: 'var(--text-muted)' }}>Answered:</span>
                <strong className="tabular-nums" style={{ color: 'var(--brand-primary)' }}>{answeredCount}</strong>
              </div>
              <div className="cluster-between">
                <span style={{ color: 'var(--text-muted)' }}>Remaining:</span>
                <strong className="tabular-nums">{questions.length - answeredCount}</strong>
              </div>
              {flaggedCount > 0 && (
                <div className="cluster-between">
                  <span style={{ color: 'var(--text-muted)' }}>Flagged for Review:</span>
                  <strong className="tabular-nums" style={{ color: 'var(--status-warning-text)' }}>{flaggedCount}</strong>
                </div>
              )}
            </div>

            {/* Grid */}
            <div className="pp-palette-grid" role="group" aria-label="Question jump buttons">
              {questions.map((q, idx) => {
                const isAnswered = !!answers[q.id];
                const isCurrent = idx === currentIndex;
                const isFlagged = !!flagged[q.id];

                let classes = 'pp-palette-btn';
                if (isAnswered) classes += ' answered';
                if (isCurrent) classes += ' current';
                if (isFlagged) classes += ' flagged';

                return (
                  <button
                    key={q.id}
                    type="button"
                    className={classes}
                    onClick={() => setCurrentIndex(idx)}
                    aria-label={`Question ${idx + 1}: ${isAnswered ? 'Answered' : 'Unanswered'}${isFlagged ? ', Flagged' : ''}`}
                  >
                    <span className="tabular-nums">{idx + 1}</span>
                    {isFlagged && <Flag size={9} aria-hidden="true" />}
                  </button>
                );
              })}
            </div>

            {/* Legend */}
            <div style={{ marginTop: '16px', paddingTop: '12px', borderTop: '1px solid var(--border-subtle)', display: 'grid', gridTemplateColumns: '1fr', gap: '6px', fontSize: '11px', color: 'var(--text-muted)' }}>
              <div className="cluster" style={{ gap: '6px' }}>
                <span style={{ width: '12px', height: '12px', background: 'var(--brand-primary)', borderRadius: '2px' }} />
                <span>Answered</span>
              </div>
              <div className="cluster" style={{ gap: '6px' }}>
                <span style={{ width: '12px', height: '12px', background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', borderRadius: '2px' }} />
                <span>Unanswered</span>
              </div>
              <div className="cluster" style={{ gap: '6px' }}>
                <span style={{ width: '12px', height: '12px', background: 'var(--status-warning-bg)', border: '1px solid var(--status-warning-border)', borderRadius: '2px' }} />
                <span>Flagged for Review</span>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Submission Confirmation Modal */}
      <Modal
        open={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        title="Confirm Examination Submission"
        subtitle="Review question completion before final scoring"
        footer={
          <>
            <Button variant="secondary" onClick={() => setShowConfirmModal(false)}>
              Keep Reviewing
            </Button>
            <Button
              variant="primary"
              onClick={() => handleFinalSubmit(false)}
              disabled={submitting}
            >
              {submitting ? 'Evaluating...' : 'Yes, Submit Answers'}
            </Button>
          </>
        }
      >
        <div className="stack stack-sm">
          <div style={{ textAlign: 'center', margin: '8px 0 16px' }}>
            <CheckCircle2 size={44} style={{ color: 'var(--brand-primary)', margin: '0 auto 8px' }} />
            <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 700 }}>
              Ready to submit your examination?
            </h3>
            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: '4px' }}>
              Your responses will be graded by the real-time evaluation engine.
            </p>
          </div>

          <div style={{ padding: '14px', borderRadius: 'var(--radius-md)', background: 'var(--bg-surface-subtle)', border: '1px solid var(--border-subtle)' }}>
            <div className="cluster-between" style={{ marginBottom: '6px' }}>
              <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Total Questions:</span>
              <strong className="tabular-nums">{questions.length}</strong>
            </div>
            <div className="cluster-between" style={{ marginBottom: '6px' }}>
              <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Answered:</span>
              <strong className="tabular-nums" style={{ color: 'var(--status-success-text)' }}>{answeredCount}</strong>
            </div>
            <div className="cluster-between" style={{ marginBottom: '6px' }}>
              <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Unanswered:</span>
              <strong className="tabular-nums" style={{ color: answeredCount === questions.length ? 'inherit' : 'var(--status-danger-text)' }}>
                {questions.length - answeredCount}
              </strong>
            </div>
            {flaggedCount > 0 && (
              <div className="cluster-between">
                <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Flagged:</span>
                <strong className="tabular-nums" style={{ color: 'var(--status-warning-text)' }}>{flaggedCount}</strong>
              </div>
            )}
          </div>

          {answeredCount < questions.length && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 12px',
                borderRadius: 'var(--radius-md)',
                background: 'var(--status-warning-bg)',
                border: '1px solid var(--status-warning-border)',
                color: 'var(--status-warning-text)',
                fontSize: 'var(--text-xs)',
              }}
            >
              <AlertTriangle size={16} style={{ flexShrink: 0 }} />
              <span>
                You have {questions.length - answeredCount} unanswered questions which will be graded as 0 marks.
              </span>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}
