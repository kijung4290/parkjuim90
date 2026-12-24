const NAVER_BLOG_RSS_HOST = 'https://rss.blog.naver.com';
const NAVER_MOBILE_BLOG_HOST = 'https://m.blog.naver.com';
const DEFAULT_BLOG_ID = 'parkjuim90';

const ALLOWED_NAVER_IMAGE_HOSTS = new Set([
  'blogthumb.pstatic.net',
  'postfiles.pstatic.net',
  'mblogthumb-phinf.pstatic.net',
  'blogpfthumb.phinf.naver.net',
  'blogfiles.pstatic.net',
]);

/**
 * Extracts Naver blog ID from URLs like:
 * - https://blog.naver.com/parkjuim90
 * - https://m.blog.naver.com/parkjuim90/223123456789
 */
export function extractNaverBlogId(blogUrl = '') {
  try {
    const parsed = new URL(blogUrl);
    if (!parsed.hostname.endsWith('blog.naver.com')) return DEFAULT_BLOG_ID;
    const segments = parsed.pathname.split('/').filter(Boolean);
    const id = segments[0] || parsed.searchParams.get('blogId') || DEFAULT_BLOG_ID;
    return /^[a-zA-Z0-9_-]+$/.test(id) ? id : DEFAULT_BLOG_ID;
  } catch {
    return DEFAULT_BLOG_ID;
  }
}

export function decodeHtmlEntities(input = '') {
  return String(input)
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&#(\d+);/g, (_, code) => {
      const n = Number(code);
      return Number.isFinite(n) ? String.fromCodePoint(n) : '';
    })
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => {
      const n = parseInt(hex, 16);
      return Number.isFinite(n) ? String.fromCodePoint(n) : '';
    })
    .replace(/&amp;/g, '&');
}

export function stripHtml(html = '') {
  return decodeHtmlEntities(html)
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function getTagContent(xmlBlock, tagName) {
  const regex = new RegExp(`<${tagName}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tagName}>`, 'i');
  const match = xmlBlock.match(regex);
  return match ? match[1].trim() : '';
}

function formatPubDate(pubDate) {
  const parsed = new Date(pubDate);
  if (Number.isNaN(parsed.getTime())) return '';
  const year = parsed.getFullYear();
  const month = String(parsed.getMonth() + 1).padStart(2, '0');
  const day = String(parsed.getDate()).padStart(2, '0');
  return `${year}.${month}.${day}`;
}

function extractFirstNaverImage(html = '') {
  const decoded = decodeHtmlEntities(html);
  const matches = decoded.match(/https?:\/\/[^\s"'<>]+/gi) || [];
  for (const rawUrl of matches) {
    try {
      const normalized = rawUrl.replace(/^http:\/\//i, 'https://');
      const parsed = new URL(normalized);
      if (ALLOWED_NAVER_IMAGE_HOSTS.has(parsed.hostname)) {
        return normalized;
      }
    } catch {
      // Ignore malformed URLs
    }
  }
  return '';
}

function extractLogNo(link = '') {
  const match = String(link).match(/\/(\d{8,})(?:\?|$|#)/);
  if (match) return match[1];
  try {
    const parsed = new URL(link);
    return parsed.searchParams.get('logNo') || '';
  } catch {
    return '';
  }
}

export function toProxiedImageUrl(imageUrl = '') {
  if (!imageUrl) return '';
  try {
    const normalized = imageUrl.replace(/^http:\/\//i, 'https://');
    const parsed = new URL(normalized);
    if (!ALLOWED_NAVER_IMAGE_HOSTS.has(parsed.hostname)) return '';
    // RSS의 s3 이미지는 약 365px이라 넓은 카드에서 흐려지므로 고해상도(w2)로 보정합니다.
    if (parsed.hostname === 'blogthumb.pstatic.net') {
      parsed.searchParams.set('type', 'w2');
    }
    return `/api/blog-image?url=${encodeURIComponent(parsed.toString())}`;
  } catch {
    return '';
  }
}

/**
 * Parses a Naver Blog RSS XML feed into normalized story card items.
 */
export function parseNaverRssXml(xml = '') {
  if (!xml || typeof xml !== 'string') return [];

  const itemMatches = xml.match(/<item\b[\s\S]*?<\/item>/gi) || [];
  const posts = [];

  for (const block of itemMatches) {
    const rawTitle = getTagContent(block, 'title');
    const rawLink = decodeHtmlEntities(getTagContent(block, 'link')).trim();
    const rawDescription = getTagContent(block, 'description');
    const rawCategory = getTagContent(block, 'category');
    const rawPubDate = getTagContent(block, 'pubDate');
    const rawGuid = decodeHtmlEntities(getTagContent(block, 'guid')).trim();

    const title = stripHtml(rawTitle);
    const link = (rawLink || rawGuid).replace(/^http:\/\//i, 'https://');
    if (!title || !link) continue;

    const summary = stripHtml(rawDescription).slice(0, 180);
    const rawImage = extractFirstNaverImage(rawDescription);
    const logNo = extractLogNo(link) || String(posts.length + 1);

    posts.push({
      id: `naver-${logNo}`,
      logNo,
      title,
      summary,
      content: summary,
      tag: stripHtml(rawCategory) || '네이버 블로그',
      date: formatPubDate(rawPubDate),
      link,
      image: toProxiedImageUrl(rawImage),
      rawImage,
      external: true,
    });
  }

  return posts;
}

/** Fisher-Yates unbiased shuffle returning `count` random items. */
export function pickRandomPosts(posts = [], count = 3, excludeIds = []) {
  const excludeSet = new Set(excludeIds);
  const filtered = posts.filter((post) => !excludeSet.has(post.id));
  const pool = filtered.length >= count ? [...filtered] : [...posts];

  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  return pool.slice(0, Math.max(1, count));
}

async function fetchPostOgImage(blogId, logNo) {
  if (!blogId || !logNo) return '';
  try {
    const response = await fetch(`${NAVER_MOBILE_BLOG_HOST}/${blogId}/${logNo}`, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; Parkjuim90Portfolio/1.0)',
        Accept: 'text/html',
      },
      next: { revalidate: 86400 },
    });
    if (!response.ok) return '';
    const html = await response.text();
    const ogMatch =
      html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i) ||
      html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i);
    if (!ogMatch?.[1]) return '';
    return toProxiedImageUrl(decodeHtmlEntities(ogMatch[1]));
  } catch {
    return '';
  }
}

/**
 * Fetches live posts from the Naver Blog RSS feed, selects random entries,
 * and resolves missing cover images via mobile post `og:image`.
 */
export async function fetchRandomNaverBlogPosts({
  blogUrl,
  count = 3,
  excludeIds = [],
} = {}) {
  const blogId = extractNaverBlogId(blogUrl);
  const rssUrl = `${NAVER_BLOG_RSS_HOST}/${blogId}.xml`;

  const response = await fetch(rssUrl, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (compatible; Parkjuim90Portfolio/1.0)',
      Accept: 'application/rss+xml, application/xml, text/xml',
    },
    next: { revalidate: 900 },
  });

  if (!response.ok) {
    throw new Error(`Naver RSS fetch failed (${response.status})`);
  }

  const xml = await response.text();
  const allPosts = parseNaverRssXml(xml);
  if (allPosts.length === 0) return { blogId, total: 0, posts: [] };

  const picked = pickRandomPosts(allPosts, count, excludeIds);

  // Hydrate cover thumbnails via og:image only for picked posts that lack an RSS image
  const hydrated = await Promise.all(
    picked.map(async (post) => {
      if (post.image) return post;
      const ogThumb = await fetchPostOgImage(blogId, post.logNo);
      return {
        ...post,
        image: ogThumb,
      };
    }),
  );

  return {
    blogId,
    total: allPosts.length,
    posts: hydrated.map(({ rawImage, ...rest }) => rest),
  };
}
