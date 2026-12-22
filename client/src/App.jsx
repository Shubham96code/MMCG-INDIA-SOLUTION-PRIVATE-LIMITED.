import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { PublicLayout } from './components/layout/PublicLayout';
import { AdminAuthProvider, useAdminAuth } from './context/AdminAuthContext';
import { PortalAuthProvider, usePortalAuth } from './context/PortalAuthContext';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { FindJobsPage } from './pages/FindJobsPage';
import { ForEmployersPage } from './pages/ForEmployersPage';
import { RecruitmentProcessPage } from './pages/RecruitmentProcessPage';
import { ContactPage } from './pages/ContactPage';
import { EnquirePage } from './pages/EnquirePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { SkeletonBlock } from './components/ui/MotionPrimitives';

// Lazy-loaded Equal Four-Founder Super Admin CRM
const AdminLoginPage = lazy(() => import('./pages/admin/AdminLoginPage'));
const AdminLayout = lazy(() => import('./components/layout/AdminLayout'));
const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage'));
const AdminJobsPage = lazy(() => import('./pages/admin/AdminJobsPage'));
const AdminApplicationsPage = lazy(() => import('./pages/admin/AdminApplicationsPage'));
const AdminPlacementsPage = lazy(() => import('./pages/admin/AdminPlacementsPage'));
const AdminCandidatesPage = lazy(() => import('./pages/admin/AdminCandidatesPage'));
const AdminCompaniesPage = lazy(() => import('./pages/admin/AdminCompaniesPage'));
const AdminAgreementsPage = lazy(() => import('./pages/admin/AdminAgreementsPage'));
const AdminEnquiriesPage = lazy(() => import('./pages/admin/AdminEnquiriesPage'));
const AdminPaymentsPage = lazy(() => import('./pages/admin/AdminPaymentsPage'));
const AdminFinancePage = lazy(() => import('./pages/admin/AdminFinancePage'));
const AdminReportsPage = lazy(() => import('./pages/admin/AdminReportsPage'));
const AdminUsersPage = lazy(() => import('./pages/admin/AdminUsersPage'));
const AdminActivityPage = lazy(() => import('./pages/admin/AdminActivityPage'));
const AdminSettingsPage = lazy(() => import('./pages/admin/AdminSettingsPage'));

// Lazy-loaded Candidate & Employer Portals
const PortalAuthPage = lazy(() => import('./pages/portal/PortalAuthPage'));
const CandidatePortalPage = lazy(() => import('./pages/portal/CandidatePortalPage'));
const EmployerPortalPage = lazy(() => import('./pages/portal/EmployerPortalPage'));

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

function normalizeRole(role) {
  if (role === 'STUDENT' || role === 'CANDIDATE') return 'CANDIDATE';
  if (role === 'INDUSTRY' || role === 'EMPLOYER' || role === 'COLLEGE') return 'EMPLOYER';
  return role;
}

function PortalRoute({ requiredRole, children }) {
  const { user, loading } = usePortalAuth();
  if (loading) return <RouteLoader />;
  if (!user) return <Navigate to={`/portal/login?role=${requiredRole}`} replace />;
  if (normalizeRole(user.role) !== requiredRole) {
    return (
      <Navigate
        to={normalizeRole(user.role) === 'EMPLOYER' ? '/portal/employer' : '/portal/candidate'}
        replace
      />
    );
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
          <Route path="jobs" element={<AdminJobsPage />} />
          <Route path="applications" element={<AdminApplicationsPage />} />
          <Route path="placements" element={<AdminPlacementsPage />} />
          <Route path="candidates" element={<AdminCandidatesPage />} />
          <Route path="companies" element={<AdminCompaniesPage />} />
          <Route path="agreements" element={<AdminAgreementsPage />} />
          <Route path="enquiries" element={<AdminEnquiriesPage />} />
          <Route path="payments" element={<AdminPaymentsPage />} />
          <Route path="finance" element={<AdminFinancePage />} />
          <Route path="reports" element={<AdminReportsPage />} />
          <Route path="users" element={<AdminUsersPage />} />
          <Route path="activity" element={<AdminActivityPage />} />
          <Route path="settings" element={<AdminSettingsPage />} />
          {/* Legacy admin route redirects */}
          <Route path="training" element={<Navigate to="/admin/jobs" replace />} />
          <Route path="colleges" element={<Navigate to="/admin/companies" replace />} />
          <Route path="partnerships" element={<Navigate to="/admin/companies" replace />} />
          <Route path="workflow" element={<Navigate to="/admin/enquiries" replace />} />
        </Route>

        {/* Candidate & Employer Portals */}
        <Route path="/portal/login" element={<PortalAuthPage mode="login" />} />
        <Route path="/portal/register" element={<PortalAuthPage mode="register" />} />
        <Route
          path="/portal/candidate"
          element={
            <PortalRoute requiredRole="CANDIDATE">
              <CandidatePortalPage />
            </PortalRoute>
          }
        />
        <Route
          path="/portal/employer"
          element={
            <PortalRoute requiredRole="EMPLOYER">
              <EmployerPortalPage />
            </PortalRoute>
          }
        />
        {/* Legacy portal route redirects */}
        <Route path="/portal/student" element={<Navigate to="/portal/candidate" replace />} />
        <Route path="/portal/industry" element={<Navigate to="/portal/employer" replace />} />
        <Route path="/portal/college" element={<Navigate to="/portal/employer" replace />} />

        {/* Exclusive Public Placement & Recruitment Website (6 Core Pages) */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/find-jobs" element={<FindJobsPage />} />
          <Route path="/for-employers" element={<ForEmployersPage />} />
          <Route path="/recruitment-process" element={<RecruitmentProcessPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/enquire" element={<EnquirePage />} />
          <Route path="/enquire/:type" element={<EnquirePage />} />
          {/* Clean redirects from retired training/legacy paths */}
          <Route path="/training" element={<Navigate to="/find-jobs" replace />} />
          <Route path="/placement" element={<Navigate to="/find-jobs" replace />} />
          <Route path="/careers" element={<Navigate to="/find-jobs" replace />} />
          <Route path="/industry-connect" element={<Navigate to="/for-employers" replace />} />
          <Route path="/college-partnerships" element={<Navigate to="/for-employers" replace />} />
          <Route path="/corporate-partnerships" element={<Navigate to="/for-employers" replace />} />
          <Route path="/team" element={<Navigate to="/about" replace />} />
          <Route path="/enquire/training" element={<Navigate to="/contact" replace />} />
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
