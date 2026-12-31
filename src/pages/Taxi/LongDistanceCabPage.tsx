import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Car, MessageCircle, Phone } from 'lucide-react';
import { Seo, ORGANIZATION_SCHEMA } from '../../components/common/Seo';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { SafeImage } from '../../components/common/SafeImage';
import { SectionHeading } from '../../components/common/SectionHeading';
import { LongDistanceCabBookingForm } from '../../components/travel/LongDistanceCabBookingForm';
import { SITE_CONFIG } from '../../data/images';
import {
  HUB_CITY_OPTIONS,
  POPULAR_CAB_ROUTES,
  TRAVEL_IMAGES,
} from '../../data/travelContent';
import { buildTravelWhatsAppUrl } from '../../utils/travelRules';

export function LongDistanceCabPage() {
  const [searchParams] = useSearchParams();
  const initialFrom = searchParams.get('from') || '';
  const initialTo = searchParams.get('to') || '';

  const [selectedFrom, setSelectedFrom] = useState(initialFrom);
  const [selectedTo, setSelectedTo] = useState(initialTo);
  const [routeVersion, setRouteVersion] = useState(0);

  useEffect(() => {
    if (initialFrom || initialTo) {
      setSelectedFrom(initialFrom);
      setSelectedTo(initialTo);
      setRouteVersion((v) => v + 1);
    }
  }, [initialFrom, initialTo]);

  const handleSelectRoute = (from: string, to: string) => {
    setSelectedFrom(from);
    setSelectedTo(to);
    setRouteVersion((v) => v + 1);
    document.getElementById('cab-booking-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const schema = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@graph': [
        ORGANIZATION_SCHEMA,
        {
          '@type': 'Service',
          name: 'Long-Distance Cab Booking',
          serviceType: 'Intercity Cab & Outstation Transfer',
          areaServed: [...HUB_CITY_OPTIONS],
          description:
            'Request one-way or return long-distance cabs between Ujjain, Indore, Nalkheda, Omkareshwar, and other destinations with direct admin confirmation.',
        },
      ],
    }),
    []
  );

  const waUrl = buildTravelWhatsAppUrl(
    'Namaste, I would like to enquire about a long-distance intercity cab.'
  );

  return (
    <>
      <Seo
        title="Long-Distance Cab Booking – Ujjain, Indore, Nalkheda & Omkareshwar"
        description="Request one-way or return intercity cabs between Ujjain, Indore, Nalkheda, Omkareshwar, or custom routes. Submit online with no advance payment."
        canonicalPath="/cab-booking"
        ogImage={TRAVEL_IMAGES.cabHighwayHero}
        schema={schema}
      />

      {/* Hero Section */}
      <section className="relative min-h-[420px] flex items-center overflow-hidden bg-[#2D1B14]">
        <SafeImage
          src={TRAVEL_IMAGES.cabHighwayHero}
          alt="White executive SUV cab travelling comfortably along a scenic four-lane highway through rolling green Malwa hills at golden sunset"
          loading="eager"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#21120C]/86 via-[#2A150E]/74 to-[#21120C]/84 md:bg-gradient-to-r md:from-[#21120C]/92 md:via-[#2F1810]/74 md:to-[#21120C]/35"
        />

        <div className="relative max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
          <div className="mb-5">
            <Breadcrumbs
              items={[
                { label: 'Taxi & Cab Booking', to: '/taxi-booking' },
                { label: 'Long-Distance Cab Booking' },
              ]}
              light
            />
          </div>

          <div className="max-w-2xl space-y-4">
            <p className="text-xs sm:text-sm font-medium text-[#F3E4BE] tracking-wide">
              Intercity One-Way &amp; Return Transfers · Direct Confirmation
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-bold text-white leading-[1.15] text-balance">
              Long-Distance Cab Booking
            </h1>
            <p className="text-base text-[#FFF9F0]/88 leading-relaxed max-w-xl">
              Travel smoothly between Ujjain, Indore, Nalkheda, Omkareshwar, or any other custom
              pickup and drop city. Submit your exact addresses and return date preference — no
              online payment required.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href="#cab-booking-form"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#E87516] hover:bg-[#C8600D] text-white text-sm font-semibold transition-colors whitespace-nowrap"
              >
                Request a Cab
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
        </div>
      </section>

      {/* Popular Routes Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <SectionHeading
          kicker="Popular Routes"
          title="Select a Route or Enter Custom Locations"
          subtitle="Clicking any route populates the pickup and drop fields below automatically. You can also request routes like Indore ↔ Omkareshwar or Nalkheda ↔ Indore."
        />

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-10">
          {POPULAR_CAB_ROUTES.map((route) => {
            const isSelected =
              selectedFrom.toLowerCase() === route.from.toLowerCase() &&
              selectedTo.toLowerCase() === route.to.toLowerCase();
            return (
              <button
                key={route.label}
                type="button"
                onClick={() => handleSelectRoute(route.from, route.to)}
                className={`text-left rounded-xl p-5 border transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#FBF2E4] border-[#701F27] shadow-sm'
                    : 'bg-white border-[#E8D9C3] hover:border-[#E87516]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-xl font-bold text-[#35251D]">
                    {route.from} → {route.to}
                  </span>
                  <Car className="w-4 h-4 text-[#E87516] shrink-0" aria-hidden="true" />
                </div>
                <p className="text-sm text-[#665045] mt-2 leading-relaxed">{route.summary}</p>
                <p className="text-xs font-semibold text-[#701F27] mt-3">
                  {isSelected ? 'Selected in form below' : 'Fill this route →'}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Dedicated Long-Distance Cab Form */}
      <section className="bg-[#FAF4E9] border-y border-[#E8D9C3]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
          <LongDistanceCabBookingForm
            selectedFrom={selectedFrom}
            selectedTo={selectedTo}
            routeVersion={routeVersion}
            onRouteChange={(from, to) => {
              setSelectedFrom(from);
              setSelectedTo(to);
            }}
          />
        </div>
      </section>

      {/* Support Strip & Cross Link */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="bg-white border border-[#E8D9C3] rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-1.5 max-w-2xl">
            <h2 className="font-display text-2xl font-bold text-[#35251D]">
              Need Fare Guidance or Multi-City Travel Support?
            </h2>
            <p className="text-sm text-[#665045] leading-relaxed">
              We do not show unverified or hardcoded estimates. Call or message our coordinator
              directly with your pickup, drop, date, and passenger count for accurate confirmation.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href={SITE_CONFIG.phoneHref}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#701F27] hover:bg-[#54151B] text-white text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <Phone className="w-4 h-4" aria-hidden="true" />
              Call Admin
            </a>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[#E8D9C3] bg-[#FFF9F0] hover:bg-[#FBF2E4] text-[#35251D] text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4 text-[#E87516]" aria-hidden="true" />
              WhatsApp
            </a>
            <Link
              to="/taxi-booking"
              className="text-sm font-semibold text-[#701F27] hover:underline whitespace-nowrap"
            >
              Local Sightseeing →
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
