'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Menu, X } from 'lucide-react';

const NAV_ITEMS = [
  { id: 'highlight', label: '철학' },
  { id: 'academy', label: '활동' },
  { id: 'featured-tools', label: '라이브 데모' },
  { id: 'tools', label: '아카이브' },
  { id: 'experience', label: '이력' },
  { id: 'notes', label: '기록소' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [overDark, setOverDark] = useState(false);
  const [activeSection, setActiveSection] = useState('');
  const [kstTime, setKstTime] = useState('WONJU · KR');
  const lastYRef = useRef(0);

  useEffect(() => {
    const updateClock = () => {
      try {
        const fmt = new Intl.DateTimeFormat('ko-KR', {
          timeZone: 'Asia/Seoul',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        }).format(new Date());
        setKstTime(`WONJU · ${fmt} KST`);
      } catch {
        setKstTime('WONJU · KR');
      }
    };
    updateClock();
    const timer = window.setInterval(updateClock, 30000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      if (y > 160 && y > lastYRef.current + 6) {
        setHidden(true);
      } else if (y < lastYRef.current - 5 || y <= 110) {
        setHidden(false);
      }
      lastYRef.current = y;
    };

    const onThemeSync = (event) => {
      if (typeof event.detail?.isDark === 'boolean') {
        setOverDark(event.detail.isDark);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('smartworklab:theme', onThemeSync);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('smartworklab:theme', onThemeSync);
    };
  }, []);

  useEffect(() => {
    const sections = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(Boolean);
    if (sections.length === 0) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (visible) setActiveSection(visible.target.id);
      },
      { rootMargin: '-32% 0px -54% 0px' },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <header className={`ed-masthead${hidden && !mobileOpen ? ' is-hidden' : ''}${overDark ? ' is-dark' : ''}`}>
        <Link className="ed-brand-tag" href="/" aria-label="일잘알랩 홈">
          <span className="ed-brand-tag__mark">
            <img src="/images/smartworklab-logo.png" alt="일잘알랩" />
          </span>
          <span className="ed-brand-tag__text">
            일잘알랩 <span className="ed-brand-tag__sub">LAB</span>
          </span>
        </Link>

        <nav className="ed-nav-pill" aria-label="주요 메뉴">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`/#${item.id}`}
              className={activeSection === item.id ? 'is-active' : undefined}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="ed-nav-right">
          <div className="ed-live-meta" aria-hidden="true">
            <span className="ed-live-dot" />
            <span>{kstTime}</span>
          </div>
          <a className="ed-cta-pill" href="/#contact">
            문의하기 →
          </a>
          <button
            className="ed-mobile-btn"
            type="button"
            aria-label={mobileOpen ? '메뉴 닫기' : '메뉴 열기'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((open) => !open)}
          >
            {mobileOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
          </button>
        </div>
      </header>

      {mobileOpen && (
        <div className="ed-mobile-drawer" role="dialog" aria-label="모바일 메뉴">
          {NAV_ITEMS.map((item) => (
            <a key={item.id} href={`/#${item.id}`} onClick={() => setMobileOpen(false)}>
              {item.label}
            </a>
          ))}
          <a href="/#contact" onClick={() => setMobileOpen(false)}>
            문의하기 →
          </a>
        </div>
      )}
    </>
  );
}
