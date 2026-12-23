'use client';

import { useEffect, useMemo, useState } from 'react';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { DEFAULT_HERO, DEFAULT_PROFILE } from '@/lib/defaults';
import { getVideoEmbedUrl } from '@/lib/heroMedia';

function DeviceStage({ slide, profile, projectCount }) {
  if (slide.type === 'image' && slide.url) {
    return (
      <div className="c-device-stage">
        <img src={slide.url} alt={slide.alt || slide.title || '현장 사진'} />
      </div>
    );
  }

  if (slide.type === 'video' && slide.url) {
    const embedUrl = getVideoEmbedUrl(slide.url, { autoplay: false, loop: true, controls: true });
    return (
      <div className="c-device-stage">
        {embedUrl ? (
          <iframe
            src={embedUrl}
            title={slide.alt || slide.title || '소개 영상'}
            allow="encrypted-media; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <video src={slide.url} controls playsInline />
        )}
      </div>
    );
  }

  return (
    <div className="c-device-stage">
      <div className="c-device-quote">
        <p>“{slide.description || profile.tagline}”</p>
        <dl className="c-device-meta">
          <div>
            <dt>기반</dt>
            <dd>{profile.location}</dd>
          </div>
          <div>
            <dt>공개 아카이브</dt>
            <dd>실무 도구 {projectCount}종</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}

const TAB_NAMES = ['요약', '현장', '영상'];

export default function HeroSection({ hero, profile, projectCount = 32 }) {
  const slides = useMemo(() => {
    const configured = Array.isArray(hero?.slides) ? hero.slides : [];
    const visible = configured.filter((slide) => {
      if (!slide) return false;
      if (slide.type === 'quote') return Boolean(slide.title || slide.description);
      return Boolean(slide.url || slide.title || slide.description);
    });
    return visible.length ? visible : DEFAULT_HERO.slides;
  }, [hero?.slides]);

  const resolvedProfile = { ...DEFAULT_PROFILE, ...(profile || {}) };
  const stats = Array.isArray(resolvedProfile.stats)
    ? resolvedProfile.stats.filter((stat) => stat?.label || stat?.value).slice(0, 4)
    : [];

  const [activeIndex, setActiveIndex] = useState(0);
  const activeSlide = slides[activeIndex] || slides[0];
  const primarySlide = slides[0] || DEFAULT_HERO.slides[0];
  const heroBgImage = slides.find((s) => s.type === 'image' && s.url)?.url || '/images/blog/blog-instructor-workshop.png';

  useEffect(() => {
    if (activeIndex >= slides.length) setActiveIndex(0);
  }, [activeIndex, slides.length]);

  return (
    <>
      {/* 1. Inset rounded portal expanding toward full-bleed on scroll (toss.im #intro) */}
      <section className="c-portal-track" id="intro" data-rail-theme="dark" aria-labelledby="hero-title">
        <div className="c-portal-sticky">
          <div className="c-portal-frame">
            <img
              className="c-portal-bg"
              src={heroBgImage}
              alt="일잘알랩 현장 워크숍"
              fetchPriority="high"
            />
            <div className="c-portal-scrim" aria-hidden="true" />
            <div className="c-portal-content">
              <span className="c-portal-kicker">SMARTWORKLAB · WONJU / SEOUL</span>
              <h1 className="c-portal-headline" id="hero-title">
                {primarySlide.title}
              </h1>
              <p className="c-portal-sub">
                {primarySlide.description} 교육하고, 흐름을 진단하고, 필요한 도구는 직접 만들어 나눕니다.
              </p>
              <a className="c-portal-scroll" href="#highlight">
                아래로 스크롤해 살펴보기 <ArrowDown size={14} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Floating rounded feature card with breakout mockup (toss.im #transfer) */}
      <section className="c-breakout-section" id="highlight" aria-label="스튜디오 핵심 요약">
        <div className="container">
          <div className="c-breakout-card" data-reveal>
            <div className="c-breakout-copy">
              <span className="c-eyebrow" style={{ color: 'rgba(255,255,255,0.52)' }}>
                INDEPENDENT STUDIO
              </span>
              <h2>
                현장의 반복은 덜어내고,<br />본질에 집중하는 흐름으로
              </h2>
              <p>
                {resolvedProfile.introduction}
              </p>

              <div style={{ marginTop: '26px', display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                <a className="c-pill-btn c-pill-btn--white" href="#tools">
                  실무 도구 {projectCount}종 보기 <ArrowRight size={15} aria-hidden="true" />
                </a>
                <a className="c-pill-btn" href="#contact" style={{ background: 'rgba(255,255,255,0.12)' }}>
                  강의 · 협업 문의
                </a>
              </div>

              {stats.length > 0 && (
                <ul className="c-breakout-stats" aria-label="핵심 활동 지표">
                  {stats.map((stat, idx) => (
                    <li key={`${stat.label}-${idx}`}>
                      <strong>
                        {stat.value}
                        {stat.unit && <small>{stat.unit}</small>}
                      </strong>
                      <span>{stat.label}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <aside className="c-breakout-mockup" aria-label="스튜디오 프리뷰">
              <div className="c-device-bar">
                <div className="c-device-id">
                  <img src="/images/smartworklab-logo.png" alt="일잘알랩" />
                  <div>
                    <strong>{resolvedProfile.name}</strong>
                    <span>{resolvedProfile.role}</span>
                  </div>
                </div>
              </div>

              <DeviceStage
                slide={activeSlide}
                profile={resolvedProfile}
                projectCount={projectCount}
              />

              <div className="c-device-controls">
                <div className="c-device-tabs" role="tablist" aria-label="스튜디오 화면 전환">
                  {slides.map((s, idx) => (
                    <button
                      key={s.id || idx}
                      type="button"
                      role="tab"
                      aria-selected={activeIndex === idx}
                      className={activeIndex === idx ? 'is-active' : ''}
                      onClick={() => setActiveIndex(idx)}
                    >
                      {TAB_NAMES[idx] || `0${idx + 1}`}
                    </button>
                  ))}
                </div>
                <span style={{ fontSize: '0.74rem', color: 'var(--ink-muted)' }}>
                  {String(activeIndex + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}
                </span>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
