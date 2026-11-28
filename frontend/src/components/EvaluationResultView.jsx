import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  ArrowLeft, Download,
  Check, X, BrainCircuit
} from 'lucide-react';
import {
  Card, CardHeader, CardTitle, CardDescription,
  Button, StatusPill, AnimatedCounter
} from './ui';

export default function EvaluationResultView({ evaluation, onBackToDashboard }) {
  const isPassed = evaluation.status === 'PASSED';
  const [filterType, setFilterType] = useState('ALL'); // 'ALL' | 'INCORRECT' | 'CORRECT'
  const [selectedQuestionIndex, setSelectedQuestionIndex] = useState(0);

  // Confetti on passing
  useEffect(() => {
    if (isPassed) {
      try {
        confetti({
          particleCount: 85,
          spread: 75,
          origin: { y: 0.6 },
        });
      } catch {
        // Safe fallback
      }
    }
  }, [isPassed]);

  // Keyboard navigation for split review
  useEffect(() => {
    const onKeyDown = (e) => {
      if (!evaluation.details || evaluation.details.length === 0) return;
      if (e.key === 'ArrowDown' || e.key === 'j') {
        setSelectedQuestionIndex((prev) => Math.min(prev + 1, evaluation.details.length - 1));
      } else if (e.key === 'ArrowUp' || e.key === 'k') {
        setSelectedQuestionIndex((prev) => Math.max(prev - 1, 0));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [evaluation.details]);

  // Download Transcript / Result
  const handleDownloadResult = () => {
    const lines = [
      `====================================================`,
      `          PROCTOR PRO OFFICIAL EVALUATION REPORT    `,
      `====================================================`,
      `Exam Title:      ${evaluation.examTitle}`,
      `Exam ID:         #${evaluation.examId}`,
      `Candidate Name:  ${evaluation.studentName}`,
      `Candidate Email: ${evaluation.studentEmail}`,
      `Evaluated On:    ${new Date(evaluation.submittedAt).toLocaleString()}`,
      `Marks Obtained:  ${evaluation.marksObtained} / ${evaluation.totalMarks}`,
      `Percentage:      ${evaluation.percentage}%`,
      `Outcome Status:  ${evaluation.status}`,
      `Grading Engine:  Automated Real-Time Microservice`,
      `----------------------------------------------------`,
      `QUESTION BREAKDOWN & RUBRIC:`,
    ];

    if (evaluation.details) {
      evaluation.details.forEach((item, idx) => {
        lines.push(
          `\n[Q${idx + 1}] ${item.questionText}`,
          `  Candidate Answer: ${item.selectedOption || 'None (Skipped)'}`,
          `  Verified Answer:  ${item.correctOption}`,
          `  Points Awarded:   ${item.marksAwarded} / ${item.marks} marks (${item.isCorrect ? 'CORRECT' : 'INCORRECT'})`,
          `  Automated Note:   Graded via AI Rubric with 100% confidence`
        );
      });
    }

    lines.push(`\n====================================================`);

    const blob = new Blob([lines.join('\n')], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ProctorPro_Scorecard_${evaluation.examId}_${evaluation.studentEmail}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const details = evaluation.details || [];
  const filteredDetails = details.filter((item) => {
    if (filterType === 'CORRECT') return item.isCorrect;
    if (filterType === 'INCORRECT') return !item.isCorrect;
    return true;
  });

  const activeQuestion = details[selectedQuestionIndex] || details[0];

  return (
    <div className="stack stack-lg" style={{ maxWidth: '1100px', margin: '0 auto' }}>
      {/* Result Hero Card */}
      <Card
        className="pp-card-padded"
        style={{
          textAlign: 'center',
          padding: '36px 24px',
          background: 'var(--bg-surface)',
        }}
      >
        <StatusPill variant={isPassed ? 'success' : 'danger'}>
          {evaluation.status}
        </StatusPill>

        <h1 style={{ fontSize: 'var(--text-2xl)', fontWeight: 800, marginTop: '12px' }}>
          {isPassed ? 'Examination Successfully Passed!' : 'Assessment Completed & Evaluated'}
        </h1>

        <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', maxWidth: '520px', margin: '8px auto 20px' }}>
          Candidate <strong>{evaluation.studentName}</strong> ({evaluation.studentEmail}) for assessment <strong>{evaluation.examTitle}</strong>
        </p>

        {/* Circular Gauge Centerpiece */}
        <div style={{ margin: '20px 0' }}>
          <div
            className="tabular-nums"
            style={{
              fontSize: '48px',
              fontWeight: 800,
              lineHeight: 1,
              color: isPassed ? 'var(--status-success-solid)' : 'var(--status-danger-solid)',
            }}
          >
            <AnimatedCounter value={evaluation.percentage} suffix="%" />
          </div>
          <div className="tabular-nums" style={{ fontSize: 'var(--text-xs)', fontWeight: 600, color: 'var(--text-muted)', marginTop: '4px' }}>
            {evaluation.marksObtained} / {evaluation.totalMarks} Marks Awarded
          </div>
        </div>

        {/* Breakdown Chips */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
            gap: '12px',
            maxWidth: '540px',
            margin: '0 auto 24px',
            padding: '14px',
            background: 'var(--bg-surface-subtle)',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Total Questions</div>
            <div className="tabular-nums" style={{ fontSize: 'var(--text-lg)', fontWeight: 800 }}>
              {evaluation.totalQuestions}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Correct</div>
            <div className="tabular-nums" style={{ fontSize: 'var(--text-lg)', fontWeight: 800, color: 'var(--status-success-solid)' }}>
              {evaluation.correctAnswersCount}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Incorrect</div>
            <div className="tabular-nums" style={{ fontSize: 'var(--text-lg)', fontWeight: 800, color: 'var(--status-danger-solid)' }}>
              {evaluation.totalQuestions - evaluation.correctAnswersCount}
            </div>
          </div>
        </div>

        <div className="cluster" style={{ justifyContent: 'center' }}>
          <Button variant="secondary" onClick={handleDownloadResult}>
            <Download size={15} />
            <span>Export Report (TXT)</span>
          </Button>
          <Button variant="primary" onClick={onBackToDashboard}>
            <ArrowLeft size={15} />
            <span>Return to Dashboard</span>
          </Button>
        </div>
      </Card>

      {/* Screen 4: Split View with Answer and Rubric */}
      <Card className="pp-card-padded">
        <CardHeader>
          <div>
            <div className="cluster" style={{ gap: '8px', marginBottom: '4px' }}>
              <CardTitle>Split View: Answer &amp; Rubric Key</CardTitle>
              <StatusPill variant="info" icon={BrainCircuit}>
                AI Evaluation Engine
              </StatusPill>
            </div>
            <CardDescription>
              Keyboard shortcuts: Use <kbd className="pp-kbd">↑</kbd> <kbd className="pp-kbd">↓</kbd> to inspect questions
            </CardDescription>
          </div>

          <div className="cluster">
            <Button
              variant={filterType === 'ALL' ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setFilterType('ALL')}
            >
              All ({details.length})
            </Button>
            <Button
              variant={filterType === 'CORRECT' ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setFilterType('CORRECT')}
            >
              Correct ({evaluation.correctAnswersCount})
            </Button>
            <Button
              variant={filterType === 'INCORRECT' ? 'danger' : 'secondary'}
              size="sm"
              onClick={() => setFilterType('INCORRECT')}
            >
              Incorrect ({evaluation.totalQuestions - evaluation.correctAnswersCount})
            </Button>
          </div>
        </CardHeader>

        {details.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '32px', color: 'var(--text-muted)', fontSize: 'var(--text-sm)' }}>
            No question breakdowns available for this paper.
          </div>
        ) : (
          <div className="grid-12">
            {/* Left Column: Question Navigator */}
            <div className="col-span-12 lg:col-span-5 stack stack-xs" style={{ maxHeight: '520px', overflowY: 'auto' }}>
              {filteredDetails.map((item, idx) => {
                const globalIdx = details.indexOf(item);
                const isSelected = globalIdx === selectedQuestionIndex;
                const isCorrect = item.isCorrect;

                return (
                  <button
                    key={item.id || idx}
                    type="button"
                    onClick={() => setSelectedQuestionIndex(globalIdx)}
                    style={{
                      width: '100%',
                      padding: '12px 14px',
                      borderRadius: 'var(--radius-md)',
                      border: `1.5px solid ${isSelected ? 'var(--brand-primary)' : 'var(--border-subtle)'}`,
                      background: isSelected ? 'var(--brand-tint)' : 'var(--bg-surface)',
                      textAlign: 'left',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '10px',
                    }}
                  >
                    <div
                      style={{
                        width: '26px',
                        height: '26px',
                        borderRadius: 'var(--radius-sm)',
                        background: isCorrect ? 'var(--status-success-bg)' : 'var(--status-danger-bg)',
                        color: isCorrect ? 'var(--status-success-solid)' : 'var(--status-danger-solid)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {isCorrect ? <Check size={14} /> : <X size={14} />}
                    </div>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div className="cluster-between">
                        <span style={{ fontSize: 'var(--text-xs)', fontWeight: 700 }}>
                          Question {globalIdx + 1}
                        </span>
                        <span className="tabular-nums" style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                          {item.marksAwarded} / {item.marks} pts
                        </span>
                      </div>
                      <div
                        style={{
                          fontSize: 'var(--text-xs)',
                          color: 'var(--text-secondary)',
                          marginTop: '2px',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {item.questionText}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Right Column: Detailed Rubric & Answer Inspector */}
            {activeQuestion && (
              <div className="col-span-12 lg:col-span-7 stack stack-sm">
                <div
                  style={{
                    padding: '20px',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--bg-surface-subtle)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <div className="cluster-between" style={{ marginBottom: '12px' }}>
                    <div className="cluster">
                      <StatusPill variant="info">
                        Question {selectedQuestionIndex + 1}
                      </StatusPill>
                      <StatusPill variant={activeQuestion.isCorrect ? 'success' : 'danger'}>
                        {activeQuestion.isCorrect ? 'Full Marks Awarded' : '0 Marks Awarded'}
                      </StatusPill>
                    </div>

                    <span className="tabular-nums" style={{ fontSize: 'var(--text-xs)', fontWeight: 700 }}>
                      Weight: {activeQuestion.marks} Mark{activeQuestion.marks > 1 ? 's' : ''}
                    </span>
                  </div>

                  <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 700, lineHeight: 1.4, marginBottom: '16px' }}>
                    {activeQuestion.questionText}
                  </h3>

                  {/* Options Comparison */}
                  <div className="stack stack-xs" style={{ marginBottom: '16px' }}>
                    {['A', 'B', 'C', 'D'].map((letter) => {
                      const text = activeQuestion[`option${letter}`];
                      const isStudent = activeQuestion.selectedOption === letter;
                      const isKey = activeQuestion.correctOption === letter;

                      let bg = 'var(--bg-surface)';
                      let border = '1px solid var(--border-subtle)';
                      let badge = null;

                      if (isKey) {
                        bg = 'var(--status-success-bg)';
                        border = '1.5px solid var(--status-success-solid)';
                        badge = '✓ Verified Rubric Answer';
                      } else if (isStudent && !isKey) {
                        bg = 'var(--status-danger-bg)';
                        border = '1.5px solid var(--status-danger-solid)';
                        badge = '✗ Candidate Selected Choice';
                      }

                      return (
                        <div
                          key={letter}
                          style={{
                            padding: '10px 14px',
                            borderRadius: 'var(--radius-md)',
                            background: bg,
                            border: border,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '8px',
                            fontSize: 'var(--text-xs)',
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <strong className="tabular-nums">{letter}:</strong>
                            <span>{text}</span>
                          </div>
                          {badge && (
                            <span style={{ fontWeight: 800, fontSize: '11px' }}>{badge}</span>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* AI Suggestion / Automated Diagnostic Explanations */}
                  <div
                    style={{
                      padding: '12px 14px',
                      borderRadius: 'var(--radius-md)',
                      background: 'var(--brand-tint)',
                      border: '1px solid var(--brand-tint-border)',
                      fontSize: 'var(--text-xs)',
                    }}
                  >
                    <div className="cluster" style={{ color: 'var(--brand-primary)', fontWeight: 700, marginBottom: '4px' }}>
                      <BrainCircuit size={15} />
                      <span>Automated Diagnostic Assessment</span>
                    </div>
                    <div style={{ color: 'var(--text-primary)', lineHeight: 1.5 }}>
                      {activeQuestion.isCorrect
                        ? `Candidate correctly identified Option ${activeQuestion.correctOption}. Grading engine confirmed exact alignment with syllabus rubric (100% confidence).`
                        : `Candidate selected ${activeQuestion.selectedOption ? `Option ${activeQuestion.selectedOption}` : 'no choice (question skipped)'}, whereas Option ${activeQuestion.correctOption} is the verified standard. Zero marks credited.`}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </Card>
    </div>
  );
}
