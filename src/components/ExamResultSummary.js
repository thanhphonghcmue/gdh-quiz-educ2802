import React from 'react';
import { Award, RotateCcw, RefreshCw } from 'lucide-react';

export default function ExamResultSummary({
  results,
  title = 'Kết quả bài làm',
  filterMode,
  onFilterChange,
  onReset,
  onRetryWrong,
  onRetryWrongAndSkipped,
  roundNumber = 1,
}) {
  const verdict =
    results.score10 >= 8.5
      ? 'Xuất sắc — Nắm vững kiến thức'
      : results.score10 >= 7
        ? 'Khá tốt — Ôn thêm các câu sai để tối ưu điểm'
        : results.score10 >= 5
          ? 'Đạt yêu cầu — Cần củng cố thêm các khái niệm dễ nhầm'
          : 'Cần ôn tập kỹ hơn theo từng chương';

  const wrongAndSkipCount = results.wrong + results.unanswered;

  return (
    <section className="gdh-result-card" aria-label={title}>
      <div className="gdh-result-top">
        <div className="gdh-score-ring">
          <div className="gdh-score-num">{results.score10.toFixed(1)}</div>
          <div className="gdh-score-sub">/ 10 ĐIỂM</div>
        </div>
        <div>
          <h2
            style={{
              margin: '0 0 0.25rem',
              fontSize: '1.22rem',
              color: 'var(--gdh-navy-950)',
              display: 'flex',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '0.45rem',
            }}
          >
            <Award size={20} color="#16325b" /> {title} ({results.percent}%)
            {roundNumber > 1 && (
              <span className="gdh-badge gdh-badge-ch">Vòng làm lại #{roundNumber}</span>
            )}
          </h2>
          <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--gdh-text-muted)' }}>
            {verdict}
          </p>
          <div className="gdh-result-stats">
            <span className="gdh-result-pill ok">Đúng: {results.correct}</span>
            <span className="gdh-result-pill no">Sai: {results.wrong}</span>
            <span className="gdh-result-pill skip">Bỏ trống: {results.unanswered}</span>
          </div>
        </div>
      </div>

      {results.byChapter.length > 1 && (
        <div className="gdh-ch-breakdown">
          {results.byChapter.map((ch) => (
            <div key={ch.chapter} className="gdh-ch-mini">
              <div className="gdh-ch-mini-title">Chương {ch.chapter}</div>
              <div className="gdh-ch-mini-val">
                {ch.correct}/{ch.total} đúng (
                {ch.total > 0 ? Math.round((ch.correct / ch.total) * 100) : 0}%)
              </div>
            </div>
          ))}
        </div>
      )}

      <div
        className="gdh-toolbar-row"
        style={{
          marginTop: '1rem',
          paddingTop: '0.9rem',
          borderTop: '1px solid var(--gdh-border)',
        }}
      >
        <div className="gdh-chip-group">
          <button
            type="button"
            className={`gdh-chip ${filterMode === 'all' ? 'active' : ''}`}
            onClick={() => onFilterChange('all')}
          >
            Tất cả ({results.total})
          </button>
          <button
            type="button"
            className={`gdh-chip ${filterMode === 'wrong' ? 'active' : ''}`}
            onClick={() => onFilterChange('wrong')}
          >
            Câu sai ({results.wrong})
          </button>
          <button
            type="button"
            className={`gdh-chip ${filterMode === 'unanswered' ? 'active' : ''}`}
            onClick={() => onFilterChange('unanswered')}
          >
            Chưa làm ({results.unanswered})
          </button>
        </div>

        <div className="gdh-chip-group">
          {onRetryWrong && results.wrong > 0 && (
            <button
              type="button"
              className="gdh-btn gdh-btn-danger gdh-btn-sm"
              onClick={onRetryWrong}
            >
              <RefreshCw size={14} /> Làm lại {results.wrong} câu sai
            </button>
          )}
          {onRetryWrongAndSkipped &&
            results.unanswered > 0 &&
            wrongAndSkipCount > results.wrong && (
              <button
                type="button"
                className="gdh-btn gdh-btn-primary gdh-btn-sm"
                onClick={onRetryWrongAndSkipped}
              >
                <RefreshCw size={14} /> Làm lại sai &amp; chưa làm ({wrongAndSkipCount})
              </button>
            )}
          <button type="button" className="gdh-btn gdh-btn-secondary gdh-btn-sm" onClick={onReset}>
            <RotateCcw size={14} /> Làm lại cả đề
          </button>
        </div>
      </div>
    </section>
  );
}
