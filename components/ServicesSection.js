'use client';

import { useEffect, useState } from 'react';
import { addInquiryTopic } from '@/lib/inquiryTopics';

const PRACTICES = [
  {
    num: '01',
    tab: '01 교육',
    tone: '',
    topic: '생성형 AI 교육',
    title: '생성형 AI · 바이브코딩\n실전 워크숍',
    desc: '비개발자 사회복지사와 기관 실무자가 2시간 만에 본인 업무에 꼭 맞는 웹 도구와 프롬프트 체계를 완성하는 실습형 강의입니다.',
    tags: ['보수교육', '직원역량강화', '바이브코딩', '실습 중심'],
    image: '/images/cinema/hero-workshop.jpg',
    badge: 'ACADEMY · 20+ SESSIONS',
    anchorIds: ['generative-ai-training', 'smartwork-training', 'ai-automation-training', 'vibe-coding-training'],
  },
  {
    num: '02',
    tab: '02 컨설팅',
    tone: 'ed-monograph--dark',
    topic: '업무 프로세스 개선',
    title: '기관 업무 흐름 진단 &\n스마트워크 컨설팅',
    desc: '흩어진 엑셀·한글 문서와 중복 보고 구조를 Google Workspace, Apps Script, AI 파이프라인으로 단순화해 행정 소요시간을 줄입니다.',
    tags: ['업무 자동화', '시트 설계', '디지털 전환', '맞춤 자문'],
    image: '/images/cinema/field-teamwork.jpg',
    badge: 'CONSULTING · -70% ADMIN',
    anchorIds: ['process-improvement', 'ai-strategy', 'task-automation', 'organization-innovation'],
  },
  {
    num: '03',
    tab: '03 직접 제작',
    tone: 'ed-monograph--stone',
    topic: '도구 도입·협업',
    title: '현장 특화 웹앱\n직접 기획 · 개발 · 공유',
    desc: '가계도 작성기, 사례관리 대시보드, 치료차팅 등 복지 현장에 꼭 필요했지만 아무도 만들지 않았던 도구를 직접 설계해 공개합니다.',
    tags: ['무설치 웹앱', '현장 검증', '32+ 도구', '오픈 공유'],
    image: '/images/cinema/hero-smartwork.jpg',
    badge: 'STUDIO · LIVE TOOLS',
    anchorIds: [],
  },
];

export default function ServicesSection() {
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    const onScrub = (event) => {
      if (event.detail?.id !== 'academy') return;
      const p = event.detail.progress || 0;
      const next = p < 0.34 ? 0 : p < 0.68 ? 1 : 2;
      setActiveSlide(next);
    };
    window.addEventListener('smartworklab:scrub', onScrub);
    return () => window.removeEventListener('smartworklab:scrub', onScrub);
  }, []);

  const jumpToCard = (idx) => {
    setActiveSlide(idx);
    const track = document.getElementById('academy');
    if (!track) return;
    if (window.innerWidth <= 900) {
      const card = track.querySelectorAll('.ed-monograph')[idx];
      card?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      return;
    }
    const topY = window.scrollY + track.getBoundingClientRect().top;
    const travel = Math.max(1, track.offsetHeight - window.innerHeight);
    window.scrollTo({ top: topY + travel * (idx / (PRACTICES.length - 1)), behavior: 'smooth' });
  };

  const handleInquire = (topic) => {
    addInquiryTopic(topic);
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      className="ed-hgallery-track"
      id="academy"
      data-scrub-track="academy"
      data-theme-zone="paper"
      aria-labelledby="service-menu-title"
    >
      <span id="consulting" className="sr-only" aria-hidden="true" />
      <div className="ed-hgallery-sticky">
        <div className="ed-frame">
          <div className="ed-hgallery-head">
            <div>
              <span className="ed-mono" style={{ color: 'var(--accent)', display: 'block', marginBottom: '8px' }}>
                03 / THREE PRACTICES
              </span>
              <h2 id="service-menu-title">
                교육하고, 진단하고, <span className="serif-it">Build.</span>
              </h2>
            </div>

            <div className="ed-hgallery-tabs" role="tablist" aria-label="활동 영역 바로가기">
              {PRACTICES.map((item, idx) => (
                <button
                  key={item.num}
                  type="button"
                  role="tab"
                  aria-selected={activeSlide === idx}
                  className={`ed-hgallery-tab${activeSlide === idx ? ' is-active' : ''}`}
                  onClick={() => jumpToCard(idx)}
                >
                  {item.tab}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="ed-hgallery-viewport">
          <div className="ed-hgallery-rail" data-hrail="">
            {PRACTICES.map((item) => (
              <article className={`ed-monograph ${item.tone}`} key={item.num}>
                {item.anchorIds.map((aid) => (
                  <span key={aid} id={aid} className="sr-only" aria-hidden="true" />
                ))}
                <div className="ed-monograph__copy">
                  <div>
                    <div className="ed-monograph__num">{item.num}</div>
                    <h3 className="ed-monograph__title" style={{ whiteSpace: 'pre-line' }}>
                      {item.title}
                    </h3>
                    <p className="ed-monograph__desc">{item.desc}</p>
                  </div>

                  <div className="ed-monograph__foot">
                    <div className="ed-monograph__tags">
                      {item.tags.map((tag) => (
                        <span key={tag}>{tag}</span>
                      ))}
                    </div>
                    <button
                      type="button"
                      className="ed-monograph__cta"
                      onClick={() => handleInquire(item.topic)}
                    >
                      이 주제로 문의하기 →
                    </button>
                  </div>
                </div>

                <div className="ed-monograph__visual">
                  <img src={item.image} alt={item.title.replace('\n', ' ')} loading="lazy" />
                  <span className="ed-monograph__badge">{item.badge}</span>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className="ed-frame">
          <div className="ed-hgallery-foot">
            <span>SCROLL VERTICALLY TO GLIDE MONOGRAPH →</span>
            <div className="ed-hgallery-progress">
              <div className="ed-hgallery-progress__fill" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
