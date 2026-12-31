import { Link } from 'react-router-dom';
import { Seo } from '../../components/common/Seo';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';

type LegalKey = 'privacy' | 'terms' | 'cancellation' | 'booking';

const LEGAL_CONTENT: Record<
  LegalKey,
  {
    title: string;
    path: string;
    updated: string;
    summary: string;
    sections: { heading: string; body: string }[];
  }
> = {
  privacy: {
    title: 'Privacy Policy',
    path: '/privacy-policy',
    updated: 'December 2026',
    summary:
      'This privacy policy explains how Ujjain Puja collects, uses, discloses, and safeguards information provided by devotees and visitors.',
    sections: [
      {
        heading: '1. Information We Collect',
        body:
          'We collect information that devotees voluntarily provide when requesting pujas, booking ceremonies, creating accounts, or contacting our support team. This may include names, contact details, birth information (for Kundli requests), and transaction references when payment processing is active.',
      },
      {
        heading: '2. How We Use Your Information',
        body:
          'Information is used to process puja bookings, coordinate with our temple pandits and coordinators, send administrative communications related to your request, and improve our services. We do not use your data for unverified predictions or guaranteed life-outcome claims.',
      },
      {
        heading: '3. Data Storage and Security',
        body:
          'When a backend deployment is active, devotee data is stored in a secure MongoDB database with appropriate access controls. Payment-related data is handled through verified gateway integrations. Please refer to your host\'s security configuration for data retention and protection specifics.',
      },
      {
        heading: '4. External Links and WhatsApp',
        body:
          'The platform may include links to external services such as WhatsApp. Clicking such links opens the external service, and its own terms and privacy policies apply. We encourage reviewing those policies before sharing personal information.',
      },
      {
        heading: '5. Your Rights',
        body:
          'When a production backend is active, devotees may have rights to access, correct, or request deletion of their personal data. Specific rights and request procedures depend on your deployed configuration and applicable law.',
      },
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    path: '/terms-and-conditions',
    updated: 'December 2026',
    summary:
      'These terms govern the use of the Ujjain Puja website and platform. By accessing or using the site, you accept these terms.',
    sections: [
      {
        heading: '1. Spiritual Guidance Disclaimer',
        body:
          'All content regarding Hindu rituals, astrology (Jyotisha), and temple traditions is provided for cultural and devotional guidance only. Ujjain Puja makes no guarantees of cures, marriage timelines, financial outcomes, or specific life events. Rituals are voluntary acts of faith and tradition.',
      },
      {
        heading: '2. Independent Platform Notice',
        body:
          'This website is not operated by or affiliated with the Shri Mahakaleshwar Temple Management Committee or any government body. Official inner sanctum tickets, Bhasma Aarti passes, and temple reservations are governed exclusively by official temple authorities.',
      },
      {
        heading: '3. Usage Restrictions',
        body:
          'You may not use this platform for commercial resale, automated scraping, or any purpose that interferes with the normal operation of the service. Attempts to bypass authentication, inject fake data, or reverse-engineer APIs are prohibited.',
      },
      {
        heading: '4. Changes to These Terms',
        body:
          'We may update these terms from time to time. Changes will be posted with an updated date. Continued use of the site after changes constitutes acceptance of the revised terms.',
      },
    ],
  },
  cancellation: {
    title: 'Cancellation & Refund Policy',
    path: '/cancellation-refund-policy',
    updated: 'December 2026',
    summary:
      'This policy outlines the terms for rescheduling or cancelling a puja booking. Specific terms apply once a backend reservation system is active and payment processing is integrated.',
    sections: [
      {
        heading: '1. Rescheduling',
        body:
          'Devotees may typically request a reschedule up to 72 hours prior to the confirmed ceremony slot, subject to pandit and pavilion availability. Please submit reschedule requests through the admin coordination channel.',
      },
      {
        heading: '2. Cancellation',
        body:
          'Cancellation terms depend on the stage of preparation. Once backend payment integration is active, cancellation refunds are processed according to the payment gateway\'s policy and the time elapsed since the confirmed booking.',
      },
      {
        heading: '3. Floral and Samagri Costs',
        body:
          'If puja samagri and floral arrangements have already been procured for a confirmed ceremony, associated costs may be non-refundable. Specific amounts and policies are determined at the time of booking confirmation.',
      },
    ],
  },
  booking: {
    title: 'Booking Policy',
    path: '/booking-policy',
    updated: 'December 2026',
    summary:
      'Guidelines for reserving puja ceremonies, including ritual etiquette, timing, and reservation procedures.',
    sections: [
      {
        heading: '1. Ritual Etiquette and Attire',
        body:
          'Devotees are encouraged to arrive at least 20 minutes before their confirmed muhurat slot wearing clean traditional Indian attire suitable for temple courtyards and river ghats. Health and comfort always take priority over strict observances.',
      },
      {
        heading: '2. Sankalp and Personalized Details',
        body:
          'Optional details such as Gotra, family names, and specific intentions help pandits prepare the traditional sankalp smoothly. Devotees should communicate any health considerations or comfort requirements at the time of booking.',
      },
      {
        heading: '3. Confirmation and Reference',
        body:
          'Bookings receive a unique reference number upon admin confirmation. This reference links your request to the backend database and enables status tracking through your devotee dashboard. Local demo reference IDs (e.g., "UJP-") apply only in frontend preview modes.',
      },
    ],
  },
};

export function LegalPage({ type }: { type: LegalKey }) {
  const doc = LEGAL_CONTENT[type];

  return (
    <>
      <Seo title={doc.title} description={doc.summary} canonicalPath={doc.path} />

      <section className="bg-[#FBF2E4] border-b border-[#E8D9C3]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: doc.title }]} />
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#35251D] mt-4">
            {doc.title}
          </h1>
          <p className="text-xs text-[#665045] mt-2">Last updated: {doc.updated}</p>
        </div>
      </section>

      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <p className="text-[15.5px] text-[#35251D]/90 leading-relaxed">{doc.summary}</p>
        {doc.sections.map((s) => (
          <section key={s.heading} className="bg-white border border-[#E8D9C3] rounded-xl p-6">
            <h2 className="font-display text-xl font-semibold text-[#701F27]">{s.heading}</h2>
            <p className="text-sm text-[#665045] leading-relaxed mt-2">{s.body}</p>
          </section>
        ))}

        <div className="pt-4 flex flex-wrap gap-4 text-sm text-[#701F27]">
          <Link to="/privacy-policy" className="hover:underline">Privacy Policy</Link>
          <Link to="/terms-and-conditions" className="hover:underline">Terms & Conditions</Link>
          <Link to="/cancellation-refund-policy" className="hover:underline">Cancellation & Refund</Link>
          <Link to="/booking-policy" className="hover:underline">Booking Policy</Link>
        </div>
      </article>
    </>
  );
}