import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
  FileText,
  Loader2,
  Lock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { Seo, ORGANIZATION_SCHEMA } from '../../components/common/Seo';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { SectionHeading } from '../../components/common/SectionHeading';
import { Accordion } from '../../components/common/Accordion';
import { SafeImage } from '../../components/common/SafeImage';
import { useUserAuth } from '../../auth/UserAuthContext';
import { useAppContext } from '../../context/AppContext';
import { kundliApi } from '../../services/kundliApi';
import {
  FALLBACK_KUNDLI_SETTINGS,
  KUNDLI_BENEFITS,
  KUNDLI_GALLERY_SHOWCASE,
  KUNDLI_IMAGES,
  KUNDLI_PROCESS_STEPS,
  KUNDLI_TRADITIONAL_USES,
  KUNDLI_WHY_CHOOSE,
  buildKundliFaqs,
} from '../../data/kundliContent';
import {
  formatKundliAmount,
  formatKundliApiError,
  validateKundliBirthDate,
  validateKundliBirthTime,
} from '../../utils/kundliRules';
import type { BirthTimePeriod, KundliServiceSettings } from '../../types/kundli';

interface FormErrors {
  firstName?: string;
  lastName?: string;
  dateOfBirth?: string;
  birthTime?: string;
  birthTimePeriod?: string;
  placeOfBirth?: string;
  additionalQuestion?: string;
}

const DRAFT_KEY = 'ujjain_puja_kundli_form_draft_v1';

export function KundliMakingPage() {
  const { user, isAuthenticated } = useUserAuth();
  const { showToast } = useAppContext();
  const navigate = useNavigate();
  const location = useLocation();
  const formSectionRef = useRef<HTMLElement>(null);

  const [settings, setSettings] = useState<KundliServiceSettings>(FALLBACK_KUNDLI_SETTINGS);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [birthTime, setBirthTime] = useState('');
  const [birthTimePeriod, setBirthTimePeriod] = useState<BirthTimePeriod>('AM');
  const [placeOfBirth, setPlaceOfBirth] = useState('');
  const [additionalQuestion, setAdditionalQuestion] = useState('');

  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Fetch dynamic service pricing & copy from MongoDB settings endpoint
  useEffect(() => {
    let active = true;
    kundliApi
      .getPublicSettings()
      .then((res) => {
        if (active && res.data) {
          setSettings({ ...FALLBACK_KUNDLI_SETTINGS, ...res.data });
        }
      })
      .catch(() => {
        // Keep centralized fallback defaults when backend is offline
      });
    return () => {
      active = false;
    };
  }, []);

  // Restore draft saved prior to login redirect, then prefill name from authenticated profile
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(DRAFT_KEY);
      if (raw) {
        const draft = JSON.parse(raw) as Partial<{
          firstName: string;
          lastName: string;
          dateOfBirth: string;
          birthTime: string;
          birthTimePeriod: BirthTimePeriod;
          placeOfBirth: string;
          additionalQuestion: string;
        }>;
        if (draft.firstName) setFirstName(draft.firstName);
        if (draft.lastName) setLastName(draft.lastName);
        if (draft.dateOfBirth) setDateOfBirth(draft.dateOfBirth);
        if (draft.birthTime) setBirthTime(draft.birthTime);
        if (draft.birthTimePeriod === 'AM' || draft.birthTimePeriod === 'PM') {
          setBirthTimePeriod(draft.birthTimePeriod);
        }
        if (draft.placeOfBirth) setPlaceOfBirth(draft.placeOfBirth);
        if (draft.additionalQuestion) setAdditionalQuestion(draft.additionalQuestion);
        if (isAuthenticated) sessionStorage.removeItem(DRAFT_KEY);
      }
    } catch {
      // Ignore storage access errors
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (user) {
      setFirstName((prev) => prev || user.firstName || '');
      setLastName((prev) => prev || user.lastName || '');
    }
  }, [user]);

  useEffect(() => {
    if (location.hash === '#kundli-request-form') {
      setTimeout(() => {
        formSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 150);
    }
  }, [location.hash]);

  const priceDisplay = formatKundliAmount(settings.priceInr);

  const faqs = useMemo(
    () =>
      buildKundliFaqs(
        settings.priceInr,
        settings.expectedDeliveryMessage,
        settings.supportEmail,
        settings.supportPhone
      ),
    [settings.priceInr, settings.expectedDeliveryMessage, settings.supportEmail, settings.supportPhone]
  );

  const jsonLdSchema = useMemo(
    () => [
      ORGANIZATION_SCHEMA,
      {
        '@context': 'https://schema.org',
        '@type': 'Service',
        name: 'Online Kundli Making – Personalized Janam Kundli',
        description: settings.serviceDescription,
        provider: {
          '@type': 'LocalBusiness',
          name: 'Ujjain Puja',
        },
        areaServed: 'India',
        offers: {
          '@type': 'Offer',
          price: String(settings.priceInr),
          priceCurrency: 'INR',
          availability: settings.enabled
            ? 'https://schema.org/InStock'
            : 'https://schema.org/OutOfStock',
        },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqs.map((f) => ({
          '@type': 'Question',
          name: f.question.replace(/^\d+\.\s*/, ''),
          acceptedAnswer: {
            '@type': 'Answer',
            text: f.answer,
          },
        })),
      } as Record<string, unknown>,
    ] as Record<string, unknown>[],
    [faqs, settings.enabled, settings.priceInr, settings.serviceDescription]
  );

  const todayIso = useMemo(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  }, []);

  const scrollToForm = () => {
    formSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleLoginRedirect = () => {
    try {
      sessionStorage.setItem(
        DRAFT_KEY,
        JSON.stringify({
          firstName,
          lastName,
          dateOfBirth,
          birthTime,
          birthTimePeriod,
          placeOfBirth,
          additionalQuestion,
        })
      );
    } catch {
      // Ignore storage errors
    }
    navigate(`/login?redirect=${encodeURIComponent('/kundli-making#kundli-request-form')}`);
  };

  const validateForm = (): boolean => {
    const next: FormErrors = {};
    if (!firstName.trim()) next.firstName = 'First name is required.';
    if (!lastName.trim()) next.lastName = 'Last name is required.';

    const dobCheck = validateKundliBirthDate(dateOfBirth);
    if (!dobCheck.valid) next.dateOfBirth = dobCheck.reason;

    const timeCheck = validateKundliBirthTime(birthTime, birthTimePeriod);
    if (!timeCheck.valid) next.birthTime = timeCheck.reason;

    if (!placeOfBirth.trim() || placeOfBirth.trim().length < 2) {
      next.placeOfBirth = 'Enter your city, state, and country of birth.';
    }
    if (additionalQuestion.length > 1500) {
      next.additionalQuestion = 'Please keep your question under 1500 characters.';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    if (!isAuthenticated) {
      handleLoginRedirect();
      return;
    }
    if (!settings.enabled) {
      setSubmitError('Kundli Making requests are currently paused. Please check back soon.');
      return;
    }
    if (!validateForm()) return;

    setSubmitting(true);
    try {
      const res = await kundliApi.createRequest({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        dateOfBirth: dateOfBirth.trim(),
        birthTime: birthTime.trim(),
        birthTimePeriod,
        placeOfBirth: placeOfBirth.trim(),
        additionalQuestion: additionalQuestion.trim(),
      });
      const created = res.data;
      if (!created?.requestId) {
        throw new Error('Request was created without a valid Request ID.');
      }
      try {
        sessionStorage.removeItem(DRAFT_KEY);
      } catch {
        // Ignore
      }
      showToast({
        type: 'success',
        title: 'Kundli Request Saved',
        description: `Request ${created.requestId} created. Proceeding to Cashfree payment.`,
      });
      navigate(`/kundli-making/payment/${encodeURIComponent(created.requestId)}`);
    } catch (err) {
      const msg = formatKundliApiError(
        err,
        'Unable to submit your Kundli request right now. Please try again.'
      );
      setSubmitError(msg);
      showToast({ type: 'error', title: 'Submission Failed', description: msg });
    } finally {
      setSubmitting(false);
    }
  };

  const inputCls =
    'w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2]/60 text-sm text-[#35251D] focus:outline-none focus:border-[#E87516] focus:bg-white transition-colors';

  return (
    <>
      <Seo
        title="Online Kundli Making – Personalized Janam Kundli | Ujjain Puja"
        rawTitle
        description={`Request your personalized Janam Kundli online with Ujjain Puja. Submit your birth details, make a secure ${priceDisplay} payment, and track your request online.`}
        canonicalPath="/kundli-making"
        ogImage={`${window.location.origin}${KUNDLI_IMAGES.heroBanner}`}
        keywords={[
          'Janam Kundli online',
          'Kundli making Ujjain',
          'personalized Vedic birth chart',
          'Rashi Nakshatra Lagna chart',
          'Poojan Kundli service',
        ]}
        schema={jsonLdSchema}
      />

      {/* 3.1 Hero Section */}
      <section className="relative bg-[#2B1912] text-[#FFF9F0] overflow-hidden border-b-2 border-[#D4A64A]">
        <SafeImage
          src={KUNDLI_IMAGES.heroBanner}
          alt="Traditional Indian Janam Kundli scroll with brass diya lamp, rudraksha beads, and marigold petals"
          loading="eager"
          className="absolute inset-0 w-full h-full object-cover opacity-35"
          fallbackLabel=""
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#24130D]/95 via-[#2B1912]/80 to-[#2B1912]/45"
          aria-hidden="true"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-22">
          <div className="mb-5 text-[#F3E4BE]/85 [&_a]:text-[#F3E4BE] [&_span]:text-white/90">
            <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Kundli Making' }]} />
          </div>

          <div className="grid lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-5">
              <p className="text-sm font-medium text-[#D4A64A]">
                {settings.heroSubheading} · {priceDisplay} {settings.currency}
              </p>

              <h1
                className="font-display font-bold text-white leading-[1.12] tracking-tight max-w-2xl"
                style={{ fontSize: 'clamp(2.25rem, 4.2vw, 3.65rem)', textWrap: 'balance' }}
              >
                {settings.heroHeading}
              </h1>

              <p className="text-[16px] text-[#FFF9F0]/88 leading-relaxed max-w-2xl">
                {settings.heroDescription}
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <button
                  type="button"
                  onClick={scrollToForm}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-[#E87516] hover:bg-[#C8600D] text-white text-sm font-semibold transition-colors shadow-md cursor-pointer whitespace-nowrap"
                >
                  {settings.ctaText || 'Create Your Kundli'}
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <a
                  href="#kundli-benefits"
                  className="inline-flex items-center justify-center px-6 py-3.5 rounded-lg border border-[#F3E4BE]/45 bg-white/5 hover:bg-white/15 text-[#FFF9F0] text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  Explore Benefits
                </a>
              </div>

              <div className="pt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-[#F3E4BE]/90 border-t border-white/15 max-w-xl">
                <span>Service Fee: {priceDisplay} INR</span>
                <span className="hidden sm:inline" aria-hidden="true">·</span>
                <span>Secure Cashfree Payment</span>
                <span className="hidden sm:inline" aria-hidden="true">·</span>
                <span>Private Request Tracking</span>
              </div>
            </div>

            <div className="lg:col-span-5 hidden lg:block">
              <div className="rounded-2xl overflow-hidden border border-[#D4A64A]/45 shadow-2xl bg-[#1F120C]">
                <SafeImage
                  src={KUNDLI_IMAGES.birthChart}
                  alt="Overhead view of a handcrafted traditional North Indian Vedic diamond Kundli chart on handmade ivory paper"
                  loading="eager"
                  className="w-full aspect-[4/3] object-cover"
                />
                <div className="p-4 bg-[#24130D] border-t border-[#D4A64A]/25 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-display text-lg font-semibold text-white">Janam Kundli Service</p>
                    <p className="text-xs text-[#F3E4BE]/80">
                      Lagna · Rashi · Nakshatra · Graha Sthiti
                    </p>
                  </div>
                  <p className="font-display text-2xl font-bold text-[#D4A64A] tabular-nums shrink-0">
                    {priceDisplay}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3.2 Introduction — What Is Kundli? */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-center space-y-5">
            <SectionHeading
              kicker="Classical Jyotish Foundation"
              title="What Is a Janam Kundli?"
              subtitle="A traditional Vedic natal chart mapping the astronomical sky above your birthplace at the exact moment of birth."
              align="left"
            />
            <p className="text-[15.5px] leading-relaxed text-[#4F3B31]">
              In classical Indian tradition (<em>Jyotisha Shastra</em>), a Janam Kundli is a
              twelve-house celestial chart prepared from three indispensable inputs: your calendar{' '}
              <strong>date of birth</strong>, your exact <strong>birth time (AM/PM)</strong>, and
              your <strong>birthplace</strong>. Because the Earth rotates continuously, the eastern
              horizon sign changes approximately every two hours.
            </p>
            <div className="grid sm:grid-cols-2 gap-x-8 gap-y-5 pt-2 border-t border-[#E8D9C3]">
              <div>
                <h3 className="font-display text-lg font-semibold text-[#701F27]">Lagna (Ascendant)</h3>
                <p className="text-sm text-[#665045] mt-1 leading-relaxed">
                  The zodiac sign rising on the eastern horizon at your birth moment, forming the
                  first house and framework of the entire chart.
                </p>
              </div>
              <div>
                <h3 className="font-display text-lg font-semibold text-[#701F27]">Janam Rashi (Moon Sign)</h3>
                <p className="text-sm text-[#665045] mt-1 leading-relaxed">
                  The sign occupied by the Moon at birth — widely referenced for traditional name
                  syllables, panchang checks, and puja sankalps.
                </p>
              </div>
              <div>
                <h3 className="font-display text-lg font-semibold text-[#701F27]">Nakshatra</h3>
                <p className="text-sm text-[#665045] mt-1 leading-relaxed">
                  One of the 27 classical lunar mansions through which the Moon passes, adding
                  traditional cultural detail beyond the twelve signs.
                </p>
              </div>
              <div>
                <h3 className="font-display text-lg font-semibold text-[#701F27]">Planetary Positions</h3>
                <p className="text-sm text-[#665045] mt-1 leading-relaxed">
                  The sidereal placement of the Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn,
                  Rahu, and Ketu across the twelve houses.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="h-full rounded-2xl overflow-hidden border border-[#E8D9C3] bg-[#FBF2E4]">
              <SafeImage
                src={KUNDLI_IMAGES.astrologyBooks}
                alt="Antique cloth-bound Vedic astrology treatises with brass armillary sphere and lit oil lamp"
                loading="lazy"
                className="w-full h-full min-h-[300px] object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 3.3 Why Should You Get Your Kundli Made? */}
      <section className="bg-[#FBF2E4] border-y border-[#E8D9C3] temple-lattice">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <SectionHeading
            kicker="Traditional Uses"
            title="Why Families Prepare a Janam Kundli"
            subtitle="Traditionally consulted for cultural milestones, chart understanding, and spiritual reflection — offered honestly as classical Jyotish interpretation rather than scientifically guaranteed prediction."
          />

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-8 mt-10">
            {KUNDLI_TRADITIONAL_USES.map((item, idx) => (
              <div
                key={item.title}
                className="pb-6 border-b border-[#D8C5A8] flex flex-col gap-2"
              >
                <span className="text-xs font-mono tabular-nums text-[#701F27]">
                  0{idx + 1}.
                </span>
                <h3 className="font-display text-xl font-semibold text-[#35251D]">
                  {item.title}
                </h3>
                <p className="text-[14.5px] leading-relaxed text-[#665045]">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3.4 Benefits of Kundli Making */}
      <section
        id="kundli-benefits"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20 scroll-mt-20"
      >
        <SectionHeading
          kicker="Key Highlights"
          title="Benefits of Preparing Your Personalized Kundli"
          subtitle="Eight practical ways a carefully documented birth chart supports family traditions and Vedic astrology understanding."
          align="center"
        />

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-12">
          {KUNDLI_BENEFITS.map((benefit) => (
            <article
              key={benefit.index}
              className="bg-white border border-[#E8D9C3] rounded-xl p-6 flex flex-col gap-2.5"
            >
              <span className="font-mono text-xs text-[#E87516] tabular-nums">
                {benefit.index}.
              </span>
              <h3 className="font-display text-lg font-semibold text-[#35251D] leading-snug">
                {benefit.title}
              </h3>
              <p className="text-sm leading-relaxed text-[#665045]">{benefit.description}</p>
            </article>
          ))}
        </div>
      </section>

      {/* 3.5 Process Steps */}
      <section className="bg-[#35251D] text-[#FFF9F0] border-y-2 border-[#D4A64A]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-[#D4A64A] mb-2">Clear Seven-Step Workflow</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white leading-tight">
              How Our Kundli Making Process Works
            </h2>
            <p className="text-[15.5px] text-[#FFF9F0]/80 mt-3 leading-relaxed">
              Every request is carefully reviewed and prepared by our team after payment
              verification — we do not send unreviewed auto-generated charts.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-12">
            {KUNDLI_PROCESS_STEPS.map((s) => (
              <div
                key={s.step}
                className="p-5 rounded-xl bg-white/5 border border-[#D4A64A]/25 flex flex-col gap-2"
              >
                <span className="w-8 h-8 rounded-full bg-[#E87516] text-white text-sm font-bold flex items-center justify-center tabular-nums">
                  {s.step}
                </span>
                <h3 className="font-display text-lg font-semibold text-white mt-1">
                  {s.step === '4' ? `Pay ${priceDisplay} Securely via Cashfree` : s.title}
                </h3>
                <p className="text-sm leading-relaxed text-[#FFF9F0]/78">{s.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3.6 Required Info & 3.7 Why Choose Poojan */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20 space-y-16">
        <div className="grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 order-2 lg:order-1">
            <div className="rounded-2xl overflow-hidden border border-[#E8D9C3] bg-[#FBF2E4] aspect-square">
              <SafeImage
                src={KUNDLI_IMAGES.zodiacWheel}
                alt="Carved antique brass circular zodiac mandala plate with sun and crescent moon motifs"
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
          <div className="lg:col-span-7 order-1 lg:order-2 space-y-5">
            <SectionHeading
              kicker="Prepare Before Submitting"
              title="Information Required for Your Kundli"
              subtitle="Double-checking your birth certificate or family record helps ensure accurate house and planetary calculations."
              align="left"
            />
            <ul className="divide-y divide-[#E8D9C3] border-y border-[#E8D9C3]">
              {[
                { label: 'First Name & Last Name', detail: 'Used to label your personalized Kundli record clearly.' },
                { label: 'Date of Birth', detail: 'Full calendar date (day, month, and year). Future dates are not permitted.' },
                { label: 'Exact Time of Birth & AM / PM', detail: '12-hour format with explicit AM/PM selection to avoid midday or midnight confusion.' },
                { label: 'Place of Birth', detail: 'City, state, and country — used to determine local geographical coordinates and time zone.' },
                { label: 'Optional Question or Context', detail: 'Share any specific question or note (such as whether the birth time is approximate).' },
              ].map((row) => (
                <li key={row.label} className="py-4 flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-[#E87516] mt-1 shrink-0" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-semibold text-[#35251D]">{row.label}</p>
                    <p className="text-sm text-[#665045] mt-0.5">{row.detail}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Why Choose Poojan */}
        <div className="pt-4">
          <SectionHeading
            kicker="Service Promise"
            title="Why Choose Ujjain Puja for Kundli Making"
            subtitle="Built around honest traditional service, verified online payment, and strict privacy for your personal birth details."
          />
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-6 mt-10">
            {KUNDLI_WHY_CHOOSE.map((point) => (
              <div key={point.title} className="border-t border-[#E8D9C3] pt-4">
                <h3 className="font-display text-lg font-semibold text-[#701F27]">
                  {point.title}
                </h3>
                <p className="text-sm text-[#665045] mt-1.5 leading-relaxed">
                  {point.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3.8 Visual Astrology Gallery */}
      <section className="bg-[#FAF4E9] border-y border-[#E8D9C3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <SectionHeading
            kicker="Heritage Imagery"
            title="Inside Traditional Vedic Astrology"
            subtitle="Glimpses of classical birth-chart craftsmanship, Jyotish reference works, and manual preparation."
          />
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-10">
            {KUNDLI_GALLERY_SHOWCASE.map((item) => (
              <figure
                key={item.caption}
                className="bg-white border border-[#E8D9C3] rounded-xl overflow-hidden flex flex-col"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#FBF2E4]">
                  <SafeImage
                    src={item.src}
                    alt={item.alt}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </div>
                <figcaption className="p-4 flex-1">
                  <p className="font-display text-base font-semibold text-[#35251D]">
                    {item.caption}
                  </p>
                  <p className="text-xs text-[#665045] mt-1 leading-relaxed">{item.detail}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Kundli Making Request Form */}
      <section
        id="kundli-request-form"
        ref={formSectionRef}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20 scroll-mt-20"
      >
        <div className="grid lg:grid-cols-12 gap-10 items-start">
          {/* Left summary / trust column */}
          <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
            <SectionHeading
              kicker="Online Booking"
              title="Request Your Janam Kundli"
              subtitle="Submit your exact birth details below. You will be redirected to secure Cashfree payment once your request is saved."
              align="left"
            />

            <div className="bg-[#FBF2E4] border border-[#E8D9C3] rounded-2xl p-6 space-y-4">
              <div className="flex items-baseline justify-between border-b border-[#E8D9C3] pb-4">
                <div>
                  <p className="text-xs font-medium text-[#665045]">Personalized Janam Kundli</p>
                  <p className="font-display text-xl font-bold text-[#701F27]">Flat Service Fee</p>
                </div>
                <p className="inline-flex items-baseline gap-1.5 font-display text-3xl font-bold text-[#35251D] tabular-nums whitespace-nowrap">
                  <span>{priceDisplay}</span>
                  <span className="text-xs font-sans font-medium text-[#665045] tracking-wide">INR</span>
                </p>
              </div>

              <div className="space-y-3 text-sm text-[#4F3B31]">
                <p className="flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-[#E87516] mt-0.5 shrink-0" aria-hidden="true" />
                  <span>Price is calculated and locked on the server when your request is created.</span>
                </p>
                <p className="flex items-start gap-2.5">
                  <Lock className="w-4 h-4 text-[#E87516] mt-0.5 shrink-0" aria-hidden="true" />
                  <span>Your birth date, time, birthplace, and delivery link are strictly private to your account.</span>
                </p>
                <p className="flex items-start gap-2.5">
                  <UserCheck className="w-4 h-4 text-[#E87516] mt-0.5 shrink-0" aria-hidden="true" />
                  <span>{settings.expectedDeliveryMessage}</span>
                </p>
              </div>

              <div className="pt-3 border-t border-[#E8D9C3] space-y-1.5 text-xs text-[#665045]">
                <p className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-[#701F27]" aria-hidden="true" />
                  {settings.supportPhone}
                </p>
                <p className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-[#701F27]" aria-hidden="true" />
                  {settings.supportEmail}
                </p>
              </div>
            </div>
          </div>

          {/* Right Form Card */}
          <div className="lg:col-span-7">
            <div className="bg-white border border-[#E8D9C3] rounded-2xl p-6 sm:p-8 shadow-sm">
              {!settings.enabled && (
                <div
                  role="alert"
                  className="mb-6 p-4 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-900 flex items-start gap-2.5"
                >
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
                  <span>
                    Kundli Making requests are temporarily paused by the administrator. Existing
                    requests can still be tracked in your Devotee Dashboard.
                  </span>
                </div>
              )}

              {!isAuthenticated && (
                <div className="mb-6 p-4 rounded-xl bg-[#FBF2E4] border border-[#D4A64A]/60 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="text-sm text-[#35251D]">
                    <p className="font-semibold text-[#701F27]">Sign in required to submit</p>
                    <p className="text-xs text-[#665045] mt-0.5">
                      You can fill in your details now — we will redirect you to log in and keep
                      your draft safe for this session.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleLoginRedirect}
                    className="px-4 py-2 rounded-lg bg-[#701F27] hover:bg-[#54151B] text-white text-xs font-semibold whitespace-nowrap cursor-pointer shrink-0"
                  >
                    Sign In to Continue
                  </button>
                </div>
              )}

              {submitError && (
                <div
                  role="alert"
                  className="mb-5 p-4 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-800 flex items-start gap-2.5"
                >
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
                  <span>{submitError}</span>
                </div>
              )}

              <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-6">
                {/* Personal Details */}
                <div className="space-y-4">
                  <h3 className="font-display text-lg font-semibold text-[#701F27] border-b border-[#E8D9C3] pb-2">
                    Personal Details
                  </h3>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="kundli-first-name" className="block text-xs font-semibold text-[#35251D] mb-1">
                        First Name <span className="text-rose-700">*</span>
                      </label>
                      <input
                        id="kundli-first-name"
                        type="text"
                        required
                        maxLength={80}
                        value={firstName}
                        onChange={(e) => {
                          setFirstName(e.target.value);
                          setErrors((p) => ({ ...p, firstName: undefined }));
                        }}
                        placeholder="Enter first name"
                        className={inputCls}
                      />
                      {errors.firstName && (
                        <p className="text-xs text-rose-700 mt-1">{errors.firstName}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="kundli-last-name" className="block text-xs font-semibold text-[#35251D] mb-1">
                        Last Name <span className="text-rose-700">*</span>
                      </label>
                      <input
                        id="kundli-last-name"
                        type="text"
                        required
                        maxLength={80}
                        value={lastName}
                        onChange={(e) => {
                          setLastName(e.target.value);
                          setErrors((p) => ({ ...p, lastName: undefined }));
                        }}
                        placeholder="Enter last name"
                        className={inputCls}
                      />
                      {errors.lastName && (
                        <p className="text-xs text-rose-700 mt-1">{errors.lastName}</p>
                      )}
                    </div>
                  </div>
                  {isAuthenticated && user && (
                    <p className="text-xs text-[#665045]">
                      Associated account: <strong className="text-[#35251D]">{user.email}</strong>
                      {user.mobile ? ` · ${user.mobile}` : ''}
                    </p>
                  )}
                </div>

                {/* Birth Details */}
                <div className="space-y-4">
                  <h3 className="font-display text-lg font-semibold text-[#701F27] border-b border-[#E8D9C3] pb-2">
                    Birth Details
                  </h3>

                  <div className="grid sm:grid-cols-12 gap-4">
                    <div className="sm:col-span-5">
                      <label htmlFor="kundli-dob" className="block text-xs font-semibold text-[#35251D] mb-1">
                        <Calendar className="w-3.5 h-3.5 inline mr-1 text-[#701F27]" aria-hidden="true" />
                        Date of Birth <span className="text-rose-700">*</span>
                      </label>
                      <input
                        id="kundli-dob"
                        type="date"
                        required
                        min="1900-01-01"
                        max={todayIso}
                        value={dateOfBirth}
                        onChange={(e) => {
                          setDateOfBirth(e.target.value);
                          setErrors((p) => ({ ...p, dateOfBirth: undefined }));
                        }}
                        className={`${inputCls} tabular-nums`}
                      />
                      {errors.dateOfBirth && (
                        <p className="text-xs text-rose-700 mt-1">{errors.dateOfBirth}</p>
                      )}
                    </div>

                    <div className="sm:col-span-4">
                      <label htmlFor="kundli-birth-time" className="block text-xs font-semibold text-[#35251D] mb-1">
                        <Clock className="w-3.5 h-3.5 inline mr-1 text-[#701F27]" aria-hidden="true" />
                        Time of Birth (12-hr) <span className="text-rose-700">*</span>
                      </label>
                      <input
                        id="kundli-birth-time"
                        type="text"
                        required
                        inputMode="numeric"
                        maxLength={5}
                        placeholder="07:45"
                        value={birthTime}
                        onChange={(e) => {
                          setBirthTime(e.target.value);
                          setErrors((p) => ({ ...p, birthTime: undefined }));
                        }}
                        className={`${inputCls} font-mono tabular-nums`}
                      />
                      <p className="text-[11px] text-[#665045] mt-1">Format: HH:MM (01:00–12:59)</p>
                      {errors.birthTime && (
                        <p className="text-xs text-rose-700 mt-1">{errors.birthTime}</p>
                      )}
                    </div>

                    <div className="sm:col-span-3">
                      <span className="block text-xs font-semibold text-[#35251D] mb-1">
                        AM / PM <span className="text-rose-700">*</span>
                      </span>
                      <div
                        role="radiogroup"
                        aria-label="Birth time period"
                        className="grid grid-cols-2 gap-1.5 p-1 rounded-lg bg-[#FAF7F2] border border-[#E5DDD0]"
                      >
                        {(['AM', 'PM'] as BirthTimePeriod[]).map((period) => (
                          <button
                            key={period}
                            type="button"
                            role="radio"
                            aria-checked={birthTimePeriod === period}
                            onClick={() => setBirthTimePeriod(period)}
                            className={`py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                              birthTimePeriod === period
                                ? 'bg-[#701F27] text-white'
                                : 'text-[#665045] hover:text-[#35251D]'
                            }`}
                          >
                            {period}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="kundli-place" className="block text-xs font-semibold text-[#35251D] mb-1">
                      <MapPin className="w-3.5 h-3.5 inline mr-1 text-[#701F27]" aria-hidden="true" />
                      Place of Birth (City, State, Country) <span className="text-rose-700">*</span>
                    </label>
                    <input
                      id="kundli-place"
                      type="text"
                      required
                      maxLength={180}
                      value={placeOfBirth}
                      onChange={(e) => {
                        setPlaceOfBirth(e.target.value);
                        setErrors((p) => ({ ...p, placeOfBirth: undefined }));
                      }}
                      placeholder="e.g., Ujjain, Madhya Pradesh, India"
                      className={inputCls}
                    />
                    {errors.placeOfBirth && (
                      <p className="text-xs text-rose-700 mt-1">{errors.placeOfBirth}</p>
                    )}
                  </div>
                </div>

                {/* Additional Query */}
                <div className="space-y-2">
                  <label htmlFor="kundli-question" className="block text-xs font-semibold text-[#35251D]">
                    <FileText className="w-3.5 h-3.5 inline mr-1 text-[#701F27]" aria-hidden="true" />
                    Your Question / Additional Information (Optional)
                  </label>
                  <textarea
                    id="kundli-question"
                    rows={4}
                    maxLength={1500}
                    value={additionalQuestion}
                    onChange={(e) => {
                      setAdditionalQuestion(e.target.value);
                      setErrors((p) => ({ ...p, additionalQuestion: undefined }));
                    }}
                    placeholder="Share any specific question, marriage/career focus, or let us know if your birth time is approximate."
                    className={inputCls}
                  />
                  <div className="flex items-center justify-between text-[11px] text-[#665045]">
                    <span>Plain text only — stored privately with your request.</span>
                    <span className="tabular-nums">{additionalQuestion.length} / 1500</span>
                  </div>
                  {errors.additionalQuestion && (
                    <p className="text-xs text-rose-700">{errors.additionalQuestion}</p>
                  )}
                </div>

                <div className="pt-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-t border-[#E8D9C3]">
                  <p className="text-xs text-[#665045]">
                    Next step: Review & pay <strong className="text-[#35251D] tabular-nums">{priceDisplay} INR</strong> via Cashfree.
                  </p>
                  <button
                    type="submit"
                    disabled={submitting || (isAuthenticated && !settings.enabled)}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#E87516] hover:bg-[#C8600D] disabled:opacity-60 text-white text-sm font-semibold transition-colors shadow-sm cursor-pointer whitespace-nowrap"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                        Saving Request...
                      </>
                    ) : isAuthenticated ? (
                      <>
                        Continue to Payment ({priceDisplay})
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </>
                    ) : (
                      <>
                        Sign In to Submit Request
                        <Lock className="w-4 h-4" aria-hidden="true" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* 3.9 Frequently Asked Questions */}
      <section className="bg-[#FBF2E4] border-t border-[#E8D9C3]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <SectionHeading
            kicker="Common Questions"
            title="Frequently Asked Questions"
            subtitle="Clear answers about Janam Kundli preparation, exact birth details, Cashfree payment, privacy, and request tracking."
            align="center"
          />
          <div className="mt-10 bg-white rounded-2xl border border-[#E8D9C3] px-6 sm:px-8">
            <Accordion items={faqs} />
          </div>
        </div>
      </section>

      {/* 3.10 Final CTA */}
      <section className="bg-[#701F27] text-white border-t-2 border-[#D4A64A]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16 text-center space-y-5">
          <Compass className="w-9 h-9 text-[#D4A64A] mx-auto" aria-hidden="true" />
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-white">
            Get Your Personalized Kundli Today
          </h2>
          <p className="text-[15.5px] text-[#FFF9F0]/85 max-w-2xl mx-auto leading-relaxed">
            Submit your birth details online in a few minutes, pay {priceDisplay} INR securely
            through Cashfree, and track your Janam Kundli request privately in your dashboard.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={scrollToForm}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-lg bg-[#E87516] hover:bg-[#C8600D] text-white text-sm font-semibold transition-colors shadow-md cursor-pointer"
            >
              {settings.ctaText || 'Create Your Kundli'} ({priceDisplay})
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <Link
              to={isAuthenticated ? '/user/kundli-requests' : '/login?redirect=%2Fuser%2Fkundli-requests'}
              className="inline-flex items-center justify-center px-6 py-3.5 rounded-lg border border-white/35 hover:bg-white/10 text-white text-sm font-semibold transition-colors"
            >
              Track My Requests
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
