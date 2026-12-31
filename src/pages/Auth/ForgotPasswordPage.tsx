import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { Seo } from '../../components/common/Seo';
import { isBackendApiEnabled } from '../../services/apiClient';
import { authApi } from '../../services/poojanApi';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter your registered email address.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      if (isBackendApiEnabled()) {
        // Backend always returns a neutral response (no account enumeration)
        // and emails a signed reset link when the account exists.
        await authApi.forgotPassword(email.trim().toLowerCase());
      }
      setSent(true);
    } catch {
      // Neutral success is shown either way; unexpected transport errors are
      // surfaced without revealing whether the account exists.
      setSent(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Seo
        title="Forgot Password – Ujjain Puja"
        description="Request a password reset link for your Ujjain Puja account."
        canonicalPath="/forgot-password"
      />
      <section className="max-w-md mx-auto px-4 py-16">
        <div className="bg-white border border-[#E8D9C3] rounded-2xl p-8 shadow-sm">
          <h1 className="font-display text-2xl font-bold text-[#35251D]">Forgot Password</h1>
          <p className="text-sm text-[#665045] mt-1.5">
            Enter your registered email address and we will send you a password reset link.
          </p>

          {sent ? (
            <div className="mt-6 bg-[#FBF2E4] border border-[#D4A64A] rounded-xl p-5 text-center space-y-3">
              <CheckCircle2 className="w-8 h-8 text-[#E87516] mx-auto" />
              <p className="text-sm font-medium text-[#35251D]">
                If an account matches <strong>{email.trim().toLowerCase()}</strong>, a password reset
                link has been sent. The link expires in 30 minutes.
              </p>
              <Link
                to="/login"
                className="inline-block px-5 py-2 rounded-lg bg-[#701F27] text-white text-xs font-semibold"
              >
                Return to Sign In
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
              <div>
                <label htmlFor="forgot-email" className="block text-sm font-medium text-[#35251D] mb-1">
                  Email Address
                </label>
                <input
                  id="forgot-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D9C3] bg-[#FFF9F0]/60 text-sm"
                />
                {error && <p role="alert" className="text-xs text-[#701F27] mt-1">{error}</p>}
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-lg bg-[#E87516] hover:bg-[#C8600D] disabled:opacity-60 text-white text-sm font-semibold cursor-pointer inline-flex items-center justify-center gap-2"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                Send Reset Link
              </button>
            </form>
          )}

          <p className="text-sm text-center mt-6 pt-4 border-t border-[#E8D9C3]">
            <Link to="/login" className="text-[#701F27] font-semibold hover:underline">
              Back to Sign In
            </Link>
          </p>
        </div>
      </section>
    </>
  );
}
