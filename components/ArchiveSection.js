'use client';

import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, ExternalLink, Search, X } from 'lucide-react';
import { getProjectKeywords } from '@/lib/keywords';
import { PROJECT_CATEGORIES } from '@/lib/projectMeta';
import { addInquiryTopic } from '@/lib/inquiryTopics';

const CATEGORIES = [{ id: 'all', label: '전체' }, ...PROJECT_CATEGORIES];
const INITIAL_COUNT = 10;
const FLAGSHIP_TONES = [
  'ed-flagship-tile--obsidian',
  'ed-flagship-tile--clay',
  'ed-flagship-tile--paper',
];

const getProjectLinks = (project) => {
  const links = Array.isArray(project?.links)
    ? project.links.filter((item) => item?.url && item.url !== '#')
    : [];
  if (links.length > 0) return links;
  if (project?.link && project.link !== '#') {
    return [{ id: 'site', label: '도구 바로 열기', url: project.link }];
  }
  return [];
};

export default function ArchiveSection({ projects = [] }) {
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('index');
  const [expanded, setExpanded] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);

  useEffect(() => {
    if (!selectedProject) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setSelectedProject(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedProject]);

  const flagshipTools = useMemo(() => {
    const featured = projects.filter((p) => p?.featured);
    const pool = featured.length >= 3 ? featured : [...featured, ...projects.filter((p) => !p?.featured)];
    return pool.slice(0, 3);
  }, [projects]);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredProjects = useMemo(
    () =>
      projects.filter((project) => {
        const matchesCategory = activeCategory === 'all' || project.category === activeCategory;
        const searchable = [project.title, project.summary, project.categoryLabel, ...(project.techStack || [])]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        return matchesCategory && searchable.includes(normalizedQuery);
      }),
    [projects, activeCategory, normalizedQuery],
  );

  const isDefault = activeCategory === 'all' && normalizedQuery.length === 0;
  const visibleProjects = isDefault && !expanded ? filteredProjects.slice(0, INITIAL_COUNT) : filteredProjects;

  const inquireAboutTool = () => {
    addInquiryTopic('도구 도입·협업');
    setSelectedProject(null);
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      className="ed-archive"
      id="tools"
      data-theme-zone="paper"
      aria-labelledby="archive-title"
    >
      <span id="made-tools" className="sr-only" aria-hidden="true" />
      <span id="automation-programs" className="sr-only" aria-hidden="true" />
      <span id="ai-use-cases" className="sr-only" aria-hidden="true" />

      <div className="ed-frame">
        <header className="ed-archive__hero">
          <div>
            <span className="ed-mono" style={{ color: 'var(--accent)', display: 'block', marginBottom: '10px' }}>
              05 / COMPLETE TOOL INDEX
            </span>
            <h2 id="archive-title">
              직접 만들고 검증한<br />
              {projects.length}개의 실무 도구 <span className="serif-it">Archive.</span>
            </h2>
          </div>
          <p style={{ fontSize: '15px', color: 'var(--ink-muted)', lineHeight: 1.72 }}>
            건축 카탈로그처럼 한눈에 훑고 즉시 상세 정보를 열어보는 인덱스 구조로 정리했습니다. 원하는 도구를 클릭하면 우측 슬라이드 드로어에서 바로 실행할 수 있습니다.
          </p>
        </header>

        {/* Flagship Asymmetric 3-Tile Showcase */}
        {flagshipTools.length > 0 && (
          <div className="ed-flagship-strip">
            {flagshipTools.map((tool, idx) => (
              <button
                key={tool.id || idx}
                type="button"
                data-reveal
                style={{ '--stagger': idx }}
                className={`ed-flagship-tile ${FLAGSHIP_TONES[idx % 3]}`}
                onClick={() => setSelectedProject(tool)}
              >
                <div className="ed-flagship-tile__meta">
                  <span>FEATURED 0{idx + 1}</span>
                  <span>{tool.categoryLabel || '실무 도구'} ↗</span>
                </div>
                <div>
                  <h3>{tool.title}</h3>
                  <p>{(tool.summary || tool.description || '').slice(0, 96)}</p>
                </div>
              </button>
            ))}
          </div>
        )}

        {/* Filter, Search, and INDEX / BENTO Toggle */}
        <div className="ed-archive-controls">
          <div className="ed-cat-tabs" role="tablist" aria-label="도구 카테고리">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={activeCategory === cat.id}
                className={`ed-cat-tab${activeCategory === cat.id ? ' is-active' : ''}`}
                onClick={() => {
                  setActiveCategory(cat.id);
                  setExpanded(false);
                }}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="ed-archive-right">
            <label className="ed-search-wrap">
              <Search size={14} aria-hidden="true" />
              <span className="sr-only">도구 검색</span>
              <input
                type="search"
                placeholder="도구 이름 · 키워드 검색..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setExpanded(false);
                }}
              />
            </label>

            <div className="ed-view-toggle" role="group" aria-label="아카이브 보기 방식">
              <button
                type="button"
                className={viewMode === 'index' ? 'is-active' : ''}
                aria-pressed={viewMode === 'index'}
                onClick={() => setViewMode('index')}
              >
                INDEX
              </button>
              <button
                type="button"
                className={viewMode === 'bento' ? 'is-active' : ''}
                aria-pressed={viewMode === 'bento'}
                onClick={() => setViewMode('bento')}
              >
                BENTO
              </button>
            </div>
          </div>
        </div>

        {visibleProjects.length > 0 ? (
          <>
            {viewMode === 'index' ? (
              <div className="ed-index-list" role="list" aria-label="실무 도구 인덱스">
                {visibleProjects.map((project, idx) => (
                  <button
                    key={project.id}
                    type="button"
                    role="listitem"
                    className="ed-index-row"
                    onClick={() => setSelectedProject(project)}
                  >
                    <span className="ed-index-row__num">{String(idx + 1).padStart(2, '0')}</span>
                    <span className="ed-index-row__name">{project.title}</span>
                    <span className="ed-index-row__desc">{project.summary || project.description}</span>
                    <span className="ed-index-row__cat">{project.categoryLabel || '실무 도구'}</span>
                    <span className="ed-index-row__go" aria-hidden="true">↗</span>
                  </button>
                ))}
              </div>
            ) : (
              <div className="ed-bento-grid">
                {visibleProjects.map((project, idx) => (
                  <button
                    key={project.id}
                    type="button"
                    className={`ed-bento-card${idx % 5 === 0 ? ' is-wide' : ''}`}
                    onClick={() => setSelectedProject(project)}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--ed-mono)', fontSize: '10px', opacity: 0.58 }}>
                      <span>{String(idx + 1).padStart(2, '0')} · {project.categoryLabel || 'TOOL'}</span>
                      <span>↗</span>
                    </div>
                    <div>
                      <h3>{project.title}</h3>
                      <p>{(project.summary || project.description || '').slice(0, 88)}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {isDefault && filteredProjects.length > INITIAL_COUNT && (
              <div style={{ marginTop: '28px', display: 'flex', justifyContent: 'center' }}>
                <button
                  type="button"
                  className="ed-outline-btn"
                  aria-expanded={expanded}
                  onClick={() => setExpanded((prev) => !prev)}
                >
                  {expanded ? '간략히 보기 ↑' : `전체 ${filteredProjects.length}개 인덱스 펼치기 ↓`}
                </button>
              </div>
            )}
          </>
        ) : (
          <p style={{ padding: '56px 0', textAlign: 'center', color: 'var(--ink-muted)' }}>
            검색 조건에 맞는 도구가 없습니다.
          </p>
        )}
      </div>

      {/* Full-Height Right Slide-Over Tool Detail Drawer */}
      {selectedProject && (
        <>
          <div className="ed-drawer-backdrop" onClick={() => setSelectedProject(null)} aria-hidden="true" />
          <aside
            className="ed-drawer-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="drawer-tool-title"
          >
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <span className="ed-mono" style={{ color: 'var(--accent)' }}>
                  {selectedProject.categoryLabel || 'SMARTWORK TOOL'}
                </span>
                <button
                  type="button"
                  className="ed-drawer-close"
                  aria-label="닫기"
                  onClick={() => setSelectedProject(null)}
                >
                  <X size={16} aria-hidden="true" />
                </button>
              </div>

              <h3
                id="drawer-tool-title"
                style={{ fontSize: '28px', fontWeight: 700, letterSpacing: '-0.04em', lineHeight: 1.2, marginBottom: '14px' }}
              >
                {selectedProject.title}
              </h3>

              <p style={{ fontSize: '15px', color: 'var(--ink-muted)', lineHeight: 1.75 }}>
                {selectedProject.summary || selectedProject.description}
              </p>

              <div className="ed-drawer-spec">
                <div className="ed-drawer-spec__row">
                  <span>CATEGORY</span>
                  <strong>{selectedProject.categoryLabel || '실무 도구'}</strong>
                </div>
                {selectedProject.badge && (
                  <div className="ed-drawer-spec__row">
                    <span>STATUS</span>
                    <strong>{selectedProject.badge}</strong>
                  </div>
                )}
                <div className="ed-drawer-spec__row">
                  <span>ACCESS</span>
                  <strong>브라우저 즉시 실행 · 무설치</strong>
                </div>
                {(selectedProject.techStack?.length > 0 || getProjectKeywords(selectedProject).length > 0) && (
                  <div className="ed-drawer-spec__row">
                    <span>KEYWORDS</span>
                    <strong>
                      {(selectedProject.techStack?.length
                        ? selectedProject.techStack
                        : getProjectKeywords(selectedProject)
                      ).join(' · ')}
                    </strong>
                  </div>
                )}
              </div>

              {selectedProject.highlights?.length > 0 && (
                <ul className="ed-drawer-highlights">
                  {selectedProject.highlights.map((h) => (
                    <li key={h}>
                      <CheckCircle2 size={15} style={{ color: 'var(--accent)', flexShrink: 0 }} aria-hidden="true" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', paddingTop: '16px', borderTop: '1px solid var(--line-dark)' }}>
              {getProjectLinks(selectedProject).map((link) => (
                <a
                  key={link.id || link.url}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ed-cta-pill"
                >
                  {link.label} <ExternalLink size={13} aria-hidden="true" />
                </a>
              ))}
              <button type="button" className="ed-outline-btn" onClick={inquireAboutTool}>
                도입 · 맞춤 제작 문의
              </button>
            </div>
          </aside>
        </>
      )}
    </section>
  );
}
