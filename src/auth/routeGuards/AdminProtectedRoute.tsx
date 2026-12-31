import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAdminAuth } from '../AdminAuthContext';
import { useUserAuth } from '../UserAuthContext';

export function AdminProtectedRoute() {
  const { isAuthenticated, authLoading } = useAdminAuth();
  const { isAuthenticated: isUserAuthenticated, authLoading: userLoading } = useUserAuth();
  const location = useLocation();

  if (authLoading || userLoading) {
    return (
      <div className="min-h-[40vh] flex items-center justify-center text-sm text-[#665045]" role="status">
        Checking your session…
      </div>
    );
  }

  if (!isAuthenticated) {
    // Logged-in USER attempting to access /admin/* gets explicit 403 forbidden
    if (isUserAuthenticated) {
      return <Navigate to="/403" state={{ requiredRole: 'ADMIN', from: location.pathname }} replace />;
    }
    return <Navigate to="/admin/login" state={{ from: location.pathname }} replace />;
  }

  return <Outlet />;
}
