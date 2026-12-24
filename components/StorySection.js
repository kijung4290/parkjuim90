'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Heart, RefreshCw } from 'lucide-react';
import { getStoryImages, getStoryPreview } from '@/lib/stories';
import { getStoryPath } from '@/lib/storyRoutes';

export default function StorySection({
  stories = [],
  blogUrl,
  showAllLink = true,
  archive = false,
  enableLiveRandom = false,
}) {
  const [displayStories, setDisplayStories] = useState(stories);
  const [liveCount, setLiveCount] = useState(0);
  const [isLiveSource, setIsLiveSource] = useState(false);
  const [loadingRandom, setLoadingRandom] = useState(false);
  const [likedIds, setLikedIds] = useState(() => new Set());
  const SectionTitle = archive ? 'h1' : 'h2';
  const CardTitle = archive ? 'h2' : 'h3';

  const loadRandomBlogPosts = useCallback(async (excludeIds = []) => {
    setLoadingRandom(true);
    try {
      const params = new URLSearchParams({ count: '3' });
      if (excludeIds.length > 0) params.set('exclude', excludeIds.join(','));
      const res = await fetch(`/api/blog-posts?${params.toString()}`, { cache: 'no-store' });
      if (!res.ok) return;
      const json = await res.json();
      if (Array.isArray(json.posts) && json.posts.length > 0) {
        setDisplayStories(json.posts);
        setLiveCount(json.total || json.posts.length);
        setIsLiveSource(true);
      }
    } catch {
      // Keep initial stories seamlessly on network failure
    } finally {
      setLoadingRandom(false);
    }
  }, []);

  useEffect(() => {
    if (!enableLiveRandom) return;
    loadRandomBlogPosts();
  }, [enableLiveRandom, loadRandomBlogPosts]);

  const handleShuffleClick = () => {
    const currentIds = displayStories.map((item) => item.id).filter(Boolean);
    loadRandomBlogPosts(currentIds);
  };

  const toggleLike = (id) => {
    setLikedIds((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  if (displayStories.length === 0) return null;

  return (
    <section className="c-journal-section" id="notes" aria-labelledby="stories-title">
      <span id="notes-blog" className="sr-only" aria-hidden="true" />
      <span id="notes-ai" className="sr-only" aria-hidden="true" />
      <span id="notes-build" className="sr-only" aria-hidden="true" />
      <span id="notes-insight" className="sr-only" aria-hidden="true" />

      <div className="container">
        <header className="c-journal-head" data-reveal>
          <div>
            <span className="c-eyebrow">
              {isLiveSource
                ? `LIVE NAVER BLOG · RANDOM 3 OF ${liveCount}`
                : 'FIELD JOURNAL'}
            </span>
            <SectionTitle className="c-title" id="stories-title">
              만들고 배운 과정을<br />그대로 기록합니다
            </SectionTitle>
          </div>

          {showAllLink && (
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              {enableLiveRandom && (
                <button
                  type="button"
                  className="c-pill-btn c-pill-btn--light c-pill-btn--small"
                  onClick={handleShuffleClick}
                  disabled={loadingRandom}
                >
                  <RefreshCw
                    size={13}
                    aria-hidden="true"
                    className={loadingRandom ? 'c-spin' : undefined}
                  />
                  {loadingRandom ? '불러오는 중…' : '다른 글 랜덤 보기'}
                </button>
              )}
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
          {displayStories.map((story) => {
            const liked = likedIds.has(story.id);
            const likeCount = (story.likes || 0) + (liked ? 1 : 0);
            const cover = getStoryImages(story)[0];
            const isExternal = Boolean(story.external && story.link);
            const href = isExternal ? story.link : getStoryPath(story);

            const thumbContent = cover ? (
              <img src={cover.url} alt="" loading="lazy" />
            ) : (
              <div className="c-story-thumb__fallback">
                <span>{story.tag || 'NAVER BLOG'}</span>
                <strong>{story.title}</strong>
              </div>
            );

            return (
              <article className="c-story-card" key={story.id || story.slug}>
                {isExternal ? (
                  <a
                    className="c-story-thumb"
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={-1}
                    aria-hidden="true"
                  >
                    {thumbContent}
                  </a>
                ) : (
                  <Link className="c-story-thumb" href={href} tabIndex={-1} aria-hidden="true">
                    {thumbContent}
                  </Link>
                )}

                <div className="c-story-meta">
                  <span>{story.tag || '현장 기록'}</span>
                  <span>{story.date}</span>
                </div>

                {isExternal ? (
                  <a href={href} target="_blank" rel="noopener noreferrer">
                    <CardTitle className="c-story-title">{story.title}</CardTitle>
                    <p className="c-story-excerpt">{getStoryPreview(story, 98)}</p>
                  </a>
                ) : (
                  <Link href={href}>
                    <CardTitle className="c-story-title">{story.title}</CardTitle>
                    <p className="c-story-excerpt">{getStoryPreview(story, 98)}</p>
                  </Link>
                )}

                <div className="c-story-foot">
                  <button
                    className={`c-like-btn${liked ? ' is-liked' : ''}`}
                    type="button"
                    aria-pressed={liked}
                    onClick={() => toggleLike(story.id)}
                  >
                    <Heart size={13} fill={liked ? 'currentColor' : 'none'} aria-hidden="true" /> {likeCount}
                  </button>
                  {isExternal ? (
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                    >
                      블로그에서 읽기 <ArrowUpRight size={13} aria-hidden="true" />
                    </a>
                  ) : (
                    <Link href={href} style={{ fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      읽기 <ArrowRight size={13} aria-hidden="true" />
                    </Link>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
