import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { addDays, format } from 'date-fns';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Banknote,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  Download,
  History,
  Loader2,
  MessageCircle,
  Printer,
  RefreshCw,
  ShieldCheck,
  Trash2,
  XCircle,
} from 'lucide-react';
import { Seo } from '../../components/common/Seo';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { BookingCalendar } from '../../components/booking/BookingCalendar';
import { SafeImage } from '../../components/common/SafeImage';
import { ALL_PUJAS } from '../../data/pujas';
import { BUSINESS, buildWhatsAppUrl } from '../../config/business';
import {
  calculatePriceBreakdown,
  generateDemoBookingId,
  getSampleSlotAvailability,
} from '../../utils/booking';
import { formatINR } from '../../utils/format';
import { useAppContext } from '../../context/AppContext';
import { useUserAuth } from '../../auth/UserAuthContext';
import { useDataStore } from '../../context/DataStoreContext';
import type { BookingWorkflowStatus, DemoPaymentStatus, ManagedBooking } from '../../auth/authTypes';
import type { DemoBooking, DevoteeDetails, Puja, PujaMode, PujaPreferences, TimeSlot } from '../../types';
import type { PaymentChoice } from '../../types/payment';
import { PujaModeSelector } from '../../components/booking/PujaModeSelector';
import { PujaModeBadge } from '../../components/puja/PujaModeBadge';
import { BookingStatusBadge, PaymentStatusBadge } from '../../components/dashboard/StatusBadge';
import { bookingApi, paymentApi, pujaApi } from '../../services/poojanApi';
import { openCashfreeCheckout } from '../../services/cashfreeCheckout';
import { FRONTEND_URL } from '../../config/urls';
import {
  evaluateFrontendPaymentRule,
  formatPaymentMethodLabel,
  getAllowedPaymentChoices,
  isPaidStatus,
} from '../../utils/paymentRules';
import {
  getAvailableModes,
  getEffectiveModeConfig,
  getModeLabel,
  getModePackagePrice,
  getRemainingModeCapacity,
  validateBookingModeSelection,
} from '../../utils/pujaMode';

const devoteeSchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter the devotee full name.'),
  mobile: z
    .string()
    .trim()
    .regex(/^[+\d\s-]{8,15}$/, 'Enter a valid mobile number (8–15 digits).'),
  whatsapp: z
    .string()
    .trim()
    .regex(/^[+\d\s-]{8,15}$/, 'Enter a valid WhatsApp number (8–15 digits).'),
  email: z.string().trim().email('Please enter a valid email address.'),
  gender: z.string().optional(),
  gotra: z.string().optional(),
  city: z.string().trim().min(2, 'Please enter your city.'),
  state: z.string().trim().min(2, 'Please enter your state or region.'),
  country: z.string().trim().min(2, 'Please enter your country.'),
});

type DevoteeFormValues = z.infer<typeof devoteeSchema>;

const STEPS = [
  'Select Puja',
  'Select Date',
  'Devotee Details',
  'Preferences',
  'Summary',
  'Confirmation',
];

export function BookingPage() {
  const { user } = useUserAuth();
  const {
    pujas: livePujas,
    bookings: managedBookings,
    settings,
    createBooking,
    upsertBookingFromServer,
  } = useDataStore();
  const catalog = livePujas.length > 0 ? livePujas : ALL_PUJAS;
  const [apiPuja, setApiPuja] = useState<Puja | null>(null);
  const [apiPujaLoading, setApiPujaLoading] = useState(false);

  // No pujas available — render empty state before touching catalog[0]
  if (catalog.length === 0 && !apiPujaLoading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-6">
        <h2 className="text-2xl font-display font-bold text-[#35251D] mb-2">
          No Pujas Available
        </h2>
        <p className="text-[#665045] mb-6">
          There are currently no pujas available for booking. Please check back later or contact our team.
        </p>
        <Link to="/" className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#E87516] text-white font-medium hover:bg-[#C8600D]">
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </Link>
      </div>
    );
  }

  const [searchParams, setSearchParams] = useSearchParams();
  const initialPujaSlug = searchParams.get('puja') ?? catalog[0]?.slug ?? '';
  const initialPuja =
    catalog.find((p) => p.slug === initialPujaSlug) ??
    apiPuja ??
    catalog[0] ??
    null;
  const initialPkgParam = searchParams.get('package');
  const initialPkg =
    initialPuja?.packages.find((p) => p.id === initialPkgParam) ??
    initialPuja?.packages.find((p) => p.recommended) ??
    initialPuja?.packages[0] ??
    catalog[0]?.packages.find((p) => p.id === initialPkgParam) ??
    catalog[0]?.packages.find((p) => p.recommended) ??
    catalog[0]?.packages[0] ??
    null;

  const { bookings, addBooking, clearBookings, showToast } = useAppContext();

  const [step, setStep] = useState(1);
  const [pujaSlug, setPujaSlug] = useState(initialPujaSlug);
  const [packageId, setPackageId] = useState(initialPkg?.id ?? '');
  const [pujaMode, setPujaMode] = useState<PujaMode | null>(null);
  const [modeError, setModeError] = useState('');
  const [streamingPlatform, setStreamingPlatform] = useState('Google Meet');
  const [paymentMethod, setPaymentMethod] = useState<PaymentChoice>('CASHFREE');
  const [confirmedMode, setConfirmedMode] = useState<PujaMode | null>(null);
  const [confirmedLocation, setConfirmedLocation] = useState('');
  const [bookingSubmitError, setBookingSubmitError] = useState('');
  const [selectedDate, setSelectedDate] = useState(format(addDays(new Date(), 3), 'yyyy-MM-dd'));
  const [timeSlot, setTimeSlot] = useState<TimeSlot>('Morning');
  const [confirmedBooking, setConfirmedBooking] = useState<DemoBooking | null>(null);

  // Fetch puja from backend API when not in local catalog (e.g. newly created via Admin Panel)
  useEffect(() => {
    let cancelled = false;
    const fetchPuja = async () => {
      const local = catalog.find((p) => p.slug === pujaSlug);
      if (local) {
        setApiPuja(null);
        setApiPujaLoading(false);
        return;
      }
      setApiPujaLoading(true);
      try {
        const res = await pujaApi.getBySlug(pujaSlug);
        if (!cancelled) {
          setApiPuja(res.data as unknown as Puja);
          setApiPujaLoading(false);
        }
      } catch {
        if (!cancelled) {
          setApiPuja(null);
          setApiPujaLoading(false);
        }
      }
    };
    if (pujaSlug) {
      void fetchPuja();
    }
    return () => {
      cancelled = true;
    };
  }, [pujaSlug, catalog, pujaApi]);

  const [confirmedMeta, setConfirmedMeta] = useState<{
    bookingStatus: BookingWorkflowStatus;
    paymentStatus: DemoPaymentStatus;
    paymentMethod: PaymentChoice;
    orderId?: string;
    paymentRecordId?: string;
    transactionRef?: string;
    failureReason?: string;
    environment?: 'SANDBOX' | 'PRODUCTION';
    backendOnline: boolean;
    cashfreeConfigured: boolean;
  } | null>(null);
  const [gatewayState, setGatewayState] = useState<{
    checked: boolean;
    online: boolean;
    configured: boolean;
    environment: 'SANDBOX' | 'PRODUCTION';
  }>({ checked: false, online: false, configured: false, environment: 'SANDBOX' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isVerifyingReturn, setIsVerifyingReturn] = useState(false);
  const returnCheckRef = useRef<string | null>(null);
  const [showHistory, setShowHistory] = useState(false);

  const [preferences, setPreferences] = useState<PujaPreferences>({
    devoteeCount: 2,
    priestPreference: 'No Preference',
    locationPreference: 'Temple Courtyard (Ujjain)',
    specialRequirements: '',
    additionalInstructions: '',
  });

  const userFullName = user ? `${user.firstName} ${user.lastName}` : '';
  const [devoteeSnapshot, setDevoteeSnapshot] = useState<DevoteeDetails>({
    fullName: userFullName,
    mobile: user?.mobile ?? '',
    whatsapp: user?.mobile ?? '',
    email: user?.email ?? '',
    gender: '',
    gotra: '',
    city: '',
    state: '',
    country: 'India',
  });

  const {
    register,
    handleSubmit,
    getValues,
    setValue,
    formState: { errors },
  } = useForm<DevoteeFormValues>({
    resolver: zodResolver(devoteeSchema),
    defaultValues: {
      fullName: userFullName,
      mobile: user?.mobile ?? '',
      whatsapp: user?.mobile ?? '',
      email: user?.email ?? '',
      gender: '',
      gotra: '',
      city: '',
      state: '',
      country: 'India',
    },
  });

  const selectedPuja = useMemo(
    () => catalog.find((p) => p.slug === pujaSlug) ?? apiPuja ?? catalog[0],
    [catalog, pujaSlug, apiPuja]
  );

  // Waiting for API to resolve a puja not yet in the local catalog
  if (!selectedPuja) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-6">
        <Loader2 className="w-8 h-8 animate-spin mb-3 text-[#E87516]" />
        <p className="text-sm text-[#665045]">Loading puja details…</p>
      </div>
    );
  }

  const selectedPackage = useMemo(() => {
    if (selectedPuja.packages.length > 0) {
      return (
        selectedPuja.packages.find((p) => p.id === packageId) ??
        selectedPuja.packages.find((p) => p.recommended) ??
        selectedPuja.packages[0]
      );
    }
    // Direct booking fallback when puja has no configured packages
    return {
      id: 'direct',
      name: 'Direct Booking',
      subtitle: 'Standard booking',
      price: selectedPuja.startingPrice,
      pandits: '1 Vedic Pandit',
      duration: selectedPuja.duration,
      samagriIncluded: true,
      includes: [],
      recommended: true,
    };
  }, [selectedPuja, packageId]);

  const modeConfig = useMemo(() => getEffectiveModeConfig(selectedPuja), [selectedPuja]);
  const availableModes = useMemo(() => getAvailableModes(selectedPuja), [selectedPuja]);

  const onlineRemaining = useMemo(
    () => getRemainingModeCapacity(selectedPuja, managedBookings, 'ONLINE', selectedDate),
    [selectedPuja, managedBookings, selectedDate]
  );
  const offlineRemaining = useMemo(
    () => getRemainingModeCapacity(selectedPuja, managedBookings, 'OFFLINE', selectedDate),
    [selectedPuja, managedBookings, selectedDate]
  );

  const effectivePackagePrice = useMemo(() => {
    if (!pujaMode) return selectedPackage.price;
    return getModePackagePrice(selectedPuja, selectedPackage, pujaMode);
  }, [selectedPuja, selectedPackage, pujaMode]);

  const priceBreakdown = useMemo(
    () =>
      calculatePriceBreakdown(
        effectivePackagePrice,
        pujaMode === 'OFFLINE' ? preferences.devoteeCount : 1,
        settings.taxRatePercent / 100,
        pujaMode === 'ONLINE' ? Math.min(151, settings.arrangementFeeInr) : settings.arrangementFeeInr
      ),
    [effectivePackagePrice, pujaMode, preferences.devoteeCount, settings.taxRatePercent, settings.arrangementFeeInr]
  );

  const slots = useMemo(
    () =>
      getSampleSlotAvailability(selectedDate).map((s) => ({
        ...s,
        available: s.available && modeConfig.availableTimeSlots.includes(s.slot),
      })),
    [selectedDate, modeConfig.availableTimeSlots]
  );

  const allowedPaymentChoices = useMemo(() => getAllowedPaymentChoices(pujaMode), [pujaMode]);

  useEffect(() => {
    let active = true;
    paymentApi.probeAvailability().then((status) => {
      if (active) {
        setGatewayState({ checked: true, ...status });
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Auto-reset paymentMethod to CASHFREE whenever Online Puja is chosen
  useEffect(() => {
    if (pujaMode === 'ONLINE' && paymentMethod !== 'CASHFREE') {
      setPaymentMethod('CASHFREE');
    }
  }, [pujaMode, paymentMethod]);

  const toDemoBookingSnapshot = (authoritative: ManagedBooking): DemoBooking => ({
    bookingId: authoritative.bookingId,
    createdAt: authoritative.createdAt,
    pujaSlug: authoritative.pujaSlug,
    pujaName: authoritative.pujaName,
    packageId: authoritative.packageId,
    packageName: authoritative.packageName,
    basePrice: authoritative.baseAmount,
    convenienceFee: authoritative.arrangementFee,
    sampleTax: authoritative.taxAmount,
    totalAmount: authoritative.amount,
    date: authoritative.preferredDate,
    timeSlot: authoritative.preferredTime,
    devotee: {
      fullName: authoritative.devoteeDetails.fullName,
      mobile: authoritative.devoteeDetails.mobile,
      whatsapp: authoritative.devoteeDetails.whatsapp,
      email: authoritative.devoteeDetails.email,
      gender: '',
      gotra: authoritative.devoteeDetails.gotra ?? '',
      city: authoritative.devoteeDetails.city,
      state: authoritative.devoteeDetails.state,
      country: authoritative.devoteeDetails.country,
    },
    preferences: {
      ...preferences,
      devoteeCount: authoritative.devoteeDetails.devoteeCount,
      locationPreference:
        authoritative.pujaMode === 'ONLINE'
          ? 'Online Sankalp Participation'
          : preferences.locationPreference,
    },
    status: isPaidStatus(authoritative.paymentStatus)
      ? 'Payment Verified & Confirmed'
      : authoritative.paymentMethod === 'CASH'
      ? 'Pending Review (Cash Due)'
      : 'Awaiting Cashfree Payment',
  });

  // Handle redirect return from Cashfree checkout (?payment_order_id=...)
  useEffect(() => {
    const returnOrderId = searchParams.get('payment_order_id') || searchParams.get('order_id');
    if (!returnOrderId || !user || returnCheckRef.current === returnOrderId) return;
    returnCheckRef.current = returnOrderId;

    setIsVerifyingReturn(true);
    setBookingSubmitError('');
    paymentApi
      .verifyOrder(returnOrderId, 'USER')
      .then((res) => {
        const { booking: serverBooking, payment, verified, outcomeStatus, failureReason } = res.data;
        if (serverBooking) {
          upsertBookingFromServer(serverBooking);
          setConfirmedMode(serverBooking.pujaMode ?? 'ONLINE');
          setConfirmedLocation(
            serverBooking.pujaMode === 'ONLINE'
              ? 'Online Video Session'
              : serverBooking.offlineDetails?.locationDetails ?? serverBooking.devoteeDetails.locationPreference
          );
          setConfirmedBooking(toDemoBookingSnapshot(serverBooking));
          setConfirmedMeta({
            bookingStatus: serverBooking.status,
            paymentStatus: outcomeStatus as DemoPaymentStatus,
            paymentMethod: 'CASHFREE',
            orderId: payment.orderId,
            paymentRecordId: payment.id,
            transactionRef: payment.transactionReference || payment.cfPaymentId,
            failureReason,
            environment: payment.gatewayEnvironment === 'PRODUCTION' ? 'PRODUCTION' : 'SANDBOX',
            backendOnline: true,
            cashfreeConfigured: true,
          });
          setStep(6);
          if (verified) {
            showToast({
              type: 'success',
              title: 'Payment Verified',
              description: `Booking ${serverBooking.bookingId} is confirmed via Cashfree.`,
            });
          } else {
            showToast({
              type: 'error',
              title: outcomeStatus === 'PENDING' ? 'Payment Pending' : 'Payment Not Completed',
              description: failureReason || 'Your booking is not confirmed yet. You can retry payment.',
            });
          }
        }
        const next = new URLSearchParams(searchParams);
        next.delete('payment_order_id');
        next.delete('order_id');
        setSearchParams(next, { replace: true });
      })
      .catch((err) => {
        const message = err instanceof Error ? err.message : 'Unable to verify payment status with server.';
        setBookingSubmitError(message);
        showToast({ type: 'error', title: 'Verification Error', description: message });
      })
      .finally(() => setIsVerifyingReturn(false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, user]);

  const handlePujaChange = (slug: string) => {
    const next = catalog.find((p) => p.slug === slug);
    if (!next) {
      // Not in local catalog — set slug and let the API effect fetch it
      setPujaSlug(slug);
      setPujaMode(null);
      setPaymentMethod('CASHFREE');
      setModeError('');
      setBookingSubmitError('');
      return;
    }
    setPujaSlug(next.slug);
    setPujaMode(null);
    setPaymentMethod('CASHFREE');
    setModeError('');
    setBookingSubmitError('');
    const rec = next.packages.find((p) => p.recommended) ?? next.packages[0];
    setPackageId(rec?.id ?? 'direct');
  };

  const handleDateSelect = (iso: string) => {
    setSelectedDate(iso);
    const nextSlots = getSampleSlotAvailability(iso);
    const currentStillOpen = nextSlots.find((s) => s.slot === timeSlot && s.available);
    if (!currentStillOpen) {
      const firstOpen = nextSlots.find((s) => s.available);
      if (firstOpen) setTimeSlot(firstOpen.slot);
    }
  };

  const onDevoteeSubmit = (values: DevoteeFormValues) => {
    setDevoteeSnapshot({
      fullName: values.fullName,
      mobile: values.mobile,
      whatsapp: values.whatsapp,
      email: values.email,
      gender: values.gender ?? '',
      gotra: values.gotra ?? '',
      city: values.city,
      state: values.state,
      country: values.country,
    });
    setStep(4);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const runCashfreeVerificationAndFinish = async (
    orderId: string,
    fallbackBooking: ManagedBooking,
    paymentRecordId?: string,
    env?: 'SANDBOX' | 'PRODUCTION'
  ) => {
    const verifyRes = await paymentApi.verifyOrder(orderId, 'USER');
    const { booking: serverBooking, payment, verified, outcomeStatus, failureReason } = verifyRes.data;
    const finalBooking = serverBooking || fallbackBooking;
    upsertBookingFromServer(finalBooking);
    const snap = toDemoBookingSnapshot(finalBooking);
    setConfirmedMode(finalBooking.pujaMode ?? pujaMode);
    setConfirmedLocation(
      finalBooking.pujaMode === 'ONLINE'
        ? 'Online Video Session'
        : finalBooking.offlineDetails?.locationDetails ?? modeConfig.offlineLocation
    );
    setConfirmedBooking(snap);
    setConfirmedMeta({
      bookingStatus: finalBooking.status,
      paymentStatus: outcomeStatus as DemoPaymentStatus,
      paymentMethod: 'CASHFREE',
      orderId: payment.orderId || orderId,
      paymentRecordId: payment.id || paymentRecordId,
      transactionRef: payment.transactionReference || payment.cfPaymentId,
      failureReason,
      environment: env ?? (payment.gatewayEnvironment === 'PRODUCTION' ? 'PRODUCTION' : 'SANDBOX'),
      backendOnline: true,
      cashfreeConfigured: true,
    });
    setStep(6);
    if (verified) {
      addBooking(snap);
      showToast({
        type: 'success',
        title: 'Payment Verified & Booking Confirmed',
        description: `Reference ${finalBooking.bookingId} has been confirmed via Cashfree.`,
      });
    } else {
      showToast({
        type: 'error',
        title: outcomeStatus === 'PENDING' ? 'Payment Pending Verification' : 'Payment Not Completed',
        description: failureReason || 'Online payment was not completed. Your booking is not confirmed yet.',
      });
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRetryCashfreePayment = async () => {
    if (!confirmedBooking || isSubmitting) return;
    setBookingSubmitError('');
    if (!gatewayState.online || !gatewayState.configured) {
      setBookingSubmitError(
        'Cashfree Sandbox backend is not reachable or credentials are not configured yet. Configure CASHFREE_APP_ID, CASHFREE_SECRET_KEY, and VITE_API_BASE_URL in /backend/.env to complete online payment.'
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const returnUrl = `${FRONTEND_URL}/book-puja?payment_order_id={order_id}`;
      const orderRes = confirmedMeta?.paymentRecordId
        ? await paymentApi.retryPayment(confirmedMeta.paymentRecordId, returnUrl)
        : await paymentApi.createOrder(confirmedBooking.bookingId, returnUrl);
      const { orderId, paymentSessionId, checkoutMode, paymentRecordId, environment } = orderRes.data;
      const checkout = await openCashfreeCheckout({ paymentSessionId, checkoutMode });
      if (checkout.outcome === 'REDIRECTED') return;
      await runCashfreeVerificationAndFinish(
        orderId,
        managedBookings.find((b) => b.bookingId === confirmedBooking.bookingId)!,
        paymentRecordId,
        environment
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to restart Cashfree checkout.';
      setBookingSubmitError(msg);
      showToast({ type: 'error', title: 'Retry Failed', description: msg });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmBooking = async () => {
    if (!user || isSubmitting) return;
    setBookingSubmitError('');

    const validation = validateBookingModeSelection({
      puja: selectedPuja,
      mode: pujaMode,
      date: selectedDate,
      timeSlot,
      attendeeCount: pujaMode === 'OFFLINE' ? preferences.devoteeCount : 1,
      bookings: managedBookings,
    });
    if (!validation.ok || !pujaMode) {
      setBookingSubmitError(validation.error ?? 'Please select a valid Online or Offline Puja mode.');
      return;
    }

    const effectiveChoice: PaymentChoice = pujaMode === 'ONLINE' ? 'CASHFREE' : paymentMethod;
    const payRule = evaluateFrontendPaymentRule(pujaMode, effectiveChoice);
    if (!payRule.ok) {
      setBookingSubmitError(payRule.error ?? 'Selected payment method is not permitted.');
      return;
    }

    if (!selectedPuja?.id) {
      setBookingSubmitError('Selected puja is not available. Please refresh and try again.');
      return;
    }

    setIsSubmitting(true);
    const now = new Date().toISOString();
    const finalLocation =
      pujaMode === 'ONLINE' ? 'Online Video Session' : modeConfig.offlineLocation;

    try {
      // Check live backend status
      const gw = gatewayState.checked ? gatewayState : { checked: true, ...(await paymentApi.probeAvailability()) };
      if (!gatewayState.checked) setGatewayState(gw);

      // ── LIVE BACKEND PATH ─────────────────────────────────────────────────
      if (gw.online) {
        const bookingRes = await bookingApi.create({
          pujaId: selectedPuja.id,
          pujaSlug: selectedPuja.slug,
          packageId: selectedPackage.id,
          pujaMode,
          preferredDate: selectedDate,
          preferredTime: timeSlot,
          paymentMethod: effectiveChoice,
          devoteeDetails: {
            fullName: devoteeSnapshot.fullName,
            mobile: devoteeSnapshot.mobile,
            whatsapp: devoteeSnapshot.whatsapp,
            email: devoteeSnapshot.email,
            gotra: devoteeSnapshot.gotra || undefined,
            city: devoteeSnapshot.city,
            state: devoteeSnapshot.state,
            country: devoteeSnapshot.country,
            devoteeCount: pujaMode === 'ONLINE' ? 1 : preferences.devoteeCount,
            locationPreference: finalLocation,
            priestPreference: preferences.priestPreference,
            specialRequirements: preferences.specialRequirements || undefined,
          },
          streamingPlatform: pujaMode === 'ONLINE' ? streamingPlatform : undefined,
          additionalInstructions: preferences.additionalInstructions || undefined,
        });

        const serverBooking = bookingRes.data;
        upsertBookingFromServer(serverBooking);

        // Offline Puja + Cash: complete without gateway redirect
        if (effectiveChoice === 'CASH') {
          const snap = toDemoBookingSnapshot(serverBooking);
          setConfirmedMode(pujaMode);
          setConfirmedLocation(finalLocation);
          addBooking(snap);
          setConfirmedBooking(snap);
          setConfirmedMeta({
            bookingStatus: serverBooking.status,
            paymentStatus: serverBooking.paymentStatus,
            paymentMethod: 'CASH',
            orderId: serverBooking.latestOrderId,
            transactionRef: serverBooking.latestPaymentRef,
            environment: gw.environment,
            backendOnline: true,
            cashfreeConfigured: gw.configured,
          });
          setStep(6);
          showToast({
            type: 'success',
            title: 'Offline Booking Submitted (Cash Due)',
            description: `Reference ${serverBooking.bookingId} is pending review. Cash payment is due at the venue.`,
          });
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }

        // Online Cashfree Checkout (never fake success)
        if (!gw.configured) {
          const snap = toDemoBookingSnapshot(serverBooking);
          setConfirmedMode(pujaMode);
          setConfirmedLocation(finalLocation);
          setConfirmedBooking(snap);
          setConfirmedMeta({
            bookingStatus: serverBooking.status,
            paymentStatus: 'PENDING',
            paymentMethod: 'CASHFREE',
            failureReason:
              'Cashfree Sandbox credentials (CASHFREE_APP_ID / CASHFREE_SECRET_KEY) are not configured on the backend server yet.',
            environment: gw.environment,
            backendOnline: true,
            cashfreeConfigured: false,
          });
          setStep(6);
          showToast({
            type: 'error',
            title: 'Cashfree Not Configured',
            description: 'Booking saved as Pending Payment. Configure Cashfree credentials on the backend to pay online.',
          });
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }

        const returnUrl = `${FRONTEND_URL}/book-puja?payment_order_id={order_id}`;
        const orderRes = await paymentApi.createOrder(serverBooking.bookingId, returnUrl);
        const { orderId, paymentSessionId, checkoutMode, paymentRecordId, environment } = orderRes.data;
        const checkout = await openCashfreeCheckout({ paymentSessionId, checkoutMode });
        if (checkout.outcome === 'REDIRECTED') return;

        await runCashfreeVerificationAndFinish(orderId, serverBooking, paymentRecordId, environment);
        return;
      }

      // ── PREVIEW / OFFLINE BACKEND PATH (Never fabricate Cashfree success) ──
      const bookingId = generateDemoBookingId(selectedDate);
      const managedBooking: ManagedBooking = {
        bookingId,
        userId: user.id,
        userName: `${user.firstName} ${user.lastName}`,
        pujaId: selectedPuja.id,
        pujaSlug: selectedPuja.slug,
        pujaName: selectedPuja.name,
        packageId: selectedPackage.id,
        packageName: selectedPackage.name,
        pujaMode,
        pujaModeLabel: pujaMode === 'ONLINE' ? 'Online Puja' : 'Offline Puja',
        preferredDate: selectedDate,
        preferredTime: timeSlot,
        devoteeDetails: {
          fullName: devoteeSnapshot.fullName,
          mobile: devoteeSnapshot.mobile,
          whatsapp: devoteeSnapshot.whatsapp,
          email: devoteeSnapshot.email,
          gotra: devoteeSnapshot.gotra || undefined,
          city: devoteeSnapshot.city,
          state: devoteeSnapshot.state,
          country: devoteeSnapshot.country,
          devoteeCount: pujaMode === 'ONLINE' ? 1 : preferences.devoteeCount,
          locationPreference: finalLocation,
          priestPreference: preferences.priestPreference,
          specialRequirements: preferences.specialRequirements || undefined,
        },
        onlineDetails:
          pujaMode === 'ONLINE'
            ? {
                streamingPlatform,
                instructions: modeConfig.onlineInstructions,
                onlineStatus: 'NOT_STARTED',
              }
            : undefined,
        offlineDetails:
          pujaMode === 'OFFLINE'
            ? {
                locationDetails: modeConfig.offlineLocation,
                attendanceStatus: 'EXPECTED',
                physicalInstructions: preferences.additionalInstructions || '',
              }
            : undefined,
        status: payRule.initialStatus,
        baseAmount: priceBreakdown.basePrice,
        arrangementFee: priceBreakdown.convenienceFee,
        taxAmount: priceBreakdown.sampleTax,
        amount: priceBreakdown.totalAmount,
        paymentStatus: payRule.initialPaymentStatus,
        paymentMethod: effectiveChoice,
        customerRemarks: '',
        internalNotes: '',
        timeline: [
          {
            id: `tl-${Date.now()}`,
            status: payRule.initialStatus,
            timestamp: now,
            actor: `${user.firstName} ${user.lastName}`,
            remark:
              effectiveChoice === 'CASH'
                ? 'Offline Puja booking submitted with Pay by Cash (Payment Due).'
                : `${pujaMode === 'ONLINE' ? 'Online' : 'Offline'} booking created — awaiting Cashfree payment verification.`,
          },
        ],
        createdAt: now,
        updatedAt: now,
      };

      const result = createBooking(managedBooking);
      if (!result.ok || !result.booking) {
        setBookingSubmitError(result.error ?? 'Could not submit booking.');
        showToast({
          type: 'error',
          title: 'Booking Blocked',
          description: result.error ?? 'Please verify your booking details.',
        });
        return;
      }

      const authoritative = result.booking;
      const snap = toDemoBookingSnapshot(authoritative);
      setConfirmedMode(pujaMode);
      setConfirmedLocation(finalLocation);
      addBooking(snap);
      setConfirmedBooking(snap);
      setConfirmedMeta({
        bookingStatus: authoritative.status,
        paymentStatus: authoritative.paymentStatus,
        paymentMethod: effectiveChoice,
        orderId: authoritative.latestOrderId,
        transactionRef: authoritative.latestPaymentRef,
        failureReason:
          effectiveChoice === 'CASHFREE'
            ? 'Backend payment API is offline in this preview container. Run /backend with Cashfree Sandbox credentials (CASHFREE_APP_ID, CASHFREE_SECRET_KEY) and set VITE_API_BASE_URL to launch real Cashfree checkout.'
            : undefined,
        environment: 'SANDBOX',
        backendOnline: false,
        cashfreeConfigured: false,
      });
      setStep(6);
      showToast({
        type: effectiveChoice === 'CASH' ? 'success' : 'info',
        title: effectiveChoice === 'CASH' ? 'Booking Submitted (Cash Due)' : 'Pending Cashfree Payment',
        description:
          effectiveChoice === 'CASH'
            ? `Reference ${authoritative.bookingId} is pending review with cash due at the venue.`
            : `Reference ${authoritative.bookingId} saved as PENDING PAYMENT. Connect the backend with Cashfree credentials to pay online.`,
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not complete booking request.';
      setBookingSubmitError(msg);
      showToast({ type: 'error', title: 'Payment / Booking Error', description: msg });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDownloadReceipt = (booking: DemoBooking) => {
    const methodLabel = confirmedMeta
      ? formatPaymentMethodLabel(confirmedMeta.paymentMethod)
      : formatPaymentMethodLabel(paymentMethod);
    const lines = [
      'UJJAIN PUJA — BOOKING & PAYMENT SUMMARY',
      '========================================',
      `Booking ID: ${booking.bookingId}`,
      `Booking Status: ${confirmedMeta?.bookingStatus ?? booking.status}`,
      `Puja: ${booking.pujaName}`,
      `Puja Mode: ${confirmedMode === 'ONLINE' ? 'Online Puja' : 'Offline Puja'}`,
      `Package: ${booking.packageName}`,
      `Preferred Date: ${booking.date}`,
      `Preferred Time Slot: ${booking.timeSlot}`,
      `Devotee Name: ${booking.devotee.fullName}`,
      `Mobile: ${booking.devotee.mobile}`,
      `WhatsApp: ${booking.devotee.whatsapp}`,
      `Email: ${booking.devotee.email}`,
      `Gotra: ${booking.devotee.gotra || 'Not specified'}`,
      `Location: ${booking.devotee.city}, ${booking.devotee.state}, ${booking.devotee.country}`,
      `Devotee Count: ${booking.preferences.devoteeCount}`,
      `Priest Preference: ${booking.preferences.priestPreference}`,
      `Ceremony Location: ${booking.preferences.locationPreference}`,
      `Special Requirements: ${booking.preferences.specialRequirements || 'None'}`,
      '',
      'PAYMENT DETAILS',
      `Payment Method: ${methodLabel}`,
      `Payment Status: ${confirmedMeta?.paymentStatus ?? 'PENDING'}`,
      `Order ID: ${confirmedMeta?.orderId ?? 'N/A'}`,
      `Transaction Reference: ${confirmedMeta?.transactionRef ?? 'N/A'}`,
      '',
      'PRICE BREAKDOWN (INR)',
      `Base Package: ${formatINR(booking.basePrice)}`,
      `Arrangement Fee: ${formatINR(booking.convenienceFee)}`,
      `Estimated Tax: ${formatINR(booking.sampleTax)}`,
      `Total Amount: ${formatINR(booking.totalAmount)}`,
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${booking.bookingId}-receipt.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast({ type: 'info', title: 'Receipt downloaded' });
  };

  const resetBookingFlow = () => {
    setConfirmedBooking(null);
    setStep(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <Seo
        title="Book a Puja in Ujjain – Authentic Vedic Puja Booking | Ujjayini Puja"
        description="Book traditional Vedic pujas in Ujjain with Ujjayini Puja. Choose from Mangal Dosh, Kaal Sarp, Rudrabhishek, Navgraha Shanti and more. Online & offline booking available."
        canonicalPath="/book-puja"
      />

      {/* Page Header */}
      <section className="bg-[#FBF2E4] border-b border-[#E8D9C3] no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Book Puja' }]} />
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mt-4">
            <div>
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#35251D]">
                Book Your Puja in Ujjain
              </h1>
              <p className="text-sm text-[#665045] mt-2 max-w-2xl">
                Select your preferred puja, date, and package. Our team will confirm availability and guide you through the booking process.
              </p>
            </div>
            {bookings.length > 0 && (
              <button
                type="button"
                onClick={() => setShowHistory((v) => !v)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#701F27]/30 bg-white text-sm font-medium text-[#701F27] hover:bg-[#FFF9F0] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <History className="w-4 h-4" aria-hidden="true" />
                Saved Bookings ({bookings.length})
              </button>
            )}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Saved History Panel */}
        {showHistory && bookings.length > 0 && (
          <div className="mb-8 bg-white border border-[#E8D9C3] rounded-2xl p-6 no-print">
            <div className="flex items-center justify-between gap-4 mb-4">
              <h2 className="font-display text-xl font-semibold text-[#35251D]">
                Local Demo Booking History
              </h2>
              <button
                type="button"
                onClick={() => {
                  clearBookings();
                  setShowHistory(false);
                  showToast({ type: 'info', title: 'Local demo history cleared' });
                }}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#701F27] hover:underline cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                Clear history
              </button>
            </div>
            <div className="divide-y divide-[#E8D9C3]">
              {bookings.map((b) => (
                <div
                  key={b.bookingId}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-sm"
                >
                  <div>
                    <p className="font-semibold text-[#701F27] tabular-nums">
                      {b.bookingId} · {b.pujaName}
                    </p>
                    <p className="text-xs text-[#665045]">
                      {b.packageName} · {b.date} ({b.timeSlot}) · {b.devotee.fullName}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-semibold text-[#35251D] tabular-nums">
                      {formatINR(b.totalAmount)}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDownloadReceipt(b)}
                      className="text-xs font-medium text-[#E87516] hover:underline cursor-pointer"
                    >
                      Download
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Stepper */}
        <ol
          aria-label="Booking steps"
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 mb-8 no-print"
        >
          {STEPS.map((label, idx) => {
            const num = idx + 1;
            const active = num === step;
            const done = num < step || step === 6;
            return (
              <li
                key={label}
                className={`px-3 py-2.5 rounded-xl border text-xs font-medium flex items-center gap-2 ${
                  active
                    ? 'bg-[#701F27] text-white border-[#701F27]'
                    : done
                    ? 'bg-[#FBF2E4] text-[#701F27] border-[#D4A64A]'
                    : 'bg-white text-[#665045] border-[#E8D9C3]'
                }`}
              >
                <span className="w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-semibold bg-black/10 shrink-0 tabular-nums">
                  {done && !active ? <Check className="w-3 h-3" /> : num}
                </span>
                <span className="truncate">{label}</span>
              </li>
            );
          })}
        </ol>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Main Step Content */}
          <div className={step === 6 ? 'lg:col-span-12 max-w-3xl mx-auto w-full' : 'lg:col-span-8'}>
            {/* STEP 1: Select Puja & Package */}
            {step === 1 && (
              <div className="bg-white border border-[#E8D9C3] rounded-2xl p-6 sm:p-8 space-y-6">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-[#35251D]">
                    Step 1: Select Puja & Package
                  </h2>
                  <p className="text-sm text-[#665045] mt-1">
                    Choose the Vedic ceremony you wish to explore and your preferred arrangement tier.
                  </p>
                </div>

                <div>
                  <label htmlFor="puja-select" className="block text-sm font-medium text-[#35251D] mb-2">
                    Select Puja
                  </label>
                  <select
                    id="puja-select"
                    value={pujaSlug}
                    onChange={(e) => handlePujaChange(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg border border-[#E8D9C3] bg-[#FFF9F0] text-[#35251D] text-sm font-medium"
                  >
                    {catalog.map((p) => (
                      <option key={p.slug} value={p.slug}>
                        {p.name} ({p.duration}) — from {formatINR(p.startingPrice)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 p-4 rounded-xl bg-[#FBF2E4] border border-[#E8D9C3]">
                  <div className="sm:w-36 aspect-[4/3] rounded-lg overflow-hidden shrink-0">
                    <SafeImage
                      src={selectedPuja.image}
                      alt={selectedPuja.imageAlt}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <p className="font-devanagari text-xs text-[#701F27]">
                      {selectedPuja.sanskritName}
                    </p>
                    <h3 className="font-display text-lg font-semibold text-[#35251D]">
                      {selectedPuja.name}
                    </h3>
                    <p className="text-xs text-[#665045] leading-relaxed mt-1">
                      {selectedPuja.shortDescription}
                    </p>
                    <p className="text-xs text-[#35251D] mt-2 font-medium">
                      {selectedPuja.location}
                    </p>
                  </div>
                </div>

                {/* Online / Offline Puja Mode Selector (Mandatory) */}
                <PujaModeSelector
                  puja={selectedPuja}
                  selectedMode={pujaMode}
                  onSelectMode={(m) => {
                    setPujaMode(m);
                    setModeError('');
                  }}
                  onlineRemaining={onlineRemaining}
                  offlineRemaining={offlineRemaining}
                  error={modeError}
                />

                <div>
                  <p className="text-sm font-medium text-[#35251D] mb-3">Choose Package Option</p>
                  {selectedPuja.packages.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {selectedPuja.packages.map((pkg) => {
                        const active = pkg.id === selectedPackage.id;
                        const displayPrice = pujaMode
                          ? getModePackagePrice(selectedPuja, pkg, pujaMode)
                          : pkg.price;
                        return (
                          <button
                            key={pkg.id}
                            type="button"
                            onClick={() => setPackageId(pkg.id)}
                            className={`text-left p-4 rounded-xl border transition-all cursor-pointer flex flex-col ${
                              active
                                ? 'border-[#E87516] bg-[#FFF9F0] ring-1 ring-[#E87516]/30'
                                : 'border-[#E8D9C3] bg-white hover:border-[#701F27]/50'
                            }`}
                          >
                            <span className="text-xs font-medium text-[#701F27]">
                              {pkg.recommended ? 'Most Chosen' : pkg.subtitle}
                            </span>
                            <span className="font-display text-lg font-semibold text-[#35251D] mt-1">
                              {pkg.name}
                            </span>
                            <span className="text-xl font-bold text-[#701F27] tabular-nums mt-2">
                              {formatINR(displayPrice)}
                            </span>
                            <span className="text-xs text-[#665045] mt-1">
                              {pkg.pandits}{pujaMode ? ` · ${getModeLabel(pujaMode)}` : ''}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="bg-white border border-[#E8D9C3] rounded-xl p-6 text-center">
                      <span className="text-xs text-[#701F27] font-medium">Direct Booking</span>
                      <span className="font-display text-lg font-semibold text-[#35251D] mt-1 block">
                        Standard Puja Booking
                      </span>
                      <span className="text-xl font-bold text-[#701F27] tabular-nums mt-2 block">
                        {formatINR(selectedPackage.price)}
                      </span>
                      <p className="text-xs text-[#665045] mt-1">
                        No packages configured. Book directly at the starting price.
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex justify-end pt-4 border-t border-[#E8D9C3]">
                  <button
                    type="button"
                    disabled={availableModes.length === 0}
                    onClick={() => {
                      if (!pujaMode) {
                        setModeError('Please select Online Puja or Offline Puja before continuing.');
                        return;
                      }
                      setModeError('');
                      setStep(2);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="inline-flex items-center gap-2 px-7 py-3 rounded-lg bg-[#E87516] hover:bg-[#C8600D] disabled:opacity-50 text-white font-semibold text-sm cursor-pointer"
                  >
                    Continue to Date Selection
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2: Date & Time Slot */}
            {step === 2 && (
              <div className="bg-white border border-[#E8D9C3] rounded-2xl p-6 sm:p-8 space-y-6">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-[#35251D]">
                    Step 2: Select Date & Time Slot
                  </h2>
                  <p className="text-sm text-[#665045] mt-1">
                    Recommended days for {selectedPuja.name}: {selectedPuja.recommendedDays}.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                  <BookingCalendar selectedDate={selectedDate} onSelectDate={handleDateSelect} />

                  <div className="space-y-3">
                    <p className="text-sm font-medium text-[#35251D] flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-[#E87516]" aria-hidden="true" />
                      Selected Date: <span className="tabular-nums">{selectedDate}</span>
                    </p>
                    <p className="text-xs text-[#665045]">
                      Choose a preferred sample time slot:
                    </p>
                    <div className="space-y-3 pt-1">
                      {slots.map((s) => {
                        const active = timeSlot === s.slot;
                        return (
                          <button
                            key={s.slot}
                            type="button"
                            disabled={!s.available}
                            onClick={() => setTimeSlot(s.slot)}
                            className={`w-full text-left p-4 rounded-xl border transition-colors ${
                              !s.available
                                ? 'bg-[#FBF2E4]/60 border-[#E8D9C3] opacity-55 cursor-not-allowed'
                                : active
                                ? 'bg-[#FFF9F0] border-[#E87516] ring-1 ring-[#E87516]/30 cursor-pointer'
                                : 'bg-white border-[#E8D9C3] hover:border-[#701F27]/50 cursor-pointer'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-sm text-[#35251D]">
                                {s.slot} — {s.label}
                              </span>
                              <span className="text-[11px] font-medium text-[#701F27]">
                                {s.available ? 'Open (Demo)' : 'Unavailable'}
                              </span>
                            </div>
                            <p className="text-xs text-[#665045] mt-1">
                              {s.timeRange} · {s.note}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-[#E8D9C3]">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg border border-[#E8D9C3] text-sm font-medium text-[#35251D] hover:bg-[#FFF9F0] cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setStep(3);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="inline-flex items-center gap-2 px-7 py-3 rounded-lg bg-[#E87516] hover:bg-[#C8600D] text-white font-semibold text-sm cursor-pointer"
                  >
                    Continue to Devotee Details
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: Devotee Details */}
            {step === 3 && (
              <form
                onSubmit={handleSubmit(onDevoteeSubmit)}
                noValidate
                className="bg-white border border-[#E8D9C3] rounded-2xl p-6 sm:p-8 space-y-5"
              >
                <div>
                  <h2 className="font-display text-2xl font-semibold text-[#35251D]">
                    Step 3: Devotee Details
                  </h2>
                  <p className="text-sm text-[#665045] mt-1">
                    Enter details used for the personalized sankalp in this local demo summary.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label htmlFor="fullName" className="block text-sm font-medium text-[#35251D] mb-1">
                      Full Name <span className="text-[#701F27]">*</span>
                    </label>
                    <input
                      id="fullName"
                      type="text"
                      {...register('fullName')}
                      placeholder="e.g., Aarav Sharma"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D9C3] bg-[#FFF9F0]/50 text-sm text-[#35251D]"
                    />
                    {errors.fullName && (
                      <p role="alert" className="text-xs text-[#701F27] mt-1">
                        {errors.fullName.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="mobile" className="block text-sm font-medium text-[#35251D] mb-1">
                      Mobile Number <span className="text-[#701F27]">*</span>
                    </label>
                    <input
                      id="mobile"
                      type="tel"
                      {...register('mobile')}
                      placeholder="+91 9876543210"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D9C3] bg-[#FFF9F0]/50 text-sm text-[#35251D]"
                    />
                    {errors.mobile && (
                      <p role="alert" className="text-xs text-[#701F27] mt-1">
                        {errors.mobile.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label htmlFor="whatsapp" className="block text-sm font-medium text-[#35251D]">
                        WhatsApp Number <span className="text-[#701F27]">*</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => setValue('whatsapp', getValues('mobile'), { shouldValidate: true })}
                        className="text-[11px] font-medium text-[#E87516] hover:underline cursor-pointer"
                      >
                        Same as mobile
                      </button>
                    </div>
                    <input
                      id="whatsapp"
                      type="tel"
                      {...register('whatsapp')}
                      placeholder="+91 9876543210"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D9C3] bg-[#FFF9F0]/50 text-sm text-[#35251D]"
                    />
                    {errors.whatsapp && (
                      <p role="alert" className="text-xs text-[#701F27] mt-1">
                        {errors.whatsapp.message}
                      </p>
                    )}
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="email" className="block text-sm font-medium text-[#35251D] mb-1">
                      Email Address <span className="text-[#701F27]">*</span>
                    </label>
                    <input
                      id="email"
                      type="email"
                      {...register('email')}
                      placeholder="devotee@sosapient.in"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D9C3] bg-[#FFF9F0]/50 text-sm text-[#35251D]"
                    />
                    {errors.email && (
                      <p role="alert" className="text-xs text-[#701F27] mt-1">
                        {errors.email.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="gender" className="block text-sm font-medium text-[#35251D] mb-1">
                      Gender (Optional)
                    </label>
                    <select
                      id="gender"
                      {...register('gender')}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D9C3] bg-[#FFF9F0]/50 text-sm text-[#35251D]"
                    >
                      <option value="">Prefer not to specify</option>
                      <option value="Female">Female</option>
                      <option value="Male">Male</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="gotra" className="block text-sm font-medium text-[#35251D] mb-1">
                      Gotra (Optional)
                    </label>
                    <input
                      id="gotra"
                      type="text"
                      {...register('gotra')}
                      placeholder="e.g., Bharadwaj / Kashyap"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D9C3] bg-[#FFF9F0]/50 text-sm text-[#35251D]"
                    />
                  </div>

                  <div>
                    <label htmlFor="city" className="block text-sm font-medium text-[#35251D] mb-1">
                      City <span className="text-[#701F27]">*</span>
                    </label>
                    <input
                      id="city"
                      type="text"
                      {...register('city')}
                      placeholder="e.g., Indore"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D9C3] bg-[#FFF9F0]/50 text-sm text-[#35251D]"
                    />
                    {errors.city && (
                      <p role="alert" className="text-xs text-[#701F27] mt-1">
                        {errors.city.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="state" className="block text-sm font-medium text-[#35251D] mb-1">
                      State <span className="text-[#701F27]">*</span>
                    </label>
                    <input
                      id="state"
                      type="text"
                      {...register('state')}
                      placeholder="e.g., Madhya Pradesh"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D9C3] bg-[#FFF9F0]/50 text-sm text-[#35251D]"
                    />
                    {errors.state && (
                      <p role="alert" className="text-xs text-[#701F27] mt-1">
                        {errors.state.message}
                      </p>
                    )}
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="country" className="block text-sm font-medium text-[#35251D] mb-1">
                      Country <span className="text-[#701F27]">*</span>
                    </label>
                    <input
                      id="country"
                      type="text"
                      {...register('country')}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D9C3] bg-[#FFF9F0]/50 text-sm text-[#35251D]"
                    />
                    {errors.country && (
                      <p role="alert" className="text-xs text-[#701F27] mt-1">
                        {errors.country.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-[#E8D9C3]">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg border border-[#E8D9C3] text-sm font-medium text-[#35251D] hover:bg-[#FFF9F0] cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Back
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-7 py-3 rounded-lg bg-[#E87516] hover:bg-[#C8600D] text-white font-semibold text-sm cursor-pointer"
                  >
                    Continue to Preferences
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </form>
            )}

            {/* STEP 4: Preferences */}
            {step === 4 && (
              <div className="bg-white border border-[#E8D9C3] rounded-2xl p-6 sm:p-8 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-2xl font-semibold text-[#35251D]">
                      Step 4: {pujaMode === 'ONLINE' ? 'Online Participation Details' : 'Offline Attendance Preferences'}
                    </h2>
                    <p className="text-sm text-[#665045] mt-1">
                      {pujaMode === 'ONLINE'
                        ? 'Configure your remote video participation preferences.'
                        : 'Configure attendee count and temple venue details for physical attendance.'}
                    </p>
                  </div>
                  <PujaModeBadge mode={pujaMode ?? undefined} />
                </div>

                {pujaMode === 'ONLINE' ? (
                  <div className="space-y-4">
                    <div className="rounded-xl bg-indigo-50 border border-indigo-200 p-4 text-xs text-indigo-950 leading-relaxed">
                      <p className="font-semibold">Online Participation Instructions</p>
                      <p className="mt-1">{modeConfig.onlineInstructions}</p>
                      <p className="mt-1.5 text-indigo-800">
                        Your private meeting link will be unlocked inside <strong>My Bookings</strong> once the administrator confirms your booking.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="stream-platform" className="block text-sm font-medium text-[#35251D] mb-1">
                          Preferred Streaming Platform
                        </label>
                        <select
                          id="stream-platform"
                          value={streamingPlatform}
                          onChange={(e) => setStreamingPlatform(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D9C3] bg-[#FFF9F0]/50 text-sm text-[#35251D]"
                        >
                          <option value="Google Meet">Google Meet</option>
                          <option value="Zoom Live">Zoom Live</option>
                          <option value="WhatsApp Video Call">WhatsApp Video Call</option>
                          <option value="YouTube Private Stream">YouTube Private Stream</option>
                        </select>
                      </div>
                      <div>
                        <label htmlFor="priestPreference" className="block text-sm font-medium text-[#35251D] mb-1">
                          Priest Language Preference
                        </label>
                        <select
                          id="priestPreference"
                          value={preferences.priestPreference}
                          onChange={(e) =>
                            setPreferences((prev) => ({
                              ...prev,
                              priestPreference: e.target.value as PujaPreferences['priestPreference'],
                            }))
                          }
                          className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D9C3] bg-[#FFF9F0]/50 text-sm text-[#35251D]"
                        >
                          <option value="No Preference">No Preference</option>
                          <option value="Hindi Speaking Pandit">Hindi Speaking Pandit</option>
                          <option value="Sanskrit Scholar">Sanskrit Scholar</option>
                          <option value="Regional Language Pandit">Regional Language Pandit</option>
                        </select>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="devoteeCount" className="block text-sm font-medium text-[#35251D] mb-1">
                        Number of Attendees <span className="text-[#701F27]">*</span>
                      </label>
                      <input
                        id="devoteeCount"
                        type="number"
                        min={1}
                        max={25}
                        value={preferences.devoteeCount}
                        onChange={(e) =>
                          setPreferences((prev) => ({
                            ...prev,
                            devoteeCount: Math.max(1, Math.min(25, Number(e.target.value) || 1)),
                          }))
                        }
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D9C3] bg-[#FFF9F0]/50 text-sm text-[#35251D] tabular-nums"
                      />
                      <p className="text-[11px] text-[#665045] mt-1">
                        Includes seating for up to 4 devotees; ₹200/person sample seating fee applies above 4.
                      </p>
                    </div>

                    <div>
                      <label htmlFor="priestPreference" className="block text-sm font-medium text-[#35251D] mb-1">
                        Priest Preference
                      </label>
                      <select
                        id="priestPreference"
                        value={preferences.priestPreference}
                        onChange={(e) =>
                          setPreferences((prev) => ({
                            ...prev,
                            priestPreference: e.target.value as PujaPreferences['priestPreference'],
                          }))
                        }
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D9C3] bg-[#FFF9F0]/50 text-sm text-[#35251D]"
                      >
                        <option value="No Preference">No Preference</option>
                        <option value="Hindi Speaking Pandit">Hindi Speaking Pandit</option>
                        <option value="Sanskrit Scholar">Sanskrit Scholar</option>
                        <option value="Regional Language Pandit">Regional Language Pandit</option>
                      </select>
                    </div>

                    <div className="sm:col-span-2 rounded-xl bg-[#FBF2E4] border border-[#E8D9C3] p-4 text-xs text-[#35251D]">
                      <p className="font-semibold text-[#701F27]">Designated Temple / Puja Location</p>
                      <p className="mt-1">{modeConfig.offlineLocation}</p>
                      <p className="text-[#665045] mt-1">
                        Please report 15 minutes before the confirmed Muhurat. Final gate/pavilion directions will be confirmed by the admin coordinator.
                      </p>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <label htmlFor="specialRequirements" className="block text-sm font-medium text-[#35251D] mb-1">
                      Special Puja Instructions (Optional)
                    </label>
                    <textarea
                      id="specialRequirements"
                      rows={3}
                      value={preferences.specialRequirements}
                      onChange={(e) =>
                        setPreferences((prev) => ({ ...prev, specialRequirements: e.target.value }))
                      }
                      placeholder={
                        pujaMode === 'ONLINE'
                          ? 'e.g., Family members joining from multiple cities, English mantra guidance...'
                          : 'e.g., Chair seating for senior parents, wheelchair access...'
                      }
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D9C3] bg-[#FFF9F0]/50 text-sm text-[#35251D]"
                    />
                  </div>

                  <div>
                    <label htmlFor="additionalInstructions" className="block text-sm font-medium text-[#35251D] mb-1">
                      Additional Details (Optional)
                    </label>
                    <textarea
                      id="additionalInstructions"
                      rows={2}
                      value={preferences.additionalInstructions}
                      onChange={(e) =>
                        setPreferences((prev) => ({
                          ...prev,
                          additionalInstructions: e.target.value,
                        }))
                      }
                      placeholder="Any family tradition or arrival notes..."
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D9C3] bg-[#FFF9F0]/50 text-sm text-[#35251D]"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-[#E8D9C3]">
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg border border-[#E8D9C3] text-sm font-medium text-[#35251D] hover:bg-[#FFF9F0] cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setStep(5);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="inline-flex items-center gap-2 px-7 py-3 rounded-lg bg-[#E87516] hover:bg-[#C8600D] text-white font-semibold text-sm cursor-pointer"
                  >
                    Review Booking Summary
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 5: Summary */}
            {step === 5 && (
              <div className="bg-white border border-[#E8D9C3] rounded-2xl p-6 sm:p-8 space-y-6">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-[#35251D]">
                    Step 5: Booking Summary & Payment Method
                  </h2>
                  <p className="text-sm text-[#665045] mt-1">
                    Review all details carefully and choose how you would like to complete payment.
                  </p>
                </div>

                {isVerifyingReturn && (
                  <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs text-amber-900 flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                    Verifying your Cashfree payment directly with our server…
                  </div>
                )}

                {bookingSubmitError && (
                  <div role="alert" className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs text-rose-900 flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{bookingSubmitError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                  <div className="border border-[#E8D9C3] rounded-xl p-5 space-y-2">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <h3 className="font-display text-lg font-semibold text-[#701F27]">
                        Ceremony Details
                      </h3>
                      <PujaModeBadge mode={pujaMode ?? undefined} compact />
                    </div>
                    <p><strong>Puja:</strong> {selectedPuja.name}</p>
                    <p><strong>Package:</strong> {selectedPackage.name}</p>
                    <p><strong>Date:</strong> <span className="tabular-nums">{selectedDate}</span></p>
                    <p><strong>Time Slot:</strong> {timeSlot}</p>
                    {pujaMode === 'ONLINE' ? (
                      <p><strong>Streaming Platform:</strong> {streamingPlatform}</p>
                    ) : (
                      <>
                        <p><strong>Location:</strong> {modeConfig.offlineLocation}</p>
                        <p><strong>Attendees:</strong> <span className="tabular-nums">{preferences.devoteeCount}</span></p>
                      </>
                    )}
                    <p><strong>Priest:</strong> {preferences.priestPreference}</p>
                  </div>

                  <div className="border border-[#E8D9C3] rounded-xl p-5 space-y-2">
                    <h3 className="font-display text-lg font-semibold text-[#701F27] mb-2">
                      Devotee Details
                    </h3>
                    <p><strong>Name:</strong> {devoteeSnapshot.fullName}</p>
                    <p><strong>Mobile:</strong> {devoteeSnapshot.mobile}</p>
                    <p><strong>WhatsApp:</strong> {devoteeSnapshot.whatsapp}</p>
                    <p><strong>Email:</strong> {devoteeSnapshot.email}</p>
                    {devoteeSnapshot.gotra && <p><strong>Gotra:</strong> {devoteeSnapshot.gotra}</p>}
                    <p>
                      <strong>From:</strong> {devoteeSnapshot.city}, {devoteeSnapshot.state},{' '}
                      {devoteeSnapshot.country}
                    </p>
                  </div>
                </div>

                {/* Payment Method Selection — Strictly Enforced by Puja Mode */}
                <div className="border border-[#E8D9C3] rounded-xl p-5 space-y-3" data-testid="payment-method-section">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-[#35251D]">Select Payment Method</p>
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#701F27]">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#E87516]" />
                      {gatewayState.environment === 'PRODUCTION' ? 'Cashfree Production' : 'Cashfree Sandbox Mode'}
                    </span>
                  </div>

                  {pujaMode === 'ONLINE' && (
                    <p className="text-xs text-[#665045] bg-[#FBF2E4] border border-[#E8D9C3] rounded-lg px-3.5 py-2.5">
                      Online Puja requires verified online payment via Cashfree before confirmation. Cash payment is not available for Online Puja.
                    </p>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {allowedPaymentChoices.includes('CASHFREE') && (
                      <label
                        data-testid="payment-option-cashfree"
                        className={`relative flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-all ${
                          paymentMethod === 'CASHFREE'
                            ? 'border-[#E87516] bg-[#FFF9F0] ring-1 ring-[#E87516]/30'
                            : 'border-[#E8D9C3] bg-white hover:border-[#701F27]/50'
                        }`}
                      >
                        <input
                          type="radio"
                          name="paymentMethod"
                          value="CASHFREE"
                          checked={paymentMethod === 'CASHFREE'}
                          onChange={() => setPaymentMethod('CASHFREE')}
                          className="mt-1 accent-[#E87516]"
                        />
                        <div className="space-y-1 min-w-0">
                          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#35251D]">
                            <CreditCard className="w-4 h-4 text-[#E87516]" />
                            Pay Online
                          </span>
                          <p className="text-xs text-[#665045] leading-relaxed">
                            UPI, Debit/Credit Card, Net Banking or Wallet via Cashfree secure checkout. Verified before confirmation.
                          </p>
                        </div>
                      </label>
                    )}

                    {pujaMode === 'OFFLINE' && allowedPaymentChoices.includes('CASH') && (
                      <label
                        data-testid="payment-option-cash"
                        className={`relative flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-all ${
                          paymentMethod === 'CASH'
                            ? 'border-[#E87516] bg-[#FFF9F0] ring-1 ring-[#E87516]/30'
                            : 'border-[#E8D9C3] bg-white hover:border-[#701F27]/50'
                        }`}
                      >
                        <input
                          type="radio"
                          name="paymentMethod"
                          value="CASH"
                          checked={paymentMethod === 'CASH'}
                          onChange={() => setPaymentMethod('CASH')}
                          className="mt-1 accent-[#E87516]"
                        />
                        <div className="space-y-1 min-w-0">
                          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#35251D]">
                            <Banknote className="w-4 h-4 text-[#701F27]" />
                            Pay by Cash (at Venue)
                          </span>
                          <p className="text-xs text-[#665045] leading-relaxed">
                            Available only for Offline Puja. Booking submits as Pending Review with payment due in cash at the temple desk.
                          </p>
                        </div>
                      </label>
                    )}
                  </div>

                  {paymentMethod === 'CASHFREE' && gatewayState.checked && (!gatewayState.online || !gatewayState.configured) && (
                    <div className="rounded-lg bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs text-amber-950">
                      {!gatewayState.online
                        ? 'Payment server is currently offline in this preview. Submitting will save your booking as Pending Payment (not confirmed) until the backend is running with Cashfree Sandbox credentials.'
                        : 'Cashfree Sandbox credentials are not configured on the backend yet. Submitting will save your booking as Pending Payment (not confirmed).'}
                    </div>
                  )}
                </div>

                <div className="border-t border-[#E8D9C3] pt-5 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-[#665045]">Base Package ({selectedPackage.name})</span>
                    <span className="tabular-nums font-medium">{formatINR(priceBreakdown.basePrice)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#665045]">Samagri / Arrangement Fee</span>
                    <span className="tabular-nums font-medium">{formatINR(priceBreakdown.convenienceFee)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#665045]">Estimated Tax ({settings.taxRatePercent}%)</span>
                    <span className="tabular-nums font-medium">{formatINR(priceBreakdown.sampleTax)}</span>
                  </div>
                  <div className="flex justify-between pt-3 border-t border-[#E8D9C3] text-lg font-bold text-[#701F27]">
                    <span>Total Payable</span>
                    <span className="tabular-nums">{formatINR(priceBreakdown.totalAmount)}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-[#E8D9C3]">
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => setStep(4)}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg border border-[#E8D9C3] text-sm font-medium text-[#35251D] hover:bg-[#FFF9F0] disabled:opacity-50 cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Back
                  </button>
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={handleConfirmBooking}
                    data-testid="submit-booking-btn"
                    className="inline-flex items-center gap-2 px-8 py-3.5 rounded-lg bg-[#E87516] hover:bg-[#C8600D] disabled:opacity-60 text-white font-semibold text-sm cursor-pointer shadow-sm"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        {paymentMethod === 'CASHFREE' ? 'Preparing Cashfree Checkout…' : 'Submitting Booking…'}
                      </>
                    ) : paymentMethod === 'CASHFREE' ? (
                      <>
                        Proceed to Pay {formatINR(priceBreakdown.totalAmount)}
                        <ArrowRight className="w-4 h-4" />
                      </>
                    ) : (
                      <>
                        Confirm Offline Booking (Pay Cash)
                        <CheckCircle2 className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* STEP 6: Booking & Payment Result */}
            {step === 6 && confirmedBooking && (() => {
              const payStatus = confirmedMeta?.paymentStatus ?? 'PENDING';
              const bookStatus = confirmedMeta?.bookingStatus ?? 'PENDING';
              const chosenMethod = confirmedMeta?.paymentMethod ?? paymentMethod;
              const isVerifiedPaid = isPaidStatus(payStatus);
              const isCashDue = chosenMethod === 'CASH' && payStatus === 'PAYMENT_DUE';
              const isFailedOrCancelled = payStatus === 'FAILED' || payStatus === 'CANCELLED';

              return (
                <div className="bg-white border border-[#D4A64A] rounded-2xl p-6 sm:p-10 shadow-sm print-card">
                  <div className="text-center pb-6 border-b border-[#E8D9C3]">
                    <div
                      className={`w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4 ${
                        isVerifiedPaid
                          ? 'bg-emerald-50 text-emerald-700'
                          : isCashDue
                          ? 'bg-[#FBF2E4] text-[#701F27]'
                          : isFailedOrCancelled
                          ? 'bg-rose-50 text-rose-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {isVerifiedPaid ? (
                        <CheckCircle2 className="w-8 h-8" />
                      ) : isCashDue ? (
                        <Banknote className="w-8 h-8 text-[#E87516]" />
                      ) : isFailedOrCancelled ? (
                        <XCircle className="w-8 h-8" />
                      ) : (
                        <Clock className="w-8 h-8" />
                      )}
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-2 mb-2">
                      <BookingStatusBadge status={bookStatus} />
                      <PaymentStatusBadge status={payStatus} />
                    </div>

                    <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#35251D] mt-1">
                      {isVerifiedPaid
                        ? 'Payment Verified & Booking Confirmed'
                        : isCashDue
                        ? 'Offline Booking Submitted'
                        : isFailedOrCancelled
                        ? 'Payment Not Completed'
                        : 'Awaiting Cashfree Payment'}
                    </h2>

                    <p className="text-sm text-[#665045] mt-2">
                      Booking Reference:{' '}
                      <strong className="text-[#701F27] text-base tabular-nums">
                        {confirmedBooking.bookingId}
                      </strong>
                    </p>

                    {isCashDue && (
                      <div
                        data-testid="cash-due-notice"
                        className="text-xs text-amber-950 mt-4 max-w-xl mx-auto bg-amber-50 border border-amber-200 rounded-lg px-4 py-3 text-left"
                      >
                        <p className="font-semibold">Payment Due in Cash at Venue</p>
                        <p className="mt-1">
                          Your Offline Puja request is pending administrator review. Please pay{' '}
                          <strong className="tabular-nums">{formatINR(confirmedBooking.totalAmount)}</strong>{' '}
                          in cash at the designated temple desk on your ceremony date. Our coordinator will mark it paid once received.
                        </p>
                      </div>
                    )}

                    {isVerifiedPaid && (
                      <p className="text-xs text-emerald-900 mt-4 max-w-xl mx-auto bg-emerald-50 border border-emerald-200 rounded-lg px-4 py-3">
                        Payment verified directly with Cashfree ({confirmedMeta?.environment === 'PRODUCTION' ? 'Production' : 'Sandbox'}). Your booking is confirmed and ready for pandit scheduling.
                      </p>
                    )}

                    {!isVerifiedPaid && !isCashDue && (
                      <div
                        data-testid="unconfirmed-payment-notice"
                        className="text-xs text-rose-950 mt-4 max-w-xl mx-auto bg-rose-50 border border-rose-200 rounded-lg px-4 py-3 text-left space-y-1.5"
                      >
                        <p className="font-semibold">
                          {isFailedOrCancelled
                            ? 'Booking is NOT confirmed yet because online payment did not succeed.'
                            : 'Booking is saved as PENDING PAYMENT and is NOT confirmed yet.'}
                        </p>
                        {confirmedMeta?.failureReason && <p>{confirmedMeta.failureReason}</p>}
                        {bookingSubmitError && <p className="font-medium">{bookingSubmitError}</p>}
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-6 text-sm border-b border-[#E8D9C3]">
                    <div className="space-y-1.5">
                      <p className="text-xs font-semibold text-[#701F27]">Ritual Summary</p>
                      <div className="pb-1">
                        <PujaModeBadge mode={confirmedMode ?? undefined} />
                      </div>
                      <p><strong>Puja:</strong> {confirmedBooking.pujaName}</p>
                      <p><strong>Package:</strong> {confirmedBooking.packageName}</p>
                      <p><strong>Date:</strong> <span className="tabular-nums">{confirmedBooking.date}</span></p>
                      <p><strong>Slot:</strong> {confirmedBooking.timeSlot}</p>
                      <p>
                        <strong>{confirmedMode === 'ONLINE' ? 'Participation:' : 'Venue:'}</strong>{' '}
                        {confirmedMode === 'ONLINE'
                          ? `Remote (${streamingPlatform}) — link unlocked once confirmed`
                          : confirmedLocation}
                      </p>
                    </div>
                    <div className="space-y-1.5">
                      <p className="text-xs font-semibold text-[#701F27]">Payment & Devotee Details</p>
                      <p><strong>Devotee:</strong> {confirmedBooking.devotee.fullName}</p>
                      <p><strong>Mobile:</strong> {confirmedBooking.devotee.mobile}</p>
                      <p><strong>Method:</strong> {formatPaymentMethodLabel(chosenMethod)}</p>
                      {confirmedMeta?.orderId && (
                        <p>
                          <strong>Order ID:</strong>{' '}
                          <span className="tabular-nums text-xs">{confirmedMeta.orderId}</span>
                        </p>
                      )}
                      {confirmedMeta?.transactionRef && (
                        <p>
                          <strong>Transaction Ref:</strong>{' '}
                          <span className="tabular-nums text-xs">{confirmedMeta.transactionRef}</span>
                        </p>
                      )}
                      <p>
                        <strong>{isVerifiedPaid ? 'Amount Paid:' : 'Amount Due:'}</strong>{' '}
                        <span className="font-bold text-[#701F27] tabular-nums">
                          {formatINR(confirmedBooking.totalAmount)}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="pt-6 flex flex-wrap items-center justify-center gap-3 no-print">
                    {!isVerifiedPaid && !isCashDue && (
                      <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={handleRetryCashfreePayment}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#E87516] hover:bg-[#C8600D] disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
                      >
                        {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
                        Retry Payment
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#701F27] hover:bg-[#54151B] text-white text-sm font-semibold cursor-pointer"
                    >
                      <Printer className="w-4 h-4" />
                      Print Summary
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownloadReceipt(confirmedBooking)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[#E8D9C3] bg-[#FFF9F0] hover:bg-[#FBF2E4] text-[#35251D] text-sm font-semibold cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      Download Receipt
                    </button>
                    <a
                      href={buildWhatsAppUrl(
                        `Namaste, my booking reference is ${confirmedBooking.bookingId} for ${confirmedBooking.pujaName} (${confirmedBooking.packageName}) on ${confirmedBooking.date}. Payment status: ${payStatus}.`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[#701F27]/30 text-[#701F27] hover:bg-[#FFF9F0] text-sm font-semibold"
                    >
                      <MessageCircle className="w-4 h-4 text-[#E87516]" />
                      WhatsApp Support
                    </a>
                  </div>

                  <div className="mt-8 pt-6 border-t border-[#E8D9C3] flex flex-wrap items-center justify-between gap-3 text-sm no-print">
                    <div className="flex flex-wrap gap-4">
                      <Link
                        to={`/user/booking-tracking?id=${encodeURIComponent(confirmedBooking.bookingId)}`}
                        className="text-[#701F27] font-semibold hover:underline"
                      >
                        Track Booking Status
                      </Link>
                      <Link to="/user/bookings" className="text-[#E87516] font-semibold hover:underline">
                        View My Bookings
                      </Link>
                    </div>
                    <button
                      type="button"
                      onClick={resetBookingFlow}
                      className="text-[#665045] font-medium hover:text-[#35251D] hover:underline cursor-pointer"
                    >
                      Book another puja
                    </button>
                  </div>
                </div>
              );
            })()}
          </div>

          {/* Right Live Estimate Sidebar (Steps 1–5) */}
          {step < 6 && (
            <aside className="lg:col-span-4 lg:sticky lg:top-24 no-print">
              <div className="bg-white border border-[#E8D9C3] rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-[#701F27]">Live Estimate (Sample)</p>
                  {pujaMode && <PujaModeBadge mode={pujaMode} compact />}
                </div>
                <div className="pb-4 border-b border-[#E8D9C3]">
                  <h3 className="font-display text-xl font-semibold text-[#35251D]">
                    {selectedPuja.name}
                  </h3>
                  <p className="text-xs text-[#665045] mt-1">
                    {selectedPackage.name} · {selectedPackage.pandits}
                  </p>
                  <p className="text-xs text-[#665045] mt-1 tabular-nums">
                    {selectedDate} · {timeSlot}
                  </p>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between text-[#665045]">
                    <span>Base package</span>
                    <span className="tabular-nums text-[#35251D] font-medium">
                      {formatINR(priceBreakdown.basePrice)}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#665045]">
                    <span>Arrangement fee</span>
                    <span className="tabular-nums text-[#35251D] font-medium">
                      {formatINR(priceBreakdown.convenienceFee)}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#665045]">
                    <span>Sample tax (5%)</span>
                    <span className="tabular-nums text-[#35251D] font-medium">
                      {formatINR(priceBreakdown.sampleTax)}
                    </span>
                  </div>
                  <div className="flex justify-between pt-3 border-t border-[#E8D9C3] font-bold text-[#701F27] text-base">
                    <span>Estimated Total</span>
                    <span className="tabular-nums">{formatINR(priceBreakdown.totalAmount)}</span>
                  </div>
                </div>

                <p className="text-[11px] leading-relaxed text-[#665045] pt-3 border-t border-[#E8D9C3]">
                  {gatewayState.online && gatewayState.configured
                    ? `Online payments run securely through Cashfree (${gatewayState.environment === 'PRODUCTION' ? 'Production' : 'Sandbox'}). Online Puja requires verified payment before confirmation.`
                    : 'Offline Puja supports Pay by Cash (Payment Due). Online Puja requires verified Cashfree payment once backend credentials are configured.'}
                </p>
              </div>
            </aside>
          )}
        </div>
      </section>
    </>
  );
}
