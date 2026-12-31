import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { SectionHeading } from '../common/SectionHeading';
import { SafeImage } from '../common/SafeImage';
import type { FeaturedServiceCard, HomepageConfig } from '../../types/homepage';
import { formatINR } from '../../utils/format';
import { sanitizeDisplayUrl } from '../../utils/homepageRules';

interface FeaturedServicesSectionProps {
  config: HomepageConfig['featuredServices'];
  items: FeaturedServiceCard[];
}

const KIND_LABELS: Record<FeaturedServiceCard['kind'], string> = {
  PUJA: 'Puja Service',
  KUNDLI: 'Kundli Service',
  LOCAL_TAXI: 'Local Taxi',
  LONG_DISTANCE_CAB: 'Intercity Cab',
};

export function FeaturedServicesSection({ config, items }: FeaturedServicesSectionProps) {
  if (!config.enabled || items.length === 0) return null;

  return (
    <section className="py-14 lg:py-16 bg-[#FBF2E4] border-b border-[#E8D9C3]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          kicker="Highlighted Offerings"
          title={config.heading}
          subtitle={config.description}
          align="left"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-10 items-stretch">
          {items.map((item) => {
            const safeRoute = sanitizeDisplayUrl(item.route, '/pujas', false);
            return (
              <article
                key={item.key}
                className="group bg-white border border-[#E8D9C3] rounded-xl overflow-hidden flex flex-col transition-shadow duration-200 hover:shadow-md"
              >
                <Link
                  to={safeRoute}
                  className="block aspect-[16/10] overflow-hidden bg-[#FBF2E4]"
                >
                  <SafeImage
                    src={item.image}
                    alt={item.imageAlt || item.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    fallbackLabel={item.title}
                  />
                </Link>

                <div className="p-5 flex-1 flex flex-col">
                  <p className="text-xs text-[#701F27] font-medium mb-1.5">
                    {KIND_LABELS[item.kind]}
                  </p>
                  <h3 className="font-display text-lg font-semibold text-[#35251D] leading-snug">
                    <Link
                      to={safeRoute}
                      className="hover:text-[#701F27] transition-colors"
                    >
                      {item.title}
                    </Link>
                  </h3>
                  <p className="text-xs sm:text-[13px] text-[#665045] leading-relaxed mt-2 line-clamp-2 flex-1">
                    {item.description}
                  </p>

                  <div className="mt-4 pt-3.5 border-t border-[#E8D9C3]/80 flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[#701F27] tabular-nums">
                      {item.priceInr !== null ? formatINR(item.priceInr) : 'Request quote'}
                    </span>
                    <Link
                      to={safeRoute}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#701F27] hover:text-[#E87516] transition-colors whitespace-nowrap shrink-0"
                    >
                      {item.ctaText}
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
