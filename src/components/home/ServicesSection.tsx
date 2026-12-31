import { Link } from 'react-router-dom';
import { ArrowRight, Car, Compass, RefreshCw, Route } from 'lucide-react';
import { SectionHeading } from '../common/SectionHeading';
import { SafeImage } from '../common/SafeImage';
import type {
  HomepageConfig,
  HomepagePayload,
  HomepageServiceKey,
  PublicKundliServiceMeta,
  PublicLocalTaxiServiceMeta,
  PublicLongDistanceCabServiceMeta,
  PublicPujaSummary,
} from '../../types/homepage';
import { formatINR } from '../../utils/format';
import {
  DEFAULT_LOCAL_TAXI_CARD_META,
  DEFAULT_LONG_DISTANCE_CAB_CARD_META,
  normalizeServiceOrder,
} from '../../utils/homepageRules';
import { resolveUploadUrl } from '../../services/apiClient';
import { KUNDLI_IMAGES } from '../../data/kundliContent';

interface ServicesSectionProps {
  config: HomepageConfig['services'];
  services: HomepagePayload['services'] | null;
  loading: boolean;
  error: string | null;
  backendEnabled: boolean;
  onRetry: () => void;
}

function PujaCardItem({ puja }: { puja: PublicPujaSummary }) {
  return (
    <article className="group bg-white border border-[#E8D9C3] rounded-xl overflow-hidden flex flex-col transition-shadow duration-200 hover:shadow-md">
      <Link
        to={`/pujas/${encodeURIComponent(puja.slug)}`}
        className="block aspect-[4/3] overflow-hidden bg-[#FBF2E4]"
      >
        <SafeImage
          src={resolveUploadUrl(puja.image)}
          alt={puja.imageAlt || puja.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          fallbackLabel={puja.name}
        />
      </Link>

      <div className="p-5 flex-1 flex flex-col">
        <p className="text-xs text-[#665045] mb-1.5 flex items-center gap-1.5 flex-wrap">
          <span className="capitalize">{puja.category || 'Vedic Ritual'}</span>
          {puja.duration && (
            <>
              <span aria-hidden="true">·</span>
              <span className="whitespace-nowrap">{puja.duration}</span>
            </>
          )}
        </p>

        <h4 className="font-display text-xl font-semibold text-[#35251D] leading-snug">
          <Link
            to={`/pujas/${encodeURIComponent(puja.slug)}`}
            className="hover:text-[#701F27] transition-colors"
          >
            {puja.name}
          </Link>
        </h4>

        <p className="text-sm text-[#665045] leading-relaxed mt-2 line-clamp-2 flex-1">
          {puja.shortDescription}
        </p>

        <div className="mt-5 pt-4 border-t border-[#E8D9C3]/80 flex items-end justify-between gap-3">
          <div>
            <span className="block text-[11px] text-[#665045]">Starting from</span>
            <span className="text-lg font-semibold text-[#701F27] tabular-nums">
              {formatINR(puja.startingPrice)}
            </span>
          </div>
          <Link
            to={`/pujas/${encodeURIComponent(puja.slug)}`}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#701F27] hover:bg-[#54151B] rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            View Details
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}

function KundliServiceCard({
  kundli,
  liveLoaded,
}: {
  kundli: PublicKundliServiceMeta | null;
  liveLoaded: boolean;
}) {
  // When backend is connected and Admin explicitly disabled Kundli, hide it cleanly.
  if (liveLoaded && !kundli) return null;

  const title = kundli?.title ?? 'Janam Kundli Making';
  const description =
    kundli?.shortDescription ??
    'Request a personalized Vedic Janam Kundli prepared from your birth date, exact birth time, and birthplace.';
  const image = kundli?.image ?? KUNDLI_IMAGES.heroBanner;
  const imageAlt =
    kundli?.imageAlt ?? 'Traditional Vedic Janam Kundli chart and astrology preparation desk';
  const ctaText = kundli?.ctaText || 'Explore Kundli Service';

  return (
    <article className="group bg-white border border-[#E8D9C3] rounded-2xl overflow-hidden flex flex-col transition-shadow duration-200 hover:shadow-md">
      <Link to="/kundli-making" className="block aspect-[16/10] overflow-hidden bg-[#FBF2E4]">
        <SafeImage
          src={image}
          alt={imageAlt}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          fallbackLabel="Janam Kundli Making"
        />
      </Link>
      <div className="p-6 flex-1 flex flex-col">
        <div className="flex items-center gap-2 text-xs text-[#701F27] font-medium mb-2">
          <Compass className="w-4 h-4 text-[#E87516] shrink-0" aria-hidden="true" />
          <span>Astrology Service</span>
        </div>
        <h3 className="font-display text-2xl font-semibold text-[#35251D] leading-snug">
          {title}
        </h3>
        <p className="text-sm text-[#665045] leading-relaxed mt-2.5 flex-1">
          {description}
        </p>

        <div className="mt-5 pt-4 border-t border-[#E8D9C3]/80 flex flex-col gap-3">
          <div className="min-h-[24px] flex items-baseline justify-between gap-2">
            {kundli ? (
              <>
                <span className="text-xs text-[#665045]">Service fee</span>
                <span className="text-lg font-semibold text-[#701F27] tabular-nums">
                  {formatINR(kundli.priceInr)}
                </span>
              </>
            ) : (
              <span className="text-xs text-[#665045]">Pricing configured in Admin Panel</span>
            )}
          </div>
          <Link
            to="/kundli-making"
            className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#E87516] hover:bg-[#C8600D] text-white text-xs font-semibold transition-colors whitespace-nowrap"
          >
            {ctaText}
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}

function LocalTaxiServiceCard({ taxi }: { taxi: PublicLocalTaxiServiceMeta }) {
  return (
    <article className="group bg-white border border-[#E8D9C3] rounded-2xl overflow-hidden flex flex-col transition-shadow duration-200 hover:shadow-md">
      <Link to={taxi.route} className="block aspect-[16/10] overflow-hidden bg-[#FBF2E4]">
        <SafeImage
          src={taxi.image}
          alt={taxi.imageAlt}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          fallbackLabel="Local Taxi Booking"
        />
      </Link>
      <div className="p-6 flex-1 flex flex-col">
        <div className="flex items-center gap-2 text-xs text-[#701F27] font-medium mb-2">
          <Car className="w-4 h-4 text-[#E87516] shrink-0" aria-hidden="true" />
          <span>Local Sightseeing</span>
        </div>
        <h3 className="font-display text-2xl font-semibold text-[#35251D] leading-snug">
          {taxi.title}
        </h3>
        <p className="text-sm text-[#665045] leading-relaxed mt-2.5">
          {taxi.shortDescription}
        </p>

        <ul className="mt-4 space-y-1.5 text-sm text-[#35251D] flex-1">
          {taxi.highlights.map((spot) => (
            <li key={spot.route}>
              <Link
                to={spot.route}
                className="inline-flex items-center gap-1.5 hover:text-[#701F27] transition-colors"
              >
                <span className="text-[#D4A64A]" aria-hidden="true">·</span>
                <span>{spot.label}</span>
              </Link>
            </li>
          ))}
        </ul>

        <div className="mt-5 pt-4 border-t border-[#E8D9C3]/80 flex flex-col gap-3">
          <div className="min-h-[24px] flex items-center">
            <span className="text-xs text-[#665045]">{taxi.paymentNote}</span>
          </div>
          <Link
            to={taxi.route}
            className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#701F27] hover:bg-[#54151B] text-white text-xs font-semibold transition-colors whitespace-nowrap"
          >
            {taxi.ctaText}
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}

function LongDistanceCabServiceCard({ cab }: { cab: PublicLongDistanceCabServiceMeta }) {
  return (
    <article className="group bg-white border border-[#E8D9C3] rounded-2xl overflow-hidden flex flex-col transition-shadow duration-200 hover:shadow-md">
      <Link to={cab.route} className="block aspect-[16/10] overflow-hidden bg-[#FBF2E4]">
        <SafeImage
          src={cab.image}
          alt={cab.imageAlt}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          fallbackLabel="Long-Distance Cab Booking"
        />
      </Link>
      <div className="p-6 flex-1 flex flex-col">
        <div className="flex items-center gap-2 text-xs text-[#701F27] font-medium mb-2">
          <Route className="w-4 h-4 text-[#E87516] shrink-0" aria-hidden="true" />
          <span>Intercity Transfer</span>
        </div>
        <h3 className="font-display text-2xl font-semibold text-[#35251D] leading-snug">
          {cab.title}
        </h3>
        <p className="text-sm text-[#665045] leading-relaxed mt-2.5">
          {cab.shortDescription}
        </p>

        <ul className="mt-4 space-y-1.5 text-sm text-[#35251D] flex-1">
          {cab.popularRoutes.map((route) => (
            <li key={route.label}>
              <Link
                to={`${cab.route}?from=${encodeURIComponent(route.from)}&to=${encodeURIComponent(route.to)}`}
                className="inline-flex items-center gap-1.5 hover:text-[#701F27] transition-colors"
              >
                <span className="text-[#D4A64A]" aria-hidden="true">·</span>
                <span>{route.label}</span>
              </Link>
            </li>
          ))}
        </ul>

        <div className="mt-5 pt-4 border-t border-[#E8D9C3]/80 flex flex-col gap-3">
          <div className="min-h-[24px] flex items-center">
            <span className="text-xs text-[#665045]">{cab.paymentNote}</span>
          </div>
          <Link
            to={cab.route}
            className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#701F27] hover:bg-[#54151B] text-white text-xs font-semibold transition-colors whitespace-nowrap"
          >
            {cab.ctaText}
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}

export function ServicesSection({
  config,
  services,
  loading,
  error,
  backendEnabled,
  onRetry,
}: ServicesSectionProps) {
  if (!config.enabled) return null;

  const order = normalizeServiceOrder(config.displayOrder);
  const pujas = services?.pujas ?? [];
  const liveLoaded = Boolean(services);

  const companionKeys = order.filter((key) => {
    if (key === 'kundli') return config.showKundli && (!liveLoaded || Boolean(services?.kundli));
    if (key === 'taxi') return config.showLocalTaxi;
    if (key === 'cab') return config.showLongDistanceCab;
    return false;
  });

  const renderCompanionCard = (key: HomepageServiceKey) => {
    if (key === 'kundli') {
      return (
        <KundliServiceCard
          key="kundli"
          kundli={services?.kundli ?? null}
          liveLoaded={liveLoaded}
        />
      );
    }
    if (key === 'taxi') {
      return (
        <LocalTaxiServiceCard
          key="taxi"
          taxi={services?.localTaxi ?? DEFAULT_LOCAL_TAXI_CARD_META}
        />
      );
    }
    if (key === 'cab') {
      return (
        <LongDistanceCabServiceCard
          key="cab"
          cab={services?.longDistanceCab ?? DEFAULT_LONG_DISTANCE_CAB_CARD_META}
        />
      );
    }
    return null;
  };

  return (
    <section id="our-services" className="py-16 lg:py-20 bg-[#FFF9F0] scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          <SectionHeading
            kicker="Complete Offerings"
            title={config.heading}
            subtitle={config.description}
            align="left"
          />
          <Link
            to="/pujas"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#701F27] hover:text-[#E87516] transition-colors whitespace-nowrap shrink-0"
          >
            View All Pujas
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        {/* Dedicated Puja Services subsection (100% dynamic from MongoDB) */}
        <div>
          <div className="flex flex-wrap items-baseline justify-between gap-3 mb-6 pb-3 border-b border-[#E8D9C3]">
            <div>
              <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#35251D]">
                Puja Services
              </h3>
              <p className="text-sm text-[#665045] mt-1">
                Active traditional Vedic ceremonies published from our catalog.
              </p>
            </div>
            <Link
              to="/pujas"
              className="text-xs sm:text-sm font-semibold text-[#701F27] hover:text-[#E87516] transition-colors whitespace-nowrap"
            >
              Browse All Pujas
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6" aria-busy="true">
              {Array.from({ length: Math.min(config.pujaLimit, 4) }).map((_, idx) => (
                <div
                  key={idx}
                  className="bg-white border border-[#E8D9C3] rounded-xl overflow-hidden animate-pulse"
                >
                  <div className="aspect-[4/3] bg-[#F3E4BE]/55" />
                  <div className="p-5 space-y-3">
                    <div className="h-3 w-24 bg-[#E8D9C3] rounded" />
                    <div className="h-5 w-3/4 bg-[#E8D9C3] rounded" />
                    <div className="h-3 w-full bg-[#FBF2E4] rounded" />
                    <div className="h-8 w-28 bg-[#E8D9C3] rounded mt-4" />
                  </div>
                </div>
              ))}
            </div>
          ) : pujas.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {pujas.map((puja) => (
                <PujaCardItem key={puja.id || puja.slug} puja={puja} />
              ))}
            </div>
          ) : error ? (
            <div className="bg-[#FBF2E4] border border-[#E8D9C3] rounded-xl p-8 text-center max-w-2xl mx-auto">
              <p className="font-display text-xl font-semibold text-[#35251D]">
                Live Puja Catalog Unavailable
              </p>
              <p className="text-sm text-[#665045] mt-2">{error}</p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={onRetry}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#701F27] hover:bg-[#54151B] text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" aria-hidden="true" />
                  Retry
                </button>
                <Link
                  to="/pujas"
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg border border-[#E8D9C3] bg-white hover:bg-[#FFF9F0] text-[#35251D] text-sm font-semibold transition-colors"
                >
                  Open Pujas Page
                </Link>
              </div>
            </div>
          ) : (
            <div className="bg-[#FBF2E4] border border-[#E8D9C3] rounded-xl p-8 text-center max-w-2xl mx-auto">
              <p className="font-display text-xl font-semibold text-[#35251D]">
                {backendEnabled
                  ? 'No active pujas are currently published'
                  : 'Live backend connection required for Puja listings'}
              </p>
              <p className="text-sm text-[#665045] mt-2">
                {backendEnabled
                  ? 'Published pujas added in the Admin Panel will appear here automatically.'
                  : 'Active Puja offerings will appear here automatically once connected to the database.'}
              </p>
              <Link
                to="/pujas"
                className="inline-flex items-center gap-2 mt-5 px-5 py-2.5 rounded-lg bg-[#701F27] hover:bg-[#54151B] text-white text-sm font-semibold transition-colors"
              >
                Explore Pujas Directory
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          )}
        </div>

        {/* Dedicated Kundli, Local Taxi & Long-Distance Cab cards (always separate) */}
        {companionKeys.length > 0 && (
          <div>
            <div className="mb-6 pb-3 border-b border-[#E8D9C3]">
              <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#35251D]">
                Kundli &amp; Pilgrimage Travel Services
              </h3>
              <p className="text-sm text-[#665045] mt-1">
                Separate services for Janam Kundli preparation, local sightseeing taxis, and intercity cab transfers.
              </p>
            </div>

            <div
              className={`grid grid-cols-1 gap-6 items-stretch ${
                companionKeys.length === 1
                  ? 'md:grid-cols-1 max-w-xl'
                  : companionKeys.length === 2
                    ? 'md:grid-cols-2'
                    : 'md:grid-cols-2 lg:grid-cols-3'
              }`}
            >
              {companionKeys.map((key) => renderCompanionCard(key))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
