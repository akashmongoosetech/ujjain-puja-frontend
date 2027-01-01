import { Link } from 'react-router-dom';
import { Mail, MapPin, MessageCircle, Phone, Map, Clock } from 'lucide-react';
import { BUSINESS, buildWhatsAppUrl, getGoogleMapsDirectionsUrl } from '../../config/business';
import { NewsletterForm } from './NewsletterForm';
import { useDataStore } from '../../context/DataStoreContext';
import { useMemo } from 'react';

export function Footer() {
  const currentYear = new Date().getFullYear();
  const { pujas } = useDataStore();
  const popularPujas = useMemo(
    () => [...pujas].sort((a, b) => (b.popularity ?? 0) - (a.popularity ?? 0)).slice(0, 4),
    [pujas]
  );
  const whatsappUrl = buildWhatsAppUrl(
    'Namaste, I have a question about traditional pujas or travel services in Ujjain.'
  );
  const googleMapsUrl = getGoogleMapsDirectionsUrl();

  return (
    <footer className="bg-[#2B1D16] text-[#FFF9F0]/90 border-t-2 border-[#D4A64A]/85 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Column 1: Brand Information */}
          <div className="lg:col-span-3 space-y-4">
            <div>
              <Link
                to="/"
                className="font-display text-2xl font-bold text-white tracking-tight hover:text-[#F3E4BE] transition-colors"
              >
                {BUSINESS.brandName}
              </Link>
              <p className="font-devanagari text-sm text-[#D4A64A] mt-1">
                {BUSINESS.sanskritTag} · अवंतिकापुरी
              </p>
            </div>

            <p className="text-sm leading-relaxed text-[#FFF9F0]/75">
              Authentic Vedic puja bookings, personalized Janam Kundli preparation, and trusted
              local darshan &amp; intercity travel coordination in Ujjain, Madhya Pradesh.
            </p>

            <ul className="space-y-2.5 text-sm text-[#FFF9F0]/75 pt-1">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#D4A64A] mt-0.5 shrink-0" aria-hidden="true" />
                <a
                  href={googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors leading-snug underline underline-offset-2"
                >
                  <address className="not-italic">{BUSINESS.address.full}</address>
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#D4A64A] shrink-0" aria-hidden="true" />
                <a href={BUSINESS.phone.href} className="hover:text-white transition-colors tabular-nums">
                  {BUSINESS.phone.display}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#D4A64A] shrink-0" aria-hidden="true" />
                <a
                  href={`mailto:${BUSINESS.email.primary}`}
                  className="hover:text-white transition-colors break-all"
                >
                  {BUSINESS.email.primary}
                </a>
              </li>
            </ul>

            <div className="flex items-center gap-2.5 pt-2">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Enquire on WhatsApp"
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#F3E4BE]/25 bg-white/5 hover:bg-white/10 text-xs font-semibold text-[#F3E4BE] transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4 text-[#E87516]" aria-hidden="true" />
                WhatsApp Enquiry
              </a>
              <a
                href={BUSINESS.phone.href}
                aria-label={`Call ${BUSINESS.phone.display}`}
                className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#F3E4BE]/25 bg-white/5 hover:bg-white/10 text-[#F3E4BE] transition-colors shrink-0"
              >
                <Phone className="w-4 h-4" aria-hidden="true" />
              </a>
              <a
                href={`mailto:${BUSINESS.email.primary}`}
                aria-label={`Email ${BUSINESS.email.primary}`}
                className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#F3E4BE]/25 bg-white/5 hover:bg-white/10 text-[#F3E4BE] transition-colors shrink-0"
              >
                <Mail className="w-4 h-4" aria-hidden="true" />
              </a>
              <a
                href={googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Get directions on Google Maps"
                className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#F3E4BE]/25 bg-white/5 hover:bg-white/10 text-[#F3E4BE] transition-colors shrink-0"
              >
                <Map className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div className="lg:col-span-2">
            <h3 className="font-display text-lg font-semibold text-white mb-4">Quick Links</h3>
            <ul className="space-y-2.5 text-sm">
              {[
                { label: 'Home', to: '/' },
                { label: 'About Us', to: '/about' },
                { label: 'Gallery', to: '/gallery' },
                { label: 'Testimonials', to: '/testimonials' },
                { label: 'Knowledge Blog', to: '/blog' },
                { label: 'FAQs', to: '/faqs' },
                { label: 'Contact Us', to: '/contact' },
              ].map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-[#FFF9F0]/75 hover:text-[#D4A64A] transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Our Services */}
          <div className="lg:col-span-3">
            <h3 className="font-display text-lg font-semibold text-white mb-4">Our Services</h3>
            <ul className="space-y-2.5 text-sm">
              {popularPujas.map((puja) => (
                <li key={puja.slug}>
                  <Link
                    to={`/pujas/${puja.slug}`}
                    className="text-[#FFF9F0]/75 hover:text-[#D4A64A] transition-colors"
                  >
                    {puja.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  to="/pujas"
                  className="text-[#D4A64A] font-medium hover:underline transition-colors"
                >
                  All {pujas.length} Pujas
                </Link>
              </li>
              <li>
                <Link
                  to="/puja-categories"
                  className="text-[#FFF9F0]/75 hover:text-[#D4A64A] transition-colors"
                >
                  Puja Categories
                </Link>
              </li>
              <li>
                <Link
                  to="/kundli-making"
                  className="text-[#FFF9F0]/75 hover:text-[#D4A64A] transition-colors"
                >
                  Kundli Making
                </Link>
              </li>
              <li>
                <Link
                  to="/taxi-booking"
                  className="text-[#FFF9F0]/75 hover:text-[#D4A64A] transition-colors"
                >
                  Local Sightseeing Taxi
                </Link>
              </li>
              <li>
                <Link
                  to="/cab-booking"
                  className="text-[#FFF9F0]/75 hover:text-[#D4A64A] transition-colors"
                >
                  Long-Distance Cab
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Newsletter Subscription */}
          <div className="lg:col-span-4">
            <NewsletterForm />
          </div>
        </div>

        {/* Bottom Legal & Portal Bar */}
        <div className="mt-12 pt-6 border-t border-white/15 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 text-xs text-[#FFF9F0]/65">
          <p className="leading-relaxed">
            © {currentYear} {BUSINESS.brandName}. All rights reserved. Not affiliated with any
            official temple trust.
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link
              to="/login"
              className="text-[#F3E4BE] hover:text-[#D4A64A] transition-colors whitespace-nowrap"
            >
              Devotee Login
            </Link>
            <Link
              to="/admin/login"
              className="text-[#F3E4BE] hover:text-[#D4A64A] transition-colors whitespace-nowrap"
            >
              Admin Portal
            </Link>
            <Link
              to="/privacy-policy"
              className="hover:text-[#D4A64A] transition-colors whitespace-nowrap"
            >
              Privacy Policy
            </Link>
            <Link
              to="/terms-and-conditions"
              className="hover:text-[#D4A64A] transition-colors whitespace-nowrap"
            >
              Terms &amp; Conditions
            </Link>
            <Link
              to="/cancellation-refund-policy"
              className="hover:text-[#D4A64A] transition-colors whitespace-nowrap"
            >
              Cancellation &amp; Refund
            </Link>
            <Link
              to="/booking-policy"
              className="hover:text-[#D4A64A] transition-colors whitespace-nowrap"
            >
              Booking Policy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
