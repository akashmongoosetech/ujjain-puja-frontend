/**
 * Frontend environment configuration.
 *
 * All production URLs are injected via Vite environment variables at build
 * time (prefix: VITE_). No hardcoded production domains appear in source.
 * Values are validated; missing required variables throw in production builds.
 */

const raw = import.meta.env;

// Helper: require a variable in production, with a dev fallback.
function requireOrDev(key: string, devFallback: string): string {
  const value = raw[key as keyof ImportMetaEnv] as string | undefined;
  if (value) return value;
  if (import.meta.env.PROD) {
    throw new Error(`Missing required Vite environment variable: ${key}`);
  }
  return devFallback;
}

export const env = {
  // Backend API base URL (e.g. http://localhost:5000/api/v1 or
  // https://ujjain-puja-backend.onrender.com/api/v1)
  apiUrl: requireOrDev('VITE_API_URL', 'http://localhost:5000/api/v1'),

  // Backend base URL (e.g. http://localhost:5000 or
  // https://ujjain-puja-backend.onrender.com)
  backendUrl: requireOrDev('VITE_BACKEND_URL', 'http://localhost:5000'),

  // Frontend origin (e.g. http://localhost:3000 or
  // https://ujjayini-pooja.sosapient.in)
  frontendUrl: requireOrDev('VITE_FRONTEND_URL', 'http://localhost:3000'),

  // Socket.IO server URL
  socketUrl: requireOrDev('VITE_SOCKET_URL', 'http://localhost:5000'),

  // Canonical public site origin for SEO/meta tags
  siteUrl: raw.VITE_SITE_URL
    ? (raw.VITE_SITE_URL as string).replace(/\/+$/, '')
    : requireOrDev('VITE_FRONTEND_URL', 'http://localhost:3000'),

  isProd: import.meta.env.PROD,
  isDev: import.meta.env.DEV,
};

export default env;
