'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Menu, X } from 'lucide-react';
import { BrandLockup } from '@/components/BrandLogo';

const NAV_ITEMS = [
  { id: 'academy', label: '교육 · 컨설팅' },
  { id: 'about', label: '스튜디오' },
  { id: 'tools', label: '실무 도구' },
  { id: 'experience', label: '이력' },
  { id: 'notes', label: '기록소' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [overDark, setOverDark] = useState(false);
  const [activeSection, setActiveSection] = useState('');
  const lastYRef = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      if (y > 90 && y > lastYRef.current + 6) {
        setHidden(true);
      } else if (y < lastYRef.current - 6 || y <= 60) {
        setHidden(false);
      }
      lastYRef.current = y;

      // Adapt header surface when scrolled over dark sections
      const darkEls = document.querySelectorAll('[data-rail-theme="dark"]');
      let insideDark = false;
      darkEls.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top <= 48 && rect.bottom >= 48) insideDark = true;
      });
      setOverDark(insideDark);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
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
    <header className={`c-nav${hidden && !mobileOpen ? ' is-hidden' : ''}${overDark ? ' is-dark' : ''}`}>
      <nav className="container c-nav__inner" aria-label="주요 메뉴">
        <Link className="brand" href="/" aria-label="일잘알랩 홈">
          <BrandLockup compact />
        </Link>

        <div className="c-nav__links">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`/#${item.id}`}
              className={`c-nav__link${activeSection === item.id ? ' is-active' : ''}`}
            >
              {item.label}
            </a>
          ))}
        </div>

        <div className="c-nav__right">
          <a className="c-nav__cta" href="/#contact">
            문의하기
          </a>
          <button
            className="c-nav__menu-btn"
            type="button"
            aria-label={mobileOpen ? '메뉴 닫기' : '메뉴 열기'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((open) => !open)}
          >
            {mobileOpen ? <X size={19} aria-hidden="true" /> : <Menu size={19} aria-hidden="true" />}
          </button>
        </div>
      </nav>

      {mobileOpen && (
        <div className="c-mobile-drawer">
          {NAV_ITEMS.map((item) => (
            <a key={item.id} href={`/#${item.id}`} onClick={() => setMobileOpen(false)}>
              {item.label}
            </a>
          ))}
          <a href="/#contact" onClick={() => setMobileOpen(false)}>
            문의하기
          </a>
        </div>
      )}
    </header>
  );
}
