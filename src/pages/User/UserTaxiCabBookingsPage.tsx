import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Car,
  Compass,
  Loader2,
  MessageCircle,
  Phone,
  RefreshCw,
  Route,
  X,
} from 'lucide-react';
import { Seo } from '../../components/common/Seo';
import { SITE_CONFIG } from '../../data/images';
import { localTaxiApi, longDistanceCabApi } from '../../services/travelApi';
import {
  CAB_PREFERENCE_LABELS,
  LOCAL_TAXI_SERVICE_LABELS,
  buildTravelWhatsAppUrl,
  formatPickupTime12h,
  formatTravelApiError,
  formatTravelDate,
  formatTravelDateTime,
  getTravelStatusLabel,
  getTravelStatusTone,
} from '../../utils/travelRules';
import type {
  LocalTaxiBookingRecord,
  LongDistanceCabBookingRecord,
} from '../../types/travel';

type ActiveTab = 'local' | 'cab';

export function UserTaxiCabBookingsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab: ActiveTab = searchParams.get('tab') === 'cab' ? 'cab' : 'local';
  const [activeTab, setActiveTab] = useState<ActiveTab>(initialTab);

  const [localItems, setLocalItems] = useState<LocalTaxiBookingRecord[]>([]);
  const [cabItems, setCabItems] = useState<LongDistanceCabBookingRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedLocal, setSelectedLocal] = useState<LocalTaxiBookingRecord | null>(null);
  const [selectedCab, setSelectedCab] = useState<LongDistanceCabBookingRecord | null>(null);

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam === 'cab' || tabParam === 'local') {
      setActiveTab(tabParam);
    }
  }, [searchParams]);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [localRes, cabRes] = await Promise.all([
        localTaxiApi.listMyBookings(),
        longDistanceCabApi.listMyBookings(),
      ]);
      setLocalItems(localRes.data ?? []);
      setCabItems(cabRes.data ?? []);
    } catch (err) {
      setError(formatTravelApiError(err, 'Unable to load your taxi and cab bookings.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadBookings();
  }, [loadBookings]);

  const switchTab = (next: ActiveTab) => {
    setActiveTab(next);
    setSearchParams({ tab: next });
  };

  return (
    <>
      <Seo
        title="My Taxi & Cab Bookings | User Portal"
        description="View your submitted local sightseeing taxi requests and long-distance cab bookings."
        canonicalPath="/user/taxi-bookings"
      />

      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#35251D]">
              My Taxi &amp; Cab Bookings
            </h1>
            <p className="text-sm text-[#665045] mt-1">
              Track your local sightseeing taxi requests and long-distance intercity cab bookings privately.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/taxi-booking"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#E8D9C3] bg-white hover:bg-[#FBF2E4] text-[#35251D] text-xs font-semibold whitespace-nowrap"
            >
              <Compass className="w-3.5 h-3.5 text-[#701F27]" aria-hidden="true" />
              Request Local Taxi
            </Link>
            <Link
              to="/cab-booking"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#E87516] hover:bg-[#C8600D] text-white text-xs font-semibold whitespace-nowrap"
            >
              <Route className="w-3.5 h-3.5" aria-hidden="true" />
              Request Cab
            </Link>
          </div>
        </div>

        {/* Separated Tabs */}
        <div
          role="tablist"
          aria-label="Booking type tabs"
          className="inline-flex p-1 rounded-xl bg-[#FBF2E4] border border-[#E8D9C3] gap-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'local'}
            onClick={() => switchTab('local')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'local'
                ? 'bg-[#701F27] text-white shadow-sm'
                : 'text-[#665045] hover:text-[#35251D]'
            }`}
          >
            Local Taxi Bookings ({localItems.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'cab'}
            onClick={() => switchTab('cab')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'cab'
                ? 'bg-[#701F27] text-white shadow-sm'
                : 'text-[#665045] hover:text-[#35251D]'
            }`}
          >
            Long-Distance Cab Bookings ({cabItems.length})
          </button>
        </div>

        {loading && (
          <div className="bg-white border border-[#E8D9C3] rounded-2xl p-12 flex items-center justify-center gap-3 text-sm text-[#665045]">
            <Loader2 className="w-5 h-5 animate-spin text-[#E87516]" aria-hidden="true" />
            Loading your bookings...
          </div>
        )}

        {!loading && error && (
          <div className="bg-white border border-[#E8D9C3] rounded-2xl p-8 text-center space-y-3">
            <AlertCircle className="w-8 h-8 text-[#701F27] mx-auto" aria-hidden="true" />
            <p className="text-sm text-[#35251D] max-w-md mx-auto">{error}</p>
            <button
              type="button"
              onClick={() => void loadBookings()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#701F27] hover:bg-[#54151B] text-white text-xs font-semibold cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              Retry
            </button>
          </div>
        )}

        {/* Local Taxi Tab */}
        {!loading && !error && activeTab === 'local' && (
          localItems.length === 0 ? (
            <div className="bg-white border border-[#E8D9C3] rounded-2xl p-10 text-center space-y-3">
              <Car className="w-8 h-8 text-[#D4A64A] mx-auto" aria-hidden="true" />
              <p className="font-display text-xl font-bold text-[#35251D]">
                No local taxi bookings yet
              </p>
              <p className="text-sm text-[#665045]">
                Explore Ujjain, Nalkheda, Omkareshwar, or Indore local sightseeing taxis to submit a request.
              </p>
              <Link
                to="/taxi-booking"
                className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-[#E87516] hover:bg-[#C8600D] text-white text-sm font-semibold"
              >
                Explore Local Taxis
              </Link>
            </div>
          ) : (
            <div className="grid gap-4">
              {localItems.map((item) => (
                <article
                  key={item.id}
                  className="bg-white border border-[#E8D9C3] rounded-2xl p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-mono font-bold text-[#701F27]">{item.bookingReference}</span>
                      <span className="text-[#C7B398]" aria-hidden="true">·</span>
                      <span className="text-[#665045]">Local Sightseeing Taxi</span>
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[11px] font-semibold ${getTravelStatusTone(item.bookingStatus)}`}
                      >
                        {getTravelStatusLabel(item.bookingStatus)}
                      </span>
                    </div>
                    <h2 className="font-display text-xl font-bold text-[#35251D]">
                      {LOCAL_TAXI_SERVICE_LABELS[item.serviceType]}
                    </h2>
                    <p className="text-sm text-[#665045]">
                      {item.pickupLocation} → {item.destination}
                    </p>
                    <p className="text-xs text-[#665045] tabular-nums">
                      Travel: {formatTravelDate(item.travelDate)} at {formatPickupTime12h(item.pickupTime)} ·{' '}
                      {item.passengerCount} passengers · Submitted {formatTravelDateTime(item.createdAt)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedLocal(item)}
                    className="px-4 py-2 rounded-lg border border-[#E8D9C3] bg-[#FFF9F0] hover:bg-[#FBF2E4] text-[#701F27] text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    View Details
                  </button>
                </article>
              ))}
            </div>
          )
        )}

        {/* Long-Distance Cab Tab */}
        {!loading && !error && activeTab === 'cab' && (
          cabItems.length === 0 ? (
            <div className="bg-white border border-[#E8D9C3] rounded-2xl p-10 text-center space-y-3">
              <Route className="w-8 h-8 text-[#D4A64A] mx-auto" aria-hidden="true" />
              <p className="font-display text-xl font-bold text-[#35251D]">
                No long-distance cab bookings yet
              </p>
              <p className="text-sm text-[#665045]">
                Request an intercity cab between Ujjain, Indore, Nalkheda, Omkareshwar, or custom cities.
              </p>
              <Link
                to="/cab-booking"
                className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-[#E87516] hover:bg-[#C8600D] text-white text-sm font-semibold"
              >
                Book Intercity Cab
              </Link>
            </div>
          ) : (
            <div className="grid gap-4">
              {cabItems.map((item) => (
                <article
                  key={item.id}
                  className="bg-white border border-[#E8D9C3] rounded-2xl p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-mono font-bold text-[#701F27]">{item.bookingReference}</span>
                      <span className="text-[#C7B398]" aria-hidden="true">·</span>
                      <span className="text-[#665045]">Long-Distance Cab</span>
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[11px] font-semibold ${getTravelStatusTone(item.bookingStatus)}`}
                      >
                        {getTravelStatusLabel(item.bookingStatus)}
                      </span>
                    </div>
                    <h2 className="font-display text-xl font-bold text-[#35251D]">
                      {item.pickupCity} → {item.dropCity}
                    </h2>
                    <p className="text-sm text-[#665045]">
                      {item.returnJourneyRequired
                        ? `Return Journey (${formatTravelDate(item.returnDate)})`
                        : 'One-Way Transfer'}{' '}
                      · {CAB_PREFERENCE_LABELS[item.cabPreference]}
                    </p>
                    <p className="text-xs text-[#665045] tabular-nums">
                      Journey: {formatTravelDate(item.journeyDate)} at {formatPickupTime12h(item.pickupTime)} ·{' '}
                      {item.passengerCount} passengers · Submitted {formatTravelDateTime(item.createdAt)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedCab(item)}
                    className="px-4 py-2 rounded-lg border border-[#E8D9C3] bg-[#FFF9F0] hover:bg-[#FBF2E4] text-[#701F27] text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    View Details
                  </button>
                </article>
              ))}
            </div>
          )
        )}
      </div>

      {/* Local Taxi Details Modal */}
      {selectedLocal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Local taxi booking details"
        >
          <div className="bg-white rounded-2xl border border-[#E8D9C3] max-w-lg w-full p-6 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-3 border-b border-[#E8D9C3] pb-3">
              <div>
                <p className="font-mono text-sm font-bold text-[#701F27]">
                  {selectedLocal.bookingReference}
                </p>
                <h2 className="font-display text-xl font-bold text-[#35251D]">
                  {LOCAL_TAXI_SERVICE_LABELS[selectedLocal.serviceType]}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLocal(null)}
                aria-label="Close modal"
                className="w-8 h-8 rounded-lg hover:bg-[#FBF2E4] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
              <div>
                <dt className="text-xs text-[#665045]">Status</dt>
                <dd className="mt-0.5">
                  <span
                    className={`inline-flex px-2 py-0.5 rounded-md border text-xs font-semibold ${getTravelStatusTone(selectedLocal.bookingStatus)}`}
                  >
                    {getTravelStatusLabel(selectedLocal.bookingStatus)}
                  </span>
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#665045]">Passengers / Days</dt>
                <dd className="font-medium text-[#35251D] tabular-nums">
                  {selectedLocal.passengerCount} pax · {selectedLocal.numberOfDays}{' '}
                  {selectedLocal.numberOfDays === 1 ? 'day' : 'days'}
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-xs text-[#665045]">Pickup Location</dt>
                <dd className="font-medium text-[#35251D]">{selectedLocal.pickupLocation}</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-xs text-[#665045]">Destination</dt>
                <dd className="font-medium text-[#35251D]">{selectedLocal.destination}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#665045]">Travel Date</dt>
                <dd className="font-medium text-[#35251D] tabular-nums">
                  {formatTravelDate(selectedLocal.travelDate)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#665045]">Pickup Time</dt>
                <dd className="font-medium text-[#35251D] tabular-nums">
                  {formatPickupTime12h(selectedLocal.pickupTime)}
                </dd>
              </div>
              {selectedLocal.additionalRequirements && (
                <div className="col-span-2">
                  <dt className="text-xs text-[#665045]">Additional Requirements</dt>
                  <dd className="text-[#35251D] whitespace-pre-wrap">
                    {selectedLocal.additionalRequirements}
                  </dd>
                </div>
              )}
            </dl>

            <div className="pt-4 border-t border-[#E8D9C3] grid sm:grid-cols-2 gap-2.5">
              <a
                href={SITE_CONFIG.phoneHref}
                className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#E87516] hover:bg-[#C8600D] text-white text-sm font-semibold"
              >
                <Phone className="w-4 h-4" aria-hidden="true" />
                Call Admin
              </a>
              <a
                href={buildTravelWhatsAppUrl(
                  `Namaste, checking status for my Local Taxi booking Ref: ${selectedLocal.bookingReference} (${LOCAL_TAXI_SERVICE_LABELS[selectedLocal.serviceType]}).`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#701F27] hover:bg-[#54151B] text-white text-sm font-semibold"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                WhatsApp Admin
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Long-Distance Cab Details Modal */}
      {selectedCab && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Long-distance cab booking details"
        >
          <div className="bg-white rounded-2xl border border-[#E8D9C3] max-w-lg w-full p-6 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-3 border-b border-[#E8D9C3] pb-3">
              <div>
                <p className="font-mono text-sm font-bold text-[#701F27]">
                  {selectedCab.bookingReference}
                </p>
                <h2 className="font-display text-xl font-bold text-[#35251D]">
                  {selectedCab.pickupCity} → {selectedCab.dropCity}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCab(null)}
                aria-label="Close modal"
                className="w-8 h-8 rounded-lg hover:bg-[#FBF2E4] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
              <div>
                <dt className="text-xs text-[#665045]">Status</dt>
                <dd className="mt-0.5">
                  <span
                    className={`inline-flex px-2 py-0.5 rounded-md border text-xs font-semibold ${getTravelStatusTone(selectedCab.bookingStatus)}`}
                  >
                    {getTravelStatusLabel(selectedCab.bookingStatus)}
                  </span>
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#665045]">Passengers</dt>
                <dd className="font-medium text-[#35251D] tabular-nums">
                  {selectedCab.passengerCount}
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-xs text-[#665045]">Exact Pickup Address</dt>
                <dd className="font-medium text-[#35251D]">{selectedCab.pickupAddress}</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-xs text-[#665045]">Exact Drop Address</dt>
                <dd className="font-medium text-[#35251D]">{selectedCab.dropAddress}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#665045]">Journey Date</dt>
                <dd className="font-medium text-[#35251D] tabular-nums">
                  {formatTravelDate(selectedCab.journeyDate)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#665045]">Pickup Time</dt>
                <dd className="font-medium text-[#35251D] tabular-nums">
                  {formatPickupTime12h(selectedCab.pickupTime)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#665045]">Return Journey</dt>
                <dd className="font-medium text-[#35251D]">
                  {selectedCab.returnJourneyRequired
                    ? `Yes (${formatTravelDate(selectedCab.returnDate)})`
                    : 'One-way only'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#665045]">Cab Preference</dt>
                <dd className="font-medium text-[#35251D]">
                  {CAB_PREFERENCE_LABELS[selectedCab.cabPreference]}
                </dd>
              </div>
              {selectedCab.luggageDetails && (
                <div className="col-span-2">
                  <dt className="text-xs text-[#665045]">Luggage</dt>
                  <dd className="text-[#35251D]">{selectedCab.luggageDetails}</dd>
                </div>
              )}
              {selectedCab.additionalRequirements && (
                <div className="col-span-2">
                  <dt className="text-xs text-[#665045]">Additional Requirements</dt>
                  <dd className="text-[#35251D] whitespace-pre-wrap">
                    {selectedCab.additionalRequirements}
                  </dd>
                </div>
              )}
            </dl>

            <div className="pt-4 border-t border-[#E8D9C3] grid sm:grid-cols-2 gap-2.5">
              <a
                href={SITE_CONFIG.phoneHref}
                className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#E87516] hover:bg-[#C8600D] text-white text-sm font-semibold"
              >
                <Phone className="w-4 h-4" aria-hidden="true" />
                Call Admin
              </a>
              <a
                href={buildTravelWhatsAppUrl(
                  `Namaste, checking status for my Cab booking Ref: ${selectedCab.bookingReference} (${selectedCab.pickupCity} to ${selectedCab.dropCity}).`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#701F27] hover:bg-[#54151B] text-white text-sm font-semibold"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                WhatsApp Admin
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
