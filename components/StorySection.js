'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Heart } from 'lucide-react';
import { getStoryImages, getStoryPreview } from '@/lib/stories';
import { getStoryPath } from '@/lib/storyRoutes';

export default function StorySection({ stories = [], blogUrl, showAllLink = true, archive = false }) {
  const [likedIds, setLikedIds] = useState(() => new Set());
  const SectionTitle = archive ? 'h1' : 'h2';
  const CardTitle = archive ? 'h2' : 'h3';

  const toggleLike = (id) => {
    setLikedIds((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  if (stories.length === 0) return null;

  return (
    <section className="c-journal-section" id="notes" aria-labelledby="stories-title">
      <span id="notes-blog" className="sr-only" aria-hidden="true" />
      <span id="notes-ai" className="sr-only" aria-hidden="true" />
      <span id="notes-build" className="sr-only" aria-hidden="true" />
      <span id="notes-insight" className="sr-only" aria-hidden="true" />

      <div className="container">
        <header className="c-journal-head" data-reveal>
          <div>
            <span className="c-eyebrow">FIELD JOURNAL</span>
            <SectionTitle className="c-title" id="stories-title">
              만들고 배운 과정을<br />그대로 기록합니다
            </SectionTitle>
          </div>

          {showAllLink && (
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <Link className="c-pill-btn c-pill-btn--light c-pill-btn--small" href="/stories">
                전체 글 보기 <ArrowRight size={14} aria-hidden="true" />
              </Link>
              {blogUrl && (
                <a className="c-pill-btn c-pill-btn--small" href={blogUrl} target="_blank" rel="noreferrer">
                  네이버 블로그 <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              )}
            </div>
          )}
        </header>

        <div className="c-journal-grid" data-reveal>
          {stories.map((story) => {
            const liked = likedIds.has(story.id);
            const likeCount = (story.likes || 0) + (liked ? 1 : 0);
            const cover = getStoryImages(story)[0];

            return (
              <article className="c-story-card" key={story.id || story.slug}>
                {cover && (
                  <Link className="c-story-thumb" href={getStoryPath(story)} tabIndex={-1} aria-hidden="true">
                    <img src={cover.url} alt="" loading="lazy" />
                  </Link>
                )}

                <div className="c-story-meta">
                  <span>{story.tag || '현장 기록'}</span>
                  <span>{story.date}</span>
                </div>

                <Link href={getStoryPath(story)}>
                  <CardTitle className="c-story-title">{story.title}</CardTitle>
                  <p className="c-story-excerpt">{getStoryPreview(story, 98)}</p>
                </Link>

                <div className="c-story-foot">
                  <button
                    className={`c-like-btn${liked ? ' is-liked' : ''}`}
                    type="button"
                    aria-pressed={liked}
                    onClick={() => toggleLike(story.id)}
                  >
                    <Heart size={13} fill={liked ? 'currentColor' : 'none'} aria-hidden="true" /> {likeCount}
                  </button>
                  <Link href={getStoryPath(story)} style={{ fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    읽기 <ArrowRight size={13} aria-hidden="true" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
