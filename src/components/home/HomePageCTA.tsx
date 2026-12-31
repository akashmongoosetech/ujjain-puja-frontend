import { Link } from 'react-router-dom';
import { ArrowRight, Flame, PhoneCall } from 'lucide-react';
import { SITE_CONFIG } from '../../data/images';

export function HomePageCTA() {
  return (
    <section className="py-16 lg:py-20 bg-[#35251D] text-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <Flame
          className="w-8 h-8 text-[#D4A64A] mx-auto mb-4"
          strokeWidth={1.6}
          aria-hidden="true"
        />
        <h2 className="font-display text-3xl sm:text-4xl lg:text-[44px] font-semibold leading-tight text-white">
          Plan Your Spiritual &amp; Travel Arrangements with Clarity
        </h2>
        <p className="text-[15.5px] text-[#FFF9F0]/82 leading-relaxed mt-4 max-w-2xl mx-auto">
          Whether you are booking a traditional puja, requesting a Janam Kundli, scheduling local
          darshan sightseeing, or arranging an intercity cab, our team in Ujjain is here to help.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
          <a
            href="#our-services"
            onClick={(e) => {
              const target = document.getElementById('our-services');
              if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }
            }}
            className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-lg bg-[#E87516] hover:bg-[#C8600D] text-white font-semibold text-sm transition-colors whitespace-nowrap"
          >
            Explore Our Services
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </a>
          <Link
            to="/contact"
            className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-lg border border-[#F3E4BE]/55 text-[#F3E4BE] hover:bg-white/10 font-semibold text-sm transition-colors whitespace-nowrap"
          >
            <PhoneCall className="w-4 h-4" aria-hidden="true" />
            Contact Us ({SITE_CONFIG.phoneDisplay})
          </Link>
        </div>
      </div>
    </section>
  );
}
