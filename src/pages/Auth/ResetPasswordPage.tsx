import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { Seo } from '../../components/common/Seo';
import { isBackendApiEnabled } from '../../services/apiClient';
import { authApi } from '../../services/poojanApi';

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const backendEnabled = isBackendApiEnabled();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    if (backendEnabled && !token) {
      setError('This reset link is invalid or has expired. Please request a new one from Forgot Password.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      if (backendEnabled) {
        await authApi.resetPassword(token, password);
      }
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not reset your password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Seo
        title="Reset Password – Ujjain Puja"
        description="Set a new password for your Ujjain Puja account."
        canonicalPath="/reset-password"
      />
      <section className="max-w-md mx-auto px-4 py-16">
        <div className="bg-white border border-[#E8D9C3] rounded-2xl p-8 shadow-sm">
          <h1 className="font-display text-2xl font-bold text-[#35251D]">Reset Password</h1>
          <p className="text-sm text-[#665045] mt-1.5">
            Choose a new password for your account. Signed-in users can also update passwords
            directly inside their dashboard.
          </p>

          {done ? (
            <div className="mt-6 bg-[#FBF2E4] border border-[#D4A64A] rounded-xl p-5 text-center space-y-3">
              <CheckCircle2 className="w-8 h-8 text-[#E87516] mx-auto" />
              <p className="text-sm text-[#35251D]">Your password has been updated. Please sign in with your new password.</p>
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
                <label htmlFor="reset-pwd" className="block text-sm font-medium text-[#35251D] mb-1">
                  New Password
                </label>
                <input
                  id="reset-pwd"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={8}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D9C3] bg-[#FFF9F0]/60 text-sm"
                />
              </div>
              <div>
                <label htmlFor="reset-confirm" className="block text-sm font-medium text-[#35251D] mb-1">
                  Confirm New Password
                </label>
                <input
                  id="reset-confirm"
                  type="password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  minLength={8}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D9C3] bg-[#FFF9F0]/60 text-sm"
                />
              </div>
              {error && <p role="alert" className="text-xs text-[#701F27]">{error}</p>}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-lg bg-[#E87516] hover:bg-[#C8600D] disabled:opacity-60 text-white text-sm font-semibold cursor-pointer inline-flex items-center justify-center gap-2"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                Update Password
              </button>
            </form>
          )}
        </div>
      </section>
    </>
  );
}
