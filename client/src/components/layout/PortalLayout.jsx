import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, Home } from 'lucide-react';
import { BRAND } from '../../data/siteData';
import { usePortalAuth } from '../../context/PortalAuthContext';
import { Badge } from '../ui/Badge';
import { Container } from '../ui/LayoutPrimitives';

const PORTAL_META = {
  STUDENT: { label: 'Student Portal', tone: 'blue' },
  COLLEGE: { label: 'College Portal', tone: 'emerald' },
  INDUSTRY: { label: 'Industry Portal', tone: 'pink' },
};

export function PortalLayout({
  title,
  subtitle,
  tabs,
  activeTab,
  onTabChange,
  headerExtra,
  children,
}) {
  const { user, logout } = usePortalAuth();
  const navigate = useNavigate();
  const meta = PORTAL_META[user?.role] || { label: 'Portal', tone: 'neutral' };

  const handleLogout = () => {
    logout();
    navigate('/portal/login', { replace: true });
  };

  return (
    <div className="mmcg-dark-scope min-h-dvh bg-[#101321] text-[#F5F4EF]">
      {/* Dark Frosted Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#101321]/88 backdrop-blur-xl">
        <Container>
          <div className="flex h-[70px] items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3">
              <Link
                to="/"
                className="mmcg-logo-pill shrink-0 rounded-full px-2.5 py-1"
                aria-label="MMCG Home"
              >
                <img
                  src={BRAND.logoHorizontal}
                  alt="MMCG India Solution"
                  width="1497"
                  height="331"
                  className="h-6 w-auto object-contain sm:h-7 aspect-[1497/331]"
                />
              </Link>
              <span className="hidden sm:inline-flex">
                <Badge tone={meta.tone}>{meta.label}</Badge>
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
              {headerExtra}
              <Link
                to="/"
                className="hidden items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.05] px-3 py-1.5 text-[0.8rem] font-medium text-[#CBD5E1] transition-colors hover:border-[#9DE8C8]/40 hover:text-[#F5F4EF] sm:inline-flex"
              >
                <Home className="h-3.5 w-3.5" aria-hidden="true" />
                Website
              </Link>
              <div className="hidden text-right md:block">
                <p className="text-[0.82rem] font-semibold text-[#F5F4EF]">{user?.fullName}</p>
                <p className="text-[0.7rem] text-[#98A6B8]">{user?.organizationName || user?.email}</p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/15 bg-white/[0.05] px-3 py-1.5 text-[0.8rem] font-semibold text-[#F5F4EF] transition-colors hover:border-[#f87171]/50 hover:bg-[#3f1515]/40 hover:text-[#FCA5A5]"
              >
                <LogOut className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </Container>
      </header>

      <Container className="py-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="mb-2 inline-flex sm:hidden">
              <Badge tone={meta.tone}>{meta.label}</Badge>
            </div>
            <h1 className="font-display text-[1.75rem] font-semibold text-[#F5F4EF]">{title}</h1>
            <p className="mt-1 text-[0.92rem] text-[#98A6B8]">{subtitle}</p>
          </div>
        </div>

        {/* Clean Horizontal Workspace Tabs */}
        {tabs && tabs.length > 0 && (
          <div
            role="tablist"
            aria-label={`${meta.label} sections`}
            className="mt-6 flex flex-wrap gap-2 border-b border-white/[0.08] pb-3"
          >
            {tabs.map((t) => {
              const Icon = t.icon;
              const active = activeTab === t.key;
              return (
                <button
                  key={t.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onTabChange(t.key)}
                  className={`inline-flex min-h-[42px] items-center gap-2 rounded-full border px-4 py-2 text-[0.84rem] font-semibold transition-all ${
                    active
                      ? 'border-[#19A987] bg-[#19A987] text-[#091916] shadow-[0_0_20px_rgba(25,169,135,0.24)]'
                      : 'border-white/10 bg-[#151B2E] text-[#A8B4C4] hover:border-[#9DE8C8]/40 hover:text-[#F5F4EF]'
                  }`}
                >
                  {Icon && <Icon className="h-4 w-4" aria-hidden="true" />}
                  {t.label}
                  {t.badge > 0 && (
                    <span
                      className={`tabular-nums rounded-full px-1.5 py-0.5 text-[0.68rem] font-bold leading-none ${
                        active ? 'bg-[#091916]/20 text-[#091916]' : 'bg-[#A99BFF]/20 text-[#E5E0FF]'
                      }`}
                    >
                      {t.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        <div className="mt-6">{children}</div>
      </Container>
    </div>
  );
}
export default PortalLayout;
