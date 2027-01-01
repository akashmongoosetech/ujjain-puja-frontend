import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Clock,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { Seo } from '../../components/common/Seo';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { donationApi } from '../../services/poojanApi';
import type { DonationPublicStatus } from '../../types/donation';

export function DonationPendingPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [donation, setDonation] = useState<DonationPublicStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [polling, setPolling] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reference = searchParams.get('reference') || '';
  const pollIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const fetchStatus = useCallback(async () => {
    if (!reference) {
      setLoading(false);
      return;
    }
    try {
      // Server-side verification against Cashfree (never trust the client callback alone).
      const res = await donationApi.verifyDonationPayment(reference);
      setDonation(res.data);
      if (res.data.paymentStatus === 'SUCCESS') {
        navigate(`/donation/success?reference=${encodeURIComponent(reference)}`);
      } else if (res.data.paymentStatus === 'FAILED' || res.data.paymentStatus === 'USER_DROPPED') {
        navigate(`/donation/failed?reference=${encodeURIComponent(reference)}`);
      }
    } catch (verifyErr) {
      try {
        const statusRes = await donationApi.getDonationStatus(reference);
        setDonation(statusRes.data);
        if (statusRes.data.paymentStatus === 'SUCCESS') {
          navigate(`/donation/success?reference=${encodeURIComponent(reference)}`);
        } else if (statusRes.data.paymentStatus === 'FAILED' || statusRes.data.paymentStatus === 'USER_DROPPED') {
          navigate(`/donation/failed?reference=${encodeURIComponent(reference)}`);
        }
      } catch {
        setError(verifyErr instanceof Error ? verifyErr.message : 'Unable to check payment status.');
      }
    } finally {
      setLoading(false);
    }
  }, [reference, navigate]);

  useEffect(() => {
    fetchStatus();
    // Poll every 5 seconds while pending
    pollIntervalRef.current = setInterval(fetchStatus, 5000);
    return () => {
      if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
    };
  }, [fetchStatus]);

  const handleRefresh = () => {
    fetchStatus();
  };

  return (
    <>
      <Seo title="Payment Processing | Ujjayini Puja" description="Your donation payment is being verified. Please wait while we confirm the transaction." path="/donation/pending" />
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Donation', to: '/donation' }, { label: 'Processing' }]} />

      <div className="min-h-screen bg-[#FFF9F0]">
        <div className="max-w-xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center py-12">
            <div className="w-16 h-16 rounded-full bg-[#FAF7F2] flex items-center justify-center mx-auto mb-6">
              <Loader2 className="w-8 h-8 animate-spin text-[#E87516]" />
            </div>
            <h2 className="font-display text-2xl font-bold text-[#35251D] mb-2">
              Payment Processing
            </h2>
            <p className="text-[#665045] mb-8">
              Your payment is being verified. Please wait while we confirm the transaction.
            </p>

            {!loading && donation && (
              <div className="bg-white border border-[#E5DDD0] rounded-2xl p-6 sm:p-8 space-y-4 mb-8">
                <div className="flex justify-between">
                  <span className="text-[#665045] text-sm">Donation Reference</span>
                  <span className="font-medium text-[#35251D] tabular-nums">{donation.donationReference}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#665045] text-sm">Category</span>
                  <span className="font-medium text-[#35251D]">
                    {donation.categorySnapshot?.nameEnglish || '—'} ({donation.categorySnapshot?.nameHindi || ''})
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#665045] text-sm">Amount</span>
                  <span className="font-bold text-[#701F27] tabular-nums">{donation.amount ? donation.amount.toLocaleString('en-IN', { style: 'currency', currency: 'INR' }) : '—'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#665045] text-sm">Status</span>
                  <span className="text-amber-600 font-medium">Payment Processing</span>
                </div>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={handleRefresh}
                disabled={loading}
                className="px-8 py-3.5 rounded-lg border border-[#E5DDD0] text-[#35251D] font-semibold hover:bg-[#FAF7F2] transition-colors disabled:opacity-50"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : (
                  <Clock className="w-4 h-4 mr-2" />
                )}
                Refresh Status
              </button>
              <button
                onClick={() => navigate('/donation')}
                className="px-8 py-3.5 rounded-lg border border-[#E5DDD0] text-[#35251D] font-semibold hover:bg-[#FAF7F2] transition-colors"
              >
                <ArrowLeft className="w-4 h-4 mr-2" /> Back to Donation
              </button>
            </div>

            {error && (
              <div className="mt-6 rounded-xl bg-rose-50 border border-rose-200 p-4">
                <p className="text-rose-800 text-sm">{error}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
