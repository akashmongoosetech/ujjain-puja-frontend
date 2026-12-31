import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Compass, HeartHandshake, Shield } from 'lucide-react';
import { Seo } from '../../components/common/Seo';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { SafeImage } from '../../components/common/SafeImage';
import { SectionHeading } from '../../components/common/SectionHeading';
import { IMAGES } from '../../data/images';
import { SACRED_PLACES } from '../../data/sacredPlaces';

const PANDIT_PROFILES = [
  {
    name: 'Acharya Devendra Shastri (Sample Profile)',
    specialty: 'Vedic Literature & Dosh Nivaran Anushthan',
    experience: '18+ Years Traditional Study',
    languages: 'Sanskrit, Hindi',
    note: 'Trained in classical Yajurveda recitation and peaceful sankalp guidance for visiting families.',
  },
  {
    name: 'Pandit Raghavendra Joshi (Sample Profile)',
    specialty: 'Navgraha Shanti & Jyotisha Traditions',
    experience: '15+ Years Traditional Study',
    languages: 'Sanskrit, Hindi, English Summary',
    note: 'Focuses on explaining mandala symbolism and Vedic rituals clearly to younger and NRI devotees.',
  },
  {
    name: 'Pandit Kailash Narayan Dubey (Sample Profile)',
    specialty: 'Rudrabhishek & Shipra Ghat Pitru Rituals',
    experience: '22+ Years Traditional Study',
    languages: 'Sanskrit, Hindi, Marathi',
    note: 'Longstanding familiarity with serene riverfront tarpan, Rudram chanting, and family etiquette.',
  },
];

export function AboutPage() {
  return (
    <>
      <Seo
        title="About Us – Our Mission & Ujjain Spiritual Heritage"
        description="Learn about Ujjain Puja’s mission, Vedic traditions, sample pandit profiles, and commitment to calm, transparent pilgrimage guidance."
        canonicalPath="/about"
      />

      <section className="bg-[#FBF2E4] border-b border-[#E8D9C3] temple-lattice">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'About Us' }]} />
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#35251D] mt-4 max-w-3xl">
            Preserving Calm, Authentic Vedic Traditions in Ujjain
          </h1>
          <p className="text-[15.5px] text-[#665045] max-w-2xl mt-4 leading-relaxed">
            Ujjain Puja was envisioned as a dignified, modern digital bridge helping devotees from
            across India and worldwide understand traditional rituals before stepping into Avantika.
          </p>
        </div>
      </section>

      {/* Our Story */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-[#E8D9C3] min-h-[320px]">
            <SafeImage
              src={IMAGES.vedicPandits}
              alt="Three experienced Vedic pandits seated inside a carved sandstone temple pavilion"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-6 flex flex-col justify-center">
            <SectionHeading kicker="Our Story" title="Built Around Trust & Clarity" align="left" />
            <p className="text-[15px] leading-relaxed text-[#35251D]/90 mt-2">
              Families planning a meaningful pilgrimage to Ujjain often face confusing information
              about ritual procedures, samagri lists, timing, and expectations. Our goal is to
              replace haste and uncertainty with quiet, well-organized knowledge.
            </p>
            <p className="text-[15px] leading-relaxed text-[#665045] mt-4">
              Every page documents the traditional meaning, vidhi steps, recommended muhurats, and
              honest disclaimers regarding spiritual observances. This initial release operates as a
              frontend-only demonstration using sample pricing and illustrative pandit profiles.
            </p>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="bg-[#FBF2E4] border-y border-[#E8D9C3] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white border border-[#E8D9C3] rounded-2xl p-8">
            <Compass className="w-7 h-7 text-[#E87516] mb-4" strokeWidth={1.6} aria-hidden="true" />
            <h2 className="font-display text-2xl font-semibold text-[#701F27]">Our Mission</h2>
            <p className="text-[15px] leading-relaxed text-[#665045] mt-3">
              To make authentic Vedic ritual guidance accessible, transparent, and unhurried for
              every visiting family—honoring classical scriptures without exaggerated claims or
              hidden arrangements.
            </p>
          </div>
          <div className="bg-white border border-[#E8D9C3] rounded-2xl p-8">
            <BookOpen className="w-7 h-7 text-[#E87516] mb-4" strokeWidth={1.6} aria-hidden="true" />
            <h2 className="font-display text-2xl font-semibold text-[#701F27]">Our Vision</h2>
            <p className="text-[15px] leading-relaxed text-[#665045] mt-3">
              To become a respected cultural gateway celebrating Ujjain’s living heritage—where
              spiritual education, priestly dignity, and thoughtful digital planning meet in
              harmony.
            </p>
          </div>
        </div>
      </section>

      {/* Pandits */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <SectionHeading
          kicker="Illustrative Directory"
          title="Our Pandits & Vedic Scholars"
          subtitle="Sample profiles illustrating how verified local acharyas are introduced in the connected platform."
        />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
          {PANDIT_PROFILES.map((p) => (
            <div key={p.name} className="bg-white border border-[#E8D9C3] rounded-2xl p-6 flex flex-col">
              <p className="text-xs font-medium text-[#701F27]">{p.experience}</p>
              <h3 className="font-display text-xl font-semibold text-[#35251D] mt-1">{p.name}</h3>
              <p className="text-sm font-medium text-[#E87516] mt-1">{p.specialty}</p>
              <p className="text-sm text-[#665045] leading-relaxed mt-3 flex-1">{p.note}</p>
              <p className="text-xs text-[#665045] mt-4 pt-3 border-t border-[#E8D9C3]">
                Languages: {p.languages}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Commitment & Spiritual Heritage */}
      <section className="bg-[#701F27] text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            kicker="Our Commitment"
            title="Responsible & Transparent Devotion"
            light
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-10">
            {[
              {
                icon: Shield,
                title: 'Honest Language',
                text: 'We never promise guaranteed cures, marriage dates, or financial returns from any ritual.',
              },
              {
                icon: HeartHandshake,
                title: 'Respect for Every Guest',
                text: 'Thoughtful pacing, chair seating for elders, and calm explanations welcoming first-time visitors.',
              },
              {
                icon: BookOpen,
                title: 'Rooted in Ujjain',
                text: `Surrounded by landmarks like ${SACRED_PLACES[0].name} and the sacred Shipra River.`,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="bg-white/8 border border-[#D4A64A]/35 rounded-xl p-6">
                  <Icon className="w-6 h-6 text-[#D4A64A] mb-3" strokeWidth={1.6} aria-hidden="true" />
                  <h3 className="font-display text-xl font-semibold text-white">{item.title}</h3>
                  <p className="text-sm text-[#FFF9F0]/80 mt-2 leading-relaxed">{item.text}</p>
                </div>
              );
            })}
          </div>
          <div className="text-center mt-10">
            <Link
              to="/pujas"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-lg bg-[#E87516] hover:bg-[#C8600D] text-white font-semibold text-sm transition-colors"
            >
              Explore Traditional Pujas
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
