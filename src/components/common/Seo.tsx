import { useEffect } from 'react';
import { useSeoConfig } from '../../context/SeoConfigContext';
import {
  DEFAULT_PUBLIC_SITE_URL,
  formatRobotsMeta,
  normalizeCanonicalUrl,
  normalizeRoutePath,
  resolveAbsoluteAssetUrl,
  safeJsonLdStringify,
} from '../../utils/seoRules';
import { BUSINESS, getOrganizationSchema as getBusinessOrganizationSchema } from '../../config/business';

interface SeoProps {
  title: string;
  description: string;
  canonicalPath?: string;
  canonicalUrl?: string;
  path?: string;
  rawTitle?: boolean;
  keywords?: string[];
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  ogUrl?: string;
  ogType?: 'website' | 'article';
  twitterCard?: 'summary' | 'summary_large_image';
  twitterTitle?: string;
  twitterDescription?: string;
  twitterImage?: string;
  articlePublishedTime?: string | null;
  articleModifiedTime?: string | null;
  articleTags?: string[];
  noIndex?: boolean;
  noFollow?: boolean;
  schema?: Record<string, unknown> | Record<string, unknown>[];
  htmlLang?: string;
  hreflangAlternates?: Record<string, string>;
}

function setMetaTag(attribute: 'name' | 'property', key: string, content: string) {
  const selector = `meta[${attribute}="${key}"]`;
  const matches = Array.from(document.head.querySelectorAll<HTMLMetaElement>(selector));
  matches.slice(1).forEach((el) => el.remove());

  let tag = matches[0];
  if (!content) {
    if (tag) tag.remove();
    return;
  }
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attribute, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function removeMetaTags(selector: string) {
  document.head.querySelectorAll(selector).forEach((el) => el.remove());
}

function getConfiguredSiteOrigin(settingsUrl?: string): string {
  const envSiteUrl = import.meta.env?.VITE_SITE_URL;
  if (settingsUrl && settingsUrl.trim()) return settingsUrl.trim().replace(/\/+$/, '');
  if (typeof envSiteUrl === 'string' && envSiteUrl.trim()) return envSiteUrl.trim().replace(/\/+$/, '');
  if (typeof window !== 'undefined' && window.location.origin) return window.location.origin;
  return DEFAULT_PUBLIC_SITE_URL;
}

export function Seo({
  title,
  description,
  canonicalPath,
  canonicalUrl,
  path,
  rawTitle = false,
  keywords,
  ogTitle,
  ogDescription,
  ogImage,
  ogUrl,
  ogType = 'website',
  twitterCard = 'summary_large_image',
  twitterTitle,
  twitterDescription,
  twitterImage,
  articlePublishedTime,
  articleModifiedTime,
  articleTags,
  noIndex = false,
  noFollow = false,
  schema,
  htmlLang = 'en-IN',
  hreflangAlternates = {},
}: SeoProps) {
  const { settings, getPageOverride } = useSeoConfig();

  useEffect(() => {
    const activePath = normalizeRoutePath(canonicalPath ?? path ?? window.location.pathname);
    const override = !noIndex ? getPageOverride(activePath) : undefined;
    const siteName = settings?.siteName || 'Ujjain Puja';
    const titleSuffix = settings?.defaultTitleSuffix || siteName;
    const origin = getConfiguredSiteOrigin(settings?.siteUrl);

    const effectiveTitleBase = (override?.metaTitle || '').trim() || title.trim();
    const shouldKeepRaw = Boolean(override?.metaTitle?.trim()) || rawTitle;
    const fullTitle = shouldKeepRaw
      ? effectiveTitleBase
      : effectiveTitleBase.toLowerCase().includes(titleSuffix.toLowerCase())
        ? effectiveTitleBase
        : `${effectiveTitleBase} | ${titleSuffix}`;
    document.title = fullTitle;

    const resolvedDescription =
      (override?.metaDescription || '').trim() ||
      description.trim() ||
      (settings?.defaultDescription || '').trim();

    const resolvedCanonical = normalizeCanonicalUrl(
      (override?.canonicalUrl || '').trim() || (canonicalUrl || '').trim(),
      origin,
      canonicalPath ?? path ?? window.location.pathname
    );

    const mergedKeywords = Array.from(
      new Set(
        [
          ...(override?.focusKeyword ? [override.focusKeyword] : []),
          ...(override?.secondaryKeywords ?? []),
          ...(keywords ?? []),
        ]
          .map((k) => k.trim())
          .filter(Boolean)
      )
    );

    const resolvedOgImage = resolveAbsoluteAssetUrl(
      (override?.ogImageUrl || '').trim() || (ogImage || '').trim() || (settings?.defaultOgImage || '').trim(),
      origin
    );
    const resolvedOgTitle = (override?.ogTitle || '').trim() || (ogTitle ?? '').trim() || fullTitle;
    const resolvedOgDescription =
      (override?.ogDescription || '').trim() || (ogDescription ?? '').trim() || resolvedDescription;
    const resolvedOgUrl = (ogUrl ?? '').trim() || resolvedCanonical;

    const resolvedTwitterImage = resolveAbsoluteAssetUrl(
      (override?.twitterImageUrl || '').trim() || (twitterImage || '').trim() || resolvedOgImage,
      origin
    );
    const resolvedTwitterTitle = (override?.twitterTitle || '').trim() || (twitterTitle ?? '').trim() || resolvedOgTitle;
    const resolvedTwitterDescription =
      (override?.twitterDescription || '').trim() || (twitterDescription ?? '').trim() || resolvedOgDescription;

    const isPrivatePath =
      /^\/(admin|user|login|signup|verify-email|forgot-password|reset-password|book-puja|403)(\/|$)/i.test(
        activePath
      ) ||
      /^\/kundli-making\/(payment|success)(\/|$)/i.test(activePath) ||
      /^\/newsletter\/unsubscribe(\/|$)/i.test(activePath);

    const effectiveNoIndex = isPrivatePath || noIndex || Boolean(override?.noIndex);
    const effectiveNoFollow = isPrivatePath || noFollow || Boolean(override?.noFollow);

    // HTML lang attribute
    document.documentElement.lang = htmlLang;

    // Hreflang alternates
    if (Object.keys(hreflangAlternates).length > 0) {
      // Remove existing hreflang links
      document.head.querySelectorAll('link[rel="alternate"][hreflang]').forEach((el) => el.remove());
      // Add new ones
      Object.entries(hreflangAlternates).forEach(([hreflang, href]) => {
        const link = document.createElement('link');
        link.setAttribute('rel', 'alternate');
        link.setAttribute('hreflang', hreflang);
        link.setAttribute('href', href);
        document.head.appendChild(link);
      });
      // Also add x-default
      const xDefaultLink = document.createElement('link');
      xDefaultLink.setAttribute('rel', 'alternate');
      xDefaultLink.setAttribute('hreflang', 'x-default');
      xDefaultLink.setAttribute('href', hreflangAlternates['en-IN'] || resolvedCanonical);
      document.head.appendChild(xDefaultLink);
    }

    // Standard SEO
    setMetaTag('name', 'description', resolvedDescription);
    setMetaTag('name', 'keywords', mergedKeywords.join(', '));
    setMetaTag('name', 'robots', formatRobotsMeta(effectiveNoIndex, effectiveNoFollow));

    // Canonical link (deduplicate)
    const canonicalNodes = Array.from(document.head.querySelectorAll<HTMLLinkElement>('link[rel="canonical"]'));
    canonicalNodes.slice(1).forEach((el) => el.remove());
    let canonical = canonicalNodes[0];
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', resolvedCanonical);

    // Open Graph
    setMetaTag('property', 'og:site_name', siteName);
    setMetaTag('property', 'og:locale', settings?.locale || 'en_IN');
    setMetaTag('property', 'og:type', ogType);
    setMetaTag('property', 'og:url', resolvedOgUrl);
    setMetaTag('property', 'og:title', resolvedOgTitle);
    setMetaTag('property', 'og:description', resolvedOgDescription);
    setMetaTag('property', 'og:image', resolvedOgImage);

    // Twitter Cards
    setMetaTag('name', 'twitter:card', resolvedTwitterImage ? twitterCard : 'summary');
    setMetaTag('name', 'twitter:title', resolvedTwitterTitle);
    setMetaTag('name', 'twitter:description', resolvedTwitterDescription);
    setMetaTag('name', 'twitter:image', resolvedTwitterImage);
    if (settings?.twitterHandle?.trim()) {
      setMetaTag('name', 'twitter:site', settings.twitterHandle.trim());
    }

    // Article-specific meta tags
    removeMetaTags('meta[property="article:published_time"], meta[property="article:modified_time"], meta[property="article:tag"]');
    if (ogType === 'article') {
      if (articlePublishedTime) {
        setMetaTag('property', 'article:published_time', articlePublishedTime);
      }
      if (articleModifiedTime) {
        setMetaTag('property', 'article:modified_time', articleModifiedTime);
      }
      if (articleTags && articleTags.length > 0) {
        articleTags.forEach((t) => {
          const tag = document.createElement('meta');
          tag.setAttribute('property', 'article:tag');
          tag.setAttribute('content', t);
          document.head.appendChild(tag);
        });
      }
    }

    // Structured JSON-LD (safely escaped to prevent </script> breakout)
    const scriptId = 'ujjain-puja-jsonld';
    const existing = document.getElementById(scriptId);
    if (existing) existing.remove();

    if (schema && !effectiveNoIndex) {
      const script = document.createElement('script');
      script.id = scriptId;
      script.type = 'application/ld+json';
      script.textContent = safeJsonLdStringify(schema);
      document.head.appendChild(script);
    }

    return () => {
      const node = document.getElementById(scriptId);
      if (node) node.remove();
      if (ogType === 'article') {
        removeMetaTags('meta[property="article:published_time"], meta[property="article:modified_time"], meta[property="article:tag"]');
      }
      // Clean up hreflang links
      document.head.querySelectorAll('link[rel="alternate"][hreflang]').forEach((el) => el.remove());
    };
  }, [
    title,
    description,
    canonicalPath,
    canonicalUrl,
    path,
    rawTitle,
    keywords,
    ogTitle,
    ogDescription,
    ogImage,
    ogUrl,
    ogType,
    twitterCard,
    twitterTitle,
    twitterDescription,
    twitterImage,
    articlePublishedTime,
    articleModifiedTime,
    articleTags,
    noIndex,
    noFollow,
    schema,
    htmlLang,
    hreflangAlternates,
    settings,
    getPageOverride,
  ]);

  return null;
}

/**
 * Honest baseline Organization schema using verified regional identity only
 * (no unverified/placeholder street address, no fabricated ratings or reviews).
 * Built from centralized BUSINESS config for consistency.
 */
export const ORGANIZATION_SCHEMA = getBusinessOrganizationSchema();
