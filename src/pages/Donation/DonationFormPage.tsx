import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  Check,
  CheckCircle2,
  CreditCard,
  Loader2,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { Seo } from '../../components/common/Seo';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { SafeImage } from '../../components/common/SafeImage';
import { IMAGES } from '../../data/images';
import { formatINR } from '../../utils/format';
import { donationApi } from '../../services/poojanApi';
import { openCashfreeCheckout } from '../../services/cashfreeCheckout';
import type { DonationCategory, DonationCreateInput, DonationAmountOption } from '../../types/donation';

const PREDEFINED_AMOUNTS: DonationAmountOption[] = [
  { label: '₹501', value: 501, isCustom: false },
  { label: '₹1,001', value: 1001, isCustom: false },
  { label: '₹5,001', value: 5001, isCustom: false },
  { label: '₹11,000', value: 11000, isCustom: false },
  { label: '₹21,000', value: 21000, isCustom: false },
  { label: 'Custom Amount', value: 0, isCustom: true },
];

const donationSchema = z.object({
  category: z.string().min(1, 'Please select a donation category.'),
  firstName: z.string().trim().min(2, 'First name is required.'),
  lastName: z.string().trim().min(2, 'Last name is required.'),
  email: z.string().trim().email('Please enter a valid email address.'),
  mobile: z.string().trim().regex(/^[6-9]\d{9}$/, 'Please enter a valid 10-digit Indian mobile number.'),
  address: z.string().trim().optional(),
  city: z.string().trim().optional(),
  state: z.string().trim().optional(),
  pincode: z.string().trim().optional(),
  amount: z.number().positive('Amount must be greater than zero.'),
  customAmount: z.string().optional(),
  message: z.string().trim().optional(),
  consent: z.boolean().refine((val) => val === true, 'You must consent to the donation terms.'),
});

type DonationFormValues = z.infer<typeof donationSchema>;

const STEPS = [
  { id: 'category', label: 'Select Category' },
  { id: 'details', label: 'Personal Details' },
  { id: 'amount', label: 'Donation Amount' },
  { id: 'review', label: 'Review & Confirm' },
];

export function DonationFormPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const [categories, setCategories] = useState<DonationCategory[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoriesError, setCategoriesError] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<DonationCategory | null>(null);
  const [selectedAmount, setSelectedAmount] = useState<DonationAmountOption>(PREDEFINED_AMOUNTS[0]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [amountConfig, setAmountConfig] = useState<{ minAmount: number; maxAmount: number }>({
    minAmount: 501,
    maxAmount: 210000,
  });

  const {
    register,
    handleSubmit,
    setValue,
    trigger,
    watch,
    formState: { errors, isSubmitting: isFormSubmitting },
  } = useForm<DonationFormValues>({
    resolver: zodResolver(donationSchema),
    defaultValues: {
      category: '',
      firstName: '',
      lastName: '',
      email: '',
      mobile: '',
      address: '',
      city: '',
      state: '',
      pincode: '',
      amount: 501,
      customAmount: '',
      message: '',
      consent: false,
    },
  });

  const [step, setStep] = useState(1);
  const watched = watch();

  useEffect(() => {
    let cancelled = false;
    donationApi
      .listCategories()
      .then((res) => {
        if (!cancelled) {
          setCategories(res.data || []);
          setCategoriesLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setCategoriesLoading(false);
          setCategoriesError(err instanceof Error ? err.message : 'Failed to load donation categories.');
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    donationApi
      .getConfig()
      .then((res) => {
        if (!cancelled && res.data) setAmountConfig(res.data);
      })
      .catch(() => {
        // Keep defaults; backend remains authoritative.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const catParam = searchParams.get('category');
    if (catParam && categories.length > 0) {
      const found = categories.find((c) => c.slug === catParam || c.nameEnglish === catParam);
      if (found) {
        setSelectedCategory(found);
        setValue('category', found.id || found.slug || found.nameEnglish);
      }
    }
  }, [searchParams.get('category') ?? '', categories, setValue]);

  const amountOptions = useMemo<DonationAmountOption[]>(() => {
    const fromCategory = (selectedCategory?.suggestedAmounts || []).filter((n) => Number.isFinite(n) && n > 0);
    const base = fromCategory.length
      ? fromCategory.map((value) => ({ label: `₹${value.toLocaleString('en-IN')}`, value, isCustom: false }))
      : PREDEFINED_AMOUNTS.filter((o) => !o.isCustom);
    return [...base, { label: 'Custom Amount', value: 0, isCustom: true }];
  }, [selectedCategory]);

  const amountValue = useMemo(() => {
    if (selectedAmount.isCustom) {
      const parsed = Number(watched.customAmount);
      return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
    }
    return selectedAmount.value;
  }, [selectedAmount, watched.customAmount]);

  const isAmountValid = useMemo(() => {
    if (!amountValue) return false;
    return amountValue >= amountConfig.minAmount && amountValue <= amountConfig.maxAmount;
  }, [amountValue, amountConfig]);

  const canProceed = useMemo(() => {
    if (step === 1) return Boolean(selectedCategory);
    if (step === 2) return Boolean(watched.firstName?.trim() && watched.lastName?.trim() && watched.email?.trim() && watched.mobile?.trim());
    if (step === 3) return isAmountValid;
    if (step === 4) return true;
    return false;
  }, [step, selectedCategory, watched.firstName, watched.lastName, watched.email, watched.mobile, isAmountValid]);

  const totalAmount = useMemo(() => amountValue ?? 0, [amountValue]);

  const handleCategorySelect = (cat: DonationCategory) => {
    setSelectedCategory(cat);
    setValue('category', cat.id || cat.slug || cat.nameEnglish);
    setStep(2);
  };

  const handleAmountSelect = (option: DonationAmountOption) => {
    setSelectedAmount(option);
    if (!option.isCustom) {
      setValue('customAmount', '');
      setValue('amount', option.value);
    }
  };

  const goToAmountStep = async () => {
    const ok = await trigger(['firstName', 'lastName', 'email', 'mobile', 'address', 'city', 'state', 'pincode', 'message']);
    if (ok) setStep(3);
  };

  const goToReviewStep = async () => {
    if (!isAmountValid) {
      setSubmitError(`Please enter an amount between ₹${amountConfig.minAmount.toLocaleString('en-IN')} and ₹${amountConfig.maxAmount.toLocaleString('en-IN')}.`);
      return;
    }
    setSubmitError('');
    setValue('amount', amountValue ?? 0);
    const ok = await trigger(['amount']);
    if (ok) setStep(4);
  };

  const onSubmit = async (values: DonationFormValues) => {
    setSubmitError('');
    setIsSubmitting(true);

    try {
      const finalAmount = selectedAmount.isCustom ? Number(values.customAmount ?? '') : values.amount;
      if (!Number.isFinite(finalAmount) || finalAmount < amountConfig.minAmount || finalAmount > amountConfig.maxAmount) {
        setSubmitError(`Please enter an amount between ₹${amountConfig.minAmount.toLocaleString('en-IN')} and ₹${amountConfig.maxAmount.toLocaleString('en-IN')}.`);
        return;
      }

      const payload: DonationCreateInput = {
        category: values.category,
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        email: values.email.trim(),
        mobile: values.mobile.trim(),
        address: values.address?.trim() || '',
        city: values.city?.trim() || '',
        state: values.state?.trim() || '',
        pincode: values.pincode?.trim() || '',
        amount: finalAmount,
        message: values.message?.trim() || '',
        consent: values.consent,
      };

      const res = await donationApi.createDonation(payload);
      const { donationReference, paymentSessionId, checkoutMode } = res.data;

      const checkout = await openCashfreeCheckout({
        paymentSessionId,
        checkoutMode: checkoutMode as 'sandbox' | 'production',
      });

      if (checkout.outcome === 'REDIRECTED') return;

      if (checkout.outcome === 'CANCELLED_OR_ERROR') {
        setSubmitError(checkout.message || 'Payment was cancelled or failed. Your donation was not completed — please try again.');
        return;
      }

      navigate(`/donation/pending?reference=${encodeURIComponent(donationReference)}`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to create donation. Please try again.';
      setSubmitError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF9F0]">
      <Seo
        title="Donation Form | Ujjayini Puja"
        description="Make a secure donation to Ujjayini Puja. Support Gau Seva, Annadan, Education, Mandir Development, or Religious Seva."
        path="/donation/form"
      />
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Donation', to: '/donation' }, { label: 'Donate' }]} />
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center mb-8">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#35251D]">
            {step === 1 ? 'Choose a Cause' : step === 2 ? 'Your Details' : step === 3 ? 'Donation Amount' : 'Review & Donate'}
          </h1>
          <p className="text-[#665045] mt-2">{selectedCategory ? selectedCategory.nameEnglish : ''}</p>
        </div>

          {/* Stepper */}
          <div className="mb-8">
            <div className="flex items-center justify-between">
              {STEPS.map((s, idx) => {
                const done = idx < step - 1;
                const active = idx === step - 1;
                return (
                  <div key={s.id} className="flex flex-col items-center gap-2 relative">
                    {!done && idx < STEPS.length - 1 && (
                      <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-full h-0.5 bg-[#E5DDD0]" />
                    )}
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                        done
                          ? 'bg-emerald-600 text-white'
                          : active
                          ? 'bg-[#E87516] text-white ring-2 ring-[#E87516]/30'
                          : 'bg-[#FAF7F2] text-[#665045] border border-[#E5DDD0]'
                      }`}
                    >
                      {done ? <Check className="w-4 h-4" /> : idx + 1}
                    </div>
                    <span className={`text-xs font-medium ${done || active ? 'text-[#701F27]' : 'text-[#665045]'}`}>
                      {s.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {submitError && (
            <div className="mb-6 rounded-xl bg-rose-50 border border-rose-200 p-4">
              <p className="text-rose-800 text-sm">{submitError}</p>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
            {/* STEP 1: Category Selection */}
            {step === 1 && (
              <div className="bg-white border border-[#E5DDD0] rounded-2xl p-6 sm:p-8 space-y-6">
                <div>
                  <h2 className="font-display text-xl font-semibold text-[#35251D]">Select Donation Category</h2>
                  <p className="text-[#665045] text-sm mt-1">
                    Choose the sacred cause you wish to support. Your contribution will directly support this category.
                  </p>
                </div>

                {categoriesLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin text-[#E87516]" />
                  </div>
                ) : categoriesError ? (
                  <div className="text-center py-8 text-rose-700">{categoriesError}</div>
                ) : categories.length === 0 ? (
                  <div className="text-center py-8 text-[#665045]">No donation categories available at the moment.</div>
                ) : (
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {categories.map((cat) => {
                      const active = selectedCategory?.id === cat.id || selectedCategory?.slug === cat.slug;
                      return (
                        <button
                          key={cat.id || cat.slug}
                          type="button"
                          onClick={() => handleCategorySelect(cat)}
                          className={`group relative p-4 rounded-xl border transition-all cursor-pointer ${
                            active
                              ? 'border-[#E87516] bg-[#FFF9F0] ring-1 ring-[#E87516]/30'
                              : 'border-[#E8D9C3] bg-white hover:border-[#701F27]/50'
                          }`}
                        >
                          <div className="h-32 rounded-lg overflow-hidden mb-3 border border-[#E5DDD0] bg-[#FAF7F2]">
                            <SafeImage
                              src={cat.image || IMAGES.heroTemple}
                              alt={cat.nameEnglish}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                          </div>
                          <h3 className="font-display text-base font-bold text-[#35251D] mb-1">{cat.nameEnglish}</h3>
                          <span className="font-devanagari text-xs text-[#701F27] block mb-2">{cat.nameHindi}</span>
                          <p className="text-xs text-[#665045] line-clamp-2">
                            {cat.descriptionEnglish || cat.descriptionHindi || ''}
                          </p>
                          {active && (
                            <div className="absolute inset-0 flex items-center justify-center bg-black/20 backdrop-blur-sm">
                              <CheckCircle2 className="w-8 h-8 text-[#E87516]" />
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* STEP 2: Personal Details */}
            {step === 2 && (
              <div className="bg-white border border-[#E5DDD0] rounded-2xl p-6 sm:p-8 space-y-6">
                <div>
                  <h2 className="font-display text-xl font-semibold text-[#35251D]">Personal Details</h2>
                  <p className="text-[#665045] text-sm mt-1">
                    Enter your information so we can acknowledge your donation and send you a receipt.
                  </p>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label htmlFor="firstName" className="block text-sm font-medium text-[#35251D] mb-1">
                      First Name <span className="text-rose-700">*</span>
                    </label>
                    <input
                      id="firstName"
                      {...register('firstName')}
                      placeholder="Enter first name"
                      className={`w-full px-3.5 py-2.5 rounded-lg border bg-[#FAF7F2] text-sm ${
                        errors.firstName ? 'border-rose-500' : 'border-[#E5DDD0]'
                      }`}
                    />
                    {errors.firstName && <p className="text-xs text-rose-700 mt-1">{errors.firstName.message}</p>}
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="lastName" className="block text-sm font-medium text-[#35251D] mb-1">
                      Last Name <span className="text-rose-700">*</span>
                    </label>
                    <input
                      id="lastName"
                      {...register('lastName')}
                      placeholder="Enter last name"
                      className={`w-full px-3.5 py-2.5 rounded-lg border bg-[#FAF7F2] text-sm ${
                        errors.lastName ? 'border-rose-500' : 'border-[#E5DDD0]'
                      }`}
                    />
                    {errors.lastName && <p className="text-xs text-rose-700 mt-1">{errors.lastName.message}</p>}
                  </div>

                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-[#35251D] mb-1">
                      Email Address <span className="text-rose-700">*</span>
                    </label>
                    <input
                      id="email"
                      type="email"
                      {...register('email')}
                      placeholder="devotee@sosapient.in"
                      className={`w-full px-3.5 py-2.5 rounded-lg border bg-[#FAF7F2] text-sm ${
                        errors.email ? 'border-rose-500' : 'border-[#E5DDD0]'
                      }`}
                    />
                    {errors.email && <p className="text-xs text-rose-700 mt-1">{errors.email.message}</p>}
                  </div>

                  <div>
                    <label htmlFor="mobile" className="block text-sm font-medium text-[#35251D] mb-1">
                      Mobile Number <span className="text-rose-700">*</span>
                    </label>
                    <input
                      id="mobile"
                      type="tel"
                      {...register('mobile')}
                      placeholder="9876543210"
                      className={`w-full px-3.5 py-2.5 rounded-lg border bg-[#FAF7F2] text-sm ${
                        errors.mobile ? 'border-rose-500' : 'border-[#E5DDD0]'
                      }`}
                    />
                    {errors.mobile && <p className="text-xs text-rose-700 mt-1">{errors.mobile.message}</p>}
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="address" className="block text-sm font-medium text-[#35251D] mb-1">
                      Address (Optional)
                    </label>
                    <input
                      id="address"
                      {...register('address')}
                      placeholder="Street address"
                      className="w-full px-3.5 py-2.5 rounded-lg border bg-[#FAF7F2] text-sm border-[#E5DDD0]"
                    />
                  </div>

                  <div>
                    <label htmlFor="city" className="block text-sm font-medium text-[#35251D] mb-1">
                      City (Optional)
                    </label>
                    <input
                      id="city"
                      {...register('city')}
                      placeholder="City"
                      className="w-full px-3.5 py-2.5 rounded-lg border bg-[#FAF7F2] text-sm border-[#E5DDD0]"
                    />
                  </div>

                  <div>
                    <label htmlFor="state" className="block text-sm font-medium text-[#35251D] mb-1">
                      State (Optional)
                    </label>
                    <input
                      id="state"
                      {...register('state')}
                      placeholder="State"
                      className="w-full px-3.5 py-2.5 rounded-lg border bg-[#FAF7F2] text-sm border-[#E5DDD0]"
                    />
                  </div>

                  <div>
                    <label htmlFor="pincode" className="block text-sm font-medium text-[#35251D] mb-1">
                      PIN Code (Optional)
                    </label>
                    <input
                      id="pincode"
                      {...register('pincode')}
                      placeholder="PIN code"
                      className="w-full px-3.5 py-2.5 rounded-lg border bg-[#FAF7F2] text-sm border-[#E5DDD0]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="message" className="block text-sm font-medium text-[#35251D] mb-1">
                      Personal Message / Prayer (Optional)
                    </label>
                    <textarea
                      id="message"
                      {...register('message')}
                      rows={3}
                      placeholder="Write a prayer or special instruction..."
                      className="w-full px-3.5 py-2.5 rounded-lg border bg-[#FAF7F2] text-sm border-[#E5DDD0]"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* STEP 3: Donation Amount */}
            {step === 3 && (
              <div className="bg-white border border-[#E5DDD0] rounded-2xl p-6 sm:p-8 space-y-6">
                <div>
                  <h2 className="font-display text-xl font-semibold text-[#35251D]">Donation Amount</h2>
                  <p className="text-[#665045] text-sm mt-1">
                    Select a predefined amount or enter a custom amount. Minimum ₹{amountConfig.minAmount.toLocaleString('en-IN')}, maximum ₹{amountConfig.maxAmount.toLocaleString('en-IN')}.
                  </p>
                </div>

                <div className="grid sm:grid-cols-3 lg:grid-cols-5 gap-3">
                  {amountOptions.map((opt) => {
                    const active = selectedAmount.value === opt.value && selectedAmount.isCustom === opt.isCustom;
                    return (
                      <button
                        key={`${opt.label}-${opt.value}`}
                        type="button"
                        onClick={() => handleAmountSelect(opt)}
                        className={`px-4 py-3 rounded-xl border text-center transition-all ${
                          active
                            ? 'bg-[#FFF9F0] border-[#E87516] text-[#E87516] ring-1 ring-[#E87516]/30'
                            : 'bg-white border-[#E5DDD0] text-[#35251D] hover:border-[#701F27]/50'
                        }`}
                      >
                        <span className="font-display font-bold text-lg">{opt.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="border rounded-xl p-4 bg-[#FAF7F2]">
                  <label htmlFor="customAmount" className="block text-sm font-medium text-[#35251D] mb-2">
                    Custom Amount (₹)
                  </label>
                  <div className="flex items-center gap-2">
                    <span className="text-[#701F27] font-semibold">₹</span>
                    <input
                      id="customAmount"
                      type="text"
                      inputMode="numeric"
                      {...register('customAmount')}
                      placeholder="Enter amount"
                      className="flex-1 px-3.5 py-2.5 rounded-lg border bg-white text-sm border-[#E5DDD0]"
                    />
                  </div>
                  {!isAmountValid && selectedAmount.isCustom && watched.customAmount && (
                    <p className="text-xs text-rose-700 mt-1">
                      Please enter a valid amount between ₹{amountConfig.minAmount.toLocaleString('en-IN')} and ₹{amountConfig.maxAmount.toLocaleString('en-IN')}.
                    </p>
                  )}
                </div>

                <div className="bg-[#FBF2E4] border border-[#E8D9C3] rounded-xl p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[#665045] text-sm">Total Donation Amount</span>
                    <span className="font-display text-2xl font-bold text-[#701F27] tabular-nums">
                      {formatINR(totalAmount)}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 4: Review */}
            {step === 4 && (
              <div className="bg-white border border-[#E5DDD0] rounded-2xl p-6 sm:p-8 space-y-6">
                <div>
                  <h2 className="font-display text-xl font-semibold text-[#35251D]">Review Your Donation</h2>
                  <p className="text-[#665045] text-sm mt-1">
                    Please review your donation details before proceeding to payment.
                  </p>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-[#665045] uppercase tracking-wider font-medium">Donor Name</p>
                    <p className="text-[#35251D] font-medium">
                      {watched.firstName} {watched.lastName}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#665045] uppercase tracking-wider font-medium">Email</p>
                    <p className="text-[#35251D] font-medium">{watched.email}</p>
                  </div>
                  <div>
                    <p className="text-xs text-[#665045] uppercase tracking-wider font-medium">Mobile</p>
                    <p className="text-[#35251D] font-medium">{watched.mobile}</p>
                  </div>
                  <div className="sm:col-span-2">
                    <p className="text-xs text-[#665045] uppercase tracking-wider font-medium">Category</p>
                    <p className="text-[#35251D] font-medium">
                      {selectedCategory?.nameEnglish || '—'} ({selectedCategory?.nameHindi || ''})
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#665045] uppercase tracking-wider font-medium">Amount</p>
                    <p className="text-[#35251D] font-bold text-lg tabular-nums">{formatINR(totalAmount)}</p>
                  </div>
                  {watched.message && (
                    <div className="sm:col-span-2">
                      <p className="text-xs text-[#665045] uppercase tracking-wider font-medium">Your Message</p>
                      <p className="text-[#35251D] font-medium">{watched.message}</p>
                    </div>
                  )}
                </div>

                <div className="rounded-xl border border-[#E5DDD0] bg-[#FAF7F2] p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[#665045] text-sm">Total Payable</span>
                    <span className="font-display text-xl font-bold text-[#701F27] tabular-nums">
                      {formatINR(totalAmount)}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <input
                    id="consent"
                    type="checkbox"
                    {...register('consent')}
                    className="w-4 h-4 rounded border-[#E5DDD0] text-[#E87516] focus:ring-[#E87516] bg-[#FAF7F2] mt-0.5"
                  />
                  <label htmlFor="consent" className="text-sm text-[#35251D] leading-relaxed">
                    I confirm that I have reviewed the donation details above and agree to the{' '}
                    <Link to="/privacy-policy" className="text-[#E87516] underline hover:text-[#C8600D]">
                      Privacy Policy
                    </Link>
                    . I authorize Ujjayini Puja to process this donation securely.
                  </label>
                </div>
                {errors.consent && <p className="text-xs text-rose-700 mt-1">{errors.consent.message}</p>}
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-4 pt-6 border-t border-[#E8D9C3]">
              {step > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    setStep(step - 1);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="px-6 py-3 rounded-lg border border-[#E5DDD0] bg-white text-[#35251D] font-semibold hover:bg-[#FAF7F2] transition-colors"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" /> Back
                </button>
              )}
              {step < 4 ? (
                <button
                  type="button"
                  onClick={step === 1 ? () => setStep(2) : step === 2 ? goToAmountStep : goToReviewStep}
                  disabled={!canProceed || isSubmitting || isFormSubmitting}
                  className={`px-8 py-3 rounded-lg text-white font-semibold transition-all disabled:opacity-50 ${
                    canProceed && !isSubmitting && !isFormSubmitting
                      ? 'bg-[#E87516] hover:bg-[#C8600D] shadow-lg shadow-[#E87516]/30'
                      : 'bg-[#E5DDD0] text-[#665045]'
                  }`}
                >
                  <span>
                    Continue <ArrowRight className="w-4 h-4 ml-2" />
                  </span>
                </button>
              ) : (
              <button
                type="submit"
                disabled={isSubmitting || isFormSubmitting}
                className={`px-8 py-3 rounded-lg text-white font-semibold transition-all disabled:opacity-50 ${
                  !isSubmitting && !isFormSubmitting
                    ? 'bg-[#E87516] hover:bg-[#C8600D] shadow-lg shadow-[#E87516]/30'
                    : 'bg-[#E5DDD0] text-[#665045]'
                }`}
              >
                {isSubmitting || isFormSubmitting ? (
                  <span>
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    Processing…
                  </span>
                ) : step === 4 ? (
                  <span>
                    Proceed to Donate <ArrowRight className="w-4 h-4 ml-2" />
                  </span>
                ) : (
                  <span>
                    Continue <ArrowRight className="w-4 h-4 ml-2" />
                  </span>
                )}
              </button>
              )}
            </div>
          </form>
        </div>
      </div>
    );
  }
