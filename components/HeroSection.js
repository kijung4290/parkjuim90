'use client';

import { useEffect, useMemo, useState } from 'react';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { DEFAULT_HERO, DEFAULT_HERO_SCENES, DEFAULT_PROFILE } from '@/lib/defaults';
import { getVideoEmbedUrl } from '@/lib/heroMedia';

const DEFAULT_UNSPLASH_STOCK = 'images.unsplash.com/photo-1531482615713';
const TAB_NAMES = ['요약', '현장', '영상'];

export default function HeroSection({ hero, profile, projectCount = 32 }) {
  const slides = useMemo(() => {
    const configured = Array.isArray(hero?.slides) ? hero.slides : [];
    const visible = configured
      .filter((slide) => {
        if (!slide) return false;
        if (slide.type === 'quote') return Boolean(slide.title || slide.description);
        return Boolean(slide.url || slide.title || slide.description);
      })
      .map((slide) =>
        slide.type === 'image' && slide.url?.includes(DEFAULT_UNSPLASH_STOCK)
          ? { ...slide, url: '/images/cinema/hero-workshop.jpg' }
          : slide,
      );
    return visible.length ? visible : DEFAULT_HERO.slides;
  }, [hero?.slides]);

  // 3 scenes scrubbed 1:1 by scroll progress (--p: 0 -> 1), editable via /admin -> 첫 화면
  const reelScenes = useMemo(() => {
    const saved = Array.isArray(hero?.cinemaScenes) ? hero.cinemaScenes : [];
    return DEFAULT_HERO_SCENES.map((fallback, idx) => {
      const entry = saved[idx];
      const url = typeof entry?.url === 'string' && entry.url.trim() ? entry.url.trim() : fallback.url;
      const caption =
        typeof entry?.caption === 'string' && entry.caption.trim()
          ? entry.caption.trim()
          : fallback.caption;
      return {
        id: entry?.id || fallback.id,
        type: /\.(mp4|webm|ogg)(\?.*)?$/i.test(url) ? 'video' : 'image',
        url,
        caption,
      };
    });
  }, [hero?.cinemaScenes]);

  const resolvedProfile = { ...DEFAULT_PROFILE, ...(profile || {}) };
  const stats = Array.isArray(resolvedProfile.stats)
    ? resolvedProfile.stats.filter((stat) => stat?.label || stat?.value).slice(0, 4)
    : [];

  const [deviceIdx, setDeviceIdx] = useState(0);
  const [scrubScene, setScrubScene] = useState(0);
  const primarySlide = slides[0] || DEFAULT_HERO.slides[0];

  // Sync HUD chapter indicator strictly to scroll progress
  useEffect(() => {
    const onScrub = (event) => {
      if (event.detail?.id !== 'intro') return;
      const p = event.detail.progress || 0;
      const next = p < 0.34 ? 0 : p < 0.68 ? 1 : 2;
      setScrubScene(next);
    };
    window.addEventListener('smartworklab:scrub', onScrub);
    return () => window.removeEventListener('smartworklab:scrub', onScrub);
  }, []);

  useEffect(() => {
    if (deviceIdx >= slides.length) setDeviceIdx(0);
  }, [deviceIdx, slides.length]);

  const directVideoScene =
    reelScenes.find((s) => s.type === 'video' && /\.(mp4|webm|ogg)(\?.*)?$/i.test(s.url)) ||
    slides.find((s) => s.type === 'video' && /\.(mp4|webm|ogg)(\?.*)?$/i.test(s.url || ''));

  return (
    <>
      {/* 1. 3-Chapter 1:1 Scroll-Scrubbed Cinema Portal (toss.im #intro) */}
      <section
        className="c-portal-track"
        id="intro"
        data-scrub-track="intro"
        data-rail-theme="dark"
        aria-labelledby="hero-title"
      >
        <div className="c-portal-sticky">
          <div className="c-portal-frame">
            <div className="c-reel-stage" aria-hidden="true">
              {directVideoScene ? (
                <video
                  className="c-reel-media"
                  src={directVideoScene.url}
                  data-scrub-video=""
                  muted
                  playsInline
                  preload="auto"
                />
              ) : (
                reelScenes.map((scene, idx) => (
                  <div key={scene.id} className={`c-reel-layer c-reel-layer--${idx}`}>
                    <img
                      className="c-reel-media"
                      src={scene.url}
                      alt=""
                      fetchPriority={idx === 0 ? 'high' : 'auto'}
                    />
                  </div>
                ))
              )}
            </div>

            <div className="c-portal-scrim" aria-hidden="true" />

            <div className="c-portal-chapters">
              {/* Chapter 1: Opening Centered Headline */}
              <div className="c-chapter c-chapter--0">
                <span className="c-portal-kicker">SMARTWORKLAB · WONJU / SEOUL</span>
                <h1 className="c-portal-headline" id="hero-title">
                  {primarySlide.title}
                </h1>
                <p className="c-portal-sub">
                  {primarySlide.description} 교육하고, 흐름을 진단하고, 필요한 도구는 직접 만들어 나눕니다.
                </p>
                <a className="c-portal-scroll" href="#highlight">
                  스크롤해서 장면 재생하기 <ArrowDown size={14} aria-hidden="true" />
                </a>
              </div>

              {/* Chapter 2: Left-aligned cut as user scrubs into Scene 2 */}
              <div className="c-chapter c-chapter--1" aria-hidden={scrubScene !== 1}>
                <span className="c-portal-kicker">02 · TOOLS BUILT FOR THE FIELD</span>
                <h2 className="c-chapter__title">
                  현장의 반복 업무를<br />웹앱 하나로 줄입니다
                </h2>
                <p className="c-chapter__sub">
                  가계도·사례관리·치료차팅부터 구글 시트 자동화까지, 현장에서 바로 열어 쓰는 {projectCount}가지 실무 도구.
                </p>
              </div>

              {/* Chapter 3: Right-aligned cut as user scrubs into Scene 3 */}
              <div className="c-chapter c-chapter--2" aria-hidden={scrubScene !== 2}>
                <span className="c-portal-kicker">03 · ACADEMY &amp; VIBE CODING</span>
                <h2 className="c-chapter__title">
                  배움이 곧바로<br />조직의 변화로 이어지게
                </h2>
                <p className="c-chapter__sub">
                  생성형 AI와 바이브코딩 실습으로 누구나 자신의 업무 도구를 직접 설계하도록 돕습니다.
                </p>
              </div>
            </div>

            {/* Live Scroll-Scrubbed Playhead Bar */}
            <div className="c-scrub-hud" aria-hidden="true">
              <span>0{scrubScene + 1} / 03</span>
              <div className="c-scrub-track">
                <div className="c-scrub-fill" />
              </div>
              <span>{reelScenes[scrubScene]?.caption}</span>
              <span className="c-scrub-hint">스크롤로 재생 · 되감기</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Floating Rounded Card with Scroll-Parallax Breakout Mockup */}
      <section
        className="c-breakout-section"
        id="highlight"
        data-scrub-pass="highlight"
        aria-label="스튜디오 핵심 요약"
      >
        <div className="container">
          <div className="c-breakout-card" data-reveal>
            <div className="c-breakout-copy">
              <span className="c-eyebrow" style={{ color: 'rgba(255,255,255,0.52)' }}>
                INDEPENDENT STUDIO
              </span>
              <h2>
                현장의 반복은 덜어내고,<br />본질에 집중하는 흐름으로
              </h2>
              <p>{resolvedProfile.introduction}</p>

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

              <div className="c-device-stage">
                {slides.map((slide, idx) => {
                  const isActive = idx === deviceIdx;
                  const embedUrl =
                    slide.type === 'video' && slide.url
                      ? getVideoEmbedUrl(slide.url, { autoplay: false, loop: true, controls: true })
                      : '';
                  return (
                    <div
                      key={slide.id || idx}
                      className={`c-device-slide${isActive ? ' is-active' : ''}`}
                      aria-hidden={!isActive}
                    >
                      {slide.type === 'image' && slide.url ? (
                        <img src={slide.url} alt={slide.alt || slide.title || '현장 사진'} />
                      ) : slide.type === 'video' && slide.url ? (
                        embedUrl ? (
                          <iframe
                            src={embedUrl}
                            title={slide.alt || slide.title || '소개 영상'}
                            allow="encrypted-media; picture-in-picture"
                            allowFullScreen
                          />
                        ) : (
                          <video src={slide.url} controls playsInline />
                        )
                      ) : (
                        <div className="c-device-quote">
                          <p>“{slide.description || resolvedProfile.tagline}”</p>
                          <dl className="c-device-meta">
                            <div>
                              <dt>기반</dt>
                              <dd>{resolvedProfile.location}</dd>
                            </div>
                            <div>
                              <dt>공개 아카이브</dt>
                              <dd>실무 도구 {projectCount}종</dd>
                            </div>
                          </dl>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="c-device-controls">
                <div className="c-device-tabs" role="tablist" aria-label="스튜디오 화면 전환">
                  {slides.map((s, idx) => (
                    <button
                      key={s.id || idx}
                      type="button"
                      role="tab"
                      aria-selected={deviceIdx === idx}
                      className={deviceIdx === idx ? 'is-active' : ''}
                      onClick={() => setDeviceIdx(idx)}
                    >
                      {TAB_NAMES[idx] || `0${idx + 1}`}
                    </button>
                  ))}
                </div>
                <span style={{ fontSize: '0.74rem', color: 'var(--ink-muted)' }}>
                  {String(deviceIdx + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}
                </span>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
