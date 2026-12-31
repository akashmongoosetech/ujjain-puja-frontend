import { Link } from 'react-router-dom';
import { ArrowRight, MapPin } from 'lucide-react';
import { SafeImage } from '../common/SafeImage';
import type { HomepageConfig } from '../../types/homepage';
import { sanitizeDisplayUrl } from '../../utils/homepageRules';
import { IMAGES } from '../../data/images';

interface HeroSectionProps {
  config: HomepageConfig['hero'];
}

function HeroAction({
  href,
  label,
  variant,
}: {
  href: string;
  label: string;
  variant: 'primary' | 'secondary';
}) {
  const safeHref = sanitizeDisplayUrl(href, variant === 'primary' ? '#our-services' : '/contact', true);
  const className =
    variant === 'primary'
      ? 'inline-flex w-full sm:w-auto items-center justify-center gap-2 px-7 py-3.5 rounded-lg bg-[#E87516] hover:bg-[#C8600D] text-white font-semibold text-sm sm:text-[15px] transition-colors whitespace-nowrap shrink-0'
      : 'inline-flex w-full sm:w-auto items-center justify-center gap-2 px-7 py-3.5 rounded-lg bg-white/12 hover:bg-white/22 backdrop-blur-sm border border-[#F3E4BE]/55 text-white font-semibold text-sm sm:text-[15px] transition-colors whitespace-nowrap shrink-0';

  if (safeHref.startsWith('#')) {
    return (
      <a
        href={safeHref}
        onClick={(e) => {
          const target = document.getElementById(safeHref.slice(1));
          if (target) {
            e.preventDefault();
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }}
        className={className}
      >
        {label}
        {variant === 'primary' && <ArrowRight className="w-4 h-4" aria-hidden="true" />}
      </a>
    );
  }

  if (safeHref.startsWith('http://') || safeHref.startsWith('https://')) {
    return (
      <a href={safeHref} target="_blank" rel="noopener noreferrer" className={className}>
        {label}
        {variant === 'primary' && <ArrowRight className="w-4 h-4" aria-hidden="true" />}
      </a>
    );
  }

  return (
    <Link to={safeHref} className={className}>
      {label}
      {variant === 'primary' && <ArrowRight className="w-4 h-4" aria-hidden="true" />}
    </Link>
  );
}

export function HeroSection({ config }: HeroSectionProps) {
  if (!config.enabled) return null;

  const bgImage = sanitizeDisplayUrl(config.backgroundImage, IMAGES.heroTemple, false);

  return (
    <section
      aria-label="Welcome"
      className="relative min-h-[540px] lg:min-h-[640px] flex items-center overflow-hidden bg-[#2B1D16]"
    >
      <SafeImage
        src={bgImage}
        alt="Carved sandstone temple complex in Ujjain illuminated in warm golden light"
        loading="eager"
        fetchPriority="high"
        className="absolute inset-0 w-full h-full object-cover object-center"
        fallbackLabel="Ujjain Puja"
      />

      {/* Measured contrast scrims for both mobile and desktop viewports */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[#21120C]/62 md:bg-transparent"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#21120C]/92 via-[#2E1710]/74 to-[#21120C]/32"
      />

      <div className="relative max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-20 lg:py-24">
        <div className="max-w-2xl">
          {config.eyebrow && (
            <p className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#F3E4BE] tracking-[0.06em] mb-4">
              <MapPin className="w-4 h-4 text-[#E87516] shrink-0" aria-hidden="true" />
              <span>{config.eyebrow}</span>
            </p>
          )}

          <h1 className="font-display text-[clamp(2.25rem,4.4vw,3.6rem)] font-bold text-white leading-[1.12] tracking-tight">
            {config.heading}
          </h1>

          {config.subheading && (
            <p className="text-base sm:text-lg font-medium text-[#F3E4BE] mt-4 leading-snug">
              {config.subheading}
            </p>
          )}

          {config.description && (
            <p className="text-[15px] sm:text-base text-[#FFF9F0]/90 leading-relaxed mt-4 max-w-xl">
              {config.description}
            </p>
          )}

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            {config.primaryCtaText && (
              <HeroAction
                href={config.primaryCtaLink}
                label={config.primaryCtaText}
                variant="primary"
              />
            )}
            {config.secondaryCtaText && (
              <HeroAction
                href={config.secondaryCtaLink}
                label={config.secondaryCtaText}
                variant="secondary"
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
