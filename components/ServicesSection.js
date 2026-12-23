'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { addInquiryTopic } from '@/lib/inquiryTopics';

const SERVICE_GROUPS = {
  academy: {
    label: '교육 · 워크숍',
    items: [
      {
        id: 'generative-ai-training',
        format: '2~4H 특강',
        title: '생성형 AI 교육',
        description: '질문하는 법부터 문서, 기획, 콘텐츠 제작까지 생성형 AI를 내 업무에 맞게 사용하는 방법을 익힙니다.',
        previewSteps: [
          ['프롬프트 구조 설계', 'STEP 01'],
          ['문서·보고서 실전 초안', 'STEP 02'],
          ['팀별 업무 시나리오 적용', 'STEP 03'],
        ],
      },
      {
        id: 'smartwork-training',
        format: '반일 실습',
        title: '스마트워크 교육',
        description: '구글 워크스페이스와 협업 도구로 기록, 공유, 소통의 흐름을 더 단순하고 빠르게 바꿉니다.',
        previewSteps: [
          ['드라이브·문서 공유 표준화', 'STEP 01'],
          ['협업 시트·일정 연동', 'STEP 02'],
          ['실무 템플릿 즉시 배포', 'STEP 03'],
        ],
      },
      {
        id: 'ai-automation-training',
        format: '실습형 1DAY',
        title: 'AI 업무자동화 교육',
        description: '반복 입력과 정리, 알림, 보고 업무를 자동화하는 실습을 통해 바로 적용할 수 있는 결과물을 만듭니다.',
        previewSteps: [
          ['반복 입력·집계 병목 파악', 'STEP 01'],
          ['앱스스크립트·자동 알림 연결', 'STEP 02'],
          ['현장 적용 자동화 완성', 'STEP 03'],
        ],
      },
      {
        id: 'vibe-coding-training',
        format: '메이커 워크숍',
        title: '바이브코딩 교육',
        description: '개발 경험이 없어도 AI와 대화하며 필요한 업무 도구를 직접 기획하고 구현하는 과정을 배웁니다.',
        previewSteps: [
          ['실무 문제 한 줄 기획', 'STEP 01'],
          ['AI 협업 웹앱 프로토타이핑', 'STEP 02'],
          ['기관 전용 링크 배포', 'STEP 03'],
        ],
      },
    ],
  },
  consulting: {
    label: '컨설팅 · 구축',
    items: [
      {
        id: 'process-improvement',
        format: '진단 & 재설계',
        title: '업무 프로세스 개선',
        description: '현재 업무 흐름을 함께 펼쳐 보고, 병목과 중복을 찾아 더 간결한 프로세스로 다시 설계합니다.',
        previewSteps: [
          ['현행 문서·결재 흐름 분석', 'PHASE 01'],
          ['중복 입력 제거 및 통합', 'PHASE 02'],
          ['표준 운영 가이드 정립', 'PHASE 03'],
        ],
      },
      {
        id: 'ai-strategy',
        format: '도입 로드맵',
        title: 'AI 활용 전략',
        description: '조직의 업무와 역량에 맞는 AI 활용 영역을 정하고 작게 시작할 실행 순서를 만듭니다.',
        previewSteps: [
          ['부서별 AI 적합 업무 발굴', 'PHASE 01'],
          ['보안·개인정보 가이드라인', 'PHASE 02'],
          ['파일럿 실행 및 확산', 'PHASE 03'],
        ],
      },
      {
        id: 'task-automation',
        format: '맞춤 제작',
        title: '반복 업무 자동화',
        description: '수작업으로 이어지던 입력, 집계, 안내, 보고 과정을 연결해 시간과 오류를 줄입니다.',
        previewSteps: [
          ['서식·스프레드시트 구조화', 'PHASE 01'],
          ['자동 집계·알림 웹앱 구축', 'PHASE 02'],
          ['담당자 인수인계 및 유지', 'PHASE 03'],
        ],
      },
      {
        id: 'organization-innovation',
        format: '장기 자문',
        title: '조직 업무혁신',
        description: '도구 도입에서 끝나지 않도록 구성원이 함께 쓰는 기준과 습관, 확산 방법까지 설계합니다.',
        previewSteps: [
          ['실무 TF 워크숍 운영', 'PHASE 01'],
          ['사내 활용 문화·기준 설계', 'PHASE 02'],
          ['분기별 점검 및 고도화', 'PHASE 03'],
        ],
      },
    ],
  },
};

export default function ServicesSection() {
  const [groupKey, setGroupKey] = useState('academy');
  const [activeIndex, setActiveIndex] = useState(0);
  const [liveStep, setLiveStep] = useState(0);
  const manualOverrideUntil = useRef(0);

  const currentGroup = SERVICE_GROUPS[groupKey];
  const activeItem = currentGroup.items[activeIndex] || currentGroup.items[0];

  // Scrub active service item & internal step strictly with scroll position
  useEffect(() => {
    const onScrub = (event) => {
      if (event.detail?.id !== 'academy') return;
      const p = event.detail.progress || 0;
      const itemCount = SERVICE_GROUPS[groupKey].items.length;

      if (Date.now() > manualOverrideUntil.current && window.innerWidth > 1040) {
        const nextIdx = Math.min(itemCount - 1, Math.floor(p * itemCount));
        setActiveIndex(nextIdx);
      }

      // Within each item's quarter of scroll, scrub through its 3 internal steps
      const slice = (p * itemCount) % 1;
      const stepIdx = Math.min(2, Math.floor(slice * 3));
      setLiveStep(stepIdx);
    };

    window.addEventListener('smartworklab:scrub', onScrub);
    return () => window.removeEventListener('smartworklab:scrub', onScrub);
  }, [groupKey]);

  const switchGroup = (nextKey) => {
    manualOverrideUntil.current = Date.now() + 2500;
    setGroupKey(nextKey);
    setActiveIndex(0);
    setLiveStep(0);
  };

  const selectItem = (idx) => {
    manualOverrideUntil.current = Date.now() + 3000;
    setActiveIndex(idx);
    setLiveStep(0);
  };

  const handleInquire = (title) => {
    addInquiryTopic(title);
    const contactEl = document.getElementById('contact');
    if (contactEl) contactEl.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      className="c-split-track"
      id="academy"
      data-scrub-track="academy"
      aria-labelledby="service-menu-title"
    >
      <span id="consulting" className="sr-only" aria-hidden="true" />
      <div className="c-split-sticky">
        <div className="container">
          <div className="c-split-grid">
            <div data-reveal>
              <span className="c-eyebrow">PRACTICE · SCROLL TO EXPLORE</span>
              <h2 className="c-title" id="service-menu-title">
                업무의 흐름을<br />단정하게 바꿉니다
              </h2>

              <div className="c-split-tabs" role="tablist" aria-label="서비스 영역 선택">
                <button
                  type="button"
                  role="tab"
                  aria-selected={groupKey === 'academy'}
                  className={groupKey === 'academy' ? 'is-active' : ''}
                  onClick={() => switchGroup('academy')}
                >
                  교육 · 워크숍 (4)
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={groupKey === 'consulting'}
                  className={groupKey === 'consulting' ? 'is-active' : ''}
                  onClick={() => switchGroup('consulting')}
                >
                  컨설팅 · 구축 (4)
                </button>
              </div>

              <div className="c-accordion" role="list">
                {currentGroup.items.map((item, idx) => {
                  const isOpen = activeIndex === idx;
                  return (
                    <article
                      className={`c-acc-item${isOpen ? ' is-open' : ''}`}
                      id={item.id}
                      key={item.id}
                    >
                      <button
                        type="button"
                        className="c-acc-trigger"
                        aria-expanded={isOpen}
                        onClick={() => selectItem(idx)}
                      >
                        <span className="c-acc-title">{item.title}</span>
                        <span className="c-acc-format">{item.format}</span>
                      </button>

                      {isOpen && (
                        <div className="c-acc-body">
                          <p>{item.description}</p>
                          <a
                            className="c-pill-btn c-pill-btn--small"
                            href="#contact"
                            onClick={(e) => {
                              e.preventDefault();
                              handleInquire(item.title);
                            }}
                          >
                            이 주제로 문의하기 <ArrowRight size={14} aria-hidden="true" />
                          </a>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </div>

            {/* Right Sticky 3D Preview Scrubbed 1:1 by Scroll */}
            <div className="c-sticky-stage" data-reveal aria-live="polite">
              <div className="c-mockup-3d">
                <div className="c-m3d-top">
                  <span className="c-m3d-pill">{currentGroup.label}</span>
                  <span>{activeItem.format}</span>
                </div>
                <h3 className="c-m3d-title">{activeItem.title}</h3>
                <p className="c-m3d-desc">{activeItem.description}</p>

                <ul className="c-m3d-steps">
                  {activeItem.previewSteps.map(([label, step], idx) => (
                    <li className={`c-m3d-step${idx === liveStep ? ' is-live' : ''}`} key={step}>
                      <span>{label}</span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>

                <div className="c-m3d-progress" aria-hidden="true">
                  <div className="c-m3d-progress__fill" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
