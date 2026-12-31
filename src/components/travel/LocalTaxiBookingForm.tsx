import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Calendar,
  Car,
  CheckCircle2,
  Clock,
  Loader2,
  Lock,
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
import { LOCAL_TAXI_DESTINATIONS, LOCAL_TAXI_LIST } from '../../data/travelContent';
import { localTaxiApi } from '../../services/travelApi';
import {
  LOCAL_TAXI_SERVICE_LABELS,
  buildTravelWhatsAppUrl,
  formatPickupTime12h,
  formatTravelApiError,
  formatTravelDate,
  getTodayDateString,
  isValidTravelEmail,
  normalizeIndianMobile,
  validateTravelDateString,
} from '../../utils/travelRules';
import type {
  LocalTaxiBookingRecord,
  LocalTaxiServiceType,
  PreferredContactMethod,
} from '../../types/travel';

const DRAFT_KEY = 'ujjain_puja_local_taxi_draft_v1';

interface LocalTaxiBookingFormProps {
  defaultServiceType?: LocalTaxiServiceType;
}

interface FormErrors {
  serviceType?: string;
  fullName?: string;
  mobileNumber?: string;
  email?: string;
  pickupLocation?: string;
  destination?: string;
  travelDate?: string;
  pickupTime?: string;
  passengerCount?: string;
  numberOfDays?: string;
  additionalRequirements?: string;
}

export function LocalTaxiBookingForm({
  defaultServiceType = 'UJJAIN_DARSHAN',
}: LocalTaxiBookingFormProps) {
  const { user, isAuthenticated } = useUserAuth();
  const { showToast } = useAppContext();
  const navigate = useNavigate();
  const location = useLocation();

  const todayStr = useMemo(() => getTodayDateString(), []);

  const [serviceType, setServiceType] = useState<LocalTaxiServiceType>(defaultServiceType);
  const [fullName, setFullName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [email, setEmail] = useState('');
  const [pickupLocation, setPickupLocation] = useState('');
  const [destination, setDestination] = useState(
    LOCAL_TAXI_DESTINATIONS[defaultServiceType].defaultDestination
  );
  const [travelDate, setTravelDate] = useState('');
  const [pickupTime, setPickupTime] = useState('08:00');
  const [passengerCount, setPassengerCount] = useState('2');
  const [numberOfDays, setNumberOfDays] = useState('1');
  const [additionalRequirements, setAdditionalRequirements] = useState('');
  const [preferredContactMethod, setPreferredContactMethod] =
    useState<PreferredContactMethod>('CALL');

  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<LocalTaxiBookingRecord | null>(null);

  // Sync defaultServiceType when navigating between destination pages
  useEffect(() => {
    setServiceType(defaultServiceType);
    setDestination(LOCAL_TAXI_DESTINATIONS[defaultServiceType].defaultDestination);
    setConfirmation(null);
    setSubmitError('');
  }, [defaultServiceType]);

  // Restore draft saved prior to login redirect, then prefill from authenticated account
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(DRAFT_KEY);
      if (raw) {
        const draft = JSON.parse(raw) as Record<string, string>;
        if (!draft.route || draft.route === location.pathname) {
          if (draft.serviceType && draft.serviceType in LOCAL_TAXI_DESTINATIONS) {
            setServiceType(draft.serviceType as LocalTaxiServiceType);
          }
          if (draft.fullName) setFullName(draft.fullName);
          if (draft.mobileNumber) setMobileNumber(draft.mobileNumber);
          if (draft.email) setEmail(draft.email);
          if (draft.pickupLocation) setPickupLocation(draft.pickupLocation);
          if (draft.destination) setDestination(draft.destination);
          if (draft.travelDate) setTravelDate(draft.travelDate);
          if (draft.pickupTime) setPickupTime(draft.pickupTime);
          if (draft.passengerCount) setPassengerCount(draft.passengerCount);
          if (draft.numberOfDays) setNumberOfDays(draft.numberOfDays);
          if (draft.additionalRequirements) setAdditionalRequirements(draft.additionalRequirements);
          if (draft.preferredContactMethod === 'CALL' || draft.preferredContactMethod === 'WHATSAPP') {
            setPreferredContactMethod(draft.preferredContactMethod);
          }
        }
      }
    } catch {
      // Ignore malformed storage
    }
  }, [location.pathname]);

  useEffect(() => {
    if (!user) return;
    setFullName((prev) => prev || `${user.firstName} ${user.lastName}`.trim());
    setMobileNumber((prev) => prev || user.mobile || '');
    setEmail((prev) => prev || user.email || '');
  }, [user]);

  const persistDraftAndRedirectToLogin = () => {
    try {
      sessionStorage.setItem(
        DRAFT_KEY,
        JSON.stringify({
          route: location.pathname,
          serviceType,
          fullName,
          mobileNumber,
          email,
          pickupLocation,
          destination,
          travelDate,
          pickupTime,
          passengerCount,
          numberOfDays,
          additionalRequirements,
          preferredContactMethod,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
    const target = `${location.pathname}${location.search}#local-taxi-form`;
    navigate(`/login?redirect=${encodeURIComponent(target)}`);
  };

  const handleServiceChange = (next: LocalTaxiServiceType) => {
    setServiceType(next);
    setDestination(LOCAL_TAXI_DESTINATIONS[next].defaultDestination);
    setErrors((e) => ({ ...e, serviceType: undefined, destination: undefined }));
  };

  const validate = (): boolean => {
    const next: FormErrors = {};
    if (fullName.trim().length < 2) next.fullName = 'Enter your full name.';
    if (!normalizeIndianMobile(mobileNumber)) {
      next.mobileNumber = 'Enter a valid 10-digit Indian mobile number.';
    }
    if (!isValidTravelEmail(email)) next.email = 'Enter a valid email address.';
    if (pickupLocation.trim().length < 3) next.pickupLocation = 'Enter your pickup location.';
    if (destination.trim().length < 2) next.destination = 'Enter your destination.';
    const dateRes = validateTravelDateString(travelDate);
    if (!dateRes.valid) next.travelDate = dateRes.reason;
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(pickupTime)) {
      next.pickupTime = 'Select a valid pickup time.';
    }
    const pax = Number(passengerCount);
    if (!Number.isInteger(pax) || pax < 1 || pax > 25) {
      next.passengerCount = 'Enter passengers between 1 and 25.';
    }
    const days = Number(numberOfDays);
    if (!Number.isInteger(days) || days < 1 || days > 30) {
      next.numberOfDays = 'Enter days between 1 and 30.';
    }
    if (additionalRequirements.length > 1500) {
      next.additionalRequirements = 'Maximum 1500 characters allowed.';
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
      const res = await localTaxiApi.createBooking({
        serviceType,
        fullName: fullName.trim(),
        mobileNumber: normalizeIndianMobile(mobileNumber),
        email: email.trim().toLowerCase(),
        pickupLocation: pickupLocation.trim(),
        destination: destination.trim(),
        travelDate,
        pickupTime,
        passengerCount: Number(passengerCount),
        numberOfDays: Number(numberOfDays),
        additionalRequirements: additionalRequirements.trim(),
        preferredContactMethod,
      });

      if (!res.data) {
        throw new Error('Unable to save your booking request. Please try again.');
      }

      try {
        sessionStorage.removeItem(DRAFT_KEY);
      } catch {
        // Ignore
      }

      setConfirmation(res.data);
      showToast({
        type: 'success',
        title: res.deduplicated ? 'Booking already received' : 'Taxi request submitted',
        description: `Reference: ${res.data.bookingReference}`,
      });
    } catch (err) {
      setSubmitError(
        formatTravelApiError(err, 'Could not submit your local taxi booking request.')
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmation) {
    const whatsappText = `Namaste, I submitted a Local Sightseeing Taxi booking request.\nRef: ${confirmation.bookingReference}\nService: ${LOCAL_TAXI_SERVICE_LABELS[confirmation.serviceType]}\nDate: ${formatTravelDate(confirmation.travelDate)} at ${formatPickupTime12h(confirmation.pickupTime)}\nPassengers: ${confirmation.passengerCount}\nPlease confirm availability.`;
    const waUrl = buildTravelWhatsAppUrl(whatsappText);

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
              Local Taxi Request Submitted
            </h3>
            <p className="text-sm text-[#665045] mt-1">
              No online payment is required. Our administrator will contact you to confirm vehicle
              availability and trip details.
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
            <p className="font-semibold">{LOCAL_TAXI_SERVICE_LABELS[confirmation.serviceType]}</p>
            <p className="tabular-nums">
              {formatTravelDate(confirmation.travelDate)} · {formatPickupTime12h(confirmation.pickupTime)}
            </p>
            <p>
              {confirmation.passengerCount} pax · {confirmation.numberOfDays}{' '}
              {confirmation.numberOfDays === 1 ? 'day' : 'days'}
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
            to="/user/taxi-bookings?tab=local"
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
            Submit another request
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      id="local-taxi-form"
      onSubmit={handleSubmit}
      noValidate
      className="bg-white border border-[#E8D9C3] rounded-2xl p-6 sm:p-8 space-y-6 scroll-mt-24"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E8D9C3] pb-4">
        <div>
          <p className="text-xs font-medium text-[#701F27] tracking-wide">
            Local Sightseeing Request · No Online Payment
          </p>
          <h3 className="font-display text-2xl font-bold text-[#35251D] mt-0.5">
            Local Taxi Booking Form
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
                Fill your details now — we preserve your draft and bring you right back after login.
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

      {/* Service selector */}
      <div>
        <label
          htmlFor="taxi-service-type"
          className="block text-sm font-medium text-[#35251D] mb-1.5"
        >
          Sightseeing Taxi Service <span className="text-[#701F27]">*</span>
        </label>
        <div className="relative">
          <Car className="w-4 h-4 text-[#665045] absolute left-3.5 top-3.5 pointer-events-none" aria-hidden="true" />
          <select
            id="taxi-service-type"
            value={serviceType}
            onChange={(e) => handleServiceChange(e.target.value as LocalTaxiServiceType)}
            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#E8D9C3] bg-[#FFFDF9] text-sm text-[#35251D] focus:outline-none focus:ring-2 focus:ring-[#E87516]/40"
          >
            {LOCAL_TAXI_LIST.map((item) => (
              <option key={item.serviceType} value={item.serviceType}>
                {item.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Contact fields */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div>
          <label htmlFor="taxi-full-name" className="block text-sm font-medium text-[#35251D] mb-1">
            Full Name <span className="text-[#701F27]">*</span>
          </label>
          <div className="relative">
            <User className="w-4 h-4 text-[#665045] absolute left-3.5 top-3 pointer-events-none" aria-hidden="true" />
            <input
              id="taxi-full-name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Your full name"
              className="w-full pl-10 pr-3 py-2.5 rounded-lg border border-[#E8D9C3] bg-[#FFFDF9] text-sm text-[#35251D] focus:outline-none focus:ring-2 focus:ring-[#E87516]/40"
            />
          </div>
          {errors.fullName && <p role="alert" className="text-xs text-rose-700 mt-1">{errors.fullName}</p>}
        </div>

        <div>
          <label htmlFor="taxi-mobile" className="block text-sm font-medium text-[#35251D] mb-1">
            Mobile Number <span className="text-[#701F27]">*</span>
          </label>
          <div className="relative">
            <Phone className="w-4 h-4 text-[#665045] absolute left-3.5 top-3 pointer-events-none" aria-hidden="true" />
            <input
              id="taxi-mobile"
              type="tel"
              value={mobileNumber}
              onChange={(e) => setMobileNumber(e.target.value)}
              placeholder="10-digit mobile number"
              className="w-full pl-10 pr-3 py-2.5 rounded-lg border border-[#E8D9C3] bg-[#FFFDF9] text-sm text-[#35251D] focus:outline-none focus:ring-2 focus:ring-[#E87516]/40"
            />
          </div>
          {errors.mobileNumber && <p role="alert" className="text-xs text-rose-700 mt-1">{errors.mobileNumber}</p>}
        </div>

        <div className="sm:col-span-2 lg:col-span-1">
          <label htmlFor="taxi-email" className="block text-sm font-medium text-[#35251D] mb-1">
            Email Address <span className="text-[#701F27]">*</span>
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-[#665045] absolute left-3.5 top-3 pointer-events-none" aria-hidden="true" />
            <input
              id="taxi-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full pl-10 pr-3 py-2.5 rounded-lg border border-[#E8D9C3] bg-[#FFFDF9] text-sm text-[#35251D] focus:outline-none focus:ring-2 focus:ring-[#E87516]/40"
            />
          </div>
          {errors.email && <p role="alert" className="text-xs text-rose-700 mt-1">{errors.email}</p>}
        </div>
      </div>

      {/* Pickup & Destination */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="taxi-pickup" className="block text-sm font-medium text-[#35251D] mb-1">
            Pickup Location <span className="text-[#701F27]">*</span>
          </label>
          <div className="relative">
            <MapPin className="w-4 h-4 text-[#665045] absolute left-3.5 top-3 pointer-events-none" aria-hidden="true" />
            <input
              id="taxi-pickup"
              type="text"
              value={pickupLocation}
              onChange={(e) => setPickupLocation(e.target.value)}
              placeholder="Hotel, railway station, or street landmark"
              className="w-full pl-10 pr-3 py-2.5 rounded-lg border border-[#E8D9C3] bg-[#FFFDF9] text-sm text-[#35251D] focus:outline-none focus:ring-2 focus:ring-[#E87516]/40"
            />
          </div>
          {errors.pickupLocation && <p role="alert" className="text-xs text-rose-700 mt-1">{errors.pickupLocation}</p>}
        </div>

        <div>
          <label htmlFor="taxi-destination" className="block text-sm font-medium text-[#35251D] mb-1">
            Destination / Sightseeing Location <span className="text-[#701F27]">*</span>
          </label>
          <input
            id="taxi-destination"
            type="text"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            placeholder="Sightseeing circuit or temple"
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D9C3] bg-[#FFFDF9] text-sm text-[#35251D] focus:outline-none focus:ring-2 focus:ring-[#E87516]/40"
          />
          {errors.destination && <p role="alert" className="text-xs text-rose-700 mt-1">{errors.destination}</p>}
        </div>
      </div>

      {/* Date, Time, Passengers, Days */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <label htmlFor="taxi-date" className="block text-sm font-medium text-[#35251D] mb-1">
            Travel Date <span className="text-[#701F27]">*</span>
          </label>
          <div className="relative">
            <Calendar className="w-4 h-4 text-[#665045] absolute left-3 top-3 pointer-events-none" aria-hidden="true" />
            <input
              id="taxi-date"
              type="date"
              min={todayStr}
              value={travelDate}
              onChange={(e) => setTravelDate(e.target.value)}
              className="w-full pl-9 pr-2.5 py-2.5 rounded-lg border border-[#E8D9C3] bg-[#FFFDF9] text-sm text-[#35251D] focus:outline-none focus:ring-2 focus:ring-[#E87516]/40"
            />
          </div>
          {errors.travelDate && <p role="alert" className="text-xs text-rose-700 mt-1">{errors.travelDate}</p>}
        </div>

        <div>
          <label htmlFor="taxi-time" className="block text-sm font-medium text-[#35251D] mb-1">
            Pickup Time <span className="text-[#701F27]">*</span>
          </label>
          <div className="relative">
            <Clock className="w-4 h-4 text-[#665045] absolute left-3 top-3 pointer-events-none" aria-hidden="true" />
            <input
              id="taxi-time"
              type="time"
              value={pickupTime}
              onChange={(e) => setPickupTime(e.target.value)}
              className="w-full pl-9 pr-2.5 py-2.5 rounded-lg border border-[#E8D9C3] bg-[#FFFDF9] text-sm text-[#35251D] focus:outline-none focus:ring-2 focus:ring-[#E87516]/40"
            />
          </div>
          {errors.pickupTime && <p role="alert" className="text-xs text-rose-700 mt-1">{errors.pickupTime}</p>}
        </div>

        <div>
          <label htmlFor="taxi-passengers" className="block text-sm font-medium text-[#35251D] mb-1">
            Passengers <span className="text-[#701F27]">*</span>
          </label>
          <div className="relative">
            <Users className="w-4 h-4 text-[#665045] absolute left-3 top-3 pointer-events-none" aria-hidden="true" />
            <input
              id="taxi-passengers"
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
          <label htmlFor="taxi-days" className="block text-sm font-medium text-[#35251D] mb-1">
            Number of Days
          </label>
          <input
            id="taxi-days"
            type="number"
            min={1}
            max={30}
            value={numberOfDays}
            onChange={(e) => setNumberOfDays(e.target.value)}
            className="w-full px-3 py-2.5 rounded-lg border border-[#E8D9C3] bg-[#FFFDF9] text-sm text-[#35251D] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#E87516]/40"
          />
          {errors.numberOfDays && <p role="alert" className="text-xs text-rose-700 mt-1">{errors.numberOfDays}</p>}
        </div>
      </div>

      {/* Preferred contact method */}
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
        <label htmlFor="taxi-notes" className="block text-sm font-medium text-[#35251D] mb-1">
          Additional Requirements (Optional)
        </label>
        <textarea
          id="taxi-notes"
          rows={3}
          maxLength={1500}
          value={additionalRequirements}
          onChange={(e) => setAdditionalRequirements(e.target.value)}
          placeholder="Mention specific temples, senior citizen assistance, ritual timings, or luggage notes..."
          className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D9C3] bg-[#FFFDF9] text-sm text-[#35251D] focus:outline-none focus:ring-2 focus:ring-[#E87516]/40"
        />
        <div className="flex justify-between text-[11px] text-[#665045] mt-1">
          <span>No advance payment required — status begins as PENDING.</span>
          <span className="tabular-nums">{additionalRequirements.length} / 1500</span>
        </div>
      </div>

      <div className="pt-3 border-t border-[#E8D9C3] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <p className="text-xs text-[#665045]">
          Booking a city-to-city drop instead?{' '}
          <Link to="/cab-booking" className="text-[#701F27] font-semibold hover:underline">
            Use Long-Distance Cab Booking
          </Link>
        </p>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#E87516] hover:bg-[#C8600D] disabled:opacity-60 text-white text-sm font-semibold transition-colors shadow-sm whitespace-nowrap cursor-pointer"
        >
          {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
          {isAuthenticated ? 'Submit Taxi Booking Request' : 'Sign In to Request Taxi'}
        </button>
      </div>
    </form>
  );
}
