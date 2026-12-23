import React, { useState, useMemo } from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import {
  ChevronRight,
  ExternalLink,
  FolderOpen,
  FileText,
  Lock,
  Search,
  Menu,
  X,
  BookOpen,
  FileCheck2,
  Database,
  UserRound,
} from 'lucide-react';
import RESOURCES from '../data/resources.json';

const CAT_ICONS = {
  theory: BookOpen,
  exams: FileCheck2,
  bank: Database,
};

function getExtClass(ext) {
  if (ext === 'pdf') return 'gdh-ext-pdf';
  if (ext === 'docx' || ext === 'doc') return 'gdh-ext-doc';
  return 'gdh-ext-other';
}

export default function TaiLieuNguonPage() {
  const [selectedCat, setSelectedCat] = useState('all');
  const [searchText, setSearchText] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const visibleCategories = useMemo(() => {
    const kw = searchText.trim().toLowerCase();
    return RESOURCES.categories
      .filter((cat) => selectedCat === 'all' || cat.key === selectedCat)
      .map((cat) => {
        const files = RESOURCES.files.filter((f) => {
          if (f.category !== cat.key) return false;
          if (!kw) return true;
          const hay = [f.title, f.fileName, f.description, f.ext].join(' ').toLowerCase();
          return hay.includes(kw);
        });
        return { ...cat, files };
      })
      .filter((cat) => cat.files.length > 0);
  }, [selectedCat, searchText]);

  const totalVisible = visibleCategories.reduce((sum, cat) => sum + cat.files.length, 0);
  const activeCatTitle =
    selectedCat === 'all'
      ? 'Tất cả tài liệu nguồn'
      : RESOURCES.categories.find((c) => c.key === selectedCat)?.title || 'Tài liệu nguồn';

  return (
    <Layout
      title="Tài liệu nguồn (Google Drive)"
      description="Kho 19 tài liệu ôn tập, giáo trình, sơ đồ tư duy phân màu, bộ đề thi thật và ngân hàng câu hỏi trắc nghiệm môn Giáo dục học (EDUC2802 — HCMUE) trên Google Drive ở chế độ chỉ xem."
    >
      <div className="gdh-mobile-bar">
        <span style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--gdh-navy-900)' }}>
          Tài liệu nguồn ({RESOURCES.files.length} file)
        </span>
        <button
          type="button"
          className="gdh-btn gdh-btn-secondary gdh-btn-sm"
          onClick={() => setMobileMenuOpen((v) => !v)}
        >
          {mobileMenuOpen ? <X size={15} /> : <Menu size={15} />}
          Chọn nhóm
        </button>
      </div>

      <div className="gdh-shell">
        <aside className={`gdh-sidebar ${mobileMenuOpen ? 'mobile-open' : ''}`}>
          <div className="gdh-sidebar-heading">Nhóm tài liệu Drive</div>
          <button
            type="button"
            className={`gdh-sidebar-item ${selectedCat === 'all' ? 'active' : ''}`}
            onClick={() => {
              setSelectedCat('all');
              setMobileMenuOpen(false);
            }}
          >
            <div className="gdh-sidebar-item-top">
              <span>Tất cả tài liệu</span>
              <span className="gdh-count-pill">{RESOURCES.files.length}</span>
            </div>
            <div className="gdh-sidebar-item-sub">3 thư mục Google Drive</div>
          </button>

          {RESOURCES.categories.map((cat) => {
            const cnt = RESOURCES.files.filter((f) => f.category === cat.key).length;
            return (
              <button
                key={cat.key}
                type="button"
                className={`gdh-sidebar-item ${selectedCat === cat.key ? 'active' : ''}`}
                onClick={() => {
                  setSelectedCat(cat.key);
                  setMobileMenuOpen(false);
                }}
              >
                <div className="gdh-sidebar-item-top">
                  <span>{cat.title}</span>
                  <span className="gdh-count-pill">{cnt}</span>
                </div>
                <div className="gdh-sidebar-item-sub">{cat.shortTitle}</div>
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
              lineHeight: 1.5,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                fontWeight: 700,
                color: 'var(--gdh-navy-900)',
                marginBottom: 4,
              }}
            >
              <Lock size={14} /> Chế độ Chỉ xem
            </div>
            <div>
              Ai có link đều mở xem và tải xuống được, <strong>không thể chỉnh sửa</strong> hay xóa
              tài liệu gốc trên Drive.
            </div>
            <div style={{ marginTop: 8, paddingTop: 8, borderTop: '1px solid var(--gdh-border)' }}>
              <div style={{ fontWeight: 700, color: 'var(--gdh-navy-900)' }}>Chủ sở hữu</div>
              <div>{RESOURCES.ownerName}</div>
              <div style={{ wordBreak: 'break-all' }}>{RESOURCES.ownerEmail}</div>
            </div>
          </div>
        </aside>

        <main className="gdh-main">
          <nav className="gdh-breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Trang chủ</Link>
            <ChevronRight size={13} />
            <span>Tài liệu nguồn</span>
            <ChevronRight size={13} />
            <span className="gdh-breadcrumb-current">{activeCatTitle}</span>
          </nav>

          <div className="gdh-page-header">
            <h1>
              Tài liệu nguồn ôn tập{' '}
              <span
                className="gdh-badge gdh-badge-ch"
                style={{ verticalAlign: 'middle', fontSize: '0.8rem' }}
              >
                {RESOURCES.files.length} file
              </span>
            </h1>
            <p>
              Toàn bộ giáo trình, tài liệu lý thuyết chuyên sâu, đề thi thật và các file câu hỏi gốc
              đã dùng để xây dựng trang web — lưu trên <strong>Google Drive</strong> để bạn mở xem
              hoặc tải về học offline bất cứ lúc nào.
            </p>
          </div>

          <div className="gdh-drive-banner">
            <div className="gdh-drive-banner-info">
              <div className="gdh-drive-banner-title">
                <FolderOpen size={20} /> {RESOURCES.rootName}
              </div>
              <div className="gdh-drive-banner-owner">
                <UserRound size={15} /> Chủ sở hữu: <strong>{RESOURCES.ownerName}</strong> ·{' '}
                <a href={`mailto:${RESOURCES.ownerEmail}`}>{RESOURCES.ownerEmail}</a>
              </div>
              <div className="gdh-drive-banner-sub">{RESOURCES.permissionNote}</div>
            </div>
            <a
              href={RESOURCES.rootUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="gdh-btn gdh-btn-primary"
              style={{ flexShrink: 0 }}
            >
              Mở cả thư mục Drive <ExternalLink size={16} />
            </a>
          </div>

          <div className="gdh-toolbar" style={{ marginTop: '1.1rem' }}>
            <div className="gdh-toolbar-row">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  flex: 1,
                  minWidth: 220,
                }}
              >
                <Search size={15} color="#64748b" />
                <input
                  type="text"
                  className="gdh-search-input"
                  placeholder="Tìm tên tài liệu, giáo trình, đề thi..."
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                />
              </div>
              <span style={{ fontSize: '0.82rem', color: 'var(--gdh-text-subtle)' }}>
                Hiển thị <strong>{totalVisible}</strong> / {RESOURCES.files.length} tài liệu
              </span>
            </div>
          </div>

          {visibleCategories.length === 0 ? (
            <div className="gdh-empty">
              Không tìm thấy tài liệu phù hợp với từ khóa “{searchText}”.
            </div>
          ) : (
            visibleCategories.map((cat) => {
              const Icon = CAT_ICONS[cat.key] || FileText;
              return (
                <section key={cat.key} className="gdh-resource-section">
                  <div className="gdh-resource-section-head">
                    <div>
                      <h2 className="gdh-resource-section-title">
                        <Icon size={18} /> {cat.title}{' '}
                        <span className="gdh-count-pill">{cat.files.length} file</span>
                      </h2>
                      <div className="gdh-resource-section-sub">{cat.shortTitle}</div>
                    </div>
                    <a
                      href={cat.folderUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="gdh-btn gdh-btn-secondary gdh-btn-sm"
                    >
                      <FolderOpen size={14} /> Mở thư mục nhóm
                    </a>
                  </div>

                  <div className="gdh-resource-grid">
                    {cat.files.map((file) => (
                      <a
                        key={file.id}
                        href={file.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="gdh-resource-card"
                      >
                        <div className="gdh-resource-card-top">
                          <span className={`gdh-ext-badge ${getExtClass(file.ext)}`}>
                            {file.ext.toUpperCase()}
                          </span>
                          <span className="gdh-resource-size">{file.size}</span>
                        </div>
                        <div className="gdh-resource-title">{file.title}</div>
                        <div className="gdh-resource-filename">{file.fileName}</div>
                        <p className="gdh-resource-desc">{file.description}</p>
                        <span className="gdh-resource-link">
                          Mở trên Google Drive <ExternalLink size={13} />
                        </span>
                      </a>
                    ))}
                  </div>
                </section>
              );
            })
          )}
        </main>
      </div>
    </Layout>
  );
}
