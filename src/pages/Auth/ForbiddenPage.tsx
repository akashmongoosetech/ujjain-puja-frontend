import { Link, useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { Seo } from '../../components/common/Seo';

export function ForbiddenPage() {
  const location = useLocation();
  const requiredRole = (location.state as { requiredRole?: string } | null)?.requiredRole;

  return (
    <>
      <Seo
        title="403 Access Denied – Ujjain Puja"
        description="You do not have permission to access this protected area."
      />
      <div className="max-w-lg mx-auto px-4 py-24 text-center">
        <div className="w-16 h-16 rounded-full bg-rose-50 text-[#701F27] flex items-center justify-center mx-auto mb-5 border border-rose-200">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <p className="font-display text-5xl font-bold text-[#701F27] tabular-nums">403</p>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#35251D] mt-2">
          Access Denied
        </h1>
        <p className="text-sm text-[#665045] mt-3 leading-relaxed">
          Your current account role does not have permission to access this portal
          {requiredRole ? ` (${requiredRole} role required)` : ''}. Please sign in through the
          appropriate login page.
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/"
            className="px-5 py-2.5 rounded-lg bg-[#701F27] text-white text-sm font-semibold hover:bg-[#54151B]"
          >
            Return Home
          </Link>
          <Link
            to={requiredRole === 'ADMIN' ? '/admin/login' : '/login'}
            className="px-5 py-2.5 rounded-lg border border-[#E8D9C3] bg-white text-[#35251D] text-sm font-semibold hover:border-[#E87516]"
          >
            {requiredRole === 'ADMIN' ? 'Admin Login' : 'User Login'}
          </Link>
        </div>
      </div>
    </>
  );
}
