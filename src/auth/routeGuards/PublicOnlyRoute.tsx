import { Navigate, Outlet, useSearchParams } from 'react-router-dom';
import { useUserAuth } from '../UserAuthContext';
import { useAdminAuth } from '../AdminAuthContext';

function getSafeUserRedirect(raw: string | null): string {
  if (!raw) return '/user/dashboard';
  if (raw.startsWith('/') && !raw.startsWith('//') && !raw.startsWith('/admin')) {
    return raw;
  }
  return '/user/dashboard';
}

export function PublicOnlyRoute({ role }: { role: 'USER' | 'ADMIN' }) {
  const { isAuthenticated: isUser, authLoading: userLoading } = useUserAuth();
  const { isAuthenticated: isAdmin, authLoading: adminLoading } = useAdminAuth();
  const [searchParams] = useSearchParams();

  if (userLoading || adminLoading) {
    return (
      <div className="min-h-[40vh] flex items-center justify-center text-sm text-[#665045]" role="status">
        Checking your session…
      </div>
    );
  }

  if (role === 'USER' && isUser) {
    const target = getSafeUserRedirect(searchParams.get('redirect'));
    return <Navigate to={target} replace />;
  }
  if (role === 'ADMIN' && isAdmin) {
    return <Navigate to="/admin/dashboard" replace />;
  }
  return <Outlet />;
}
