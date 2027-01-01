import { useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { Seo } from '../../components/common/Seo';
import { SafeImage } from '../../components/common/SafeImage';
import { IMAGES } from '../../data/images';
import { useUserAuth } from '../../auth/UserAuthContext';
import { useAppContext } from '../../context/AppContext';
import { BrandLogo } from '../../components/common/BrandLogo';

const loginSchema = z.object({
  identifier: z.string().trim().min(3, 'Enter your email, username, or mobile number.'),
  password: z.string().min(1, 'Password is required.'),
  rememberMe: z.boolean().optional(),
});

type LoginForm = z.infer<typeof loginSchema>;

export function UserLoginPage() {
  const { login, backendEnabled } = useUserAuth();
  const { showToast } = useAppContext();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [unverifiedEmail, setUnverifiedEmail] = useState<string | null>(null);

  const redirectParam = searchParams.get('redirect');
  const stateFrom = (location.state as { from?: string } | null)?.from;
  const rawRedirect = redirectParam || stateFrom || '/user/dashboard';
  // Prevent open redirects by allowing only relative internal routes
  const safeRedirect =
    rawRedirect.startsWith('/') && !rawRedirect.startsWith('//') && !rawRedirect.startsWith('/admin')
      ? rawRedirect
      : '/user/dashboard';

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { identifier: '', password: '', rememberMe: true },
  });

  const onSubmit = async (values: LoginForm) => {
    setAuthError(null);
    setUnverifiedEmail(null);
    setLoading(true);
    try {
      const res = await login(values.identifier, values.password, Boolean(values.rememberMe));
      if (!res.ok) {
        setAuthError(res.error ?? 'Invalid credentials.');
        if (res.code === 'EMAIL_NOT_VERIFIED') {
          setUnverifiedEmail(res.email ?? values.identifier);
        }
        return;
      }
      showToast({
        type: 'success',
        title: 'Welcome back',
        description: 'You are signed in to your Ujjain Puja devotee account.',
      });
      navigate(safeRedirect, { replace: true });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Seo
        title="Devotee Login – Ujjain Puja"
        description="Sign in to book traditional pujas in Ujjain, track booking status, and view assigned pandit details."
        canonicalPath="/login"
      />

      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 bg-white border border-[#E8D9C3] rounded-2xl overflow-hidden shadow-sm">
          {/* Left Visual Column */}
          <div className="lg:col-span-5 relative hidden lg:block bg-[#35251D]">
            <SafeImage
              src={IMAGES.shipraGhat}
              alt="Twilight lamps glowing on Shipra River in Ujjain"
              loading="eager"
              className="w-full h-full object-cover opacity-75"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#24130D]/90 via-[#351A13]/40 to-transparent flex flex-col justify-end p-8 text-white">
              <Link to="/" className="mb-4">
                <BrandLogo height={48} showBrandName={true} showSanskritTag={true} />
              </Link>
              <h2 className="font-display text-3xl font-bold mt-1">
                Your Devotee Portal
              </h2>
              <p className="text-sm text-[#FFF9F0]/85 mt-2 leading-relaxed">
                Sign in to reserve pujas, track confirmation timelines, and view assigned Vedic
                pandit details.
              </p>
            </div>
          </div>

          {/* Right Form Column */}
          <div className="lg:col-span-7 p-7 sm:p-10 lg:p-12">
            <p className="text-xs font-semibold text-[#701F27] tracking-wide">Customer Access</p>
            <h1 className="font-display text-3xl font-bold text-[#35251D] mt-1">
              Sign in to Your Account
            </h1>
            <p className="text-sm text-[#665045] mt-1.5">
              Use your registered Email Address, Username, or Mobile Number.
            </p>

            {redirectParam?.includes('/book-puja') && (
              <div className="mt-4 px-4 py-3 rounded-lg bg-[#FBF2E4] border border-[#D4A64A] text-xs text-[#35251D]">
                Please sign in or create an account to continue booking your selected puja.
              </div>
            )}

            {redirectParam?.startsWith('/blog/') && (
              <div className="mt-4 px-4 py-3 rounded-lg bg-[#FBF2E4] border border-[#D4A64A] text-xs text-[#35251D]">
                Please sign in to submit your comment on this blog article. You will be redirected right back after signing in.
              </div>
            )}

            {(redirectParam?.startsWith('/taxi-booking') || redirectParam?.startsWith('/cab-booking')) && (
              <div className="mt-4 px-4 py-3 rounded-lg bg-[#FBF2E4] border border-[#D4A64A] text-xs text-[#35251D]">
                Please sign in to submit your taxi or cab booking request. Your selected service and saved form draft will be restored automatically.
              </div>
            )}

            {authError && (
              <div
                role="alert"
                className="mt-4 px-4 py-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800 space-y-2"
              >
                <p>{authError}</p>
                {unverifiedEmail && (
                  <Link
                    to={`/verify-email?email=${encodeURIComponent(unverifiedEmail)}`}
                    className="inline-block font-semibold text-[#701F27] underline hover:text-[#E87516]"
                  >
                    Verify Email with OTP →
                  </Link>
                )}
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-4">
              <div>
                <label htmlFor="user-identifier" className="block text-sm font-medium text-[#35251D] mb-1">
                  Email / Username / Mobile Number
                </label>
                <input
                  id="user-identifier"
                  type="text"
                  autoComplete="username"
                  {...register('identifier')}
                  placeholder="user@ujjayini-pooja.sosapient.in or demo_user or 9876543210"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D9C3] bg-[#FFF9F0]/60 text-sm text-[#35251D]"
                />
                {errors.identifier && (
                  <p role="alert" className="text-xs text-[#701F27] mt-1">{errors.identifier.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="user-password" className="block text-sm font-medium text-[#35251D] mb-1">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="user-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    {...register('password')}
                    placeholder="Enter your password"
                    className="w-full pl-3.5 pr-11 py-2.5 rounded-lg border border-[#E8D9C3] bg-[#FFF9F0]/60 text-sm text-[#35251D]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#665045] hover:text-[#35251D] cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.password && (
                  <p role="alert" className="text-xs text-[#701F27] mt-1">{errors.password.message}</p>
                )}
              </div>

              <div className="flex items-center justify-between gap-3 text-sm">
                <label className="inline-flex items-center gap-2 text-[#35251D] cursor-pointer">
                  <input type="checkbox" {...register('rememberMe')} className="accent-[#E87516]" />
                  <span>Remember me</span>
                </label>
                <Link to="/forgot-password" className="text-[#701F27] font-medium hover:underline">
                  Forgot password?
                </Link>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-lg bg-[#E87516] hover:bg-[#C8600D] disabled:opacity-60 text-white font-semibold text-sm transition-colors cursor-pointer"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                Sign In
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-[#E8D9C3] flex flex-wrap items-center justify-between gap-3 text-sm">
              <p className="text-[#665045]">
                New here?{' '}
                <Link
                  to={
                    redirectParam
                      ? `/signup?redirect=${encodeURIComponent(redirectParam)}`
                      : '/signup'
                  }
                  className="text-[#701F27] font-semibold hover:underline"
                >
                  Create New Account
                </Link>
              </p>
              <Link to="/admin/login" className="text-xs text-[#665045] hover:text-[#701F27] underline">
                Admin Portal Login
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
