import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Seo } from '../../components/common/Seo';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { Accordion } from '../../components/common/Accordion';
import { ALL_FAQS, FAQ_CATEGORIES } from '../../data/faqs';
import type { FaqItem } from '../../types';

export function FaqsPage() {
  const [selected, setSelected] = useState<'All' | FaqItem['category']>('All');

  const visible =
    selected === 'All'
      ? ALL_FAQS
      : ALL_FAQS.filter((item) => item.category === selected);

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: ALL_FAQS.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  };

  return (
    <>
      <Seo
        title="Frequently Asked Questions – Ujjain Puja"
        description="Find categorized answers about Ujjain pujas, samagri, traditional attire, booking flow, sample pricing, cancellation, and travel."
        canonicalPath="/faqs"
        schema={faqSchema}
      />

      <section className="bg-[#FBF2E4] border-b border-[#E8D9C3] temple-lattice">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'FAQs' }]} />
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#35251D] mt-4">
            Frequently Asked Questions
          </h1>
          <p className="text-[15.5px] text-[#665045] max-w-2xl mt-3 leading-relaxed">
            Browse clear answers grouped by topic to plan your visit and understand how this
            frontend demonstration works.
          </p>
        </div>
      </section>

      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-wrap gap-2 mb-8">
          {(['All', ...FAQ_CATEGORIES] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelected(cat)}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                selected === cat
                  ? 'bg-[#701F27] text-white'
                  : 'bg-white border border-[#E8D9C3] text-[#35251D] hover:border-[#E87516]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <Accordion
          key={selected}
          items={visible.map((f) => ({ id: f.id, question: f.question, answer: f.answer }))}
        />

        <div className="mt-12 bg-[#FBF2E4] border border-[#E8D9C3] rounded-2xl p-6 sm:p-8 text-center">
          <h2 className="font-display text-2xl font-semibold text-[#35251D]">
            Still have a question?
          </h2>
          <p className="text-sm text-[#665045] mt-2">
            Reach out via our demo contact page for guidance on rituals or travel preparation.
          </p>
          <Link
            to="/contact"
            className="inline-block mt-5 px-6 py-2.5 rounded-lg bg-[#E87516] hover:bg-[#C8600D] text-white text-sm font-semibold transition-colors"
          >
            Contact Us
          </Link>
        </div>
      </section>
    </>
  );
}
