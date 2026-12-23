'use client';

import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, ExternalLink, Search, X } from 'lucide-react';
import { ProjectIcon } from '@/components/projectIcons';
import { VisualGlyph } from '@/components/VisualGlyph';
import { getProjectKeywords } from '@/lib/keywords';
import { PROJECT_CATEGORIES } from '@/lib/projectMeta';
import { addInquiryTopic } from '@/lib/inquiryTopics';

const CATEGORIES = [{ id: 'all', label: '전체' }, ...PROJECT_CATEGORIES];
const INITIAL_COUNT = 9;

const getProjectLinks = (project) => {
  const links = Array.isArray(project?.links)
    ? project.links.filter((item) => item?.url && item.url !== '#')
    : [];
  if (links.length > 0) return links;
  if (project?.link && project.link !== '#') {
    return [{ id: 'site', label: '열기', url: project.link }];
  }
  return [];
};

export default function ArchiveSection({ projects = [] }) {
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('cards');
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

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredProjects = useMemo(
    () =>
      projects.filter((project) => {
        const matchesCategory = activeCategory === 'all' || project.category === activeCategory;
        const searchable = [project.title, project.summary, ...(project.techStack || [])]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        return matchesCategory && searchable.includes(normalizedQuery);
      }),
    [projects, activeCategory, normalizedQuery],
  );

  const isDefault = activeCategory === 'all' && normalizedQuery.length === 0 && viewMode === 'cards';
  const visibleProjects = isDefault && !expanded ? filteredProjects.slice(0, INITIAL_COUNT) : filteredProjects;
  const remaining = Math.max(filteredProjects.length - INITIAL_COUNT, 0);

  const inquireAboutTool = () => {
    addInquiryTopic('도구 도입·협업');
    setSelectedProject(null);
    const contactEl = document.getElementById('contact');
    if (contactEl) contactEl.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="c-grid-canvas" id="tools" aria-labelledby="archive-title">
      <span id="made-tools" className="sr-only" aria-hidden="true" />
      <span id="automation-programs" className="sr-only" aria-hidden="true" />
      <span id="ai-use-cases" className="sr-only" aria-hidden="true" />

      <div className="container">
        <header className="c-centered-head" data-reveal>
          <span className="c-eyebrow">ARCHIVE · {projects.length} SHIPPED TOOLS</span>
          <h2 className="c-title" id="archive-title">
            실무 웹앱부터 자동화 시트까지,<br />
            <span className="c-accent-word">한 곳에서</span> 바로 꺼내 쓰세요
          </h2>
          <p className="c-sub">
            현장에서 직접 만들어 배포한 {projects.length}가지 도구입니다. 카테고리별로 살펴보거나 검색해 바로 열어볼 수 있습니다.
          </p>
        </header>

        <div className="c-archive-toolbar" data-reveal>
          <div className="c-pills" role="tablist" aria-label="도구 카테고리">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={activeCategory === cat.id}
                className={`c-pill${activeCategory === cat.id ? ' is-active' : ''}`}
                onClick={() => {
                  setActiveCategory(cat.id);
                  setExpanded(false);
                }}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="c-toolbar-right">
            <label className="c-search">
              <Search size={15} aria-hidden="true" />
              <span className="sr-only">도구 검색</span>
              <input
                type="search"
                placeholder="도구 검색"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setExpanded(false);
                }}
              />
            </label>

            <div className="c-segment" role="group" aria-label="보기 방식">
              <button
                type="button"
                className={viewMode === 'cards' ? 'is-active' : ''}
                aria-pressed={viewMode === 'cards'}
                onClick={() => setViewMode('cards')}
              >
                카드
              </button>
              <button
                type="button"
                className={viewMode === 'list' ? 'is-active' : ''}
                aria-pressed={viewMode === 'list'}
                onClick={() => setViewMode('list')}
              >
                목록
              </button>
            </div>
          </div>
        </div>

        {visibleProjects.length > 0 ? (
          <>
            {viewMode === 'cards' ? (
              <div className="c-tool-grid" data-reveal>
                {visibleProjects.map((project) => {
                  const links = getProjectLinks(project);
                  return (
                    <article className="c-tool-card" key={project.id}>
                      <div className="c-tool-card__top">
                        <span className="c-tool-icon" aria-hidden="true">
                          <ProjectIcon name={project.icon} size={20} />
                        </span>
                        {project.badge && <span className="c-tool-badge">{project.badge}</span>}
                      </div>

                      <span className="c-tool-cat">{project.categoryLabel}</span>
                      <h3 className="c-tool-title">
                        <button type="button" onClick={() => setSelectedProject(project)}>
                          {project.title}
                        </button>
                      </h3>
                      <p className="c-tool-summary">{project.summary}</p>

                      <div className="c-tool-foot">
                        <div className="c-tool-links">
                          {links.slice(0, 2).map((link) => (
                            <a
                              key={link.id || link.url}
                              className="c-mini-chip"
                              href={link.url}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              {link.label} <ExternalLink size={11} aria-hidden="true" />
                            </a>
                          ))}
                        </div>
                        <button
                          type="button"
                          className="c-mini-chip"
                          onClick={() => setSelectedProject(project)}
                        >
                          상세
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="c-tool-list" role="list" aria-label="실무 도구 목록" data-reveal>
                {visibleProjects.map((project) => {
                  const links = getProjectLinks(project);
                  return (
                    <article className="c-tool-row" role="listitem" key={project.id}>
                      <span className="c-tool-icon" style={{ width: '34px', height: '34px', borderRadius: '10px' }} aria-hidden="true">
                        <ProjectIcon name={project.icon} size={16} />
                      </span>
                      <button
                        type="button"
                        className="c-tool-row__title"
                        onClick={() => setSelectedProject(project)}
                      >
                        {project.title}
                      </button>
                      <span className="c-tool-row__cat">{project.categoryLabel}</span>
                      <span className="c-tool-row__desc">{project.summary}</span>
                      <div className="c-tool-links">
                        {links[0] && (
                          <a className="c-mini-chip" href={links[0].url} target="_blank" rel="noopener noreferrer">
                            {links[0].label}
                          </a>
                        )}
                        <button type="button" className="c-mini-chip" onClick={() => setSelectedProject(project)}>
                          상세
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {isDefault && remaining > 0 && (
              <div className="c-expand-wrap">
                <button
                  type="button"
                  className="c-pill-btn c-pill-btn--light"
                  aria-expanded={expanded}
                  onClick={() => setExpanded((prev) => !prev)}
                >
                  {expanded ? `처음 ${INITIAL_COUNT}개만 보기` : `나머지 ${remaining}개 도구 더 보기`}
                  <ArrowRight size={15} aria-hidden="true" />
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

      {selectedProject && (
        <div className="modal-backdrop" role="presentation" onMouseDown={() => setSelectedProject(null)}>
          <article
            className="project-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <button className="modal-close" type="button" aria-label="닫기" onClick={() => setSelectedProject(null)}>
              <X size={16} />
            </button>

            <VisualGlyph id={selectedProject.id} icon={selectedProject.icon} iconSize={26} />

            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginTop: '18px', fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
              <span>{selectedProject.categoryLabel}</span>
              {selectedProject.badge && <span className="c-tool-badge">{selectedProject.badge}</span>}
            </div>

            <h2 id="project-modal-title" style={{ marginTop: '8px', fontSize: '1.46rem', fontWeight: 700, letterSpacing: '-0.03em' }}>
              {selectedProject.title}
            </h2>

            <p style={{ marginTop: '10px', fontSize: '0.93rem', lineHeight: 1.7, color: 'var(--ink-secondary)' }}>
              {selectedProject.summary}
            </p>

            {selectedProject.highlights?.length > 0 && (
              <ul className="c-modal-highlights">
                {selectedProject.highlights.map((h) => (
                  <li key={h}>
                    <CheckCircle2 size={16} aria-hidden="true" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            )}

            {(selectedProject.techStack?.length > 0 || getProjectKeywords(selectedProject).length > 0) && (
              <div className="keyword-row">
                {(selectedProject.techStack?.length ? selectedProject.techStack : getProjectKeywords(selectedProject)).map((chip) => (
                  <span className="keyword-chip" key={chip}>{chip}</span>
                ))}
              </div>
            )}

            <div style={{ marginTop: '22px', display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
              {getProjectLinks(selectedProject).map((link) => (
                <a
                  key={link.id || link.url}
                  className="c-pill-btn c-pill-btn--small"
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {link.label} <ExternalLink size={13} aria-hidden="true" />
                </a>
              ))}
              <button
                type="button"
                className="c-pill-btn c-pill-btn--light c-pill-btn--small"
                onClick={inquireAboutTool}
              >
                도입 · 맞춤 제작 문의
              </button>
            </div>
          </article>
        </div>
      )}
    </section>
  );
}
