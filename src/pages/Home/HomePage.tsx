import { useCallback, useEffect, useMemo, useState } from 'react';
import { Seo, ORGANIZATION_SCHEMA } from '../../components/common/Seo';
import { HeroSection } from '../../components/home/HeroSection';
import { FeaturedServicesSection } from '../../components/home/FeaturedServicesSection';
import { ServicesSection } from '../../components/home/ServicesSection';
import { LatestBlogsSection } from '../../components/home/LatestBlogsSection';
import { TestimonialsSection } from '../../components/home/TestimonialsSection';
import { WhyChooseUsSection } from '../../components/home/WhyChooseUsSection';
import { HowItWorksSection } from '../../components/home/HowItWorksSection';
import { HomePageCTA } from '../../components/home/HomePageCTA';
import { homepageApi } from '../../services/homepageApi';
import {
  DEFAULT_HOMEPAGE_CONFIG,
  formatHomepageError,
} from '../../utils/homepageRules';
import type { HomepagePayload, HomepageSeo } from '../../types/homepage';
import { IMAGES } from '../../data/images';
import { BUSINESS } from '../../config/business';

export function HomePage() {
  const backendEnabled = homepageApi.isEnabled();
  const [payload, setPayload] = useState<HomepagePayload | null>(null);
  const [loading, setLoading] = useState<boolean>(backendEnabled);
  const [error, setError] = useState<string | null>(null);

  const loadHomepage = useCallback(async () => {
    if (!backendEnabled) {
      setLoading(false);
      setError(null);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await homepageApi.getPublicHomepage();
      setPayload(res.data);
    } catch (err) {
      setError(formatHomepageError(err));
      setPayload(null);
    } finally {
      setLoading(false);
    }
  }, [backendEnabled]);

  useEffect(() => {
    void loadHomepage();
  }, [loadHomepage]);

  const config = payload?.config ?? DEFAULT_HOMEPAGE_CONFIG;
  const seo = payload?.seo || {};

  // Default SEO values (fallback)
  const defaultSeo: HomepageSeo = {
    metaTitle: 'उज्जयिनी पूजा | Ujjayini Puja – Ujjain Puja & Spiritual Services',
    metaDescription: 'उज्जयिनी पूजा (Ujjayini Puja) के माध्यम से उज्जैन में उपलब्ध विभिन्न धार्मिक पूजा सेवाओं, वैदिक अनुष्ठानों और ऑनलाइन एवं ऑफलाइन पूजा बुकिंग की जानकारी प्राप्त करें।',
    canonicalUrl: '/',
    ogTitle: 'उज्जयिनी पूजा | Ujjayini Puja – Spiritual Services in Ujjain',
    ogDescription: 'Explore traditional Vedic Pujas, Kundli Making, Local Taxi & Cab Booking in Ujjain, Madhya Pradesh. उज्जयिनी पूजा के साथ प्रामाणिक आध्यात्मिक अनुभव।',
    ogImageUrl: IMAGES.heroTemple,
    twitterTitle: 'Ujjayini Puja – Ujjain Spiritual Services',
    twitterDescription: 'Traditional Vedic Pujas, Kundli Making, Local Taxi & Cab Booking in Ujjain, Madhya Pradesh.',
    twitterImageUrl: IMAGES.heroTemple,
    focusKeyword: 'Ujjain Puja',
    secondaryKeywords: ['Puja Booking Ujjain', 'Janam Kundli Making', 'Local Taxi Booking Ujjain', 'Long Distance Cab Ujjain Indore', 'Ujjain Darshan Taxi'],
    schemaType: 'WebSite',
    noIndex: false,
    noFollow: false,
  };

  const metaTitle = seo.metaTitle || defaultSeo.metaTitle;
  const metaDescription = seo.metaDescription || defaultSeo.metaDescription;
  const canonicalUrl = seo.canonicalUrl || defaultSeo.canonicalUrl;
  const ogTitle = seo.ogTitle || defaultSeo.ogTitle;
  const ogDescription = seo.ogDescription || defaultSeo.ogDescription;
  const ogImageUrl = seo.ogImageUrl || defaultSeo.ogImageUrl;
  const twitterTitle = seo.twitterTitle || defaultSeo.twitterTitle;
  const twitterDescription = seo.twitterDescription || defaultSeo.twitterDescription;
  const twitterImageUrl = seo.twitterImageUrl || defaultSeo.twitterImageUrl;
  const focusKeyword = seo.focusKeyword || defaultSeo.focusKeyword;
  const secondaryKeywords = seo.secondaryKeywords || defaultSeo.secondaryKeywords;
  const schemaType = seo.schemaType || defaultSeo.schemaType;
  const noIndex = seo.noIndex ?? defaultSeo.noIndex;
  const noFollow = seo.noFollow ?? defaultSeo.noFollow;

  const homeSchema = useMemo(
    () => [
      ORGANIZATION_SCHEMA,
      {
        '@context': 'https://schema.org',
        '@type': schemaType,
        name: BUSINESS.brandName,
        alternateName: BUSINESS.seo.alternateName,
        url: typeof window !== 'undefined' ? window.location.origin : undefined,
        description: metaDescription,
        image: ogImageUrl,
      } as Record<string, unknown>,
    ] as Record<string, unknown>[],
    [schemaType, metaDescription, ogImageUrl]
  );

  return (
    <>
      <Seo
        title={metaTitle}
        description={metaDescription}
        canonicalPath={canonicalUrl}
        ogTitle={ogTitle}
        ogDescription={ogDescription}
        ogImage={ogImageUrl}
        twitterTitle={twitterTitle}
        twitterDescription={twitterDescription}
        twitterImage={twitterImageUrl}
        keywords={[focusKeyword, ...secondaryKeywords].filter(Boolean)}
        schema={homeSchema}
        noIndex={noIndex}
        noFollow={noFollow}
        htmlLang="en-IN"
        hreflangAlternates={{
          'en-IN': canonicalUrl,
          'x-default': canonicalUrl,
        }}
      />

      {/* 1. Hero Section */}
      <HeroSection config={config.hero} />

      {/* 2. Featured Services (Admin-curated active offerings only) */}
      <FeaturedServicesSection
        config={config.featuredServices}
        items={payload?.featuredServices ?? []}
      />

      {/* 3. Our Services (Puja Services + Kundli + Local Taxi + Long-Distance Cab) */}
      <ServicesSection
        config={config.services}
        services={payload?.services ?? null}
        loading={loading}
        error={error}
        backendEnabled={backendEnabled}
        onRetry={() => void loadHomepage()}
      />

      {/* 4. Latest Blogs & Articles (Published MongoDB posts only) */}
      <LatestBlogsSection
        config={config.blogs}
        blogs={payload?.blogs ?? []}
        loading={loading}
        error={error}
        backendEnabled={backendEnabled}
        onRetry={() => void loadHomepage()}
      />

      {/* 5. What Our Customers Say (Approved testimonials only) */}
      <TestimonialsSection
        config={config.testimonials}
        testimonials={payload?.testimonials ?? []}
        loading={loading}
        error={error}
        backendEnabled={backendEnabled}
        onRetry={() => void loadHomepage()}
      />

      {/* 6. Why Choose Poojan */}
      <WhyChooseUsSection config={config.whyChooseUs} />

      {/* 7. How It Works */}
      <HowItWorksSection config={config.howItWorks} />

      {/* 8. Final CTA */}
      <HomePageCTA />
    </>
  );
}
