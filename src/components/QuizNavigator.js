import React from 'react';
import { Send, RotateCcw, Clock } from 'lucide-react';
import { formatTime } from '../utils/quizData';

export default function QuizNavigator({
  questions,
  answersMap,
  submitted,
  remainingSeconds = null,
  onSubmit,
  onReset,
  submitLabel = 'Nộp bài & chấm điểm',
}) {
  const answeredCount = questions.reduce(
    (acc, q) => acc + (answersMap[q.id] ? 1 : 0),
    0
  );
  const progressPct =
    questions.length > 0 ? Math.round((answeredCount / questions.length) * 100) : 0;

  const isUrgent = remainingSeconds !== null && !submitted && remainingSeconds <= 300;

  const jumpToQuestion = (num) => {
    const el = document.getElementById(`question-${num}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <aside className="gdh-toc-panel" aria-label="Bảng câu hỏi">
      {remainingSeconds !== null && (
        <div className={`gdh-nav-timer ${isUrgent ? 'urgent' : ''}`}>
          <div className="gdh-nav-timer-label">
            <Clock size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
            {submitted ? 'Đã kết thúc' : 'Thời gian còn lại'}
          </div>
          <div className="gdh-nav-timer-value">{formatTime(remainingSeconds)}</div>
        </div>
      )}

      <div className="gdh-sidebar-heading" style={{ padding: 0 }}>
        Danh sách câu hỏi
      </div>

      <div className="gdh-nav-progress">
        <span>
          Đã chọn: {answeredCount}/{questions.length}
        </span>
        <span>{progressPct}%</span>
      </div>
      <div className="gdh-progress-bar">
        <div className="gdh-progress-fill" style={{ width: `${progressPct}%` }} />
      </div>

      <div className="gdh-nav-grid">
        {questions.map((q, idx) => {
          const picked = answersMap[q.id];
          const cls = ['gdh-nav-cell'];
          if (submitted) {
            if (!picked) cls.push('unanswered');
            else if (picked === q.answer) cls.push('correct');
            else cls.push('wrong');
          } else if (picked) {
            cls.push('answered');
          }
          return (
            <button
              key={q.id}
              type="button"
              className={cls.join(' ')}
              onClick={() => jumpToQuestion(idx + 1)}
              title={`Chuyển tới câu ${idx + 1}`}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>

      <div className="gdh-nav-legend">
        {!submitted ? (
          <>
            <span>
              <i className="gdh-legend-dot" style={{ background: '#16325b' }} />
              Đã chọn
            </span>
            <span>
              <i
                className="gdh-legend-dot"
                style={{ background: '#ffffff', border: '1px solid #cbd5e1' }}
              />
              Chưa chọn
            </span>
          </>
        ) : (
          <>
            <span>
              <i className="gdh-legend-dot" style={{ background: '#10b981' }} />
              Đúng
            </span>
            <span>
              <i className="gdh-legend-dot" style={{ background: '#ef4444' }} />
              Sai
            </span>
            <span>
              <i className="gdh-legend-dot" style={{ background: '#f59e0b' }} />
              Bỏ trống
            </span>
          </>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
        {!submitted ? (
          <button
            type="button"
            className="gdh-btn gdh-btn-primary"
            style={{ width: '100%' }}
            onClick={onSubmit}
          >
            <Send size={15} /> {submitLabel}
          </button>
        ) : (
          <button
            type="button"
            className="gdh-btn gdh-btn-secondary"
            style={{ width: '100%' }}
            onClick={onReset}
          >
            <RotateCcw size={15} /> Làm lại từ đầu
          </button>
        )}
      </div>
    </aside>
  );
}
