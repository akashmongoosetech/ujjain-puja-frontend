import { SectionHeading } from '../common/SectionHeading';
import type { HomepageConfig } from '../../types/homepage';

interface HowItWorksSectionProps {
  config: HomepageConfig['howItWorks'];
}

export function HowItWorksSection({ config }: HowItWorksSectionProps) {
  if (!config.enabled || config.steps.length === 0) return null;

  return (
    <section className="py-16 lg:py-20 bg-[#701F27] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          kicker="Simple Booking Process"
          title={config.heading}
          subtitle={config.description}
          light
        />

        <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5 mt-12">
          {config.steps.map((step, idx) => (
            <li
              key={step.id || idx}
              className="bg-white/8 border border-[#D4A64A]/35 rounded-xl p-6 flex flex-col"
            >
              <span className="font-display text-2xl font-semibold text-[#F3E4BE] tabular-nums mb-2">
                {String(step.stepNumber || idx + 1).padStart(2, '0')}.
              </span>
              <h3 className="font-display text-lg font-semibold text-white leading-snug">
                {step.title}
              </h3>
              <p className="text-sm text-[#FFF9F0]/82 leading-relaxed mt-2">
                {step.description}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
