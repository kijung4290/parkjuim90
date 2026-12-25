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
    <section
      className="ed-contact"
      id="contact"
      data-theme-zone="ink"
      data-rail-theme="dark"
      aria-labelledby="contact-title"
    >
      <div className="ed-frame">
        <div className="ed-contact__grid">
          <div>
            <span className="ed-mono" style={{ color: 'var(--accent-soft)' }}>
              08 / INQUIRY &amp; COLLABORATION
            </span>
            <h2 className="ed-contact__title" id="contact-title">
              함께 만들 변화가 있다면
              <span className="serif-it">Let&apos;s talk.</span>
            </h2>
            <p style={{ fontSize: '15px', color: 'rgba(247,245,240,0.7)', maxWidth: '430px', lineHeight: 1.74 }}>
              사회복지기관 스마트워크 특강, 바이브코딩 워크숍, 맞춤 실무 도구 제작 협업을 언제든 편하게 문의해주세요.
            </p>

            <div className="ed-topic-chips" role="group" aria-label="관심 주제 선택">
              {TOPIC_OPTIONS.map((topic) => {
                const active = selectedTopics.includes(topic);
                return (
                  <button
                    key={topic}
                    type="button"
                    className={`ed-topic-chip${active ? ' is-active' : ''}`}
                    aria-pressed={active}
                    onClick={() => toggleInquiryTopic(topic)}
                  >
                    {topic}
                  </button>
                );
              })}
            </div>

            <div className="ed-contact__direct">
              {email && (
                <div className="ed-contact__email-row">
                  <a className="ed-contact__email" href={`mailto:${email}`}>{email}</a>
                  <button type="button" className="ed-copy-btn" onClick={copyEmail}>
                    {copied ? <Check size={12} aria-hidden="true" /> : <Copy size={12} aria-hidden="true" />}
                    {copied ? '복사됨' : '복사'}
                  </button>
                </div>
              )}
              <span>{profile?.location || '강원특별자치도 원주시'} · 전국 출강 및 온라인 협업 · 평일 24시간 내 회신</span>
              {profile?.blog && (
                <span>
                  공식 블로그:{' '}
                  <a href={profile.blog} target="_blank" rel="noreferrer" style={{ textDecoration: 'underline', color: '#F7F5F0' }}>
                    blog.naver.com/parkjuim90 ↗
                  </a>
                </span>
              )}
            </div>
          </div>

          <form className="ed-line-form" onSubmit={openEmailDraft}>
            <div className="ed-line-row">
              <div className="ed-line-field">
                <label htmlFor="ed-contact-name">NAME</label>
                <input
                  id="ed-contact-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="홍길동"
                  required
                />
              </div>
              <div className="ed-line-field">
                <label htmlFor="ed-contact-org">ORGANIZATION</label>
                <input
                  id="ed-contact-org"
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  placeholder="○○종합사회복지관"
                />
              </div>
            </div>

            <div className="ed-line-field">
              <label htmlFor="ed-contact-email">REPLY EMAIL</label>
              <input
                id="ed-contact-email"
                type="email"
                value={replyEmail}
                onChange={(e) => setReplyEmail(e.target.value)}
                placeholder="name@organization.or.kr"
                required
              />
            </div>

            <div className="ed-line-field">
              <label htmlFor="ed-contact-msg">PROJECT OR LECTURE BRIEF</label>
              <textarea
                id="ed-contact-msg"
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="희망 일정, 대상 인원, 고민 중인 업무나 만들고 싶은 도구를 편하게 적어주세요."
                required
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '14px', flexWrap: 'wrap' }}>
              <button className="ed-btn ed-btn--solid" type="submit" disabled={!email}>
                이메일 초안 열기 <ArrowRight size={15} aria-hidden="true" />
              </button>
              <span className="ed-form-note" aria-live="polite">
                {mailOpened
                  ? '메일 앱이 열렸습니다. 내용을 확인한 뒤 전송해 주세요.'
                  : '작성한 내용으로 기본 메일 앱의 초안이 바로 열립니다.'}
              </span>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
