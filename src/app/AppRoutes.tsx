import { Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { DashboardPage } from '@/features/analytics/pages';
import { RequireAuth } from '@/features/auth';
import { LoginPage, ProfilePage } from '@/features/auth/pages';
import { ExperimentsPage } from '@/features/experiments/pages';
import { SettingsPage } from '@/features/settings/pages';
import { Spinner } from '@/shared/ui';
import { AppLayout } from './layout/AppLayout';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Suspense fallback={<Spinner />}><LoginPage /></Suspense>} />
      <Route element={<RequireAuth><AppLayout /></RequireAuth>}>
        <Route index element={<DashboardPage />} />
        <Route path="experiments" element={<ExperimentsPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
