import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Loader2,
} from 'lucide-react';
import { Seo } from '../../components/common/Seo';
import { kundliApi } from '../../services/kundliApi';
import {
  formatBirthDateDisplay,
  formatBirthTimeDisplay,
  formatKundliAmount,
  formatKundliApiError,
  getKundliStatusLabel,
} from '../../utils/kundliRules';
import type { KundliRequestRecord } from '../../types/kundli';

export function KundliSuccessPage() {
  const { requestId = '' } = useParams<{ requestId: string }>();
  const [request, setRequest] = useState<KundliRequestRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    // Always verify authoritative payment & request status directly from the backend
    kundliApi
      .getPaymentStatus(requestId, undefined, 'USER')
      .then((res) => {
        if (active && res.data?.request) {
          setRequest(res.data.request);
        } else if (active) {
          setError('Unable to load verified request status.');
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            formatKundliApiError(err, 'Unable to verify payment confirmation right now.')
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [requestId]);

  const isPaid = request?.paymentStatus === 'PAID';

  return (
    <>
      <Seo
        title={`Kundli Request Status – ${requestId} | Ujjain Puja`}
        description="Verified payment confirmation for your personalized Janam Kundli request."
        canonicalPath={`/kundli-making/success/${requestId}`}
      />

      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        {loading && (
          <div className="bg-white border border-[#E8D9C3] rounded-2xl p-12 text-center">
            <Loader2 className="w-7 h-7 animate-spin text-[#E87516] mx-auto mb-3" />
            <p className="text-sm text-[#665045]">Confirming verified payment status...</p>
          </div>
        )}

        {!loading && error && (
          <div className="bg-white border border-[#E8D9C3] rounded-2xl p-10 text-center space-y-4">
            <AlertCircle className="w-10 h-10 text-rose-700 mx-auto" />
            <h1 className="font-display text-2xl font-bold text-[#35251D]">
              Unable to Verify Confirmation
            </h1>
            <p className="text-sm text-[#665045]">{error}</p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link
                to={`/kundli-making/payment/${encodeURIComponent(requestId)}`}
                className="px-5 py-2.5 rounded-lg bg-[#E87516] text-white text-sm font-semibold"
              >
                Return to Payment Page
              </Link>
              <Link
                to="/user/kundli-requests"
                className="px-5 py-2.5 rounded-lg border border-[#E8D9C3] text-sm font-semibold text-[#35251D]"
              >
                My Kundli Requests
              </Link>
            </div>
          </div>
        )}

        {!loading && !error && request && !isPaid && (
          <div className="bg-white border border-[#E8D9C3] rounded-2xl p-10 text-center space-y-4">
            <AlertCircle className="w-10 h-10 text-amber-600 mx-auto" />
            <h1 className="font-display text-2xl font-bold text-[#35251D]">
              Payment Not Verified Yet
            </h1>
            <p className="text-sm text-[#665045] max-w-md mx-auto">
              Request <strong>{request.requestId}</strong> currently shows payment status{' '}
              <strong>{request.paymentStatus}</strong>. We never mark requests confirmed until
              Cashfree payment is verified server-side.
            </p>
            <Link
              to={`/kundli-making/payment/${encodeURIComponent(request.requestId)}`}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#E87516] hover:bg-[#C8600D] text-white text-sm font-semibold"
            >
              Complete or Retry Payment
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}

        {!loading && !error && request && isPaid && (
          <div className="bg-white border border-[#E8D9C3] rounded-2xl overflow-hidden shadow-sm">
            <div className="bg-[#701F27] text-white p-8 text-center">
              <div className="w-14 h-14 rounded-full bg-emerald-500/20 border border-emerald-300/60 flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-8 h-8 text-emerald-200" />
              </div>
              <h1 className="font-display text-3xl font-bold">Payment Successful</h1>
              <p className="text-sm text-[#FFF9F0]/85 mt-2">
                Your personalized Janam Kundli request has been confirmed and queued with our team.
              </p>
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              <dl className="grid sm:grid-cols-2 gap-4 text-sm border-b border-[#E8D9C3] pb-6">
                <div>
                  <dt className="text-xs text-[#665045]">Kundli Request ID</dt>
                  <dd className="font-mono font-bold text-[#701F27] mt-0.5">{request.requestId}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#665045]">Customer Name</dt>
                  <dd className="font-semibold text-[#35251D] mt-0.5">
                    {request.firstName} {request.lastName}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#665045]">Date of Birth</dt>
                  <dd className="font-semibold text-[#35251D] mt-0.5 tabular-nums">
                    {formatBirthDateDisplay(request.dateOfBirth)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#665045]">Birth Time</dt>
                  <dd className="font-semibold text-[#35251D] mt-0.5 tabular-nums">
                    {formatBirthTimeDisplay(request.birthTime, request.birthTimePeriod)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#665045]">Place of Birth</dt>
                  <dd className="font-semibold text-[#35251D] mt-0.5">{request.placeOfBirth}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#665045]">Amount Paid</dt>
                  <dd className="font-semibold text-[#35251D] mt-0.5 tabular-nums">
                    {formatKundliAmount(request.amount)} {request.currency}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#665045]">Payment Status</dt>
                  <dd className="font-semibold text-emerald-800 mt-0.5">{request.paymentStatus}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#665045]">Request Status</dt>
                  <dd className="font-semibold text-sky-900 mt-0.5">
                    {getKundliStatusLabel(request.requestStatus)}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-xs text-[#665045]">Cashfree Transaction Reference</dt>
                  <dd className="font-mono text-xs text-[#35251D] mt-0.5 break-all">
                    {request.paymentReference || request.paymentOrderId || '—'}
                  </dd>
                </div>
              </dl>

              <p className="text-sm text-[#665045] leading-relaxed">
                Our team will review your birth details and communicate the expected delivery
                timeline. Track every update privately inside your Devotee Dashboard.
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <Link
                  to="/user/kundli-requests"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#E87516] hover:bg-[#C8600D] text-white text-sm font-semibold transition-colors"
                >
                  View My Kundli Requests
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/kundli-making"
                  className="px-5 py-3 rounded-lg border border-[#E8D9C3] text-sm font-semibold text-[#35251D] hover:bg-[#FAF7F2]"
                >
                  Back to Kundli Page
                </Link>
              </div>
            </div>
          </div>
        )}
      </section>
    </>
  );
}
