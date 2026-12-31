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
import type { HomepagePayload } from '../../types/homepage';
import { IMAGES } from '../../data/images';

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

  const homeSchema = useMemo(
    () => [
      ORGANIZATION_SCHEMA,
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'Ujjain Puja',
        url: typeof window !== 'undefined' ? window.location.origin : undefined,
        description:
          'Traditional Vedic puja booking, Janam Kundli making, local sightseeing taxi, and long-distance cab booking services in Ujjain.',
      },
    ],
    []
  );

  return (
    <>
      <Seo
        title="Ujjain Puja – Vedic Pujas, Kundli Making, Local Taxi & Cab Booking"
        description="Discover spiritual experiences and travel services with Ujjain Puja: book authentic Vedic pujas, request Janam Kundli making, arrange local darshan taxis, or book long-distance intercity cabs."
        canonicalPath="/"
        ogTitle="Discover Spiritual Experiences & Travel Services | Ujjain Puja"
        ogDescription="Explore traditional Pujas, Kundli Making, Local Taxi Booking, and Long-Distance Cab Booking in Ujjain, Madhya Pradesh."
        ogImage={IMAGES.heroTemple}
        keywords={[
          'Ujjain Puja',
          'Puja Booking Ujjain',
          'Janam Kundli Making',
          'Local Taxi Booking Ujjain',
          'Long Distance Cab Ujjain Indore',
          'Ujjain Darshan Taxi',
        ]}
        schema={homeSchema}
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
