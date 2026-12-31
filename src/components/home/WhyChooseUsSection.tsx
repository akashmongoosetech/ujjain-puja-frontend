import {
  BookOpen,
  CalendarCheck,
  Car,
  CheckCircle2,
  Clock,
  Compass,
  Flame,
  HeartHandshake,
  MapPin,
  PhoneCall,
  Route,
  ScrollText,
  ShieldCheck,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { SectionHeading } from '../common/SectionHeading';
import { SafeImage } from '../common/SafeImage';
import { IMAGES } from '../../data/images';
import type { HomepageConfig, HomepageIconKey } from '../../types/homepage';

const ICON_MAP: Record<HomepageIconKey, LucideIcon> = {
  'shield-check': ShieldCheck,
  users: Users,
  'scroll-text': ScrollText,
  'calendar-check': CalendarCheck,
  'heart-handshake': HeartHandshake,
  compass: Compass,
  car: Car,
  route: Route,
  'phone-call': PhoneCall,
  clock: Clock,
  'map-pin': MapPin,
  flame: Flame,
  'book-open': BookOpen,
  'check-circle': CheckCircle2,
};

interface WhyChooseUsSectionProps {
  config: HomepageConfig['whyChooseUs'];
}

export function WhyChooseUsSection({ config }: WhyChooseUsSectionProps) {
  if (!config.enabled || config.items.length === 0) return null;

  return (
    <section className="py-16 lg:py-20 bg-[#FBF2E4] temple-lattice border-y border-[#E8D9C3]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-5">
            <SectionHeading
              kicker="Our Commitment"
              title={config.heading}
              subtitle={config.description}
              align="left"
            />
            <div className="mt-8 rounded-2xl overflow-hidden border border-[#E8D9C3] aspect-[4/3] bg-[#FFF9F0]">
              <SafeImage
                src={IMAGES.vedicPandits}
                alt="Experienced Vedic pandits reading traditional scriptures in a carved temple pavilion"
                className="w-full h-full object-cover"
                fallbackLabel="Traditional Vedic Guidance"
              />
            </div>
          </div>

          <div className="lg:col-span-7 divide-y divide-[#E8D9C3] border-y border-[#E8D9C3]">
            {config.items.map((item, idx) => {
              const Icon = ICON_MAP[item.icon] ?? ShieldCheck;
              return (
                <div key={item.id || idx} className="py-5 flex items-start gap-4 sm:gap-5">
                  <div className="w-10 h-10 rounded-lg bg-[#701F27]/8 text-[#701F27] flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className="w-5 h-5" strokeWidth={1.7} aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-display text-xl font-semibold text-[#35251D]">
                      {item.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#665045] mt-1">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
