interface ApiErrorLike {
  status?: number;
  code?: string;
  message?: string;
}

function asApiErrorLike(err: unknown): ApiErrorLike | null {
  if (!err || typeof err !== 'object') return null;
  const candidate = err as Record<string, unknown>;
  if (typeof candidate.status === 'number' || typeof candidate.code === 'string') {
    return {
      status: typeof candidate.status === 'number' ? candidate.status : undefined,
      code: typeof candidate.code === 'string' ? candidate.code : undefined,
      message: typeof candidate.message === 'string' ? candidate.message : undefined,
    };
  }
  return null;
}

export const NEWSLETTER_MESSAGES = {
  SUBSCRIBED:
    'Thank you for subscribing! You have been successfully added to our newsletter.',
  DUPLICATE: 'This email address already exists in our subscriber list.',
  INVALID_EMAIL: 'Please enter a valid email address.',
  EMPTY_EMAIL: 'Please enter your email address.',
  GENERIC_ERROR: 'Something went wrong. Please try again later.',
  UNSUBSCRIBED: 'You have been unsubscribed from our newsletter.',
  INVALID_TOKEN: 'This unsubscribe link is invalid or has already been used.',
} as const;

const EMAIL_PATTERN =
  /^[a-z0-9](?:[a-z0-9._%+-]{0,62}[a-z0-9])?@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/i;

export function normalizeNewsletterEmail(value: string): string {
  return String(value ?? '').trim().toLowerCase();
}

export function validateNewsletterEmailInput(value: string): {
  valid: boolean;
  normalized: string;
  error?: string;
} {
  const normalized = normalizeNewsletterEmail(value);
  if (!normalized) {
    return { valid: false, normalized, error: NEWSLETTER_MESSAGES.EMPTY_EMAIL };
  }
  if (normalized.length > 254 || normalized.includes('..') || !EMAIL_PATTERN.test(normalized)) {
    return { valid: false, normalized, error: NEWSLETTER_MESSAGES.INVALID_EMAIL };
  }
  return { valid: true, normalized };
}

export function formatNewsletterSubscribeError(err: unknown): {
  code: string;
  message: string;
} {
  const apiErr = asApiErrorLike(err);
  if (apiErr) {
    if (
      apiErr.status === 409 ||
      apiErr.code === 'EMAIL_ALREADY_EXISTS' ||
      apiErr.code === 'DUPLICATE_KEY'
    ) {
      return { code: 'EMAIL_ALREADY_EXISTS', message: NEWSLETTER_MESSAGES.DUPLICATE };
    }
    if (apiErr.code === 'EMPTY_EMAIL') {
      return { code: 'EMPTY_EMAIL', message: NEWSLETTER_MESSAGES.EMPTY_EMAIL };
    }
    if (apiErr.code === 'INVALID_EMAIL') {
      return { code: 'INVALID_EMAIL', message: NEWSLETTER_MESSAGES.INVALID_EMAIL };
    }
    if (apiErr.status === 429 || apiErr.code === 'RATE_LIMITED') {
      return {
        code: 'RATE_LIMITED',
        message: 'Too many subscription attempts. Please wait a few minutes and try again.',
      };
    }
    if (apiErr.status === 400) {
      return {
        code: apiErr.code || 'BAD_REQUEST',
        message: apiErr.message || NEWSLETTER_MESSAGES.INVALID_EMAIL,
      };
    }
    if (apiErr.code === 'API_DISABLED' || apiErr.status === 0 || (apiErr.status ?? 0) >= 500) {
      return { code: apiErr.code || 'GENERIC_ERROR', message: NEWSLETTER_MESSAGES.GENERIC_ERROR };
    }
    return {
      code: apiErr.code || 'GENERIC_ERROR',
      message: apiErr.message || NEWSLETTER_MESSAGES.GENERIC_ERROR,
    };
  }
  return { code: 'GENERIC_ERROR', message: NEWSLETTER_MESSAGES.GENERIC_ERROR };
}

export function formatNewsletterAdminError(err: unknown, fallback: string): string {
  const apiErr = asApiErrorLike(err);
  if (apiErr) {
    if (apiErr.code === 'API_DISABLED') {
      return 'Backend API is not configured yet (VITE_API_BASE_URL). Connect your server to view live subscribers.';
    }
    return apiErr.message || fallback;
  }
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}

export function formatSubscriberDateTime(value?: string | null): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function isValidUnsubscribeToken(token: string): boolean {
  return /^[a-f0-9]{64}$/i.test(String(token ?? '').trim());
}
