import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, Mail, MapPin, MessageCircle, Phone, Map } from 'lucide-react';
import { Seo } from '../../components/common/Seo';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { BUSINESS, buildWhatsAppUrl, getGoogleMapsDirectionsUrl } from '../../config/business';
import { useAppContext } from '../../context/AppContext';

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name.'),
  email: z.string().trim().email('Please enter a valid email address.'),
  phone: z
    .string()
    .trim()
    .regex(/^[+\d\s-]{8,15}$/, 'Please enter a valid contact number.'),
  subject: z.string().trim().min(3, 'Please enter a subject.'),
  message: z.string().trim().min(10, 'Please share a brief message (min 10 characters).'),
});

type ContactValues = z.infer<typeof contactSchema>;

export function ContactPage() {
  const { showToast } = useAppContext();
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = () => {
    setSubmitted(true);
    reset();
    showToast({
      type: 'success',
      title: 'Enquiry Submitted Successfully',
      description: 'Our team will get back to you within 24 hours.',
    });
  };

  const whatsappUrl = buildWhatsAppUrl(
    'Namaste, I would like to ask about booking arrangements in Ujjain.'
  );
  const googleMapsUrl = getGoogleMapsDirectionsUrl();

  return (
    <>
      <Seo
        title="Contact Us – Ujjayini Puja Enquiries"
        description="Get in touch with Ujjayini Puja for authentic Vedic puja bookings, Kundli making, and travel services in Ujjain, Madhya Pradesh."
        canonicalPath="/contact"
      />

      <section className="bg-[#FBF2E4] border-b border-[#E8D9C3] temple-lattice">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Contact Us' }]} />
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#35251D] mt-4">
            Contact Us
          </h1>
          <p className="text-[15.5px] text-[#665045] max-w-2xl mt-3 leading-relaxed">
            Have questions about traditional rituals, samagri, or timing in Ujjain? Reach out to our team
            at Ujjayini Puja — we're here to help with all your spiritual service needs.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
        {/* Info Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="bg-white border border-[#E8D9C3] rounded-xl p-6">
            <Phone className="w-5 h-5 text-[#E87516] mb-3" aria-hidden="true" />
            <h2 className="font-display text-lg font-semibold text-[#35251D]">Phone</h2>
            <a href={BUSINESS.phone.href} className="text-sm text-[#665045] mt-1 inline-block hover:text-[#E87516] transition-colors">
              {BUSINESS.phone.display}
            </a>
            <p className="text-[11px] text-[#665045]/75 mt-1">Mon–Sat: 9 AM – 7 PM IST</p>
          </div>
          <div className="bg-white border border-[#E8D9C3] rounded-xl p-6">
            <MessageCircle className="w-5 h-5 text-[#E87516] mb-3" aria-hidden="true" />
            <h2 className="font-display text-lg font-semibold text-[#35251D]">WhatsApp</h2>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-medium text-[#701F27] hover:text-[#E87516] mt-1 inline-block"
            >
              Start WhatsApp Enquiry
            </a>
            <p className="text-[11px] text-[#665045]/75 mt-1">Opens chat with pre-filled message</p>
          </div>
          <div className="bg-white border border-[#E8D9C3] rounded-xl p-6">
            <Mail className="w-5 h-5 text-[#E87516] mb-3" aria-hidden="true" />
            <h2 className="font-display text-lg font-semibold text-[#35251D]">Email</h2>
            <a href={`mailto:${BUSINESS.email.primary}`} className="text-sm text-[#665045] mt-1 break-all hover:text-[#E87516] transition-colors">
              {BUSINESS.email.primary}
            </a>
            <p className="text-[11px] text-[#665045]/75 mt-1">Replies within 24 hours</p>
          </div>
          <div className="bg-white border border-[#E8D9C3] rounded-xl p-6">
            <MapPin className="w-5 h-5 text-[#E87516] mb-3" aria-hidden="true" />
            <h2 className="font-display text-lg font-semibold text-[#35251D]">Location</h2>
            <a
              href={googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-[#665045] mt-1 hover:text-[#E87516] transition-colors"
            >
              {BUSINESS.address.line1}
            </a>
            <p className="text-[11px] text-[#665045]/75 mt-1">{BUSINESS.address.line2}</p>
          </div>
        </div>

        {/* Form + Map */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 bg-white border border-[#E8D9C3] rounded-2xl p-6 sm:p-8">
            <h2 className="font-display text-2xl font-semibold text-[#35251D]">
              Send an Enquiry
            </h2>
            <p className="text-xs text-[#665045] mt-1 mb-6">
              Fill out the form below and our team will respond within 24 hours.
            </p>

            {submitted ? (
              <div className="bg-[#FBF2E4] border border-[#D4A64A] rounded-xl p-8 text-center">
                <CheckCircle2 className="w-10 h-10 text-[#E87516] mx-auto mb-3" />
                <h3 className="font-display text-2xl font-semibold text-[#35251D]">
                  Enquiry Received
                </h3>
                <p className="text-sm text-[#665045] mt-2">
                  Thank you for contacting Ujjayini Puja. Our team will get back to you within 24 hours.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-5 px-5 py-2.5 rounded-lg bg-[#701F27] text-white text-sm font-semibold cursor-pointer"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-name" className="block text-sm font-medium text-[#35251D] mb-1">
                      Full Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      {...register('name')}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D9C3] bg-[#FFF9F0]/50 text-sm"
                    />
                    {errors.name && (
                      <p role="alert" className="text-xs text-[#701F27] mt-1">{errors.name.message}</p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="contact-phone" className="block text-sm font-medium text-[#35251D] mb-1">
                      Phone Number
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      {...register('phone')}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D9C3] bg-[#FFF9F0]/50 text-sm"
                    />
                    {errors.phone && (
                      <p role="alert" className="text-xs text-[#701F27] mt-1">{errors.phone.message}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-email" className="block text-sm font-medium text-[#35251D] mb-1">
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    {...register('email')}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D9C3] bg-[#FFF9F0]/50 text-sm"
                  />
                  {errors.email && (
                    <p role="alert" className="text-xs text-[#701F27] mt-1">{errors.email.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="contact-subject" className="block text-sm font-medium text-[#35251D] mb-1">
                    Subject
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    {...register('subject')}
                    placeholder="e.g., Mangal Dosh Puja date enquiry"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D9C3] bg-[#FFF9F0]/50 text-sm"
                  />
                  {errors.subject && (
                    <p role="alert" className="text-xs text-[#701F27] mt-1">{errors.subject.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="contact-message" className="block text-sm font-medium text-[#35251D] mb-1">
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    {...register('message')}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D9C3] bg-[#FFF9F0]/50 text-sm"
                  />
                  {errors.message && (
                    <p role="alert" className="text-xs text-[#701F27] mt-1">{errors.message.message}</p>
                  )}
                </div>

                <button
                  type="submit"
                  className="px-7 py-3 rounded-lg bg-[#E87516] hover:bg-[#C8600D] text-white font-semibold text-sm transition-colors cursor-pointer"
                >
                  Submit Enquiry
                </button>
              </form>
            )}
          </div>

          {/* Map Embed with Google Maps Directions */}
          <div className="lg:col-span-5 bg-[#FBF2E4] border border-[#E8D9C3] rounded-2xl p-8 flex flex-col justify-between min-h-[380px]">
            <div>
              <Map className="w-8 h-8 text-[#701F27] mb-4" strokeWidth={1.6} aria-hidden="true" />
              <h2 className="font-display text-2xl font-semibold text-[#35251D]">
                Our Location
              </h2>
              <address className="text-sm text-[#665045] mt-2 leading-relaxed not-italic">
                {BUSINESS.address.full}
              </address>
              <a
                href={googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 mt-4 text-sm font-medium text-[#701F27] hover:text-[#E87516] transition-colors"
              >
                <MapPin className="w-4 h-4" aria-hidden="true" />
                Get Directions on Google Maps
              </a>
            </div>
            <div className="mt-8 rounded-xl border border-[#D4A64A]/60 bg-white/80 p-5 text-xs text-[#35251D] space-y-1.5">
              <p className="font-semibold text-[#701F27]">Approximate Distances</p>
              <p>Ujjain Junction Railway Station · 2.5 km</p>
              <p>Indore Airport (IDR) · 55 km (~1.5 hrs)</p>
              <p>Ram Ghat (Shipra River) · 1.2 km</p>
              <p>Mahakaleshwar Temple · 3.2 km</p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
