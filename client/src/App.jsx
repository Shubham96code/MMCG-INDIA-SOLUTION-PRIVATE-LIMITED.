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
import { CollegePartnershipsPage } from './pages/CollegePartnershipsPage';
import { CorporatePartnershipsPage } from './pages/CorporatePartnershipsPage';
import { TeamPage } from './pages/TeamPage';
import { CareersPage } from './pages/CareersPage';
import { ContactPage } from './pages/ContactPage';
import { EnquirePage } from './pages/EnquirePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { SkeletonBlock } from './components/ui/MotionPrimitives';

// Lazy-loaded Equal Four-Founder Super Admin CRM
const AdminLoginPage = lazy(() => import('./pages/admin/AdminLoginPage'));
const AdminLayout = lazy(() => import('./components/layout/AdminLayout'));
const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage'));
const AdminWorkflowPage = lazy(() => import('./pages/admin/AdminWorkflowPage'));
const AdminEnquiriesPage = lazy(() => import('./pages/admin/AdminEnquiriesPage'));
const AdminCandidatesPage = lazy(() => import('./pages/admin/AdminCandidatesPage'));
const AdminCollegesPage = lazy(() => import('./pages/admin/AdminCollegesPage'));
const AdminCompaniesPage = lazy(() => import('./pages/admin/AdminCompaniesPage'));
const AdminTrainingPage = lazy(() => import('./pages/admin/AdminTrainingPage'));
const AdminPlacementsPage = lazy(() => import('./pages/admin/AdminPlacementsPage'));
const AdminPartnershipsPage = lazy(() => import('./pages/admin/AdminPartnershipsPage'));
const AdminFinancePage = lazy(() => import('./pages/admin/AdminFinancePage'));
const AdminPaymentsPage = lazy(() => import('./pages/admin/AdminPaymentsPage'));
const AdminReportsPage = lazy(() => import('./pages/admin/AdminReportsPage'));
const AdminUsersPage = lazy(() => import('./pages/admin/AdminUsersPage'));
const AdminActivityPage = lazy(() => import('./pages/admin/AdminActivityPage'));
const AdminSettingsPage = lazy(() => import('./pages/admin/AdminSettingsPage'));

// Lazy-loaded Stakeholder Portals
const PortalAuthPage = lazy(() => import('./pages/portal/PortalAuthPage'));
const StudentPortalPage = lazy(() => import('./pages/portal/StudentPortalPage'));
const CollegePortalPage = lazy(() => import('./pages/portal/CollegePortalPage'));
const IndustryPortalPage = lazy(() => import('./pages/portal/IndustryPortalPage'));

function RouteLoader() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-[#F7F5EF] p-8">
      <div className="w-full max-w-md space-y-3">
        <SkeletonBlock className="h-8 w-1/2" />
        <SkeletonBlock className="h-28 w-full rounded-2xl" />
        <SkeletonBlock className="h-10 w-full" />
      </div>
    </div>
  );
}

// All four founders hold identical SUPER_ADMIN permissions — zero hierarchy.
function AdminRoute({ children }) {
  const { admin, loading } = useAdminAuth();
  if (loading) return <RouteLoader />;
  if (!admin || admin.role !== 'SUPER_ADMIN') {
    return <Navigate to="/admin/login" replace />;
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
        {/* Private Equal 4-Founder Super Admin CRM */}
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
          <Route path="workflow" element={<AdminWorkflowPage />} />
          <Route path="enquiries" element={<AdminEnquiriesPage />} />
          <Route path="candidates" element={<AdminCandidatesPage />} />
          <Route path="colleges" element={<AdminCollegesPage />} />
          <Route path="companies" element={<AdminCompaniesPage />} />
          <Route path="training" element={<AdminTrainingPage />} />
          <Route path="placements" element={<AdminPlacementsPage />} />
          <Route path="partnerships" element={<AdminPartnershipsPage />} />
          <Route path="finance" element={<AdminFinancePage />} />
          <Route path="payments" element={<AdminPaymentsPage />} />
          <Route path="reports" element={<AdminReportsPage />} />
          <Route path="users" element={<AdminUsersPage />} />
          <Route path="activity" element={<AdminActivityPage />} />
          <Route path="settings" element={<AdminSettingsPage />} />
        </Route>

        {/* Stakeholder Operational Portals */}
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
          <Route path="/college-partnerships" element={<CollegePartnershipsPage />} />
          <Route path="/corporate-partnerships" element={<CorporatePartnershipsPage />} />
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
