import React, { useState, useMemo, useEffect, useCallback } from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import {
  ChevronRight,
  ChevronLeft,
  RotateCcw,
  Shuffle,
  CheckCircle2,
  RefreshCw,
  Table2,
  Layers,
  Menu,
  X,
  BookOpen,
} from 'lucide-react';
import { QUIZ_META, FLASHCARDS, shuffleArray } from '../utils/quizData';

const TYPE_OPTIONS = [
  { key: 'all', label: 'Tất cả' },
  { key: 'number', label: 'Con số vàng' },
  { key: 'keyword', label: 'Cụm từ khóa / Trích dẫn' },
  { key: 'pair', label: 'Phân biệt dễ nhầm' },
];

const TYPE_LABELS = {
  number: 'Con số vàng',
  keyword: 'Từ khóa / Trích dẫn',
  pair: 'Phân biệt dễ nhầm',
};

export default function FlashcardPage() {
  const [selectedChapter, setSelectedChapter] = useState('all'); // 'all' | 1..5
  const [selectedTopic, setSelectedTopic] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'review' | 'known'
  const [viewMode, setViewMode] = useState('card'); // 'card' | 'table'
  const [orderIds, setOrderIds] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [cardStatus, setCardStatus] = useState({}); // in-memory only: { [id]: 'known' | 'review' }
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Topics available for selected chapter
  const topicOptions = useMemo(() => {
    const base =
      selectedChapter === 'all'
        ? FLASHCARDS
        : FLASHCARDS.filter((c) => c.chapter === selectedChapter);
    return Array.from(new Set(base.map((c) => c.topic)));
  }, [selectedChapter]);

  const filteredCards = useMemo(() => {
    let list = FLASHCARDS;
    if (selectedChapter !== 'all') {
      list = list.filter((c) => c.chapter === selectedChapter);
    }
    if (selectedTopic !== 'all') {
      list = list.filter((c) => c.topic === selectedTopic);
    }
    if (typeFilter !== 'all') {
      list = list.filter((c) => c.type === typeFilter);
    }
    if (statusFilter === 'known') {
      list = list.filter((c) => cardStatus[c.id] === 'known');
    } else if (statusFilter === 'review') {
      list = list.filter((c) => cardStatus[c.id] !== 'known');
    }
    if (orderIds) {
      const rank = new Map(orderIds.map((id, i) => [id, i]));
      list = [...list].sort(
        (a, b) => (rank.get(a.id) ?? 99999) - (rank.get(b.id) ?? 99999)
      );
    }
    return list;
  }, [selectedChapter, selectedTopic, typeFilter, statusFilter, cardStatus, orderIds]);

  const safeIndex = filteredCards.length > 0 ? Math.min(currentIndex, filteredCards.length - 1) : 0;
  const currentCard = filteredCards[safeIndex] || null;

  // In-memory stats
  const stats = useMemo(() => {
    const scope =
      selectedChapter === 'all'
        ? FLASHCARDS
        : FLASHCARDS.filter((c) => c.chapter === selectedChapter);
    let known = 0;
    let review = 0;
    for (const c of scope) {
      if (cardStatus[c.id] === 'known') known += 1;
      else if (cardStatus[c.id] === 'review') review += 1;
    }
    return {
      total: scope.length,
      known,
      review,
      remaining: scope.length - known,
    };
  }, [selectedChapter, cardStatus]);

  const goPrev = useCallback(() => {
    if (filteredCards.length === 0) return;
    setFlipped(false);
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : filteredCards.length - 1));
  }, [filteredCards.length]);

  const goNext = useCallback(() => {
    if (filteredCards.length === 0) return;
    setFlipped(false);
    setCurrentIndex((prev) => (prev + 1 < filteredCards.length ? prev + 1 : 0));
  }, [filteredCards.length]);

  // Keyboard shortcuts: Space to flip, ArrowLeft / ArrowRight to move
  useEffect(() => {
    if (viewMode !== 'card') return undefined;
    const onKeyDown = (e) => {
      if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
      if (e.code === 'Space') {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (e.code === 'ArrowRight') {
        goNext();
      } else if (e.code === 'ArrowLeft') {
        goPrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [viewMode, goNext, goPrev]);

  const handleSelectChapter = (chId) => {
    setSelectedChapter(chId);
    setSelectedTopic('all');
    setOrderIds(null);
    setCurrentIndex(0);
    setFlipped(false);
    setMobileMenuOpen(false);
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleMark = (status) => {
    if (!currentCard) return;
    setCardStatus((prev) => ({ ...prev, [currentCard.id]: status }));
    setFlipped(false);
    if (statusFilter === 'all' && filteredCards.length > 1) {
      setCurrentIndex((prev) => (prev + 1 < filteredCards.length ? prev + 1 : 0));
    }
  };

  const handleShuffle = () => {
    setOrderIds(shuffleArray(FLASHCARDS.map((c) => c.id)));
    setCurrentIndex(0);
    setFlipped(false);
  };

  const handleReset = () => {
    setCardStatus({});
    setStatusFilter('all');
    setTypeFilter('all');
    setSelectedTopic('all');
    setOrderIds(null);
    setCurrentIndex(0);
    setFlipped(false);
  };

  const activeChapterTitle =
    selectedChapter === 'all'
      ? 'Toàn bộ 5 chương'
      : `Chương ${selectedChapter}: ${
          QUIZ_META.chapters.find((c) => c.id === selectedChapter)?.shortTitle || ''
        }`;

  return (
    <Layout
      title="Flashcard Con số & Từ khóa"
      description="154 thẻ flashcard lật 3D tổng hợp đầy đủ 38 trang Tài liệu chuyên sâu môn Giáo dục học (EDUC2802): con số vàng, trích dẫn, 20 cặp khái niệm dễ nhầm và từ khóa trọng tâm."
    >
      <div className="gdh-mobile-bar">
        <span style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--gdh-navy-900)' }}>
          Flashcard · {activeChapterTitle}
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
          <div className="gdh-sidebar-heading">Flashcard theo chương</div>
          <button
            type="button"
            className={`gdh-sidebar-item ${selectedChapter === 'all' ? 'active' : ''}`}
            onClick={() => handleSelectChapter('all')}
          >
            <div className="gdh-sidebar-item-top">
              <span>Toàn bộ 5 chương</span>
              <span className="gdh-count-pill">{FLASHCARDS.length}</span>
            </div>
            <div className="gdh-sidebar-item-sub">Tài liệu chuyên sâu 38 trang</div>
          </button>

          {QUIZ_META.chapters.map((ch) => {
            const cnt = FLASHCARDS.filter((c) => c.chapter === ch.id).length;
            return (
              <button
                key={ch.id}
                type="button"
                className={`gdh-sidebar-item ${selectedChapter === ch.id ? 'active' : ''}`}
                onClick={() => handleSelectChapter(ch.id)}
              >
                <div className="gdh-sidebar-item-top">
                  <span>{ch.code}</span>
                  <span className="gdh-count-pill">{cnt}</span>
                </div>
                <div className="gdh-sidebar-item-sub">{ch.shortTitle}</div>
              </button>
            );
          })}

          <div
            style={{
              marginTop: '1.2rem',
              padding: '0.85rem',
              borderRadius: '10px',
              background: 'var(--gdh-surface-subtle)',
              border: '1px solid var(--gdh-border)',
              fontSize: '0.8rem',
              color: 'var(--gdh-text-muted)',
              lineHeight: 1.55,
            }}
          >
            <div style={{ fontWeight: 700, color: 'var(--gdh-navy-900)', marginBottom: 4 }}>
              Tiến độ phiên hiện tại
            </div>
            <div>
              Đã thuộc: <strong style={{ color: '#059669' }}>{stats.known}/{stats.total}</strong>
            </div>
            <div>
              Cần ôn lại: <strong style={{ color: '#dc2626' }}>{stats.review}</strong>
            </div>
            <div>Chưa thuộc còn lại: <strong>{stats.remaining}</strong></div>
            {stats.remaining > 0 && statusFilter !== 'review' && (
              <button
                type="button"
                className="gdh-btn gdh-btn-secondary gdh-btn-sm"
                style={{ width: '100%', marginTop: 8 }}
                onClick={() => {
                  setStatusFilter('review');
                  setCurrentIndex(0);
                  setFlipped(false);
                }}
              >
                <RefreshCw size={13} /> Ôn thẻ chưa thuộc ({stats.remaining})
              </button>
            )}
            <div style={{ fontSize: '0.73rem', color: 'var(--gdh-text-subtle)', marginTop: 6 }}>
              Không lưu vào trình duyệt — đặt lại khi tải lại trang.
            </div>
          </div>
        </aside>

        <main className="gdh-main">
          <nav className="gdh-breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Trang chủ</Link>
            <ChevronRight size={13} />
            <span>Flashcard</span>
            <ChevronRight size={13} />
            <span className="gdh-breadcrumb-current">{activeChapterTitle}</span>
          </nav>

          <div className="gdh-page-header">
            <h1>Flashcard Con số &amp; Cụm từ khóa — {activeChapterTitle}</h1>
            <p>
              Trích đầy đủ từ{' '}
              <strong>Tai_lieu_ly_thuyet_GDH_ban_chuyen_sau_35_40_trang.pdf</strong> (154 thẻ bao
              quát toàn bộ 5 chương: 34 con số vàng, 20 cặp khái niệm dễ nhầm &amp; 100 từ khóa /
              trích dẫn theo 10 chuyên đề). Nhấn thẻ hoặc phím <code>Space</code> để lật; phím{' '}
              <code>←</code> / <code>→</code> để chuyển thẻ.
            </p>
          </div>

          <div className="gdh-toolbar">
            <div className="gdh-toolbar-row">
              <div className="gdh-chip-group">
                {TYPE_OPTIONS.map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    className={`gdh-chip ${typeFilter === t.key ? 'active' : ''}`}
                    onClick={() => {
                      setTypeFilter(t.key);
                      setCurrentIndex(0);
                      setFlipped(false);
                    }}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <div className="gdh-chip-group">
                <button
                  type="button"
                  className={`gdh-chip ${viewMode === 'card' ? 'active' : ''}`}
                  onClick={() => setViewMode('card')}
                >
                  <Layers size={13} /> Thẻ lật
                </button>
                <button
                  type="button"
                  className={`gdh-chip ${viewMode === 'table' ? 'active' : ''}`}
                  onClick={() => setViewMode('table')}
                >
                  <Table2 size={13} /> Bảng tra nhanh
                </button>
              </div>
            </div>

            <div className="gdh-toolbar-row">
              <div className="gdh-chip-group">
                <button
                  type="button"
                  className={`gdh-chip ${selectedTopic === 'all' ? 'active' : ''}`}
                  onClick={() => {
                    setSelectedTopic('all');
                    setCurrentIndex(0);
                    setFlipped(false);
                  }}
                >
                  Tất cả chuyên đề
                </button>
                {topicOptions.map((tp) => (
                  <button
                    key={tp}
                    type="button"
                    className={`gdh-chip ${selectedTopic === tp ? 'active' : ''}`}
                    onClick={() => {
                      setSelectedTopic(tp);
                      setCurrentIndex(0);
                      setFlipped(false);
                    }}
                  >
                    {tp}
                  </button>
                ))}
              </div>
            </div>

            <div className="gdh-toolbar-row">
              <div className="gdh-chip-group">
                <button
                  type="button"
                  className={`gdh-chip ${statusFilter === 'all' ? 'active' : ''}`}
                  onClick={() => {
                    setStatusFilter('all');
                    setCurrentIndex(0);
                  }}
                >
                  Tất cả trạng thái
                </button>
                <button
                  type="button"
                  className={`gdh-chip ${statusFilter === 'review' ? 'active' : ''}`}
                  onClick={() => {
                    setStatusFilter('review');
                    setCurrentIndex(0);
                  }}
                >
                  Chưa thuộc ({stats.remaining})
                </button>
                <button
                  type="button"
                  className={`gdh-chip ${statusFilter === 'known' ? 'active' : ''}`}
                  onClick={() => {
                    setStatusFilter('known');
                    setCurrentIndex(0);
                  }}
                >
                  Đã thuộc ({stats.known})
                </button>
              </div>

              <div className="gdh-chip-group">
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
                  onClick={handleReset}
                >
                  <RotateCcw size={14} /> Đặt lại
                </button>
              </div>
            </div>
          </div>

          {filteredCards.length === 0 ? (
            <div className="gdh-empty">
              Không còn thẻ nào trong bộ lọc này! Bạn có thể chọn “Tất cả trạng thái” hoặc “Đặt lại”
              để ôn lại từ đầu.
            </div>
          ) : viewMode === 'card' ? (
            <div className="gdh-fc-stage">
              <div className="gdh-fc-counter">
                <span>
                  Thẻ <strong>{safeIndex + 1}</strong> / {filteredCards.length}
                </span>
                <span className="gdh-badge gdh-badge-ch">
                  Chương {currentCard.chapter} · {currentCard.topic}
                </span>
              </div>

              <div
                className={`gdh-fc-scene ${flipped ? 'is-flipped' : ''}`}
                role="button"
                tabIndex={0}
                aria-label="Lật thẻ flashcard"
                onClick={() => setFlipped((f) => !f)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') setFlipped((f) => !f);
                }}
              >
                <div className="gdh-fc-card">
                  {/* Front */}
                  <div className="gdh-fc-face gdh-fc-front">
                    <div className="gdh-fc-top-row">
                      <span className={`gdh-badge gdh-fc-type-${currentCard.type}`}>
                        {TYPE_LABELS[currentCard.type]}
                      </span>
                      <span className="gdh-fc-page">
                        <BookOpen size={12} style={{ verticalAlign: 'middle', marginRight: 3 }} />
                        Tài liệu 38 trang: {currentCard.page}
                      </span>
                    </div>
                    <div className="gdh-fc-front-text">{currentCard.front}</div>
                    <div className="gdh-fc-hint">Chạm vào thẻ (hoặc phím Space) để xem đáp án</div>
                  </div>

                  {/* Back */}
                  <div className="gdh-fc-face gdh-fc-back">
                    <div className="gdh-fc-top-row">
                      <span className="gdh-badge gdh-fc-hl-badge">
                        Từ khóa chốt: {currentCard.highlight}
                      </span>
                      <span className="gdh-fc-page" style={{ color: '#bfdbfe' }}>
                        {currentCard.page}
                      </span>
                    </div>
                    <div className="gdh-fc-back-highlight">{currentCard.highlight}</div>
                    <div className="gdh-fc-back-text">{currentCard.back}</div>
                    <div className="gdh-fc-hint" style={{ color: '#bfdbfe' }}>
                      Chạm lại để quay về mặt trước
                    </div>
                  </div>
                </div>
              </div>

              <div className="gdh-fc-controls">
                <button
                  type="button"
                  className="gdh-btn gdh-btn-secondary"
                  onClick={goPrev}
                >
                  <ChevronLeft size={16} /> Thẻ trước
                </button>

                <button
                  type="button"
                  className="gdh-btn gdh-btn-danger"
                  onClick={() => handleMark('review')}
                >
                  <RefreshCw size={15} /> Cần ôn lại
                </button>

                <button
                  type="button"
                  className="gdh-btn gdh-btn-primary"
                  style={{ background: '#059669', borderColor: '#059669' }}
                  onClick={() => handleMark('known')}
                >
                  <CheckCircle2 size={15} /> Đã thuộc
                </button>

                <button
                  type="button"
                  className="gdh-btn gdh-btn-secondary"
                  onClick={goNext}
                >
                  Thẻ sau <ChevronRight size={16} />
                </button>
              </div>
            </div>
          ) : (
            <div className="gdh-table-wrap">
              <table className="gdh-table">
                <thead>
                  <tr>
                    <th style={{ width: 90 }}>Chương</th>
                    <th style={{ width: 220 }}>Câu hỏi / Mặt trước</th>
                    <th style={{ width: 170 }}>Con số / Từ khóa chốt</th>
                    <th style={{ textAlign: 'left' }}>Nội dung chi tiết (Mặt sau)</th>
                    <th style={{ width: 90 }}>Trang</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCards.map((c) => (
                    <tr key={c.id}>
                      <td>
                        <span className="gdh-badge gdh-badge-ch">Ch.{c.chapter}</span>
                        <div style={{ fontSize: '0.72rem', color: 'var(--gdh-text-subtle)', marginTop: 4 }}>
                          {TYPE_LABELS[c.type]}
                        </div>
                      </td>
                      <td style={{ textAlign: 'left', fontWeight: 600, color: 'var(--gdh-navy-950)' }}>
                        {c.front}
                      </td>
                      <td style={{ textAlign: 'left' }}>
                        <span className="gdh-badge gdh-fc-type-number" style={{ whiteSpace: 'normal' }}>
                          {c.highlight}
                        </span>
                      </td>
                      <td style={{ textAlign: 'left', whiteSpace: 'pre-line', fontSize: '0.85rem', color: '#334155' }}>
                        {c.back}
                      </td>
                      <td className="gdh-num" style={{ fontSize: '0.78rem', color: 'var(--gdh-text-subtle)' }}>
                        {c.page}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </main>
      </div>
    </Layout>
  );
}
