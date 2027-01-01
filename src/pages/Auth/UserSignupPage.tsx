import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Loader2, Upload } from 'lucide-react';
import { Seo } from '../../components/common/Seo';
import { useUserAuth } from '../../auth/UserAuthContext';
import { useAppContext } from '../../context/AppContext';
import { validatePasswordStrength, validateProfileImage, validateUsername } from '../../utils/validation';
import { BrandLogo } from '../../components/common/BrandLogo';

const signupSchema = z
  .object({
    firstName: z.string().trim().min(2, 'First name is required.'),
    lastName: z.string().trim().min(2, 'Last name is required.'),
    username: z
      .string()
      .trim()
      .refine((v) => validateUsername(v).valid, {
        message: 'Username must be 3–24 characters using letters, numbers, or underscores.',
      }),
    email: z.string().trim().email('Please enter a valid email address.'),
    address: z.string().trim().min(5, 'Full address is required.'),
    password: z
      .string()
      .superRefine((val, ctx) => {
        const res = validatePasswordStrength(val);
        if (!res.valid) {
          ctx.addIssue({ code: z.ZodIssueCode.custom, message: res.error ?? 'Weak password.' });
        }
      }),
    confirmPassword: z.string().min(1, 'Please confirm your password.'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

type SignupForm = z.infer<typeof signupSchema>;

export function UserSignupPage() {
  const { signup, backendEnabled } = useUserAuth();
  const { showToast } = useAppContext();
  const navigate = useNavigate();
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | undefined>(undefined);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarError, setAvatarError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupForm>({
    resolver: zodResolver(signupSchema),
  });

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAvatarError(null);
    const file = e.target.files?.[0];
    if (!file) {
      setAvatarPreview(undefined);
      setAvatarFile(null);
      return;
    }
    const validation = validateProfileImage({ type: file.type, size: file.size });
    if (!validation.valid) {
      setAvatarError(validation.error ?? 'Invalid image.');
      setAvatarFile(null);
      e.target.value = '';
      return;
    }
    setAvatarFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAvatarPreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const onSubmit = async (values: SignupForm) => {
    setFormError(null);
    if (!avatarPreview || !avatarFile) {
      setAvatarError('Profile picture is required.');
      return;
    }
    setLoading(true);
    try {
      // Strictly never passes a role field — backend enforces USER automatically.
      const res = await signup({
        firstName: values.firstName,
        lastName: values.lastName,
        username: values.username,
        email: values.email,
        address: values.address,
        password: values.password,
        avatarFile,
      });
      if (!res.ok) {
        setFormError(res.error ?? 'Unable to create account.');
        return;
      }
      showToast({
        type: 'success',
        title: 'Registration saved',
        description: 'Please complete email OTP verification to activate your account.',
      });
      navigate(`/verify-email?email=${encodeURIComponent(res.email ?? values.email)}`, {
        replace: true,
        state: {
          email: res.email ?? values.email,
        },
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Seo
        title="Create Devotee Account – Ujjain Puja"
        description="Register a customer account to book traditional Hindu pujas in Ujjain and track your ceremony status."
        canonicalPath="/signup"
      />

      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="bg-white border border-[#E8D9C3] rounded-2xl p-7 sm:p-10 shadow-sm">
          <Link to="/" className="mb-6 block">
            <BrandLogo height={48} showBrandName={true} showSanskritTag={true} />
          </Link>
          <p className="text-xs font-semibold text-[#701F27] tracking-wide">Devotee Registration</p>
          <h1 className="font-display text-3xl font-bold text-[#35251D] mt-1">
            Create Your Account
          </h1>
          <p className="text-sm text-[#665045] mt-1.5">
            All fields are required. After registration, you will verify your email address with a 6-digit OTP.
          </p>

          {formError && (
            <div
              role="alert"
              className="mt-5 px-4 py-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800"
            >
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-5">
            {/* Profile Picture Upload (Required) */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-xl bg-[#FBF2E4] border border-[#E8D9C3]">
              <div className="w-16 h-16 rounded-full overflow-hidden bg-white border border-[#D4A64A] flex items-center justify-center shrink-0">
                {avatarPreview ? (
                  <img
                    src={avatarPreview}
                    alt="Profile preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Upload className="w-5 h-5 text-[#701F27]" aria-hidden="true" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <label htmlFor="signup-avatar" className="block text-sm font-medium text-[#35251D]">
                  Profile Picture <span className="text-[#701F27]">*</span>{' '}
                  <span className="text-xs font-normal text-[#665045]">
                    (JPG, JPEG, PNG, WEBP · Max 2 MB)
                  </span>
                </label>
                <input
                  id="signup-avatar"
                  type="file"
                  required
                  accept="image/jpeg,image/jpg,image/png,image/webp"
                  onChange={handleImageChange}
                  className="mt-1.5 block w-full text-xs text-[#665045] file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border file:border-[#E8D9C3] file:bg-white file:text-xs file:font-semibold file:text-[#701F27] hover:file:bg-[#FFF9F0] cursor-pointer"
                />
                {avatarError && (
                  <p role="alert" className="text-xs text-[#701F27] mt-1">{avatarError}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="firstName" className="block text-sm font-medium text-[#35251D] mb-1">
                  First Name <span className="text-[#701F27]">*</span>
                </label>
                <input
                  id="firstName"
                  type="text"
                  {...register('firstName')}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D9C3] bg-[#FFF9F0]/60 text-sm"
                />
                {errors.firstName && (
                  <p role="alert" className="text-xs text-[#701F27] mt-1">{errors.firstName.message}</p>
                )}
              </div>
              <div>
                <label htmlFor="lastName" className="block text-sm font-medium text-[#35251D] mb-1">
                  Last Name <span className="text-[#701F27]">*</span>
                </label>
                <input
                  id="lastName"
                  type="text"
                  {...register('lastName')}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D9C3] bg-[#FFF9F0]/60 text-sm"
                />
                {errors.lastName && (
                  <p role="alert" className="text-xs text-[#701F27] mt-1">{errors.lastName.message}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="username" className="block text-sm font-medium text-[#35251D] mb-1">
                  Username <span className="text-[#701F27]">*</span>
                </label>
                <input
                  id="username"
                  type="text"
                  autoComplete="username"
                  {...register('username')}
                  placeholder="aarav_sharma"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D9C3] bg-[#FFF9F0]/60 text-sm"
                />
                {errors.username && (
                  <p role="alert" className="text-xs text-[#701F27] mt-1">{errors.username.message}</p>
                )}
              </div>
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-[#35251D] mb-1">
                  Email Address <span className="text-[#701F27]">*</span>
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  {...register('email')}
                  placeholder="devotee@sosapient.in"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D9C3] bg-[#FFF9F0]/60 text-sm"
                />
                {errors.email && (
                  <p role="alert" className="text-xs text-[#701F27] mt-1">{errors.email.message}</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="address" className="block text-sm font-medium text-[#35251D] mb-1">
                Address <span className="text-[#701F27]">*</span>
              </label>
              <textarea
                id="address"
                rows={2}
                {...register('address')}
                placeholder="Street, Area, City, State, PIN Code"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D9C3] bg-[#FFF9F0]/60 text-sm"
              />
              {errors.address && (
                <p role="alert" className="text-xs text-[#701F27] mt-1">{errors.address.message}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-[#35251D] mb-1">
                  Password <span className="text-[#701F27]">*</span>
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPwd ? 'text' : 'password'}
                    autoComplete="new-password"
                    {...register('password')}
                    placeholder="Min 8 chars, A-z, 0-9, symbol"
                    className="w-full pl-3.5 pr-11 py-2.5 rounded-lg border border-[#E8D9C3] bg-[#FFF9F0]/60 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd((v) => !v)}
                    aria-label={showPwd ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#665045] cursor-pointer"
                  >
                    {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.password && (
                  <p role="alert" className="text-xs text-[#701F27] mt-1">{errors.password.message}</p>
                )}
              </div>
              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-[#35251D] mb-1">
                  Confirm Password <span className="text-[#701F27]">*</span>
                </label>
                <input
                  id="confirmPassword"
                  type={showPwd ? 'text' : 'password'}
                  autoComplete="new-password"
                  {...register('confirmPassword')}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D9C3] bg-[#FFF9F0]/60 text-sm"
                />
                {errors.confirmPassword && (
                  <p role="alert" className="text-xs text-[#701F27] mt-1">
                    {errors.confirmPassword.message}
                  </p>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-lg bg-[#E87516] hover:bg-[#C8600D] disabled:opacity-60 text-white font-semibold text-sm transition-colors cursor-pointer"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              Create Account & Send OTP
            </button>
          </form>

          <p className="text-xs text-[#665045] mt-5 leading-relaxed">
            Public registration creates a standard customer account only. A 6-digit OTP is emailed to verify your address before you can sign in.
          </p>

          <p className="text-sm text-[#665045] mt-5 pt-5 border-t border-[#E8D9C3] text-center">
            Already registered?{' '}
            <Link to="/login" className="text-[#701F27] font-semibold hover:underline">
              Sign in here
            </Link>
          </p>
        </div>
      </section>
    </>
  );
}

