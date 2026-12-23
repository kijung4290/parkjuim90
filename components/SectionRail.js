'use client';

import { useEffect, useState } from 'react';

const RAIL_SECTIONS = [
  { id: 'intro', label: '소개' },
  { id: 'highlight', label: '핵심' },
  { id: 'academy', label: '교육 · 컨설팅' },
  { id: 'about', label: '철학' },
  { id: 'featured-tools', label: '대표 도구' },
  { id: 'tools', label: '전체 도구' },
  { id: 'experience', label: '이력' },
  { id: 'notes', label: '기록소' },
  { id: 'contact', label: '문의' },
];

const clamp01 = (v) => Math.min(1, Math.max(0, v));

export default function SectionRail() {
  const [activeId, setActiveId] = useState('intro');
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const smoothed = new Map();
    let rafId = 0;

    const computeTargets = () => {
      const vh = window.innerHeight || 800;
      let needsAnotherFrame = false;

      // 1. Sticky scroll-scrubbed tracks (progress 0 -> 1 across sticky travel)
      const tracks = document.querySelectorAll('[data-scrub-track]');
      tracks.forEach((el) => {
        const key = el.id || el.dataset.scrubTrack;
        const rect = el.getBoundingClientRect();
        const travel = Math.max(el.offsetHeight - vh, 1);
        const target = clamp01(-rect.top / travel);

        const prev = smoothed.has(key) ? smoothed.get(key) : target;
        const next = prefersReduced ? target : prev + (target - prev) * 0.14;
        const settled = Math.abs(target - next) < 0.0008 ? target : next;
        smoothed.set(key, settled);
        if (settled !== target) needsAnotherFrame = true;

        el.style.setProperty('--p', settled.toFixed(4));
        if (key === 'intro') {
          el.style.setProperty('--hero-p', settled.toFixed(4));
        }

        // Scrub any direct HTML5 video inside the track frame-by-frame
        const scrubVideo = el.querySelector('video[data-scrub-video]');
        if (scrubVideo && Number.isFinite(scrubVideo.duration) && scrubVideo.duration > 0) {
          const desiredTime = settled * scrubVideo.duration;
          if (Math.abs(scrubVideo.currentTime - desiredTime) > 0.03) {
            scrubVideo.currentTime = desiredTime;
          }
        }

        // Notify listeners that want discrete chapter indices from smooth scroll
        window.dispatchEvent(
          new CustomEvent('smartworklab:scrub', {
            detail: { id: key, progress: settled },
          }),
        );
      });

      // 2. Viewport-pass scrub elements (0 as top enters viewport -> 1 as bottom passes middle)
      const passEls = document.querySelectorAll('[data-scrub-pass]');
      passEls.forEach((el) => {
        const key = `pass:${el.id || el.dataset.scrubPass}`;
        const rect = el.getBoundingClientRect();
        const start = vh * 0.92;
        const end = vh * 0.18;
        const target = clamp01((start - rect.top) / Math.max(start - end, 1));

        const prev = smoothed.has(key) ? smoothed.get(key) : target;
        const next = prefersReduced ? target : prev + (target - prev) * 0.16;
        const settled = Math.abs(target - next) < 0.0008 ? target : next;
        smoothed.set(key, settled);
        if (settled !== target) needsAnotherFrame = true;

        el.style.setProperty('--pass', settled.toFixed(4));
      });

      // 3. Left rail active tick & dark-surface auto-inversion
      const midY = vh * 0.45;
      let current = RAIL_SECTIONS[0].id;
      let dark = false;

      for (const item of RAIL_SECTIONS) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= midY && rect.bottom >= midY * 0.25) {
          current = item.id;
          dark = Boolean(el.closest('[data-rail-theme="dark"]'));
        }
      }

      setActiveId(current);
      setIsDark(dark);

      if (needsAnotherFrame) {
        rafId = window.requestAnimationFrame(computeTargets);
      } else {
        rafId = 0;
      }
    };

    const schedule = () => {
      if (!rafId) rafId = window.requestAnimationFrame(computeTargets);
    };

    schedule();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });

    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <nav className={`c-rail${isDark ? ' is-dark' : ''}`} aria-label="콘텐츠 탐색">
      {RAIL_SECTIONS.map((item) => (
        <a
          key={item.id}
          href={`#${item.id}`}
          className={`c-rail__item${activeId === item.id ? ' is-active' : ''}`}
          aria-label={item.label}
          aria-current={activeId === item.id ? 'location' : undefined}
        >
          <span className="c-rail__tick" />
          <span className="c-rail__label">{item.label}</span>
        </a>
      ))}
    </nav>
  );
}
