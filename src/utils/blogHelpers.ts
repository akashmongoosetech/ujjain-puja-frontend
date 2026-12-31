import type { BlogSeoSettings, ManagedBlog, ResolvedBlogSeo } from '../types/blog';

const ALLOWED_TAGS = new Set([
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'p', 'br', 'hr',
  'strong', 'b', 'em', 'i', 'u', 's', 'mark', 'small', 'sub', 'sup', 'code', 'pre',
  'ul', 'ol', 'li',
  'blockquote',
  'a',
  'img',
  'table', 'thead', 'tbody', 'tfoot', 'tr', 'th', 'td', 'caption',
  'div', 'span', 'figure', 'figcaption',
]);

const VOID_TAGS = new Set(['br', 'hr', 'img']);

const DANGEROUS_CONTAINER_REGEX =
  /<\s*(script|style|iframe|object|embed|svg|math|form|input|button|textarea|select|option|meta|link|base|noscript|template)\b[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi;

const DANGEROUS_SINGLE_REGEX =
  /<\s*\/?\s*(script|style|iframe|object|embed|svg|math|form|input|button|textarea|select|option|meta|link|base|noscript|template)\b[^>]*\/?\s*>/gi;

const ALLOWED_ATTRS: Record<string, Set<string>> = {
  a: new Set(['href', 'title', 'target', 'rel']),
  img: new Set(['src', 'alt', 'title', 'width', 'height', 'loading']),
  th: new Set(['colspan', 'rowspan', 'scope']),
  td: new Set(['colspan', 'rowspan']),
  ol: new Set(['start']),
  table: new Set(['border']),
};

export function generateBlogSlug(value: string): string {
  return String(value ?? '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export function isValidBlogSlug(value: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(String(value ?? '').trim());
}

export function parseCommaSeparatedList(input: string | string[] | undefined): string[] {
  const rawItems = Array.isArray(input)
    ? input
    : typeof input === 'string'
      ? input.split(',')
      : [];

  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of rawItems) {
    const clean = String(item ?? '').trim().replace(/\s+/g, ' ');
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(clean);
  }
  return result;
}

export function isSafeHttpOrRelativeUrl(
  raw: string | undefined,
  options: { allowRelative?: boolean; allowMailto?: boolean } = {}
): boolean {
  const { allowRelative = true, allowMailto = false } = options;
  if (typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  if (!trimmed) return false;
  const compact = trimmed.replace(/[\u0000-\u0020]+/g, '');
  if (/^(javascript|vbscript|data|file|blob):/i.test(compact)) {
    return false;
  }
  if (allowRelative && trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return true;
  }
  if (allowMailto && /^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/i.test(trimmed)) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function escapeHtml(value: string): string {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function decodeBasicEntities(value: string): string {
  return String(value)
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>');
}

function parseSafeAttributes(tagName: string, rawAttrString: string): string {
  const allowed = ALLOWED_ATTRS[tagName];
  if (!allowed || !rawAttrString.trim()) {
    return tagName === 'img' ? ' loading="lazy"' : '';
  }

  const out: string[] = [];
  let hasTargetBlank = false;
  let hasLoading = false;

  const attrRegex = /([a-zA-Z0-9:-]+)\s*(?:=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  let match: RegExpExecArray | null;
  while ((match = attrRegex.exec(rawAttrString)) !== null) {
    const name = match[1].toLowerCase();
    if (name.startsWith('on') || name === 'style' || name === 'srcdoc') continue;
    if (!allowed.has(name)) continue;

    const rawVal = match[2] ?? match[3] ?? match[4] ?? '';
    const decoded = decodeBasicEntities(rawVal).trim();

    if (name === 'href') {
      if (!isSafeHttpOrRelativeUrl(decoded, { allowRelative: true, allowMailto: true })) continue;
      out.push(`href="${escapeHtml(decoded)}"`);
      continue;
    }

    if (name === 'src') {
      if (!isSafeHttpOrRelativeUrl(decoded, { allowRelative: true, allowMailto: false })) continue;
      out.push(`src="${escapeHtml(decoded)}"`);
      continue;
    }

    if (name === 'target') {
      if (decoded === '_blank') {
        hasTargetBlank = true;
        out.push('target="_blank"');
      }
      continue;
    }

    if (name === 'rel') continue;

    if (name === 'loading') {
      if (decoded === 'lazy' || decoded === 'eager') {
        hasLoading = true;
        out.push(`loading="${decoded}"`);
      }
      continue;
    }

    if (name === 'colspan' || name === 'rowspan' || name === 'start' || name === 'width' || name === 'height') {
      const n = Number(decoded);
      if (Number.isInteger(n) && n >= 0 && n <= 4000) {
        out.push(`${name}="${n}"`);
      }
      continue;
    }

    if (name === 'scope') {
      if (['col', 'row', 'colgroup', 'rowgroup'].includes(decoded.toLowerCase())) {
        out.push(`scope="${decoded.toLowerCase()}"`);
      }
      continue;
    }

    out.push(`${name}="${escapeHtml(decoded)}"`);
  }

  if (tagName === 'a' && hasTargetBlank) {
    out.push('rel="noopener noreferrer"');
  }
  if (tagName === 'img' && !hasLoading) {
    out.push('loading="lazy"');
  }

  return out.length > 0 ? ` ${out.join(' ')}` : '';
}

export function sanitizeRichHtml(rawHtml: string): string {
  if (typeof rawHtml !== 'string') return '';
  const stripped = rawHtml
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(DANGEROUS_CONTAINER_REGEX, '')
    .replace(DANGEROUS_SINGLE_REGEX, '');

  return stripped
    .replace(/<\s*(\/?)\s*([a-zA-Z0-9]+)\b([^>]*)>/g, (_full, slash: string, rawTag: string, attrs: string) => {
      const tag = String(rawTag).toLowerCase();
      if (!ALLOWED_TAGS.has(tag)) return '';
      if (slash) {
        return VOID_TAGS.has(tag) ? '' : `</${tag}>`;
      }
      const safeAttrs = parseSafeAttributes(tag, attrs);
      return VOID_TAGS.has(tag) ? `<${tag}${safeAttrs} />` : `<${tag}${safeAttrs}>`;
    })
    .trim();
}

export function resolveBlogSeo(
  blog: Pick<ManagedBlog, 'title' | 'slug' | 'excerpt' | 'featuredImage'> & {
    seo?: Partial<BlogSeoSettings>;
  },
  origin?: string
): ResolvedBlogSeo {
  const seo = blog.seo ?? {};
  const baseOrigin = (origin ?? (typeof window !== 'undefined' ? window.location.origin : '')).replace(/\/$/, '');
  const fallbackUrl = baseOrigin ? `${baseOrigin}/blog/${encodeURIComponent(blog.slug)}` : `/blog/${encodeURIComponent(blog.slug)}`;

  const metaTitle = (seo.metaTitle ?? '').trim() || (blog.title ?? '').trim();
  const metaDescription = (seo.metaDescription ?? '').trim() || (blog.excerpt ?? '').trim();
  const canonicalUrl = (seo.canonicalUrl ?? '').trim() || fallbackUrl;
  const ogTitle = (seo.ogTitle ?? '').trim() || metaTitle;
  const ogDescription = (seo.ogDescription ?? '').trim() || metaDescription;
  const ogImageUrl = (seo.ogImageUrl ?? '').trim() || (blog.featuredImage ?? '').trim();
  const twitterTitle = (seo.twitterTitle ?? '').trim() || metaTitle;
  const twitterDescription = (seo.twitterDescription ?? '').trim() || metaDescription;
  const twitterImageUrl = (seo.twitterImageUrl ?? '').trim() || ogImageUrl || (blog.featuredImage ?? '').trim();
  const keywords = parseCommaSeparatedList(seo.keywords);

  return {
    metaTitle,
    metaDescription,
    canonicalUrl,
    ogTitle,
    ogDescription,
    ogImageUrl,
    twitterTitle,
    twitterDescription,
    twitterImageUrl,
    keywords,
  };
}

export function formatBlogDate(iso: string | null | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function emptyBlogSeo(): BlogSeoSettings {
  return {
    metaTitle: '',
    metaDescription: '',
    canonicalUrl: '',
    ogTitle: '',
    ogDescription: '',
    ogImageUrl: '',
    twitterTitle: '',
    twitterDescription: '',
    twitterImageUrl: '',
    keywords: [],
  };
}

export function toAbsoluteImageUrl(url: string | undefined, origin?: string): string {
  const clean = (url ?? '').trim();
  if (!clean) return '';
  if (/^https?:\/\//i.test(clean)) return clean;
  if (clean.startsWith('/')) {
    const base = (origin ?? (typeof window !== 'undefined' ? window.location.origin : '')).replace(/\/$/, '');
    return base ? `${base}${clean}` : clean;
  }
  return clean;
}

export function formatBlogApiError(err: unknown, fallback: string): string {
  if (err instanceof Error) {
    if (/failed to fetch|networkerror|load failed/i.test(err.message)) {
      return 'Unable to reach the backend API server. Please ensure the Express server and MongoDB are running and try again.';
    }
    if (err.message.trim()) return err.message;
  }
  return fallback;
}
