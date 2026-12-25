'use client';

import { useEffect, useMemo, useState } from 'react';
import { DEFAULT_HERO, DEFAULT_HERO_SCENES, DEFAULT_PROFILE } from '@/lib/defaults';
import TossPassbookObject from '@/components/TossPassbookObject';

const MANIFESTO_TOKENS = [
  { text: '현장의' },
  { photoIndex: 0 },
  { text: '불편을' },
  { text: '가장' },
  { text: '잘' },
  { text: '아는' },
  { text: '사람이' },
  { text: '직접', accent: true },
  { text: '코드를', accent: true },
  { photoIndex: 1 },
  { text: '쓸', accent: true },
  { text: '때,', accent: true },
  { text: '기술은' },
  { text: '비로소' },
  { text: '사람을' },
  { text: '향합니다.' },
];

export default function HeroSection({ hero, profile, projectCount = 32 }) {
  const [curtainDone, setCurtainDone] = useState(false);
  const [scrubScene, setScrubScene] = useState(0);

  // 3 cinema scenes scrubbed 1:1 by scroll progress (--p: 0 -> 1), editable via /admin -> 첫 화면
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

  const slides = Array.isArray(hero?.slides) && hero.slides.length > 0 ? hero.slides : DEFAULT_HERO.slides;
  const primarySlide = slides[0] || DEFAULT_HERO.slides[0];
  const resolvedProfile = { ...DEFAULT_PROFILE, ...(profile || {}) };
  const stats = Array.isArray(resolvedProfile.stats)
    ? resolvedProfile.stats.filter((stat) => stat?.label || stat?.value).slice(0, 4)
    : DEFAULT_PROFILE.stats.slice(0, 4);

  const directVideoScene = reelScenes.find((s) => s.type === 'video');

  useEffect(() => {
    const timer = window.setTimeout(() => setCurtainDone(true), 760);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const onScrub = (event) => {
      if (event.detail?.id !== 'intro') return;
      const p = event.detail.progress || 0;
      const next = p < 0.38 ? 0 : p < 0.72 ? 1 : 2;
      setScrubScene(next);
    };
    window.addEventListener('smartworklab:scrub', onScrub);
    return () => window.removeEventListener('smartworklab:scrub', onScrub);
  }, []);

  const handleSpotMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  return (
    <>
      {/* Minimal 0.76s Opening Editorial Curtain */}
      <div className={`ed-curtain${curtainDone ? ' is-done' : ''}`} aria-hidden="true">
        <div className="ed-curtain__inner">
          <span className="ed-curtain__eyebrow">EDITION 02 · EDITORIAL STUDIO</span>
          <div className="ed-curtain__title">
            <span>일잘알랩</span>
            <span className="serif-it">Make Work Human</span>
          </div>
          <div className="ed-curtain__line" />
        </div>
      </div>

      {/* 1. Asymmetric Poster -> Full-Bleed Cinema Scrub Hero */}
      <section
        className="ed-hero-track"
        id="intro"
        data-scrub-track="intro"
        data-theme-zone="paper"
        aria-labelledby="hero-title"
      >
        <div className="ed-hero-sticky">
          <div className="ed-hero-poster">
            <div className="ed-hero-poster__top">
              <span>SMARTWORKLAB · PARK JUIM</span>
              <span>37.3422° N, 127.9202° E — WONJU / SEOUL</span>
              <span>ARCHIVE 2016 — 2026</span>
            </div>

            <div className="ed-hero-poster__left">
              <h1 className="ed-hero-bigtype" id="hero-title">
                사람에게
                <span className="line-indent">쓰는 시간을</span>
                <span className="serif-accent">Redesign.</span>
              </h1>

              <p className="ed-hero-poster__note">
                {primarySlide.description || '현장에서 발견한 불편을 누구나 바로 쓰는 도구로 바꿉니다.'}
                <br />
                교육하고, 흐름을 진단하고, 필요한 도구는 직접 만들어 나눕니다.
              </p>
            </div>

            <div aria-hidden="true" />

            <div className="ed-hero-poster__foot">
              <span>01 / SCROLL-DRIVEN CINEMA ARCHIVE</span>
              <div className="ed-scroll-cue">
                <span>SCROLL TO EXPAND &amp; PLAY</span>
                <span className="ed-scroll-cue__bar" />
              </div>
            </div>
          </div>

          <div className="ed-cinema-portal">
            <div className="ed-portal-tag">SCENE 0{scrubScene + 1} / 03 · LIVE SCRUB</div>
            <div className="ed-cinema-reel" aria-hidden="true">
              {directVideoScene ? (
                <video
                  className="ed-cinema-video"
                  src={directVideoScene.url}
                  data-scrub-video=""
                  muted
                  playsInline
                  preload="auto"
                />
              ) : (
                reelScenes.map((scene, idx) => (
                  <div key={scene.id} className={`ed-cinema-slide ed-cinema-slide--${idx}`}>
                    <img
                      src={scene.url}
                      alt=""
                      fetchPriority={idx === 0 ? 'high' : 'auto'}
                    />
                  </div>
                ))
              )}
            </div>

            <div className="ed-cinema-grain" aria-hidden="true" />
            <div className="ed-cinema-scrim" aria-hidden="true" />

            <div className="ed-cinema-chapters">
              <div className="ed-cinema-chapter ed-cinema-chapter--0">
                <span className="ed-cinema-chapter__kicker">
                  01 · <i>Human First</i>
                </span>
                <h2 className="ed-cinema-chapter__title">
                  {primarySlide.title || '사람에게 쓰는 시간은 늘리고, 반복 행정은 줄입니다'}
                </h2>
                <p className="ed-cinema-chapter__sub">
                  복잡한 서식과 엑셀 정리 때문에 놓치던 대화의 시간. 현장의 흐름부터 다시 설계합니다.
                </p>
              </div>

              <div className="ed-cinema-chapter ed-cinema-chapter--1" aria-hidden={scrubScene !== 1}>
                <span className="ed-cinema-chapter__kicker">
                  02 · <i>Built for the Field</i>
                </span>
                <h2 className="ed-cinema-chapter__title">
                  현장의 불편을 바로 여는<br />
                  {projectCount}가지 실무 웹앱으로
                </h2>
                <p className="ed-cinema-chapter__sub">
                  가계도·사례관리·치료차팅부터 구글 시트 자동화까지, 설치 없이 브라우저에서 즉시 실행합니다.
                </p>
              </div>

              <div className="ed-cinema-chapter ed-cinema-chapter--2" aria-hidden={scrubScene !== 2}>
                <span className="ed-cinema-chapter__kicker">
                  03 · <i>Vibe Coding Academy</i>
                </span>
                <h2 className="ed-cinema-chapter__title">
                  배움이 곧바로<br />조직의 도구가 되도록
                </h2>
                <p className="ed-cinema-chapter__sub">
                  생성형 AI와 바이브코딩 실습을 통해 누구나 자신의 업무 도구를 직접 설계하도록 돕습니다.
                </p>
              </div>
            </div>

            <div className="ed-cinema-hud" aria-hidden="true">
              <span>0{scrubScene + 1} / 03</span>
              <div className="ed-cinema-hud__bar">
                <div className="ed-cinema-hud__fill" />
              </div>
              <span className="ed-cinema-hud__caption">{reelScenes[scrubScene]?.caption}</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Obsidian Manifesto Broadsheet (Scroll-Lit Words + Hairline KPI Matrix) */}
      <section
        className="ed-manifesto"
        id="highlight"
        data-theme-zone="ink"
        data-rail-theme="dark"
        aria-label="일잘알랩 선언 및 핵심 지표"
      >
        <div className="ed-frame">
          <div className="ed-manifesto__top ed-mono">
            <span>02 / MANIFESTO &amp; METRICS</span>
            <span>INDEPENDENT SOCIAL WORK × ENGINEERING</span>
          </div>

          <p className="ed-manifesto__headline">
            {MANIFESTO_TOKENS.map((token, idx) =>
              typeof token.photoIndex === 'number' ? (
                <span className="ed-inline-photo" key={`photo-${idx}`} aria-hidden="true">
                  <img src={reelScenes[token.photoIndex]?.url || '/images/cinema/hero-counseling.jpg'} alt="" />
                </span>
              ) : (
                <span
                  key={`word-${idx}`}
                  className={`ed-manifesto-word${token.accent ? ' is-accent' : ''}`}
                >
                  {token.text}
                </span>
              ),
            )}
          </p>

          <div className="ed-manifesto__spread">
            <div className="ed-manifesto__bio">
              <TossPassbookObject
                name={resolvedProfile.name}
                role={resolvedProfile.role}
                location={resolvedProfile.location}
                projectCount={projectCount}
              />
              <p data-reveal style={{ '--stagger': 1 }}>
                <strong>{resolvedProfile.name}</strong> · {resolvedProfile.introduction}
              </p>
              <div className="ed-manifesto__actions" data-reveal style={{ '--stagger': 2 }}>
                <a className="ed-btn ed-btn--solid" href="#tools">
                  {projectCount}종 아카이브 탐색 →
                </a>
                <a className="ed-btn" href="#featured-tools">
                  라이브 데모 써보기
                </a>
              </div>
            </div>

            <div className="ed-kpi-matrix" aria-label="핵심 활동 지표">
              {stats.map((stat, idx) => (
                <div
                  className="ed-kpi-cell"
                  key={`${stat.label}-${idx}`}
                  data-reveal
                  style={{ '--stagger': idx + 1 }}
                  onPointerMove={handleSpotMove}
                >
                  <span className="ed-kpi-cell__idx">0{idx + 1} / METRIC</span>
                  <div className="ed-kpi-cell__num">
                    {stat.value}
                    {stat.unit && <span className="ed-kpi-cell__unit">{stat.unit}</span>}
                  </div>
                  <div className="ed-kpi-cell__label">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
