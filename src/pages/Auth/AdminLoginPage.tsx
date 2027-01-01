import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Loader2, ShieldCheck } from 'lucide-react';
import { Seo } from '../../components/common/Seo';
import { useAdminAuth } from '../../auth/AdminAuthContext';
import { useAppContext } from '../../context/AppContext';
import { BrandLogo } from '../../components/common/BrandLogo';

const adminLoginSchema = z.object({
  identifier: z.string().trim().min(3, 'Enter admin email, username, or mobile number.'),
  password: z.string().min(1, 'Password is required.'),
  rememberMe: z.boolean().optional(),
});

type AdminLoginForm = z.infer<typeof adminLoginSchema>;

export function AdminLoginPage() {
  const { login, backendEnabled } = useAdminAuth();
  const { showToast } = useAppContext();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const stateFrom = (location.state as { from?: string } | null)?.from;
  const target = stateFrom && stateFrom.startsWith('/admin') ? stateFrom : '/admin/dashboard';

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<AdminLoginForm>({
    resolver: zodResolver(adminLoginSchema),
    defaultValues: { identifier: '', password: '', rememberMe: false },
  });

  const onSubmit = async (values: AdminLoginForm) => {
    setAuthError(null);
    setLoading(true);
    try {
      const res = await login(values.identifier, values.password, Boolean(values.rememberMe));
      if (!res.ok) {
        setAuthError(res.error ?? 'Invalid administrator credentials.');
        return;
      }
      showToast({
        type: 'success',
        title: 'Administrator signed in',
        description: 'Welcome to the Ujjain Puja Operations Console.',
      });
      navigate(target, { replace: true });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Seo
        title="Administrator Login – Ujjain Puja Operations"
        description="Restricted administrator login console for managing Ujjain Puja bookings, users, and pandit allocations."
        canonicalPath="/admin/login"
      />

      <div className="min-h-screen bg-[#261813] flex items-center justify-center p-4 temple-lattice">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl border border-[#D4A64A]/40 overflow-hidden">
          <div className="bg-[#701F27] px-8 py-6 text-white">
            <Link to="/" className="mb-3 block">
              <BrandLogo height={40} showBrandName={true} showSanskritTag={true} />
            </Link>
            <div className="flex items-center gap-2.5 text-[#F3E4BE] text-xs font-medium mb-2">
              <ShieldCheck className="w-4 h-4 text-[#D4A64A]" aria-hidden="true" />
              Authorized Personnel Only
            </div>
            <h1 className="font-display text-2xl font-bold">Admin Operations Console</h1>
            <p className="text-xs text-[#FFF9F0]/80 mt-1">
              Sign in with predefined administrator credentials. Public registration is disabled.
            </p>
          </div>

          <div className="p-8">
            {authError && (
              <div
                role="alert"
                className="mb-4 px-4 py-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800"
              >
                {authError}
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
              <div>
                <label htmlFor="admin-identifier" className="block text-sm font-medium text-[#35251D] mb-1">
                  Admin Email / Username / Mobile
                </label>
                <input
                  id="admin-identifier"
                  type="text"
                  autoComplete="username"
                  {...register('identifier')}
                  placeholder="admin@ujjayini-pooja.sosapient.in or admin"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D9C3] bg-[#FFF9F0]/50 text-sm"
                />
                {errors.identifier && (
                  <p role="alert" className="text-xs text-[#701F27] mt-1">{errors.identifier.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="admin-password" className="block text-sm font-medium text-[#35251D] mb-1">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    {...register('password')}
                    placeholder="Enter administrator password"
                    className="w-full pl-3.5 pr-11 py-2.5 rounded-lg border border-[#E8D9C3] bg-[#FFF9F0]/50 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#665045] cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.password && (
                  <p role="alert" className="text-xs text-[#701F27] mt-1">{errors.password.message}</p>
                )}
              </div>

              <div className="flex items-center justify-between text-xs">
                <label className="inline-flex items-center gap-2 text-[#35251D] cursor-pointer">
                  <input type="checkbox" {...register('rememberMe')} className="accent-[#701F27]" />
                  <span>Keep session active</span>
                </label>
                <Link to="/forgot-password" className="text-[#701F27] font-medium hover:underline">
                  Forgot password?
                </Link>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-lg bg-[#701F27] hover:bg-[#54151B] disabled:opacity-60 text-white font-semibold text-sm transition-colors cursor-pointer"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                Sign In to Admin Portal
              </button>
            </form>

            <div className="mt-5 pt-4 border-t border-[#E8D9C3] text-center">
              <Link to="/" className="text-xs text-[#665045] hover:text-[#701F27] underline">
                Return to Public Website
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
