import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Flame,
  Heart,
  Loader2,
  MapPin,
  RotateCcw,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { Seo } from '../../components/common/Seo';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { SafeImage } from '../../components/common/SafeImage';
import { IMAGES } from '../../data/images';
import { formatINR } from '../../utils/format';
import { donationApi } from '../../services/poojanApi';
import type { DonationCategory } from '../../types/donation';

const PREDEFINED_AMOUNTS = [
  { label: '₹501', value: 501 },
  { label: '₹1,001', value: 1001 },
  { label: '₹5,001', value: 5001 },
  { label: '₹11,000', value: 11000 },
  { label: '₹21,000', value: 21000 },
];

export function DonationPage() {
  const [categories, setCategories] = useState<DonationCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;
    donationApi
      .listCategories()
      .then((res) => {
        if (!cancelled) setCategories(res.data || []);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load donation categories.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleDonate = (category: DonationCategory) => {
    navigate(`/donation/form?category=${encodeURIComponent(category.slug || category.nameEnglish || '')}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#FFF9F0]">
        <Loader2 className="w-8 h-8 animate-spin text-[#E87516]" />
        <p className="mt-4 text-[#665045]">Loading donation categories…</p>
      </div>
    );
  }

  return (
    <>
      <Seo
        title="Donation | Ujjayini Puja"
        description="Make a devotional donation to support Gau Seva, Annadan, Education, Mandir Development, and Religious Seva at Ujjayini Puja."
        path="/donation"
      />

      {/* Hero Section */}
      <section className="relative bg-[#701F27] text-white overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1583768201035-870270584078?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center opacity-20" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E87516]/20 text-[#F3E4BE] text-xs font-semibold mb-6">
            <Flame className="w-4 h-4" />
            दान करें · Donate
          </div>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight mb-6">
            Support Sacred Causes
          </h1>
          <p className="text-lg sm:text-xl text-[#F3E4BE]/90 max-w-2xl mx-auto mb-10">
            Your contribution fuels Gau Seva, Annadan, education, temple development, and religious
            services in the holy city of Ujjain. Every donation brings blessings of Mahakal.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/donation/form"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-[#E87516] hover:bg-[#C8600D] text-white font-semibold text-lg shadow-lg shadow-[#E87516]/30 transition-all"
            >
              Donate Now <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Introduction */}
      <section className="bg-[#FFF9F0] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#35251D] mb-4">
              Why Donate?
            </h2>
            <p className="text-[#665045] max-w-2xl mx-auto">
              In Hindu tradition, दान (Daan) is one of the noblest duties. Your donation supports
              the care of sacred cows, feeds the needy, educates underprivileged children, maintains
              temple infrastructure, and enables religious ceremonies.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                title: 'Sacred Duty',
                icon: <Star className="w-8 h-8 text-[#E87516]" />,
                text: 'Donation is considered a purifying act that brings spiritual merit and blessings.',
              },
              {
                title: 'Community Impact',
                icon: <Heart className="w-8 h-8 text-[#701F27]" />,
                text: 'Your contribution directly helps cows, the hungry, students, and temple devotees.',
              },
              {
                title: 'Transparent',
                icon: <ShieldCheck className="w-8 h-8 text-[#E87516]" />,
                text: 'Every donation is tracked, verified, and acknowledged with an official receipt.',
              },
            ].map((item, idx) => (
              <div key={item.title} className="bg-white border border-[#E5DDD0] rounded-2xl p-6 text-center hover:border-[#E87516]/50 transition-colors">
                <div className="w-12 h-12 rounded-full bg-[#FBF2E4] flex items-center justify-center mx-auto mb-4">
                  {item.icon}
                </div>
                <h3 className="font-display text-lg font-semibold text-[#35251D] mb-2">{item.title}</h3>
                <p className="text-[#665045] text-sm">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Category Grid */}
      <section className="bg-[#FAF7F2] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
            <div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#35251D]">
                Choose Your Cause
              </h2>
              <p className="text-[#665045] mt-2">
                Select a donation category that resonates with your intention.
              </p>
            </div>
          </div>

          {error ? (
            <div className="rounded-xl bg-rose-50 border border-rose-200 p-6 text-center">
              <p className="text-rose-800 text-sm">{error}</p>
            </div>
          ) : categories.length === 0 ? (
            <div className="rounded-xl bg-white border border-[#E5DDD0] p-12 text-center">
              <p className="text-[#665045] text-sm">No donation categories are available at the moment. Please check back soon.</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {categories.map((cat) => (
                <motion.div
                  key={cat.id || cat.slug}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ y: -4 }}
                  className="group bg-white border border-[#E5DDD0] rounded-2xl overflow-hidden hover:border-[#E87516]/50 transition-all cursor-pointer"
                  onClick={() => handleDonate(cat)}
                >
                  <div className="h-48 bg-[#FAF7F2] relative overflow-hidden">
                    <SafeImage
                      src={cat.image || IMAGES.heroTemple}
                      alt={cat.nameEnglish}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors" />
                    <div className="absolute top-4 left-4">
                      <span className="px-2.5 py-1 rounded-lg bg-[#701F27] text-white text-xs font-semibold uppercase">
                        {cat.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </div>
                  <div className="p-5">
                    <div className="flex items-start gap-2 mb-2">
                      <h3 className="font-display text-lg font-bold text-[#35251D]">{cat.nameEnglish}</h3>
                      <span className="font-devanagari text-sm text-[#701F27]">{cat.nameHindi}</span>
                    </div>
                    <p className="text-[#665045] text-sm mb-4 line-clamp-3">
                      {cat.descriptionEnglish || cat.descriptionHindi || 'Support this sacred cause with your generous contribution.'}
                    </p>
                    <div className="flex items-center justify-between pt-4 border-t border-[#EFE6D8]">
                      <span className="text-xs font-medium text-[#665045]">
                        {formatINR(cat.suggestedAmounts?.length ? Math.min(...cat.suggestedAmounts) : PREDEFINED_AMOUNTS[0].value)} starting
                      </span>
                      <span className="text-[#E87516] font-semibold text-sm">Donate Now →</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-[#FFF9F0] py-16 border-t border-[#E8D9C3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#35251D]">
              How Your Donation Helps
            </h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: '1',
                title: 'Select Cause',
                desc: 'Choose from Gau Seva, Annadan, Education, Mandir Development, Religious Seva, or General donation.',
              },
              {
                step: '2',
                title: 'Enter Details',
                desc: 'Fill in your personal information securely. No account required.',
              },
              {
                step: '3',
                title: 'Complete Payment',
                desc: 'Pay safely via Cashfree and receive an official donation receipt.',
              },
            ].map((item) => (
              <div key={item.title} className="text-center">
                <div className="w-10 h-10 rounded-full bg-[#701F27] flex items-center justify-center mx-auto mb-4 text-white font-bold">
                  {item.step}
                </div>
                <h3 className="font-display text-lg font-semibold text-[#35251D] mb-2">{item.title}</h3>
                <p className="text-[#665045] text-sm">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
