export default function ExperienceSection({ experiences = [] }) {
  if (experiences.length === 0) return null;

  return (
    <div id="experience">
      {/* Editorial Mask Break ("Beyond [vertical portal] boundaries" pattern) */}
      <div className="c-mask-break" aria-hidden="true">
        <div className="container" data-reveal>
          <div className="c-mask-row">
            <span className="c-mask-word">현장</span>
            <div className="c-mask-portal">
              <img src="/images/blog/blog-therapy-charting.png" alt="" loading="lazy" />
            </div>
            <span className="c-mask-word">변화</span>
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
