import { NextResponse } from 'next/server';
import { getPortfolioData } from '@/lib/data';
import { DEFAULT_PROFILE } from '@/lib/defaults';
import { fetchRandomNaverBlogPosts } from '@/lib/naverBlog';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const { searchParams } = request.nextUrl;
  const rawCount = Number(searchParams.get('count') || 3);
  const count = Number.isFinite(rawCount) ? Math.min(Math.max(Math.trunc(rawCount), 1), 9) : 3;
  const excludeParam = searchParams.get('exclude') || '';
  const excludeIds = excludeParam
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean)
    .slice(0, 20);

  try {
    const data = (await getPortfolioData()) || {};
    const blogUrl = data.profile?.blog || DEFAULT_PROFILE.blog;

    const result = await fetchRandomNaverBlogPosts({
      blogUrl,
      count,
      excludeIds,
    });

    return NextResponse.json(
      {
        source: 'naver-rss',
        blogId: result.blogId,
        total: result.total,
        posts: result.posts,
      },
      {
        headers: {
          'Cache-Control': 'no-store, max-age=0',
        },
      },
    );
  } catch (error) {
    return NextResponse.json(
      {
        source: 'fallback',
        total: 0,
        posts: [],
        error: '현재 네이버 블로그 피드를 불러오지 못했습니다.',
      },
      {
        status: 200,
        headers: {
          'Cache-Control': 'no-store, max-age=0',
        },
      },
    );
  }
}
