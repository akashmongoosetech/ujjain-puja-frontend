import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, MessageCircle, Phone } from 'lucide-react';
import { Seo, ORGANIZATION_SCHEMA } from '../../components/common/Seo';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { SafeImage } from '../../components/common/SafeImage';
import { SectionHeading } from '../../components/common/SectionHeading';
import { Accordion } from '../../components/common/Accordion';
import { LocalTaxiBookingForm } from '../../components/travel/LocalTaxiBookingForm';
import { SITE_CONFIG } from '../../data/images';
import {
  LOCAL_TAXI_DESTINATIONS,
  LOCAL_TAXI_LIST,
} from '../../data/travelContent';
import { buildTravelWhatsAppUrl } from '../../utils/travelRules';
import type { LocalTaxiServiceType } from '../../types/travel';

interface LocalTaxiDetailPageProps {
  serviceType: LocalTaxiServiceType;
}

export function LocalTaxiDetailPage({ serviceType }: LocalTaxiDetailPageProps) {
  const dest = LOCAL_TAXI_DESTINATIONS[serviceType];
  const otherDestinations = LOCAL_TAXI_LIST.filter((d) => d.serviceType !== serviceType);

  const schema = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@graph': [
        ORGANIZATION_SCHEMA,
        {
          '@type': 'Service',
          name: dest.title,
          serviceType: 'Local Sightseeing Taxi Service',
          description: dest.seoDescription,
          areaServed: dest.shortTitle,
        },
        {
          '@type': 'FAQPage',
          mainEntity: dest.faqs.map((item) => ({
            '@type': 'Question',
            name: item.question,
            acceptedAnswer: { '@type': 'Answer', text: item.answer },
          })),
        },
      ],
    }),
    [dest]
  );

  const waUrl = buildTravelWhatsAppUrl(
    `Namaste, I would like to enquire about ${dest.title}.`
  );

  return (
    <>
      <Seo
        title={dest.seoTitle}
        description={dest.seoDescription}
        canonicalPath={dest.route}
        ogImage={dest.image}
        schema={schema}
      />

      {/* Destination Hero */}
      <section className="relative bg-[#2D1B14] overflow-hidden">
        <SafeImage
          src={dest.image}
          alt={dest.imageAlt}
          loading="eager"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-45"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#21120C]/86 via-[#2A150E]/76 to-[#21120C]/84 md:bg-gradient-to-r md:from-[#21120C]/92 md:via-[#2F1810]/78 md:to-[#21120C]/50"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
          <div className="mb-5">
            <Breadcrumbs
              items={[
                { label: 'Taxi & Cab Booking', to: '/taxi-booking' },
                { label: dest.title },
              ]}
              light
            />
          </div>

          <div className="grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <p className="text-xs sm:text-sm font-medium text-[#F3E4BE] tracking-wide">
                Local Sightseeing Taxi · {dest.tagline}
              </p>
              <h1 className="font-display text-3xl sm:text-5xl font-bold text-white leading-[1.15] text-balance">
                {dest.title}
              </h1>
              <p className="text-base text-[#FFF9F0]/88 leading-relaxed max-w-2xl">
                {dest.heroSummary}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href="#local-taxi-form"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#E87516] hover:bg-[#C8600D] text-white text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  Request {dest.shortTitle} Taxi
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>
                <a
                  href={SITE_CONFIG.phoneHref}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-white/12 hover:bg-white/22 border border-[#F3E4BE]/55 text-white text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  <Phone className="w-4 h-4" aria-hidden="true" />
                  Call Admin
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-[#F3E4BE]/30 shadow-2xl">
                <SafeImage
                  src={dest.image}
                  alt={dest.imageAlt}
                  loading="eager"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Overview & Places to Visit */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-7 space-y-6">
            <SectionHeading
              kicker="Destination Overview"
              title={`About ${dest.title}`}
              align="left"
            />
            {dest.overviewParagraphs.map((para) => (
              <p key={para.slice(0, 24)} className="text-[15.5px] leading-relaxed text-[#4F3B31]">
                {para}
              </p>
            ))}

            <div className="pt-4">
              <h2 className="font-display text-2xl font-bold text-[#35251D] mb-4">
                Important Places to Visit
              </h2>
              <div className="divide-y divide-[#E8D9C3] border-y border-[#E8D9C3]">
                {dest.placesToVisit.map((place, idx) => (
                  <div key={place.name} className="py-4 flex items-start gap-3">
                    <span className="font-mono text-xs font-semibold text-[#701F27] mt-1 tabular-nums shrink-0">
                      0{idx + 1}
                    </span>
                    <div>
                      <h3 className="font-display text-lg font-semibold text-[#35251D]">
                        {place.name}
                      </h3>
                      <p className="text-sm text-[#665045] mt-0.5 leading-relaxed">
                        {place.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <aside className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
            <div className="bg-[#FBF2E4] border border-[#E8D9C3] rounded-2xl p-6 space-y-4">
              <h2 className="font-display text-xl font-bold text-[#35251D]">
                Travel Information &amp; Tips
              </h2>
              <ul className="space-y-3">
                {dest.travelTips.map((tip) => (
                  <li key={tip.slice(0, 20)} className="flex items-start gap-2.5 text-sm text-[#4F3B31]">
                    <CheckCircle2 className="w-4 h-4 text-[#701F27] mt-0.5 shrink-0" aria-hidden="true" />
                    <span className="leading-relaxed">{tip}</span>
                  </li>
                ))}
              </ul>
              <div className="pt-4 border-t border-[#E8D9C3] grid sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
                <a
                  href={SITE_CONFIG.phoneHref}
                  className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#701F27] hover:bg-[#54151B] text-white text-sm font-semibold transition-colors"
                >
                  <Phone className="w-4 h-4" aria-hidden="true" />
                  Call Admin ({SITE_CONFIG.phoneDisplay})
                </a>
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg border border-[#701F27]/30 bg-white hover:bg-[#FFF9F0] text-[#701F27] text-sm font-semibold transition-colors"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  WhatsApp Enquiry
                </a>
              </div>
            </div>

            <div className="bg-white border border-[#E8D9C3] rounded-2xl p-5 space-y-2.5">
              <p className="text-xs font-semibold text-[#701F27]">Need City-to-City Drop?</p>
              <p className="text-sm text-[#665045] leading-relaxed">
                For one-way or return transfers between Ujjain, Indore, Nalkheda, and Omkareshwar,
                use our dedicated Long-Distance Cab form.
              </p>
              <Link
                to="/cab-booking"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#701F27] hover:text-[#E87516]"
              >
                Open Long-Distance Cab Booking
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </aside>
        </div>
      </section>

      {/* Dedicated Local Taxi Booking Form */}
      <section className="bg-[#FAF4E9] border-y border-[#E8D9C3]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
          <div className="mb-8 text-center">
            <p className="text-xs font-medium text-[#701F27] tracking-wide mb-2">
              {dest.title} Preselected
            </p>
            <h2 className="font-display text-3xl font-bold text-[#35251D]">
              Submit Your Local Sightseeing Request
            </h2>
          </div>
          <LocalTaxiBookingForm defaultServiceType={serviceType} />
        </div>
      </section>

      {/* Destination FAQs */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#35251D] text-center mb-8">
          Frequently Asked Questions — {dest.shortTitle}
        </h2>
        <div className="bg-white rounded-2xl border border-[#E8D9C3] px-6 sm:px-8">
          <Accordion items={dest.faqs} />
        </div>
      </section>

      {/* Explore Other Local Sightseeing Services */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <h2 className="font-display text-2xl font-bold text-[#35251D] mb-6">
          Other Local Sightseeing Taxis
        </h2>
        <div className="grid sm:grid-cols-3 gap-5">
          {otherDestinations.map((item) => (
            <Link
              key={item.serviceType}
              to={item.route}
              className="group bg-white border border-[#E8D9C3] hover:border-[#E87516] rounded-xl overflow-hidden flex flex-col transition-colors"
            >
              <div className="aspect-[16/10] overflow-hidden bg-[#FBF2E4]">
                <SafeImage
                  src={item.image}
                  alt={item.imageAlt}
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                />
              </div>
              <div className="p-4 flex items-center justify-between gap-2">
                <div>
                  <p className="font-display text-lg font-bold text-[#35251D] group-hover:text-[#701F27]">
                    {item.title}
                  </p>
                  <p className="text-xs text-[#665045]">{item.tagline}</p>
                </div>
                <ArrowRight className="w-4 h-4 text-[#E87516] shrink-0" aria-hidden="true" />
              </div>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
