'use client';

import { useEffect, useState } from 'react';

const RAIL_SECTIONS = [
  { id: 'intro', label: '01 CINEMA' },
  { id: 'highlight', label: '02 MANIFESTO' },
  { id: 'academy', label: '03 PRACTICES' },
  { id: 'featured-tools', label: '04 LIVE DESK' },
  { id: 'tools', label: '05 ARCHIVE' },
  { id: 'exp-mask', label: '06 FIELD' },
  { id: 'experience', label: '07 LEDGER' },
  { id: 'notes', label: '08 JOURNAL' },
  { id: 'contact', label: '09 CONTACT' },
];

const clamp01 = (v) => Math.min(1, Math.max(0, v));

export default function SectionRail() {
  const [activeId, setActiveId] = useState('intro');
  const [isDark, setIsDark] = useState(false);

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
      let heroProgress = 0;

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
          heroProgress = settled;
        }

        // Scrub horizontal monograph rail if present inside this track
        const hRail = el.querySelector('[data-hrail]');
        if (hRail && window.innerWidth > 900) {
          const maxShift = Math.max(0, hRail.scrollWidth - window.innerWidth + 48);
          hRail.style.transform = `translate3d(${-(settled * maxShift).toFixed(1)}px, 0, 0)`;
        }

        // Scrub direct HTML5 video inside the track frame-by-frame
        const scrubVideo = el.querySelector('video[data-scrub-video]');
        if (scrubVideo && Number.isFinite(scrubVideo.duration) && scrubVideo.duration > 0) {
          const desiredTime = settled * scrubVideo.duration;
          if (Math.abs(scrubVideo.currentTime - desiredTime) > 0.03) {
            scrubVideo.currentTime = desiredTime;
          }
        }

        window.dispatchEvent(
          new CustomEvent('smartworklab:scrub', {
            detail: { id: key, progress: settled },
          }),
        );
      });

      // 2. Manifesto word-by-word scroll illumination
      const manifesto = document.getElementById('highlight');
      if (manifesto) {
        const words = manifesto.querySelectorAll('.ed-manifesto-word');
        if (words.length > 0) {
          const mRect = manifesto.getBoundingClientRect();
          const mProg = clamp01((vh * 0.86 - mRect.top) / Math.max(vh * 0.72, 1));
          const litCount = prefersReduced ? words.length : Math.floor(mProg * (words.length + 1));
          words.forEach((wordEl, idx) => {
            wordEl.classList.toggle('is-lit', idx < litCount);
          });
        }
      }

      // 3. Left rail active chapter, ambient page theme, and dark-surface inversion
      const midY = vh * 0.45;
      let current = RAIL_SECTIONS[0].id;
      let dark = heroProgress > 0.14 && heroProgress < 0.99;
      let theme = 'paper';

      for (const item of RAIL_SECTIONS) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= midY && rect.bottom >= midY * 0.25) {
          current = item.id;
          const tz = el.dataset.themeZone || el.closest('[data-theme-zone]')?.dataset.themeZone || 'paper';
          theme = tz;
          if (item.id !== 'intro') {
            dark = tz === 'ink' || Boolean(el.closest('[data-rail-theme="dark"]'));
          }
        }
      }

      const rootSite = document.querySelector('.public-site');
      if (rootSite) rootSite.dataset.theme = theme;

      setActiveId(current);
      setIsDark(dark);
      window.dispatchEvent(
        new CustomEvent('smartworklab:theme', { detail: { isDark: dark, theme, activeId: current } }),
      );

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
    <nav className={`ed-chapter-rail${isDark ? ' is-dark' : ''}`} aria-label="콘텐츠 탐색">
      {RAIL_SECTIONS.map((item) => (
        <a
          key={item.id}
          href={`#${item.id}`}
          className={`ed-chapter-rail__item${activeId === item.id ? ' is-active' : ''}`}
          aria-label={item.label}
          aria-current={activeId === item.id ? 'location' : undefined}
        >
          <span className="ed-chapter-rail__tick" />
          <span className="ed-chapter-rail__label">{item.label}</span>
        </a>
      ))}
    </nav>
  );
}
