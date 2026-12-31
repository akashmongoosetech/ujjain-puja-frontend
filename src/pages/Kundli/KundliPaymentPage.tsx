import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Loader2,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { Seo } from '../../components/common/Seo';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { kundliApi } from '../../services/kundliApi';
import { openCashfreeCheckout } from '../../services/cashfreeCheckout';
import { useAppContext } from '../../context/AppContext';
import { FRONTEND_URL } from '../../config/urls';
import {
  formatBirthDateDisplay,
  formatBirthTimeDisplay,
  formatKundliAmount,
  formatKundliApiError,
  getKundliPaymentTone,
  getKundliStatusLabel,
  getKundliStatusTone,
} from '../../utils/kundliRules';
import type { KundliRequestRecord } from '../../types/kundli';

export function KundliPaymentPage() {
  const { requestId = '' } = useParams<{ requestId: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { showToast } = useAppContext();

  const [request, setRequest] = useState<KundliRequestRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);
  const [processingPay, setProcessingPay] = useState(false);
  const [error, setError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  const verifyWithBackend = useCallback(
    async (orderId?: string) => {
      setVerifying(true);
      setError('');
      try {
        const res = await kundliApi.getPaymentStatus(requestId, orderId, 'USER');
        const payload = res.data;
        if (!payload) throw new Error('Unable to verify payment status.');
        setRequest(payload.request);

        if (payload.verified && payload.paymentStatus === 'PAID') {
          showToast({
            type: 'success',
            title: 'Payment Verified',
            description: `Kundli request ${payload.request.requestId} is now confirmed.`,
          });
          navigate(`/kundli-making/success/${encodeURIComponent(payload.request.requestId)}`, {
            replace: true,
          });
          return true;
        }

        if (payload.amountMismatch) {
          setError('Payment amount verification failed. Please contact support with your Request ID.');
        } else if (payload.failureReason) {
          setStatusMessage(payload.failureReason);
        } else if (payload.paymentStatus === 'PENDING') {
          setStatusMessage('Payment is still awaiting confirmation from Cashfree.');
        }
        return false;
      } catch (err) {
        setError(formatKundliApiError(err, 'Unable to verify payment with the backend server.'));
        return false;
      } finally {
        setVerifying(false);
      }
    },
    [navigate, requestId, showToast]
  );

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    const returnedOrderId = searchParams.get('payment_order_id') || '';

    kundliApi
      .getMyRequestById(requestId)
      .then(async (res) => {
        if (!active || !res.data) return;
        setRequest(res.data);
        if (res.data.paymentStatus === 'PAID') {
          navigate(`/kundli-making/success/${encodeURIComponent(res.data.requestId)}`, {
            replace: true,
          });
          return;
        }
        if (returnedOrderId) {
          await verifyWithBackend(returnedOrderId);
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            formatKundliApiError(
              err,
              'Unable to load this Kundli request. Please verify you are signed in with the owning account.'
            )
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [navigate, requestId, searchParams, verifyWithBackend]);

  const handlePayNow = async (isRetry: boolean) => {
    if (!request) return;
    setProcessingPay(true);
    setError('');
    setStatusMessage('');

    try {
      const returnUrl = `${FRONTEND_URL}/kundli-making/payment/${encodeURIComponent(request.requestId)}`;
      const res = isRetry
        ? await kundliApi.retryPayment(request.requestId, returnUrl)
        : await kundliApi.createPaymentOrder(request.requestId, returnUrl);
      const order = res.data;
      if (!order?.paymentSessionId || !order?.orderId) {
        throw new Error('Cashfree payment session could not be initialized.');
      }

      const checkoutResult = await openCashfreeCheckout({
        paymentSessionId: order.paymentSessionId,
        checkoutMode: order.checkoutMode,
      });

      if (checkoutResult.outcome === 'REDIRECTED') {
        setStatusMessage('Redirecting to Cashfree checkout...');
        return;
      }

      if (checkoutResult.outcome === 'CANCELLED_OR_ERROR') {
        setStatusMessage(
          checkoutResult.message || 'Payment window closed before completion. You can safely retry.'
        );
      }

      // Always verify authoritative payment state directly with Cashfree via backend
      await verifyWithBackend(order.orderId);
    } catch (err) {
      setError(
        formatKundliApiError(
          err,
          'Unable to start Cashfree checkout right now. Please try again.'
        )
      );
    } finally {
      setProcessingPay(false);
    }
  };

  return (
    <>
      <Seo
        title={`Pay for Kundli Request ${requestId} | Ujjain Puja`}
        description="Complete secure Cashfree payment for your personalized Janam Kundli request."
        canonicalPath={`/kundli-making/payment/${requestId}`}
      />

      <section className="bg-[#FBF2E4] border-b border-[#E8D9C3] temple-lattice">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <Breadcrumbs
            items={[
              { label: 'Home', to: '/' },
              { label: 'Kundli Making', to: '/kundli-making' },
              { label: 'Payment' },
            ]}
          />
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#35251D] mt-3">
            Complete Cashfree Payment
          </h1>
          <p className="text-sm text-[#665045] mt-1.5">
            Request verification happens server-side directly with Cashfree before your request enters processing.
          </p>
        </div>
      </section>

      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        {loading && (
          <div className="bg-white border border-[#E8D9C3] rounded-2xl p-12 text-center">
            <Loader2 className="w-7 h-7 animate-spin text-[#E87516] mx-auto mb-3" />
            <p className="text-sm text-[#665045]">Loading your Kundli request details...</p>
          </div>
        )}

        {!loading && error && !request && (
          <div className="bg-white border border-[#E8D9C3] rounded-2xl p-10 text-center space-y-4">
            <AlertCircle className="w-10 h-10 text-rose-700 mx-auto" />
            <h2 className="font-display text-2xl font-bold text-[#35251D]">
              Unable to Load Payment Page
            </h2>
            <p className="text-sm text-[#665045] max-w-lg mx-auto">{error}</p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link
                to="/kundli-making"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg border border-[#E8D9C3] text-sm font-semibold text-[#35251D]"
              >
                <ArrowLeft className="w-4 h-4" /> Back to Kundli Making
              </Link>
              <Link
                to="/user/kundli-requests"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-[#701F27] text-white text-sm font-semibold"
              >
                My Kundli Requests
              </Link>
            </div>
          </div>
        )}

        {!loading && request && (
          <div className="grid md:grid-cols-12 gap-6 items-start">
            <div className="md:col-span-7 bg-white border border-[#E8D9C3] rounded-2xl p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#E8D9C3]">
                <div>
                  <p className="text-xs text-[#665045]">Request ID</p>
                  <p className="font-mono text-base font-bold text-[#701F27]">{request.requestId}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2.5 py-1 rounded border text-xs font-semibold ${getKundliPaymentTone(request.paymentStatus)}`}
                  >
                    Payment: {request.paymentStatus}
                  </span>
                  <span
                    className={`px-2.5 py-1 rounded border text-xs font-semibold ${getKundliStatusTone(request.requestStatus)}`}
                  >
                    {getKundliStatusLabel(request.requestStatus)}
                  </span>
                </div>
              </div>

              <dl className="grid sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <dt className="text-xs text-[#665045]">Full Name</dt>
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
                  <dt className="text-xs text-[#665045]">Time of Birth</dt>
                  <dd className="font-semibold text-[#35251D] mt-0.5 tabular-nums">
                    {formatBirthTimeDisplay(request.birthTime, request.birthTimePeriod)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#665045]">Place of Birth</dt>
                  <dd className="font-semibold text-[#35251D] mt-0.5">{request.placeOfBirth}</dd>
                </div>
              </dl>

              {request.additionalQuestion && (
                <div className="p-3.5 rounded-xl bg-[#FAF7F2] border border-[#E8D9C3]">
                  <p className="text-xs font-semibold text-[#701F27] mb-1">Your Question / Note</p>
                  <p className="text-sm text-[#4F3B31] whitespace-pre-line">
                    {request.additionalQuestion}
                  </p>
                </div>
              )}

              {error && (
                <div
                  role="alert"
                  className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {statusMessage && (
                <div
                  role="status"
                  className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{statusMessage}</span>
                </div>
              )}
            </div>

            <div className="md:col-span-5 bg-white border border-[#E8D9C3] rounded-2xl p-6 space-y-5">
              <div>
                <p className="text-xs text-[#665045]">Payable Amount (Server-Verified)</p>
                <p className="font-display text-4xl font-bold text-[#35251D] tabular-nums mt-1">
                  {formatKundliAmount(request.amount)}
                  <span className="text-sm font-sans font-normal text-[#665045] ml-1.5">
                    {request.currency}
                  </span>
                </p>
              </div>

              {request.paymentStatus !== 'PAID' && request.requestStatus !== 'CANCELLED' ? (
                <div className="space-y-3">
                  <button
                    type="button"
                    disabled={processingPay || verifying}
                    onClick={() =>
                      void handlePayNow(
                        request.paymentStatus === 'FAILED' || request.paymentStatus === 'CANCELLED'
                      )
                    }
                    className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-lg bg-[#E87516] hover:bg-[#C8600D] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
                  >
                    {processingPay ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <CreditCard className="w-4 h-4" />
                    )}
                    {request.paymentStatus === 'FAILED' || request.paymentStatus === 'CANCELLED'
                      ? `Retry Payment (${formatKundliAmount(request.amount)})`
                      : `Pay ${formatKundliAmount(request.amount)} with Cashfree`}
                  </button>

                  {request.paymentOrderId && (
                    <button
                      type="button"
                      disabled={verifying || processingPay}
                      onClick={() => void verifyWithBackend(request.paymentOrderId)}
                      className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg border border-[#E8D9C3] bg-[#FAF7F2] hover:bg-[#FBF2E4] text-[#35251D] text-xs font-semibold cursor-pointer"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${verifying ? 'animate-spin' : ''}`} />
                      {verifying ? 'Verifying with Cashfree...' : 'I Already Paid — Verify Status'}
                    </button>
                  )}
                </div>
              ) : request.paymentStatus === 'PAID' ? (
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-800 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  <span>Payment verified successfully.</span>
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-800">
                  This request was cancelled and cannot accept payment.
                </div>
              )}

              <div className="text-xs text-[#665045] space-y-2 pt-3 border-t border-[#E8D9C3]">
                <p className="flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#701F27] shrink-0 mt-0.5" />
                  <span>
                    Retries reuse this exact Request ID ({request.requestId}) so duplicate Kundli
                    requests are never created.
                  </span>
                </p>
                <Link
                  to="/user/kundli-requests"
                  className="inline-block text-[#701F27] font-semibold hover:underline"
                >
                  View My Kundli Requests →
                </Link>
              </div>
            </div>
          </div>
        )}
      </section>
    </>
  );
}
