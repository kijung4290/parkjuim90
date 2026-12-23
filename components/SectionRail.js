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

export default function SectionRail() {
  const [activeId, setActiveId] = useState('intro');
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const midY = window.innerHeight * 0.45;
      let current = RAIL_SECTIONS[0].id;
      let dark = false;

      for (const item of RAIL_SECTIONS) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= midY && rect.bottom >= midY * 0.3) {
          current = item.id;
          dark = el.dataset.railTheme === 'dark';
        }
      }

      setActiveId(current);
      setIsDark(dark);

      // Update scroll progress for the expanding hero portal
      const portal = document.getElementById('intro');
      if (portal) {
        const rect = portal.getBoundingClientRect();
        const scrollable = Math.max(portal.offsetHeight - window.innerHeight, 1);
        const progress = Math.min(1, Math.max(0, -rect.top / scrollable));
        portal.style.setProperty('--hero-p', progress.toFixed(3));
      }
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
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
