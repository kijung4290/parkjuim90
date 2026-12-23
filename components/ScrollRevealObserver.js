'use client';

import { useEffect } from 'react';

/**
 * 스크롤에 따라 [data-reveal] 섹션이 부드럽게 나타나도록 관찰합니다.
 * JS가 비활성화되었거나 동작 줄이기(reduced-motion) 설정이면 즉시 표시됩니다.
 */
export default function ScrollRevealObserver() {
  useEffect(() => {
    const root = document.querySelector('.public-site');
    if (!root) return undefined;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const targets = Array.from(root.querySelectorAll('[data-reveal]'));
    if (prefersReduced || targets.length === 0 || !('IntersectionObserver' in window)) {
      targets.forEach((el) => el.classList.add('is-visible'));
      return undefined;
    }

    root.classList.add('js-reveal-ready');

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.06 },
    );

    targets.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.96) {
        el.classList.add('is-visible');
      } else {
        observer.observe(el);
      }
    });

    return () => observer.disconnect();
  }, []);

  return null;
}
