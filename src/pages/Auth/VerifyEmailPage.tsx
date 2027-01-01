import { useEffect, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Loader2, MailCheck, RefreshCw } from 'lucide-react';
import { Seo } from '../../components/common/Seo';
import { useUserAuth } from '../../auth/UserAuthContext';
import { useAppContext } from '../../context/AppContext';
import { OTP_EXPIRY_MS, OTP_RESEND_COOLDOWN_MS } from '../../auth/authService';

export function VerifyEmailPage() {
  const { verifyEmailOtpCode, resendEmailOtp } = useUserAuth();
  const { showToast } = useAppContext();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const initialEmail =
    searchParams.get('email') ||
    (location.state as { email?: string } | null)?.email ||
    '';
  const [email, setEmail] = useState(initialEmail);
  const [otp, setOtp] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [verified, setVerified] = useState(false);
  const [cooldown, setCooldown] = useState(Math.ceil(OTP_RESEND_COOLDOWN_MS / 1000));
  const [expiresInSec, setExpiresInSec] = useState(Math.ceil(OTP_EXPIRY_MS / 1000));

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
      setExpiresInSec((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) {
      setError('Please enter your registered email address.');
      return;
    }
    if (!/^\d{6}$/.test(otp.trim())) {
      setError('Please enter the 6-digit numeric OTP.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await verifyEmailOtpCode(cleanEmail, otp.trim());
      if (!res.ok) {
        setError(res.error ?? 'OTP verification failed.');
        return;
      }
      setVerified(true);
      showToast({
        type: 'success',
        title: 'Email Verified',
        description: 'Your email has been verified. Please sign in to continue.',
      });
      window.setTimeout(() => navigate('/login', { replace: true }), 1200);
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    setError(null);
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) {
      setError('Please enter your registered email address first.');
      return;
    }
    setResending(true);
    try {
      const res = await resendEmailOtp(cleanEmail);
      if (!res.ok) {
        if (res.retryAfterSec) setCooldown(res.retryAfterSec);
        setError(res.error ?? 'Could not resend OTP.');
        return;
      }
      setOtp('');
      setCooldown(res.retryAfterSec ?? Math.ceil(OTP_RESEND_COOLDOWN_MS / 1000));
      setExpiresInSec(Math.ceil(OTP_EXPIRY_MS / 1000));
      showToast({
        type: 'info',
        title: 'New OTP Generated',
        description: 'Previous OTP codes are now invalid.',
      });
    } finally {
      setResending(false);
    }
  };

  const fmtTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  return (
    <>
      <Seo
        title="Verify Your Email – Ujjain Puja"
        description="Verify your registered email address using the 6-digit one-time passcode."
        canonicalPath="/verify-email"
      />

      <section className="max-w-lg mx-auto px-4 sm:px-6 py-14 lg:py-20">
        <div className="bg-white border border-[#E8D9C3] rounded-2xl p-7 sm:p-9 shadow-sm">
          {verified ? (
            <div className="text-center space-y-4 py-4">
              <div className="w-14 h-14 mx-auto rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h1 className="font-display text-2xl font-bold text-[#35251D]">Email Verified</h1>
              <p className="text-sm text-[#665045]">
                Your account is now verified. Redirecting you to the login page...
              </p>
              <Link
                to="/login"
                className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-[#701F27] text-white text-sm font-semibold"
              >
                Go to Login
              </Link>
            </div>
          ) : (
            <>
              <div className="w-12 h-12 rounded-xl bg-[#FBF2E4] border border-[#D4A64A]/50 flex items-center justify-center text-[#701F27]">
                <MailCheck className="w-6 h-6" />
              </div>
              <h1 className="font-display text-3xl font-bold text-[#35251D] mt-4">
                Verify Your Email
              </h1>
              <p className="text-sm text-[#665045] mt-1.5 leading-relaxed">
                Enter the 6-digit OTP generated for your account to activate email verification before signing in.
              </p>

              {error && (
                <div
                  role="alert"
                  className="mt-4 px-4 py-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800"
                >
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
                <div>
                  <label htmlFor="verify-email" className="block text-sm font-medium text-[#35251D] mb-1">
                    Registered Email
                  </label>
                  <input
                    id="verify-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="devotee@sosapient.in"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D9C3] bg-[#FFF9F0]/60 text-sm text-[#35251D]"
                  />
                </div>

                <div>
                  <label htmlFor="verify-otp" className="block text-sm font-medium text-[#35251D] mb-1">
                    6-Digit Verification OTP
                  </label>
                  <input
                    id="verify-otp"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="000000"
                    className="w-full px-4 py-3 rounded-lg border border-[#E8D9C3] bg-[#FFF9F0]/60 text-lg font-mono tracking-[0.45em] text-center text-[#35251D] tabular-nums"
                  />
                  <p className="text-xs text-[#665045] mt-1.5 tabular-nums">
                    {expiresInSec > 0 ? `Code expires in ${fmtTime(expiresInSec)}` : 'Code expired — click Resend OTP below.'}
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-lg bg-[#E87516] hover:bg-[#C8600D] disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  Verify Email
                </button>
              </form>

              <div className="mt-5 pt-4 border-t border-[#E8D9C3] flex flex-wrap items-center justify-between gap-3 text-xs">
                <button
                  type="button"
                  disabled={cooldown > 0 || resending}
                  onClick={handleResend}
                  className="inline-flex items-center gap-1.5 font-semibold text-[#701F27] hover:text-[#E87516] disabled:text-[#8B7567] disabled:cursor-not-allowed cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${resending ? 'animate-spin' : ''}`} />
                  {cooldown > 0 ? `Resend OTP in ${cooldown}s` : 'Resend OTP'}
                </button>
                <Link to="/login" className="text-[#665045] hover:text-[#701F27] underline">
                  Back to Login
                </Link>
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
}
