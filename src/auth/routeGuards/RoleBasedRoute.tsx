import React from 'react';
import { Navigate } from 'react-router-dom';
import type { UserRole } from '../authTypes';
import { useUserAuth } from '../UserAuthContext';
import { useAdminAuth } from '../AdminAuthContext';

export function RoleBasedRoute({
  allowedRole,
  children,
}: {
  allowedRole: UserRole;
  children: React.ReactNode;
}) {
  const { isAuthenticated: isUser, authLoading: userLoading } = useUserAuth();
  const { isAuthenticated: isAdmin, authLoading: adminLoading } = useAdminAuth();

  if (userLoading || adminLoading) {
    return (
      <div className="min-h-[40vh] flex items-center justify-center text-sm text-[#665045]" role="status">
        Checking your session…
      </div>
    );
  }

  if (allowedRole === 'ADMIN') {
    if (!isAdmin) return <Navigate to={isUser ? '/403' : '/admin/login'} replace />;
    return <>{children}</>;
  }
  if (!isUser) return <Navigate to={isAdmin ? '/403' : '/login'} replace />;
  return <>{children}</>;
}
