import React, { useState, useMemo, useEffect } from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import {
  ChevronRight,
  Play,
  Shuffle,
  SlidersHorizontal,
  ArrowLeft,
  Menu,
  X,
  Info,
  Sparkles,
} from 'lucide-react';
import QuestionCard from '../components/QuestionCard';
import QuizNavigator from '../components/QuizNavigator';
import ExamResultSummary from '../components/ExamResultSummary';
import {
  QUIZ_META,
  CHAPTER_QUESTIONS,
  ALL_CHAPTER_QUESTIONS,
  DIFFICULTY_OPTIONS,
  getChapterMeta,
  getDifficultyLabel,
  shuffleArray,
  computeQuizResults,
} from '../utils/quizData';

const COUNT_CHOICES = [10, 20, 30, 50, 'all'];
const ALL_DIFF_KEYS = DIFFICULTY_OPTIONS.map((d) => d.key);
const DIFF_PRESETS = [
  { key: 'tb-kha-rkho', label: 'TB + Khá + Rất khó', levels: ['trung-binh', 'kha', 'rat-kho'] },
  { key: 'bo-de', label: 'Bỏ Dễ (TB → Rất khó)', levels: ['trung-binh', 'kha', 'kho', 'rat-kho'] },
  { key: 'kha-plus', label: 'Khá + Khó + Rất khó', levels: ['kha', 'kho', 'rat-kho'] },
  { key: 'kho-plus', label: 'Khó + Rất khó', levels: ['kho', 'rat-kho'] },
];

export default function DeTheoChuongPage() {
  // 'all' = trộn cả 5 chương, 1..5 = từng chương cụ thể
  const [selectedChapter, setSelectedChapter] = useState(1);
  // 'de'|'trung-binh'|'kha'|'kho'|'rat-kho'|'random'|'custom'
  const [selectedDiff, setSelectedDiff] = useState('random');
  const [customDiffs, setCustomDiffs] = useState([]);
  const [selectedCount, setSelectedCount] = useState(20);
  const [useTimer, setUseTimer] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Active quiz session state (in-memory only, zero persistence)
  const [quizSession, setQuizSession] = useState(null);
  const [answersMap, setAnswersMap] = useState({});
  const [wrongCounts, setWrongCounts] = useState({}); // in-memory miss counter
  const [roundNumber, setRoundNumber] = useState(1);
  const [submitted, setSubmitted] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState(null);
  const [resultFilter, setResultFilter] = useState('all');
  const [autoExplainAfterSubmit, setAutoExplainAfterSubmit] = useState(false);

  const isAllChapters = selectedChapter === 'all';
  const chapterMeta = isAllChapters ? null : getChapterMeta(selectedChapter);
  const rawPool = isAllChapters
    ? ALL_CHAPTER_QUESTIONS
    : CHAPTER_QUESTIONS[selectedChapter] || [];

  const diffCounts = useMemo(() => {
    const counts = {};
    for (const d of DIFFICULTY_OPTIONS) counts[d.key] = 0;
    for (const q of rawPool) {
      counts[q.difficulty] = (counts[q.difficulty] || 0) + 1;
    }
    return counts;
  }, [rawPool]);

  const availablePool = useMemo(() => {
    if (selectedDiff === 'random') return rawPool;
    if (selectedDiff === 'custom') {
      return rawPool.filter((q) => customDiffs.includes(q.difficulty));
    }
    return rawPool.filter((q) => q.difficulty === selectedDiff);
  }, [rawPool, selectedDiff, customDiffs]);

  // Countdown timer when active
  useEffect(() => {
    if (!quizSession || submitted || remainingSeconds === null) return undefined;
    if (remainingSeconds <= 0) {
      setSubmitted(true);
      return undefined;
    }
    const id = setInterval(() => {
      setRemainingSeconds((prev) => (prev !== null && prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [quizSession, submitted, remainingSeconds]);

  const toggleCustomDiff = (key) => {
    if (selectedDiff !== 'custom') {
      const initial =
        selectedDiff === 'random'
          ? [key]
          : selectedDiff === key
            ? [key]
            : [selectedDiff, key];
      setSelectedDiff('custom');
      setCustomDiffs(initial);
      return;
    }
    setCustomDiffs((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const applyPreset = (levels) => {
    setSelectedDiff('custom');
    setCustomDiffs([...levels]);
  };

  const isPresetActive = (levels) =>
    selectedDiff === 'custom' &&
    customDiffs.length === levels.length &&
    levels.every((k) => customDiffs.includes(k));

  const startQuiz = (overrideDiff) => {
    const diffToUse = overrideDiff || selectedDiff;
    let pool = rawPool;
    if (diffToUse === 'custom') {
      pool = rawPool.filter((q) => customDiffs.includes(q.difficulty));
    } else if (diffToUse !== 'random') {
      pool = rawPool.filter((q) => q.difficulty === diffToUse);
    }
    if (pool.length === 0) return;

    const shuffled = shuffleArray(pool);
    const takeCount =
      selectedCount === 'all' ? shuffled.length : Math.min(selectedCount, shuffled.length);
    const chosen = shuffled.slice(0, takeCount);
    const duration = useTimer ? Math.max(5, Math.ceil(chosen.length * 1.5)) * 60 : null;

    setSelectedDiff(diffToUse);
    setQuizSession({
      questions: chosen,
      chapterId: selectedChapter,
      diff: diffToUse,
      customDiffs: [...customDiffs],
      durationSeconds: duration,
    });
    setAnswersMap({});
    setRoundNumber(1);
    setSubmitted(false);
    setResultFilter('all');
    setRemainingSeconds(duration);
    setMobileMenuOpen(false);
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRetryQuestions = (includeUnanswered = false) => {
    if (!quizSession) return;
    const toRetry = quizSession.questions.filter((q) => {
      const picked = answersMap[q.id];
      if (includeUnanswered) return !picked || picked !== q.answer;
      return Boolean(picked) && picked !== q.answer;
    });
    if (toRetry.length === 0) return;
    const shuffled = shuffleArray(toRetry);
    const duration = useTimer ? Math.max(3, Math.ceil(shuffled.length * 1.2)) * 60 : null;
    setQuizSession((prev) => ({
      ...prev,
      questions: shuffled,
      durationSeconds: duration,
      isRetryRound: true,
    }));
    setRoundNumber((prev) => prev + 1);
    setAnswersMap({});
    setSubmitted(false);
    setResultFilter('all');
    setRemainingSeconds(duration);
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectChapter = (chId) => {
    setSelectedChapter(chId);
    setQuizSession(null);
    setSubmitted(false);
    setAnswersMap({});
    setRoundNumber(1);
    setMobileMenuOpen(false);
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePick = (qId, optKey) => {
    if (submitted) return;
    setAnswersMap((prev) => ({ ...prev, [qId]: optKey }));
  };

  const handleSubmit = () => {
    if (quizSession && !submitted) {
      setWrongCounts((prev) => {
        const next = { ...prev };
        for (const q of quizSession.questions) {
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

  const handleResetSameConfig = () => {
    startQuiz(quizSession?.diff || selectedDiff);
  };

  const results = useMemo(() => {
    if (!quizSession || !submitted) return null;
    return computeQuizResults(quizSession.questions, answersMap);
  }, [quizSession, submitted, answersMap]);

  const displayedQuestions = useMemo(() => {
    if (!quizSession) return [];
    return quizSession.questions
      .map((q, idx) => ({ q, idx }))
      .filter(({ q }) => {
        if (!submitted || resultFilter === 'all') return true;
        const picked = answersMap[q.id];
        if (resultFilter === 'wrong') return Boolean(picked) && picked !== q.answer;
        if (resultFilter === 'unanswered') return !picked;
        return true;
      });
  }, [quizSession, submitted, resultFilter, answersMap]);

  const activeScopeTitle = isAllChapters
    ? 'Toàn học phần (5 chương)'
    : chapterMeta.code;

  const activeLabel = quizSession
    ? quizSession.diff === 'random'
      ? 'Trộn ngẫu nhiên tất cả mức độ'
      : quizSession.diff === 'custom'
        ? `Trộn: ${quizSession.customDiffs.map(getDifficultyLabel).join(' + ')}`
        : `Mức độ: ${getDifficultyLabel(quizSession.diff)}`
    : null;

  const plannedCount =
    availablePool.length === 0
      ? 0
      : selectedCount === 'all'
        ? availablePool.length
        : Math.min(selectedCount, availablePool.length);

  return (
    <Layout
      title="Đề thi theo từng chương"
      description="Tạo đề thi trắc nghiệm Giáo dục học theo chương và 5 mức độ: Dễ, Trung bình, Khá, Khó, Rất khó hoặc Trộn mức độ ngẫu nhiên."
    >
      <div className="gdh-mobile-bar">
        <span style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--gdh-navy-900)' }}>
          {activeScopeTitle} ({rawPool.length} câu)
        </span>
        <button
          type="button"
          className="gdh-btn gdh-btn-secondary gdh-btn-sm"
          onClick={() => setMobileMenuOpen((v) => !v)}
        >
          {mobileMenuOpen ? <X size={15} /> : <Menu size={15} />}
          Chọn chương
        </button>
      </div>

      <div className={quizSession ? 'gdh-shell gdh-shell-with-toc' : 'gdh-shell'}>
        <aside className={`gdh-sidebar ${mobileMenuOpen ? 'mobile-open' : ''}`}>
          <div className="gdh-sidebar-heading">Phạm vi tạo đề</div>
          <button
            type="button"
            className={`gdh-sidebar-item ${selectedChapter === 'all' ? 'active' : ''}`}
            onClick={() => handleSelectChapter('all')}
          >
            <div className="gdh-sidebar-item-top">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <Sparkles size={14} /> Trộn cả 5 chương
              </span>
              <span className="gdh-count-pill">{QUIZ_META.totalUniqueQuestions}</span>
            </div>
            <div className="gdh-sidebar-item-sub">Đề tổng hợp toàn học phần</div>
          </button>

          <div className="gdh-sidebar-heading" style={{ marginTop: '0.9rem' }}>
            Từng chương riêng
          </div>
          {QUIZ_META.chapters.map((ch) => (
            <button
              key={ch.id}
              type="button"
              className={`gdh-sidebar-item ${selectedChapter === ch.id ? 'active' : ''}`}
              onClick={() => handleSelectChapter(ch.id)}
            >
              <div className="gdh-sidebar-item-top">
                <span>{ch.code}</span>
                <span className="gdh-count-pill">{ch.total} câu</span>
              </div>
              <div className="gdh-sidebar-item-sub">{ch.shortTitle}</div>
            </button>
          ))}
        </aside>

        <main className="gdh-main">
          <nav className="gdh-breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Trang chủ</Link>
            <ChevronRight size={13} />
            <span>Đề theo chương</span>
            <ChevronRight size={13} />
            <span className="gdh-breadcrumb-current">{activeScopeTitle}</span>
          </nav>

          {!quizSession ? (
            <>
              <div className="gdh-page-header">
                <h1>
                  {isAllChapters
                    ? 'Đề tổng hợp ngẫu nhiên (Chương 1 → Chương 5)'
                    : `Đề thi ${chapterMeta.code}: ${chapterMeta.title}`}{' '}
                  <span className="gdh-badge gdh-badge-ch" style={{ verticalAlign: 'middle', fontSize: '0.8rem' }}>
                    {rawPool.length} câu
                  </span>
                </h1>
                <p>
                  Hiện có tổng cộng <strong>{rawPool.length} câu hỏi</strong> (gốc &amp; tình huống
                  sát giáo trình HCMUE 2026). Chọn 1 mức độ riêng lẻ,{' '}
                  <strong>Trộn ngẫu nhiên cả 5 mức</strong>, hoặc tự chọn nhiều mức độ (ví dụ:{' '}
                  <em>Trung bình + Khá + Rất khó</em>).
                </p>
              </div>

              <div className="gdh-config-card">
                <div className="gdh-config-block">
                  <div className="gdh-config-label">
                    <SlidersHorizontal size={16} /> Bước 1: Chọn mức độ hoặc trộn ngẫu nhiên
                  </div>
                  <div className="gdh-diff-grid">
                    {DIFFICULTY_OPTIONS.map((d) => {
                      const cnt = diffCounts[d.key] || 0;
                      return (
                        <button
                          key={d.key}
                          type="button"
                          disabled={cnt === 0}
                          className={`gdh-diff-card ${selectedDiff === d.key ? 'active' : ''}`}
                          onClick={() => setSelectedDiff(d.key)}
                        >
                          <div className="gdh-diff-card-title">
                            <span>{d.label}</span>
                            <span className={`gdh-badge gdh-diff-${d.key}`}>{cnt} câu</span>
                          </div>
                          <div className="gdh-diff-card-sub">{d.desc}</div>
                        </button>
                      );
                    })}

                    <button
                      type="button"
                      className={`gdh-diff-card ${selectedDiff === 'random' ? 'active' : ''}`}
                      onClick={() => setSelectedDiff('random')}
                    >
                      <div className="gdh-diff-card-title">
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                          <Shuffle size={15} /> Trộn ngẫu nhiên
                        </span>
                        <span className="gdh-badge gdh-badge-ch">{rawPool.length} câu</span>
                      </div>
                      <div className="gdh-diff-card-sub">
                        Trộn ngẫu nhiên cả 5 mức độ của {isAllChapters ? '5 chương' : chapterMeta.code}
                      </div>
                    </button>
                  </div>

                  {/* Custom multi-level mix */}
                  <div
                    style={{
                      marginTop: '0.9rem',
                      padding: '0.95rem 1.05rem',
                      borderRadius: '10px',
                      background:
                        selectedDiff === 'custom'
                          ? 'var(--gdh-navy-50)'
                          : 'var(--gdh-surface-subtle)',
                      border:
                        selectedDiff === 'custom'
                          ? '1.5px solid var(--gdh-navy-800)'
                          : '1px solid var(--gdh-border)',
                    }}
                  >
                    <div
                      style={{
                        fontSize: '0.84rem',
                        fontWeight: 700,
                        color: 'var(--gdh-navy-900)',
                        marginBottom: '0.5rem',
                      }}
                    >
                      Hoặc tự phối trộn các mức độ mong muốn (chọn nhanh hoặc tích từng mức):
                    </div>

                    <div className="gdh-chip-group" style={{ marginBottom: '0.6rem' }}>
                      {DIFF_PRESETS.map((preset) => {
                        const presetCnt = preset.levels.reduce(
                          (acc, k) => acc + (diffCounts[k] || 0),
                          0
                        );
                        const active = isPresetActive(preset.levels);
                        return (
                          <button
                            key={preset.key}
                            type="button"
                            className={`gdh-chip ${active ? 'active' : ''}`}
                            onClick={() => applyPreset(preset.levels)}
                          >
                            {preset.label} ({presetCnt} câu)
                          </button>
                        );
                      })}
                    </div>

                    <div className="gdh-chip-group">
                      {DIFFICULTY_OPTIONS.map((d) => {
                        const checked = selectedDiff === 'custom' && customDiffs.includes(d.key);
                        return (
                          <label
                            key={d.key}
                            className={`gdh-chip ${checked ? 'active' : ''}`}
                            style={{ cursor: 'pointer' }}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleCustomDiff(d.key)}
                              style={{ display: 'none' }}
                            />
                            {checked ? '✓ ' : '+ '}
                            {d.label} ({diffCounts[d.key] || 0})
                          </label>
                        );
                      })}
                    </div>

                    {selectedDiff === 'custom' && (
                      <div
                        style={{
                          marginTop: '0.65rem',
                          fontSize: '0.82rem',
                          color: customDiffs.length > 0 ? 'var(--gdh-navy-900)' : '#dc2626',
                          fontWeight: 600,
                        }}
                      >
                        {customDiffs.length > 0 ? (
                          <>
                            Đang trộn:{' '}
                            {ALL_DIFF_KEYS.filter((k) => customDiffs.includes(k))
                              .map((k) => `${getDifficultyLabel(k)} (${diffCounts[k] || 0})`)
                              .join(' + ')}{' '}
                            = <strong>{availablePool.length} câu khả dụng</strong>
                          </>
                        ) : (
                          'Hãy chọn ít nhất 1 mức độ để tạo đề.'
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <div className="gdh-config-block">
                  <div className="gdh-config-label">Bước 2: Chọn số lượng câu hỏi</div>
                  <div className="gdh-chip-group">
                    {COUNT_CHOICES.map((c) => {
                      const label =
                        c === 'all'
                          ? `Tất cả (${availablePool.length} câu)`
                          : `${c} câu${
                              availablePool.length < c
                                ? ` (tối đa ${availablePool.length})`
                                : ''
                            }`;
                      return (
                        <button
                          key={String(c)}
                          type="button"
                          className={`gdh-chip ${selectedCount === c ? 'active' : ''}`}
                          onClick={() => setSelectedCount(c)}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="gdh-config-block">
                  <label className="gdh-toggle-label">
                    <input
                      type="checkbox"
                      checked={useTimer}
                      onChange={(e) => setUseTimer(e.target.checked)}
                    />
                    Bật đồng hồ đếm ngược (1,5 phút / câu, tối thiểu 5 phút)
                  </label>
                </div>

                {selectedDiff !== 'random' && availablePool.length > 0 && availablePool.length < 10 && !isAllChapters && (
                  <div className="gdh-notice-strip" style={{ marginBottom: '1rem' }}>
                    <Info size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                    <span>
                      Trong phạm vi {chapterMeta.code}, bộ lọc đang chọn hiện có{' '}
                      <strong>{availablePool.length} câu</strong>. Bạn có thể chọn thêm mức độ khác
                      để trộn đề đầy hơn.
                    </span>
                  </div>
                )}

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.7rem' }}>
                  <button
                    type="button"
                    className="gdh-btn gdh-btn-primary"
                    disabled={availablePool.length === 0}
                    onClick={() => startQuiz()}
                  >
                    <Play size={16} /> Bắt đầu làm đề ({plannedCount} câu)
                  </button>
                  <button
                    type="button"
                    className="gdh-btn gdh-btn-secondary"
                    onClick={() => startQuiz('random')}
                  >
                    <Shuffle size={16} /> Bốc đề trộn mức độ ngẫu nhiên ngay
                  </button>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="gdh-page-header">
                <div
                  className="gdh-toolbar-row"
                  style={{ marginBottom: '0.5rem', justifyContent: 'space-between' }}
                >
                  <button
                    type="button"
                    className="gdh-btn gdh-btn-ghost gdh-btn-sm"
                    style={{ paddingLeft: 0 }}
                    onClick={() => {
                      setQuizSession(null);
                      setSubmitted(false);
                      setAnswersMap({});
                    }}
                  >
                    <ArrowLeft size={15} /> Đổi chương / mức độ
                  </button>
                  <span className="gdh-badge gdh-badge-ch">
                    {activeLabel} · {quizSession.questions.length} câu
                  </span>
                </div>
                <h1>
                  {isAllChapters
                    ? 'Đề tổng hợp toàn học phần (5 chương)'
                    : `Đề thi ${chapterMeta.code}: ${chapterMeta.title}`}
                </h1>
                <p>
                  Chọn 1 đáp án đúng nhất (A, B, C hoặc D) cho mỗi câu. Có thể bật xem giải thích
                  bên dưới từng câu hỏi bất kỳ lúc nào.
                </p>
              </div>

              {submitted && results && (
                <>
                  <ExamResultSummary
                    results={results}
                    title={`Kết quả ${activeScopeTitle}`}
                    filterMode={resultFilter}
                    onFilterChange={setResultFilter}
                    onReset={handleResetSameConfig}
                    onRetryWrong={() => handleRetryQuestions(false)}
                    onRetryWrongAndSkipped={() => handleRetryQuestions(true)}
                    roundNumber={roundNumber}
                  />
                  <div className="gdh-toolbar" style={{ padding: '0.7rem 1rem' }}>
                    <label className="gdh-toggle-label">
                      <input
                        type="checkbox"
                        checked={autoExplainAfterSubmit}
                        onChange={(e) => setAutoExplainAfterSubmit(e.target.checked)}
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
                    autoShowExplanation={submitted && autoExplainAfterSubmit}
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
                    Nộp bài &amp; xem điểm
                  </button>
                </div>
              )}
            </>
          )}
        </main>

        {quizSession && (
          <QuizNavigator
            questions={quizSession.questions}
            answersMap={answersMap}
            submitted={submitted}
            remainingSeconds={remainingSeconds}
            onSubmit={handleSubmit}
            onReset={handleResetSameConfig}
          />
        )}
      </div>
    </Layout>
  );
}
