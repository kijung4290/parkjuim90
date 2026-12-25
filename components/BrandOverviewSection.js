'use client';

import { useState } from 'react';

const WORKBENCH_ITEMS = [
  {
    id: 'genogram',
    num: '01',
    url: 'smartworklab.app / genogram-studio',
    title: 'Genogram 가계도 스튜디오',
    desc: '가족 노드 클릭 및 관계선 전환(친밀·갈등·단절)을 즉시 시뮬레이션합니다.',
  },
  {
    id: 'caseflow',
    num: '02',
    url: 'smartworklab.app / caseflow-board',
    title: 'Caseflow 사례관리 보드',
    desc: '사례 카드를 클릭해 접수 → 개입중 → 종결 단계로 바로 이동시켜보세요.',
  },
  {
    id: 'soap',
    num: '03',
    url: 'smartworklab.app / therapy-charting-soap',
    title: 'Therapy Charting SOAP 작성기',
    desc: '임상 키워드를 조합하면 정돈된 SOAP 상담·치료 기록 초안을 실시간 생성합니다.',
  },
];

const INITIAL_CASES = [
  { id: 1, title: '김○○ 어르신 주거환경 개선', meta: '긴급지원 · 원주시', col: 0 },
  { id: 2, title: '박○○ 아동 방과후 돌봄 연계', meta: '지역자원 · 학교', col: 1 },
  { id: 3, title: '이○○ 가구 정서지원 모니터링', meta: '사례회의 완료', col: 1 },
  { id: 4, title: '최○○ 청년 자립 멘토링', meta: '사후관리 전환', col: 2 },
];

const SOAP_TAGS = [
  '정서적 안정감 향상',
  '가족 내 의사소통 시도',
  '주간 루틴 유지',
  '불안 반응 일시 관찰',
  '지역 돌봄 자원 연계 합의',
  '다음 회기 목표 재설정',
];

export default function BrandOverviewSection() {
  const [activeTab, setActiveTab] = useState('genogram');
  const [relation, setRelation] = useState('close');
  const [selectedMember, setSelectedMember] = useState('어머니 (52 · 주양육자)');
  const [cases, setCases] = useState(INITIAL_CASES);
  const [soapTags, setSoapTags] = useState(() => ['정서적 안정감 향상', '가족 내 의사소통 시도', '주간 루틴 유지']);
  const [copiedSoap, setCopiedSoap] = useState(false);

  const currentMeta = WORKBENCH_ITEMS.find((item) => item.id === activeTab) || WORKBENCH_ITEMS[0];

  const moveCaseNext = (id) => {
    setCases((prev) =>
      prev.map((item) => (item.id === id ? { ...item, col: (item.col + 1) % 3 } : item)),
    );
  };

  const toggleSoapTag = (tag) => {
    setSoapTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]));
  };

  const summaryS = soapTags.length
    ? `"${soapTags[0]}"에 대해 내담자가 긍정적인 변화를 자발적으로 보고함.`
    : '키워드를 선택하면 주관적 호소(S)가 자동 구성됩니다.';
  const summaryO = soapTags.length > 1
    ? `회기 중 ${soapTags.slice(1).join(', ')} 양상이 일관되게 관찰됨.`
    : '비언어적 태도 및 상호작용 지표 관찰 내용 반영.';
  const summaryA = `핵심 강점(${soapTags.length}개 지표)이 유지되고 있으며 현 개입 전략의 지속 효과가 확인됨.`;
  const summaryP = '다음 회기까지 가정 내 실천 과제를 유지하고 보호자 피드백을 추가 점검 예정.';

  const copySoap = async () => {
    const text = `[S] ${summaryS}\n[O] ${summaryO}\n[A] ${summaryA}\n[P] ${summaryP}`;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Ignore clipboard failures in restricted browsers
    }
    setCopiedSoap(true);
    window.setTimeout(() => setCopiedSoap(false), 1500);
  };

  const relColor = relation === 'close' ? '#6DA37F' : relation === 'conflict' ? '#E06C53' : '#9E9A90';
  const relDash = relation === 'distant' ? '6 6' : relation === 'conflict' ? '3 3' : undefined;
  const relLabel =
    relation === 'close'
      ? '친밀 관계 (이중 실선)'
      : relation === 'conflict'
        ? '갈등 관계 (주의 모니터링)'
        : '소원/단절 관계 (점선)';

  return (
    <section
      className="ed-workbench"
      id="featured-tools"
      data-theme-zone="stone"
      aria-labelledby="workbench-title"
    >
      <span id="about" className="sr-only" aria-hidden="true" />
      <span id="lab-intro" className="sr-only" aria-hidden="true" />
      <span id="park-intro" className="sr-only" aria-hidden="true" />
      <span id="lab-philosophy" className="sr-only" aria-hidden="true" />
      <span id="innovation-direction" className="sr-only" aria-hidden="true" />

      <div className="ed-frame">
        <div className="ed-eyebrow-row ed-mono">
          <span>04 / INTERACTIVE STUDIO DESK</span>
          <span>CLICK &amp; TEST INSIDE THIS PAGE</span>
        </div>

        <div className="ed-workbench__grid">
          <div className="ed-workbench__index">
            <div className="ed-workbench__intro">
              <h2 id="workbench-title">
                말보다 손으로<br />
                먼저 써보는 <span className="serif-it">Live Desk.</span>
              </h2>
              <p>
                이미지 목업이 아닙니다. 아래 대표 도구 3종을 선택하고 우측 캔버스에서 직접 눌러 조작해보세요.
              </p>
            </div>

            <div className="ed-wb-switcher" role="tablist" aria-label="대표 도구 라이브 데모 선택">
              {WORKBENCH_ITEMS.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`ed-wb-item${isActive ? ' is-active' : ''}`}
                    onClick={() => setActiveTab(item.id)}
                  >
                    <span className="ed-wb-item__num">{item.num}</span>
                    <div>
                      <div className="ed-wb-item__title">{item.title}</div>
                      <div className="ed-wb-item__desc">{item.desc}</div>
                    </div>
                    <span className="ed-wb-item__arrow" aria-hidden="true">↗</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="ed-wb-stage" data-reveal style={{ '--stagger': 1 }} aria-live="polite">
            <div className="ed-wb-stage__bar">
              <div className="ed-wb-dots" aria-hidden="true">
                <span /><span /><span />
              </div>
              <span className="ed-wb-url">{currentMeta.url}</span>
              <span className="ed-mono" style={{ opacity: 0.55 }}>LIVE</span>
            </div>

            <div className="ed-wb-stage__body">
              {activeTab === 'genogram' && (
                <>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', gap: '8px', flexWrap: 'wrap' }}>
                      <span className="ed-mono" style={{ color: 'var(--accent-soft)' }}>
                        SELECTED: {selectedMember}
                      </span>
                      <span className="ed-mono" style={{ opacity: 0.65 }}>{relLabel}</span>
                    </div>

                    <div className="ed-geno-canvas">
                      <svg viewBox="0 0 480 240" fill="none" role="img" aria-label="인터랙티브 가계도 미리보기">
                        <line x1="150" y1="80" x2="330" y2="80" stroke={relColor} strokeWidth="3" strokeDasharray={relDash} />
                        {relation === 'close' && (
                          <line x1="150" y1="86" x2="330" y2="86" stroke="#6DA37F" strokeWidth="2" />
                        )}
                        <line x1="240" y1="80" x2="240" y2="165" stroke="rgba(247,245,240,0.45)" strokeWidth="2" />
                        <line x1="180" y1="165" x2="300" y2="165" stroke="rgba(247,245,240,0.45)" strokeWidth="2" />

                        <g className="ed-geno-node" onClick={() => setSelectedMember('아버지 (55 · 직장인)')}>
                          <rect
                            x="108"
                            y="54"
                            width="52"
                            height="52"
                            rx="8"
                            fill="#2A2825"
                            stroke={selectedMember.startsWith('아버지') ? '#E58C6E' : '#F7F5F0'}
                            strokeWidth="2.5"
                          />
                          <text x="134" y="85" textAnchor="middle" fill="#F7F5F0" fontSize="13" fontWeight="600">부 55</text>
                        </g>

                        <g className="ed-geno-node" onClick={() => setSelectedMember('어머니 (52 · 주양육자)')}>
                          <circle
                            cx="346"
                            cy="80"
                            r="28"
                            fill="#2A2825"
                            stroke={selectedMember.startsWith('어머니') ? '#E58C6E' : '#F7F5F0'}
                            strokeWidth="2.5"
                          />
                          <text x="346" y="85" textAnchor="middle" fill="#F7F5F0" fontSize="13" fontWeight="600">모 52</text>
                        </g>

                        <g className="ed-geno-node" onClick={() => setSelectedMember('클라이언트 (16 · 고1)')}>
                          <circle cx="180" cy="186" r="24" fill="#C85532" stroke="#F7F5F0" strokeWidth="2.5" />
                          <circle cx="180" cy="186" r="18" fill="none" stroke="#F7F5F0" strokeWidth="1.2" />
                          <text x="180" y="191" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="700">IP 16</text>
                        </g>

                        <g className="ed-geno-node" onClick={() => setSelectedMember('동생 (13 · 중1)')}>
                          <rect
                            x="278"
                            y="164"
                            width="44"
                            height="44"
                            rx="7"
                            fill="#2A2825"
                            stroke={selectedMember.startsWith('동생') ? '#E58C6E' : 'rgba(247,245,240,0.6)'}
                            strokeWidth="2"
                          />
                          <text x="300" y="191" textAnchor="middle" fill="#F7F5F0" fontSize="12">동생</text>
                        </g>
                      </svg>
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                      <button type="button" className={`ed-mini-btn${relation === 'close' ? ' is-active' : ''}`} onClick={() => setRelation('close')}>
                        친밀선
                      </button>
                      <button type="button" className={`ed-mini-btn${relation === 'conflict' ? ' is-active' : ''}`} onClick={() => setRelation('conflict')}>
                        갈등선
                      </button>
                      <button type="button" className={`ed-mini-btn${relation === 'distant' ? ' is-active' : ''}`} onClick={() => setRelation('distant')}>
                        단절선
                      </button>
                    </div>
                    <span style={{ fontSize: '12px', color: 'rgba(247,245,240,0.58)' }}>
                      노드나 관계선 버튼을 클릭해보세요
                    </span>
                  </div>
                </>
              )}

              {activeTab === 'caseflow' && (
                <>
                  <div className="ed-cf-board">
                    {['접수 · 사정', '개입 진행중', '종결 · 사후'].map((colTitle, ci) => {
                      const colItems = cases.filter((c) => c.col === ci);
                      return (
                        <div className="ed-cf-col" key={colTitle}>
                          <div className="ed-cf-col__head">
                            <span>{colTitle}</span>
                            <span>{colItems.length}</span>
                          </div>
                          {colItems.map((item) => (
                            <button
                              key={item.id}
                              type="button"
                              className="ed-cf-card"
                              onClick={() => moveCaseNext(item.id)}
                            >
                              <strong>{item.title}</strong>
                              <span>{item.meta} · 클릭해 다음 단계 →</span>
                            </button>
                          ))}
                        </div>
                      );
                    })}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px', color: 'rgba(247,245,240,0.6)' }}>
                    <span>카드를 클릭하면 다음 사례관리 단계로 즉시 순환 이동합니다.</span>
                    <span className="ed-mono" style={{ color: 'var(--accent-soft)' }}>TOTAL {cases.length} CASES</span>
                  </div>
                </>
              )}

              {activeTab === 'soap' && (
                <>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    <div className="ed-soap-chips">
                      {SOAP_TAGS.map((tag) => {
                        const selected = soapTags.includes(tag);
                        return (
                          <button
                            key={tag}
                            type="button"
                            className={`ed-mini-btn${selected ? ' is-active' : ''}`}
                            onClick={() => toggleSoapTag(tag)}
                          >
                            {tag}
                          </button>
                        );
                      })}
                    </div>
                    <div className="ed-soap-output">
                      <div className="ed-soap-line"><b>[S]</b>{summaryS}</div>
                      <div className="ed-soap-line"><b>[O]</b>{summaryO}</div>
                      <div className="ed-soap-line"><b>[A]</b>{summaryA}</div>
                      <div className="ed-soap-line"><b>[P]</b>{summaryP}</div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '12px', color: 'rgba(247,245,240,0.58)' }}>
                      태그를 켜고 끄면 SOAP 기록이 실시간으로 재작성됩니다.
                    </span>
                    <button type="button" className="ed-mini-btn is-active" onClick={copySoap}>
                      {copiedSoap ? '복사 완료 ✓' : '초안 복사하기'}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
