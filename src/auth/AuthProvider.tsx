import React from 'react';
import { DataStoreProvider } from '../context/DataStoreContext';
import { UserAuthProvider } from './UserAuthContext';
import { AdminAuthProvider } from './AdminAuthContext';

/**
 * Auth providers are outermost; the API-backed data store mounts inside
 * them so it can key role-scoped fetches off the authenticated session.
 */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  return (
    <UserAuthProvider>
      <AdminAuthProvider>
        <DataStoreProvider>{children}</DataStoreProvider>
      </AdminAuthProvider>
    </UserAuthProvider>
  );
}
