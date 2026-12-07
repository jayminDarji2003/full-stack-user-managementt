import { BrowserRouter, Route, Routes } from 'react-router-dom';
import {
  AuthGuard,
  GuestOnlyGuard,
  RoleGuard,
} from '@/components/auth/AuthGuard';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { DashboardPage } from '@/pages/DashboardPage';
import { LoginPage } from '@/pages/LoginPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { ProfilePage } from '@/pages/ProfilePage';
import { RegisterPage } from '@/pages/RegisterPage';
import { SettingsPage } from '@/pages/SettingsPage';
import { UserDetailPage } from '@/pages/UserDetailPage';
import { UsersPage } from '@/pages/UsersPage';

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="login"
          element={
            <GuestOnlyGuard>
              <LoginPage />
            </GuestOnlyGuard>
          }
        />
        <Route
          path="register"
          element={
            <GuestOnlyGuard>
              <RegisterPage />
            </GuestOnlyGuard>
          }
        />

        <Route
          element={
            <AuthGuard>
              <DashboardLayout />
            </AuthGuard>
          }
        >
          <Route
            index
            element={
              <RoleGuard allowedRoles={['admin', 'manager']}>
                <DashboardPage />
              </RoleGuard>
            }
          />
          <Route
            path="users"
            element={
              <RoleGuard allowedRoles={['admin', 'manager']}>
                <UsersPage />
              </RoleGuard>
            }
          />
          <Route path="users/:id" element={<UserDetailPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
