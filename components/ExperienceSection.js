'use client';

import { useEffect, useMemo, useState } from 'react';
import { DEFAULT_FIELD_SCENES } from '@/lib/defaults';

export default function ExperienceSection({ experiences = [], fieldScenes = [] }) {
  const [maskScene, setMaskScene] = useState(0);

  const portalScenes = useMemo(
    () =>
      DEFAULT_FIELD_SCENES.map((fallback, idx) => {
        const entry = Array.isArray(fieldScenes) ? fieldScenes[idx] : null;
        const url = typeof entry?.url === 'string' && entry.url.trim() ? entry.url.trim() : fallback.url;
        const caption =
          typeof entry?.caption === 'string' && entry.caption.trim()
            ? entry.caption.trim()
            : fallback.caption;
        return {
          id: entry?.id || fallback.id,
          url,
          caption,
        };
      }),
    [fieldScenes],
  );

  useEffect(() => {
    const onScrub = (event) => {
      if (event.detail?.id !== 'exp-mask') return;
      const p = event.detail.progress || 0;
      setMaskScene(p < 0.36 ? 0 : p < 0.72 ? 1 : 2);
    };
    window.addEventListener('smartworklab:scrub', onScrub);
    return () => window.removeEventListener('smartworklab:scrub', onScrub);
  }, []);

  if (experiences.length === 0) return null;

  return (
    <>
      {/* 6. Kinetic Split-Mask Interlude ("현장 [Portal] 변화") */}
      <section
        className="ed-mask-track"
        id="exp-mask"
        data-scrub-track="exp-mask"
        data-theme-zone="ink"
        data-rail-theme="dark"
        aria-label="현장의 변화 시네마 컷"
      >
        <div className="ed-mask-sticky">
          <div className="ed-mask-stage">
            <div className="ed-mask-word ed-mask-word--l">현장</div>
            <div className="ed-mask-portal" aria-hidden="true">
              {portalScenes.map((scene, idx) => (
                <img
                  key={`${scene.id}-${idx}`}
                  className={`ed-mask-img--${idx}`}
                  src={scene.url}
                  alt=""
                  loading="lazy"
                />
              ))}
            </div>
            <div className="ed-mask-word ed-mask-word--r">변화</div>
          </div>

          <div className="ed-mask-caption" aria-hidden="true">
            FIELD 0{maskScene + 1} / 03 · {portalScenes[maskScene]?.caption || '현장에서 만들어 온 변화의 시간'}
          </div>
        </div>
      </section>

      {/* 7A. Sticky-Spine Career Ledger */}
      <section
        className="ed-ledger"
        id="experience"
        data-theme-zone="warm"
        aria-labelledby="experience-title"
      >
        <div className="ed-frame">
          <div className="ed-ledger__layout">
            <aside className="ed-ledger__spine">
              <span className="ed-mono" style={{ color: 'var(--accent)' }}>06 / CAREER LEDGER</span>
              <h2 id="experience-title">
                현장에서 쌓은<br />
                10년의 <span className="serif-it">Track.</span>
              </h2>
              <p>
                강의장, 복지관 사례관리실, 그리고 코드 에디터 사이를 오가며 쌓아온 실천과 협업의 기록입니다.
              </p>
            </aside>

            <div className="ed-ledger__rows" role="list" aria-label="경력 사항">
              {experiences.map((exp, idx) => (
                <article className="ed-ledger__row" role="listitem" key={exp.id || `${exp.company}-${idx}`}>
                  <div className="ed-ledger__period">{exp.period}</div>
                  <div>
                    <div className="ed-ledger__company">
                      {exp.company}
                      {exp.role && <span className="ed-ledger__role">{exp.role}</span>}
                    </div>
                    <p className="ed-ledger__desc">{exp.description}</p>
                    {exp.tags?.length > 0 && (
                      <div className="ed-ledger__tags">{exp.tags.join('  /  ')}</div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
