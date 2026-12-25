'use client';

import { useEffect, useRef, useState } from 'react';

const FINISHES = [
  {
    id: 'terracotta',
    label: 'Terracotta Silk',
    colors: ['#1E1715', '#C85532', '#E89B7C', '#2B1F1B'],
    foil: '#F5C4AF',
    backBg: 'linear-gradient(145deg, #221917 0%, #14100F 55%, #1E1614 100%)',
  },
  {
    id: 'prism',
    label: 'Toss Prism',
    colors: ['#1D4ED8', '#3182F6', '#7C5CFF', '#00D2D3'],
    foil: '#C7E8FF',
    backBg: 'linear-gradient(145deg, #131B2E 0%, #0D111C 55%, #16182B 100%)',
  },
  {
    id: 'obsidian',
    label: 'Obsidian Foil',
    colors: ['#141413', '#2B2925', '#464139', '#111110'],
    foil: '#E6D3B3',
    backBg: 'linear-gradient(145deg, #1F1E1B 0%, #111110 55%, #1C1A17 100%)',
  },
];

export default function TossPassbookObject({
  name = '박주임',
  role = '사회복지사 · 스마트워크 빌더',
  location = '원주 · 서울',
  projectCount = 32,
}) {
  const [finishIdx, setFinishIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const stageRef = useRef(null);
  const tiltRef = useRef(null);
  const canvasRef = useRef(null);
  const finishRef = useRef(FINISHES[0]);
  const springRef = useRef({
    rx: 6,
    ry: -10,
    vx: 0,
    vy: 0,
    tx: 6,
    ty: -10,
    gx: 28,
    gy: 22,
    tgx: 28,
    tgy: 22,
  });

  useEffect(() => {
    finishRef.current = FINISHES[finishIdx] || FINISHES[0];
  }, [finishIdx]);

  // 60fps spring-physics 3D tilt + flowing shader gradient canvas
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let time = 0;

    const tick = () => {
      const s = springRef.current;
      const dt = 0.016;
      const stiffness = 150;
      const damping = 15;

      const ax = (s.tx - s.rx) * stiffness - s.vx * damping;
      const ay = (s.ty - s.ry) * stiffness - s.vy * damping;
      s.vx += ax * dt;
      s.vy += ay * dt;
      s.rx += s.vx * dt;
      s.ry += s.vy * dt;
      s.gx += (s.tgx - s.gx) * 0.14;
      s.gy += (s.tgy - s.gy) * 0.14;

      if (tiltRef.current) {
        tiltRef.current.style.setProperty('--pass-rx', `${s.rx.toFixed(2)}deg`);
        tiltRef.current.style.setProperty('--pass-ry', `${s.ry.toFixed(2)}deg`);
        tiltRef.current.style.setProperty('--pass-gx', `${s.gx.toFixed(1)}%`);
        tiltRef.current.style.setProperty('--pass-gy', `${s.gy.toFixed(1)}%`);
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const w = canvas.width;
          const h = canvas.height;
          if (!prefersReduced) time += 0.014;
          const pal = finishRef.current.colors;

          const grad = ctx.createLinearGradient(0, 0, w, h);
          grad.addColorStop(0, pal[0]);
          grad.addColorStop(0.38 + Math.sin(time) * 0.12, pal[1]);
          grad.addColorStop(0.72 + Math.cos(time * 0.85) * 0.1, pal[2]);
          grad.addColorStop(1, pal[3]);
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, w, h);

          const ox = w * (s.gx / 100) + Math.sin(time * 1.1) * 18;
          const oy = h * (s.gy / 100) + Math.cos(time * 0.9) * 14;
          const orb = ctx.createRadialGradient(ox, oy, 6, ox, oy, w * 0.62);
          orb.addColorStop(0, 'rgba(255, 255, 255, 0.34)');
          orb.addColorStop(0.45, 'rgba(255, 255, 255, 0.07)');
          orb.addColorStop(1, 'rgba(255, 255, 255, 0)');
          ctx.fillStyle = orb;
          ctx.fillRect(0, 0, w, h);
        }
      }

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const handlePointerMove = (e) => {
    if (e.pointerType === 'touch') return;
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(rect.width, 1);
    const ny = (e.clientY - rect.top) / Math.max(rect.height, 1);
    const s = springRef.current;
    s.ty = (nx - 0.5) * 26;
    s.tx = (0.5 - ny) * 20;
    s.tgx = nx * 100;
    s.tgy = ny * 100;
  };

  const handlePointerLeave = () => {
    const s = springRef.current;
    s.tx = 6;
    s.ty = -10;
    s.tgx = 28;
    s.tgy = 22;
  };

  const activeFinish = FINISHES[finishIdx];

  return (
    <div className="ed-pass-shell" data-reveal>
      <div
        className="ed-pass-stage"
        ref={stageRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      >
        {/* Outer Tilt Wrapper (60fps spring tilt decoupled from flip animation) */}
        <div className="ed-pass-tilt" ref={tiltRef}>
          <div
            className={`ed-pass-card${flipped ? ' is-flipped' : ''}`}
            role="button"
            tabIndex={0}
            aria-pressed={flipped}
            aria-label="일잘알랩 3D 패스북 오브제 — 클릭하여 앞뒷면 전환"
            onClick={() => setFlipped((f) => !f)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setFlipped((f) => !f);
              }
            }}
          >
            {/* Physical layered passbook page edges */}
            <span className="ed-pass-pages" aria-hidden="true" />

            {/* FRONT COVER */}
            <div className="ed-pass-face ed-pass-face--front" aria-hidden={flipped}>
              <canvas ref={canvasRef} className="ed-pass-canvas" width={360} height={230} aria-hidden="true" />
              <div className="ed-pass-grain" aria-hidden="true" />
              <div className="ed-pass-sheen" aria-hidden="true" />

              <div className="ed-pass-content">
                <div className="ed-pass-top">
                  <span className="ed-pass-brand">
                    <img src="/images/smartworklab-logo.png" alt="" />
                    <span>SMARTWORKLAB PASS</span>
                  </span>
                  <span className="ed-pass-year" style={{ color: activeFinish.foil }}>
                    ED. 2026
                  </span>
                </div>

                <div className="ed-pass-mid">
                  <span className="ed-pass-kicker">HUMAN-FIRST MAKER ID</span>
                  <strong className="ed-pass-name">{name}</strong>
                  <span className="ed-pass-role">{role}</span>
                </div>

                <div className="ed-pass-foot">
                  <span>{projectCount} LIVE TOOLS · {location}</span>
                  <span className="ed-pass-flip-hint">클릭해 뒷면 보기 ↻</span>
                </div>
              </div>
            </div>

            {/* BACK COVER — Safari-safe 3D backface + tactile foil layout */}
            <div
              className="ed-pass-face ed-pass-face--back"
              style={{ background: activeFinish.backBg }}
              aria-hidden={!flipped}
            >
              <div className="ed-pass-grain" aria-hidden="true" />
              <div className="ed-pass-sheen" aria-hidden="true" />
              <div className="ed-pass-magstripe" aria-hidden="true" />

              <div className="ed-pass-back-body">
                <div className="ed-pass-top">
                  <span className="ed-pass-back-title" style={{ color: activeFinish.foil }}>
                    MAKER SPEC
                  </span>
                  <span className="ed-pass-back-status">
                    <i className="ed-pass-status-dot" /> 2027 협업 가능
                  </span>
                </div>

                <dl className="ed-pass-specs">
                  <div>
                    <dt>FOCUS</dt>
                    <dd>사례관리 · AI 자동화 · 바이브코딩</dd>
                  </div>
                  <div>
                    <dt>PROOF</dt>
                    <dd>행정 -70% · 실무 웹앱 {projectCount}종</dd>
                  </div>
                  <div>
                    <dt>STUDIO</dt>
                    <dd>{location} · 오프라인/온라인 출강</dd>
                  </div>
                </dl>

                <div className="ed-pass-foot">
                  <span style={{ color: activeFinish.foil }}>SMARTWORKLAB.KR</span>
                  <span className="ed-pass-flip-hint">앞면 보기 ↻</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Toss-style tactile material finish switcher */}
      <div className="ed-pass-controls" role="group" aria-label="오브제 질감 선택">
        <span className="ed-mono" style={{ opacity: 0.48 }}>SHADER FINISH</span>
        <div className="ed-pass-swatches">
          {FINISHES.map((fin, idx) => (
            <button
              key={fin.id}
              type="button"
              className={`ed-pass-swatch${finishIdx === idx ? ' is-active' : ''}`}
              aria-pressed={finishIdx === idx}
              onClick={() => setFinishIdx(idx)}
            >
              <span
                className="ed-pass-swatch__dot"
                style={{ background: `linear-gradient(135deg, ${fin.colors[1]}, ${fin.colors[2]})` }}
              />
              <span>{fin.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
