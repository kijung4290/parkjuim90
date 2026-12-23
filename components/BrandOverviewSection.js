import { ArrowRight } from 'lucide-react';

const KEYWORD_CLOUD = [
  'AI', 'AUTOMATION', 'APPS SCRIPT', 'VIBE CODING', 'WORKFLOW',
  'GOOGLE SHEETS', 'WEB APP', 'SMARTWORK', 'WELFARE', 'CASEFLOW',
  'TEMPLATE', 'DASHBOARD', 'NO-CODE', 'PROMPT',
];

function DarkPanelDemo({ index }) {
  if (index === 0) {
    return (
      <div className="c-dark-demo" aria-hidden="true">
        <svg className="c-demo-svg" viewBox="0 0 280 120" fill="none">
          <path className="c-demo-line" d="M56 36 H224 M140 36 V82 M78 82 H202" stroke="rgba(255,255,255,0.48)" strokeWidth="1.6" />
          <path className="c-demo-line" d="M56 36 C96 74, 184 74, 224 36" stroke="#d95d39" strokeWidth="1.5" strokeDasharray="4 4" />
          <rect className="c-demo-node" x="42" y="22" width="28" height="28" rx="6" fill="#23262c" stroke="#ffffff" strokeWidth="1.4" />
          <circle className="c-demo-node" cx="224" cy="36" r="14" fill="#23262c" stroke="#ffffff" strokeWidth="1.4" />
          <circle className="c-demo-node" cx="78" cy="84" r="11" fill="#d95d39" />
          <rect className="c-demo-node" x="191" y="73" width="22" height="22" rx="5" fill="#23262c" stroke="rgba(255,255,255,0.72)" strokeWidth="1.3" />
        </svg>
      </div>
    );
  }

  if (index === 1) {
    return (
      <div className="c-dark-demo" aria-hidden="true">
        <div className="c-case-stream">
          <div className="c-case-row c-case-row--1"><span>01 · 초기 접수 &amp; 욕구 사정</span><span>완료</span></div>
          <div className="c-case-row c-case-row--2"><span>02 · 개입계획 &amp; AI 요약</span><span>진행 중</span></div>
          <div className="c-case-row c-case-row--3"><span>03 · 법정 표준서식 출력</span><span>자동 생성</span></div>
        </div>
      </div>
    );
  }

  return (
    <div className="c-dark-demo" aria-hidden="true">
      <svg className="c-demo-svg" viewBox="0 0 280 120" fill="none">
        <line x1="20" y1="98" x2="260" y2="98" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
        <line x1="20" y1="62" x2="260" y2="62" stroke="rgba(255,255,255,0.08)" strokeDasharray="3 4" strokeWidth="1" />
        <path
          className="c-demo-line"
          d="M24 90 C68 86, 86 68, 126 62 C164 56, 188 32, 252 24"
          stroke="#d95d39"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <circle className="c-demo-node" cx="126" cy="62" r="4.5" fill="#ffffff" />
        <circle className="c-demo-node" cx="252" cy="24" r="6" fill="#d95d39" stroke="#ffffff" strokeWidth="2" />
      </svg>
    </div>
  );
}

export default function BrandOverviewSection({ featuredTools = [] }) {
  return (
    <>
      {/* Part A: 3-column pastel pillars scrubbed by scroll (--pass) */}
      <section className="c-pastel-section" id="about" data-scrub-pass="about" aria-labelledby="about-title">
        <span id="lab-intro" className="sr-only" aria-hidden="true" />
        <div className="container">
          <header className="c-centered-head" data-reveal>
            <span className="c-eyebrow">SMARTWORK LAB</span>
            <h2 className="c-title" id="about-title">
              복잡함은 덜어내고,<br />본질만 남깁니다
            </h2>
            <p className="c-sub">
              어려운 기술 용어 대신 현장에서 바로 작동하는 구조로 교육하고, 진단하고, 만듭니다.
            </p>
          </header>

          <div className="c-trio-grid" data-reveal>
            <article className="c-trio-tile" id="park-intro">
              <div className="c-trio-tile__visual c-trio-tile__visual--sand">
                <div className="c-motion-stack" aria-hidden="true">
                  <div className="c-motion-stack__card c-motion-stack__card--1"><span>현장 사례·행정 관찰</span><small>01</small></div>
                  <div className="c-motion-stack__card c-motion-stack__card--2"><span>AI·자동화 도구 설계</span><small>02</small></div>
                  <div className="c-motion-stack__card c-motion-stack__card--3"><span>교육·현장 즉시 적용</span><small>03</small></div>
                </div>
                <a className="c-trio-arrow" href="#tools" aria-label="스마트워커 박주임 관련 도구 보기">
                  <ArrowRight size={16} aria-hidden="true" />
                </a>
              </div>
              <div className="c-trio-caption">
                <h3>스마트워커 박주임 소개</h3>
                <p>사회복지 현장에서 발견한 문제를 교육, 컨설팅, 디지털 도구로 해결합니다. 실무를 아는 사람의 언어로 변화를 설계합니다.</p>
              </div>
            </article>

            <article className="c-trio-tile" id="lab-philosophy">
              <div className="c-trio-tile__visual c-trio-tile__visual--mist">
                <div className="c-motion-check" aria-hidden="true">
                  <div className="c-motion-check__row c-motion-check__row--1"><span className="c-motion-check__dot">✓</span><span>기술보다 사람의 일을 먼저</span></div>
                  <div className="c-motion-check__row c-motion-check__row--2"><span className="c-motion-check__dot">✓</span><span>누구나 배우고 바로 적용</span></div>
                  <div className="c-motion-check__row c-motion-check__row--3"><span className="c-motion-check__dot">✓</span><span>동료와 함께 나누는 실용 도구</span></div>
                </div>
                <a className="c-trio-arrow" href="#tools" aria-label="연구소 철학 관련 도구 보기">
                  <ArrowRight size={16} aria-hidden="true" />
                </a>
              </div>
              <div className="c-trio-caption">
                <h3>연구소 철학</h3>
                <p>기술보다 사람의 일을 먼저 봅니다. 누구나 배우고 바로 적용하며 함께 나눌 수 있는 실용적인 방법을 연구합니다.</p>
              </div>
            </article>

            <article className="c-trio-tile" id="innovation-direction">
              <div className="c-trio-tile__visual c-trio-tile__visual--stone">
                <div className="c-motion-bars" aria-hidden="true">
                  <div className="c-bar-row">
                    <small><span>기존 반복 수작업</span><span>40분</span></small>
                    <div className="c-bar-track"><div className="c-bar-fill c-bar-fill--before" /></div>
                  </div>
                  <div className="c-bar-row">
                    <small><span>일잘알랩 자동화</span><span style={{ color: 'var(--accent)' }}>-70% 단축</span></small>
                    <div className="c-bar-track"><div className="c-bar-fill c-bar-fill--after" /></div>
                  </div>
                </div>
                <a className="c-trio-arrow" href="#tools" aria-label="업무혁신 방향 관련 도구 보기">
                  <ArrowRight size={16} aria-hidden="true" />
                </a>
              </div>
              <div className="c-trio-caption">
                <h3>업무혁신 방향</h3>
                <p>반복은 자동화하고 판단과 관계에는 더 많은 시간을 씁니다. 작은 개선을 조직의 지속 가능한 일하는 방식으로 연결합니다.</p>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* Part B: Keyword cloud -> Dark 3-Column Scroll-Scrubbed SVG Drawing Panels */}
      <div className="c-ticker-intro">
        <div className="c-ticker-cloud" aria-hidden="true">
          {KEYWORD_CLOUD.map((word) => (
            <span key={word}>{word}</span>
          ))}
        </div>
        <div className="container" data-reveal>
          <h2 className="c-title">
            직접 만들고, 현장에서 검증한<br />대표 실무 시스템
          </h2>
        </div>
      </div>

      {featuredTools.length > 0 && (
        <section
          className="c-dark-trio-section"
          id="featured-tools"
          data-scrub-pass="featured-tools"
          data-rail-theme="dark"
          aria-label="대표 실무 시스템"
        >
          <div className="container">
            <div className="c-dark-trio" data-reveal>
              {featuredTools.slice(0, 3).map((tool, idx) => (
                <a className="c-dark-panel" href="#tools" key={tool.id || idx}>
                  <div className="c-dark-panel__stage">
                    <DarkPanelDemo index={idx} />
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'rgba(255,255,255,0.58)' }}>
                        0{idx + 1} · {tool.categoryLabel || 'WEB APP'}
                      </span>
                      <span className="c-dark-panel__arrow" aria-hidden="true">
                        <ArrowRight size={15} />
                      </span>
                    </div>
                  </div>
                  <div className="c-dark-panel__caption">
                    <h3>{tool.title}</h3>
                    <p>{tool.summary}</p>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
