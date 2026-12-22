import React, { useState, useMemo, useEffect } from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import { ChevronRight, Play, Menu, X, FileCheck2, Shuffle, Flame } from 'lucide-react';
import QuestionCard from '../components/QuestionCard';
import QuizNavigator from '../components/QuizNavigator';
import ExamResultSummary from '../components/ExamResultSummary';
import {
  QUIZ_META,
  REAL_EXAMS,
  ADVANCED_MOCK_EXAM,
  ALL_CHAPTER_QUESTIONS,
  shuffleArray,
  computeQuizResults,
} from '../utils/quizData';

const RANDOM_MOCK_ID = 'mock-random-50';
const ADVANCED_MOCK_ID = ADVANCED_MOCK_EXAM.id;

export default function DeThiThatPage() {
  const [selectedExamId, setSelectedExamId] = useState(REAL_EXAMS[0]?.id || '');
  const [shuffleOrder, setShuffleOrder] = useState(false);
  const [started, setStarted] = useState(false);
  const [sessionQuestions, setSessionQuestions] = useState([]);
  const [answersMap, setAnswersMap] = useState({});
  const [wrongCounts, setWrongCounts] = useState({}); // in-memory miss counter
  const [roundNumber, setRoundNumber] = useState(1);
  const [submitted, setSubmitted] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [resultFilter, setResultFilter] = useState('all');
  const [autoExplain, setAutoExplain] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isRandomMock = selectedExamId === RANDOM_MOCK_ID;
  const isAdvancedMock = selectedExamId === ADVANCED_MOCK_ID;

  const activeExam = useMemo(() => {
    if (isRandomMock) {
      return {
        id: RANDOM_MOCK_ID,
        title: 'Đề thi thử ngẫu nhiên (50 câu)',
        subtitle: 'Trộn ngẫu nhiên cả 5 chương & 5 mức độ · 90 phút',
        durationMinutes: 90,
        questions: [],
      };
    }
    if (isAdvancedMock) {
      return ADVANCED_MOCK_EXAM;
    }
    return REAL_EXAMS.find((e) => e.id === selectedExamId) || REAL_EXAMS[0];
  }, [selectedExamId, isRandomMock, isAdvancedMock]);

  const expectedCount = isRandomMock ? 50 : activeExam?.questions?.length || 0;

  // Timer countdown when exam is running
  useEffect(() => {
    if (!started || submitted || !activeExam) return undefined;
    if (remainingSeconds <= 0) {
      setSubmitted(true);
      return undefined;
    }
    const id = setInterval(() => {
      setRemainingSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [started, submitted, remainingSeconds, activeExam]);

  const handleSelectExam = (examId) => {
    setSelectedExamId(examId);
    setStarted(false);
    setSessionQuestions([]);
    setAnswersMap({});
    setSubmitted(false);
    setResultFilter('all');
    setAutoExplain(false);
    setMobileMenuOpen(false);
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartExam = (overrideShuffle) => {
    if (!activeExam) return;
    const shouldShuffle = typeof overrideShuffle === 'boolean' ? overrideShuffle : shuffleOrder;
    let questionsToRun;
    if (isRandomMock) {
      questionsToRun = shuffleArray(ALL_CHAPTER_QUESTIONS).slice(0, 50);
    } else {
      questionsToRun = shouldShuffle
        ? shuffleArray(activeExam.questions)
        : [...activeExam.questions];
    }
    setSessionQuestions(questionsToRun);
    setAnswersMap({});
    setRoundNumber(1);
    setSubmitted(false);
    setResultFilter('all');
    setAutoExplain(false);
    setRemainingSeconds((activeExam.durationMinutes || 90) * 60);
    setStarted(true);
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRetryQuestions = (includeUnanswered = false) => {
    const toRetry = sessionQuestions.filter((q) => {
      const picked = answersMap[q.id];
      if (includeUnanswered) return !picked || picked !== q.answer;
      return Boolean(picked) && picked !== q.answer;
    });
    if (toRetry.length === 0) return;
    const shuffled = shuffleArray(toRetry);
    setSessionQuestions(shuffled);
    setAnswersMap({});
    setRoundNumber((prev) => prev + 1);
    setSubmitted(false);
    setResultFilter('all');
    setAutoExplain(false);
    setRemainingSeconds(Math.max(3, Math.ceil(shuffled.length * 1.2)) * 60);
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePick = (qId, optKey) => {
    if (!started || submitted) return;
    setAnswersMap((prev) => ({ ...prev, [qId]: optKey }));
  };

  const handleSubmit = () => {
    if (started && !submitted) {
      setWrongCounts((prev) => {
        const next = { ...prev };
        for (const q of sessionQuestions) {
          const picked = answersMap[q.id];
          if (picked && picked !== q.answer) {
            next[q.id] = (next[q.id] || 0) + 1;
          }
        }
        return next;
      });
    }
    setSubmitted(true);
    setResultFilter('all');
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const results = useMemo(() => {
    if (!started || !submitted) return null;
    return computeQuizResults(sessionQuestions, answersMap);
  }, [started, submitted, sessionQuestions, answersMap]);

  const displayedQuestions = useMemo(() => {
    if (!started) return [];
    return sessionQuestions
      .map((q, idx) => ({ q, idx }))
      .filter(({ q }) => {
        if (!submitted || resultFilter === 'all') return true;
        const picked = answersMap[q.id];
        if (resultFilter === 'wrong') return Boolean(picked) && picked !== q.answer;
        if (resultFilter === 'unanswered') return !picked;
        return true;
      });
  }, [started, sessionQuestions, submitted, resultFilter, answersMap]);

  if (!activeExam) {
    return (
      <Layout title="Đề thi thật">
        <div className="gdh-main">
          <div className="gdh-empty">Chưa có dữ liệu đề thi thật.</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout
      title={`Đề thi thật · ${activeExam.title}`}
      description="Thi thử đề thi thật môn Giáo dục học (EDUC2802 — HCMUE) nguyên bản theo đúng form đề thi kết thúc học phần."
    >
      <div className="gdh-mobile-bar">
        <span style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--gdh-navy-900)' }}>
          {activeExam.title}
        </span>
        <button
          type="button"
          className="gdh-btn gdh-btn-secondary gdh-btn-sm"
          onClick={() => setMobileMenuOpen((v) => !v)}
        >
          {mobileMenuOpen ? <X size={15} /> : <Menu size={15} />}
          Chọn đề
        </button>
      </div>

      <div className={started ? 'gdh-shell gdh-shell-with-toc' : 'gdh-shell'}>
        <aside className={`gdh-sidebar ${mobileMenuOpen ? 'mobile-open' : ''}`}>
          <div className="gdh-sidebar-heading">
            Đề thi thật · PDF gốc ({REAL_EXAMS.length} đề)
          </div>
          {REAL_EXAMS.map((ex) => (
            <button
              key={ex.id}
              type="button"
              className={`gdh-sidebar-item ${selectedExamId === ex.id ? 'active' : ''}`}
              onClick={() => handleSelectExam(ex.id)}
            >
              <div className="gdh-sidebar-item-top">
                <span>{ex.title}</span>
                <span className="gdh-count-pill">{ex.questions.length}</span>
              </div>
              <div className="gdh-sidebar-item-sub">{ex.subtitle}</div>
            </button>
          ))}

          <div className="gdh-sidebar-heading" style={{ marginTop: '0.95rem' }}>
            Đề thi thử phát triển thêm
          </div>
          <button
            type="button"
            className={`gdh-sidebar-item ${isAdvancedMock ? 'active' : ''}`}
            onClick={() => handleSelectExam(ADVANCED_MOCK_ID)}
          >
            <div className="gdh-sidebar-item-top">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <Flame size={14} /> Đề thử nâng cao (Khó)
              </span>
              <span className="gdh-count-pill">{ADVANCED_MOCK_EXAM.questions.length}</span>
            </div>
            <div className="gdh-sidebar-item-sub">
              26 Rất khó + 24 Khó theo ma trận thật · 90 phút
            </div>
          </button>
          <button
            type="button"
            className={`gdh-sidebar-item ${isRandomMock ? 'active' : ''}`}
            onClick={() => handleSelectExam(RANDOM_MOCK_ID)}
          >
            <div className="gdh-sidebar-item-top">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <Shuffle size={14} /> Đề trộn ngẫu nhiên
              </span>
              <span className="gdh-count-pill">50</span>
            </div>
            <div className="gdh-sidebar-item-sub">
              50 câu trộn cả 5 chương &amp; 5 mức độ · 90 phút
            </div>
          </button>
        </aside>

        <main className="gdh-main">
          <nav className="gdh-breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Trang chủ</Link>
            <ChevronRight size={13} />
            <span>Đề thi thật</span>
            <ChevronRight size={13} />
            <span className="gdh-breadcrumb-current">{activeExam.title}</span>
          </nav>

          {/* Authentic HCMUE Exam Paper Header */}
          <section className="gdh-exam-paper" aria-label="Tiêu đề đề thi">
            <div className="gdh-exam-paper-grid">
              <div>
                <div className="gdh-exam-org">TRƯỜNG ĐẠI HỌC SƯ PHẠM TP.HCM</div>
                <div className="gdh-exam-org-sub">KHOA KHOA HỌC GIÁO DỤC</div>
                <div className="gdh-exam-underline" />
              </div>
              <div>
                <div className="gdh-exam-org">ĐỀ THI KẾT THÚC HỌC PHẦN</div>
                <div className="gdh-exam-org-sub">{activeExam.title}</div>
                <div className="gdh-exam-underline" />
              </div>
            </div>

            <div className="gdh-exam-meta-line">
              <span>
                <strong>Tên HP:</strong> {QUIZ_META.courseName.toUpperCase()}
              </span>
              <span>
                <strong>Mã HP:</strong> {QUIZ_META.courseCode}
              </span>
              <span>
                <strong>Số tín chỉ:</strong> {QUIZ_META.credits}
              </span>
              <span>
                <strong>Số câu:</strong> {expectedCount} câu
              </span>
              <span>
                <strong>Thời gian:</strong> {activeExam.durationMinutes} phút
              </span>
            </div>
            <div className="gdh-exam-note">
              {isRandomMock
                ? `(Đề thi thử rút ngẫu nhiên 50 câu từ toàn bộ ${QUIZ_META.totalUniqueQuestions} câu — gồm ${QUIZ_META.totalOriginalQuestions || 758} câu gốc & ${QUIZ_META.totalAuthoredHardQuestions || 60} câu nâng cao)`
                : isAdvancedMock
                  ? '(Đề thi thử phát triển chuyên sâu theo đúng ma trận thật: 8 Ch1 · 13 Ch2 · 10 Ch3 · 9 Ch4 · 10 Ch5 — toàn bộ 26 câu Rất khó + 24 câu Khó)'
                  : '(Nguyên bản 100% trích duy nhất từ file gdh tai lieu 2026 1.pdf · 1 đáp án A, B, C, D · Không lưu dữ liệu)'}
            </div>
          </section>

          {!started ? (
            <div className="gdh-config-card" style={{ textAlign: 'center', padding: '2.2rem 1.5rem' }}>
              <FileCheck2
                size={40}
                color="#16325b"
                style={{ margin: '0 auto 0.85rem', display: 'block' }}
              />
              <h2 style={{ margin: '0 0 0.5rem', color: 'var(--gdh-navy-950)' }}>
                Sẵn sàng làm {activeExam.title}?
              </h2>
              <p
                style={{
                  maxWidth: 580,
                  margin: '0 auto 1.25rem',
                  color: 'var(--gdh-text-muted)',
                  fontSize: '0.94rem',
                  lineHeight: 1.6,
                }}
              >
                Đề gồm <strong>{expectedCount} câu hỏi</strong> trắc nghiệm một đáp án đúng (A, B,
                C, D), thời gian làm bài <strong>{activeExam.durationMinutes} phút</strong>. Khi nộp
                bài, hệ thống chấm điểm thang 10, thống kê theo chương và cho phép bật/tắt lời giải
                thích chi tiết từng câu.
              </p>

              {!isRandomMock && (
                <div style={{ marginBottom: '1.25rem' }}>
                  <label className="gdh-toggle-label">
                    <input
                      type="checkbox"
                      checked={shuffleOrder}
                      onChange={(e) => setShuffleOrder(e.target.checked)}
                    />
                    Xáo trộn ngẫu nhiên thứ tự câu hỏi trong đề này
                  </label>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '0.7rem' }}>
                <button
                  type="button"
                  className="gdh-btn gdh-btn-primary"
                  onClick={() => handleStartExam()}
                >
                  <Play size={16} /> Bắt đầu tính giờ &amp; làm đề
                </button>
                {!isRandomMock && (
                  <button
                    type="button"
                    className="gdh-btn gdh-btn-secondary"
                    onClick={() => handleStartExam(true)}
                  >
                    <Shuffle size={16} /> Trộn thứ tự &amp; làm ngay
                  </button>
                )}
              </div>
            </div>
          ) : (
            <>
              {submitted && results && (
                <>
                  <ExamResultSummary
                    results={results}
                    title={`Kết quả ${activeExam.title}`}
                    filterMode={resultFilter}
                    onFilterChange={setResultFilter}
                    onReset={() => handleStartExam()}
                    onRetryWrong={() => handleRetryQuestions(false)}
                    onRetryWrongAndSkipped={() => handleRetryQuestions(true)}
                    roundNumber={roundNumber}
                  />
                  <div className="gdh-toolbar" style={{ padding: '0.7rem 1rem' }}>
                    <label className="gdh-toggle-label">
                      <input
                        type="checkbox"
                        checked={autoExplain}
                        onChange={(e) => setAutoExplain(e.target.checked)}
                      />
                      Tự động mở lời giải thích (Đúng / Sai) cho tất cả câu hỏi
                    </label>
                  </div>
                </>
              )}

              {displayedQuestions.length === 0 ? (
                <div className="gdh-empty">Không có câu hỏi nào trong mục lọc này.</div>
              ) : (
                displayedQuestions.map(({ q, idx }) => (
                  <QuestionCard
                    key={q.id}
                    question={q}
                    index={idx}
                    selectedOption={answersMap[q.id]}
                    onSelect={handlePick}
                    mode="exam"
                    submitted={submitted}
                    autoShowExplanation={submitted && autoExplain}
                    showSource={isRandomMock || isAdvancedMock}
                    missCount={wrongCounts[q.id] || 0}
                  />
                ))
              )}

              {!submitted && (
                <div style={{ display: 'flex', justifyContent: 'center', marginTop: '1.5rem' }}>
                  <button
                    type="button"
                    className="gdh-btn gdh-btn-primary"
                    onClick={handleSubmit}
                  >
                    Nộp bài &amp; chấm điểm
                  </button>
                </div>
              )}
            </>
          )}
        </main>

        {started && (
          <QuizNavigator
            questions={sessionQuestions}
            answersMap={answersMap}
            submitted={submitted}
            remainingSeconds={remainingSeconds}
            onSubmit={handleSubmit}
            onReset={() => handleStartExam()}
          />
        )}
      </div>
    </Layout>
  );
}
