import { useCallback, useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Loader2,
  ShieldAlert,
} from 'lucide-react';
import { Seo } from '../../components/common/Seo';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { formatINR } from '../../utils/format';
import { donationApi } from '../../services/poojanApi';
import { openCashfreeCheckout } from '../../services/cashfreeCheckout';
import type { DonationPublicStatus } from '../../types/donation';

export function DonationFailedPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [donation, setDonation] = useState<DonationPublicStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [retrying, setRetrying] = useState(false);
  const [retryError, setRetryError] = useState('');

  const reference = searchParams.get('reference') || '';

  useEffect(() => {
    if (!reference) {
      setLoading(false);
      return;
    }
    donationApi
      .getDonationStatus(reference)
      .then((res) => {
        setDonation(res.data);
      })
      .catch(() => {
        setDonation(null);
      })
      .finally(() => setLoading(false));
  }, [reference]);

  const handleRetry = async () => {
    if (!reference) {
      navigate('/donation/form');
      return;
    }
    setRetrying(true);
    setRetryError('');
    try {
      const res = await donationApi.retryDonation(reference);
      const checkout = await openCashfreeCheckout({
        paymentSessionId: res.data.paymentSessionId,
        checkoutMode: res.data.checkoutMode as 'sandbox' | 'production',
      });
      if (checkout.outcome === 'REDIRECTED') return;
      if (checkout.outcome === 'CANCELLED_OR_ERROR') {
        setRetryError(checkout.message || 'Payment was cancelled or failed. Please try again.');
        return;
      }
      navigate(`/donation/pending?reference=${encodeURIComponent(reference)}`);
    } catch (err) {
      setRetryError(err instanceof Error ? err.message : 'Unable to retry payment. Please try again.');
    } finally {
      setRetrying(false);
    }
  };

  return (
    <>
      <Seo title="Donation Failed | Ujjayini Puja" description="Your donation payment was not completed. You can retry payment or contact support." path="/donation/failed" />
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Donation', to: '/donation' }, { label: 'Payment Failed' }]} />

      <div className="min-h-screen bg-[#FFF9F0]">
        <div className="max-w-xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center py-12">
            <div className="w-16 h-16 rounded-full bg-rose-100 flex items-center justify-center mx-auto mb-6">
              <ShieldAlert className="w-8 h-8 text-rose-600" />
            </div>
            <h2 className="font-display text-2xl font-bold text-[#35251D] mb-2">
              Payment Not Completed
            </h2>
            <p className="text-[#665045] mb-8">
              Your donation payment could not be completed. Your donation record is safe and you can retry payment.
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
                  <span className="font-bold text-[#701F27] tabular-nums">{formatINR(donation.amount || 0)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#665045] text-sm">Status</span>
                  <span className="text-rose-600 font-medium">{donation.paymentStatus}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#665045] text-sm">Attempts</span>
                  <span className="font-medium text-[#35251D]">{donation.totalAttempts || 1}</span>
                </div>
              </div>
            )}

            {retryError && (
              <div className="mb-6 rounded-xl bg-rose-50 border border-rose-200 p-4">
                <p className="text-rose-800 text-sm">{retryError}</p>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={handleRetry}
                disabled={retrying}
                className="px-8 py-3.5 rounded-lg bg-[#E87516] hover:bg-[#C8600D] text-white font-semibold shadow-lg shadow-[#E87516]/30 transition-all disabled:opacity-50"
              >
                {retrying ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : (
                  <ArrowRight className="w-4 h-4" />
                )}
                Retry Payment
              </button>
              <button
                onClick={() => navigate('/')}
                className="px-8 py-3.5 rounded-lg border border-[#E5DDD0] text-[#35251D] font-semibold hover:bg-[#FAF7F2] transition-colors"
              >
                <ArrowLeft className="w-4 h-4 mr-2" /> Back to Home
              </button>
            </div>

            {loading && (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-[#E87516]" />
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
