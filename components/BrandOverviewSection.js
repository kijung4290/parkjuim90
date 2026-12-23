import { ArrowRight } from 'lucide-react';

const PILLARS = [
  {
    id: 'park-intro',
    tone: 'sand',
    code: '01 · FIELD',
    miniTitle: '실무를 아는 사람의 언어',
    title: '스마트워커 박주임 소개',
    description: '사회복지 현장에서 발견한 문제를 교육, 컨설팅, 디지털 도구로 해결합니다. 실무를 아는 사람의 언어로 변화를 설계합니다.',
  },
  {
    id: 'lab-philosophy',
    tone: 'mist',
    code: '02 · PHILOSOPHY',
    miniTitle: '기술보다 사람의 일 먼저',
    title: '연구소 철학',
    description: '기술보다 사람의 일을 먼저 봅니다. 누구나 배우고 바로 적용하며 함께 나눌 수 있는 실용적인 방법을 연구합니다.',
  },
  {
    id: 'innovation-direction',
    tone: 'stone',
    code: '03 · DIRECTION',
    miniTitle: '반복은 자동화, 관계는 깊게',
    title: '업무혁신 방향',
    description: '반복은 자동화하고 판단과 관계에는 더 많은 시간을 씁니다. 작은 개선을 조직의 지속 가능한 일하는 방식으로 연결합니다.',
  },
];

const KEYWORD_CLOUD = [
  'AI', 'AUTOMATION', 'APPS SCRIPT', 'VIBE CODING', 'WORKFLOW',
  'GOOGLE SHEETS', 'WEB APP', 'SMARTWORK', 'WELFARE', 'CASEFLOW',
  'TEMPLATE', 'DASHBOARD', 'NO-CODE', 'PROMPT',
];

export default function BrandOverviewSection({ featuredTools = [] }) {
  return (
    <>
      {/* Part A: 3-column equal-width soft pastel studio pillars (toss.im #finance pattern) */}
      <section className="c-pastel-section" id="about" aria-labelledby="about-title">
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
            {PILLARS.map((item) => (
              <article className="c-trio-tile" id={item.id} key={item.id}>
                <div className={`c-trio-tile__visual c-trio-tile__visual--${item.tone}`}>
                  <div className="c-trio-mini">
                    <small>{item.code}</small>
                    <strong>{item.miniTitle}</strong>
                  </div>
                  <a className="c-trio-arrow" href="#tools" aria-label={`${item.title} 관련 도구 보기`}>
                    <ArrowRight size={16} aria-hidden="true" />
                  </a>
                </div>
                <div className="c-trio-caption">
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Part B: Keyword cloud intro -> Seamless 3-column dark showcase (toss.im #investment pattern) */}
      <div className="c-ticker-intro" aria-hidden="false">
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
          data-rail-theme="dark"
          aria-label="대표 실무 시스템"
        >
          <div className="container">
            <div className="c-dark-trio" data-reveal>
              {featuredTools.slice(0, 3).map((tool, idx) => (
                <a className="c-dark-panel" href="#tools" key={tool.id || idx}>
                  <div className="c-dark-panel__stage">
                    <div className="c-dark-panel__ui">
                      <span>0{idx + 1} · {tool.categoryLabel || 'WEB APP'}</span>
                      <strong>{tool.title}</strong>
                      {tool.techStack?.length > 0 && (
                        <small>{tool.techStack.slice(0, 3).join(' · ')}</small>
                      )}
                    </div>
                    <span className="c-dark-panel__arrow" aria-hidden="true">
                      <ArrowRight size={15} />
                    </span>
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
