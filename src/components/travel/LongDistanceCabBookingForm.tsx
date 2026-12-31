import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeftRight,
  Calendar,
  Car,
  CheckCircle2,
  Clock,
  Loader2,
  Lock,
  Luggage,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  User,
  Users,
} from 'lucide-react';
import { useUserAuth } from '../../auth/UserAuthContext';
import { useAppContext } from '../../context/AppContext';
import { SITE_CONFIG } from '../../data/images';
import { HUB_CITY_OPTIONS } from '../../data/travelContent';
import { longDistanceCabApi } from '../../services/travelApi';
import {
  CAB_PREFERENCE_LABELS,
  buildTravelWhatsAppUrl,
  formatPickupTime12h,
  formatTravelApiError,
  formatTravelDate,
  getTodayDateString,
  isValidTravelEmail,
  normalizeIndianMobile,
  validateReturnDateString,
  validateRoutePair,
  validateTravelDateString,
} from '../../utils/travelRules';
import type {
  CabPreference,
  LongDistanceCabBookingRecord,
  PreferredContactMethod,
} from '../../types/travel';

const DRAFT_KEY = 'ujjain_puja_cab_draft_v1';

interface LongDistanceCabBookingFormProps {
  selectedFrom?: string;
  selectedTo?: string;
  routeVersion?: number;
  onRouteChange?: (from: string, to: string) => void;
}

interface FormErrors {
  fullName?: string;
  mobileNumber?: string;
  email?: string;
  pickupCity?: string;
  dropCity?: string;
  pickupAddress?: string;
  dropAddress?: string;
  journeyDate?: string;
  pickupTime?: string;
  returnDate?: string;
  passengerCount?: string;
  additionalRequirements?: string;
}

export function LongDistanceCabBookingForm({
  selectedFrom = '',
  selectedTo = '',
  routeVersion = 0,
  onRouteChange,
}: LongDistanceCabBookingFormProps) {
  const { user, isAuthenticated } = useUserAuth();
  const { showToast } = useAppContext();
  const navigate = useNavigate();
  const location = useLocation();

  const todayStr = useMemo(() => getTodayDateString(), []);

  const [fullName, setFullName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [email, setEmail] = useState('');
  const [pickupCity, setPickupCity] = useState(selectedFrom || 'Ujjain');
  const [dropCity, setDropCity] = useState(selectedTo || 'Indore');
  const [pickupAddress, setPickupAddress] = useState('');
  const [dropAddress, setDropAddress] = useState('');
  const [journeyDate, setJourneyDate] = useState('');
  const [pickupTime, setPickupTime] = useState('07:30');
  const [returnJourneyRequired, setReturnJourneyRequired] = useState(false);
  const [returnDate, setReturnDate] = useState('');
  const [passengerCount, setPassengerCount] = useState('2');
  const [luggageDetails, setLuggageDetails] = useState('');
  const [cabPreference, setCabPreference] = useState<CabPreference>('SEDAN');
  const [additionalRequirements, setAdditionalRequirements] = useState('');
  const [preferredContactMethod, setPreferredContactMethod] =
    useState<PreferredContactMethod>('CALL');

  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<LongDistanceCabBookingRecord | null>(null);

  // Sync popular route click selections
  useEffect(() => {
    if (selectedFrom) setPickupCity(selectedFrom);
    if (selectedTo) setDropCity(selectedTo);
    if (routeVersion > 0) {
      setConfirmation(null);
      setErrors((prev) => ({ ...prev, pickupCity: undefined, dropCity: undefined }));
    }
  }, [selectedFrom, selectedTo, routeVersion]);

  // Restore draft saved prior to login redirect
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(DRAFT_KEY);
      if (raw) {
        const draft = JSON.parse(raw) as Record<string, unknown>;
        if (typeof draft.fullName === 'string') setFullName(draft.fullName);
        if (typeof draft.mobileNumber === 'string') setMobileNumber(draft.mobileNumber);
        if (typeof draft.email === 'string') setEmail(draft.email);
        if (!selectedFrom && typeof draft.pickupCity === 'string' && draft.pickupCity) {
          setPickupCity(draft.pickupCity);
        }
        if (!selectedTo && typeof draft.dropCity === 'string' && draft.dropCity) {
          setDropCity(draft.dropCity);
        }
        if (typeof draft.pickupAddress === 'string') setPickupAddress(draft.pickupAddress);
        if (typeof draft.dropAddress === 'string') setDropAddress(draft.dropAddress);
        if (typeof draft.journeyDate === 'string') setJourneyDate(draft.journeyDate);
        if (typeof draft.pickupTime === 'string') setPickupTime(draft.pickupTime);
        if (typeof draft.returnJourneyRequired === 'boolean') {
          setReturnJourneyRequired(draft.returnJourneyRequired);
        }
        if (typeof draft.returnDate === 'string') setReturnDate(draft.returnDate);
        if (typeof draft.passengerCount === 'string') setPassengerCount(draft.passengerCount);
        if (typeof draft.luggageDetails === 'string') setLuggageDetails(draft.luggageDetails);
        if (typeof draft.cabPreference === 'string' && draft.cabPreference in CAB_PREFERENCE_LABELS) {
          setCabPreference(draft.cabPreference as CabPreference);
        }
        if (typeof draft.additionalRequirements === 'string') {
          setAdditionalRequirements(draft.additionalRequirements);
        }
        if (draft.preferredContactMethod === 'CALL' || draft.preferredContactMethod === 'WHATSAPP') {
          setPreferredContactMethod(draft.preferredContactMethod);
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, [selectedFrom, selectedTo]);

  useEffect(() => {
    if (!user) return;
    setFullName((prev) => prev || `${user.firstName} ${user.lastName}`.trim());
    setMobileNumber((prev) => prev || user.mobile || '');
    setEmail((prev) => prev || user.email || '');
  }, [user]);

  const handleSwapLocations = () => {
    const prevFrom = pickupCity;
    const prevTo = dropCity;
    setPickupCity(prevTo);
    setDropCity(prevFrom);
    onRouteChange?.(prevTo, prevFrom);
    setErrors((e) => ({ ...e, pickupCity: undefined, dropCity: undefined }));
  };

  const persistDraftAndRedirectToLogin = () => {
    try {
      sessionStorage.setItem(
        DRAFT_KEY,
        JSON.stringify({
          fullName,
          mobileNumber,
          email,
          pickupCity,
          dropCity,
          pickupAddress,
          dropAddress,
          journeyDate,
          pickupTime,
          returnJourneyRequired,
          returnDate,
          passengerCount,
          luggageDetails,
          cabPreference,
          additionalRequirements,
          preferredContactMethod,
        })
      );
    } catch {
      // Ignore
    }
    const qs = new URLSearchParams();
    if (pickupCity) qs.set('from', pickupCity);
    if (dropCity) qs.set('to', dropCity);
    const target = `${location.pathname}${qs.toString() ? `?${qs.toString()}` : ''}#cab-booking-form`;
    navigate(`/login?redirect=${encodeURIComponent(target)}`);
  };

  const validate = (): boolean => {
    const next: FormErrors = {};
    if (fullName.trim().length < 2) next.fullName = 'Enter your full name.';
    if (!normalizeIndianMobile(mobileNumber)) {
      next.mobileNumber = 'Enter a valid 10-digit Indian mobile number.';
    }
    if (!isValidTravelEmail(email)) next.email = 'Enter a valid email address.';
    const routeCheck = validateRoutePair(pickupCity, dropCity);
    if (!routeCheck.valid) {
      if (pickupCity.trim().length < 2) next.pickupCity = routeCheck.reason;
      else next.dropCity = routeCheck.reason;
    }
    if (pickupAddress.trim().length < 5) next.pickupAddress = 'Enter exact pickup address.';
    if (dropAddress.trim().length < 5) next.dropAddress = 'Enter exact drop address.';
    const dateCheck = validateTravelDateString(journeyDate);
    if (!dateCheck.valid) next.journeyDate = dateCheck.reason;
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(pickupTime)) {
      next.pickupTime = 'Select a valid pickup time.';
    }
    const retCheck = validateReturnDateString(returnJourneyRequired, journeyDate, returnDate);
    if (!retCheck.valid) next.returnDate = retCheck.reason;
    const pax = Number(passengerCount);
    if (!Number.isInteger(pax) || pax < 1 || pax > 25) {
      next.passengerCount = 'Enter passengers between 1 and 25.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    if (!isAuthenticated) {
      persistDraftAndRedirectToLogin();
      return;
    }
    if (!validate()) return;

    setSubmitting(true);
    try {
      const res = await longDistanceCabApi.createBooking({
        fullName: fullName.trim(),
        mobileNumber: normalizeIndianMobile(mobileNumber),
        email: email.trim().toLowerCase(),
        pickupCity: pickupCity.trim(),
        dropCity: dropCity.trim(),
        pickupAddress: pickupAddress.trim(),
        dropAddress: dropAddress.trim(),
        journeyDate,
        pickupTime,
        returnJourneyRequired,
        returnDate: returnJourneyRequired ? returnDate : '',
        passengerCount: Number(passengerCount),
        luggageDetails: luggageDetails.trim(),
        cabPreference,
        additionalRequirements: additionalRequirements.trim(),
        preferredContactMethod,
      });

      if (!res.data) {
        throw new Error('Unable to save your cab booking request. Please try again.');
      }

      try {
        sessionStorage.removeItem(DRAFT_KEY);
      } catch {
        // Ignore
      }

      setConfirmation(res.data);
      showToast({
        type: 'success',
        title: res.deduplicated ? 'Booking already received' : 'Cab request submitted',
        description: `Reference: ${res.data.bookingReference}`,
      });
    } catch (err) {
      setSubmitError(
        formatTravelApiError(err, 'Could not submit your long-distance cab booking request.')
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmation) {
    const waSummary = `Namaste, I submitted a Long-Distance Cab booking request.\nRef: ${confirmation.bookingReference}\nRoute: ${confirmation.pickupCity} to ${confirmation.dropCity}\nDate: ${formatTravelDate(confirmation.journeyDate)} at ${formatPickupTime12h(confirmation.pickupTime)}${confirmation.returnJourneyRequired ? `\nReturn: ${formatTravelDate(confirmation.returnDate)}` : ''}\nPassengers: ${confirmation.passengerCount}\nPlease confirm availability and fare.`;
    const waUrl = buildTravelWhatsAppUrl(waSummary);

    return (
      <div className="bg-white border border-[#E8D9C3] rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-6 h-6 text-emerald-700" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-medium text-emerald-800 tracking-wide">
              Request Received · Status: Pending Confirmation
            </p>
            <h3 className="font-display text-2xl font-bold text-[#35251D] mt-0.5">
              Long-Distance Cab Request Submitted
            </h3>
            <p className="text-sm text-[#665045] mt-1">
              No online payment was collected. Our team will contact you to confirm vehicle
              availability, exact timing, and fare details.
            </p>
          </div>
        </div>

        <div className="bg-[#FBF2E4] border border-[#E8D9C3] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <p className="text-xs text-[#665045]">Booking Reference Number</p>
            <p className="font-mono text-2xl font-bold text-[#701F27] tabular-nums tracking-wide mt-0.5">
              {confirmation.bookingReference}
            </p>
          </div>
          <div className="text-xs text-[#4F3B31] space-y-1 sm:text-right">
            <p className="font-semibold">
              {confirmation.pickupCity} → {confirmation.dropCity}
            </p>
            <p className="tabular-nums">
              {formatTravelDate(confirmation.journeyDate)} · {formatPickupTime12h(confirmation.pickupTime)}
            </p>
            <p>
              {confirmation.passengerCount} pax ·{' '}
              {confirmation.returnJourneyRequired
                ? `Return on ${formatTravelDate(confirmation.returnDate)}`
                : 'One-way'}
            </p>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <a
            href={SITE_CONFIG.phoneHref}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#E87516] hover:bg-[#C8600D] text-white text-sm font-semibold transition-colors"
          >
            <Phone className="w-4 h-4" aria-hidden="true" />
            Call Admin ({SITE_CONFIG.phoneDisplay})
          </a>
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#701F27] hover:bg-[#54151B] text-white text-sm font-semibold transition-colors"
          >
            <MessageCircle className="w-4 h-4" aria-hidden="true" />
            WhatsApp Admin
          </a>
        </div>

        <div className="pt-4 border-t border-[#E8D9C3] flex flex-wrap items-center justify-between gap-3 text-sm">
          <Link
            to="/user/taxi-bookings?tab=cab"
            className="font-semibold text-[#701F27] hover:underline"
          >
            View in My Taxi &amp; Cab Bookings →
          </Link>
          <button
            type="button"
            onClick={() => {
              setConfirmation(null);
              setAdditionalRequirements('');
            }}
            className="text-[#665045] hover:text-[#35251D] font-medium cursor-pointer"
          >
            Submit another cab request
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      id="cab-booking-form"
      onSubmit={handleSubmit}
      noValidate
      className="bg-white border border-[#E8D9C3] rounded-2xl p-6 sm:p-8 space-y-6 scroll-mt-24"
    >
      <datalist id="travel-hub-cities">
        {HUB_CITY_OPTIONS.map((city) => (
          <option key={city} value={city} />
        ))}
      </datalist>

      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E8D9C3] pb-4">
        <div>
          <p className="text-xs font-medium text-[#701F27] tracking-wide">
            Intercity Point-to-Point Request · No Online Payment
          </p>
          <h3 className="font-display text-2xl font-bold text-[#35251D] mt-0.5">
            Long-Distance Cab Booking Form
          </h3>
        </div>
        <a
          href={SITE_CONFIG.phoneHref}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#701F27] hover:text-[#E87516] whitespace-nowrap"
        >
          <Phone className="w-3.5 h-3.5" aria-hidden="true" />
          {SITE_CONFIG.phoneDisplay}
        </a>
      </div>

      {!isAuthenticated && (
        <div className="bg-[#FBF2E4] border border-[#E8D9C3] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <Lock className="w-4 h-4 text-[#701F27] mt-0.5 shrink-0" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-[#35251D]">Sign in required to submit</p>
              <p className="text-xs text-[#665045] mt-0.5">
                Choose your route now — we keep your selected route and form details safe while you log in.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={persistDraftAndRedirectToLogin}
            className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-[#701F27] hover:bg-[#54151B] text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            Sign In to Continue
          </button>
        </div>
      )}

      {submitError && (
        <div
          role="alert"
          className="bg-rose-50 border border-rose-200 rounded-xl p-4 flex items-start gap-2.5 text-sm text-rose-900"
        >
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-rose-700" aria-hidden="true" />
          <span>{submitError}</span>
        </div>
      )}

      {/* Route Selection with Swap Button */}
      <div className="bg-[#FAF4E9] border border-[#E8D9C3] rounded-xl p-4 sm:p-5 space-y-4">
        <div className="grid sm:grid-cols-[1fr_auto_1fr] gap-3 items-end">
          <div>
            <label htmlFor="cab-pickup-city" className="block text-sm font-medium text-[#35251D] mb-1">
              Pickup City / Location <span className="text-[#701F27]">*</span>
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-[#665045] absolute left-3 top-3 pointer-events-none" aria-hidden="true" />
              <input
                id="cab-pickup-city"
                type="text"
                list="travel-hub-cities"
                value={pickupCity}
                onChange={(e) => {
                  const nextFrom = e.target.value;
                  setPickupCity(nextFrom);
                  onRouteChange?.(nextFrom, dropCity);
                  setErrors((err) => ({ ...err, pickupCity: undefined, dropCity: undefined }));
                }}
                placeholder="Ujjain, Indore, or enter city"
                className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-[#E8D9C3] bg-white text-sm text-[#35251D] focus:outline-none focus:ring-2 focus:ring-[#E87516]/40"
              />
            </div>
            {errors.pickupCity && (
              <p role="alert" className="text-xs text-rose-700 mt-1">{errors.pickupCity}</p>
            )}
          </div>

          <button
            type="button"
            onClick={handleSwapLocations}
            title="Swap pickup and drop locations"
            aria-label="Swap pickup and drop locations"
            className="inline-flex items-center justify-center w-11 h-10 rounded-lg border border-[#E8D9C3] bg-white hover:bg-[#FBF2E4] text-[#701F27] transition-colors shrink-0 cursor-pointer"
          >
            <ArrowLeftRight className="w-4 h-4" aria-hidden="true" />
          </button>

          <div>
            <label htmlFor="cab-drop-city" className="block text-sm font-medium text-[#35251D] mb-1">
              Drop City / Location <span className="text-[#701F27]">*</span>
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-[#665045] absolute left-3 top-3 pointer-events-none" aria-hidden="true" />
              <input
                id="cab-drop-city"
                type="text"
                list="travel-hub-cities"
                value={dropCity}
                onChange={(e) => {
                  const nextTo = e.target.value;
                  setDropCity(nextTo);
                  onRouteChange?.(pickupCity, nextTo);
                  setErrors((err) => ({ ...err, pickupCity: undefined, dropCity: undefined }));
                }}
                placeholder="Omkareshwar, Nalkheda, or enter city"
                className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-[#E8D9C3] bg-white text-sm text-[#35251D] focus:outline-none focus:ring-2 focus:ring-[#E87516]/40"
              />
            </div>
            {errors.dropCity && (
              <p role="alert" className="text-xs text-rose-700 mt-1">{errors.dropCity}</p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs text-[#665045]">
          <span>Quick hub areas:</span>
          {HUB_CITY_OPTIONS.map((city) => (
            <button
              key={city}
              type="button"
              onClick={() => {
                if (!pickupCity.trim()) {
                  setPickupCity(city);
                  onRouteChange?.(city, dropCity);
                } else if (pickupCity.trim().toLowerCase() !== city.toLowerCase()) {
                  setDropCity(city);
                  onRouteChange?.(pickupCity, city);
                }
                setErrors((err) => ({ ...err, pickupCity: undefined, dropCity: undefined }));
              }}
              className="px-2.5 py-1 rounded-md border border-[#E8D9C3] bg-white hover:bg-[#FBF2E4] text-[#35251D] font-medium transition-colors cursor-pointer"
            >
              {city}
            </button>
          ))}
        </div>
      </div>

      {/* Traveler Contact Details */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div>
          <label htmlFor="cab-full-name" className="block text-sm font-medium text-[#35251D] mb-1">
            Full Name <span className="text-[#701F27]">*</span>
          </label>
          <div className="relative">
            <User className="w-4 h-4 text-[#665045] absolute left-3 top-3 pointer-events-none" aria-hidden="true" />
            <input
              id="cab-full-name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Your full name"
              className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-[#E8D9C3] bg-[#FFFDF9] text-sm text-[#35251D] focus:outline-none focus:ring-2 focus:ring-[#E87516]/40"
            />
          </div>
          {errors.fullName && <p role="alert" className="text-xs text-rose-700 mt-1">{errors.fullName}</p>}
        </div>

        <div>
          <label htmlFor="cab-mobile" className="block text-sm font-medium text-[#35251D] mb-1">
            Mobile Number <span className="text-[#701F27]">*</span>
          </label>
          <div className="relative">
            <Phone className="w-4 h-4 text-[#665045] absolute left-3 top-3 pointer-events-none" aria-hidden="true" />
            <input
              id="cab-mobile"
              type="tel"
              value={mobileNumber}
              onChange={(e) => setMobileNumber(e.target.value)}
              placeholder="10-digit mobile number"
              className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-[#E8D9C3] bg-[#FFFDF9] text-sm text-[#35251D] focus:outline-none focus:ring-2 focus:ring-[#E87516]/40"
            />
          </div>
          {errors.mobileNumber && <p role="alert" className="text-xs text-rose-700 mt-1">{errors.mobileNumber}</p>}
        </div>

        <div className="sm:col-span-2 lg:col-span-1">
          <label htmlFor="cab-email" className="block text-sm font-medium text-[#35251D] mb-1">
            Email Address <span className="text-[#701F27]">*</span>
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-[#665045] absolute left-3 top-3 pointer-events-none" aria-hidden="true" />
            <input
              id="cab-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-[#E8D9C3] bg-[#FFFDF9] text-sm text-[#35251D] focus:outline-none focus:ring-2 focus:ring-[#E87516]/40"
            />
          </div>
          {errors.email && <p role="alert" className="text-xs text-rose-700 mt-1">{errors.email}</p>}
        </div>
      </div>

      {/* Exact Addresses */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="cab-pickup-address" className="block text-sm font-medium text-[#35251D] mb-1">
            Exact Pickup Address <span className="text-[#701F27]">*</span>
          </label>
          <input
            id="cab-pickup-address"
            type="text"
            value={pickupAddress}
            onChange={(e) => setPickupAddress(e.target.value)}
            placeholder="House/hotel, landmark, terminal, or street"
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D9C3] bg-[#FFFDF9] text-sm text-[#35251D] focus:outline-none focus:ring-2 focus:ring-[#E87516]/40"
          />
          {errors.pickupAddress && <p role="alert" className="text-xs text-rose-700 mt-1">{errors.pickupAddress}</p>}
        </div>

        <div>
          <label htmlFor="cab-drop-address" className="block text-sm font-medium text-[#35251D] mb-1">
            Exact Drop Address <span className="text-[#701F27]">*</span>
          </label>
          <input
            id="cab-drop-address"
            type="text"
            value={dropAddress}
            onChange={(e) => setDropAddress(e.target.value)}
            placeholder="Airport terminal, hotel, station, or address"
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D9C3] bg-[#FFFDF9] text-sm text-[#35251D] focus:outline-none focus:ring-2 focus:ring-[#E87516]/40"
          />
          {errors.dropAddress && <p role="alert" className="text-xs text-rose-700 mt-1">{errors.dropAddress}</p>}
        </div>
      </div>

      {/* Journey Date, Time, Return Journey */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-start">
        <div>
          <label htmlFor="cab-journey-date" className="block text-sm font-medium text-[#35251D] mb-1">
            Journey Date <span className="text-[#701F27]">*</span>
          </label>
          <div className="relative">
            <Calendar className="w-4 h-4 text-[#665045] absolute left-3 top-3 pointer-events-none" aria-hidden="true" />
            <input
              id="cab-journey-date"
              type="date"
              min={todayStr}
              value={journeyDate}
              onChange={(e) => setJourneyDate(e.target.value)}
              className="w-full pl-9 pr-2.5 py-2.5 rounded-lg border border-[#E8D9C3] bg-[#FFFDF9] text-sm text-[#35251D] focus:outline-none focus:ring-2 focus:ring-[#E87516]/40"
            />
          </div>
          {errors.journeyDate && <p role="alert" className="text-xs text-rose-700 mt-1">{errors.journeyDate}</p>}
        </div>

        <div>
          <label htmlFor="cab-pickup-time" className="block text-sm font-medium text-[#35251D] mb-1">
            Pickup Time <span className="text-[#701F27]">*</span>
          </label>
          <div className="relative">
            <Clock className="w-4 h-4 text-[#665045] absolute left-3 top-3 pointer-events-none" aria-hidden="true" />
            <input
              id="cab-pickup-time"
              type="time"
              value={pickupTime}
              onChange={(e) => setPickupTime(e.target.value)}
              className="w-full pl-9 pr-2.5 py-2.5 rounded-lg border border-[#E8D9C3] bg-[#FFFDF9] text-sm text-[#35251D] focus:outline-none focus:ring-2 focus:ring-[#E87516]/40"
            />
          </div>
          {errors.pickupTime && <p role="alert" className="text-xs text-rose-700 mt-1">{errors.pickupTime}</p>}
        </div>

        <div>
          <span className="block text-sm font-medium text-[#35251D] mb-1">
            Return Journey Required?
          </span>
          <div
            role="radiogroup"
            aria-label="Return journey required"
            className="flex rounded-lg border border-[#E8D9C3] bg-[#FFFDF9] p-1 gap-1 h-[42px]"
          >
            {[
              { label: 'No', value: false },
              { label: 'Yes', value: true },
            ].map((opt) => (
              <button
                key={opt.label}
                type="button"
                role="radio"
                aria-checked={returnJourneyRequired === opt.value}
                onClick={() => {
                  setReturnJourneyRequired(opt.value);
                  if (!opt.value) {
                    setReturnDate('');
                    setErrors((err) => ({ ...err, returnDate: undefined }));
                  }
                }}
                className={`flex-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  returnJourneyRequired === opt.value
                    ? 'bg-[#701F27] text-white'
                    : 'text-[#665045] hover:text-[#35251D]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {returnJourneyRequired && (
          <div>
            <label htmlFor="cab-return-date" className="block text-sm font-medium text-[#35251D] mb-1">
              Return Date <span className="text-[#701F27]">*</span>
            </label>
            <input
              id="cab-return-date"
              type="date"
              min={journeyDate || todayStr}
              value={returnDate}
              onChange={(e) => setReturnDate(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg border border-[#E8D9C3] bg-[#FFFDF9] text-sm text-[#35251D] focus:outline-none focus:ring-2 focus:ring-[#E87516]/40"
            />
            {errors.returnDate && <p role="alert" className="text-xs text-rose-700 mt-1">{errors.returnDate}</p>}
          </div>
        )}
      </div>

      {/* Passengers, Luggage, Cab Preference */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label htmlFor="cab-passengers" className="block text-sm font-medium text-[#35251D] mb-1">
            Passengers <span className="text-[#701F27]">*</span>
          </label>
          <div className="relative">
            <Users className="w-4 h-4 text-[#665045] absolute left-3 top-3 pointer-events-none" aria-hidden="true" />
            <input
              id="cab-passengers"
              type="number"
              min={1}
              max={25}
              value={passengerCount}
              onChange={(e) => setPassengerCount(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-[#E8D9C3] bg-[#FFFDF9] text-sm text-[#35251D] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#E87516]/40"
            />
          </div>
          {errors.passengerCount && <p role="alert" className="text-xs text-rose-700 mt-1">{errors.passengerCount}</p>}
        </div>

        <div>
          <label htmlFor="cab-luggage" className="block text-sm font-medium text-[#35251D] mb-1">
            Luggage Details (Optional)
          </label>
          <div className="relative">
            <Luggage className="w-4 h-4 text-[#665045] absolute left-3 top-3 pointer-events-none" aria-hidden="true" />
            <input
              id="cab-luggage"
              type="text"
              value={luggageDetails}
              onChange={(e) => setLuggageDetails(e.target.value)}
              placeholder="e.g., 2 large suitcases, 1 handbag"
              className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-[#E8D9C3] bg-[#FFFDF9] text-sm text-[#35251D] focus:outline-none focus:ring-2 focus:ring-[#E87516]/40"
            />
          </div>
        </div>

        <div>
          <label htmlFor="cab-preference" className="block text-sm font-medium text-[#35251D] mb-1">
            Cab Preference
          </label>
          <div className="relative">
            <Car className="w-4 h-4 text-[#665045] absolute left-3 top-3 pointer-events-none" aria-hidden="true" />
            <select
              id="cab-preference"
              value={cabPreference}
              onChange={(e) => setCabPreference(e.target.value as CabPreference)}
              className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-[#E8D9C3] bg-[#FFFDF9] text-sm text-[#35251D] focus:outline-none focus:ring-2 focus:ring-[#E87516]/40"
            >
              {(Object.keys(CAB_PREFERENCE_LABELS) as CabPreference[]).map((key) => (
                <option key={key} value={key}>
                  {CAB_PREFERENCE_LABELS[key]}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Contact Method */}
      <div>
        <span className="block text-sm font-medium text-[#35251D] mb-2">
          Preferred Contact Method
        </span>
        <div
          role="radiogroup"
          aria-label="Preferred contact method"
          className="inline-flex rounded-lg border border-[#E8D9C3] bg-[#FFFDF9] p-1 gap-1"
        >
          {(['CALL', 'WHATSAPP'] as PreferredContactMethod[]).map((method) => (
            <button
              key={method}
              type="button"
              role="radio"
              aria-checked={preferredContactMethod === method}
              onClick={() => setPreferredContactMethod(method)}
              className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                preferredContactMethod === method
                  ? 'bg-[#701F27] text-white'
                  : 'text-[#665045] hover:text-[#35251D]'
              }`}
            >
              {method === 'CALL' ? (
                <Phone className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              {method === 'CALL' ? 'Phone Call' : 'WhatsApp'}
            </button>
          ))}
        </div>
      </div>

      {/* Additional requirements */}
      <div>
        <label htmlFor="cab-notes" className="block text-sm font-medium text-[#35251D] mb-1">
          Additional Requirements (Optional)
        </label>
        <textarea
          id="cab-notes"
          rows={3}
          maxLength={1500}
          value={additionalRequirements}
          onChange={(e) => setAdditionalRequirements(e.target.value)}
          placeholder="Flight/train number, intermediate stops, child seat, or special notes..."
          className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D9C3] bg-[#FFFDF9] text-sm text-[#35251D] focus:outline-none focus:ring-2 focus:ring-[#E87516]/40"
        />
        <div className="flex justify-between text-[11px] text-[#665045] mt-1">
          <span>Fare and driver details are confirmed directly by our team — no online payment.</span>
          <span className="tabular-nums">{additionalRequirements.length} / 1500</span>
        </div>
      </div>

      <div className="pt-3 border-t border-[#E8D9C3] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <p className="text-xs text-[#665045]">
          Planning temple sightseeing instead?{' '}
          <Link to="/taxi-booking" className="text-[#701F27] font-semibold hover:underline">
            Explore Local Sightseeing Taxi
          </Link>
        </p>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#E87516] hover:bg-[#C8600D] disabled:opacity-60 text-white text-sm font-semibold transition-colors shadow-sm whitespace-nowrap cursor-pointer"
        >
          {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
          {isAuthenticated ? 'Submit Cab Booking Request' : 'Sign In to Request Cab'}
        </button>
      </div>
    </form>
  );
}
