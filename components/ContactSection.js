'use client';

import { useEffect, useState } from 'react';
import { ArrowRight, Check, Copy } from 'lucide-react';
import { SERVICES } from '@/lib/seo';
import {
  getSelectedTopics,
  subscribeInquiryTopics,
  toggleInquiryTopic,
} from '@/lib/inquiryTopics';

const TOPIC_OPTIONS = [
  ...SERVICES.map((s) => s.shortLabel),
  '도구 도입·협업',
  '기타 문의',
];

export default function ContactSection({ profile }) {
  const [selectedTopics, setSelectedTopics] = useState(() => getSelectedTopics());
  const [copied, setCopied] = useState(false);
  const [name, setName] = useState('');
  const [organization, setOrganization] = useState('');
  const [replyEmail, setReplyEmail] = useState('');
  const [message, setMessage] = useState('');
  const [mailOpened, setMailOpened] = useState(false);

  const email = profile?.email;

  useEffect(() => {
    setSelectedTopics(getSelectedTopics());
    return subscribeInquiryTopics(setSelectedTopics);
  }, []);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };

  const openEmailDraft = (event) => {
    event.preventDefault();
    if (!email) return;

    const topicText = selectedTopics.length > 0 ? selectedTopics.join(', ') : '프로젝트 · 강의 문의';
    const subject = `[일잘알랩 문의] ${topicText} — ${organization || name}`;
    const body = [
      '안녕하세요, 박주임님.',
      '',
      `문의 주제: ${topicText}`,
      `이름: ${name}`,
      `소속·기관: ${organization || '미입력'}`,
      `회신 이메일: ${replyEmail}`,
      '',
      '내용:',
      message,
    ].join('\n');

    setMailOpened(true);
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <section className="c-contact-section" id="contact" aria-labelledby="contact-title">
      <div className="container">
        <div className="c-contact-grid" data-reveal>
          <div className="c-contact-left">
            <span className="c-eyebrow">CONTACT · LET&apos;S WORK TOGETHER</span>
            <h2 className="c-title" id="contact-title">
              함께 이야기 나누고 싶은<br />일이 있다면 편하게 연락주세요
            </h2>
            <p className="c-sub">
              강의·워크숍 섭외, 업무 흐름 진단, 기관 맞춤 웹앱 제작까지 편하게 메시지를 남겨주시면 빠르게 답변드립니다.
            </p>

            <div className="c-contact-direct">
              {email && (
                <div className="c-contact-email-row">
                  <a className="c-contact-email" href={`mailto:${email}`}>{email}</a>
                  <button type="button" className="c-copy-btn" onClick={copyEmail}>
                    {copied ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
                    {copied ? '복사됨' : '복사'}
                  </button>
                </div>
              )}
              <p className="c-contact-meta">
                {profile?.location || '강원특별자치도 원주시'} · 전국 출강 및 온라인 협업 · 평일 24시간 내 회신
              </p>
              {profile?.blog && (
                <p className="c-contact-meta">
                  공식 블로그:{' '}
                  <a href={profile.blog} target="_blank" rel="noreferrer" style={{ textDecoration: 'underline', color: '#ffffff' }}>
                    blog.naver.com/parkjuim90 ↗
                  </a>
                </p>
              )}
            </div>
          </div>

          <form className="c-form-card" onSubmit={openEmailDraft}>
            <span className="c-form-label">관심 주제를 선택해 주세요 (복수 선택 가능)</span>
            <div className="c-topic-chips" role="group" aria-label="관심 주제 선택">
              {TOPIC_OPTIONS.map((topic) => {
                const active = selectedTopics.includes(topic);
                return (
                  <button
                    key={topic}
                    type="button"
                    className={`c-topic-chip${active ? ' is-active' : ''}`}
                    aria-pressed={active}
                    onClick={() => toggleInquiryTopic(topic)}
                  >
                    {topic}
                  </button>
                );
              })}
            </div>

            <div className="c-form-fields">
              <label className="c-field">
                <span>이름</span>
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="홍길동" required />
              </label>
              <label className="c-field">
                <span>소속 · 기관</span>
                <input value={organization} onChange={(e) => setOrganization(e.target.value)} placeholder="○○종합사회복지관" />
              </label>
              <label className="c-field c-field--full">
                <span>회신받을 이메일</span>
                <input type="email" value={replyEmail} onChange={(e) => setReplyEmail(e.target.value)} placeholder="name@example.com" required />
              </label>
              <label className="c-field c-field--full">
                <span>문의 내용</span>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="희망 일정, 대상 인원, 고민 중인 업무나 만들고 싶은 도구를 편하게 적어주세요."
                  required
                />
              </label>
            </div>

            <button className="c-pill-btn c-form-submit" type="submit" disabled={!email}>
              이메일 초안 열기 <ArrowRight size={15} aria-hidden="true" />
            </button>
            <p className="c-form-note" aria-live="polite">
              {mailOpened
                ? '메일 앱이 열렸습니다. 내용을 확인한 뒤 전송해 주세요.'
                : '작성한 내용으로 기본 메일 앱의 초안이 바로 열립니다.'}
            </p>
          </form>
        </div>
      </div>
    </section>
  );
}
