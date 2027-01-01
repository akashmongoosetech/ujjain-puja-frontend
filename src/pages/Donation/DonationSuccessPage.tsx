import { useCallback, useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Download,
  Loader2,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { Seo } from '../../components/common/Seo';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { formatINR } from '../../utils/format';
import { donationApi } from '../../services/poojanApi';
import type { DonationPublicStatus } from '../../types/donation';

export function DonationSuccessPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [donation, setDonation] = useState<DonationPublicStatus & { receiptToken?: string } | null>(null);
  const [verified, setVerified] = useState(false);
  const [verifying, setVerifying] = useState(true);
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);

  const reference = searchParams.get('reference') || '';

  const verifyPayment = useCallback(async () => {
    if (!reference) {
      setVerifyError('No donation reference provided.');
      setVerifying(false);
      return;
    }
    setVerifying(true);
    setVerifyError(null);
    try {
      const res = await donationApi.verifyDonationPayment(reference);
      const data = res.data;
      setDonation({ ...data, receiptToken: data.receiptToken });
      setVerified(Boolean(data.verified) && data.paymentStatus === 'SUCCESS');
      if (data.paymentStatus === 'FAILED' || data.paymentStatus === 'USER_DROPPED') {
        navigate(`/donation/failed?reference=${encodeURIComponent(reference)}`);
      }
    } catch (err) {
      setVerifyError(err instanceof Error ? err.message : 'Unable to verify payment. Please try again.');
    } finally {
      setVerifying(false);
    }
  }, [reference, navigate]);

  useEffect(() => {
    verifyPayment();
  }, [verifyPayment]);

  const retryVerify = useCallback(() => {
    verifyPayment();
  }, [verifyPayment]);

  const handleDownloadReceipt = async () => {
    const token = donation?.receiptToken;
    const receiptNumber = donation?.receiptNumber;
    if (!token || !receiptNumber) return;
    setDownloading(true);
    try {
      const blob = await donationApi.downloadReceipt(token);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${receiptNumber}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Receipt download failed:', err);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <>
      <Seo title="Donation Successful | Ujjayini Puja" description="Your donation has been verified and confirmed. Download your official donation receipt." path="/donation/success" />
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Donation', to: '/donation' }, { label: 'Success' }]} />

      <div className="min-h-screen bg-[#FFF9F0]">
        <div className="max-w-xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          {verifying ? (
            <div className="text-center py-20">
              <Loader2 className="w-10 h-10 animate-spin text-[#E87516] mx-auto mb-4" />
              <h2 className="font-display text-2xl font-bold text-[#35251D]">Verifying Payment…</h2>
              <p className="text-[#665045] mt-2">Please wait while we confirm your donation with the payment gateway.</p>
            </div>
          ) : !verified || donation?.paymentStatus !== 'SUCCESS' ? (
            <div className="text-center py-20">
              <ShieldCheck className="w-10 h-10 text-[#701F27] mx-auto mb-4" />
              <h2 className="font-display text-2xl font-bold text-[#35251D]">Verification Pending</h2>
              <p className="text-[#665045] mt-2">{verifyError || 'Your payment is still being confirmed. Please retry in a few seconds.'}</p>
              <button
                onClick={retryVerify}
                className="mt-6 inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#E87516] text-white font-semibold hover:bg-[#C8600D]"
              >
                <RefreshCw className="w-4 h-4" /> Retry Verification
              </button>
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 className="w-8 h-8 text-emerald-600" />
              </div>
              <h2 className="font-display text-3xl font-bold text-[#35251D] mb-2">
                Donation Successful
              </h2>
              <p className="text-[#665045] mb-8">
                Thank you for your generous contribution. Your donation has been verified and confirmed.
              </p>

              <div className="bg-white border border-[#E5DDD0] rounded-2xl p-6 sm:p-8 space-y-4 mb-8">
                <div className="flex justify-between">
                  <span className="text-[#665045] text-sm">Donation Reference</span>
                  <span className="font-medium text-[#35251D] tabular-nums">{donation?.donationReference || '—'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#665045] text-sm">Category</span>
                  <span className="font-medium text-[#35251D]">
                    {donation?.categorySnapshot?.nameEnglish || '—'} ({donation?.categorySnapshot?.nameHindi || ''})
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#665045] text-sm">Amount</span>
                  <span className="font-bold text-[#701F27] tabular-nums">{formatINR(donation?.amount || 0)}</span>
                </div>
                {donation?.cashfreePaymentId && (
                  <div className="flex justify-between">
                    <span className="text-[#665045] text-sm">Transaction ID</span>
                    <span className="font-medium text-[#35251D] tabular-nums">{donation.cashfreePaymentId}</span>
                  </div>
                )}
                {donation?.receiptNumber && (
                  <div className="flex justify-between">
                    <span className="text-[#665045] text-sm">Receipt Number</span>
                    <span className="font-medium text-[#35251D] tabular-nums">{donation.receiptNumber}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-[#665045] text-sm">Payment Status</span>
                  <span className="text-emerald-600 font-medium">Verified & Paid</span>
                </div>
              </div>

              {donation?.receiptNumber && donation?.receiptToken ? (
                <button
                  onClick={handleDownloadReceipt}
                  disabled={downloading}
                  className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-[#701F27] hover:bg-[#54151B] text-white font-semibold shadow-lg shadow-[#701F27]/30 transition-all"
                >
                  <Download className="w-5 h-5" />
                  Download Receipt PDF
                </button>
              ) : donation?.receiptNumber ? (
                <p className="text-xs text-[#665045] mt-4">
                  Your receipt download link has been sent to your email address.
                </p>
              ) : (
                <p className="text-xs text-[#665045] mt-4">
                  Receipt will be available shortly. Please check your email.
                </p>
              )}

              <button
                onClick={() => navigate('/')}
                className="mt-8 inline-flex items-center gap-2 px-6 py-2.5 rounded-lg border border-[#E5DDD0] text-[#35251D] font-semibold hover:bg-[#FAF7F2]"
              >
                <ArrowLeft className="w-4 h-4" /> Back to Home
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
