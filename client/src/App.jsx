import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { PublicLayout } from './components/layout/PublicLayout';
import { AdminAuthProvider, useAdminAuth } from './context/AdminAuthContext';
import { PortalAuthProvider, usePortalAuth } from './context/PortalAuthContext';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { TrainingPage } from './pages/TrainingPage';
import { PlacementPage } from './pages/PlacementPage';
import { IndustryConnectPage } from './pages/IndustryConnectPage';
import { TeamPage } from './pages/TeamPage';
import { CareersPage } from './pages/CareersPage';
import { ContactPage } from './pages/ContactPage';
import { EnquirePage } from './pages/EnquirePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { SkeletonBlock } from './components/ui/MotionPrimitives';

// Lazy-loaded Admin CRM chunk (keeps public bundle lean)
const AdminLoginPage = lazy(() => import('./pages/admin/AdminLoginPage'));
const AdminLayout = lazy(() => import('./components/layout/AdminLayout'));
const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage'));
const AdminEnquiriesPage = lazy(() => import('./pages/admin/AdminEnquiriesPage'));
const AdminTrainingPage = lazy(() => import('./pages/admin/AdminTrainingPage'));
const AdminPlacementsPage = lazy(() => import('./pages/admin/AdminPlacementsPage'));
const AdminPartnershipsPage = lazy(() => import('./pages/admin/AdminPartnershipsPage'));
const AdminUsersPage = lazy(() => import('./pages/admin/AdminUsersPage'));
const AdminActivityPage = lazy(() => import('./pages/admin/AdminActivityPage'));
const AdminSettingsPage = lazy(() => import('./pages/admin/AdminSettingsPage'));

// Lazy-loaded Stakeholder Portal chunk (Student / College / Industry)
const PortalAuthPage = lazy(() => import('./pages/portal/PortalAuthPage'));
const StudentPortalPage = lazy(() => import('./pages/portal/StudentPortalPage'));
const CollegePortalPage = lazy(() => import('./pages/portal/CollegePortalPage'));
const IndustryPortalPage = lazy(() => import('./pages/portal/IndustryPortalPage'));

function RouteLoader() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-[#F7FAFC] p-8">
      <div className="w-full max-w-md space-y-3">
        <SkeletonBlock className="h-8 w-1/2" />
        <SkeletonBlock className="h-28 w-full rounded-2xl" />
        <SkeletonBlock className="h-10 w-full" />
      </div>
    </div>
  );
}

function AdminRoute({ allowedRoles, children }) {
  const { admin, loading } = useAdminAuth();
  if (loading) return <RouteLoader />;
  if (!admin) return <Navigate to="/admin/login" replace />;
  if (allowedRoles && !allowedRoles.includes(admin.role)) {
    return <Navigate to="/admin/dashboard" replace />;
  }
  return children;
}

function PortalRoute({ requiredRole, children }) {
  const { user, loading } = usePortalAuth();
  if (loading) return <RouteLoader />;
  if (!user) return <Navigate to={`/portal/login?role=${requiredRole}`} replace />;
  if (user.role !== requiredRole) {
    const dest =
      user.role === 'COLLEGE'
        ? '/portal/college'
        : user.role === 'INDUSTRY'
        ? '/portal/industry'
        : '/portal/student';
    return <Navigate to={dest} replace />;
  }
  return children;
}

export function AppRoutes() {
  return (
    <Suspense fallback={<RouteLoader />}>
      <Routes>
        {/* Private Admin CRM */}
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminLayout />
            </AdminRoute>
          }
        >
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboardPage />} />
          <Route path="enquiries" element={<AdminEnquiriesPage />} />
          <Route
            path="training"
            element={
              <AdminRoute allowedRoles={['SUPER_ADMIN', 'TRAINING_MANAGER']}>
                <AdminTrainingPage />
              </AdminRoute>
            }
          />
          <Route
            path="placements"
            element={
              <AdminRoute allowedRoles={['SUPER_ADMIN', 'PLACEMENT_MANAGER']}>
                <AdminPlacementsPage />
              </AdminRoute>
            }
          />
          <Route
            path="partnerships"
            element={
              <AdminRoute allowedRoles={['SUPER_ADMIN', 'OPERATIONS_MANAGER']}>
                <AdminPartnershipsPage />
              </AdminRoute>
            }
          />
          <Route
            path="users"
            element={
              <AdminRoute allowedRoles={['SUPER_ADMIN']}>
                <AdminUsersPage />
              </AdminRoute>
            }
          />
          <Route path="activity" element={<AdminActivityPage />} />
          <Route path="settings" element={<AdminSettingsPage />} />
        </Route>

        {/* Stakeholder Operational Portals (Student / College / Industry) */}
        <Route path="/portal/login" element={<PortalAuthPage mode="login" />} />
        <Route path="/portal/register" element={<PortalAuthPage mode="register" />} />
        <Route
          path="/portal/student"
          element={
            <PortalRoute requiredRole="STUDENT">
              <StudentPortalPage />
            </PortalRoute>
          }
        />
        <Route
          path="/portal/college"
          element={
            <PortalRoute requiredRole="COLLEGE">
              <CollegePortalPage />
            </PortalRoute>
          }
        />
        <Route
          path="/portal/industry"
          element={
            <PortalRoute requiredRole="INDUSTRY">
              <IndustryPortalPage />
            </PortalRoute>
          }
        />

        {/* Public Corporate Website */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/training" element={<TrainingPage />} />
          <Route path="/placement" element={<PlacementPage />} />
          <Route path="/industry-connect" element={<IndustryConnectPage />} />
          <Route path="/team" element={<TeamPage />} />
          <Route path="/careers" element={<CareersPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/enquire" element={<EnquirePage />} />
          <Route path="/enquire/:type" element={<EnquirePage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AdminAuthProvider>
        <PortalAuthProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </PortalAuthProvider>
      </AdminAuthProvider>
    </MotionConfig>
  );
}
