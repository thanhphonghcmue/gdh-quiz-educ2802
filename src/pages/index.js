import React from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import {
  BookOpen,
  Layers,
  FileCheck2,
  ArrowRight,
  ShieldCheck,
  GraduationCap,
  Zap,
  FolderOpen,
} from 'lucide-react';
import { QUIZ_META, DIFFICULTY_OPTIONS } from '../utils/quizData';

export default function Home() {
  return (
    <Layout
      title="Ôn tập & Thi trắc nghiệm Giáo dục học"
      description="Trang web tĩnh ôn tập và luyện đề thi trắc nghiệm học phần Giáo dục học (EDUC2802 — HCMUE) thiết kế trên nền tảng Docusaurus."
    >
      <header className="gdh-hero">
        <div className="gdh-hero-inner">
          <div>
            <div className="gdh-hero-badge">
              <GraduationCap size={15} />
              {QUIZ_META.courseCode} · {QUIZ_META.credits} tín chỉ · HCMUE
            </div>
            <h1 className="gdh-hero-title">
              Cổng luyện thi trắc nghiệm <span>Giáo dục học</span>
            </h1>
            <p className="gdh-hero-desc">
              Gồm <strong>{QUIZ_META.totalOriginalQuestions || 758} câu hỏi gốc</strong> trích từ
              các bộ tài liệu trong thư mục học phần và{' '}
              <strong>+{QUIZ_META.totalAuthoredHardQuestions || 100} câu tình huống &amp; nâng cao</strong>{' '}
              (tình huống sư phạm, con số, bẫy luật) soạn bám sát <em>gdh tai lieu 2026 1.pdf</em>{' '}
              và giáo trình HCMUE 2026. Tất cả đều là trắc nghiệm 1 đáp án (A, B, C, D) kèm lời
              giải thích đúng/sai có thể bật/tắt.
            </p>
            <div className="gdh-hero-actions">
              <Link className="gdh-btn gdh-btn-primary" to="/de-thi-that">
                <FileCheck2 size={17} /> Làm đề thi thật ngay
              </Link>
              <Link className="gdh-btn gdh-btn-secondary" to="/on-tap">
                <BookOpen size={17} /> Ôn theo từng chương
              </Link>
              <Link className="gdh-btn gdh-btn-secondary" to="/de-theo-chuong">
                <Layers size={17} /> Đề theo 5 mức độ
              </Link>
              <Link className="gdh-btn gdh-btn-secondary" to="/flashcard">
                <Zap size={17} /> Flashcard 38 trang
              </Link>
              <Link className="gdh-btn gdh-btn-secondary" to="/tai-lieu">
                <FolderOpen size={17} /> Tài liệu nguồn (Drive)
              </Link>
            </div>
          </div>

          <div className="gdh-hero-stats-card">
            <div className="gdh-stats-grid">
              <div className="gdh-stat-tile">
                <div className="gdh-stat-value">{QUIZ_META.totalUniqueQuestions}</div>
                <div className="gdh-stat-label">
                  Tổng câu hỏi ({QUIZ_META.totalOriginalQuestions || 758} gốc +{' '}
                  {QUIZ_META.totalAuthoredHardQuestions || 100} nâng cao)
                </div>
              </div>
              <div className="gdh-stat-tile">
                <div className="gdh-stat-value">{QUIZ_META.totalRealExams}</div>
                <div className="gdh-stat-label">
                  Đề thi thật (chỉ lấy <em>gdh tai lieu 2026 1.pdf</em>)
                </div>
              </div>
              <div className="gdh-stat-tile">
                <div className="gdh-stat-value">{QUIZ_META.chapters.length}</div>
                <div className="gdh-stat-label">Chương học phần</div>
              </div>
              <div className="gdh-stat-tile">
                <div className="gdh-stat-value">5</div>
                <div className="gdh-stat-label">Mức độ phân hóa</div>
              </div>
            </div>
            <div className="gdh-notice-strip">
              <ShieldCheck size={18} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>
                <strong>Web tĩnh 100%:</strong> Không đăng nhập, không thu thập và không lưu trữ
                dữ liệu làm bài (mọi trạng thái sẽ đặt lại khi tải lại trang).
              </span>
            </div>
          </div>
        </div>
      </header>

      <main>
        <section className="gdh-section">
          <div className="gdh-section-header">
            <div className="gdh-section-eyebrow">5 phân hệ chính</div>
            <h2 className="gdh-section-title">Chọn chế độ luyện tập phù hợp</h2>
            <p className="gdh-section-sub">
              Cấu trúc thanh điều hướng và trải nghiệm đọc kế thừa phong cách tài liệu học thuật
              của Docusaurus trên tông màu Trắng – Xanh Navy.
            </p>
          </div>

          <div className="gdh-mode-grid">
            <Link className="gdh-mode-card" to="/on-tap">
              <div className="gdh-mode-icon">
                <BookOpen size={22} />
              </div>
              <h3>1. Ôn theo từng chương</h3>
              <p>
                Học lần lượt từ Chương 1 đến Chương 5, kiểm tra ngay khi chọn đáp án A/B/C/D,
                lọc theo độ khó hoặc tìm kiếm từ khóa, xáo trộn câu hỏi và bật/tắt lời giải thích
                trực tiếp dưới mỗi câu.
              </p>
              <span className="gdh-mode-link">
                Bắt đầu ôn tập <ArrowRight size={15} />
              </span>
            </Link>

            <Link className="gdh-mode-card" to="/de-theo-chuong">
              <div className="gdh-mode-icon">
                <Layers size={22} />
              </div>
              <h3>2. Đề thi theo từng chương</h3>
              <p>
                Tự chọn chương (1–5), chọn mức độ <strong>Dễ, Trung bình, Khá, Khó, Rất khó</strong>{' '}
                hoặc <strong>Ngẫu nhiên</strong>, chọn số lượng câu (10 / 20 / 30 / Tất cả), làm
                bài và chấm điểm thang 10.
              </p>
              <span className="gdh-mode-link">
                Tạo đề theo chương <ArrowRight size={15} />
              </span>
            </Link>

            <Link className="gdh-mode-card" to="/de-thi-that">
              <div className="gdh-mode-icon">
                <FileCheck2 size={22} />
              </div>
              <h3>3. Đề thi thật</h3>
              <p>
                {QUIZ_META.totalRealExams} bộ đề gốc từ <em>gdh tai lieu 2026 1.pdf</em> kèm{' '}
                <strong>Đề thử nâng cao 50 câu</strong> (đầu đề HCMUE, đồng hồ đếm ngược, thống kê
                tỉ lệ đúng theo chương và làm lại câu sai vô hạn).
              </p>
              <span className="gdh-mode-link">
                Vào phòng thi thử <ArrowRight size={15} />
              </span>
            </Link>

            <Link className="gdh-mode-card" to="/flashcard">
              <div className="gdh-mode-icon">
                <Zap size={22} />
              </div>
              <h3>4. Flashcard Con số &amp; Từ khóa</h3>
              <p>
                <strong>154 thẻ lật 3D</strong> trích đầy đủ từ tài liệu chuyên sâu 38 trang: con số
                vàng, trích dẫn kinh điển, 20 cặp khái niệm dễ nhầm &amp; 100 từ khóa theo 10
                chuyên đề Chương 1–5 (lọc thẻ chưa thuộc để ôn lại nhanh).
              </p>
              <span className="gdh-mode-link">
                Mở bộ Flashcard <ArrowRight size={15} />
              </span>
            </Link>

            <Link className="gdh-mode-card gdh-mode-card-wide" to="/tai-lieu">
              <div className="gdh-mode-icon">
                <FolderOpen size={22} />
              </div>
              <div className="gdh-mode-card-body">
                <h3>5. Tài liệu nguồn (Google Drive — Chỉ xem)</h3>
                <p>
                  Trọn bộ <strong>19 file tài liệu gốc &amp; sơ đồ tư duy</strong> (giáo trình HCMUE
                  2026, tài liệu chuyên sâu 38 trang + 14 trang SĐTD đa trang đủ mục 1.1→5.6 &amp; luồng con số, bộ 7 đề thi thật 2026
                  &amp; các file câu hỏi trắc nghiệm) chia sẵn 3 thư mục trên Google Drive. Ai có
                  đường link đều mở xem hoặc tải xuống được, <strong>không được chỉnh sửa</strong>.
                </p>
              </div>
              <span className="gdh-mode-link">
                Mở kho tài liệu nguồn <ArrowRight size={15} />
              </span>
            </Link>
          </div>
        </section>

        <section className="gdh-section" style={{ paddingTop: 0 }}>
          <div className="gdh-section-header">
            <div className="gdh-section-eyebrow">Thống kê ngân hàng câu hỏi</div>
            <h2 className="gdh-section-title">Phân bố theo chương và 5 mức độ</h2>
            <p className="gdh-section-sub">
              Gồm <strong>{QUIZ_META.totalOriginalQuestions || 758} câu gốc</strong> đã lọc trùng
              và <strong>{QUIZ_META.totalAuthoredHardQuestions || 100} câu tình huống &amp; nâng cao</strong>{' '}
              (TB – Khá – Khó – Rất khó) soạn thêm bám sát <em>gdh tai lieu 2026 1.pdf</em> &amp;
              giáo trình HCMUE 2026.
            </p>
          </div>

          <div className="gdh-table-wrap">
            <table className="gdh-table">
              <thead>
                <tr>
                  <th>Chương</th>
                  {DIFFICULTY_OPTIONS.map((d) => (
                    <th key={d.key}>{d.label}</th>
                  ))}
                  <th>Tổng</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {QUIZ_META.chapters.map((ch) => (
                  <tr key={ch.id}>
                    <td>
                      <strong style={{ color: 'var(--gdh-navy-950)' }}>{ch.code}</strong>
                      <div style={{ fontSize: '0.82rem', color: 'var(--gdh-text-subtle)' }}>
                        {ch.title}
                      </div>
                    </td>
                    {DIFFICULTY_OPTIONS.map((d) => (
                      <td key={d.key} className="gdh-num">
                        {ch.byDifficulty?.[d.key] || 0}
                      </td>
                    ))}
                    <td className="gdh-num" style={{ color: 'var(--gdh-navy-800)' }}>
                      {ch.total}
                    </td>
                    <td>
                      <Link
                        className="gdh-btn gdh-btn-secondary gdh-btn-sm"
                        to={`/on-tap?ch=${ch.id}`}
                      >
                        Ôn ngay
                      </Link>
                    </td>
                  </tr>
                ))}
                <tr style={{ background: 'var(--gdh-navy-50)', fontWeight: 700 }}>
                  <td style={{ color: 'var(--gdh-navy-900)' }}>Tổng cộng toàn học phần</td>
                  {DIFFICULTY_OPTIONS.map((d) => (
                    <td key={d.key} className="gdh-num" style={{ color: 'var(--gdh-navy-900)' }}>
                      {QUIZ_META.difficultyTotals?.[d.key] || 0}
                    </td>
                  ))}
                  <td className="gdh-num" style={{ color: 'var(--gdh-navy-900)' }}>
                    {QUIZ_META.totalUniqueQuestions}
                  </td>
                  <td>
                    <Link className="gdh-btn gdh-btn-primary gdh-btn-sm" to="/de-theo-chuong">
                      Luyện đề
                    </Link>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </Layout>
  );
}
