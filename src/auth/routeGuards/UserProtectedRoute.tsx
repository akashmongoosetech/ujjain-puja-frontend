import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useUserAuth } from '../UserAuthContext';
import { useAdminAuth } from '../AdminAuthContext';

function AuthChecking() {
  return (
    <div className="min-h-[40vh] flex items-center justify-center text-sm text-[#665045]" role="status">
      Checking your session…
    </div>
  );
}

export function UserProtectedRoute() {
  const { isAuthenticated, authLoading } = useUserAuth();
  const { isAuthenticated: isAdminAuthenticated, authLoading: adminLoading } = useAdminAuth();
  const location = useLocation();

  if (authLoading || adminLoading) return <AuthChecking />;

  if (!isAuthenticated) {
    // If an admin tries to open user-only customer routes without a user session, deny cleanly
    if (isAdminAuthenticated) {
      return <Navigate to="/403" state={{ requiredRole: 'USER', from: location.pathname }} replace />;
    }
    const returnTo = `${location.pathname}${location.search}`;
    return <Navigate to={`/login?redirect=${encodeURIComponent(returnTo)}`} state={{ from: returnTo }} replace />;
  }

  return <Outlet />;
}
