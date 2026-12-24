import { DEFAULT_FIELD_SCENES } from '@/lib/defaults';

export default function ExperienceSection({ experiences = [], fieldScenes = [] }) {
  if (experiences.length === 0) return null;

  const portalScenes = DEFAULT_FIELD_SCENES.map((fallback, idx) => {
    const entry = Array.isArray(fieldScenes) ? fieldScenes[idx] : null;
    const url = typeof entry?.url === 'string' && entry.url.trim() ? entry.url.trim() : fallback.url;
    return {
      id: entry?.id || fallback.id,
      url,
      caption: entry?.caption || fallback.caption,
    };
  });

  return (
    <div id="experience">
      {/* Scroll-Scrubbed Expanding Portal ("현장 [Portal] 변화" -> Full Cinema Frame) */}
      <div className="c-mask-track" id="exp-mask" data-scrub-track="exp-mask" aria-hidden="true">
        <div className="c-mask-sticky">
          <div className="c-mask-row">
            <span className="c-mask-word c-mask-word--left">현장</span>
            <div className="c-mask-portal">
              {portalScenes.map((scene, idx) => (
                <img
                  key={`${scene.id}-${idx}`}
                  className={`c-mask-slide c-mask-slide--${idx + 1}`}
                  src={scene.url}
                  alt=""
                  loading="lazy"
                />
              ))}
              <div className="c-mask-overlay">
                <small>FROM FIELD TO SYSTEM</small>
                <strong>현장에서 직접 부딪히며<br />만들어 온 변화의 시간</strong>
              </div>
            </div>
            <span className="c-mask-word c-mask-word--right">변화</span>
          </div>
        </div>
      </div>

      <section className="c-cv-section" aria-labelledby="experience-title">
        <div className="container">
          <div className="c-cv-grid" data-reveal>
            <div className="c-cv-rail">
              <span className="c-eyebrow">EXPERIENCE</span>
              <h2 className="c-title" id="experience-title" style={{ fontSize: 'clamp(1.7rem, 3vw, 2.3rem)' }}>
                직접 부딪히며<br />쌓아온 기록
              </h2>
              <p className="c-sub" style={{ fontSize: '0.94rem' }}>
                사회복지 실천과 외부 강의, 정보화 실무를 거치며 축적한 시간입니다.
              </p>
            </div>

            <div className="c-cv-list" role="list" aria-label="경력 사항">
              {experiences.map((exp, idx) => (
                <article className="c-cv-row" role="listitem" key={exp.id || `${exp.company}-${idx}`}>
                  <div className="c-cv-period">{exp.period}</div>
                  <div className="c-cv-org">
                    <strong>{exp.company}</strong>
                    <span>{exp.role}</span>
                  </div>
                  <div className="c-cv-body">
                    <p>{exp.description}</p>
                    {exp.tags?.length > 0 && (
                      <p className="c-cv-tags">{exp.tags.join(' · ')}</p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
