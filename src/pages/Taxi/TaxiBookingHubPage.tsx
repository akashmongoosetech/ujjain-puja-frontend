import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Car, Compass, MessageCircle, Phone, Route } from 'lucide-react';
import { Seo, ORGANIZATION_SCHEMA } from '../../components/common/Seo';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { SectionHeading } from '../../components/common/SectionHeading';
import { SafeImage } from '../../components/common/SafeImage';
import { Accordion } from '../../components/common/Accordion';
import { SITE_CONFIG } from '../../data/images';
import {
  LOCAL_TAXI_LIST,
  POPULAR_CAB_ROUTES,
  TAXI_HUB_FAQS,
  TRAVEL_HOW_IT_WORKS,
  TRAVEL_IMAGES,
  TRAVEL_WHY_CHOOSE,
} from '../../data/travelContent';
import { buildTravelWhatsAppUrl } from '../../utils/travelRules';

export function TaxiBookingHubPage() {
  const schema = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@graph': [
        ORGANIZATION_SCHEMA,
        {
          '@type': 'Service',
          name: 'Taxi & Cab Booking in Ujjain and Nearby Destinations',
          serviceType: 'Local Sightseeing Taxi and Long-Distance Cab Service',
          areaServed: ['Ujjain', 'Indore', 'Nalkheda', 'Omkareshwar'],
          description:
            'Request dedicated local sightseeing taxis and long-distance intercity cabs connecting Ujjain, Indore, Nalkheda, and Omkareshwar with direct coordinator confirmation.',
        },
        {
          '@type': 'FAQPage',
          mainEntity: TAXI_HUB_FAQS.map((item) => ({
            '@type': 'Question',
            name: item.question,
            acceptedAnswer: { '@type': 'Answer', text: item.answer },
          })),
        },
      ],
    }),
    []
  );

  const waUrl = buildTravelWhatsAppUrl(
    'Namaste, I would like to enquire about Taxi & Cab booking in Ujjain and nearby destinations.'
  );

  return (
    <>
      <Seo
        title="Taxi & Cab Booking in Ujjain, Indore, Nalkheda & Omkareshwar"
        description="Request local sightseeing taxis for Ujjain, Nalkheda, Omkareshwar, and Indore, or long-distance intercity cabs with no online advance payment."
        canonicalPath="/taxi-booking"
        ogImage={TRAVEL_IMAGES.taxiHero}
        schema={schema}
      />

      {/* Hero Section */}
      <section className="relative min-h-[460px] lg:min-h-[520px] flex items-center overflow-hidden bg-[#2D1B14]">
        <SafeImage
          src={TRAVEL_IMAGES.taxiHero}
          alt="Spotless white touring sedan taxi along a warm sandstone avenue approaching illuminated temple spires in Ujjain at sunrise"
          loading="eager"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#21120C]/86 via-[#2A150E]/74 to-[#21120C]/84 md:bg-gradient-to-r md:from-[#21120C]/92 md:via-[#2F1810]/76 md:to-[#21120C]/35"
        />

        <div className="relative max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="mb-5">
            <Breadcrumbs items={[{ label: 'Taxi & Cab Booking' }]} light />
          </div>
          <div className="max-w-2xl space-y-5">
            <p className="text-xs sm:text-sm font-medium text-[#F3E4BE] tracking-[0.06em]">
              Local Sightseeing &amp; Intercity Travel · Ujjain · Indore · Nalkheda · Omkareshwar
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-bold text-white leading-[1.14] tracking-tight text-balance">
              Book Your Taxi &amp; Cab in Ujjain and Nearby Destinations
            </h1>
            <p className="text-base sm:text-[17px] text-[#FFF9F0]/88 leading-relaxed max-w-xl">
              Separate, easy booking requests for local temple sightseeing circuits and
              point-to-point long-distance cab journeys — confirmed directly by our Ujjain team with
              no online payment required.
            </p>
            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <a
                href="#local-sightseeing"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#E87516] hover:bg-[#C8600D] text-white text-sm font-semibold transition-colors shadow-md whitespace-nowrap"
              >
                Local Sightseeing Taxi
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
              <Link
                to="/cab-booking"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-white/12 hover:bg-white/22 backdrop-blur-sm border border-[#F3E4BE]/55 text-white text-sm font-semibold transition-colors whitespace-nowrap"
              >
                Long-Distance Cab
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Two Separated Service Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <div className="grid lg:grid-cols-2 gap-8 items-stretch">
          <article className="bg-white border border-[#E8D9C3] rounded-2xl p-7 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <div className="w-11 h-11 rounded-xl bg-[#FBF2E4] border border-[#E8D9C3] flex items-center justify-center">
                <Compass className="w-5 h-5 text-[#701F27]" aria-hidden="true" />
              </div>
              <p className="text-xs font-medium text-[#701F27] tracking-wide">
                Local Sightseeing · Temple Circuits
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#35251D]">
                Local Sightseeing Taxi Booking
              </h2>
              <p className="text-[15px] leading-relaxed text-[#665045]">
                Dedicated local tours for Ujjain Darshan, Nalkheda Maa Baglamukhi Devi Darshan,
                Omkareshwar Jyotirlinga Darshan, and Indore city visiting — each with its own
                destination page and tailored booking form.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 pt-2 border-t border-[#E8D9C3]">
              <a
                href="#local-sightseeing"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#701F27] hover:bg-[#54151B] text-white text-sm font-semibold transition-colors"
              >
                Choose Destination
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </article>

          <article className="bg-[#FBF2E4] border border-[#E8D9C3] rounded-2xl p-7 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <div className="w-11 h-11 rounded-xl bg-white border border-[#E8D9C3] flex items-center justify-center">
                <Route className="w-5 h-5 text-[#E87516]" aria-hidden="true" />
              </div>
              <p className="text-xs font-medium text-[#701F27] tracking-wide">
                Intercity Travel · Point-to-Point
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#35251D]">
                Long-Distance Cab Booking
              </h2>
              <p className="text-[15px] leading-relaxed text-[#665045]">
                City-to-city one-way or return cab transfers across Ujjain, Indore, Nalkheda,
                Omkareshwar, or any other custom pickup and drop address with exact address capture
                and swap-route convenience.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 pt-2 border-t border-[#E8D9C3]">
              <Link
                to="/cab-booking"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#E87516] hover:bg-[#C8600D] text-white text-sm font-semibold transition-colors"
              >
                Book Intercity Cab
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </article>
        </div>
      </section>

      {/* Local Sightseeing Cards */}
      <section
        id="local-sightseeing"
        className="bg-[#FAF4E9] border-y border-[#E8D9C3] scroll-mt-20"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <SectionHeading
            kicker="Local Sightseeing Taxi"
            title="Choose Your Darshan or City Visiting Service"
            subtitle="Open any destination page to review key places to visit, travel tips, and submit the preselected Local Taxi Booking Form."
          />

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-10 items-stretch">
            {LOCAL_TAXI_LIST.map((dest) => (
              <article
                key={dest.serviceType}
                className="bg-white border border-[#E8D9C3] rounded-2xl overflow-hidden flex flex-col"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#FBF2E4]">
                  <SafeImage
                    src={dest.image}
                    alt={dest.imageAlt}
                    className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-300"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-[#701F27]">{dest.tagline}</p>
                    <h3 className="font-display text-xl font-bold text-[#35251D]">{dest.title}</h3>
                    <p className="text-sm leading-relaxed text-[#665045] line-clamp-3">
                      {dest.heroSummary}
                    </p>
                  </div>
                  <Link
                    to={dest.route}
                    className="inline-flex items-center justify-center gap-1.5 w-full py-2.5 px-4 rounded-lg bg-[#701F27] hover:bg-[#54151B] text-white text-sm font-semibold transition-colors"
                  >
                    Book {dest.shortTitle}
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Long-Distance Routes */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10">
          <SectionHeading
            kicker="Long-Distance Cab Routes"
            title="Popular Intercity Routes"
            subtitle="Select any route to open the Long-Distance Cab Booking form prefilled, or enter custom cities freely."
            align="left"
          />
          <Link
            to="/cab-booking"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#701F27] hover:text-[#E87516] whitespace-nowrap shrink-0"
          >
            Enter custom route
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {POPULAR_CAB_ROUTES.map((route) => (
            <Link
              key={route.label}
              to={`/cab-booking?from=${encodeURIComponent(route.from)}&to=${encodeURIComponent(route.to)}`}
              className="group bg-white border border-[#E8D9C3] hover:border-[#E87516] rounded-xl p-5 flex flex-col justify-between gap-3 transition-colors"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-xl font-bold text-[#35251D] group-hover:text-[#701F27] transition-colors">
                    {route.from} → {route.to}
                  </h3>
                  <Car className="w-4 h-4 text-[#E87516] shrink-0" aria-hidden="true" />
                </div>
                <p className="text-sm text-[#665045] mt-2 leading-relaxed">{route.summary}</p>
              </div>
              <span className="text-xs font-semibold text-[#701F27] inline-flex items-center gap-1 pt-2 border-t border-[#E8D9C3]/80">
                Request this cab route
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Why Choose & How Booking Works */}
      <section className="bg-[#FBF2E4] border-y border-[#E8D9C3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20 space-y-16">
          <div>
            <SectionHeading
              kicker="Travel Standards"
              title="Why Choose Our Taxi & Cab Service"
              subtitle="Designed for clear trip coordination without hidden checkout charges or mixed forms."
            />
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-7 mt-10">
              {TRAVEL_WHY_CHOOSE.map((item, idx) => (
                <div key={item.title} className="space-y-1.5 border-t border-[#D9C4A3] pt-4">
                  <p className="text-xs font-semibold text-[#701F27] tabular-nums">
                    0{idx + 1}.
                  </p>
                  <h3 className="font-display text-lg font-bold text-[#35251D]">{item.title}</h3>
                  <p className="text-sm text-[#665045] leading-relaxed">{item.description}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4">
            <SectionHeading
              kicker="Simple Request Flow"
              title="How Booking Works"
              subtitle="Every request is saved securely and reviewed personally before confirmation."
            />
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-10">
              {TRAVEL_HOW_IT_WORKS.map((item) => (
                <div key={item.step} className="bg-white border border-[#E8D9C3] rounded-xl p-5 space-y-2">
                  <span className="font-display text-2xl font-bold text-[#E87516] tabular-nums">
                    {item.step}
                  </span>
                  <h3 className="font-display text-lg font-bold text-[#35251D]">{item.title}</h3>
                  <p className="text-sm text-[#665045] leading-relaxed">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <SectionHeading
          kicker="Common Questions"
          title="Frequently Asked Questions"
          subtitle="Clear answers about sightseeing taxis, intercity cabs, direct confirmation, and privacy."
          align="center"
        />
        <div className="mt-10 bg-white rounded-2xl border border-[#E8D9C3] px-6 sm:px-8">
          <Accordion items={TAXI_HUB_FAQS} />
        </div>
      </section>

      {/* Call Admin CTA */}
      <section className="bg-[#35251D] text-white border-t border-[#D4A64A]/40">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 text-center space-y-5">
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-white text-balance">
            Need Help Planning Your Darshan or Intercity Trip?
          </h2>
          <p className="text-[15.5px] text-[#FFF9F0]/82 max-w-2xl mx-auto leading-relaxed">
            Speak directly with our coordinator to discuss vehicle sizes, multi-day sightseeing,
            airport pickup timing, or custom routes across Madhya Pradesh.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
            <a
              href={SITE_CONFIG.phoneHref}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#E87516] hover:bg-[#C8600D] text-white text-sm font-semibold transition-colors"
            >
              <Phone className="w-4 h-4" aria-hidden="true" />
              Call Admin ({SITE_CONFIG.phoneDisplay})
            </a>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-[#F3E4BE]/45 text-white hover:bg-white/10 text-sm font-semibold transition-colors"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              WhatsApp Enquiry
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
