import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  LayoutDashboard,
  Briefcase,
  FileText,
  Award,
  UserCheck,
  Building2,
  Inbox,
  FileSignature,
  CreditCard,
  IndianRupee,
  FileBarChart2,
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

export function AdminLayout() {
  const { admin, logout } = useAdminAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [newCount, setNewCount] = useState(0);
  const [pendingTasksCount, setPendingTasksCount] = useState(0);
  const [recentNotifs, setRecentNotifs] = useState([]);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState('');

  useEffect(() => {
    setMobileOpen(false);
    setNotifOpen(false);
    setCmdOpen(false);
    setCmdQuery('');
  }, [location.pathname]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((open) => !open);
      } else if (e.key === 'Escape') {
        setCmdOpen(false);
        setNotifOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    let active = true;
    getAnalyticsOverview()
      .then((data) => {
        if (!active) return;
        setNewCount(data?.kpis?.newEnquiries || 0);
        setPendingTasksCount((data?.pendingTasks || []).length);
        setRecentNotifs(data?.recentActivities?.slice(0, 6) || []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [location.pathname]);

  // All 4 founders share identical SUPER_ADMIN permissions — zero hidden modules.
  const opsItems = [
    { label: 'Dashboard', to: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Jobs', to: '/admin/jobs', icon: Briefcase },
    { label: 'Applications', to: '/admin/applications', icon: FileText },
    { label: 'Placements', to: '/admin/placements', icon: Award },
    { label: 'Candidates', to: '/admin/candidates', icon: UserCheck },
    { label: 'Companies', to: '/admin/companies', icon: Building2 },
    { label: 'Enquiries', to: '/admin/enquiries', icon: Inbox, badge: newCount > 0 ? newCount : null },
  ];

  const govItems = [
    { label: 'Agreements', to: '/admin/agreements', icon: FileSignature },
    { label: 'Payments & Invoices', to: '/admin/payments', icon: CreditCard },
    { label: 'Revenue & Finance', to: '/admin/finance', icon: IndianRupee },
    { label: 'Reports & Exports', to: '/admin/reports', icon: FileBarChart2 },
    { label: 'Founders & Users', to: '/admin/users', icon: Users },
    { label: 'Activity Logs', to: '/admin/activity', icon: Activity },
    { label: 'Settings', to: '/admin/settings', icon: Settings },
  ];

  const handleGlobalSearch = (e) => {
    e.preventDefault();
    const q = searchText.trim();
    navigate(q ? `/admin/enquiries?search=${encodeURIComponent(q)}` : '/admin/enquiries');
  };

  const handleLogout = () => {
    logout();
    navigate('/admin/login', { replace: true });
  };

  const initials = (admin?.fullName || 'SA')
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const navCommands = [...opsItems, ...govItems].map((item) => ({
    id: `nav-${item.to}`,
    label: item.label,
    hint: 'Navigate',
    icon: item.icon,
    run: () => navigate(item.to),
  }));

  const trimmedCmd = cmdQuery.trim();
  const filteredCommands = [
    ...navCommands.filter((cmd) => !trimmedCmd || cmd.label.toLowerCase().includes(trimmedCmd.toLowerCase())),
    {
      id: 'act-export-csv',
      label: 'Export Enquiries CSV',
      hint: 'Action',
      icon: Download,
      run: () => exportEnquiriesCsv().catch(() => {}),
    },
  ];

  const renderLink = (item, isMobile) => {
    const Icon = item.icon;
    return (
      <NavLink
        key={item.to}
        to={item.to}
        title={collapsed && !isMobile ? item.label : undefined}
        className={({ isActive }) =>
          `flex min-h-[38px] items-center justify-between gap-2 rounded-[10px] px-2.5 py-2 text-[0.83rem] font-medium transition-colors ${
            isActive
              ? 'bg-[#183B35] text-white'
              : 'text-[#5D645F] hover:bg-[#F7F5EF] hover:text-[#183B35]'
          } ${collapsed && !isMobile ? 'justify-center px-2' : ''}`
        }
      >
        <span className="flex min-w-0 items-center gap-2.5">
          <Icon className="h-[16px] w-[16px] shrink-0" aria-hidden="true" />
          {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
        </span>
        {(!collapsed || isMobile) && item.badge ? (
          <span className="tabular-nums rounded-full bg-[#C6A96B] px-2 py-0.5 text-[0.66rem] font-bold text-[#183B35]">
            {item.badge}
          </span>
        ) : null}
      </NavLink>
    );
  };

  const sidebarContent = (isMobile = false) => (
    <div className="flex h-full flex-col bg-white">
      <div className="flex h-[68px] items-center justify-between border-b border-[#E5E1D8] px-4">
        <Link to="/admin/dashboard" className="flex min-w-0 items-center gap-2" aria-label="MMCG Recruitment CRM">
          {collapsed && !isMobile ? (
            <img src={BRAND.logoMonogram} alt="MMCG" className="h-7 w-auto object-contain" />
          ) : (
            <>
              <img
                src={BRAND.logoHorizontal}
                alt="MMCG India Solution"
                className="h-7 w-auto max-w-[140px] object-contain aspect-[1497/331]"
              />
              <span className="rounded-md border border-[#E4D3AA] bg-[#F6F0E2] px-1.5 py-0.5 text-[0.58rem] font-bold tracking-wider text-[#7C6330]">
                ATS
              </span>
            </>
          )}
        </Link>
        {isMobile ? (
          <button type="button" onClick={() => setMobileOpen(false)} aria-label="Close sidebar" className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5E1D8] text-[#5D645F]">
            <X className="h-4 w-4" />
          </button>
        ) : (
          <button type="button" onClick={() => setCollapsed((c) => !c)} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} className="hidden h-8 w-8 items-center justify-center rounded-lg text-[#5D645F] hover:bg-[#F7F5EF] lg:flex">
            {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
          </button>
        )}
      </div>

      {(!collapsed || isMobile) && (
        <form onSubmit={handleGlobalSearch} className="px-3.5 pt-3.5">
          <div className="relative flex items-center">
            <Search className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#5D645F]" />
            <input
              type="search"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search enquiries..."
              className="h-9 w-full rounded-[9px] border border-[#E5E1D8] bg-[#F7F5EF] pl-8 pr-3 text-[0.82rem] text-[#252925] focus:border-[#183B35] focus:bg-white focus:outline-none"
            />
          </div>
        </form>
      )}

      <nav aria-label="Admin CRM navigation" className="flex-1 overflow-y-auto px-3 py-4">
        <div className="space-y-0.5">
          {(!collapsed || isMobile) && (
            <p className="px-2.5 pb-1.5 text-[0.62rem] font-semibold uppercase tracking-[0.09em] text-[#7C6330]">
              Recruitment Ops
            </p>
          )}
          {opsItems.map((item) => renderLink(item, isMobile))}
        </div>
        <div className="mt-5 space-y-0.5">
          {(!collapsed || isMobile) && (
            <p className="px-2.5 pb-1.5 text-[0.62rem] font-semibold uppercase tracking-[0.09em] text-[#7C6330]">
              Revenue &amp; Governance
            </p>
          )}
          {govItems.map((item) => renderLink(item, isMobile))}
        </div>
      </nav>

      <div className="border-t border-[#E5E1D8] p-3">
        <div className={`flex items-center gap-2.5 rounded-[12px] border border-[#E5E1D8] bg-[#F7F5EF] p-2.5 ${collapsed && !isMobile ? 'flex-col justify-center' : ''}`}>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[9px] bg-[#183B35] text-[0.76rem] font-bold text-[#C6A96B]">
            {initials}
          </span>
          {(!collapsed || isMobile) && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-[0.82rem] font-semibold text-[#183B35]">{admin?.fullName || 'Founder'}</p>
              <p className="truncate text-[0.66rem] font-semibold text-[#7C6330]">Equal Super Admin</p>
            </div>
          )}
          <button type="button" onClick={handleLogout} title="Sign out" aria-label="Sign out" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#5D645F] hover:bg-white hover:text-[#b91c1c]">
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-dvh bg-[#F7F5EF] text-[#252925]">
      <motion.aside animate={{ width: collapsed ? 76 : 250 }} transition={{ duration: 0.24, ease: EASE_PREMIUM }} className="sticky top-0 hidden h-dvh shrink-0 border-r border-[#E5E1D8] bg-white lg:block">
        {sidebarContent(false)}
      </motion.aside>

      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMobileOpen(false)} className="absolute inset-0 bg-[#183B35]/20 backdrop-blur-[1px]" />
            <motion.aside initial={{ x: -260 }} animate={{ x: 0 }} exit={{ x: -260 }} transition={{ duration: 0.24, ease: EASE_PREMIUM }} className="relative z-10 h-full w-[262px] border-r border-[#E5E1D8] bg-white shadow-xl">
              {sidebarContent(true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-[68px] items-center justify-between gap-4 border-b border-[#E5E1D8] bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button type="button" onClick={() => setMobileOpen(true)} aria-label="Open navigation menu" className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E5E1D8] text-[#183B35] lg:hidden">
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <p className="truncate font-display text-[1rem] font-semibold text-[#183B35] sm:text-[1.08rem]">
                Welcome, {admin?.fullName || 'Founder'}
              </p>
              <p className="hidden truncate text-[0.72rem] text-[#5D645F] sm:block">
                MMCG Recruitment OS &middot; Role: SUPER_ADMIN (Equal Access)
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button type="button" onClick={() => setCmdOpen(true)} className="hidden h-9 items-center gap-2 rounded-[9px] border border-[#E5E1D8] bg-[#F7F5EF] px-3 text-[0.78rem] font-medium text-[#5D645F] hover:border-[#C6A96B] hover:text-[#183B35] sm:inline-flex">
              <Search className="h-3.5 w-3.5" />
              <span>Jump...</span>
              <kbd className="rounded border border-[#E5E1D8] bg-white px-1.5 py-0.5 text-[0.65rem] font-semibold">⌘K</kbd>
            </button>
            <Link to="/find-jobs" target="_blank" rel="noopener noreferrer" className="hidden items-center gap-1.5 rounded-[9px] border border-[#E5E1D8] bg-white px-3 py-1.5 text-[0.78rem] font-medium text-[#5D645F] hover:text-[#183B35] md:inline-flex">
              Jobs Board
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <div className="relative">
              <button type="button" onClick={() => setNotifOpen((o) => !o)} aria-label="Notifications" className="relative flex h-9 w-9 items-center justify-center rounded-[9px] border border-[#E5E1D8] bg-white text-[#183B35] hover:bg-[#F7F5EF]">
                <Bell className="h-4 w-4" />
                {(newCount > 0 || pendingTasksCount > 0) && <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#C6A96B]" />}
              </button>
              <AnimatePresence>
                {notifOpen && (
                  <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 4 }} className="absolute right-0 mt-2 w-[310px] rounded-[14px] border border-[#E5E1D8] bg-white p-3 shadow-lg">
                    <div className="flex items-center justify-between border-b border-[#E5E1D8] pb-2">
                      <p className="text-[0.8rem] font-semibold text-[#183B35]">Recent Activity</p>
                      <Badge tone="gold">{pendingTasksCount} Pending</Badge>
                    </div>
                    <div className="mt-2 space-y-2">
                      {recentNotifs.length === 0 ? (
                        <p className="py-3 text-center text-[0.78rem] text-[#5D645F]">No recent activity yet.</p>
                      ) : (
                        recentNotifs.map((n) => (
                          <div key={n._id} className="rounded-lg bg-[#F7F5EF] px-2.5 py-2 text-[0.77rem]">
                            <p className="font-medium text-[#252925]">{n.summary}</p>
                            <p className="mt-0.5 text-[0.68rem] text-[#5D645F]">{n.actorName || 'System'}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <AnimatePresence mode="wait">
            <PageTransition key={location.pathname}>
              <Outlet />
            </PageTransition>
          </AnimatePresence>
        </main>
      </div>

      <AnimatePresence>
        {cmdOpen && (
          <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setCmdOpen(false)} className="absolute inset-0 bg-[#183B35]/20 backdrop-blur-[1px]" />
            <motion.div role="dialog" aria-modal="true" aria-label="Quick Command Palette" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="relative z-10 w-full max-w-lg overflow-hidden rounded-[16px] border border-[#E5E1D8] bg-white shadow-xl">
              <div className="flex items-center gap-2.5 border-b border-[#E5E1D8] px-4 py-3">
                <Search className="h-4 w-4 text-[#5D645F]" />
                <input autoFocus value={cmdQuery} onChange={(e) => setCmdQuery(e.target.value)} placeholder="Jump to Jobs, Applications, Placements, Agreements..." className="w-full bg-transparent text-[0.9rem] focus:outline-none" />
                <button type="button" onClick={() => setCmdOpen(false)} className="rounded border border-[#E5E1D8] px-1.5 py-0.5 text-[0.68rem] font-semibold">ESC</button>
              </div>
              <div className="max-h-[300px] overflow-y-auto p-2">
                {filteredCommands.map((cmd) => {
                  const Icon = cmd.icon;
                  return (
                    <button key={cmd.id} type="button" onClick={() => { cmd.run(); setCmdOpen(false); setCmdQuery(''); }} className="flex w-full items-center justify-between rounded-[10px] px-3 py-2.5 text-left text-[0.86rem] font-medium text-[#183B35] hover:bg-[#F7F5EF]">
                      <span className="flex items-center gap-2.5"><Icon className="h-4 w-4 text-[#7C6330]" />{cmd.label}</span>
                      <span className="text-[0.7rem] text-[#5D645F]">{cmd.hint}</span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
export default AdminLayout;
