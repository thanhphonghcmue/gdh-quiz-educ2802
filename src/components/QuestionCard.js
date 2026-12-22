import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  XCircle,
  ChevronDown,
  ChevronUp,
  BookOpen,
  Lightbulb,
  AlertCircle,
} from 'lucide-react';
import { getDifficultyLabel } from '../utils/quizData';

const OPTION_KEYS = ['A', 'B', 'C', 'D'];
const NEG_HEADER_RE =
  /không\s+phải|không\s+thuộc|không\s+đúng|ngoại\s+trừ|chưa\s+đúng|không\s+có\s+trong|sai\s+khi|không\s+bao\s+gồm|không\s+phù\s+hợp|không\s+là\b|không\s+thể\s+hiện|không\s+thông\s+qua|không\s+được\s+(tổ\s+chức|đề\s+cập|sử\s+dụng)|không\s+góp\s+phần|không\s+thể\s+là|nên\s+tránh|diễn\s+đạt\s+sai/i;

export default function QuestionCard({
  question,
  index,
  selectedOption,
  onSelect,
  mode = 'practice', // 'practice' | 'exam'
  submitted = false,
  autoShowExplanation = false,
  showSource = true,
  missCount = 0,
}) {
  const [showExp, setShowExp] = useState(false);

  const isNegQuestion = NEG_HEADER_RE.test(question.question || '');

  const isRevealed = mode === 'practice' ? Boolean(selectedOption) : submitted;
  const isCorrect = selectedOption === question.answer;
  const isWrong = Boolean(selectedOption) && selectedOption !== question.answer;
  const isUnansweredAfterSubmit = mode === 'exam' && submitted && !selectedOption;

  useEffect(() => {
    if (isRevealed && autoShowExplanation) {
      setShowExp(true);
    } else if (!isRevealed) {
      setShowExp(false);
    }
  }, [isRevealed, autoShowExplanation, question.id]);

  const cardClasses = ['gdh-qcard'];
  if (isRevealed) {
    if (isCorrect) cardClasses.push('is-correct');
    else if (isWrong) cardClasses.push('is-wrong');
    else if (isUnansweredAfterSubmit) cardClasses.push('is-unanswered');
  }

  const handleChoose = (optKey) => {
    if (mode === 'exam' && submitted) return;
    onSelect(question.id, optKey);
  };

  return (
    <article id={`question-${index + 1}`} className={cardClasses.join(' ')}>
      <div className="gdh-qcard-meta">
        <div className="gdh-qcard-meta-left">
          <span className="gdh-qnum">Câu {index + 1}</span>
          <span className="gdh-badge gdh-badge-ch">Chương {question.chapter}</span>
          <span className={`gdh-badge gdh-diff-${question.difficulty}`}>
            {getDifficultyLabel(question.difficulty)}
          </span>
          {missCount >= 2 && (
            <span
              className="gdh-badge"
              style={{
                background: '#fef2f2',
                color: '#991b1b',
                borderColor: '#fca5a5',
              }}
              title={`Bạn đã trả lời sai câu này ${missCount} lần trong phiên hiện tại`}
            >
              Hay sai: {missCount} lần
            </span>
          )}
          {showSource && question.source && (
            <span className="gdh-badge gdh-badge-src" title={question.source}>
              {question.source}
            </span>
          )}
        </div>
        {isRevealed && (
          <span
            className={`gdh-status-tag ${
              isCorrect ? 'correct' : isWrong ? 'wrong' : 'unanswered'
            }`}
          >
            {isCorrect
              ? 'Chính xác'
              : isWrong
                ? `Sai · Đáp án ${question.answer}`
                : `Chưa chọn · Đáp án ${question.answer}`}
          </span>
        )}
      </div>

      <p className="gdh-qtext">{question.question}</p>

      <div className="gdh-options" role="radiogroup" aria-label={`Câu hỏi ${index + 1}`}>
        {OPTION_KEYS.map((key) => {
          const text = question.options?.[key];
          if (!text) return null;
          const isPicked = selectedOption === key;
          const isAnswer = question.answer === key;

          const cls = ['gdh-option'];
          if (isRevealed) {
            if (isAnswer) cls.push('correct-answer');
            else if (isPicked && !isAnswer) cls.push('wrong-choice');
          } else if (isPicked) {
            cls.push('selected');
          }

          return (
            <button
              key={key}
              type="button"
              role="radio"
              aria-checked={isPicked}
              className={cls.join(' ')}
              disabled={mode === 'exam' && submitted}
              onClick={() => handleChoose(key)}
            >
              <input
                type="radio"
                name={`q-${question.id}`}
                value={key}
                checked={isPicked}
                onChange={() => {}}
                tabIndex={-1}
              />
              <span className="gdh-opt-letter">{key}</span>
              <span className="gdh-opt-text">{text}</span>
              {isRevealed && isAnswer && (
                <CheckCircle2 size={18} className="gdh-opt-icon" color="#059669" />
              )}
              {isRevealed && isPicked && !isAnswer && (
                <XCircle size={18} className="gdh-opt-icon" color="#dc2626" />
              )}
            </button>
          );
        })}
      </div>

      <div className="gdh-exp-footer">
        <button
          type="button"
          className="gdh-exp-btn"
          onClick={() => setShowExp((prev) => !prev)}
          aria-expanded={showExp}
        >
          <Lightbulb size={15} />
          {showExp ? 'Ẩn giải thích' : 'Xem giải thích (Đúng / Sai)'}
          {showExp ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
        </button>

        {!isRevealed && mode === 'practice' && (
          <span style={{ fontSize: '0.78rem', color: 'var(--gdh-text-subtle)' }}>
            Chọn 1 đáp án A, B, C hoặc D
          </span>
        )}
      </div>

      {showExp && question.explanation && (
        <div className="gdh-exp-box">
          <div className="gdh-exp-block">
            <div className="gdh-exp-label ok">
              <CheckCircle2 size={14} />{' '}
              {isNegQuestion
                ? `Vì sao chọn đáp án ${question.answer} (ý SAI / ngoại lệ đề hỏi)`
                : `Vì sao đáp án ${question.answer} đúng`}
            </div>
            <p>{question.explanation.whyCorrect}</p>
          </div>
          {question.explanation.whyWrong && (
            <div className="gdh-exp-block">
              <div className="gdh-exp-label no">
                <AlertCircle size={14} />{' '}
                {isNegQuestion
                  ? 'Đối chiếu 3 phương án còn lại (lý do bị loại)'
                  : 'Vì sao các phương án còn lại sai'}
              </div>
              <p>{question.explanation.whyWrong}</p>
            </div>
          )}
          {question.explanation.ref && (
            <div className="gdh-exp-block">
              <div className="gdh-exp-label ref">
                <BookOpen size={14} /> Nguồn đối chiếu
              </div>
              <p>{question.explanation.ref}</p>
            </div>
          )}
        </div>
      )}
    </article>
  );
}
