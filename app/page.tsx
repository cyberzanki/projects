'use client';

import { AuthProvider } from '@/lib/AuthContext';
import DashboardApp from '@/components/DashboardApp';

export default function Page() {
  return (
    <AuthProvider>
      <DashboardApp />
    </AuthProvider>
  );
}
