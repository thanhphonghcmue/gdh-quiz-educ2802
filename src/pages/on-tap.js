import React, { useState, useMemo, useEffect } from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import { useLocation } from '@docusaurus/router';
import {
  Shuffle,
  RotateCcw,
  RefreshCw,
  ChevronRight,
  ChevronLeft,
  Menu,
  X,
  Search,
} from 'lucide-react';
import QuestionCard from '../components/QuestionCard';
import {
  QUIZ_META,
  CHAPTER_QUESTIONS,
  DIFFICULTY_OPTIONS,
  getChapterMeta,
  getDifficultyLabel,
  shuffleArray,
} from '../utils/quizData';

const PAGE_SIZE = 15;
const DIFF_PRESETS = [
  { key: 'tb-kha-rkho', label: 'TB + Khá + Rất khó', levels: ['trung-binh', 'kha', 'rat-kho'] },
  { key: 'bo-de', label: 'Bỏ Dễ', levels: ['trung-binh', 'kha', 'kho', 'rat-kho'] },
  { key: 'kha-plus', label: 'Khá + Khó + Rất khó', levels: ['kha', 'kho', 'rat-kho'] },
  { key: 'kho-plus', label: 'Khó + Rất khó', levels: ['kho', 'rat-kho'] },
];

export default function OnTapPage() {
  const location = useLocation();
  const [activeChapter, setActiveChapter] = useState(1);
  // Empty array = tất cả 5 mức độ; ngược lại lọc theo các mức đã chọn
  const [selectedDiffs, setSelectedDiffs] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [autoExplain, setAutoExplain] = useState(false);
  const [answersMap, setAnswersMap] = useState({});
  const [wrongCounts, setWrongCounts] = useState({}); // in-memory miss counter
  const [wrongOnlyFilter, setWrongOnlyFilter] = useState('all'); // 'all' | 'wrong' | 'repeat'
  const [orderIds, setOrderIds] = useState(null);
  const [page, setPage] = useState(1);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Read optional ?ch=N query param safely on client
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const chParam = Number(params.get('ch'));
    if (chParam >= 1 && chParam <= 5) {
      setActiveChapter(chParam);
      setSelectedDiffs([]);
      setSearchText('');
      setOrderIds(null);
      setPage(1);
    }
  }, [location.search]);

  const chapterMeta = getChapterMeta(activeChapter);
  const rawQuestions = CHAPTER_QUESTIONS[activeChapter] || [];

  const filteredQuestions = useMemo(() => {
    let list = rawQuestions;
    if (selectedDiffs.length > 0) {
      list = list.filter((q) => selectedDiffs.includes(q.difficulty));
    }
    if (wrongOnlyFilter === 'wrong') {
      list = list.filter((q) => (wrongCounts[q.id] || 0) >= 1);
    } else if (wrongOnlyFilter === 'repeat') {
      list = list.filter((q) => (wrongCounts[q.id] || 0) >= 2);
    }
    const kw = searchText.trim().toLowerCase();
    if (kw) {
      list = list.filter((q) => {
        const hay = [
          q.question,
          q.options?.A,
          q.options?.B,
          q.options?.C,
          q.options?.D,
          q.source,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        return hay.includes(kw);
      });
    }
    if (orderIds) {
      const rank = new Map(orderIds.map((id, i) => [id, i]));
      list = [...list].sort(
        (a, b) => (rank.get(a.id) ?? 99999) - (rank.get(b.id) ?? 99999)
      );
    }
    return list;
  }, [rawQuestions, selectedDiffs, wrongOnlyFilter, wrongCounts, searchText, orderIds]);

  const totalPages = Math.max(1, Math.ceil(filteredQuestions.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const visibleQuestions = filteredQuestions.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  // Session statistics for current chapter
  const chapterStats = useMemo(() => {
    let answered = 0;
    let correct = 0;
    let everWrong = 0;
    let repeatWrong = 0;
    for (const q of rawQuestions) {
      const picked = answersMap[q.id];
      if (picked) {
        answered += 1;
        if (picked === q.answer) correct += 1;
      }
      const mc = wrongCounts[q.id] || 0;
      if (mc >= 1) everWrong += 1;
      if (mc >= 2) repeatWrong += 1;
    }
    return { answered, correct, everWrong, repeatWrong, total: rawQuestions.length };
  }, [rawQuestions, answersMap, wrongCounts]);

  const handleSelectChapter = (chId) => {
    setActiveChapter(chId);
    setSelectedDiffs([]);
    setWrongOnlyFilter('all');
    setSearchText('');
    setOrderIds(null);
    setPage(1);
    setMobileMenuOpen(false);
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleDiff = (key) => {
    setSelectedDiffs((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
    setPage(1);
  };

  const applyPreset = (levels) => {
    setSelectedDiffs([...levels]);
    setPage(1);
  };

  const isPresetActive = (levels) =>
    selectedDiffs.length === levels.length && levels.every((k) => selectedDiffs.includes(k));

  const handlePick = (qId, optKey) => {
    const qObj = rawQuestions.find((x) => x.id === qId);
    setAnswersMap((prev) => ({ ...prev, [qId]: optKey }));
    if (qObj && optKey !== qObj.answer) {
      setWrongCounts((prev) => ({ ...prev, [qId]: (prev[qId] || 0) + 1 }));
    }
  };

  const handleRetryWrong = (minMiss = 1) => {
    const targetIds = rawQuestions
      .filter((q) => (wrongCounts[q.id] || 0) >= minMiss)
      .map((q) => q.id);
    if (targetIds.length === 0) return;
    setAnswersMap((prev) => {
      const next = { ...prev };
      for (const id of targetIds) delete next[id];
      return next;
    });
    setWrongOnlyFilter(minMiss >= 2 ? 'repeat' : 'wrong');
    setSelectedDiffs([]);
    setOrderIds(shuffleArray(targetIds));
    setPage(1);
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleShuffle = () => {
    setOrderIds(shuffleArray(rawQuestions.map((q) => q.id)));
    setPage(1);
  };

  const handleResetChapter = () => {
    setAnswersMap((prev) => {
      const next = { ...prev };
      for (const q of rawQuestions) delete next[q.id];
      return next;
    });
    setWrongOnlyFilter('all');
    setOrderIds(null);
    setPage(1);
  };

  const changePage = (newPage) => {
    setPage(newPage);
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <Layout
      title={`Ôn tập ${chapterMeta.code}`}
      description="Ôn tập trắc nghiệm Giáo dục học theo từng chương với phản hồi tức thì và lời giải thích chi tiết."
    >
      <div className="gdh-mobile-bar">
        <span style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--gdh-navy-900)' }}>
          {chapterMeta.code} ({chapterMeta.total} câu)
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

      <div className="gdh-shell">
        <aside className={`gdh-sidebar ${mobileMenuOpen ? 'mobile-open' : ''}`}>
          <div className="gdh-sidebar-heading" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>Ôn theo từng chương</span>
            <span className="gdh-count-pill">{QUIZ_META.totalUniqueQuestions}</span>
          </div>
          {QUIZ_META.chapters.map((ch) => (
            <button
              key={ch.id}
              type="button"
              className={`gdh-sidebar-item ${activeChapter === ch.id ? 'active' : ''}`}
              onClick={() => handleSelectChapter(ch.id)}
            >
              <div className="gdh-sidebar-item-top">
                <span>{ch.code}</span>
                <span className="gdh-count-pill">{ch.total} câu</span>
              </div>
              <div className="gdh-sidebar-item-sub">{ch.shortTitle}</div>
            </button>
          ))}

          <div
            style={{
              marginTop: '1.25rem',
              padding: '0.85rem',
              borderRadius: '10px',
              background: 'var(--gdh-surface-subtle)',
              border: '1px solid var(--gdh-border)',
              fontSize: '0.8rem',
              color: 'var(--gdh-text-muted)',
              lineHeight: 1.5,
            }}
          >
            <div style={{ fontWeight: 700, color: 'var(--gdh-navy-900)', marginBottom: 4 }}>
              Tiến độ phiên hiện tại
            </div>
            <div>
              Đã trả lời: <strong>{chapterStats.answered}/{chapterStats.total}</strong>
            </div>
            <div>
              Đúng: <strong style={{ color: '#059669' }}>{chapterStats.correct}</strong>
            </div>
            <div>
              Từng sai: <strong style={{ color: '#dc2626' }}>{chapterStats.everWrong}</strong>
              {chapterStats.repeatWrong > 0 && (
                <span> (sai ≥2 lần: {chapterStats.repeatWrong})</span>
              )}
            </div>
            {chapterStats.everWrong > 0 && (
              <button
                type="button"
                className="gdh-btn gdh-btn-danger gdh-btn-sm"
                style={{ width: '100%', marginTop: 8 }}
                onClick={() => handleRetryWrong(1)}
              >
                <RefreshCw size={13} /> Làm lại {chapterStats.everWrong} câu sai
              </button>
            )}
            <div style={{ fontSize: '0.73rem', color: 'var(--gdh-text-subtle)', marginTop: 6 }}>
              Dữ liệu chỉ tồn tại trong phiên này (không lưu vào trình duyệt).
            </div>
          </div>
        </aside>

        <main className="gdh-main">
          <nav className="gdh-breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Trang chủ</Link>
            <ChevronRight size={13} />
            <span>Ôn theo chương</span>
            <ChevronRight size={13} />
            <span className="gdh-breadcrumb-current">{chapterMeta.code}</span>
          </nav>

          <div className="gdh-page-header">
            <h1>
              {chapterMeta.code}: {chapterMeta.title}{' '}
              <span className="gdh-badge gdh-badge-ch" style={{ verticalAlign: 'middle', fontSize: '0.8rem' }}>
                {chapterMeta.total} câu
              </span>
            </h1>
            <p>{chapterMeta.summary}</p>
          </div>

          <div className="gdh-toolbar">
            <div className="gdh-toolbar-row" style={{ flexDirection: 'column', alignItems: 'stretch', gap: '0.5rem' }}>
              <div className="gdh-chip-group">
                <button
                  type="button"
                  className={`gdh-chip ${selectedDiffs.length === 0 ? 'active' : ''}`}
                  onClick={() => {
                    setSelectedDiffs([]);
                    setPage(1);
                  }}
                >
                  Tất cả ({chapterMeta.total})
                </button>
                {DIFFICULTY_OPTIONS.map((d) => {
                  const cnt = chapterMeta.byDifficulty?.[d.key] || 0;
                  const active = selectedDiffs.includes(d.key);
                  return (
                    <button
                      key={d.key}
                      type="button"
                      className={`gdh-chip ${active ? 'active' : ''}`}
                      onClick={() => toggleDiff(d.key)}
                    >
                      {active ? '✓ ' : '+ '}
                      {d.label} ({cnt})
                    </button>
                  );
                })}
              </div>

              <div className="gdh-chip-group">
                <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--gdh-text-subtle)', marginRight: 2 }}>
                  Trộn nhanh:
                </span>
                {DIFF_PRESETS.map((preset) => {
                  const presetCnt = preset.levels.reduce(
                    (acc, k) => acc + (chapterMeta.byDifficulty?.[k] || 0),
                    0
                  );
                  return (
                    <button
                      key={preset.key}
                      type="button"
                      className={`gdh-chip ${isPresetActive(preset.levels) ? 'active' : ''}`}
                      style={{ fontSize: '0.78rem', padding: '0.28rem 0.65rem' }}
                      onClick={() => applyPreset(preset.levels)}
                    >
                      {preset.label} ({presetCnt})
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="gdh-toolbar-row">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flex: 1, minWidth: 220 }}>
                <Search size={15} color="#64748b" />
                <input
                  type="text"
                  className="gdh-search-input"
                  placeholder="Tìm từ khóa trong câu hỏi hoặc đáp án..."
                  value={searchText}
                  onChange={(e) => {
                    setSearchText(e.target.value);
                    setPage(1);
                  }}
                />
              </div>

              <label className="gdh-toggle-label">
                <input
                  type="checkbox"
                  checked={autoExplain}
                  onChange={(e) => setAutoExplain(e.target.checked)}
                />
                Tự mở giải thích sau khi chọn
              </label>

              <div className="gdh-chip-group">
                <button
                  type="button"
                  className={`gdh-chip ${wrongOnlyFilter === 'wrong' ? 'active' : ''}`}
                  disabled={chapterStats.everWrong === 0}
                  onClick={() => {
                    setWrongOnlyFilter((prev) => (prev === 'wrong' ? 'all' : 'wrong'));
                    setPage(1);
                  }}
                >
                  Từng sai ({chapterStats.everWrong})
                </button>
                <button
                  type="button"
                  className={`gdh-chip ${wrongOnlyFilter === 'repeat' ? 'active' : ''}`}
                  disabled={chapterStats.repeatWrong === 0}
                  onClick={() => {
                    setWrongOnlyFilter((prev) => (prev === 'repeat' ? 'all' : 'repeat'));
                    setPage(1);
                  }}
                >
                  Hay sai ≥2 lần ({chapterStats.repeatWrong})
                </button>
                {chapterStats.everWrong > 0 && (
                  <button
                    type="button"
                    className="gdh-btn gdh-btn-danger gdh-btn-sm"
                    onClick={() => handleRetryWrong(wrongOnlyFilter === 'repeat' ? 2 : 1)}
                  >
                    <RefreshCw size={14} /> Làm lại câu sai
                  </button>
                )}
                <button
                  type="button"
                  className="gdh-btn gdh-btn-secondary gdh-btn-sm"
                  onClick={handleShuffle}
                >
                  <Shuffle size={14} /> Xáo trộn
                </button>
                <button
                  type="button"
                  className="gdh-btn gdh-btn-secondary gdh-btn-sm"
                  onClick={handleResetChapter}
                >
                  <RotateCcw size={14} /> Đặt lại
                </button>
              </div>
            </div>
          </div>

          {visibleQuestions.length === 0 ? (
            <div className="gdh-empty">
              Không tìm thấy câu hỏi phù hợp với bộ lọc hiện tại. Hãy thử đổi mức độ hoặc xóa từ
              khóa tìm kiếm.
            </div>
          ) : (
            <>
              <div
                style={{
                  fontSize: '0.82rem',
                  color: 'var(--gdh-text-subtle)',
                  marginBottom: '0.75rem',
                }}
              >
                Hiển thị câu {(safePage - 1) * PAGE_SIZE + 1}–
                {(safePage - 1) * PAGE_SIZE + visibleQuestions.length} trong tổng số{' '}
                <strong>{filteredQuestions.length}</strong> câu hỏi
                {selectedDiffs.length > 0 && (
                  <>
                    {' '}
                    (đã chọn: <strong>{selectedDiffs.map(getDifficultyLabel).join(' + ')}</strong>{' '}
                    trên tổng {chapterMeta.total} câu của {chapterMeta.code})
                  </>
                )}
                .
              </div>

              {visibleQuestions.map((q, idx) => (
                <QuestionCard
                  key={q.id}
                  question={q}
                  index={(safePage - 1) * PAGE_SIZE + idx}
                  selectedOption={answersMap[q.id]}
                  onSelect={handlePick}
                  mode="practice"
                  autoShowExplanation={autoExplain}
                  missCount={wrongCounts[q.id] || 0}
                />
              ))}

              {totalPages > 1 && (
                <div className="gdh-pagination">
                  <button
                    type="button"
                    className="gdh-btn gdh-btn-secondary gdh-btn-sm"
                    disabled={safePage <= 1}
                    onClick={() => changePage(safePage - 1)}
                  >
                    <ChevronLeft size={15} /> Trang trước
                  </button>
                  <span style={{ fontSize: '0.86rem', color: 'var(--gdh-text-muted)' }}>
                    Trang <strong>{safePage}</strong> / {totalPages}
                  </span>
                  <button
                    type="button"
                    className="gdh-btn gdh-btn-secondary gdh-btn-sm"
                    disabled={safePage >= totalPages}
                    onClick={() => changePage(safePage + 1)}
                  >
                    Trang sau <ChevronRight size={15} />
                  </button>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </Layout>
  );
}
