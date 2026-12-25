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
      // Keep existing stories seamlessly on network failure
    } finally {
      setLoadingRandom(false);
    }
  }, []);

  useEffect(() => {
    if (!enableLiveRandom) return;
    loadRandomBlogPosts();
  }, [enableLiveRandom, loadRandomBlogPosts]);

  const handleShuffleClick = () => {
    if (enableLiveRandom) {
      const currentIds = displayStories.map((item) => item.id).filter(Boolean);
      loadRandomBlogPosts(currentIds);
    } else if (displayStories.length > 1) {
      setDisplayStories((prev) => [...prev.slice(1), prev[0]]);
    }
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

  const renderThumb = (story, imgClass) => {
    const cover = getStoryImages(story)[0];
    const isExternal = Boolean(story.external && story.link);
    const href = isExternal ? story.link : getStoryPath(story);

    const inner = cover ? (
      <img src={cover.url} alt="" loading="lazy" />
    ) : (
      <div className="ed-journal__thumb-fallback">
        <span>{story.tag || 'NAVER BLOG'}</span>
        <strong>{story.title}</strong>
      </div>
    );

    return isExternal ? (
      <a className={imgClass} href={href} target="_blank" rel="noopener noreferrer" tabIndex={-1} aria-hidden="true">
        {inner}
      </a>
    ) : (
      <Link className={imgClass} href={href} tabIndex={-1} aria-hidden="true">
        {inner}
      </Link>
    );
  };

  const renderFoot = (story) => {
    const liked = likedIds.has(story.id);
    const likeCount = (story.likes || 0) + (liked ? 1 : 0);
    const isExternal = Boolean(story.external && story.link);
    const href = isExternal ? story.link : getStoryPath(story);

    return (
      <div className="ed-journal__foot">
        <button
          className={`ed-like-pill${liked ? ' is-liked' : ''}`}
          type="button"
          aria-pressed={liked}
          onClick={() => toggleLike(story.id)}
        >
          <Heart size={12} fill={liked ? 'currentColor' : 'none'} aria-hidden="true" /> {likeCount}
        </button>
        {isExternal ? (
          <a href={href} target="_blank" rel="noopener noreferrer" style={{ fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
            블로그에서 읽기 <ArrowUpRight size={13} aria-hidden="true" />
          </a>
        ) : (
          <Link href={href} style={{ fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
            읽기 <ArrowRight size={13} aria-hidden="true" />
          </Link>
        )}
      </div>
    );
  };

  const [leadStory, ...sideStories] = displayStories;

  return (
    <section className="ed-journal" id="notes" data-theme-zone="paper" aria-labelledby="stories-title">
      <span id="notes-blog" className="sr-only" aria-hidden="true" />
      <span id="notes-ai" className="sr-only" aria-hidden="true" />
      <span id="notes-build" className="sr-only" aria-hidden="true" />
      <span id="notes-insight" className="sr-only" aria-hidden="true" />

      <div className="ed-frame">
        <header className="ed-journal__head">
          <div>
            <span className="ed-mono" style={{ color: 'var(--accent)', display: 'block', marginBottom: '8px' }}>
              {isLiveSource ? `07 / LIVE NAVER BLOG · RANDOM 3 OF ${liveCount}` : '07 / FIELD JOURNAL'}
            </span>
            <SectionTitle id="stories-title">
              기록소 <span className="serif-it">Notes &amp; Essays</span>
            </SectionTitle>
          </div>

          {showAllLink && (
            <div className="ed-journal__actions">
              {enableLiveRandom && (
                <button
                  type="button"
                  className="ed-outline-btn"
                  onClick={handleShuffleClick}
                  disabled={loadingRandom}
                >
                  <RefreshCw size={13} aria-hidden="true" className={loadingRandom ? 'ed-spin' : undefined} />
                  {loadingRandom ? '불러오는 중…' : '다른 블로그 글 섞어보기'}
                </button>
              )}
              <Link className="ed-outline-btn" href="/stories">
                전체 글 <ArrowRight size={13} aria-hidden="true" />
              </Link>
              {blogUrl && (
                <a className="ed-cta-pill" href={blogUrl} target="_blank" rel="noreferrer">
                  네이버 블로그 <ArrowUpRight size={13} aria-hidden="true" />
                </a>
              )}
            </div>
          )}
        </header>

        {!archive && leadStory ? (
          <div className="ed-journal__spread">
            {/* Lead Story (Left 62%) */}
            <article className="ed-journal__lead" key={leadStory.id || leadStory.slug}>
              {renderThumb(leadStory, 'ed-journal__lead-img')}
              <div className="ed-journal__meta">
                <span>LEAD STORY · {leadStory.tag || '현장 기록'}</span>
                <span>{leadStory.date}</span>
              </div>
              {leadStory.external && leadStory.link ? (
                <a href={leadStory.link} target="_blank" rel="noopener noreferrer">
                  <CardTitle>{leadStory.title}</CardTitle>
                  <p style={{ marginTop: '10px' }}>{getStoryPreview(leadStory, 130)}</p>
                </a>
              ) : (
                <Link href={getStoryPath(leadStory)}>
                  <CardTitle>{leadStory.title}</CardTitle>
                  <p style={{ marginTop: '10px' }}>{getStoryPreview(leadStory, 130)}</p>
                </Link>
              )}
              {renderFoot(leadStory)}
            </article>

            {/* Stacked Sub Stories (Right 38%) */}
            <div className="ed-journal__side">
              {sideStories.slice(0, 2).map((story) => {
                const isExternal = Boolean(story.external && story.link);
                const href = isExternal ? story.link : getStoryPath(story);
                return (
                  <article className="ed-journal__sub" key={story.id || story.slug}>
                    {renderThumb(story, 'ed-journal__sub-img')}
                    <div>
                      <div className="ed-journal__meta">
                        <span>{story.tag || '현장 기록'}</span>
                        <span>{story.date}</span>
                      </div>
                      {isExternal ? (
                        <a href={href} target="_blank" rel="noopener noreferrer">
                          <CardTitle>{story.title}</CardTitle>
                          <p>{getStoryPreview(story, 76)}</p>
                        </a>
                      ) : (
                        <Link href={href}>
                          <CardTitle>{story.title}</CardTitle>
                          <p>{getStoryPreview(story, 76)}</p>
                        </Link>
                      )}
                      {renderFoot(story)}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="ed-journal__archive-grid">
            {displayStories.map((story) => {
              const isExternal = Boolean(story.external && story.link);
              const href = isExternal ? story.link : getStoryPath(story);
              return (
                <article className="ed-journal__sub" style={{ borderBottom: '1px solid var(--line-dark)', paddingBottom: '24px' }} key={story.id || story.slug}>
                  {renderThumb(story, 'ed-journal__sub-img')}
                  <div>
                    <div className="ed-journal__meta">
                      <span>{story.tag || '현장 기록'}</span>
                      <span>{story.date}</span>
                    </div>
                    {isExternal ? (
                      <a href={href} target="_blank" rel="noopener noreferrer">
                        <CardTitle>{story.title}</CardTitle>
                        <p>{getStoryPreview(story, 96)}</p>
                      </a>
                    ) : (
                      <Link href={href}>
                        <CardTitle>{story.title}</CardTitle>
                        <p>{getStoryPreview(story, 96)}</p>
                      </Link>
                    )}
                    {renderFoot(story)}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
