import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  LayoutDashboard,
  Inbox,
  GraduationCap,
  Briefcase,
  Handshake,
  Users,
  Activity,
  Settings,
  Search,
  Bell,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
  Download,
  ExternalLink,
} from 'lucide-react';
import { BRAND } from '../../data/siteData';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { exportEnquiriesCsv, getAnalyticsOverview } from '../../services/adminService';
import { Badge } from '../ui/Badge';
import { EASE_PREMIUM, PageTransition } from '../ui/MotionPrimitives';

const ROLE_LABELS = {
  SUPER_ADMIN: 'Super Admin',
  TRAINING_MANAGER: 'Training Lead',
  PLACEMENT_MANAGER: 'Placement Lead',
  OPERATIONS_MANAGER: 'Operations Lead',
};

const ROLE_INITIALS = {
  SUPER_ADMIN: 'SA',
  TRAINING_MANAGER: 'TM',
  PLACEMENT_MANAGER: 'PM',
  OPERATIONS_MANAGER: 'OM',
};

export function AdminLayout() {
  const { admin, logout } = useAdminAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [newCount, setNewCount] = useState(0);
  const [recentNotifs, setRecentNotifs] = useState([]);

  useEffect(() => {
    setMobileOpen(false);
    setNotifOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    let active = true;
    getAnalyticsOverview()
      .then((data) => {
        if (!active) return;
        setNewCount(data?.kpis?.newEnquiries || 0);
        setRecentNotifs(data?.recentActivities?.slice(0, 5) || []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [location.pathname]);

  const role = admin?.role || '';
  const overviewItems = [
    { label: 'Dashboard', to: '/admin/dashboard', icon: LayoutDashboard, show: true },
    {
      label: 'Enquiries',
      to: '/admin/enquiries',
      icon: Inbox,
      show: true,
      badge: newCount > 0 ? newCount : null,
    },
    {
      label: 'Training',
      to: '/admin/training',
      icon: GraduationCap,
      show: ['SUPER_ADMIN', 'TRAINING_MANAGER'].includes(role),
    },
    {
      label: 'Placements',
      to: '/admin/placements',
      icon: Briefcase,
      show: ['SUPER_ADMIN', 'PLACEMENT_MANAGER'].includes(role),
    },
    {
      label: 'Partnerships',
      to: '/admin/partnerships',
      icon: Handshake,
      show: ['SUPER_ADMIN', 'OPERATIONS_MANAGER'].includes(role),
    },
  ].filter((i) => i.show);

  const mgmtItems = [
    {
      label: 'Users & Team',
      to: '/admin/users',
      icon: Users,
      show: role === 'SUPER_ADMIN',
    },
    { label: 'Activity Logs', to: '/admin/activity', icon: Activity, show: true },
    { label: 'Settings', to: '/admin/settings', icon: Settings, show: true },
  ].filter((i) => i.show);

  const handleGlobalSearch = (e) => {
    e.preventDefault();
    const q = searchText.trim();
    navigate(q ? `/admin/enquiries?search=${encodeURIComponent(q)}` : '/admin/enquiries');
  };

  const handleLogout = () => {
    logout();
    navigate('/admin/login', { replace: true });
  };

  const sidebarContent = (isMobile = false) => (
    <div className="flex h-full flex-col bg-white">
      {/* Brand Header */}
      <div className="flex h-[68px] items-center justify-between border-b border-[#E8EDF2] px-4">
        <Link
          to="/admin/dashboard"
          className="flex min-w-0 items-center gap-2.5"
          aria-label="MMCG CRM Dashboard"
        >
          {collapsed && !isMobile ? (
            <img
              src={BRAND.logoMonogram}
              alt="MMCG"
              className="h-7 w-auto object-contain"
            />
          ) : (
            <>
              <img
                src={BRAND.logoHorizontal}
                alt="MMCG India Solution"
                className="h-7 w-auto max-w-[146px] object-contain aspect-[1497/331]"
              />
              <span className="rounded-md bg-[#E6F7F2] px-1.5 py-0.5 text-[0.62rem] font-bold tracking-wider text-[#0F766E]">
                CRM
              </span>
            </>
          )}
        </Link>
        {isMobile ? (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close sidebar"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E8EDF2] text-[#718096] hover:text-[#123B45]"
          >
            <X className="h-4 w-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden h-8 w-8 items-center justify-center rounded-lg text-[#718096] hover:bg-[#F7FAFC] hover:text-[#123B45] lg:flex"
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </button>
        )}
      </div>

      {/* Inline Search */}
      {(!collapsed || isMobile) && (
        <form onSubmit={handleGlobalSearch} className="px-3.5 pt-4">
          <div className="relative flex items-center">
            <Search className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#94a3b8]" />
            <input
              type="search"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search leads..."
              aria-label="Search enquiries"
              className="h-9 w-full rounded-[9px] border border-[#E8EDF2] bg-[#F7FAFC] pl-8 pr-3 text-[0.82rem] text-[#293638] placeholder:text-[#94a3b8] focus:border-[#123B45] focus:bg-white focus:outline-none"
            />
          </div>
        </form>
      )}

      {/* Navigation Groups */}
      <nav aria-label="Admin CRM navigation" className="flex-1 overflow-y-auto px-3 py-4">
        <div className="space-y-1">
          {(!collapsed || isMobile) && (
            <p className="px-2.5 pb-1.5 text-[0.65rem] font-semibold uppercase tracking-[0.09em] text-[#94a3b8]">
              Overview
            </p>
          )}
          {overviewItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                title={collapsed && !isMobile ? item.label : undefined}
                className={({ isActive }) =>
                  `flex min-h-[40px] items-center justify-between gap-2.5 rounded-[10px] px-2.5 py-2 text-[0.85rem] font-medium transition-colors ${
                    isActive
                      ? 'bg-[#E6F7F2] text-[#0F766E]'
                      : 'text-[#64748b] hover:bg-[#F7FAFC] hover:text-[#123B45]'
                  } ${collapsed && !isMobile ? 'justify-center px-2' : ''}`
                }
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-[17px] w-[17px] shrink-0" aria-hidden="true" />
                  {(!collapsed || isMobile) && <span>{item.label}</span>}
                </span>
                {(!collapsed || isMobile) && item.badge ? (
                  <span className="tabular-nums rounded-full bg-[#EAF3FF] px-2 py-0.5 text-[0.68rem] font-bold text-[#123B45]">
                    {item.badge}
                  </span>
                ) : null}
              </NavLink>
            );
          })}
        </div>

        <div className="mt-6 space-y-1">
          {(!collapsed || isMobile) && (
            <p className="px-2.5 pb-1.5 text-[0.65rem] font-semibold uppercase tracking-[0.09em] text-[#94a3b8]">
              Management
            </p>
          )}
          {mgmtItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                title={collapsed && !isMobile ? item.label : undefined}
                className={({ isActive }) =>
                  `flex min-h-[40px] items-center gap-2.5 rounded-[10px] px-2.5 py-2 text-[0.85rem] font-medium transition-colors ${
                    isActive
                      ? 'bg-[#E6F7F2] text-[#0F766E]'
                      : 'text-[#64748b] hover:bg-[#F7FAFC] hover:text-[#123B45]'
                  } ${collapsed && !isMobile ? 'justify-center px-2' : ''}`
                }
              >
                <Icon className="h-[17px] w-[17px] shrink-0" aria-hidden="true" />
                {(!collapsed || isMobile) && <span>{item.label}</span>}
              </NavLink>
            );
          })}
        </div>
      </nav>

      {/* Pinned Founder Card */}
      <div className="border-t border-[#E8EDF2] p-3">
        <div
          className={`flex items-center gap-2.5 rounded-[12px] border border-[#E8EDF2] bg-[#F7FAFC]/80 p-2.5 ${
            collapsed && !isMobile ? 'flex-col justify-center' : ''
          }`}
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[9px] bg-[#123B45] text-[0.76rem] font-bold text-white">
            {ROLE_INITIALS[role] || 'FA'}
          </span>
          {(!collapsed || isMobile) && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-[0.82rem] font-semibold text-[#123B45]">
                {ROLE_LABELS[role] || admin?.title || 'Founder'}
              </p>
              <p className="flex items-center gap-1 text-[0.68rem] font-medium text-[#0F766E]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#19A987]" />
                Active Session
              </p>
            </div>
          )}
          <button
            type="button"
            onClick={handleLogout}
            title="Sign out"
            aria-label="Sign out"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#718096] transition-colors hover:bg-white hover:text-[#b91c1c]"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-dvh bg-[#F7FAFC] text-[#293638]">
      {/* Desktop Collapsible Sidebar */}
      <motion.aside
        animate={{ width: collapsed ? 76 : 244 }}
        transition={{ duration: 0.24, ease: EASE_PREMIUM }}
        className="sticky top-0 hidden h-dvh shrink-0 border-r border-[#E8EDF2] bg-white lg:block"
      >
        {sidebarContent(false)}
      </motion.aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="absolute inset-0 bg-[#123B45]/20 backdrop-blur-[1px]"
            />
            <motion.aside
              initial={{ x: -260 }}
              animate={{ x: 0 }}
              exit={{ x: -260 }}
              transition={{ duration: 0.24, ease: EASE_PREMIUM }}
              className="relative z-10 h-full w-[256px] border-r border-[#E8EDF2] bg-white shadow-xl"
            >
              {sidebarContent(true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Header */}
        <header className="sticky top-0 z-30 flex h-[68px] items-center justify-between gap-4 border-b border-[#E8EDF2] bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E8EDF2] text-[#123B45] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <p className="truncate font-display text-[1rem] font-semibold text-[#123B45] sm:text-[1.1rem]">
                Welcome, {ROLE_LABELS[role] || 'Founder'}
              </p>
              <p className="hidden truncate text-[0.74rem] text-[#718096] sm:block">
                {BRAND.name} &middot; Live Operations
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <Link
              to="/"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-1.5 rounded-[9px] border border-[#E8EDF2] bg-white px-3 py-1.5 text-[0.78rem] font-medium text-[#718096] transition-colors hover:text-[#123B45] md:inline-flex"
            >
              Website
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                aria-label="Notifications"
                aria-expanded={notifOpen}
                className="relative flex h-9 w-9 items-center justify-center rounded-[9px] border border-[#E8EDF2] bg-white text-[#123B45] hover:bg-[#F7FAFC]"
              >
                <Bell className="h-4 w-4" />
                {newCount > 0 && (
                  <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#db2777]" />
                )}
              </button>
              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.98 }}
                    transition={{ duration: 0.16 }}
                    className="absolute right-0 mt-2 w-[300px] rounded-[14px] border border-[#E8EDF2] bg-white p-3 shadow-[0_14px_36px_rgba(18,59,69,0.12)]"
                  >
                    <div className="flex items-center justify-between border-b border-[#F1F5F9] pb-2">
                      <p className="text-[0.8rem] font-semibold text-[#123B45]">Recent Activity</p>
                      <Badge tone="blue">{newCount} New</Badge>
                    </div>
                    <div className="mt-2 space-y-2">
                      {recentNotifs.length === 0 ? (
                        <p className="py-3 text-center text-[0.78rem] text-[#718096]">
                          No recent activity yet.
                        </p>
                      ) : (
                        recentNotifs.map((n) => (
                          <div
                            key={n._id}
                            className="rounded-lg bg-[#F7FAFC] px-2.5 py-2 text-[0.78rem] text-[#293638]"
                          >
                            <p className="font-medium leading-snug">{n.summary}</p>
                            <p className="mt-0.5 text-[0.68rem] text-[#718096]">
                              {new Date(n.createdAt).toLocaleString()}
                            </p>
                          </div>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button
              type="button"
              onClick={() => exportEnquiriesCsv().catch(() => {})}
              aria-label="Export enquiries CSV"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-[9px] bg-[#123B45] px-3.5 py-1.5 text-[0.8rem] font-semibold text-white transition-colors hover:bg-[#0e2f38]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Export CSV</span>
            </button>
          </div>
        </header>

        {/* Main Workspace Canvas */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <AnimatePresence mode="wait">
            <PageTransition key={location.pathname}>
              <Outlet />
            </PageTransition>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
export default AdminLayout;
