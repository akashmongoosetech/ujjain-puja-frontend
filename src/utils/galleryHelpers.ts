import type { GalleryVideoProvider } from '../types/gallery';

const PRIVATE_HOST_PATTERNS = [
  /^localhost$/i,
  /^127\./,
  /^0\.0\.0\.0$/,
  /^::1$/,
  /^\[?::1\]?$/,
  /^10\./,
  /^192\.168\./,
  /^169\.254\./,
  /^172\.(1[6-9]|2\d|3[01])\./,
  /\.local$/i,
  /\.internal$/i,
];

function isPrivateOrLocalHostname(hostname: string): boolean {
  const host = hostname.trim().toLowerCase();
  if (!host) return true;
  return PRIVATE_HOST_PATTERNS.some((rx) => rx.test(host));
}

export function generateGallerySlug(value: string): string {
  return String(value ?? '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export function isValidGallerySlug(value: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(String(value ?? '').trim());
}

export function validateExternalHttpUrl(rawUrl: string): {
  valid: boolean;
  url?: string;
  parsed?: URL;
  reason?: string;
} {
  const trimmed = String(rawUrl ?? '').trim();
  if (!trimmed) return { valid: false, reason: 'URL is required.' };

  const compact = trimmed.replace(/[\u0000-\u0020]+/g, '');
  if (/^(javascript|vbscript|data|file|blob|ftp):/i.test(compact)) {
    return { valid: false, reason: 'Only http:// and https:// URLs are allowed.' };
  }
  if (trimmed.startsWith('//')) {
    return { valid: false, reason: 'Protocol-relative URLs are not allowed.' };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { valid: false, reason: 'Enter a complete URL starting with https:// or http://.' };
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return { valid: false, reason: 'Only http:// and https:// URLs are permitted.' };
  }
  if (isPrivateOrLocalHostname(parsed.hostname)) {
    return { valid: false, reason: 'Local or private network URLs are not allowed.' };
  }

  return { valid: true, url: parsed.toString(), parsed };
}

export interface ParsedVideoResult {
  supported: boolean;
  provider: GalleryVideoProvider;
  embedUrl: string;
  autoThumbnailUrl: string;
  normalizedUrl?: string;
  reason?: string;
}

export function parseVideoUrl(rawUrl: string): ParsedVideoResult {
  const check = validateExternalHttpUrl(rawUrl);
  if (!check.valid || !check.parsed || !check.url) {
    return {
      supported: false,
      provider: null,
      embedUrl: '',
      autoThumbnailUrl: '',
      reason: check.reason || 'Invalid video URL.',
    };
  }

  const { parsed, url } = check;
  const host = parsed.hostname.replace(/^www\./i, '').toLowerCase();
  const pathname = parsed.pathname;

  if (
    host === 'youtube.com' ||
    host === 'm.youtube.com' ||
    host === 'youtube-nocookie.com' ||
    host === 'youtu.be'
  ) {
    let videoId = '';
    if (host === 'youtu.be') {
      videoId = pathname.split('/').filter(Boolean)[0] || '';
    } else if (pathname.startsWith('/watch')) {
      videoId = parsed.searchParams.get('v') || '';
    } else {
      const m = pathname.match(/^\/(?:embed|shorts|live)\/([a-zA-Z0-9_-]{11})/);
      if (m) videoId = m[1];
    }

    if (/^[a-zA-Z0-9_-]{11}$/.test(videoId)) {
      return {
        supported: true,
        provider: 'YOUTUBE',
        normalizedUrl: url,
        embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}?rel=0&modestbranding=1`,
        autoThumbnailUrl: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
      };
    }

    return {
      supported: false,
      provider: 'YOUTUBE',
      embedUrl: '',
      autoThumbnailUrl: '',
      reason: 'Could not extract a valid 11-character YouTube video ID from this URL.',
    };
  }

  if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    const m = pathname.match(/\/(?:video\/)?(\d{6,12})(?:\/|$)/);
    if (m) {
      return {
        supported: true,
        provider: 'VIMEO',
        normalizedUrl: url,
        embedUrl: `https://player.vimeo.com/video/${m[1]}`,
        autoThumbnailUrl: '',
      };
    }
    return {
      supported: false,
      provider: 'VIMEO',
      embedUrl: '',
      autoThumbnailUrl: '',
      reason: 'Could not extract a valid Vimeo video ID from this URL.',
    };
  }

  if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(pathname + parsed.search)) {
    return {
      supported: true,
      provider: 'DIRECT',
      normalizedUrl: url,
      embedUrl: url,
      autoThumbnailUrl: '',
    };
  }

  return {
    supported: false,
    provider: null,
    embedUrl: '',
    autoThumbnailUrl: '',
    reason: 'Unsupported video URL. Use a YouTube, YouTube Shorts, Vimeo, or direct .mp4 / .webm / .ogg URL.',
  };
}

export function validateImageUrl(rawUrl: string): { valid: boolean; url: string; reason?: string } {
  const check = validateExternalHttpUrl(rawUrl);
  if (!check.valid || !check.parsed || !check.url) {
    return { valid: false, url: '', reason: check.reason || 'Invalid image URL.' };
  }
  const host = check.parsed.hostname.replace(/^www\./i, '').toLowerCase();
  const pathLower = check.parsed.pathname.toLowerCase();
  if (
    host === 'youtube.com' ||
    host === 'm.youtube.com' ||
    host === 'youtu.be' ||
    host === 'vimeo.com' ||
    host === 'player.vimeo.com' ||
    /\.(mp4|webm|ogg|mov|avi)$/i.test(pathLower)
  ) {
    return {
      valid: false,
      url: '',
      reason: 'This looks like a video link. Switch Media Type to Video or paste an image URL.',
    };
  }
  return { valid: true, url: check.url };
}

export function isTrustedEmbedUrl(embedUrl: string | undefined): boolean {
  if (!embedUrl) return false;
  try {
    const parsed = new URL(embedUrl);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    return host === 'www.youtube-nocookie.com' || host === 'player.vimeo.com';
  } catch {
    return false;
  }
}

export function formatGalleryDate(iso: string | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatGalleryApiError(err: unknown, fallback: string): string {
  if (err instanceof Error) {
    if (/failed to fetch|networkerror|load failed/i.test(err.message)) {
      return 'Unable to reach the backend API server. Please ensure the Express server and MongoDB are running and try again.';
    }
    if (err.message.trim()) return err.message;
  }
  return fallback;
}
